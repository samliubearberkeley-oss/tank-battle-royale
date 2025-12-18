import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { TANK_AI_MODELS } from '../lib/insforge';

export function WinnerModal({ winner, rankings, onReplay, onMenu }) {
  useEffect(() => {
    if (winner) {
      // Confetti celebration
      const duration = 3000;
      const end = Date.now() + duration;

      const colors = [winner.color, '#ffffff', '#ffd700'];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }
  }, [winner]);

  if (!winner && rankings.length === 0) return null;

  const winnerConfig = winner ? TANK_AI_MODELS[winner.id] : null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="cyber-panel rounded-2xl p-8 max-w-md w-full mx-4 text-center winner-animation">
        {/* Winner announcement */}
        {winner ? (
          <>
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="font-display text-3xl mb-2 glow-text" style={{ color: winner.color }}>
              VICTORY!
            </h2>
            <div 
              className="text-2xl font-display font-bold mb-2"
              style={{ color: winner.color }}
            >
              {winner.name}
            </div>
            <div className="text-gray-400 mb-6 font-body">
              {winnerConfig?.description}
            </div>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">💀</div>
            <h2 className="font-display text-3xl mb-2 text-gray-400">
              DRAW
            </h2>
            <div className="text-gray-500 mb-6 font-body">
              All tanks have been destroyed!
            </div>
          </>
        )}
        
        {/* Rankings */}
        <div className="bg-dark-bg/50 rounded-lg p-4 mb-6">
          <h3 className="font-display text-neon-blue text-sm mb-3">FINAL RANKINGS</h3>
          <div className="space-y-2">
            {rankings.map((tank, index) => {
              const config = TANK_AI_MODELS[tank.id];
              const medals = ['🥇', '🥈', '🥉', '💀'];
              
              return (
                <div 
                  key={tank.id}
                  className="flex items-center justify-between p-2 rounded bg-dark-panel/50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{medals[index] || '💀'}</span>
                    <span 
                      className="font-display text-sm"
                      style={{ color: tank.color }}
                    >
                      {tank.name}
                    </span>
                  </div>
                  <span className={`font-mono text-sm ${
                    tank.hp > 0 ? 'text-neon-green' : 'text-gray-500'
                  }`}>
                    {tank.hp} HP
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <button 
            onClick={onReplay}
            className="neon-button"
          >
            Play Again
          </button>
          <button 
            onClick={onMenu}
            className="neon-button pink"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}



