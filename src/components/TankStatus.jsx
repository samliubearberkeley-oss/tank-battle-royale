import React from 'react';
import { TANK_AI_MODELS } from '../lib/insforge';

export function TankStatus({ tanks, playerTankId }) {
  const sortedTanks = [...tanks].sort((a, b) => b.hp - a.hp);

  return (
    <div className="cyber-panel rounded-lg p-4">
      <h3 className="font-display text-neon-blue text-lg mb-4 glow-text-subtle flex items-center gap-2">
        <span className="w-2 h-2 bg-neon-blue rounded-full animate-pulse"></span>
        Tank Status
      </h3>
      
      <div className="space-y-3">
        {sortedTanks.map((tank, index) => {
          const config = TANK_AI_MODELS[tank.id];
          const isPlayer = tank.id === playerTankId;
          const isAlive = tank.hp > 0;
          
          return (
            <div 
              key={tank.id}
              className={`p-3 rounded-lg transition-all ${
                isAlive 
                  ? 'bg-dark-bg/50' 
                  : 'bg-dark-bg/20 opacity-50'
              } ${isPlayer ? 'ring-2 ring-neon-yellow' : ''}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: tank.color,
                      boxShadow: isAlive ? `0 0 10px ${tank.color}` : 'none'
                    }}
                  />
                  <span 
                    className="font-display text-sm font-bold"
                    style={{ color: isAlive ? tank.color : '#666' }}
                  >
                    {tank.name}
                  </span>
                  {isPlayer && (
                    <span className="text-xs bg-neon-yellow/20 text-neon-yellow px-2 py-0.5 rounded font-display">
                      YOU
                    </span>
                  )}
                  {!isAlive && (
                    <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded font-display">
                      DESTROYED
                    </span>
                  )}
                </div>
                <span className={`font-mono text-sm ${
                  tank.hp > 50 ? 'text-neon-green' : 
                  tank.hp > 25 ? 'text-neon-yellow' : 
                  tank.hp > 0 ? 'text-neon-pink' : 'text-gray-500'
                }`}>
                  {tank.hp} HP
                </span>
              </div>
              
              {/* Health bar */}
              <div className="h-2 bg-dark-border rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    tank.hp > 50 ? 'bg-neon-green' : 
                    tank.hp > 25 ? 'bg-neon-yellow' : 
                    'bg-neon-pink'
                  } ${tank.hp <= 25 && tank.hp > 0 ? 'health-low' : ''}`}
                  style={{ width: `${tank.hp}%` }}
                />
              </div>
              
              {/* Position */}
              <div className="mt-2 text-xs text-gray-500 font-mono">
                Position: ({tank.x}, {tank.y}) • Facing: {tank.direction}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}



