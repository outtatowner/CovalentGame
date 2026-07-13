import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Zap } from 'lucide-react';

interface JakubKineticLoungeProps {
  overseerModeActive?: boolean;
}

export default function JakubKineticLounge({ overseerModeActive = false }: JakubKineticLoungeProps) {
  const [bpm, setBpm] = useState(120);
  const [siPulse, setSiPulse] = useState(false);
  const [grooveState, setGrooveState] = useState<'RIGID' | 'GROOVE' | 'ENTROPY'>('RIGID');
  const pulseIntervalRef = useRef<NodeJS.Timeout>();

  // Silicon Clock
  useEffect(() => {
    if (bpm <= 0) return;
    const interval = (60 / bpm) * 1000;
    pulseIntervalRef.current = setInterval(() => {
      setSiPulse(true);
      setTimeout(() => setSiPulse(false), 200);
    }, interval);
    return () => clearInterval(pulseIntervalRef.current);
  }, [bpm]);

  const handleStrike = useCallback(() => {
    // Simulate strike and evaluate groove
    const now = Date.now();
    // Simplified groove evaluation: 
    // In a real implementation, this compares 'now' to the Silicon clock phase.
    const random = Math.random();
    if (random > 0.8) setGrooveState('GROOVE');
    else if (random > 0.4) setGrooveState('RIGID');
    else setGrooveState('ENTROPY');
  }, []);

  return (
    <div className={`flex-1 p-6 font-mono ${overseerModeActive ? 'bg-[#0E0B0C]' : 'bg-[#0f0a1c]'} text-white`}>
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span className={`w-4 h-4 ${siPulse ? 'bg-cyan-400' : 'bg-violet-500'} rounded-full transition-colors`} />
        JAKUB // KINETIC LOUNGE
      </h2>
      <div className="border border-violet-900/50 p-4 rounded-lg bg-violet-950/20">
        <p className="text-sm text-violet-300">
          // Poly-rhythmic sync active. Grid: {bpm}BPM. Mode: Dynamic Swing. State: {grooveState}
        </p>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className={`h-20 ${siPulse ? 'bg-violet-700' : 'bg-violet-900'} rounded border border-violet-800/30 transition-colors`} />
          ))}
        </div>
        <button 
            onClick={handleStrike}
            className="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded text-xs font-bold uppercase tracking-wider"
        >
            Strike // Input Trigger
        </button>
      </div>
    </div>
  );
}
