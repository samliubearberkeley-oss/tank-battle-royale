import React, { useRef, useEffect } from 'react';

export function AILogPanel({ logs }) {
  const logContainerRef = useRef(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = 0;
    }
  }, [logs]);

  return (
    <div className="cyber-panel rounded-lg p-4 h-full flex flex-col">
      <h3 className="font-display text-neon-green text-lg mb-4 glow-text-subtle flex items-center gap-2">
        <span className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></span>
        AI Battle Log
      </h3>
      
      <div 
        ref={logContainerRef}
        className="flex-1 overflow-y-auto space-y-2 pr-2"
        style={{ maxHeight: '400px' }}
      >
        {logs.length === 0 ? (
          <div className="text-gray-500 text-center py-8 font-body">
            <div className="text-4xl mb-2">🤖</div>
            <p>Waiting for AI decisions...</p>
          </div>
        ) : (
          logs.map(log => (
            <div 
              key={log.id} 
              className="log-entry bg-dark-bg/50 rounded p-3 border-l-2"
              style={{ borderLeftColor: log.color }}
            >
              <div className="flex items-center justify-between mb-1">
                <span 
                  className="font-display text-xs font-bold"
                  style={{ color: log.color }}
                >
                  {log.tankName}
                </span>
                <span className="text-gray-500 text-xs font-mono">
                  {log.timestamp}
                </span>
              </div>
              <div className="text-sm font-body">
                <span className="text-white font-semibold uppercase">
                  {log.action}
                </span>
              </div>
              <div className="text-xs text-gray-400 mt-1 italic">
                "{log.reasoning}"
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}



