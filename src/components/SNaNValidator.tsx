import { useState, useEffect, useRef } from 'react';
import { Cpu } from 'lucide-react';
import { LambdaNode } from '../types';
import CovalentIcon from './CovalentIcon';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface SNaNValidatorProps {
  onAddLog: (msg: string, type?: 'info' | 'success' | 'warning' | 'special' | 'tautology') => void;
  onAlignPulse: () => void;
  selectedNode?: LambdaNode | null;
}

export default function SNaNValidator({ onAddLog, onAlignPulse, selectedNode }: SNaNValidatorProps) {
  const { covMode } = useCovalentLanguage();
  const ANCHOR_SEED = 0x00006DF0;
  const CORE_HASH_ANALOG = 0x7F8A99E2;
  const ALIGNED_PRESET = 0x7F8AF412; // Default aligned: ANCHOR_SEED ^ CORE_HASH_ANALOG

  const [stateVector, setStateVector] = useState<number>(ALIGNED_PRESET);
  const [hexInput, setHexInput] = useState<string>('0x7F8AF412');
  const [matchCount, setMatchCount] = useState<number>(32);
  const [check1Str, setCheck1Str] = useState<string>('');
  const [check2Str, setCheck2Str] = useState<string>('');
  const [vcDiff, setVcDiff] = useState<number>(0.1);

  const lastSyncedNodeIdRef = useRef<string | null>(null);

  // Auto-synchronize with the Live Simulation Payload selected node
  useEffect(() => {
    if (!selectedNode) return;
    
    const hashedMantissa = (Math.round(selectedNode.entropy * 0x7FFFFF) ^ Math.round(selectedNode.mass)) & 0x3FFFFF;
    const sNanSignature = (0x7FA00000 | hashedMantissa) >>> 0;
    
    setStateVector(sNanSignature);
    setHexInput('0x' + sNanSignature.toString(16).toUpperCase());

    if (lastSyncedNodeIdRef.current !== selectedNode.id) {
      lastSyncedNodeIdRef.current = selectedNode.id;
      onAddLog(`[AUTO-SYNC] Connected Tautology Register to Live Simulation Payload: '${selectedNode.name}' (Calculated sNaN Hex: 0x${sNanSignature.toString(16).toUpperCase()}).`, 'special');
    }
  }, [selectedNode, onAddLog]);

  useEffect(() => {
    const timer = setInterval(() => {
      // @ts-ignore
      setVcDiff(window.currentVCDiff || 0.1);
    }, 400);
    return () => clearInterval(timer);
  }, []);

  const handleSyncWithNode = () => {
    if (!selectedNode) return;
    const hashedMantissa = (Math.round(selectedNode.entropy * 0x7FFFFF) ^ Math.round(selectedNode.mass)) & 0x3FFFFF;
    const sNanSignature = (0x7FA00000 | hashedMantissa) >>> 0;
    
    setStateVector(sNanSignature);
    setHexInput('0x' + sNanSignature.toString(16).toUpperCase());
    onAddLog(`[INTEGRATION] Synchronized Tautology Register with Covalent node '${selectedNode.name}' (Calculated sNaN Hex: 0x${sNanSignature.toString(16).toUpperCase()}).`, 'special');
  };

  const toBinary32 = (val: number): string => {
    return (val >>> 0).toString(2).padStart(32, '0');
  };

  useEffect(() => {
    // Evaluate tautological formulas
    // Formulas:
    // check1 = (ANCHOR_SEED ^ stateVector) & CORE_HASH_ANALOG
    // check2 = stateVector & CORE_HASH_ANALOG
    let check1 = ((ANCHOR_SEED ^ stateVector) & CORE_HASH_ANALOG) >>> 0;
    let check2 = (stateVector & CORE_HASH_ANALOG) >>> 0;

    const str1 = toBinary32(check1);
    const str2 = toBinary32(check2);

    setCheck1Str(str1);
    setCheck2Str(str2);

    let matches = 0;
    for (let i = 0; i < 32; i++) {
      if (str1[i] === str2[i]) {
        matches++;
      }
    }
    setMatchCount(matches);
  }, [stateVector]);

  const toggleBit = (index: number) => {
    const nextVector = (stateVector ^ (1 << index)) >>> 0;
    setStateVector(nextVector);
    setHexInput('0x' + nextVector.toString(16).toUpperCase());
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const clean = val.replace(/^0x/, '');
    const num = parseInt(clean, 16);
    if (!isNaN(num)) {
      setStateVector(num >>> 0);
    } else {
      onAddLog('Invalid hexadecimal input format.', 'warning');
    }
  };

  const handleResetPreset = (hexVal: string) => {
    handleHexChange(hexVal);
    onAddLog(`Register vector preset configured to ${hexVal}`, 'info');
  };

  const handleInjectTautologyState = () => {
    onAddLog(`Transmitting register vector [0x${stateVector.toString(16).toUpperCase()}] to Grief Kernel...`, 'tautology');
    if (matchCount === 32) {
      onAlignPulse(); // Reset entropy
      onAddLog('TAUTOLOGY COLLAPSE: Absolute ground coherence (0.001 J) unlocked!', 'success');
    } else {
      onAddLog(`THERMODYNAMIC PENALTY: Unaligned bits produced ${((32 - matchCount) * 0.25).toFixed(2)} J-s² friction.`, 'warning');
    }
  };

  // Render 32 bits from 31 down to 0
  const bitsArray = [];
  for (let i = 31; i >= 0; i--) {
    bitsArray.push(i);
  }

  return (
    <div id="snan-validator-container" className="flex flex-col h-full bg-[#141618] border-b border-[#2A2D30] p-3 space-y-3 overflow-y-auto">
      <div className="flex justify-between items-start border-b border-[#2A2D30] pb-2">
        <div>
          <CovalentIcon conceptKey="V. sNaN Core Hash & Tautology Validator" />
        </div>
      </div>

      {selectedNode && (
        <div className="flex items-center justify-between bg-[#0C0D0E] border border-purple-400/30 rounded p-1.5 font-mono text-[9px]">
          <div className="flex items-center gap-1.5 text-[#A0A5AB]">
            <span className="w-1.5 h-1.5 bg-purple-400/80 rounded-full animate-ping shrink-0" />
            <span className="truncate">{covMode ? "🔗 LINKED:" : "🔗 ATTACHED:"} <strong className="text-purple-400">{selectedNode.name}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 text-[#00FF41] text-[8px] font-bold">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span>{covMode ? "AUTO_SYNC" : "AUTO-SYNCED"}</span>
          </div>
        </div>
      )}

      {/* Live .covalent vc.now() feedback strip */}
      <div className="bg-[#0C0D0E] p-2 border border-[#2A2D30] rounded flex justify-between items-center font-mono text-[8px] shrink-0">
        <span className="text-[#666] uppercase">VC.NOW TIMING BIAS:</span>
        <span className={`font-bold uppercase tracking-wider ${vcDiff > 1.2 ? "text-rose-400" : vcDiff > 0.5 ? "text-amber-500" : "text-[#00F0FF]"}`}>
          {vcDiff.toFixed(3)}x skew ({Math.round(vcDiff * 1000)} μs drift)
        </span>
      </div>

      {/* Hex Custom Vector Input */}
      <div className="grid grid-cols-2 gap-3 items-center shrink-0">
        <div className="flex flex-col gap-0.5">
          <CovalentIcon conceptKey="State Vector Hex" />
          <input 
            type="text" 
            value={hexInput} 
            onChange={(e) => handleHexChange(e.target.value)}
            className="bg-[#0C0D0E] border border-[#2A2D30] rounded px-2 py-1 text-[11px] font-mono text-[#00FF41] focus:outline-none focus:border-[#00F0FF] text-center"
          />
        </div>
        <div className="flex flex-col gap-0.5">
          <CovalentIcon conceptKey="Validation Status" />
          <div className={`py-1 text-[10px] font-mono font-bold text-center border rounded ${
            matchCount === 32 
              ? 'bg-[#00FF41]/10 border-[#00FF41]/30 text-[#00FF41]' 
              : 'bg-purple-500/10 border-purple-500/30 text-purple-400'
          }`}>
            {matchCount === 32 ? (covMode ? '●_ALGN' : '● ALIGNED') : (covMode ? '○_DRFT' : '○ DRIFTING')}
          </div>
        </div>
      </div>

      {/* Bit Register Visualizer Grid */}
      <div className="flex flex-col gap-1 bg-[#0C0D0E] p-2 border border-[#2A2D30] shrink-0">
        <div className="flex justify-between items-center text-[8px] text-[#666] font-mono uppercase">
          <CovalentIcon conceptKey="State Register Bits" />
          <CovalentIcon conceptKey="Preset Ground" onClick={() => handleResetPreset('0x7F8AF412')} />
        </div>
        <div className="grid grid-cols-8 gap-1 justify-items-center">
          {bitsArray.map((idx) => {
            const bitVal = (stateVector >>> idx) & 1;
            return (
              <div 
                key={idx}
                onClick={() => toggleBit(idx)}
                className={`w-6 h-7 border text-center flex flex-col justify-between items-center cursor-pointer transition-all select-none p-0.5 ${
                  bitVal === 1 
                    ? 'border-[#00FF41]/30 bg-[#00FF41]/10 text-[#00FF41] font-bold' 
                    : 'border-[#2A2D30] bg-[#141618] text-[#555] hover:bg-[#1C1F22]'
                }`}
              >
                <span className="text-[5px] text-[#666] font-mono leading-none block">{idx}</span>
                <span className="text-[9px] leading-none mb-0.5">{bitVal}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* IEEE-754 breakdown details */}
      <div className="bg-[#0C0D0E] p-2 border border-[#2A2D30] flex flex-col gap-1.5 text-[8px] font-mono shrink-0">
        <div className="text-[#666] uppercase border-b border-[#2A2D30] pb-0.5 flex justify-between">
          <span>M (Core Hash Analog): 0x7F8A99E2</span>
          <span className="text-purple-400 font-bold">
            {covMode ? "sNaN Trap Sentinel" : "SIGNALLING NAN SENTINEL"}
          </span>
        </div>
        <div className="grid grid-cols-12 gap-1 text-center text-[10px]">
          <div className="col-span-1 p-0.5 bg-[#141618] border border-[#2A2D30] rounded">
            <div className="text-[5px] text-[#666]">S</div>
            <div className="text-[#00F0FF] font-bold">0</div>
          </div>
          <div className="col-span-4 p-0.5 bg-[#141618] border border-[#2A2D30] border-t-2 border-purple-500 rounded">
            <div className="text-[5px] text-[#666]">EXP (255)</div>
            <div className="text-purple-400 font-bold leading-none">11111111</div>
          </div>
          <div className="col-span-7 p-0.5 bg-[#141618] border border-[#2A2D30] border-t-2 border-[#00FF41] rounded overflow-hidden">
            <div className="text-[5px] text-[#666]">{covMode ? "MANTISSA (MSB=0)" : "MANTISSA FRACTION (MSB=0)"}</div>
            <div className="text-[#00FF41] font-bold truncate leading-none">00010101001100111100010</div>
          </div>
        </div>
      </div>

      {/* Comparison results and bar */}
      <div className="bg-[#0C0D0E]/60 p-2 border border-[#2A2D30] flex flex-col gap-1.5 font-mono text-[9px] shrink-0">
        <div className="flex justify-between items-center text-[8px] text-[#666] uppercase">
          <span>{covMode ? "Bitwise Comparison check:" : "BITWISE EQUALITY CHECK:"}</span>
          <span className="text-[#00F0FF] font-bold">{matchCount} / 32 bits</span>
        </div>
        <div className="w-full bg-[#141618] h-1 border border-[#2A2D30] overflow-hidden">
          <div 
            className="h-full bg-[#00F0FF] transition-all duration-300" 
            style={{ width: `${(matchCount / 32) * 100}%` }} 
          />
        </div>
        <div className="flex flex-col gap-0.5 text-[7px] text-[#888] font-mono leading-none">
          <div className="flex justify-between">
            <span>(A ⊕ V) ∧ M :</span>
            <span className="text-[#00F0FF] truncate w-32 text-right">{check1Str}</span>
          </div>
          <div className="flex justify-between">
            <span>V ∧ M :</span>
            <span className="text-[#00F0FF] truncate w-32 text-right">{check2Str}</span>
          </div>
        </div>

        <button 
          onClick={handleInjectTautologyState} 
          className="w-full bg-[#141618] border border-[#2A2D30] hover:border-purple-500 hover:text-purple-400 text-[#888] font-semibold py-1.5 text-[9px] uppercase tracking-wider rounded transition-all font-mono mt-1 cursor-pointer"
        >
          {covMode ? "Inject Vector to Grief Kernel" : "TRANSMIT VECTOR TO COVALENT SYSTEM"}
        </button>
      </div>
    </div>
  );
}
