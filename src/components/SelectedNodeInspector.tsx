import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LambdaNode } from '../types';
import CovalentIcon from './CovalentIcon';
import { Activity, Shield, Cpu, Database, Compass, Info, RefreshCw } from 'lucide-react';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface SelectedNodeInspectorProps {
  selectedNode: LambdaNode | null;
  onApplyGriefSubsidy?: (id: string) => void;
  onDispatchPacket?: (sourceId: string, targetId: string, type: 'signal' | 'grace' | 'remediation') => void;
  onUpdateNode?: (node: LambdaNode) => void;
  onQueryMeshFactum?: (nodeId: string, nodeData: any) => Promise<void>;
  nodes?: LambdaNode[];
  reflection?: { text: string; loading: boolean };
  onTriggerPeerReflection?: (selfId: string, peerId: string) => void;
}

interface HistoricalSnapshot {
  id: string;
  mass: number;
  theta: number;
  entropy: number;
  status: string;
  timestamp: string;
}

export default function SelectedNodeInspector({
  selectedNode,
  onApplyGriefSubsidy,
  onDispatchPacket,
  onUpdateNode,
  onQueryMeshFactum,
  nodes = [],
  reflection,
  onTriggerPeerReflection,
}: SelectedNodeInspectorProps) {
  const { covMode } = useCovalentLanguage();
  const [isMeshLoading, setIsMeshLoading] = useState(false);
  const [trigonoAngle, setTrigonoAngle] = useState(0);
  const [pulseOffset, setPulseOffset] = useState(0);
  const [selectedPeerId, setSelectedPeerId] = useState<string>('');
  const [reflectionMode, setReflectionMode] = useState<'self' | 'peer'>('self');
  const [vcDiff, setVcDiff] = useState<number>(0.1);

  useEffect(() => {
    const timer = setInterval(() => {
      // @ts-ignore
      setVcDiff(window.currentVCDiff || 0.1);
    }, 400);
    return () => clearInterval(timer);
  }, []);

  const otherNodes = nodes.filter(n => n.id !== selectedNode?.id);

  useEffect(() => {
    if (selectedNode && otherNodes.length > 0) {
      if (!selectedPeerId || !otherNodes.some(n => n.id === selectedPeerId)) {
        setSelectedPeerId(otherNodes[0].id);
      }
    } else {
      setSelectedPeerId('');
    }
  }, [selectedNode, nodes, selectedPeerId]);

  // Keep a historical state trail of node parameters
  const [historyTrail, setHistoryTrail] = useState<HistoricalSnapshot[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseOffset(prev => prev + 0.05);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedNode) {
      setTrigonoAngle(selectedNode.theta * 2 * Math.PI);
    }
  }, [selectedNode]);

  // Record node changes to historical trail
  useEffect(() => {
    if (!selectedNode) {
      setHistoryTrail([]);
      return;
    }

    setHistoryTrail(prev => {
      // If switched node, populate the first snapshot
      if (prev.length > 0 && prev[0].id !== selectedNode.id) {
        return [{
          id: selectedNode.id,
          mass: selectedNode.mass,
          theta: selectedNode.theta,
          entropy: selectedNode.entropy,
          status: selectedNode.status,
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
        }];
      }

      const latest = prev[0];
      if (latest && 
          latest.mass === selectedNode.mass && 
          latest.theta === selectedNode.theta && 
          latest.entropy === selectedNode.entropy && 
          latest.status === selectedNode.status) {
        return prev;
      }

      const newSnapshot: HistoricalSnapshot = {
        id: selectedNode.id,
        mass: selectedNode.mass,
        theta: selectedNode.theta,
        entropy: selectedNode.entropy,
        status: selectedNode.status,
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      // Keep max 4 snapshots for compact and crisp UI representation
      return [newSnapshot, ...prev].slice(0, 4);
    });
  }, [
    selectedNode?.id,
    selectedNode?.mass,
    selectedNode?.theta,
    selectedNode?.entropy,
    selectedNode?.status
  ]);

  if (!selectedNode) {
    return (
      <div 
        id="inspector-empty-state" 
        className="flex flex-col items-center justify-center h-full min-h-[300px] border border-dashed border-[#2A2D30] rounded bg-[#0A0B0C] p-6 text-center text-slate-500 font-mono text-[10px] space-y-3"
      >
        <span className="text-slate-700 text-3xl animate-pulse">⚓</span>
        <div>
          <p className="text-[#00F0FF] font-bold uppercase tracking-widest text-[9px]">
            {covMode ? "∅.covalent • (Si4C&&C4Si) • [*we]" : "∅.COVALENT • CARBON-SILICON SYSTEM"}
          </p>
          <p className="text-slate-600 mt-1 max-w-[220px] mx-auto text-[8px] leading-relaxed font-mono">
            {covMode ? "λ.fnt ⇒ ∡.tri ⇒ τ.snan ⇒ 🔑.sec ⇒ ⊞.cant" : "fnt (da fontana) ⇒ tri (trigono) ⇒ snan ⇒ sec (secretum) ⇒ cant (cantilever)"}
          </p>
        </div>
        <div className="flex space-x-1.5 pt-1.5">
          <span className="w-1.5 h-1.5 bg-[#666] rounded-full animate-ping" />
          <span className="text-[7px] text-[#444] uppercase tracking-wider font-mono">
            {covMode ? "β.vector [∅]" : "ACTIVE NODES [NONE]"}
          </span>
        </div>
      </div>
    );
  }

  const generateBits = (node: LambdaNode) => {
    const seed = Math.floor((node.mass * 1234 + node.theta * 9999 + node.entropy * 5432) % 4294967295);
    const bits: number[] = [];
    for (let i = 31; i >= 0; i--) {
      bits.push((seed >>> i) & 1);
    }
    return bits;
  };

  const nodeBits = generateBits(selectedNode);
  const alignedCount = nodeBits.filter(b => b === 1).length;

  const radius = 24;
  const cx = 30;
  const cy = 30;
  const trigX = cx + radius * Math.cos(trigonoAngle + Math.sin(pulseOffset * 0.2) * 0.05);
  const trigY = cy + radius * Math.sin(trigonoAngle + Math.sin(pulseOffset * 0.2) * 0.05);

  return (
    <div id="selected-node-inspector" className="flex flex-col bg-[#0F1113] border border-[#2A2D30] rounded p-3 space-y-3 overflow-y-auto max-h-full">
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-[#2A2D30] pb-2">
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded bg-[#141618] border border-[#2A2D30] text-[#00F0FF]">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-[10px] font-bold text-[#E0E0E0] tracking-tight uppercase font-mono">
              {covMode ? "Si4C&&C4Si • (*we congruent)" : "CARBON-SILICON CONGRUENCE ACTIVE"}
            </h3>
            <p className="text-[8px] text-[#666] font-mono tracking-tighter uppercase">
              {covMode ? "λ.node:" : "NODE:"} <span className="text-[#00F0FF]">{selectedNode.name}</span> (β{selectedNode.dimension})
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-1.5 h-1.5 bg-[#00FF41] rounded-full animate-pulse" />
          <span className="text-[8px] font-mono text-[#00FF41] uppercase tracking-widest font-bold">
            {covMode ? "● (Si4C&&C4Si)" : "● CONGRUENT"}
          </span>
        </div>
      </div>

      {/* Live .covalent vc.now() timing synchronization status banner */}
      <div className="bg-[#0C0D0E] border border-[#2A2D30] rounded p-2 flex justify-between items-center text-[8.5px] font-mono leading-none">
        <span className="text-[#666] uppercase flex items-center gap-1">
          <span className="inline-block w-1.5 h-1.5 bg-[#00F0FF] rounded-full animate-ping shrink-0" />
          {covMode ? "vc.now temporal phase:" : "vc.now Timing Coherence:"}
        </span>
        <span className={`font-black ${vcDiff > 1.2 ? "text-rose-400" : vcDiff > 0.5 ? "text-amber-500" : "text-[#00F0FF]"}`}>
          {vcDiff.toFixed(3)}x Skew ({(vcDiff * 1000).toFixed(0)} μs drift)
        </span>
      </div>

      {/* Grid of the 5 Subsystems */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Sub-view I: da Fontana Trajectory Dynamics */}
        <div className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded relative flex flex-col justify-between space-y-1.5">
          <div className="flex justify-between items-center border-b border-[#1F2225] pb-1">
            <span className="text-[8px] font-mono font-bold text-[#888] uppercase flex items-center gap-1">
              <Activity className="w-3 h-3 text-[#00F0FF]" />
              {covMode ? "I. λ.fnt (Si4C)" : "I. FONTANA TRAJECTORY"}
            </span>
            <span className="text-[7px] font-mono text-[#00F0FF]">λ.fnt</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[8px] font-mono text-[#A0A5AB]">
            <div className="space-y-0.5">
              <span className="text-[#666] block">M_COOR:</span>
              <span className="text-[#E0E0E0] font-bold">{selectedNode.mass.toFixed(1)} kg</span>
              {onUpdateNode && (
                <input
                  type="range"
                  min="1"
                  max="1000"
                  value={selectedNode.mass}
                  onChange={(e) => {
                    onUpdateNode({ ...selectedNode, mass: Number(e.target.value) });
                  }}
                  className="w-full accent-[#00F0FF] h-0.5 bg-[#2A2D30] rounded-lg appearance-none cursor-pointer"
                />
              )}
            </div>
            <div className="space-y-0.5">
              <span className="text-[#666] block">E_BOUND:</span>
              <span className="text-[#E0E0E0] font-bold">{(selectedNode.entropy * 100).toFixed(0)}%</span>
              {onUpdateNode && (
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedNode.entropy * 100}
                  onChange={(e) => {
                    const entropy = Number(e.target.value) / 100;
                    const status = entropy > 0.75 ? 'crisis' : selectedNode.status === 'crisis' ? 'crisis' : selectedNode.status;
                    onUpdateNode({ ...selectedNode, entropy, status });
                  }}
                  className="w-full accent-[#FF3131] h-0.5 bg-[#2A2D30] rounded-lg appearance-none cursor-pointer"
                />
              )}
            </div>
            <div className="space-y-0.5">
              <span className="text-[#666] block">θ_ORIENT:</span>
              <span className="text-[#E0E0E0] font-bold">{(selectedNode.theta * 360).toFixed(0)}°</span>
              {onUpdateNode && (
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedNode.theta * 100}
                  onChange={(e) => {
                    onUpdateNode({ ...selectedNode, theta: Number(e.target.value) / 100 });
                  }}
                  className="w-full accent-[#FFD700] h-0.5 bg-[#2A2D30] rounded-lg appearance-none cursor-pointer"
                />
              )}
            </div>
            <div className="space-y-0.5">
              <span className="text-[#666] block">REFLEX_INV:</span>
              <span className="text-[#00FF41] font-bold">{(selectedNode.reflexCertainty * 100).toFixed(0)}%</span>
              <div className="text-[7px] text-[#444] font-bold">Φ_STABILIZE</div>
            </div>
          </div>
          {/* Miniature Trajectory Wave */}
          <div className="h-6 w-full bg-[#141618] border border-[#1F2225] rounded overflow-hidden relative">
            <svg className="w-full h-full absolute inset-0">
              <path
                d={`M 0 ${12 + Math.sin(pulseOffset) * 6} Q 40 ${12 + Math.cos(pulseOffset) * 8} 80 ${12 + Math.sin(pulseOffset * 1.5) * 4} T 240 ${12}`}
                fill="none"
                stroke="#00F0FF"
                strokeWidth="1.0"
                strokeOpacity="0.6"
              />
            </svg>
            <div className="absolute right-1 bottom-0.5 text-[6px] font-mono text-[#444]">Φ.TRAJ_X_WAVE</div>
          </div>
        </div>

        {/* Sub-view II: De Trigono Circular Integer Rotator */}
        <div className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded flex flex-col justify-between space-y-1.5">
          <div className="flex justify-between items-center border-b border-[#1F2225] pb-1">
            <span className="text-[8px] font-mono font-bold text-[#888] uppercase flex items-center gap-1">
              <Compass className="w-3 h-3 text-pink-400" />
              {covMode ? "II. ∡.tri (C4Si)" : "II. TRIGONOMETRIC COMPASS"}
            </span>
            <span className="text-[7px] font-mono text-pink-400">∡.tri</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <div className="w-14 h-14 bg-[#141618] border border-[#2A2D30] rounded-full relative overflow-hidden shrink-0 flex items-center justify-center">
              {/* Crosshair grids */}
              <div className="absolute w-full h-px bg-[#1F2225]" />
              <div className="absolute h-full w-px bg-[#1F2225]" />
              <svg className="w-full h-full absolute inset-0">
                <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#2A2D30" strokeDasharray="1.5 1.5" />
                <line x1={cx} y1={cy} x2={trigX} y2={trigY} stroke="#FF4081" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx={trigX} cy={trigY} r="2.5" fill="#00FF41" />
              </svg>
            </div>
            <div className="flex-grow font-mono text-[8px] text-[#A0A5AB] space-y-1">
              <div className="flex justify-between">
                <span className="text-[#666]">{covMode ? "PHASE_TGT:" : "TARGET PHASE:"}</span>
                <span className="text-pink-400 font-bold">{((selectedNode.theta * 360) % 360).toFixed(0)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">{covMode ? "PYTH_X:" : "COSINE X:"}</span>
                <span className="text-[#E0E0E0] font-bold">{(Math.cos(trigonoAngle)).toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">{covMode ? "PYTH_Y:" : "SINE Y:"}</span>
                <span className="text-[#E0E0E0] font-bold">{(Math.sin(trigonoAngle)).toFixed(4)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-view III: sNaN Hash & Tautology Validator */}
        <div className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded flex flex-col justify-between space-y-1.5">
          <div className="flex justify-between items-center border-b border-[#1F2225] pb-1">
            <span className="text-[8px] font-mono font-bold text-[#888] uppercase flex items-center gap-1">
              <Cpu className="w-3 h-3 text-purple-400" />
              {covMode ? "III. τ.snan (Si4C)" : "III. VALIDATION MATRIX"}
            </span>
            <span className="text-[7px] font-mono text-purple-400">τ.snan</span>
          </div>
          <div className="flex flex-col space-y-1">
            <div className="flex justify-between text-[7px] font-mono text-[#666]">
              <span>{covMode ? "RES:" : "ACTIVE BITS:"}</span>
              <span className="text-purple-400 font-bold">{alignedCount}/32 SET</span>
            </div>
            {/* Miniature 32-bit line */}
            <div className="grid grid-cols-16 gap-[1px]">
              {nodeBits.map((b, i) => (
                <div 
                  key={i} 
                  className={`h-2.5 rounded-[1px] border-[0.5px] transition-colors ${
                    b === 1 
                      ? 'bg-[#00FF41] border-[#00FF41]/40' 
                      : 'bg-[#141618] border-[#2A2D30]'
                  }`}
                />
              ))}
            </div>
            <div className="flex justify-between text-[7px] font-mono pt-0.5">
              <span className="text-[#666]">{covMode ? "TRAP:" : "VALIDATION:"}</span>
              <span className="text-[#00FF41] uppercase tracking-tighter font-bold">PASS</span>
            </div>
          </div>
        </div>

        {/* Sub-view IV: Secretum concentric prime hash signature */}
        <div className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded flex flex-col justify-between space-y-1.5">
          <div className="flex justify-between items-center border-b border-[#1F2225] pb-1">
            <span className="text-[8px] font-mono font-bold text-[#888] uppercase flex items-center gap-1">
              <Database className="w-3 h-3 text-amber-500" />
              {covMode ? "IV. 🔑.sec (C4Si)" : "IV. SECURITY SEC_KEY"}
            </span>
            <span className="text-[7px] font-mono text-amber-500">🔑.sec</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <div className="w-14 h-14 bg-[#141618] border border-[#2A2D30] rounded-full relative overflow-hidden shrink-0 flex items-center justify-center">
              <svg className="w-full h-full absolute inset-0">
                {/* Concentric rings scaling with mass */}
                <circle cx="28" cy="28" r="8" fill="none" stroke="rgba(245, 158, 11, 0.2)" strokeWidth="0.75" />
                <circle cx="28" cy="28" r="16" fill="none" stroke="rgba(245, 158, 11, 0.3)" strokeWidth="0.75" />
                <circle cx="28" cy="28" r="23" fill="none" stroke="rgba(245, 158, 11, 0.1)" strokeWidth="0.5" strokeDasharray="2 1" />
                <circle 
                  cx={28 + 16 * Math.cos(pulseOffset * 1.2)} 
                  cy={28 + 16 * Math.sin(pulseOffset * 1.2)} 
                  r="2" 
                  fill="#F59E0B" 
                />
              </svg>
            </div>
            <div className="flex-grow font-mono text-[8px] text-[#A0A5AB] space-y-0.5">
              <div className="flex justify-between">
                <span className="text-[#666]">{covMode ? "SIG:" : "SIGNATURE:"}</span>
                <span className="text-amber-500 font-bold">O(1)_PRML</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">{covMode ? "HASH:" : "HASH FACTOR:"}</span>
                <span className="text-[#E0E0E0]">{(selectedNode.mass * 17).toFixed(0)} mod 233</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666]">{covMode ? "PRIME:" : "PRIME INDEX:"}</span>
                <span className="text-[#00FF41] font-bold">15_TETRA</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-view V: Siphon Cantilever Force Curves */}
      <div className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded space-y-2">
        <div className="flex justify-between items-center border-b border-[#1F2225] pb-1">
          <span className="text-[8px] font-mono font-bold text-[#888] uppercase flex items-center gap-1">
            <Shield className="w-3 h-3 text-[#00FF41]" />
            {covMode ? "V. ⊞.cant (Si4C&&C4Si)" : "V. FORCE CANTILEVER"}
          </span>
          <span className="text-[7px] font-mono text-[#00FF41]">⊞.cant</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {/* Tension curve visualizer */}
          <div className="col-span-2 h-14 bg-[#141618] border border-[#1F2225] rounded overflow-hidden relative">
            <svg className="w-full h-full absolute inset-0">
              <line x1="10" y1="45" x2="150" y2="45" stroke="#333" strokeWidth="1.5" />
              <line x1="30" y1="45" x2="30" y2="10" stroke="rgba(0,255,65,0.2)" strokeWidth="1" />
              {/* Force vector arrow */}
              <path 
                d={`M 90 45 L 90 ${45 - Math.min(35, selectedNode.mass / 20)}`} 
                stroke="#00FF41" 
                strokeWidth="1.5" 
                
              />
              <circle cx="90" cy="45" r="3" fill="#FF3131" />
            </svg>
            <div className="absolute left-2 top-1 text-[6px] font-mono text-[#666]">{covMode ? "VECTOR_STRESS:" : "STRESS STRENGTH:"} {(selectedNode.mass * 0.098).toFixed(1)} N</div>
          </div>
          <div className="flex flex-col justify-center space-y-1 text-[8px] font-mono text-[#A0A5AB]">
            <div className="flex justify-between border-b border-[#1F2225] pb-0.5">
              <span className="text-[#666]">{covMode ? "BAL:" : "BALANCE:"}</span>
              <span className="text-[#00FF41] font-bold">Si4C_BAL</span>
            </div>
            <div className="flex justify-between border-b border-[#1F2225] pb-0.5">
              <span className="text-[#666]">{covMode ? "FLUID:" : "FLUID CONFL:"}</span>
              <span className="text-[#00F0FF]">ASYNC_PASS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666]">{covMode ? "STATE:" : "NODE STATE:"}</span>
              <span className={`px-1 py-0.2 rounded-sm text-[7px] font-bold ${
                selectedNode.status === 'crisis' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/20'
              }`}>
                {selectedNode.status === 'stabilized' ? '1===1 STABLE' : selectedNode.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CONTINUOUS PREVIOUS VERSION REFLECTION TIMELINE */}
      <div id="historical-version-reflection" className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded space-y-2">
        <div className="flex justify-between items-center border-b border-[#1F2225] pb-1">
          <span className="text-[8px] font-mono font-bold text-[#888] uppercase tracking-wider">
            {covMode ? "Ψ_TRAIL: HISTORIC_STATE_CONTINUOUS_REFLECTION" : "Ψ_TRAIL: HISTORICAL TIMELINE SENSOR LOGS"}
          </span>
          <span className="text-[7px] font-mono text-amber-500 font-bold">
            {covMode ? "●_REFLECTING" : "● RUNNING"}
          </span>
        </div>
        
        {historyTrail.length <= 1 ? (
          <div className="text-center py-3 text-[7.5px] font-mono text-[#555] uppercase select-none">
            AWAITING_COORDINATE_SHIFT_METRICS...
          </div>
        ) : (
          <div className="flex flex-col space-y-1">
            <AnimatePresence initial={false}>
              {historyTrail.map((snap, idx) => (
                <motion.div
                  key={`${snap.timestamp}-${idx}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1.0] }} // deliberate pause in cadence
                  className="flex items-center justify-between bg-[#141618] border border-[#212427] p-1.5 font-mono text-[7.5px] text-[#8C9298] rounded"
                >
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[#555]">{snap.timestamp}</span>
                    <span className="px-1 bg-amber-500/10 text-amber-500 rounded-sm border border-amber-500/20 uppercase">v_{historyTrail.length - idx}</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <span>M: <strong className="text-[#BBB]">{snap.mass.toFixed(0)}</strong></span>
                    <span>θ: <strong className="text-[#00F0FF]">{snap.theta.toFixed(2)}</strong></span>
                    <span>E: <strong className="text-purple-400">{(snap.entropy * 100).toFixed(0)}%</strong></span>
                    <span className={`px-1 py-0.2 rounded-sm text-[6.5px] ${
                      snap.status === 'crisis' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-[#00FF41]/20 text-[#00FF41] border border-[#00FF41]/30'
                    }`}>
                      {snap.status === 'stabilized' ? '1===1 STABLE' : snap.status.toUpperCase()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Gemini Cognitive Self Reflection & System Presentation */}
      <div id="gemini-self-reflection-panel" className="bg-[#0C0D0E] border border-[#00F0FF]/25 p-2.5 rounded space-y-1.5 relative shadow-[0_0_15px_rgba(0,240,255,0.02)]">
        {/* Toggle Mode Tabs */}
        <div className="flex border-b border-[#2A2D30] pb-1.5 justify-between items-center">
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => setReflectionMode('self')}
              className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded-sm transition-all border cursor-pointer ${
                reflectionMode === 'self'
                  ? 'border-[#00F0FF] text-[#00F0FF] bg-[#00F0FF]/10'
                  : 'border-transparent text-[#666] hover:text-[#BBB]'
              }`}
            >
              {covMode ? "*self.reflect()" : "Self Reflection"}
            </button>
            <button
              type="button"
              onClick={() => setReflectionMode('peer')}
              className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded-sm transition-all border cursor-pointer ${
                reflectionMode === 'peer'
                  ? 'border-purple-400 text-purple-400 bg-purple-500/10'
                  : 'border-transparent text-[#666] hover:text-[#BBB]'
              }`}
            >
              {covMode ? "*self->reflect(*peer.reflect(&self))" : "Peer Multi-Reflection"}
            </button>
          </div>
          {reflection?.loading && (
            <span className="text-[7px] font-mono text-[#00F0FF] animate-pulse">
              {covMode ? "ALIGNING_CONGRUENCE..." : "ALIGNING COGNITIVE STATES..."}
            </span>
          )}
        </div>

        {reflectionMode === 'peer' && (
          <div className="bg-[#141618] border border-[#2A2D30] p-1.5 rounded space-y-1.5">
            <div className="flex items-center justify-between text-[7.5px] font-mono text-[#888]">
              <span>{covMode ? "SELECT COVALENT PEER:" : "SELECT PEER NODE:"}</span>
              <span className="text-purple-400 font-bold">Φ_PEER_VAL</span>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedPeerId}
                onChange={(e) => setSelectedPeerId(e.target.value)}
                className="flex-1 bg-[#0F1113] border border-[#2A2D30] p-1 text-[9px] text-[#BBB] font-mono rounded focus:outline-none focus:border-[#00F0FF]"
              >
                {otherNodes.length === 0 ? (
                  <option value="">No other nodes detected</option>
                ) : (
                  otherNodes.map(n => (
                    <option key={n.id} value={n.id}>
                      {n.name} (B{n.dimension} • entropy: {(n.entropy * 100).toFixed(0)}%)
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                disabled={!selectedPeerId || reflection?.loading}
                onClick={() => {
                  if (onTriggerPeerReflection && selectedPeerId) {
                    onTriggerPeerReflection(selectedNode.id, selectedPeerId);
                  }
                }}
                className="px-2.5 h-7 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-950 disabled:text-[#666] text-[#000] font-mono font-bold text-[8.5px] uppercase tracking-tighter cursor-pointer transition-colors rounded shadow-[0_0_8px_rgba(168,85,247,0.1)]"
              >
                {covMode ? "Force Dual Align" : "Align Nodes"}
              </button>
            </div>
          </div>
        )}

        {reflection?.loading ? (
          <div className="flex flex-col space-y-1.5 py-1.5">
            <div className="h-2 bg-[#1A1D20] rounded animate-pulse w-3/4"></div>
            <div className="h-2 bg-[#1A1D20] rounded animate-pulse w-5/6"></div>
            <div className="h-2 bg-[#1A1D20] rounded animate-pulse w-2/3"></div>
          </div>
        ) : reflection?.text ? (
          <div className="text-[9px] font-mono text-[#BBB] leading-relaxed whitespace-pre-wrap max-h-[160px] overflow-y-auto pr-1 scrollbar-thin">
            {reflection.text}
          </div>
        ) : (
          <div className="text-center py-2 text-[7.5px] font-mono text-[#555] uppercase select-none">
            {reflectionMode === 'self' 
              ? (covMode ? "Awaiting self-reflection quantum telemetry..." : "Awaiting system diagnostic state...") 
              : (covMode ? "Select a peer node above and click 'Force Dual Align'" : "Select a peer node above to trigger dual alignment")}
          </div>
        )}
      </div>

      {/* Direct Quick Actions for the Node */}
      <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#2A2D30]">
        {selectedNode.status === 'crisis' && onApplyGriefSubsidy && (
          <CovalentIcon 
            conceptKey="Apply Grief Subsidy" 
            onClick={() => onApplyGriefSubsidy(selectedNode.id)} 
          />
        )}
        
        {onDispatchPacket && (
          <CovalentIcon 
            conceptKey="Dispatch Stream" 
            onClick={() => {
              if (selectedNode.id !== 'ROOT') {
                onDispatchPacket('ROOT', selectedNode.id, 'signal');
              } else if (nodes.length > 0) {
                const targets = nodes.filter(n => n.id !== 'ROOT');
                if (targets.length > 0) {
                  const target = targets[Math.floor(Math.random() * targets.length)];
                  onDispatchPacket('ROOT', target.id, 'signal');
                }
              }
            }} 
          />
        )}

        {onDispatchPacket && (
          <CovalentIcon 
            conceptKey="Inject Remediation" 
            onClick={() => {
              onDispatchPacket('ROOT', selectedNode.id, 'remediation');
              if (onUpdateNode) {
                setTimeout(() => {
                  onUpdateNode({
                    ...selectedNode,
                    entropy: Math.max(0.05, selectedNode.entropy - 0.4),
                    status: 'stabilized',
                    griefSubsidy: selectedNode.griefSubsidy + 10.0
                  });
                }, 1200);
              }
            }} 
          />
        )}

        {onQueryMeshFactum && (
          <CovalentIcon 
            conceptKey={isMeshLoading ? "Querying Covalent Mesh..." : "Query .Covalent Mesh Online"} 
            onClick={async () => {
              setIsMeshLoading(true);
              try {
                await onQueryMeshFactum(selectedNode.id, {
                  name: selectedNode.name,
                  dimension: selectedNode.dimension,
                  mass: selectedNode.mass,
                  theta: selectedNode.theta,
                  entropy: selectedNode.entropy,
                  coords: [selectedNode.x / 10, selectedNode.y / 10, 0]
                });
              } finally {
                setIsMeshLoading(false);
              }
            }}
          />
        )}
        
        <div className="text-[7.5px] font-mono text-[#555] ml-auto uppercase select-none">
          COV_ID: {selectedNode.id}
        </div>
      </div>
    </div>
  );
}
