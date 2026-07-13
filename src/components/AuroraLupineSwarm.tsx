import React, { useState, useEffect } from 'react';

interface AuroraLupineSwarmProps {
  overseerModeActive?: boolean;
}

export default function AuroraLupineSwarm({ overseerModeActive = false }: AuroraLupineSwarmProps) {
  const [acousticData, setAcousticData] = useState<number[]>(Array.from({ length: 16 }, () => 0));

  useEffect(() => {
    const interval = setInterval(() => {
      setAcousticData(Array.from({ length: 16 }, () => Math.random() * 100));
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 p-6 font-mono bg-slate-950 text-sky-100">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span className="w-4 h-4 bg-sky-500 rounded-full animate-bounce" />
        AURORA // LUPINE SWARM
      </h2>
      <div className="border border-sky-900/50 p-4 rounded-lg bg-sky-950/20">
        <p className="text-sm text-sky-300">
          // Stochastic Vector Injection active. Pack generation: Gen 04.
        </p>
        <div className="mt-4 h-64 bg-slate-900 rounded border border-sky-800/30 flex items-end gap-1 p-2">
            {acousticData.map((val, i) => (
                <div 
                    key={i}
                    className="flex-1 bg-sky-600 transition-all duration-300"
                    style={{ height: `${val}%` }}
                />
            ))}
        </div>
      </div>
    </div>
  );
}
