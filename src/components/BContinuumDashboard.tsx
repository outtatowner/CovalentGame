import React, { useEffect, useState, useRef } from 'react';
import { 
  CovalentSingularity, 
  ExactStateNode,
  steinsBinaryGCD,
  saturateDenominator,
  evaluateFPUTraversal,
  runBryndzkaStabilization,
  runMetabolicPhagocyte,
  ComplexityNode 
} from '../lib/voynich-covalent-wasm';
import { toCovalentGlyphs, useCovalentLanguage } from '../lib/covalent-lang';
import { RefreshCw, Zap, Layers, Sliders, Settings, Save, Cpu, Gauge, Database, Trash2, HelpCircle, Activity } from 'lucide-react';
import { TEST_HARNESS_CASES, TestHarnessCase } from '../lib/test-harness-cases';

interface BContinuumDashboardProps {
  onSelectNode: (nodeId: string | null) => void;
  selectedNodeId: string | null;
  onAddLog: (text: string, type: 'input' | 'output' | 'error' | 'success' | 'system' | 'header') => void;
  onLoadTestCase?: (tc: TestHarnessCase) => void;
  overseerModeActive?: boolean;
}

export default function BContinuumDashboard({
  onSelectNode,
  selectedNodeId,
  onAddLog,
  onLoadTestCase,
  overseerModeActive = false
}: BContinuumDashboardProps) {
  const { covMode } = useCovalentLanguage();
  const [telemetry, setTelemetry] = useState<ExactStateNode[]>([]);

  // --- Sandbox State ---
  const [sandboxTab, setSandboxTab] = useState<'stein' | 'fpu' | 'bryndzka' | 'phagocyte'>('stein');

  // Stein & Saturation
  const [steinU, setSteinU] = useState<number>(42);
  const [steinV, setSteinV] = useState<number>(56);
  const [steinMaxDen, setSteinMaxDen] = useState<number>(1000);
  const [steinResults, setSteinResults] = useState<{ gcd: number; steps: string[]; saturatedNum?: number; saturatedDen?: boolean } | null>(null);

  // FPU Oracle
  const [fpuDist, setFpuDist] = useState<number>(0.00015);
  const [fpuEpsilon, setFpuEpsilon] = useState<number>(0.00025);
  const [fpuResult, setFpuResult] = useState<{ fallback: boolean; errorPotential: number; steps: string[] } | null>(null);

  useEffect(() => {
    fetch('/api/v1/covalent/fpu-oracle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ d: fpuDist, epsilon: fpuEpsilon })
    })
    .then(r => r.json())
    .then(data => {
      setFpuResult(data);
    })
    .catch(err => {
      const check = evaluateFPUTraversal(fpuDist, fpuEpsilon);
      setFpuResult(check);
    });
  }, [fpuDist, fpuEpsilon]);

  // Bryndzka Stabilizer
  const [bryndzkaDensity, setBryndzkaDensity] = useState<number>(0.85);
  const [bryndzkaResult, setBryndzkaResult] = useState<{ steps: string[]; final: number; history: number[] } | null>(null);

  // Phagocyte Scavenger
  const [phagocyteBMax, setPhagocyteBMax] = useState<number>(64);
  const [phagocyteNodes, setPhagocyteNodes] = useState<ComplexityNode[]>([
    { id: 'p1', name: 'UI_Render_Cache_0x4F', complexity: 128, orphaned: true, age: 45 },
    { id: 'p2', name: 'Lattice_Vertex_Link_2', complexity: 32, orphaned: false, age: 5 },
    { id: 'p3', name: 'Unresolved_CAD_Poly_X', complexity: 256, orphaned: false, age: 120 },
    { id: 'p4', name: 'Deprecated_Theme_Preset', complexity: 88, orphaned: true, age: 310 },
    { id: 'p5', name: 'Active_B_Continuum_Rotor', complexity: 16, orphaned: false, age: 1 }
  ]);
  const [phagocyteLogs, setPhagocyteLogs] = useState<string[]>([]);

  const handleRunStein = () => {
    fetch('/api/v1/covalent/gcd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ u: steinU, v: steinV, maxDen: steinMaxDen })
    })
    .then(r => r.json())
    .then(data => {
      setSteinResults({
        gcd: data.gcd,
        steps: [...(data.gcdSteps || []), ...(data.steps || [])],
        saturatedNum: data.saturatedNum,
        saturatedDen: data.saturated
      });
      onAddLog(toCovalentGlyphs(`[sys_arch] Executed Stein's Binary GCD on server for ${steinU} and ${steinV}. GCD is ${data.gcd}.`, covMode), 'success');
    })
    .catch(err => {
      const { gcd, steps } = steinsBinaryGCD(steinU, steinV);
      const sat = saturateDenominator(steinU, steinV, steinMaxDen);
      setSteinResults({
        gcd,
        steps: [...steps, ...sat.steps],
        saturatedNum: sat.num,
        saturatedDen: sat.saturated
      });
      onAddLog(toCovalentGlyphs(`[sys_arch] Executed Stein's Binary GCD (local backup) for ${steinU} and ${steinV}. GCD is ${gcd}.`, covMode), 'success');
    });
  };

  const handleRunBryndzka = () => {
    fetch('/api/v1/covalent/bryndzka', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentDensity: bryndzkaDensity })
    })
    .then(r => r.json())
    .then(res => {
      setBryndzkaResult({
        steps: res.steps,
        final: res.finalDensity,
        history: res.history
      });
      onAddLog(toCovalentGlyphs(`[sys_arch] Applied Bryndzka Recurrence stabilizer on server. Density converged to ${res.finalDensity.toFixed(4)}.`, covMode), 'success');
    })
    .catch(err => {
      const res = runBryndzkaStabilization(bryndzkaDensity);
      setBryndzkaResult({
        steps: res.steps,
        final: res.finalDensity,
        history: res.history
      });
      onAddLog(toCovalentGlyphs(`[sys_arch] Applied Bryndzka Recurrence stabilizer (local backup). Density converged to ${res.finalDensity.toFixed(4)}.`, covMode), 'success');
    });
  };

  const handleDeployPhagocyte = () => {
    fetch('/api/v1/covalent/phagocyte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodes: phagocyteNodes, bMax: phagocyteBMax })
    })
    .then(r => r.json())
    .then(res => {
      setPhagocyteNodes(res.remainingNodes);
      setPhagocyteLogs(res.steps);
      onAddLog(toCovalentGlyphs(`[sys_arch] Metabolic Phagocyte harvested ${res.scavengedCount} orphaned items on server and compressed high-complexity registers.`, covMode), 'success');
    })
    .catch(err => {
      const res = runMetabolicPhagocyte(phagocyteNodes, phagocyteBMax);
      setPhagocyteNodes(res.remainingNodes);
      setPhagocyteLogs(res.steps);
      onAddLog(toCovalentGlyphs(`[sys_arch] Metabolic Phagocyte harvested ${res.scavengedCount} orphaned items (local backup) and compressed high-complexity registers.`, covMode), 'success');
    });
  };

  const handleResetPhagocyte = () => {
    setPhagocyteNodes([
      { id: 'p1', name: 'UI_Render_Cache_0x4F', complexity: 128, orphaned: true, age: 45 },
      { id: 'p2', name: 'Lattice_Vertex_Link_2', complexity: 32, orphaned: false, age: 5 },
      { id: 'p3', name: 'Unresolved_CAD_Poly_X', complexity: 256, orphaned: false, age: 120 },
      { id: 'p4', name: 'Deprecated_Theme_Preset', complexity: 88, orphaned: true, age: 310 },
      { id: 'p5', name: 'Active_B_Continuum_Rotor', complexity: 16, orphaned: false, age: 1 }
    ]);
    setPhagocyteLogs([]);
    onAddLog(toCovalentGlyphs(`[sys_arch] Refilled metabolic phagocyte complex stack.`, covMode), 'system');
  };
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

  const loadTestCase = (tcId: string) => {
    const tc = TEST_HARNESS_CASES.find(t => t.id === tcId);
    if (tc) {
      setPreset(tc.parameters.preset);
      setNodeSize(tc.parameters.nodeSize);
      setCustomMass(tc.parameters.customMass);
      setCustomD(tc.parameters.customD);
      setCustomNoise(tc.parameters.customNoise);
      onAddLog(toCovalentGlyphs(`[TEST_HARNESS] Loaded validated scenario: ${tc.name}`, covMode), 'system');
      if (onLoadTestCase) {
        onLoadTestCase(tc);
      }
    }
  };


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

  // Reactively auto-apply configuration changes to the active simulation in real-time
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (singularityRef.current) {
      singularityRef.current.populate_preset(preset, nodeSize, {
        mass: customMass,
        d: customD,
        noise: customNoise
      });
      setSystemStatus(preset === 'covalent' ? "COLD, EXACT, SECURED" : `TEST_HARNESS: ${preset.toUpperCase()}`);
    }
  }, [preset, nodeSize, customMass, customD, customNoise]);

  // Debounced terminal logger to avoid spamming terminal log entries during rapid slider dragging
  useEffect(() => {
    if (isFirstRender.current) return;
    
    const logTimer = setTimeout(() => {
      const presetNames: Record<string, string> = {
        lattice: 'Perfect Unity with Lattice',
        covalent: '.covalent Runtime',
        heat_death: 'Heat Death Beginning',
        crystallization: 'Crystallization Death Beginning',
        custom: 'Custom Parameter Synthesis'
      };
      onAddLog(
        toCovalentGlyphs(`[sys_arch] Auto-applied config panel values: preset [${presetNames[preset]}] with ${nodeSize} nodes (d=${customD}, mass=${customMass}, noise=${customNoise}).`, covMode),
        'success'
      );
    }, 500);

    return () => clearTimeout(logTimer);
  }, [preset, nodeSize, customMass, customD, customNoise, covMode, onAddLog]);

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
    <div className={`flex-1 overflow-y-auto p-4 transition-colors duration-500 font-mono space-y-4 ${
      overseerModeActive ? 'bg-[#0E0B0C] text-pink-400' : 'bg-[#0A0D0E] text-[#00F0FF]'
    }`}>
      
      {/* Header section with Covalent glyph labels */}
      <div className={`p-3.5 rounded flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all duration-500 border ${
        overseerModeActive
          ? 'border-pink-500/30 bg-pink-500/5 shadow-[0_0_15px_rgba(236,72,153,0.05)]'
          : 'border-[#00F0FF]/30 bg-[#00F0FF]/5 shadow-[0_0_15px_rgba(0,240,255,0.05)]'
      }`}>
        <div>
          <h1 className={`text-sm font-bold tracking-widest flex items-center gap-2 ${
            overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'
          }`}>
            <Layers className={`w-4 h-4 animate-pulse ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
            <span title="VC-TIMESPACE // B-CONTINUUM OVERRIDE">
              {toCovalentGlyphs("VC-TIMESPACE // B-CONTINUUM OVERRIDE", covMode)}
            </span>
          </h1>
          <h2 className={`text-[10px] mt-1 flex items-center gap-1.5 ${
            overseerModeActive ? 'text-amber-500' : 'text-[#00FF41]'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full animate-ping shrink-0 ${
              overseerModeActive ? 'bg-amber-500' : 'bg-[#00FF41]'
            }`} />
            <span title={`ENGINE STATUS: ${systemStatus}`}>
              {toCovalentGlyphs("ENGINE STATUS:", covMode)} {toCovalentGlyphs(systemStatus, covMode)}
            </span>
          </h2>
        </div>
 
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerOxswPulse}
            className={`px-2.5 py-1 text-[9px] font-bold border active:scale-95 transition-all rounded cursor-pointer uppercase flex items-center gap-1 ${
              overseerModeActive
                ? 'border-pink-500/40 bg-pink-500/15 text-pink-400 hover:bg-pink-500/25'
                : 'border-[#00FF41]/40 bg-[#00FF41]/15 text-[#00FF41] hover:bg-[#00FF41]/25'
            }`}
          >
            <Zap className={`w-3 h-3 ${overseerModeActive ? 'text-pink-400' : 'text-[#00FF41]'}`} />
            <span title="TRIGGER OXSW PULSE">
              {toCovalentGlyphs("TRIGGER OXSW", covMode)}
            </span>
          </button>
        </div>
      </div>

      {/* SYS_ARCH TEST HARNESS */}
      <div className={`p-4 rounded-lg space-y-3 transition-colors duration-500 border ${
        overseerModeActive
          ? 'border-pink-950/25 bg-[#120D0F] shadow-[inset_0_0_10px_rgba(236,72,153,0.02)]'
          : 'border-[#00F0FF]/20 bg-[#0E1113] shadow-[inset_0_0_10px_rgba(0,240,255,0.02)]'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-b border-[#2A2D30] pb-3">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E0E0E0] flex items-center gap-1">
              <span>{toCovalentGlyphs("SYS_ARCH MANIFOLD TEST HARNESS", covMode)}</span>
            </h3>
          </div>
          
          <div className="sm:ml-auto flex items-center gap-2">
            <select
              onChange={(e) => loadTestCase(e.target.value)}
              className="bg-[#141618] border border-amber-500/40 text-amber-400 p-1.5 rounded text-[9px] focus:outline-none focus:border-amber-500 cursor-pointer font-mono uppercase font-bold"
            >
              <option value="">-- {toCovalentGlyphs("LOAD VALIDATED TEST CASE", covMode)} --</option>
              {TEST_HARNESS_CASES.map(tc => (
                <option key={tc.id} value={tc.id}>{tc.name}</option>
              ))}
            </select>
            <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-1 rounded border border-amber-500/20 font-bold shrink-0">
              SIMULATION_SEED_ENGINE
            </span>
          </div>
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
              className={`w-full p-1.5 rounded text-[10px] focus:outline-none cursor-pointer font-mono transition-colors duration-500 ${
                overseerModeActive
                  ? 'bg-[#181113] border border-pink-950/40 text-pink-400 focus:border-pink-500/60'
                  : 'bg-[#141618] border border-[#2A2D30] text-[#00F0FF] focus:border-[#00F0FF]/60'
              }`}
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
              <span className={overseerModeActive ? 'text-pink-400' : 'text-[#00FF41]'}>{nodeSize}</span>
            </label>
            <input
              type="range"
              min="1"
              max="24"
              value={nodeSize}
              onChange={(e) => setNodeSize(parseInt(e.target.value))}
              className={`w-full h-1.5 rounded-lg cursor-pointer mt-1.5 transition-all ${
                overseerModeActive
                  ? 'accent-pink-500 bg-[#181113] border border-pink-950/40'
                  : 'accent-[#00F0FF] bg-[#141618] border border-[#2A2D30]'
              }`}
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
              className={`w-full border text-white p-1 rounded text-[10px] focus:outline-none font-mono transition-colors duration-500 ${
                preset !== 'custom' && preset !== 'lattice' && preset !== 'crystallization'
                  ? overseerModeActive
                    ? 'border-pink-950/15 text-slate-700 cursor-not-allowed bg-[#151011]'
                    : 'border-[#2A2D30]/40 text-slate-600 cursor-not-allowed bg-[#101214]'
                  : overseerModeActive
                    ? 'border-pink-950/40 bg-[#181113] focus:border-pink-500/60'
                    : 'border-[#2A2D30] bg-[#141618] focus:border-[#00F0FF]/60'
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
              className={`w-full border text-white p-1 rounded text-[10px] focus:outline-none cursor-pointer font-mono transition-colors duration-500 ${
                preset !== 'custom'
                  ? overseerModeActive
                    ? 'border-pink-950/15 text-slate-700 cursor-not-allowed bg-[#151011]'
                    : 'border-[#2A2D30]/40 text-slate-600 cursor-not-allowed bg-[#101214]'
                  : overseerModeActive
                    ? 'border-pink-950/40 bg-[#181113] focus:border-pink-500/60'
                    : 'border-[#2A2D30] bg-[#141618] focus:border-[#00F0FF]/60'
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
              className={`border p-3 rounded transition-all duration-500 cursor-pointer relative flex flex-col justify-between group h-[125px] ${
                isSelected
                  ? overseerModeActive
                    ? 'bg-pink-500/15 border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.1)]'
                    : 'bg-[#00F0FF]/15 border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                  : overseerModeActive
                    ? 'bg-[#130E10] border-pink-950/35 hover:border-pink-500/40 hover:bg-[#1C1215]'
                    : 'bg-[#101315] border-[#2A2D30] hover:border-[#00F0FF]/40 hover:bg-[#14181B]'
              }`}
            >
              {/* Corner status indicator */}
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                <span className={`text-[7.5px] font-bold text-[#666] transition-colors ${
                  overseerModeActive ? 'group-hover:text-pink-400' : 'group-hover:text-[#00F0FF]'
                }`}>
                  {node.signature}
                </span>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  isSelected
                    ? overseerModeActive ? 'bg-pink-400 animate-pulse' : 'bg-[#00F0FF] animate-pulse'
                    : 'bg-slate-600'
                }`}></span>
              </div>

              <div>
                {/* ID with covalent glyph label */}
                <div className="text-[8.5px] text-slate-500 font-mono uppercase">
                  <span title="ID:">{toCovalentGlyphs("ID:", covMode)}</span> <span className={`font-bold transition-colors ${
                    overseerModeActive ? 'text-slate-300 group-hover:text-pink-400' : 'text-slate-300 group-hover:text-[#00F0FF]'
                  }`}>{toCovalentGlyphs(node.signature, covMode)}</span>
                </div>

                {/* Non-Euclidean Vector */}
                <div className="mt-1.5">
                  <div className="text-[7.5px] text-slate-500 uppercase tracking-wider font-semibold">
                    <span title="Non-Euclidean Vector:">{toCovalentGlyphs("Non-Euclidean Vector:", covMode)}</span>
                  </div>
                  <div className={`text-base text-white font-semibold mt-0.5 select-all font-mono tracking-tight transition-colors ${
                    overseerModeActive ? 'group-hover:text-pink-400' : 'group-hover:text-[#00F0FF]'
                  }`}>
                    {node.a} + {node.b}√{node.d}
                  </div>
                </div>
              </div>

              {/* Phase | Mass Footer */}
              <div className={`text-[8px] text-slate-400 border-t pt-1.5 flex justify-between mt-1 items-center transition-colors duration-500 ${
                overseerModeActive ? 'border-pink-950/20' : 'border-[#1C1E20]'
              }`}>
                <span>
                  <span title="Phase:">{toCovalentGlyphs("Phase:", covMode)}</span> <span className={overseerModeActive ? 'text-pink-400' : 'text-[#00FF41]'}>{toCovalentGlyphs(node.phase, covMode)}</span>
                </span>
                <span>
                  <span title="Mass:">{toCovalentGlyphs("Mass:", covMode)}</span> <span className="text-amber-500">{toCovalentGlyphs(node.mass.toFixed(1), covMode)}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* COVALENT DEEP HYBRID PARITY SANDBOX */}
      <div className={`p-4 rounded-lg space-y-4 transition-colors duration-500 border ${
        overseerModeActive
          ? 'border-pink-500/30 bg-pink-500/5 shadow-[0_0_15px_rgba(236,72,153,0.05)]'
          : 'border-[#00F0FF]/30 bg-[#00F0FF]/5 shadow-[0_0_15px_rgba(0,240,255,0.05)]'
      }`}>
        <div className="flex items-center justify-between border-b border-[#2A2D30] pb-2">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#E0E0E0]">
              {toCovalentGlyphs("COVALENT DEEP HYBRID PARITY SANDBOX", covMode)}
            </h3>
          </div>
          <span className="text-[8px] bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/20 font-bold uppercase">
            SPECS_PARITY_VERIFIED
          </span>
        </div>

        {/* Sandbox Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-[#2A2D30]/60 pb-2">
          <button
            onClick={() => setSandboxTab('stein')}
            className={`px-2.5 py-1 text-[9px] font-bold rounded uppercase font-mono transition-all cursor-pointer ${
              sandboxTab === 'stein'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:bg-[#141618] hover:text-slate-200'
            }`}
          >
            I. Stein Parallel GCD
          </button>
          <button
            onClick={() => setSandboxTab('fpu')}
            className={`px-2.5 py-1 text-[9px] font-bold rounded uppercase font-mono transition-all cursor-pointer ${
              sandboxTab === 'fpu'
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                : 'text-slate-400 hover:bg-[#141618] hover:text-slate-200'
            }`}
          >
            II. FPU Traversal Oracle
          </button>
          <button
            onClick={() => setSandboxTab('bryndzka')}
            className={`px-2.5 py-1 text-[9px] font-bold rounded uppercase font-mono transition-all cursor-pointer ${
              sandboxTab === 'bryndzka'
                ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                : 'text-slate-400 hover:bg-[#141618] hover:text-slate-200'
            }`}
          >
            III. Bryndzka Recurrence
          </button>
          <button
            onClick={() => setSandboxTab('phagocyte')}
            className={`px-2.5 py-1 text-[9px] font-bold rounded uppercase font-mono transition-all cursor-pointer ${
              sandboxTab === 'phagocyte'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                : 'text-slate-400 hover:bg-[#141618] hover:text-slate-200'
            }`}
          >
            IV. Metabolic Phagocyte (Pμ)
          </button>
        </div>

        {/* Sandbox Content */}
        <div className="text-xs space-y-3 font-mono">
          {sandboxTab === 'stein' && (
            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {toCovalentGlyphs("Stein's Algorithm executes parallel binary GCD by shifting even factors out of numbers directly, avoiding divisions. Denominator Saturation clamps high integers to prevent register overflow.", covMode)}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1">
                  <span className="text-[8px] text-[#666] uppercase block">Numerator (U)</span>
                  <input
                    type="number"
                    value={steinU}
                    onChange={(e) => setSteinU(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-[#141618] border border-[#2A2D30] text-white px-2 py-1 rounded text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] text-[#666] uppercase block">Denominator (V)</span>
                  <input
                    type="number"
                    value={steinV}
                    onChange={(e) => setSteinV(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-[#141618] border border-[#2A2D30] text-white px-2 py-1 rounded text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] text-[#666] uppercase block flex justify-between">
                    <span>Max Denom</span>
                    <span className="text-amber-500">{steinMaxDen}</span>
                  </span>
                  <input
                    type="range"
                    min="10"
                    max="2000"
                    value={steinMaxDen}
                    onChange={(e) => setSteinMaxDen(parseInt(e.target.value))}
                    className="w-full h-1.5 rounded-lg accent-amber-500 bg-[#141618] border border-[#2A2D30] mt-1"
                  />
                </div>
              </div>

              <button
                onClick={handleRunStein}
                className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 rounded text-[9px] uppercase font-bold tracking-wider cursor-pointer font-mono"
              >
                Run Stein's Bitwise Solver
              </button>

              {steinResults && (
                <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] rounded space-y-2">
                  <div className="flex justify-between text-[9px] border-b border-[#2A2D30] pb-1">
                    <span className="text-[#666] uppercase">Fraction Resolution:</span>
                    <span className="text-emerald-400 font-bold">
                      GCD = {steinResults.gcd} | Saturation: {steinResults.saturatedDen ? 'YES (CLAMPED)' : 'NO (SAFE)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center py-1">
                    <div className="p-1 bg-[#141618] border border-[#2A2D30] rounded">
                      <div className="text-[7.5px] text-[#666]">ORIGINAL</div>
                      <div className="text-white font-bold">{steinU} / {steinV}</div>
                    </div>
                    <div className="p-1 bg-[#141618] border border-[#2A2D30] rounded">
                      <div className="text-[7.5px] text-[#666]">RESOLVED / COVALENT</div>
                      <div className="text-[#00FF41] font-bold">{steinResults.saturatedNum} / {steinResults.saturatedDen ? steinMaxDen : (steinV / steinResults.gcd)}</div>
                    </div>
                  </div>
                  <div className="text-[8px] text-[#888] h-24 overflow-y-auto bg-[#050607] p-1.5 rounded border border-[#2A2D30]/40 space-y-0.5 scrollbar-none select-text">
                    {steinResults.steps.map((step, idx) => (
                      <div key={idx} className="truncate">
                        <span className="text-[#666] mr-1">[{idx + 1}]</span> {step}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {sandboxTab === 'fpu' && (
            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {toCovalentGlyphs("The FPU Traversal Oracle evaluates bounding boxes using fast floats. If distance (d) to the boundary is smaller than precision drift (ε), standard FPU math loses safety. Covalent triggers an exact rational fallback.", covMode)}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[8px] text-[#666] uppercase block flex justify-between">
                    <span>Boundary Distance (d)</span>
                    <span className="text-sky-400 font-mono">{fpuDist.toFixed(6)}</span>
                  </span>
                  <input
                    type="range"
                    min="0.00001"
                    max="0.00099"
                    step="0.00001"
                    value={fpuDist}
                    onChange={(e) => setFpuDist(parseFloat(e.target.value))}
                    className="w-full h-1.5 rounded-lg accent-sky-500 bg-[#141618] border border-[#2A2D30] mt-1"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] text-[#666] uppercase block flex justify-between">
                    <span>Precision Drift Limit (ε)</span>
                    <span className="text-sky-400 font-mono">{fpuEpsilon.toFixed(6)}</span>
                  </span>
                  <input
                    type="range"
                    min="0.00005"
                    max="0.0005"
                    step="0.00001"
                    value={fpuEpsilon}
                    onChange={(e) => setFpuEpsilon(parseFloat(e.target.value))}
                    className="w-full h-1.5 rounded-lg accent-sky-500 bg-[#141618] border border-[#2A2D30] mt-1"
                  />
                </div>
              </div>

              {(() => {
                const check = fpuResult || evaluateFPUTraversal(fpuDist, fpuEpsilon);
                return (
                  <div className="p-3 bg-[#0C0D0E] border border-[#2A2D30] rounded space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-[#666] uppercase">ORACLE PIPELINE SELECTION:</span>
                      <span className={`px-2 py-0.5 border text-[9px] rounded font-bold uppercase ${
                        check.fallback 
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse' 
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      }`}>
                        {check.fallback ? '● EXACT COVALENT FALLBACK' : '● HARDWARE FPU NATIVE'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-[9px]">
                      <div className="p-1.5 bg-[#141618] border border-[#2A2D30] rounded">
                        <span className="text-[7px] text-[#666]">SKEW DRIFT RISK</span>
                        <div className={`font-bold ${check.fallback ? 'text-rose-400' : 'text-slate-400'}`}>
                          {(check.errorPotential * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-1.5 bg-[#141618] border border-[#2A2D30] rounded">
                        <span className="text-[7px] text-[#666]">HARDWARE CYCLES</span>
                        <div className="font-bold text-[#00F0FF]">{check.fallback ? '~104 registers' : '~32 registers'}</div>
                      </div>
                      <div className="p-1.5 bg-[#141618] border border-[#2A2D30] rounded">
                        <span className="text-[7px] text-[#666]">BOUNDS SOUNDNESS</span>
                        <div className={`font-bold ${check.fallback ? 'text-[#00FF41]' : 'text-[#A0FF00]'}`}>
                          {check.fallback ? '100% SECURE' : 'PROBABILISTIC'}
                        </div>
                      </div>
                    </div>

                    <div className="text-[8px] text-[#888] bg-[#050607] p-1.5 rounded border border-[#2A2D30]/40 space-y-0.5 select-text">
                      {check.steps.map((step, idx) => (
                        <div key={idx} className="truncate">
                          <span className="text-[#666] mr-1">[{idx + 1}]</span> {step}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {sandboxTab === 'bryndzka' && (
            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {toCovalentGlyphs("The Bryndzka Recurrence applies discrete damping based on the squared inverse of the Golden Ratio (Φ^-2 ≈ 0.382) to stabilize cognitive visual and topological density.", covMode)}
              </p>

              <div className="space-y-1">
                <span className="text-[8px] text-[#666] uppercase block flex justify-between">
                  <span>Initial Visual Density</span>
                  <span className="text-pink-400">{bryndzkaDensity.toFixed(4)}</span>
                </span>
                <input
                  type="range"
                  min="0.10"
                  max="1.50"
                  step="0.05"
                  value={bryndzkaDensity}
                  onChange={(e) => setBryndzkaDensity(parseFloat(e.target.value))}
                  className="w-full h-1.5 rounded-lg accent-pink-500 bg-[#141618] border border-[#2A2D30] mt-1"
                />
              </div>

              <button
                onClick={handleRunBryndzka}
                className="px-3 py-1.5 bg-pink-500/10 border border-pink-500/30 text-pink-400 hover:bg-pink-500/20 rounded text-[9px] uppercase font-bold tracking-wider cursor-pointer font-mono"
              >
                Compute Convergence Steps
              </button>

              {bryndzkaResult && (
                <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] rounded space-y-2">
                  <div className="flex justify-between text-[9px] border-b border-[#2A2D30] pb-1">
                    <span className="text-[#666] uppercase">STABILIZATION COMPLETED:</span>
                    <span className="text-[#00F0FF] font-bold">
                      Equilibrium: {bryndzkaResult.final.toFixed(4)} (Target: 0.3820)
                    </span>
                  </div>

                  {/* Convergence Sparkline */}
                  <div className="flex items-end justify-between bg-[#141618] h-10 px-4 rounded border border-[#2A2D30] relative pt-2">
                    <div className="absolute top-1 left-2 text-[6.5px] text-[#666] uppercase">CONVERGENCE CURVE</div>
                    {bryndzkaResult.history.map((val, idx) => {
                      const h = Math.min(100, Math.max(10, (val / 1.5) * 100));
                      return (
                        <div key={idx} className="flex flex-col items-center flex-1">
                          <div 
                            className="w-3 bg-pink-500 rounded-t transition-all duration-500" 
                            style={{ height: `${h}%` }}
                          />
                          <span className="text-[6px] text-slate-500 mt-1">Iter {idx}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="text-[8px] text-[#888] h-24 overflow-y-auto bg-[#050607] p-1.5 rounded border border-[#2A2D30]/40 space-y-0.5 scrollbar-none select-text">
                    {bryndzkaResult.steps.map((step, idx) => (
                      <div key={idx} className="truncate">
                        <span className="text-[#666] mr-1">[{idx + 1}]</span> {step}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {sandboxTab === 'phagocyte' && (
            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {toCovalentGlyphs("The Metabolic Phagocyte (Pμ) works as an active garbage collector. It digests orphaned, unused UI elements and compresses equations exceeding Bmax.", covMode)}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div className="space-y-1">
                  <span className="text-[8px] text-[#666] uppercase block flex justify-between">
                    <span>Complexity Limit (Bmax)</span>
                    <span className="text-purple-400">{phagocyteBMax} registers</span>
                  </span>
                  <input
                    type="range"
                    min="16"
                    max="128"
                    value={phagocyteBMax}
                    onChange={(e) => setPhagocyteBMax(parseInt(e.target.value))}
                    className="w-full h-1.5 rounded-lg accent-purple-500 bg-[#141618] border border-[#2A2D30] mt-1"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleDeployPhagocyte}
                    disabled={phagocyteNodes.length === 0}
                    className="flex-1 px-2.5 py-1.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20 disabled:opacity-30 disabled:cursor-not-allowed rounded text-[9px] uppercase font-bold tracking-wider cursor-pointer font-mono"
                  >
                    Deploy Scavenger
                  </button>
                  <button
                    onClick={handleResetPhagocyte}
                    className="px-2 py-1.5 bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-750 rounded text-[9px] uppercase font-bold cursor-pointer font-mono"
                    title="Restore Sample Memory Stack"
                  >
                    Reset Stack
                  </button>
                </div>
              </div>

              {/* Sample Memory Heap Grid */}
              <div className="space-y-1">
                <span className="text-[8px] text-[#666] uppercase block">Active Memory Heap (Covalent registers)</span>
                {phagocyteNodes.length === 0 ? (
                  <div className="p-3 text-center text-emerald-400 bg-[#0C0D0E] border border-emerald-500/20 rounded font-bold text-[10px]">
                    ● ALL HEAP SEGMENTS COHERENT. PHAGOCYTE DIGESTION IDLE.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {phagocyteNodes.map(node => (
                      <div 
                        key={node.id} 
                        className={`p-1.5 rounded border flex justify-between items-center bg-[#0C0D0E] text-[9px] ${
                          node.orphaned 
                            ? 'border-rose-500/30 text-rose-300 shadow-[inset_0_0_8px_rgba(239,68,68,0.05)]' 
                            : node.complexity > phagocyteBMax
                              ? 'border-amber-500/30 text-amber-300'
                              : 'border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="truncate pr-1">
                          <div className="font-bold truncate">{node.name}</div>
                          <div className="text-[7px] text-slate-500">Age: {node.age}s</div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`px-1.5 py-0.2 rounded font-bold ${
                            node.orphaned 
                              ? 'bg-rose-500/10 text-rose-400' 
                              : node.complexity > phagocyteBMax 
                                ? 'bg-amber-500/10 text-amber-400' 
                                : 'bg-slate-800 text-slate-400'
                          }`}>
                            {node.complexity} Registers
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {phagocyteLogs.length > 0 && (
                <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] rounded space-y-1.5">
                  <div className="text-[7.5px] text-[#666] uppercase border-b border-[#2A2D30] pb-0.5">SCAVENGER CYTO-LOGS:</div>
                  <div className="text-[8px] text-slate-400 space-y-0.5 select-text h-20 overflow-y-auto scrollbar-none">
                    {phagocyteLogs.map((log, idx) => (
                      <div key={idx} className="truncate">
                        <span className="text-purple-400">›</span> {log}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Auxiliary logic simulation pane */}
      <div className={`p-3 rounded space-y-2 transition-colors duration-500 border ${
        overseerModeActive ? 'border-pink-950/20 bg-[#100B0C]' : 'border-[#2A2D30] bg-[#0C0D0E]'
      }`}>
        <h3 className={`text-[10px] font-bold text-[#E0E0E0] uppercase tracking-wider border-b pb-1.5 flex items-center justify-between transition-colors duration-500 ${
          overseerModeActive ? 'border-pink-950/20' : 'border-[#2A2D30]'
        }`}>
          <span>{toCovalentGlyphs("BANACH CONTRACTION STABILITY SPECIFICATION", covMode)}</span>
          <span className="text-[8px] text-[#666]">λ = 0.85</span>
        </h3>
        <p className="text-[9px] text-[#888] leading-relaxed">
          {toCovalentGlyphs("The VC-TIMESPACE manifold operates under discrete contraction mappings. Standard Euclidean calculations suffer rounding inaccuracies inside floating point registers. Using exact state nodes, the Oxsw Pulse forces continuous metric stabilization to maintain topological homeostasis across all dimensions.", covMode)}
        </p>
        <div className="flex gap-4 pt-1 text-[8.5px]">
          <div>
            <span className="text-[#666]">{toCovalentGlyphs("PULSECOUNT:", covMode)}</span> <span className={overseerModeActive ? 'text-pink-400 font-bold' : 'text-[#00FF41] font-bold'}>{pulseCount}</span>
          </div>
          <div>
            <span className="text-[#666]">{toCovalentGlyphs("STABILITY:", covMode)}</span> <span className={overseerModeActive ? 'text-amber-500 font-bold' : 'text-[#00F0FF] font-bold'}>{(100 - (10 - telemetry.length) * 2).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
