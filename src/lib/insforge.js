import { createClient } from '@insforge/sdk';

// Initialize InsForge client
export const insforge = createClient({
  baseUrl: 'https://5va4gga7.us-east.insforge.app',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMjM3NTR9.7Tvklq7Uu7lhmKdvcMZu4vTZEjhYENyruyngan66RA0'
});

// AI Model configurations for each tank
export const TANK_AI_MODELS = {
  tank1: {
    id: 'tank1',
    name: 'Grok 4',
    model: 'x-ai/grok-4',
    fallbackModel: 'anthropic/claude-opus-4.1',
    color: '#39ff14', // Neon green
    personality: 'aggressive',
    description: 'Aggressive tactician - prioritizes attacking nearest enemies'
  },
  tank2: {
    id: 'tank2',
    name: 'Deepseek R1',
    model: 'deepseek/deepseek-r1',
    fallbackModel: 'anthropic/claude-opus-4.1', // Fallback if Deepseek provider unavailable
    color: '#ffbe0b', // Neon yellow
    personality: 'strategic',
    description: 'Strategic thinker - calculates optimal positions and timing'
  },
  tank3: {
    id: 'tank3',
    name: 'Claude Opus 4.1',
    model: 'anthropic/claude-opus-4.1',
    fallbackModel: 'openai/gpt-5',
    color: '#ff006e', // Neon pink
    personality: 'defensive',
    description: 'Defensive expert - prioritizes survival and counter-attacks'
  },
  tank4: {
    id: 'tank4',
    name: 'GPT 5',
    model: 'openai/gpt-5',
    fallbackModel: 'anthropic/claude-opus-4.1',
    color: '#00d4ff', // Neon blue
    personality: 'balanced',
    description: 'Balanced commander - adapts strategy based on situation'
  }
};

// Strategy prompts for different AI personalities
const STRATEGY_PROMPTS = {
  aggressive: `You are an AGGRESSIVE tank commander. Your strategy:
- Always prioritize attacking the nearest enemy
- Move towards enemies to get better shots
- Take risks to deal damage
- Don't retreat unless critically low on health`,

  strategic: `You are a STRATEGIC tank commander. Your strategy:
- Calculate the best position to attack multiple enemies
- Avoid being surrounded
- Wait for optimal moments to strike
- Consider enemy positions and plan ahead`,

  defensive: `You are a DEFENSIVE tank commander. Your strategy:
- Prioritize survival above all
- Use obstacles for cover
- Only attack when you have a clear advantage
- Retreat when health is below 50%`,

  balanced: `You are a BALANCED tank commander. Your strategy:
- Adapt your approach based on the current situation
- Attack when opportunities arise
- Retreat when necessary
- Try to maintain distance while dealing damage`
};

/**
 * Call AI with a specific model
 */
async function callAIModel(model, messages, temperature = 0.7, maxTokens = 150) {
  const completion = await insforge.ai.chat.completions.create({
    model,
    messages,
    temperature,
    maxTokens
  });
  return completion;
}

/**
 * Get AI decision for a tank with retry logic
 * @param {Object} tankState - Current state of the tank
 * @param {Array} enemies - Array of enemy tank states
 * @param {Array} obstacles - Array of obstacle positions
 * @param {Object} mapSize - Map dimensions
 * @param {string} tankId - Tank identifier
 * @returns {Promise<Object>} - AI decision {action: 'move'|'shoot', direction: 'up'|'down'|'left'|'right'}
 */
export async function getAIDecision(tankState, enemies, obstacles, mapSize, tankId) {
  const tankConfig = TANK_AI_MODELS[tankId];
  if (!tankConfig) {
    throw new Error(`Unknown tank: ${tankId}`);
  }

  const aliveEnemies = enemies.filter(e => e.hp > 0);
  const prompt = buildPrompt(tankState, aliveEnemies, obstacles, mapSize, tankConfig);
  
  const messages = [
    {
      role: 'system',
      content: `You are an AI controlling a tank in a battle royale game. You must respond with ONLY a valid JSON object, no other text.
${STRATEGY_PROMPTS[tankConfig.personality]}

IMPORTANT: Respond ONLY with a JSON object in this exact format:
{"action": "move" or "shoot", "direction": "up", "down", "left", or "right", "reasoning": "brief explanation"}

No other text, just the JSON.`
    },
    {
      role: 'user',
      content: prompt
    }
  ];

  // Try primary model first
  try {
    console.log(`[${tankConfig.name}] Calling primary model: ${tankConfig.model}`);
    const completion = await callAIModel(tankConfig.model, messages);
    const response = completion.choices[0]?.message?.content || '';
    console.log(`[${tankConfig.name}] Response from ${tankConfig.model}:`, response);
    const decision = parseAIResponse(response, tankConfig.personality, tankConfig.name);
    // Mark that we used primary model (not fallback)
    decision.usedFallback = false;
    return decision;
  } catch (primaryError) {
    console.warn(`[${tankConfig.name}] Primary model (${tankConfig.model}) failed:`, primaryError.message);
    
    // Try fallback model if primary fails
    if (tankConfig.fallbackModel) {
      try {
        console.log(`[${tankConfig.name}] Trying fallback model: ${tankConfig.fallbackModel}`);
        const completion = await callAIModel(tankConfig.fallbackModel, messages);
        const response = completion.choices[0]?.message?.content || '';
        console.log(`[${tankConfig.name}] Response from fallback ${tankConfig.fallbackModel}:`, response);
        const decision = parseAIResponse(response, tankConfig.personality, tankConfig.name + ' (fallback)');
        // Mark that we used fallback
        decision.usedFallback = true;
        decision.fallbackModel = tankConfig.fallbackModel;
        return decision;
      } catch (fallbackError) {
        console.error(`[${tankConfig.name}] Fallback model also failed:`, fallbackError.message);
      }
    }
    
    // If both fail, use local fallback logic
    const decision = getFallbackDecision(tankState, aliveEnemies, tankConfig.personality);
    decision.usedFallback = true;
    decision.fallbackModel = 'local';
    return decision;
  }
}

/**
 * Build the prompt for AI decision
 */
function buildPrompt(tankState, enemies, obstacles, mapSize, tankConfig) {
  const enemyInfo = enemies.map(e => 
    `- ${TANK_AI_MODELS[e.id]?.name || e.id}: position (${e.x}, ${e.y}), HP: ${e.hp}, facing: ${e.direction}`
  ).join('\n');

  const nearbyObstacles = obstacles.filter(obs => {
    const dx = Math.abs(obs.x - tankState.x);
    const dy = Math.abs(obs.y - tankState.y);
    return dx <= 5 && dy <= 5;
  });

  const obstacleInfo = nearbyObstacles.length > 0 
    ? nearbyObstacles.map(o => `(${o.x}, ${o.y})`).join(', ')
    : 'none nearby';

  return `CURRENT SITUATION:
Your tank (${tankConfig.name}):
- Position: (${tankState.x}, ${tankState.y})
- Health: ${tankState.hp}/100
- Facing: ${tankState.direction}

Map size: ${mapSize.width}x${mapSize.height} grid

ENEMIES:
${enemyInfo || 'No enemies remaining'}

NEARBY OBSTACLES: ${obstacleInfo}

RULES:
- Moving outside the map boundaries (0-${mapSize.width-1}, 0-${mapSize.height-1}) is not allowed
- Bullets travel in straight lines and deal 20 damage
- You can move or shoot in one of four directions: up, down, left, right
- Moving into an obstacle is not allowed

What is your next action? Respond with JSON only: {"action": "move" or "shoot", "direction": "up/down/left/right", "reasoning": "brief reason"}`;
}

/**
 * Parse AI response and extract decision
 */
function parseAIResponse(response, personality, tankName = 'Tank') {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Validate the response
      const validActions = ['move', 'shoot'];
      const validDirections = ['up', 'down', 'left', 'right'];
      
      if (validActions.includes(parsed.action) && validDirections.includes(parsed.direction)) {
        return {
          action: parsed.action,
          direction: parsed.direction,
          reasoning: parsed.reasoning || 'No reasoning provided'
        };
      }
    }
  } catch (e) {
    console.warn(`[${tankName}] Failed to parse AI response:`, response);
  }
  
  // Return fallback
  return getFallbackDecision({ x: 10, y: 10, hp: 100 }, [], personality);
}

/**
 * Get fallback decision when AI fails
 */
function getFallbackDecision(tankState, enemies, personality) {
  const directions = ['up', 'down', 'left', 'right'];
  
  // Simple fallback logic based on personality
  if (enemies.length > 0) {
    const nearest = findNearestEnemy(tankState, enemies);
    
    if (personality === 'aggressive' || (personality === 'balanced' && tankState.hp > 50)) {
      // Try to shoot at nearest enemy
      const shootDirection = getDirectionToTarget(tankState, nearest);
      if (shootDirection) {
        return { 
          action: 'shoot', 
          direction: shootDirection,
          reasoning: 'Attacking nearest enemy (local AI fallback)'
        };
      }
    } else if (personality === 'defensive' && tankState.hp < 50) {
      // Move away from enemies
      const awayDirection = getDirectionAwayFrom(tankState, nearest);
      return { 
        action: 'move', 
        direction: awayDirection,
        reasoning: 'Retreating to safety (local AI fallback)'
      };
    } else if (personality === 'strategic') {
      // Strategic: try to position for optimal attack
      const moveDirection = getOptimalPosition(tankState, enemies);
      return {
        action: Math.random() > 0.3 ? 'shoot' : 'move',
        direction: moveDirection,
        reasoning: 'Strategic positioning (local AI fallback)'
      };
    }
  }
  
  // Random move
  const randomDir = directions[Math.floor(Math.random() * directions.length)];
  return { 
    action: Math.random() > 0.5 ? 'move' : 'shoot', 
    direction: randomDir,
    reasoning: 'Random action (local AI fallback)'
  };
}

function findNearestEnemy(tank, enemies) {
  let nearest = enemies[0];
  let minDist = Infinity;
  
  for (const enemy of enemies) {
    const dist = Math.abs(enemy.x - tank.x) + Math.abs(enemy.y - tank.y);
    if (dist < minDist) {
      minDist = dist;
      nearest = enemy;
    }
  }
  
  return nearest;
}

function getDirectionToTarget(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left';
  } else {
    return dy > 0 ? 'down' : 'up';
  }
}

function getDirectionAwayFrom(from, target) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'left' : 'right';
  } else {
    return dy > 0 ? 'up' : 'down';
  }
}

function getOptimalPosition(tank, enemies) {
  // For strategic personality: try to find a position where we can hit multiple enemies
  const directions = ['up', 'down', 'left', 'right'];
  const scores = {};
  
  for (const dir of directions) {
    let score = 0;
    for (const enemy of enemies) {
      if (dir === 'up' && enemy.y < tank.y) score++;
      if (dir === 'down' && enemy.y > tank.y) score++;
      if (dir === 'left' && enemy.x < tank.x) score++;
      if (dir === 'right' && enemy.x > tank.x) score++;
    }
    scores[dir] = score;
  }
  
  // Return direction with most enemies
  let bestDir = directions[0];
  let bestScore = scores[bestDir];
  for (const dir of directions) {
    if (scores[dir] > bestScore) {
      bestScore = scores[dir];
      bestDir = dir;
    }
  }
  
  return bestDir;
}
