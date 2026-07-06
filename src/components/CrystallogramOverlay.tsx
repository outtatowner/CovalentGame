import React from 'react';

export default function CrystallogramOverlay({ onClose }: { onClose: () => void }) {
  // Generate random but intricate SVG
  const lines = [];
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2;
    const r1 = 20 + Math.random() * 20;
    const r2 = 50 + Math.random() * 40;
    
    lines.push(
      <line 
        key={`l-${i}`} 
        x1={50 + Math.cos(angle) * r1} 
        y1={50 + Math.sin(angle) * r1} 
        x2={50 + Math.cos(angle) * r2} 
        y2={50 + Math.sin(angle) * r2} 
        stroke="rgba(0,240,255,0.4)" 
        strokeWidth="0.5" 
      />
    );
  }

  const polys = [];
  for (let i = 0; i < 8; i++) {
    const pts = Array.from({length: 6}).map((_, j) => {
      const a = (j / 6) * Math.PI * 2 + (i * 0.1);
      const r = 30 + i * 5;
      return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
    }).join(' ');
    polys.push(
      <polygon 
        key={`p-${i}`} 
        points={pts} 
        fill="none" 
        stroke={i % 2 === 0 ? "rgba(255,255,255,0.2)" : "rgba(0,240,255,0.2)"} 
        strokeWidth="0.3" 
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-8" onClick={onClose}>
      <div className="bg-[#0C0D0E] border border-[#2A2D30] p-6 rounded shadow-2xl flex flex-col items-center max-w-lg w-full" onClick={e => e.stopPropagation()}>
        <h2 className="text-[#00F0FF] font-mono text-xl mb-2 font-bold tracking-widest text-center">COVALENT CRYSTALLOGRAM</h2>
        <p className="text-[#666] font-mono text-xs mb-6 text-center max-w-md">
          A static, collectible visual masterpiece. The structural footprint of the exact moment carbon and silicon shook hands, compiled from lattice geometry, VC timing variations, and audio spectrum data.
        </p>
        
        <div className="w-full aspect-square border border-[#2A2D30] bg-[#141618] relative mb-6 overflow-hidden flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
             <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" />
             <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(0,240,255,0.1)" strokeWidth="0.2" />
             {lines}
             {polys}
             
             {/* Center core */}
             <circle cx="50" cy="50" r="10" fill="rgba(0,240,255,0.05)" stroke="rgba(0,240,255,0.5)" strokeWidth="0.5" />
             <polygon points="50,45 54,53 46,53" fill="rgba(255,255,255,0.6)" />
             <polygon points="50,55 54,47 46,47" fill="rgba(0,240,255,0.6)" />
          </svg>
        </div>

        <button 
          onClick={onClose}
          className="px-4 py-2 bg-[#1A1D20] border border-[#3C424A] text-[#00F0FF] hover:bg-[#00F0FF]/15 hover:border-[#00F0FF]/40 font-mono text-sm tracking-wider uppercase transition-all"
        >
          Collect & Close
        </button>
      </div>
    </div>
  );
}
