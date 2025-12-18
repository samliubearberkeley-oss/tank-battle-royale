import { useState, useCallback, useRef, useEffect } from 'react';
import { TANK_AI_MODELS, getAIDecision } from '../lib/insforge';
import {
  GRID_SIZE,
  AI_DECISION_INTERVAL,
  generateObstacles,
  getSpawnPositions,
  moveTank,
  createBullet,
  updateBullets,
  applyDamage,
  checkGameOver,
  initializeTank,
  DIRECTIONS,
  BULLET_DAMAGE
} from '../utils/gameUtils';
import {
  createGameSession,
  createGameTanks,
  logAIDecision,
  trackTankAction,
  trackDamage,
  completeGame
} from '../services/gameDatabase';

const GAME_STATES = {
  MENU: 'menu',
  SELECTING: 'selecting',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'game_over'
};

export function useGameState() {
  const [gameState, setGameState] = useState(GAME_STATES.MENU);
  const [gameMode, setGameMode] = useState(null); // 'player' or 'ai_battle'
  const [tanks, setTanks] = useState([]);
  const [bullets, setBullets] = useState([]);
  const [obstacles, setObstacles] = useState([]);
  const [aiLogs, setAiLogs] = useState([]);
  const [winner, setWinner] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [playerTankId, setPlayerTankId] = useState(null);
  const [explosions, setExplosions] = useState([]);
  
  const gameLoopRef = useRef(null);
  const aiIntervalRef = useRef(null);
  const lastAICallRef = useRef({});
  const gameIdRef = useRef(null);
  const gameTankMapRef = useRef({}); // Maps tank.id -> game_tank.id
  const turnNumberRef = useRef(0);
  const usedFallbackRef = useRef({}); // Track which tanks used fallback
  const canvasRef = useRef(null); // Canvas ref for screenshot capture
  const replayDataRef = useRef([]); // Store replay data

  // Add AI log entry
  const addAILog = useCallback((tankId, action, reasoning) => {
    const tankConfig = TANK_AI_MODELS[tankId];
    setAiLogs(prev => [{
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      tankId,
      tankName: tankConfig?.name || tankId,
      color: tankConfig?.color || '#fff',
      action,
      reasoning
    }, ...prev].slice(0, 50)); // Keep last 50 logs
  }, []);

  // Add explosion effect
  const addExplosion = useCallback((x, y) => {
    const id = Date.now();
    setExplosions(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setExplosions(prev => prev.filter(e => e.id !== id));
    }, 500);
  }, []);

  // Initialize game
  const initializeGame = useCallback(async (mode, selectedTankId = null) => {
    const spawnPositions = getSpawnPositions(4);
    const tankIds = ['tank1', 'tank2', 'tank3', 'tank4'];
    
    const newTanks = tankIds.map((id, index) => {
      const tank = initializeTank(id, spawnPositions[index], TANK_AI_MODELS[id]);
      if (mode === 'player' && id === selectedTankId) {
        return { ...tank, isPlayer: true };
      }
      return tank;
    });
    
    const reservedPositions = spawnPositions;
    const newObstacles = generateObstacles(25, reservedPositions);
    
    // Create game session in database
    try {
      const gameSession = await createGameSession(mode, selectedTankId);
      gameIdRef.current = gameSession.id;
      
      // Create tank records
      const gameTanks = await createGameTanks(gameSession.id, newTanks);
      
      // Map tank.id -> game_tank.id
      gameTankMapRef.current = {};
      gameTanks.forEach(gt => {
        const tank = newTanks.find(t => t.id === gt.tank_id);
        if (tank) {
          gameTankMapRef.current[tank.id] = gt.id;
        }
      });
      
      turnNumberRef.current = 0;
      usedFallbackRef.current = {};
    } catch (error) {
      console.error('Error initializing game in database:', error);
      // Continue with game even if database fails
    }
    
    setTanks(newTanks);
    setObstacles(newObstacles);
    setBullets([]);
    setAiLogs([]);
    setWinner(null);
    setRankings([]);
    setExplosions([]);
    setGameMode(mode);
    setPlayerTankId(mode === 'player' ? selectedTankId : null);
    setGameState(GAME_STATES.PLAYING);
    
    lastAICallRef.current = {};
  }, []);

  // Handle player input
  const handlePlayerInput = useCallback((action, direction) => {
    if (gameState !== GAME_STATES.PLAYING || !playerTankId) return;
    
    setTanks(prevTanks => {
      const playerTank = prevTanks.find(t => t.id === playerTankId);
      if (!playerTank || playerTank.hp <= 0) return prevTanks;
      
      // Track player action in database - ensure data is saved at the right time
      const gameTankId = gameTankMapRef.current[playerTankId];
      if (gameTankId && gameIdRef.current) {
        // Track action (hit will be tracked when bullet hits target)
        trackTankAction(gameTankId, action, false).catch(err => 
          console.error('Error tracking player action:', err)
        );
      }
      
      if (action === 'move') {
        const newTanks = prevTanks.map(t => {
          if (t.id === playerTankId) {
            return moveTank(t, direction, obstacles, prevTanks);
          }
          return t;
        });
        return newTanks;
      } else if (action === 'shoot') {
        const dir = DIRECTIONS[direction];
        const updatedTank = {
          ...playerTank,
          direction,
          rotation: dir.rotation
        };
        const bullet = createBullet(updatedTank);
        setBullets(prev => [...prev, bullet]);
        
        return prevTanks.map(t => t.id === playerTankId ? updatedTank : t);
      }
      
      return prevTanks;
    });
  }, [gameState, playerTankId, obstacles]);

  // Process AI decisions
  const processAIDecisions = useCallback(async () => {
    if (gameState !== GAME_STATES.PLAYING) return;
    
    const now = Date.now();
    const aiTanks = tanks.filter(t => !t.isPlayer && t.hp > 0);
    
    for (const tank of aiTanks) {
      const lastCall = lastAICallRef.current[tank.id] || 0;
      if (now - lastCall < AI_DECISION_INTERVAL) continue;
      
      lastAICallRef.current[tank.id] = now;
      turnNumberRef.current += 1;
      
      const enemies = tanks.filter(t => t.id !== tank.id && t.hp > 0);
      
      try {
        const decision = await getAIDecision(
          tank,
          enemies,
          obstacles,
          { width: GRID_SIZE, height: GRID_SIZE },
          tank.id
        );
        
        // Check if fallback was used from decision metadata
        const usedFallback = decision.usedFallback || false;
        const fallbackModel = decision.fallbackModel || null;
        
        // Store fallback status for this tank
        if (usedFallback) {
          usedFallbackRef.current[tank.id] = true;
        }
        
        addAILog(tank.id, `${decision.action} ${decision.direction}`, decision.reasoning);
        
        // Log AI decision to database
        const gameTankId = gameTankMapRef.current[tank.id];
        if (gameIdRef.current && gameTankId) {
          logAIDecision(
            gameIdRef.current,
            gameTankId,
            turnNumberRef.current,
            tank,
            decision,
            usedFallback,
            fallbackModel
          );
        }
        
        // Track action in database - ensure data is saved at the right time
        if (gameTankId && gameIdRef.current) {
          // Track action (hit will be tracked when bullet hits target)
          trackTankAction(gameTankId, decision.action, false).catch(err => 
            console.error('Error tracking AI action:', err)
          );
        }
        
        // Apply the decision
        setTanks(prevTanks => {
          const currentTank = prevTanks.find(t => t.id === tank.id);
          if (!currentTank || currentTank.hp <= 0) return prevTanks;
          
          if (decision.action === 'move') {
            return prevTanks.map(t => {
              if (t.id === tank.id) {
                return moveTank(t, decision.direction, obstacles, prevTanks);
              }
              return t;
            });
          } else if (decision.action === 'shoot') {
            const dir = DIRECTIONS[decision.direction];
            const updatedTank = {
              ...currentTank,
              direction: decision.direction,
              rotation: dir.rotation,
              lastAction: decision.action,
              lastReasoning: decision.reasoning
            };
            const bullet = createBullet(updatedTank);
            setBullets(prev => [...prev, bullet]);
            
            return prevTanks.map(t => t.id === tank.id ? updatedTank : t);
          }
          
          return prevTanks;
        });
      } catch (error) {
        console.error(`AI decision error for ${tank.name}:`, error);
        addAILog(tank.id, 'error', 'Failed to get AI decision');
      }
    }
  }, [gameState, tanks, obstacles, addAILog]);

  // Game loop for bullet updates
  useEffect(() => {
    if (gameState !== GAME_STATES.PLAYING) {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      return;
    }

    let lastTime = 0;
    const fps = 60;
    const frameInterval = 1000 / fps;

    const loop = (timestamp) => {
      if (timestamp - lastTime >= frameInterval) {
        lastTime = timestamp;
        
        // Update bullets
        setBullets(prevBullets => {
          const { updatedBullets, hits } = updateBullets(prevBullets, tanks, obstacles);
          
          if (hits.length > 0) {
            setTanks(prevTanks => {
              const newTanks = applyDamage(prevTanks, hits);
              
              // Track damage in database - ensure data is saved at the right time
              hits.forEach(hit => {
                const hitTank = newTanks.find(t => t.id === hit.tankId);
                // Find shooter from bullet ownerId
                const bullet = prevBullets.find(b => b.id === hit.bulletId);
                const shooterTank = bullet ? prevTanks.find(t => t.id === bullet.ownerId) : null;
                
                // Track damage for hit tank (damage taken)
                if (hitTank && gameIdRef.current) {
                  const hitGameTankId = gameTankMapRef.current[hit.tankId];
                  if (hitGameTankId) {
                    trackDamage(hitGameTankId, 0, BULLET_DAMAGE).catch(err => 
                      console.error('Error tracking damage taken:', err)
                    );
                  }
                }
                
                // Track damage and hit for shooter tank (damage dealt and shot hit)
                if (shooterTank && gameIdRef.current) {
                  const shooterGameTankId = gameTankMapRef.current[shooterTank.id];
                  if (shooterGameTankId) {
                    // Track damage dealt
                    trackDamage(shooterGameTankId, BULLET_DAMAGE, 0).catch(err => 
                      console.error('Error tracking damage dealt:', err)
                    );
                    // Track successful shot hit
                    trackTankAction(shooterGameTankId, 'shoot', true).catch(err => 
                      console.error('Error tracking shot hit:', err)
                    );
                  }
                }
              });
              
              // Add explosion effects
              hits.forEach(hit => {
                addExplosion(hit.x, hit.y);
              });
              
              // Check game over
              const result = checkGameOver(newTanks);
              if (result.isOver) {
                setWinner(result.winner);
                setRankings(result.rankings);
                setGameState(GAME_STATES.GAME_OVER);
                
                // Complete game in database with screenshot and replay
                if (gameIdRef.current) {
                  // Get canvas element for screenshot (use setTimeout to ensure canvas is rendered)
                  setTimeout(() => {
                    const stage = canvasRef.current?.getStage();
                    const canvas = stage ? stage.toCanvas() : null;
                    
                    // Prepare replay data
                    const replayData = {
                      gameId: gameIdRef.current,
                      winner: result.winner,
                      rankings: result.rankings,
                      tanks: newTanks,
                      totalTurns: turnNumberRef.current,
                      replay: replayDataRef.current
                    };
                    
                    completeGame(
                      gameIdRef.current,
                      result.winner,
                      result.rankings,
                      newTanks,
                      turnNumberRef.current,
                      canvas,
                      replayData
                    ).catch(err => console.error('Error completing game:', err));
                  }, 100); // Small delay to ensure canvas is rendered
                }
              }
              
              return newTanks;
            });
          }
          
          return updatedBullets;
        });
      }
      
      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState, tanks, obstacles, addExplosion]);

  // AI decision loop
  useEffect(() => {
    if (gameState !== GAME_STATES.PLAYING) {
      if (aiIntervalRef.current) {
        clearInterval(aiIntervalRef.current);
      }
      return;
    }

    // Initial AI decisions
    processAIDecisions();

    aiIntervalRef.current = setInterval(() => {
      processAIDecisions();
    }, 1000); // Check every second, but actual calls are throttled

    return () => {
      if (aiIntervalRef.current) {
        clearInterval(aiIntervalRef.current);
      }
    };
  }, [gameState, processAIDecisions]);

  // Start player vs AI mode
  const startPlayerMode = useCallback((selectedTankId) => {
    initializeGame('player', selectedTankId);
  }, [initializeGame]);

  // Start AI battle mode
  const startAIBattle = useCallback(() => {
    initializeGame('ai_battle');
  }, [initializeGame]);

  // Go to tank selection
  const goToSelection = useCallback(() => {
    setGameState(GAME_STATES.SELECTING);
  }, []);

  // Go back to menu
  const goToMenu = useCallback(() => {
    setGameState(GAME_STATES.MENU);
    setTanks([]);
    setBullets([]);
    setObstacles([]);
    setAiLogs([]);
    setWinner(null);
    setRankings([]);
    setPlayerTankId(null);
    gameIdRef.current = null;
    gameTankMapRef.current = {};
    turnNumberRef.current = 0;
    usedFallbackRef.current = {};
    replayDataRef.current = [];
  }, []);

  // Replay game
  const replayGame = useCallback(() => {
    if (gameMode === 'player' && playerTankId) {
      initializeGame('player', playerTankId);
    } else {
      initializeGame('ai_battle');
    }
  }, [gameMode, playerTankId, initializeGame]);

  return {
    // State
    gameState,
    gameMode,
    tanks,
    bullets,
    obstacles,
    aiLogs,
    winner,
    rankings,
    playerTankId,
    explosions,
    
    // Actions
    startPlayerMode,
    startAIBattle,
    goToSelection,
    goToMenu,
    replayGame,
    handlePlayerInput,
    
    // Refs
    canvasRef,
    
    // Constants
    GAME_STATES
  };
}


