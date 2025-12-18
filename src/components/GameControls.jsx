import React, { useEffect } from 'react';

export function GameControls({ onInput, isPlayerAlive, isPaused }) {
  useEffect(() => {
    if (!isPlayerAlive || isPaused) return;

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      
      // Movement with WASD
      if (key === 'w') {
        e.preventDefault();
        onInput('move', 'up');
      } else if (key === 's') {
        e.preventDefault();
        onInput('move', 'down');
      } else if (key === 'a') {
        e.preventDefault();
        onInput('move', 'left');
      } else if (key === 'd') {
        e.preventDefault();
        onInput('move', 'right');
      }
      
      // Shooting with arrow keys
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        onInput('shoot', 'up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onInput('shoot', 'down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onInput('shoot', 'left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onInput('shoot', 'right');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onInput, isPlayerAlive, isPaused]);

  if (!isPlayerAlive) {
    return (
      <div className="cyber-panel rounded-lg p-4 text-center">
        <div className="text-neon-pink font-display text-xl mb-2">
          💀 DESTROYED
        </div>
        <p className="text-gray-400 text-sm">
          Your tank has been destroyed. Watch the remaining battle!
        </p>
      </div>
    );
  }

  return (
    <div className="cyber-panel rounded-lg p-4">
      <h3 className="font-display text-neon-yellow text-lg mb-4 glow-text-subtle text-center">
        Controls
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        {/* Movement */}
        <div>
          <div className="text-center text-sm text-gray-400 mb-2 font-body">
            Move (WASD)
          </div>
          <div className="flex flex-col items-center gap-1">
            <button 
              className="w-10 h-10 bg-dark-bg border border-dark-border rounded flex items-center justify-center text-neon-green font-display hover:bg-dark-border transition-colors"
              onClick={() => onInput('move', 'up')}
            >
              W
            </button>
            <div className="flex gap-1">
              <button 
                className="w-10 h-10 bg-dark-bg border border-dark-border rounded flex items-center justify-center text-neon-green font-display hover:bg-dark-border transition-colors"
                onClick={() => onInput('move', 'left')}
              >
                A
              </button>
              <button 
                className="w-10 h-10 bg-dark-bg border border-dark-border rounded flex items-center justify-center text-neon-green font-display hover:bg-dark-border transition-colors"
                onClick={() => onInput('move', 'down')}
              >
                S
              </button>
              <button 
                className="w-10 h-10 bg-dark-bg border border-dark-border rounded flex items-center justify-center text-neon-green font-display hover:bg-dark-border transition-colors"
                onClick={() => onInput('move', 'right')}
              >
                D
              </button>
            </div>
          </div>
        </div>
        
        {/* Shooting */}
        <div>
          <div className="text-center text-sm text-gray-400 mb-2 font-body">
            Shoot (Arrows)
          </div>
          <div className="flex flex-col items-center gap-1">
            <button 
              className="w-10 h-10 bg-dark-bg border border-neon-pink/50 rounded flex items-center justify-center text-neon-pink font-display hover:bg-neon-pink/10 transition-colors"
              onClick={() => onInput('shoot', 'up')}
            >
              ↑
            </button>
            <div className="flex gap-1">
              <button 
                className="w-10 h-10 bg-dark-bg border border-neon-pink/50 rounded flex items-center justify-center text-neon-pink font-display hover:bg-neon-pink/10 transition-colors"
                onClick={() => onInput('shoot', 'left')}
              >
                ←
              </button>
              <button 
                className="w-10 h-10 bg-dark-bg border border-neon-pink/50 rounded flex items-center justify-center text-neon-pink font-display hover:bg-neon-pink/10 transition-colors"
                onClick={() => onInput('shoot', 'down')}
              >
                ↓
              </button>
              <button 
                className="w-10 h-10 bg-dark-bg border border-neon-pink/50 rounded flex items-center justify-center text-neon-pink font-display hover:bg-neon-pink/10 transition-colors"
                onClick={() => onInput('shoot', 'right')}
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



