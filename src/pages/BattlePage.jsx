import React, { useRef } from 'react';
import { GameCanvas } from '../components/GameCanvas';
import { AILogPanel } from '../components/AILogPanel';
import { TankStatus } from '../components/TankStatus';
import { GameControls } from '../components/GameControls';
import { WinnerModal } from '../components/WinnerModal';

export function BattlePage({
  tanks,
  bullets,
  obstacles,
  explosions,
  aiLogs,
  winner,
  rankings,
  playerTankId,
  gameMode,
  gameState,
  GAME_STATES,
  onPlayerInput,
  onReplay,
  onMenu,
  canvasRef
}) {
  const isPlaying = gameState === GAME_STATES.PLAYING;
  const isGameOver = gameState === GAME_STATES.GAME_OVER;
  const playerTank = tanks.find(t => t.id === playerTankId);
  const isPlayerAlive = playerTank?.hp > 0;

  return (
    <div className="min-h-screen cyber-grid">
      {/* Header */}
      <header className="border-b border-dark-border bg-dark-panel/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-display text-2xl font-bold text-neon-green glow-text-subtle">
              TANK BATTLE ROYALE
            </h1>
            <div className="hidden md:flex items-center gap-2 text-sm">
              <span className={`px-2 py-1 rounded ${
                gameMode === 'player' 
                  ? 'bg-neon-yellow/20 text-neon-yellow' 
                  : 'bg-neon-pink/20 text-neon-pink'
              } font-display`}>
                {gameMode === 'player' ? '🎮 Player Mode' : '🤖 AI Battle'}
              </span>
            </div>
          </div>
          
          <button 
            onClick={onMenu}
            className="neon-button pink text-sm py-2 px-4"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left sidebar - Tank Status */}
          <div className="lg:col-span-3 space-y-4">
            <TankStatus tanks={tanks} playerTankId={playerTankId} />
            
            {/* Player controls (only in player mode) */}
            {gameMode === 'player' && (
              <GameControls 
                onInput={onPlayerInput}
                isPlayerAlive={isPlayerAlive}
                isPaused={!isPlaying}
              />
            )}
          </div>

          {/* Center - Game Canvas */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <GameCanvas
              tanks={tanks}
              bullets={bullets}
              obstacles={obstacles}
              explosions={explosions}
              canvasRef={canvasRef}
            />
            
            {/* Game status */}
            <div className="mt-4 text-center">
              {isPlaying && (
                <div className="flex items-center gap-2 text-neon-green">
                  <span className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></span>
                  <span className="font-display text-sm">BATTLE IN PROGRESS</span>
                </div>
              )}
              
              {/* Alive tank count */}
              <div className="mt-2 text-gray-400 text-sm font-body">
                {tanks.filter(t => t.hp > 0).length} tanks remaining
              </div>
            </div>
          </div>

          {/* Right sidebar - AI Log */}
          <div className="lg:col-span-3">
            <AILogPanel logs={aiLogs} />
          </div>
        </div>
      </main>

      {/* Winner Modal */}
      {isGameOver && (
        <WinnerModal
          winner={winner}
          rankings={rankings}
          onReplay={onReplay}
          onMenu={onMenu}
        />
      )}
    </div>
  );
}



