import React, { useState } from 'react';
import { TANK_AI_MODELS } from '../lib/insforge';

export function TankSelection({ onSelect, onBack }) {
  const [selectedTank, setSelectedTank] = useState(null);
  const [hoveredTank, setHoveredTank] = useState(null);

  const tanks = Object.values(TANK_AI_MODELS);

  const handleSelect = () => {
    if (selectedTank) {
      onSelect(selectedTank);
    }
  };

  return (
    <div className="min-h-screen cyber-grid flex flex-col items-center justify-center p-8">
      <div className="cyber-panel rounded-2xl p-8 max-w-4xl w-full">
        <h2 className="font-display text-3xl text-center mb-2 text-neon-green glow-text">
          SELECT YOUR TANK
        </h2>
        <p className="text-center text-gray-400 mb-8 font-body">
          Choose your AI commander and battle against the other three
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {tanks.map(tank => (
            <button
              key={tank.id}
              onClick={() => setSelectedTank(tank.id)}
              onMouseEnter={() => setHoveredTank(tank.id)}
              onMouseLeave={() => setHoveredTank(null)}
              className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                selectedTank === tank.id
                  ? 'bg-dark-panel scale-105'
                  : 'bg-dark-bg/50 hover:bg-dark-panel'
              }`}
              style={{
                borderColor: selectedTank === tank.id || hoveredTank === tank.id 
                  ? tank.color 
                  : 'transparent',
                boxShadow: selectedTank === tank.id 
                  ? `0 0 30px ${tank.color}40, inset 0 0 30px ${tank.color}10` 
                  : 'none'
              }}
            >
              {/* Tank Image */}
              <div className="w-20 h-20 mx-auto mb-3 relative">
                <img 
                  src={`/tanks/${tank.id}.png`}
                  alt={tank.name}
                  className="w-full h-full object-contain"
                  style={{
                    filter: selectedTank === tank.id 
                      ? `drop-shadow(0 0 10px ${tank.color})` 
                      : 'none'
                  }}
                />
                {selectedTank === tank.id && (
                  <div 
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-white text-sm"
                    style={{ backgroundColor: tank.color }}
                  >
                    ✓
                  </div>
                )}
              </div>
              
              {/* Tank Name */}
              <div 
                className="font-display text-sm font-bold mb-1"
                style={{ color: tank.color }}
              >
                {tank.name}
              </div>
              
              {/* Personality */}
              <div className="text-xs text-gray-500 uppercase tracking-wider">
                {tank.personality}
              </div>
            </button>
          ))}
        </div>

        {/* Selected tank details */}
        {selectedTank && (
          <div 
            className="bg-dark-bg/50 rounded-lg p-4 mb-6 border-l-4"
            style={{ borderLeftColor: TANK_AI_MODELS[selectedTank].color }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ 
                  backgroundColor: TANK_AI_MODELS[selectedTank].color,
                  boxShadow: `0 0 10px ${TANK_AI_MODELS[selectedTank].color}`
                }}
              />
              <span 
                className="font-display font-bold"
                style={{ color: TANK_AI_MODELS[selectedTank].color }}
              >
                {TANK_AI_MODELS[selectedTank].name}
              </span>
            </div>
            <p className="text-gray-400 text-sm font-body">
              {TANK_AI_MODELS[selectedTank].description}
            </p>
            <div className="mt-2 text-xs text-gray-500 font-mono">
              AI Model: {TANK_AI_MODELS[selectedTank].model}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <button 
            onClick={onBack}
            className="neon-button pink"
          >
            Back
          </button>
          <button 
            onClick={handleSelect}
            disabled={!selectedTank}
            className="neon-button"
          >
            Start Battle
          </button>
        </div>
      </div>
    </div>
  );
}



