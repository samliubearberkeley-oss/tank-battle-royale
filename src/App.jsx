import React, { useEffect, useState } from 'react';
import { useGameState } from './hooks/useGameState';
import { MainMenu } from './components/MainMenu';
import { TankSelection } from './components/TankSelection';
import { BattlePage } from './pages/BattlePage';
import DeepseekTestPage from './pages/DeepseekTestPage';
import { initializeAssets } from './services/assetStorage';

function App() {
  // Check if we should show the test page (via URL parameter or localStorage)
  const [showTestPage, setShowTestPage] = useState(() => {
    // Check URL parameter
    const params = new URLSearchParams(window.location.search);
    if (params.get('test') === 'deepseek') {
      return true;
    }
    // Check localStorage
    return localStorage.getItem('showDeepseekTest') === 'true';
  });

  const {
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
    startPlayerMode,
    startAIBattle,
    goToSelection,
    goToMenu,
    replayGame,
    handlePlayerInput,
    canvasRef,
    GAME_STATES
  } = useGameState();

  // Initialize assets on app start
  useEffect(() => {
    initializeAssets().then(result => {
      if (result.success) {
        console.log('✅ Game assets initialized in storage');
      } else {
        console.warn('⚠️ Some assets failed to upload:', result.error);
      }
    });
  }, []);

  // Show test page if enabled
  if (showTestPage) {
    return (
      <DeepseekTestPage 
        onBack={() => {
          setShowTestPage(false);
          localStorage.removeItem('showDeepseekTest');
          window.history.replaceState({}, '', window.location.pathname);
        }}
      />
    );
  }

  // Render based on game state
  if (gameState === GAME_STATES.MENU) {
    return (
      <MainMenu 
        onPlayerMode={goToSelection}
        onAIBattle={startAIBattle}
      />
    );
  }

  if (gameState === GAME_STATES.SELECTING) {
    return (
      <TankSelection 
        onSelect={startPlayerMode}
        onBack={goToMenu}
      />
    );
  }

  // Playing or Game Over
  return (
    <BattlePage
      tanks={tanks}
      bullets={bullets}
      obstacles={obstacles}
      explosions={explosions}
      aiLogs={aiLogs}
      winner={winner}
      rankings={rankings}
      playerTankId={playerTankId}
      gameMode={gameMode}
      gameState={gameState}
      GAME_STATES={GAME_STATES}
      onPlayerInput={handlePlayerInput}
      onReplay={replayGame}
      onMenu={goToMenu}
      canvasRef={canvasRef}
    />
  );
}

export default App;



