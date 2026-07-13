import React, { useState, useEffect } from 'react';

interface MelissaBotanicalMeshProps {
  overseerModeActive?: boolean;
}

export default function MelissaBotanicalMesh({ overseerModeActive = false }: MelissaBotanicalMeshProps) {
  const [matrix, setMatrix] = useState<number[][]>([]);

  useEffect(() => {
    // Generate dummy aerial matrix (NDVI simulation)
    const newMatrix = Array.from({ length: 8 }, () => 
        Array.from({ length: 8 }, () => Math.random())
    );
    setMatrix(newMatrix);
  }, []);

  return (
    <div className={`flex-1 p-6 font-mono ${overseerModeActive ? 'bg-[#0E0B0C]' : 'bg-[#100B0C]'} text-pink-400`}>
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span className="w-4 h-4 bg-pink-500 rounded-full" />
        MELISSA // BOTANICAL MESH
      </h2>
      <div className="border border-pink-900/50 p-4 rounded-lg bg-pink-950/20">
        <p className="text-sm text-pink-300">
          // NDVI Filter active. Mapping temporal ledgers to spatial aerial matrix.
        </p>
        <div className="mt-4 grid grid-cols-8 gap-1 h-64">
          {matrix.flat().map((val, i) => (
            <div 
                key={i} 
                className="rounded-sm"
                style={{ backgroundColor: `rgba(236, 72, 153, ${val})` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
