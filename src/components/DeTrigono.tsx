import { useState, useEffect, useRef } from 'react';
import { Sliders } from 'lucide-react';
import { LambdaNode } from '../types';
import CovalentIcon from './CovalentIcon';
import { useCovalentLanguage, toCovalentGlyphs } from '../lib/covalent-lang';

interface DeTrigonoProps {
  onAddLog: (msg: string, type?: 'info' | 'success' | 'warning' | 'special') => void;
  selectedNode?: LambdaNode | null;
}

export default function DeTrigono({ onAddLog, selectedNode }: DeTrigonoProps) {
  const { covMode } = useCovalentLanguage();
  const [rotor, setRotor] = useState<{ x: number; y: number; z: number; label: string }>({
    x: 3,
    y: 4,
    z: 5,
    label: '3/5, 4/5'
  });

  const lastSyncedNodeIdRef = useRef<string | null>(null);

  // Auto-synchronize with the Live Simulation Payload selected node
  useEffect(() => {
    if (!selectedNode) return;
    
    const dim = selectedNode.dimension || 1;
    let nextRotor = { x: 3, y: 4, z: 5, label: '3/5, 4/5' };
    
    if (dim === 1) {
      nextRotor = { x: 3, y: 4, z: 5, label: '3/5, 4/5' };
    } else if (dim === 2) {
      nextRotor = { x: 5, y: 12, z: 13, label: '5/13, 12/13' };
    } else if (dim === 3) {
      nextRotor = { x: 8, y: 15, z: 17, label: '8/17, 15/17' };
    } else {
      nextRotor = { x: 7, y: 24, z: 25, label: '7/25, 24/25' };
    }
    
    setRotor(nextRotor);

    if (lastSyncedNodeIdRef.current !== selectedNode.id) {
      lastSyncedNodeIdRef.current = selectedNode.id;
      onAddLog(`[AUTO-SYNC] Connected Integer Rotator to Live Simulation Payload: '${selectedNode.name}' (Dimension: ${dim}).`, 'special');
    }
  }, [selectedNode, onAddLog]);

  const handleSyncWithNode = () => {
    if (!selectedNode) return;
    const dim = selectedNode.dimension || 1;
    if (dim === 1) {
      setRotor({ x: 3, y: 4, z: 5, label: '3/5, 4/5' });
    } else if (dim === 2) {
      setRotor({ x: 5, y: 12, z: 13, label: '5/13, 12/13' });
    } else if (dim === 3) {
      setRotor({ x: 8, y: 15, z: 17, label: '8/17, 15/17' });
    } else {
      setRotor({ x: 7, y: 24, z: 25, label: '7/25, 24/25' });
    }
    onAddLog(`[INTEGRATION] Synchronized Integer Rotator phase angle to Covalent node '${selectedNode.name}' (Dimension: ${dim}).`, 'special');
  };

  // Base test vector components: (3, 4)
  const baseVector = { x: 3, y: 4 };

  // Exact math:
  // Rotated X = (baseX * rotorX - baseY * rotorY) / rotorZ
  // Rotated Y = (baseX * rotorY + baseY * rotorX) / rotorZ
  const rx = rotor.x;
  const ry = rotor.y;
  const rz = rotor.z;

  const numX = baseVector.x * rx - baseVector.y * ry;
  const numY = baseVector.x * ry + baseVector.y * rx;

  const rotatedXFloat = numX / rz;
  const rotatedYFloat = numY / rz;

  // Render variables mapped to visual SVG coordinate center at (88, 88)
  const svgCenter = 88;
  const visualRadius = 70;

  // Scale: base vector magnitude is 5 (hypot(3,4)), so we scale rotated coordinates (magnitude 5) to fit radius
  const plotX = svgCenter + (rotatedXFloat / 5) * visualRadius;
  const plotY = svgCenter - (rotatedYFloat / 5) * visualRadius;

  const handleSelectRotor = (x: number, y: number, z: number, labelStr: string) => {
    setRotor({ x, y, z, label: labelStr });
    onAddLog(`De Trigono coordinate rotor select: R = (${x}/${z}, ${y}/${z}). composition closed.`, 'info');
  };

  return (
    <div id="de-trigono-container" className="flex flex-col h-full bg-[#141618] border-b border-[#2A2D30] p-3 space-y-3">
      <div className="flex justify-between items-start border-b border-[#2A2D30] pb-2">
        <div>
          <CovalentIcon conceptKey="De Trigono Rotator" />
        </div>
      </div>

      {selectedNode && (
        <div className="flex items-center justify-between bg-[#0C0D0E] border border-[#00F0FF]/30 rounded p-1.5 font-mono text-[9px]">
          <div className="flex items-center gap-1.5 text-[#A0A5AB]">
            <span className="w-1.5 h-1.5 bg-[#00F0FF] rounded-full animate-ping shrink-0" />
            <span className="truncate">
              {covMode ? toCovalentGlyphs("LINKED:") : "🔗 LINKED:"} <strong className="text-[#00F0FF]">{covMode ? toCovalentGlyphs(selectedNode.name) : selectedNode.name}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#00FF41] text-[8px] font-bold">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span>{covMode ? toCovalentGlyphs("AUTO_SYNC") : "AUTO-SYNCED"}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center flex-grow">
        {/* Interactive Rotator Plot */}
        <div className="md:col-span-5 flex justify-center py-1">
          <div className="relative w-40 h-40 bg-[#0C0D0E] rounded-full border border-[#2A2D30] flex items-center justify-center">
            {/* Axes */}
            <div className="absolute w-full h-px bg-[#1F2225]" />
            <div className="absolute h-full w-px bg-[#1F2225]" />
            
            {/* Plot SVG */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none select-none">
              <circle cx={svgCenter} cy={svgCenter} r={visualRadius} fill="none" stroke="#2A2D30" strokeDasharray="2 2" />
              {/* Rotated vector line */}
              <line 
                x1={svgCenter} 
                y1={svgCenter} 
                x2={plotX} 
                y2={plotY} 
                stroke="#00F0FF" 
                strokeWidth="2" 
                strokeLinecap="round" 
              />
              <circle cx={plotX} cy={plotY} r="3.5" fill="#00FF41" />
            </svg>
            <div className="absolute top-1.5 left-1.5 text-[8px] text-[#666] font-mono select-none">r = 1.00</div>
          </div>
        </div>

        {/* Mathematical Telemetry */}
        <div className="md:col-span-7 flex flex-col gap-2.5">
          <div className="bg-[#0C0D0E] p-2 border border-[#2A2D30] flex flex-col gap-1 font-mono text-[9px] text-[#BBB]">
            <div className="text-[#666] text-[8px] uppercase border-b border-[#2A2D30] pb-0.5" title={covMode ? "ROT FORMULA MATRIX" : "ROT_FORMULA_MATRIX"}>
              {covMode ? toCovalentGlyphs("ROT FORMULA MATRIX") : "ROT_FORMULA_MATRIX"}
            </div>
            <div className="flex justify-between">
              <span title={covMode ? "R ACTIVE:" : "R_ACTIVE:"}>
                {covMode ? toCovalentGlyphs("R ACTIVE:") : "R_ACTIVE:"}
              </span>
              <span className="text-[#00F0FF] font-bold">({rotor.x}/{rotor.z}, {rotor.y}/{rotor.z})</span>
            </div>
            <div className="flex justify-between">
              <span title={covMode ? "V PRIME:" : "V_PRIME:"}>
                {covMode ? toCovalentGlyphs("V PRIME:") : "V_PRIME:"}
              </span>
              <span className="text-[#00FF41] font-bold">({numX}/{rotor.z}, {numY}/{rotor.z})</span>
            </div>
            <div className="flex justify-between">
              <span title={covMode ? "FPU LOSS:" : "FPU_LOSS:"}>
                {covMode ? toCovalentGlyphs("FPU LOSS:") : "FPU_LOSS:"}
              </span>
              <span className="text-[#00FF41] font-bold">0.00000000000000%</span>
            </div>
          </div>

          {/* Selector Buttons */}
          <div className="flex flex-col gap-1">
            <div className="text-[8px] text-[#666] uppercase font-mono tracking-wider" title={covMode ? "PYTHAG ROTOR SEL:" : "PYTHAG_ROTOR_SEL:"}>
              {covMode ? toCovalentGlyphs("PYTHAG ROTOR SEL:") : "PYTHAG_ROTOR_SEL:"}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => handleToggleRotor(3, 4, 5, '3/5, 4/5')} 
                className={`font-mono text-[8px] px-2 py-1 rounded-sm border transition-all text-center cursor-pointer ${
                  rotor.z === 5 
                    ? 'border-[#00F0FF] bg-[#00F0FF]/5 text-[#00F0FF]' 
                    : 'border-[#2A2D30] bg-[#0C0D0E] text-[#888] hover:text-[#BBB]'
                }`}
              >
                3² + 4² = 5² {covMode ? toCovalentGlyphs("R_A") : "(R_A)"}
              </button>
              <button 
                onClick={() => handleToggleRotor(5, 12, 13, '5/13, 12/13')} 
                className={`font-mono text-[8px] px-2 py-1 rounded-sm border transition-all text-center cursor-pointer ${
                  rotor.z === 13 
                    ? 'border-[#00F0FF] bg-[#00F0FF]/5 text-[#00F0FF]' 
                    : 'border-[#2A2D30] bg-[#0C0D0E] text-[#888] hover:text-[#BBB]'
                }`}
              >
                5² + 12² = 13² {covMode ? toCovalentGlyphs("R_B") : "(R_B)"}
              </button>
              <button 
                onClick={() => handleToggleRotor(8, 15, 17, '8/17, 15/17')} 
                className={`font-mono text-[8px] px-2 py-1 rounded-sm border transition-all text-center cursor-pointer ${
                  rotor.z === 17 
                    ? 'border-[#00F0FF] bg-[#00F0FF]/5 text-[#00F0FF]' 
                    : 'border-[#2A2D30] bg-[#0C0D0E] text-[#888] hover:text-[#BBB]'
                }`}
              >
                8² + 15² = 17² {covMode ? toCovalentGlyphs("R_C") : "(R_C)"}
              </button>
              <button 
                onClick={() => handleToggleRotor(20, 21, 29, '20/29, 21/29')} 
                className={`font-mono text-[8px] px-2 py-1 rounded-sm border transition-all text-center cursor-pointer ${
                  rotor.z === 29 
                    ? 'border-[#00F0FF] bg-[#00F0FF]/5 text-[#00F0FF]' 
                    : 'border-[#2A2D30] bg-[#0C0D0E] text-[#888] hover:text-[#BBB]'
                }`}
              >
                20² + 21² = 29² {covMode ? toCovalentGlyphs("R_D") : "(R_D)"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  function handleToggleRotor(x: number, y: number, z: number, label: string) {
    handleSelectRotor(x, y, z, label);
  }
}
