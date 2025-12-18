// Game constants
export const GRID_SIZE = 20;
export const CELL_SIZE = 32;
export const TANK_SIZE = 28;
export const BULLET_SIZE = 8;
export const BULLET_SPEED = 2; // cells per tick
export const INITIAL_HP = 100;
export const BULLET_DAMAGE = 20;
export const AI_DECISION_INTERVAL = 3000; // 3 seconds between AI decisions

// Direction vectors
export const DIRECTIONS = {
  up: { dx: 0, dy: -1, rotation: 0 },
  down: { dx: 0, dy: 1, rotation: 180 },
  left: { dx: -1, dy: 0, rotation: 270 },
  right: { dx: 1, dy: 0, rotation: 90 }
};

/**
 * Generate random obstacles on the map
 * @param {number} count - Number of obstacles
 * @param {Array} reservedPositions - Positions to avoid
 * @returns {Array} - Array of obstacle positions
 */
export function generateObstacles(count, reservedPositions = []) {
  const obstacles = [];
  const reserved = new Set(reservedPositions.map(p => `${p.x},${p.y}`));
  
  // Add some buffer around reserved positions
  reservedPositions.forEach(pos => {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        reserved.add(`${pos.x + dx},${pos.y + dy}`);
      }
    }
  });
  
  while (obstacles.length < count) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    const key = `${x},${y}`;
    
    // Avoid edges and reserved positions
    if (!reserved.has(key) && x > 1 && x < GRID_SIZE - 2 && y > 1 && y < GRID_SIZE - 2) {
      obstacles.push({ x, y, type: Math.random() > 0.5 ? 'wall' : 'rock' });
      reserved.add(key);
    }
  }
  
  return obstacles;
}

/**
 * Get random spawn positions for tanks
 * @param {number} count - Number of spawn positions needed
 * @returns {Array} - Array of spawn positions
 */
export function getSpawnPositions(count) {
  const corners = [
    { x: 2, y: 2 },           // Top-left
    { x: GRID_SIZE - 3, y: 2 },         // Top-right
    { x: 2, y: GRID_SIZE - 3 },         // Bottom-left
    { x: GRID_SIZE - 3, y: GRID_SIZE - 3 }  // Bottom-right
  ];
  
  // Shuffle corners
  const shuffled = [...corners].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Check if a position is within map bounds
 */
export function isWithinBounds(x, y) {
  return x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;
}

/**
 * Check if a position collides with an obstacle
 */
export function collidesWithObstacle(x, y, obstacles) {
  return obstacles.some(obs => obs.x === x && obs.y === y);
}

/**
 * Check if a position collides with a tank
 */
export function collidesWithTank(x, y, tanks, excludeId = null) {
  return tanks.some(tank => 
    tank.id !== excludeId && 
    tank.hp > 0 && 
    tank.x === x && 
    tank.y === y
  );
}

/**
 * Check if movement is valid
 */
export function isValidMove(fromX, fromY, toX, toY, obstacles, tanks, excludeId) {
  if (!isWithinBounds(toX, toY)) return false;
  if (collidesWithObstacle(toX, toY, obstacles)) return false;
  if (collidesWithTank(toX, toY, tanks, excludeId)) return false;
  return true;
}

/**
 * Move a tank in a direction
 */
export function moveTank(tank, direction, obstacles, tanks) {
  const dir = DIRECTIONS[direction];
  if (!dir) return tank;
  
  const newX = tank.x + dir.dx;
  const newY = tank.y + dir.dy;
  
  if (isValidMove(tank.x, tank.y, newX, newY, obstacles, tanks, tank.id)) {
    return {
      ...tank,
      x: newX,
      y: newY,
      direction,
      rotation: dir.rotation
    };
  }
  
  // If can't move, at least turn
  return {
    ...tank,
    direction,
    rotation: dir.rotation
  };
}

/**
 * Create a bullet from a tank
 */
export function createBullet(tank) {
  const dir = DIRECTIONS[tank.direction];
  return {
    id: `bullet-${Date.now()}-${Math.random()}`,
    x: tank.x,
    y: tank.y,
    direction: tank.direction,
    dx: dir.dx,
    dy: dir.dy,
    ownerId: tank.id,
    color: tank.color
  };
}

/**
 * Update bullet positions and check collisions
 */
export function updateBullets(bullets, tanks, obstacles) {
  const updatedBullets = [];
  const hits = [];
  
  for (const bullet of bullets) {
    // Move bullet
    const newX = bullet.x + bullet.dx * BULLET_SPEED;
    const newY = bullet.y + bullet.dy * BULLET_SPEED;
    
    // Check bounds
    if (!isWithinBounds(Math.floor(newX), Math.floor(newY))) {
      continue; // Bullet out of bounds
    }
    
    // Check obstacle collision
    if (collidesWithObstacle(Math.floor(newX), Math.floor(newY), obstacles)) {
      continue; // Bullet hit obstacle
    }
    
    // Check tank collision (excluding owner)
    const hitTank = tanks.find(tank => 
      tank.id !== bullet.ownerId && 
      tank.hp > 0 &&
      Math.abs(tank.x - newX) < 1 &&
      Math.abs(tank.y - newY) < 1
    );
    
    if (hitTank) {
      hits.push({
        tankId: hitTank.id,
        bulletId: bullet.id,
        damage: BULLET_DAMAGE,
        x: newX,
        y: newY
      });
      continue; // Bullet hit tank
    }
    
    // Keep bullet moving
    updatedBullets.push({
      ...bullet,
      x: newX,
      y: newY
    });
  }
  
  return { updatedBullets, hits };
}

/**
 * Apply damage to tanks
 */
export function applyDamage(tanks, hits) {
  const newTanks = [...tanks];
  
  for (const hit of hits) {
    const tankIndex = newTanks.findIndex(t => t.id === hit.tankId);
    if (tankIndex !== -1) {
      newTanks[tankIndex] = {
        ...newTanks[tankIndex],
        hp: Math.max(0, newTanks[tankIndex].hp - hit.damage)
      };
    }
  }
  
  return newTanks;
}

/**
 * Check if game is over (only one tank remaining)
 */
export function checkGameOver(tanks) {
  const aliveTanks = tanks.filter(t => t.hp > 0);
  if (aliveTanks.length <= 1) {
    return {
      isOver: true,
      winner: aliveTanks[0] || null,
      rankings: getRankings(tanks)
    };
  }
  return { isOver: false, winner: null, rankings: [] };
}

/**
 * Get tank rankings based on survival and HP
 */
export function getRankings(tanks) {
  return [...tanks].sort((a, b) => {
    if (a.hp > 0 && b.hp <= 0) return -1;
    if (b.hp > 0 && a.hp <= 0) return 1;
    return b.hp - a.hp;
  });
}

/**
 * Initialize tank state
 */
export function initializeTank(id, position, config) {
  return {
    id,
    name: config.name,
    model: config.model,
    x: position.x,
    y: position.y,
    hp: INITIAL_HP,
    direction: 'up',
    rotation: 0,
    color: config.color,
    personality: config.personality,
    isPlayer: false,
    lastAction: null,
    lastReasoning: ''
  };
}



