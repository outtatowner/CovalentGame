import React, { useEffect, useState, useRef } from 'react';
import { CovalentSingularity, ExactStateNode } from '../lib/voynich-covalent-wasm';
import { toCovalentGlyphs, useCovalentLanguage } from '../lib/covalent-lang';
import { RefreshCw, Zap, Layers, Sliders, Settings } from 'lucide-react';

interface BContinuumDashboardProps {
  onSelectNode: (nodeId: string | null) => void;
  selectedNodeId: string | null;
  onAddLog: (text: string, type: 'input' | 'output' | 'error' | 'success' | 'system' | 'header') => void;
}

export default function BContinuumDashboard({
  onSelectNode,
  selectedNodeId,
  onAddLog
}: BContinuumDashboardProps) {
  const { covMode } = useCovalentLanguage();
  const [telemetry, setTelemetry] = useState<ExactStateNode[]>([]);
  const [systemStatus, setSystemStatus] = useState("COLD, EXACT, SECURED");
  const [contractionRate, setContractionRate] = useState(0.85);
  const [pulseCount, setPulseCount] = useState(0);

  // Test Harness state
  const [preset, setPreset] = useState<'lattice' | 'covalent' | 'heat_death' | 'crystallization' | 'custom'>('covalent');
  const [nodeSize, setNodeSize] = useState<number>(6);
  const [customMass, setCustomMass] = useState<number>(500);
  const [customD, setCustomD] = useState<number>(3);
  const [customNoise, setCustomNoise] = useState<number>(0.5);

  const singularityRef = useRef<CovalentSingularity | null>(null);

  useEffect(() => {
    // Initialize the Covalent Manifold via WASM
    const singularity = new CovalentSingularity();
    singularityRef.current = singularity;

    const pulseInterval = setInterval(() => {
      // Trigger the Oxśw Pulse to force Banach contraction (λ = 0.85)
      singularity.synchronize_ecosystem();
      
      // Poll exact state nodes, overriding standard Euclidean math
      const nodes = singularity.get_active_nodes();
      setTelemetry(nodes);
    }, 1000 / 60); // 60Hz Telemetry Polling

    return () => clearInterval(pulseInterval);
  }, []);

  const triggerOxswPulse = () => {
    setPulseCount(prev => prev + 1);
    onAddLog(toCovalentGlyphs(`[WASM_SYS] Oxśw Pulse triggered. Enforcing Banach Contraction (λ = ${contractionRate.toFixed(2)}).`, covMode), 'success');
  };

  const handlePopulate = () => {
    if (singularityRef.current) {
      singularityRef.current.populate_preset(preset, nodeSize, {
        mass: customMass,
        d: customD,
        noise: customNoise
      });
      
      const presetNames: Record<string, string> = {
        lattice: 'Perfect Unity with Lattice',
        covalent: '.covalent Runtime',
        heat_death: 'Heat Death Beginning',
        crystallization: 'Crystallization Death Beginning',
        custom: 'Custom Parameter Synthesis'
      };
      
      onAddLog(
        toCovalentGlyphs(`[sys_arch] Test Harness populated preset: [${presetNames[preset]}] with ${nodeSize} nodes. Re-anchored non-Euclidean manifold coordinates.`, covMode),
        'success'
      );
      setSystemStatus(preset === 'covalent' ? "COLD, EXACT, SECURED" : `TEST_HARNESS: ${preset.toUpperCase()}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-[#0A0D0E] text-[#00F0FF] font-mono space-y-4">
      
      {/* Header section with Covalent glyph labels */}
      <div className="border border-[#00F0FF]/30 bg-[#00F0FF]/5 p-3.5 rounded flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-[0_0_15px_rgba(0,240,255,0.05)]">
        <div>
          <h1 className="text-sm font-bold tracking-widest text-[#00F0FF] flex items-center gap-2">
            <Layers className="w-4 h-4 animate-pulse text-[#00F0FF]" />
            <span title="VC-TIMESPACE // B-CONTINUUM OVERRIDE">
              {toCovalentGlyphs("VC-TIMESPACE // B-CONTINUUM OVERRIDE", covMode)}
            </span>
          </h1>
          <h2 className="text-[10px] text-[#00FF41] mt-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-[#00FF41] rounded-full animate-ping shrink-0" />
            <span title={`ENGINE STATUS: ${systemStatus}`}>
              {toCovalentGlyphs("ENGINE STATUS:", covMode)} {toCovalentGlyphs(systemStatus, covMode)}
            </span>
          </h2>
        </div>
 
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerOxswPulse}
            className="px-2.5 py-1 text-[9px] font-bold border border-[#00FF41]/40 bg-[#00FF41]/15 text-[#00FF41] hover:bg-[#00FF41]/25 active:scale-95 transition-all rounded cursor-pointer uppercase flex items-center gap-1"
          >
            <Zap className="w-3 h-3 text-[#00FF41]" />
            <span title="TRIGGER OXSW PULSE">
              {toCovalentGlyphs("TRIGGER OXSW", covMode)}
            </span>
          </button>
        </div>
      </div>

      {/* SYS_ARCH TEST HARNESS */}
      <div className="border border-[#00F0FF]/20 bg-[#0E1113] p-4 rounded-lg space-y-3 shadow-[inset_0_0_10px_rgba(0,240,255,0.02)]">
        <div className="flex items-center gap-2 border-b border-[#2A2D30] pb-2">
          <Settings className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#E0E0E0] flex items-center gap-1">
            <span>{toCovalentGlyphs("SYS_ARCH MANIFOLD TEST HARNESS", covMode)}</span>
          </h3>
          <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20 font-bold ml-auto">
            SIMULATION_SEED_ENGINE
          </span>
        </div>
 
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Preset Selector */}
          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#666] font-bold block">
              {toCovalentGlyphs("Select Condition Preset", covMode)}
            </label>
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as any)}
              className="w-full bg-[#141618] border border-[#2A2D30] text-[#00F0FF] p-1.5 rounded text-[10px] focus:outline-none focus:border-[#00F0FF]/60 cursor-pointer font-mono"
            >
              <option value="covalent">.covalent Runtime</option>
              <option value="lattice">Perfect Lattice Unity</option>
              <option value="heat_death">Heat Death Beginning</option>
              <option value="crystallization">Crystallization Death</option>
              <option value="custom">Custom Carbon Needs</option>
            </select>
          </div>

          {/* Node Size (Count) */}
          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#666] font-bold block flex justify-between">
              <span>{toCovalentGlyphs("Node Size", covMode)}</span>
              <span className="text-[#00FF41]">{nodeSize}</span>
            </label>
            <input
              type="range"
              min="1"
              max="24"
              value={nodeSize}
              onChange={(e) => setNodeSize(parseInt(e.target.value))}
              className="w-full accent-[#00F0FF] bg-[#141618] h-1.5 rounded-lg cursor-pointer border border-[#2A2D30] mt-1.5"
            />
          </div>

          {/* Conditional Mass (only if custom/applicable) */}
          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#666] font-bold block flex justify-between">
              <span>{toCovalentGlyphs("Base Mass", covMode)}</span>
              <span className="text-amber-500">{customMass}</span>
            </label>
            <input
              type="number"
              value={customMass}
              disabled={preset !== 'custom' && preset !== 'lattice' && preset !== 'crystallization'}
              onChange={(e) => setCustomMass(Math.max(1, parseInt(e.target.value) || 0))}
              className={`w-full bg-[#141618] border text-white p-1 rounded text-[10px] focus:outline-none focus:border-[#00F0FF]/60 font-mono ${
                preset !== 'custom' && preset !== 'lattice' && preset !== 'crystallization' ? 'border-[#2A2D30]/40 text-slate-600 cursor-not-allowed bg-[#101214]' : 'border-[#2A2D30]'
              }`}
            />
          </div>

          {/* Custom Square-Free D Constant */}
          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#666] font-bold block flex justify-between">
              <span>{toCovalentGlyphs("Constant d", covMode)}</span>
              <span className="text-pink-500">√{customD}</span>
            </label>
            <select
              value={customD}
              disabled={preset !== 'custom'}
              onChange={(e) => setCustomD(parseInt(e.target.value))}
              className={`w-full bg-[#141618] border text-white p-1 rounded text-[10px] focus:outline-none focus:border-[#00F0FF]/60 cursor-pointer font-mono ${
                preset !== 'custom' ? 'border-[#2A2D30]/40 text-slate-600 cursor-not-allowed bg-[#101214]' : 'border-[#2A2D30]'
              }`}
            >
              <option value="2">2 (Pythagorean √2)</option>
              <option value="3">3 (Einsteinian √3)</option>
              <option value="5">5 (Golden √5)</option>
              <option value="7">7 (Covalent √7)</option>
              <option value="11">11 (M-Manifold √11)</option>
              <option value="13">13 (SNaN Prime √13)</option>
            </select>
          </div>

          {/* Entropy/Noise Input */}
          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#666] font-bold block flex justify-between">
              <span>{toCovalentGlyphs("Noise/Entropy", covMode)}</span>
              <span className="text-purple-400">{customNoise.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              disabled={preset !== 'custom' && preset !== 'heat_death'}
              value={customNoise}
              onChange={(e) => setCustomNoise(parseFloat(e.target.value))}
              className={`w-full accent-purple-500 h-1.5 rounded-lg cursor-pointer border mt-1.5 ${
                preset !== 'custom' && preset !== 'heat_death' ? 'opacity-30 cursor-not-allowed' : ''
              }`}
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={handlePopulate}
            className="w-full sm:w-auto px-4 py-1.5 text-[10px] font-bold border border-amber-500 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 active:scale-98 transition-all rounded cursor-pointer uppercase flex items-center justify-center gap-1.5 shadow-[0_0_10px_rgba(245,158,11,0.05)] font-mono"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{toCovalentGlyphs("POPULATE COVALENT CONTINUUM", covMode)}</span>
          </button>
        </div>
      </div>

      {/* Grid of Non-Euclidean Exact State Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {telemetry.map((node) => {
          // Translate English names to corresponding Covalent IDs
          let nodeIdToSelect = "ROOT";
          if (node.signature === "λ.fnt") nodeIdToSelect = "NODE_B3_1";
          if (node.signature === "∡.tri") nodeIdToSelect = "NODE_B3_2";
          if (node.signature === "🧬.snan") nodeIdToSelect = "NODE_B2_1";
          if (node.signature === "📐.bt") nodeIdToSelect = "NODE_B2_2";
          if (node.signature === "☯.self") nodeIdToSelect = "NODE_B2_3";

          const isSelected = selectedNodeId === nodeIdToSelect;

          return (
            <div
              key={node.signature}
              onClick={() => {
                onSelectNode(nodeIdToSelect);
                onAddLog(toCovalentGlyphs(`[B_CONT] Linked to node state signature ${node.signature}. Vector coordinates stabilized.`, covMode), 'system');
              }}
              className={`border p-3 rounded transition-all cursor-pointer relative flex flex-col justify-between group h-[125px] ${
                isSelected
                  ? 'bg-[#00F0FF]/15 border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                  : 'bg-[#101315] border-[#2A2D30] hover:border-[#00F0FF]/40 hover:bg-[#14181B]'
              }`}
            >
              {/* Corner status indicator */}
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                <span className="text-[7.5px] font-bold text-[#666] group-hover:text-[#00F0FF] transition-colors">
                  {node.signature}
                </span>
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#00F0FF] animate-pulse' : 'bg-slate-600'}`}></span>
              </div>

              <div>
                {/* ID with covalent glyph label */}
                <div className="text-[8.5px] text-slate-500 font-mono uppercase">
                  <span title="ID:">{toCovalentGlyphs("ID:", covMode)}</span> <span className="text-slate-300 group-hover:text-[#00F0FF] font-bold">{toCovalentGlyphs(node.signature, covMode)}</span>
                </div>

                {/* Non-Euclidean Vector */}
                <div className="mt-1.5">
                  <div className="text-[7.5px] text-slate-500 uppercase tracking-wider font-semibold">
                    <span title="Non-Euclidean Vector:">{toCovalentGlyphs("Non-Euclidean Vector:", covMode)}</span>
                  </div>
                  <div className="text-base text-white font-semibold mt-0.5 select-all font-mono tracking-tight group-hover:text-[#00F0FF] transition-colors">
                    {node.a} + {node.b}√{node.d}
                  </div>
                </div>
              </div>

              {/* Phase | Mass Footer */}
              <div className="text-[8px] text-slate-400 border-t border-[#1C1E20] pt-1.5 flex justify-between mt-1 items-center">
                <span>
                  <span title="Phase:">{toCovalentGlyphs("Phase:", covMode)}</span> <span className="text-[#00FF41]">{toCovalentGlyphs(node.phase, covMode)}</span>
                </span>
                <span>
                  <span title="Mass:">{toCovalentGlyphs("Mass:", covMode)}</span> <span className="text-amber-500">{toCovalentGlyphs(node.mass.toFixed(1), covMode)}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Auxiliary logic simulation pane */}
      <div className="border border-[#2A2D30] bg-[#0C0D0E] p-3 rounded space-y-2">
        <h3 className="text-[10px] font-bold text-[#E0E0E0] uppercase tracking-wider border-b border-[#2A2D30] pb-1.5 flex items-center justify-between">
          <span>{toCovalentGlyphs("BANACH CONTRACTION STABILITY SPECIFICATION", covMode)}</span>
          <span className="text-[8px] text-[#666]">λ = 0.85</span>
        </h3>
        <p className="text-[9px] text-[#888] leading-relaxed">
          {toCovalentGlyphs("The VC-TIMESPACE manifold operates under discrete contraction mappings. Standard Euclidean calculations suffer rounding inaccuracies inside floating point registers. Using exact state nodes, the Oxsw Pulse forces continuous metric stabilization to maintain topological homeostasis across all dimensions.", covMode)}
        </p>
        <div className="flex gap-4 pt-1 text-[8.5px]">
          <div>
            <span className="text-[#666]">{toCovalentGlyphs("PULSECOUNT:", covMode)}</span> <span className="text-[#00FF41] font-bold">{pulseCount}</span>
          </div>
          <div>
            <span className="text-[#666]">{toCovalentGlyphs("STABILITY:", covMode)}</span> <span className="text-[#00F0FF] font-bold">{(100 - (10 - telemetry.length) * 2).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
