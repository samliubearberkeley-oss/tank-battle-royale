import React from 'react';
import { TANK_AI_MODELS } from '../lib/insforge';

export function MainMenu({ onPlayerMode, onAIBattle }) {
  const tanks = Object.values(TANK_AI_MODELS);

  return (
    <div className="min-h-screen cyber-grid flex flex-col items-center justify-center p-8">
      {/* Title */}
      <div className="text-center mb-12">
        <h1 className="font-display text-5xl md:text-7xl font-black mb-4 text-neon-green glow-text">
          TANK BATTLE
        </h1>
        <h2 className="font-display text-2xl md:text-3xl text-neon-blue glow-text-subtle">
          ROYALE
        </h2>
        <p className="mt-4 text-gray-400 font-body text-lg">
          Four AI Models. One Arena. Only One Survives.
        </p>
      </div>

      {/* Tank showcase */}
      <div className="flex flex-wrap justify-center gap-6 mb-12 max-w-3xl">
        {tanks.map(tank => (
          <div 
            key={tank.id}
            className="text-center group"
          >
            <div 
              className="w-16 h-16 mx-auto mb-2 transition-transform group-hover:scale-110"
              style={{
                filter: `drop-shadow(0 0 8px ${tank.color})`
              }}
            >
              <img 
                src={`/tanks/${tank.id}.png`}
                alt={tank.name}
                className="w-full h-full object-contain animate-float"
                style={{ animationDelay: `${tanks.indexOf(tank) * 0.2}s` }}
              />
            </div>
            <div 
              className="font-display text-xs font-bold"
              style={{ color: tank.color }}
            >
              {tank.name}
            </div>
          </div>
        ))}
      </div>

      {/* Game mode selection */}
      <div className="cyber-panel rounded-2xl p-8 max-w-lg w-full">
        <h3 className="font-display text-xl text-center mb-6 text-white">
          SELECT GAME MODE
        </h3>

        <div className="space-y-4">
          {/* Player vs AI */}
          <button
            onClick={onPlayerMode}
            className="w-full p-6 rounded-xl bg-dark-bg/50 border-2 border-transparent hover:border-neon-green transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="text-4xl">🎮</div>
              <div className="text-left">
                <div className="font-display text-lg text-neon-green group-hover:glow-text-subtle">
                  Player vs AI
                </div>
                <div className="text-gray-400 text-sm font-body">
                  Choose your tank and battle against 3 AI opponents
                </div>
              </div>
            </div>
          </button>

          {/* AI Battle Royale */}
          <button
            onClick={onAIBattle}
            className="w-full p-6 rounded-xl bg-dark-bg/50 border-2 border-transparent hover:border-neon-pink transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="text-4xl">🤖</div>
              <div className="text-left">
                <div className="font-display text-lg text-neon-pink group-hover:glow-text-subtle">
                  AI Battle Royale
                </div>
                <div className="text-gray-400 text-sm font-body">
                  Watch all 4 AI models fight each other
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Info */}
        <div className="mt-8 p-4 bg-dark-bg/30 rounded-lg">
          <h4 className="font-display text-sm text-neon-blue mb-2">HOW IT WORKS</h4>
          <ul className="text-gray-400 text-sm font-body space-y-1">
            <li>• Each tank is controlled by a different AI model via InsForge</li>
            <li>• AI makes decisions every 3 seconds</li>
            <li>• Tanks have 100 HP, bullets deal 20 damage</li>
            <li>• Last tank standing wins!</li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-gray-500 text-sm font-body">
        <p>Powered by InsForge AI</p>
        <p className="text-xs mt-1">
          Grok 4 • Deepseek R1 • Claude Opus 4.1 • GPT 5
        </p>
      </div>
    </div>
  );
}



