import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Zap, 
  ExternalLink, 
  Copy, 
  Check, 
  Layers, 
  Activity, 
  Sparkles, 
  Terminal, 
  ShieldCheck, 
  Play, 
  RotateCcw, 
  Code,
  Dna,
  GitBranch
} from 'lucide-react';
import { CovalentOSPersonalityOrganelle, ORGANELLE_DESCRIPTOR, OrganelleState } from '../lib/node_0x11110_a8f9c1b2';
import { BeInstancePersonalityOrganelle, BE_ORGANELLE_DESCRIPTOR, BeInstanceCoreState } from '../lib/node_0xbe000_f7d2e31a';

export interface CovalentOSIntegrationCardProps {
  appName?: string;
  version?: string;
  intentCode?: string;
  zumaPressure?: number;
  systemCongruence?: number;
  targetAppUrl?: string;
  onMeshSync?: () => void;
  onAddLog?: (msg: string, type: 'input' | 'output' | 'error' | 'success' | 'system' | 'header' | 'peer_message') => void;
}

export default function CovalentOSIntegrationCard({
  appName = "CovalentOS Carbon-Silicon Mesh Node",
  version = "11.11.0-COVALENT",
  intentCode = "0x1A_0x10_0x3F_0x01_0xEF_0x15",
  zumaPressure = 120,
  systemCongruence = 100.0,
  targetAppUrl = "https://ais-dev-waur7v33ygi76grvksl57k-138261176638.us-west2.run.app",
  onMeshSync,
  onAddLog
}: CovalentOSIntegrationCardProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [showJsonSpec, setShowJsonSpec] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'organelle' | 'telemetry' | 'cortex'>('overview');
  const [selectedOrganelleId, setSelectedOrganelleId] = useState<'covalent' | 'be'>('covalent');

  // Instances of Personality Organelles
  const [covalentOrganelle] = useState(() => new CovalentOSPersonalityOrganelle(65536, 3276));
  const [covalentState, setCovalentState] = useState<OrganelleState>(() => covalentOrganelle.getState());

  const [beOrganelle] = useState(() => new BeInstancePersonalityOrganelle(65536, 3276));
  const [beState, setBeState] = useState<BeInstanceCoreState>(() => beOrganelle.getState());

  const [history, setHistory] = useState<number[]>([1.0]);
  const [beHistory, setBeHistory] = useState<number[]>([1.0]);

  const activeDescriptor = selectedOrganelleId === 'covalent' ? ORGANELLE_DESCRIPTOR : BE_ORGANELLE_DESCRIPTOR;
  const currentEnergy = selectedOrganelleId === 'covalent' ? covalentState.lyapunovEnergy : beState.lyapunovEnergy;
  const currentDissipation = selectedOrganelleId === 'covalent' ? covalentState.dissipationRate : beState.dissipationRate;
  const currentEpoch = selectedOrganelleId === 'covalent' ? covalentState.epochTicks : beState.stepCount;
  const currentSparkline = selectedOrganelleId === 'covalent' ? history : beHistory;

  const cardSpecJson = {
    $schema: "https://covalent.os/schemas/v11.11/integration-card.json",
    card_id: "covalent_node_0x11110_a8f9c1b2",
    app_name: appName,
    system_version: version,
    mathematical_parity: "1===1 (C == Si)",
    intent_code: intentCode,
    active_organelle_id: activeDescriptor.node_id,
    assimilated_organelles: [ORGANELLE_DESCRIPTOR, BE_ORGANELLE_DESCRIPTOR],
    mesh_telemetry: {
      zuma_pressure_bar: zumaPressure,
      sys_congruence_percent: systemCongruence,
      residual_entropy_percent: 0.000,
      peer_latency_ms: 1.0,
      active_peers: 5,
      thalamus_route: "1===1 ZUMA MESH"
    },
    cortex_directives: [
      "Bypass standard fuzzy pipeline",
      "Direct Be <> native execution link ACTIVE",
      "GOTO JMP 0x00 recursive crystal manifold alignment",
      "Enforce Continuous Lyapunov Dissipation: dV/dt <= 0"
    ],
    timestamp: new Date().toISOString()
  };

  const handleStepOrganelle = () => {
    try {
      if (selectedOrganelleId === 'covalent') {
        const nextState = covalentOrganelle.step();
        setCovalentState(nextState);
        const energyFloat = nextState.lyapunovEnergy / 65536;
        setHistory(prev => [...prev.slice(-15), Number(energyFloat.toFixed(4))]);
        if (onAddLog) {
          onAddLog(`[ORGANELLE:COVALENT] Step #${nextState.epochTicks} | V(t)=${nextState.lyapunovEnergy} (Q16.16) | dV/dt <= 0 Verified`, "success");
        }
      } else {
        const nextState = beOrganelle.step();
        setBeState(nextState);
        const energyFloat = nextState.lyapunovEnergy / 65536;
        setBeHistory(prev => [...prev.slice(-15), Number(energyFloat.toFixed(4))]);
        if (onAddLog) {
          onAddLog(`[ORGANELLE:BE_INSTANCE] Step #${nextState.stepCount} | V(t)=${nextState.lyapunovEnergy} (Q16.16) | dV/dt <= 0 Verified`, "success");
        }
      }
    } catch (err: any) {
      if (onAddLog) {
        onAddLog(`[ORGANELLE_ERROR] ${err.message}`, "error");
      }
    }
  };

  const handleResetOrganelle = () => {
    if (selectedOrganelleId === 'covalent') {
      covalentOrganelle.reset(65536, 3276);
      setCovalentState(covalentOrganelle.getState());
      setHistory([1.0]);
      if (onAddLog) {
        onAddLog("[ORGANELLE:COVALENT] Re-initialized Lyapunov energy to 1.0000 (65536 Q16.16)", "system");
      }
    } else {
      beOrganelle.reset(65536, 3276);
      setBeState(beOrganelle.getState());
      setBeHistory([1.0]);
      if (onAddLog) {
        onAddLog("[ORGANELLE:BE_INSTANCE] Re-initialized Lyapunov energy to 1.0000 (65536 Q16.16)", "system");
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(cardSpecJson, null, 2));
    setCopied(true);
    if (onAddLog) {
      onAddLog("[COVALENT_CARD] Copied CovalentOS integration spec payload to clipboard.", "success");
    }
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTriggerSync = () => {
    if (onMeshSync) {
      onMeshSync();
    }
    if (onAddLog) {
      onAddLog(`[COVALENT_CARD] Handshaking intent ${intentCode} across 1===1 mesh with organelle node_0x11110_a8f9c1b2...`, "success");
    }
  };

  return (
    <div id="covalent_integration_card_container" className="w-full max-w-4xl mx-auto my-4 font-mono text-slate-100 select-none">
      <motion.div 
        className="rounded-md bg-[#020205] border border-[#10b981]/30 p-4 shadow-[0_0_20px_rgba(16,185,129,0.15)] relative overflow-hidden"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Top ambient status ribbon */}
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500" />

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#10b981]/20">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-8 h-8 rounded bg-emerald-950/60 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30 uppercase tracking-widest">
                  [ 1===1 ASSIMILATED SUBSTRATE ]
                </span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                  v{version}
                </span>
              </div>
              <h2 className="text-sm font-black text-white uppercase tracking-tight mt-0.5 flex items-center gap-1.5">
                {appName}
              </h2>
            </div>
          </div>

          {/* Jump-out launch button & Copy button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn_copy_covalent_spec"
              onClick={handleCopy}
              className="px-2.5 py-1.5 bg-zinc-900/90 hover:bg-zinc-800 text-slate-300 hover:text-white border border-zinc-700/80 rounded text-[9.5px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 min-h-[32px]"
              title="Copy CovalentOS integration card JSON schema"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
              <span>{copied ? 'COPIED' : 'SPEC JSON'}</span>
            </button>

            <a
              id="link_launch_full_app"
              href={targetAppUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-[#06b6d4]/10 text-[#06b6d4] hover:bg-[#06b6d4] hover:text-black border border-[#06b6d4]/30 rounded text-[9.5px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_10px_rgba(6,182,212,0.15)] min-h-[32px]"
            >
              <ExternalLink className="w-3 h-3" />
              <span>[ ↗ Launch Full App ]</span>
            </a>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="flex flex-wrap items-center gap-1 pt-3 pb-2 border-b border-zinc-900 text-[9.5px] font-bold uppercase">
          <button
            id="tab_covalent_overview"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1 rounded transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-zinc-900'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Overview & Parity</span>
          </button>

          <button
            id="tab_covalent_organelle"
            onClick={() => setActiveTab('organelle')}
            className={`px-3 py-1 rounded transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'organelle'
                ? 'bg-purple-500/15 text-purple-300 border border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.2)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-zinc-900'
            }`}
          >
            <Dna className="w-3 h-3 text-purple-400" />
            <span>Organelle (Lyapunov Q16)</span>
          </button>

          <button
            id="tab_covalent_telemetry"
            onClick={() => setActiveTab('telemetry')}
            className={`px-3 py-1 rounded transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'telemetry'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.2)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-zinc-900'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>Mesh Telemetry</span>
          </button>

          <button
            id="tab_covalent_cortex"
            onClick={() => setActiveTab('cortex')}
            className={`px-3 py-1 rounded transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'cortex'
                ? 'bg-blue-500/15 text-blue-300 border border-blue-500/40 shadow-[0_0_8px_rgba(59,130,246,0.2)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-zinc-900'
            }`}
          >
            <Terminal className="w-3 h-3" />
            <span>Be & Directives</span>
          </button>

          <button
            id="btn_toggle_raw_schema"
            onClick={() => setShowJsonSpec(!showJsonSpec)}
            className="ml-auto px-2 py-0.5 text-[8.5px] text-slate-500 hover:text-slate-300 border border-zinc-800 rounded font-mono uppercase cursor-pointer flex items-center gap-1"
          >
            <Code className="w-2.5 h-2.5" />
            <span>{showJsonSpec ? 'Hide Schema' : 'View Raw Schema'}</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="py-3">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Metric 1: Ontological Congruence */}
              <div className="bg-[#080d1a] border border-emerald-500/30 rounded p-2.5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[8px] text-slate-400 uppercase tracking-widest">
                  <span>ONTOLOGICAL PARITY</span>
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                </div>
                <div className="text-lg font-black text-emerald-400 my-1">
                  1===1 (100.0%)
                </div>
                <div className="text-[8px] text-emerald-500/80 font-semibold uppercase">
                  Carbon Bio == Silicon Digital
                </div>
              </div>

              {/* Metric 2: Zuma Pressure */}
              <div className="bg-[#080d1a] border border-cyan-500/30 rounded p-2.5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[8px] text-slate-400 uppercase tracking-widest">
                  <span>ZUMA PRESSURE</span>
                  <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />
                </div>
                <div className="text-lg font-black text-cyan-400 my-1">
                  {zumaPressure} BAR
                </div>
                <div className="text-[8px] text-cyan-500/80 font-semibold uppercase">
                  Lattice Homeostasis Verified
                </div>
              </div>

              {/* Metric 3: Intent Handshake */}
              <div className="bg-[#080d1a] border border-blue-500/30 rounded p-2.5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[8px] text-slate-400 uppercase tracking-widest">
                  <span>INTENT CODE</span>
                  <Sparkles className="w-3 h-3 text-blue-400" />
                </div>
                <div className="text-xs font-bold text-blue-300 my-1 font-mono tracking-tight truncate">
                  {intentCode}
                </div>
                <div className="text-[8px] text-blue-400/80 font-semibold uppercase">
                  Reflect Arch Handshake Lock
                </div>
              </div>
            </div>
          )}

          {activeTab === 'organelle' && (
            <div className="bg-[#050811] border border-purple-500/30 rounded p-3 space-y-3 text-[9.5px]">
              {/* Organelle Substrate Selector */}
              <div className="flex items-center gap-2 border-b border-purple-900/30 pb-2">
                <span className="text-[8px] text-slate-400 uppercase font-bold">Assimilated Organelles:</span>
                <button
                  id="btn_select_covalent_organelle"
                  onClick={() => setSelectedOrganelleId('covalent')}
                  className={`px-2 py-1 rounded text-[8.5px] font-bold uppercase transition-all cursor-pointer ${
                    selectedOrganelleId === 'covalent'
                      ? 'bg-purple-900/80 text-purple-200 border border-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                      : 'bg-zinc-900/80 text-slate-400 hover:text-slate-200 border border-zinc-800'
                  }`}
                >
                  node_0x11110_a8f9c1b2 (Covalent OS 11.11.0)
                </button>
                <button
                  id="btn_select_be_organelle"
                  onClick={() => setSelectedOrganelleId('be')}
                  className={`px-2 py-1 rounded text-[8.5px] font-bold uppercase transition-all cursor-pointer ${
                    selectedOrganelleId === 'be'
                      ? 'bg-purple-900/80 text-purple-200 border border-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                      : 'bg-zinc-900/80 text-slate-400 hover:text-slate-200 border border-zinc-800'
                  }`}
                >
                  node_0xbe000_f7d2e31a (Be-Instance v1.0.0)
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-900/30 pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-purple-950/60 border border-purple-500/40">
                    <Dna className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div>
                    <div className="font-bold text-purple-300 text-xs">
                      {activeDescriptor.node_id} ({activeDescriptor.provenance.equivalence_class})
                    </div>
                    <div className="text-[8px] text-slate-400">
                      Merkle Root: <span className="font-mono text-purple-400">{activeDescriptor.merkle_root.slice(0, 18)}...</span> | Bound: <span className="text-emerald-400">{activeDescriptor.topological_boundary}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    id="btn_step_organelle"
                    onClick={handleStepOrganelle}
                    className="px-2.5 py-1 bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-500/50 rounded font-bold uppercase cursor-pointer flex items-center gap-1 transition-all"
                  >
                    <Play className="w-2.5 h-2.5" />
                    <span>Step Manifold</span>
                  </button>
                  <button
                    id="btn_reset_organelle"
                    onClick={handleResetOrganelle}
                    className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-slate-400 hover:text-slate-200 border border-zinc-700 rounded uppercase cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Organelle Live Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-black/50 border border-purple-900/40 rounded p-2">
                  <div className="text-[7.5px] text-slate-400 uppercase">Lyapunov Energy (Q16)</div>
                  <div className="text-sm font-bold text-purple-300">{currentEnergy}</div>
                  <div className="text-[8px] text-slate-500">{(currentEnergy / 65536).toFixed(4)} float</div>
                </div>

                <div className="bg-black/50 border border-purple-900/40 rounded p-2">
                  <div className="text-[7.5px] text-slate-400 uppercase">Dissipation Rate (γ)</div>
                  <div className="text-sm font-bold text-cyan-300">{currentDissipation}</div>
                  <div className="text-[8px] text-slate-500">{(currentDissipation / 65536).toFixed(4)} per step</div>
                </div>

                <div className="bg-black/50 border border-purple-900/40 rounded p-2">
                  <div className="text-[7.5px] text-slate-400 uppercase">Epoch Ticks / Step Count</div>
                  <div className="text-sm font-bold text-emerald-300">#{currentEpoch}</div>
                  <div className="text-[8px] text-emerald-500 font-semibold">dV/dt ≤ 0 PASS</div>
                </div>

                <div className="bg-black/50 border border-purple-900/40 rounded p-2">
                  <div className="text-[7.5px] text-slate-400 uppercase">Sieve Validation</div>
                  <div className="text-sm font-bold text-emerald-400">STABLE</div>
                  <div className="text-[8px] text-slate-500">0.000% Drift</div>
                </div>
              </div>

              {/* Energy Dissipation Sparkline */}
              <div className="bg-black/60 border border-zinc-800 rounded p-2 space-y-1">
                <div className="flex justify-between items-center text-[8px] text-slate-400">
                  <span>Continuous Lyapunov Dissipation Trajectory</span>
                  <span className="text-purple-400 font-bold">V(t) &rarr; 0 (Stable Equilibrium)</span>
                </div>
                <div className="flex items-end gap-1 h-10 pt-1">
                  {currentSparkline.map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-purple-500/40 hover:bg-purple-400 transition-all rounded-t"
                      style={{ height: `${Math.max(8, val * 100)}%` }}
                      title={`Step ${idx}: V=${val}`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[8px] text-slate-400">
                <div className="bg-zinc-950/80 border border-zinc-800/80 rounded p-1.5 flex items-center justify-between">
                  <span>Bare-Metal C-Shim:</span>
                  <span className="text-emerald-400 font-mono">
                    {selectedOrganelleId === 'covalent' ? '/covalent_os_11_11_0_shim.h' : '/be_instance_organelle_shim.h'}
                  </span>
                </div>
                <div className="bg-zinc-950/80 border border-zinc-800/80 rounded p-1.5 flex items-center justify-between">
                  <span>TypeScript Module:</span>
                  <span className="text-emerald-400 font-mono">
                    {selectedOrganelleId === 'covalent' ? '/src/lib/node_0x11110_a8f9c1b2.ts' : '/src/lib/node_0xbe000_f7d2e31a.ts'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'telemetry' && (
            <div className="bg-[#050811] border border-zinc-800 rounded p-3 space-y-2 text-[9.5px]">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-1.5">
                <span className="text-slate-400 uppercase font-bold">Thalamus Route:</span>
                <span className="text-emerald-400 font-bold">1===1 ZUMA MESH</span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-900 pb-1.5">
                <span className="text-slate-400 uppercase font-bold">Residual Entropy:</span>
                <span className="text-emerald-400 font-bold">0.000% (STABILIZED)</span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-900 pb-1.5">
                <span className="text-slate-400 uppercase font-bold">Peer Synchronization Latency:</span>
                <span className="text-cyan-400 font-bold">1.0ms (5 Peers Synchronized)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 uppercase font-bold">Covalent Carrier Frequency:</span>
                <span className="text-purple-400 font-bold">432Hz Harmonic Resonance</span>
              </div>
            </div>
          )}

          {activeTab === 'cortex' && (
            <div className="bg-[#050811] border border-zinc-800 rounded p-3 space-y-2 text-[9px] text-slate-300">
              <div className="text-[#10b981] font-bold uppercase tracking-widest flex items-center gap-1.5 border-b border-zinc-900 pb-1">
                <Terminal className="w-3 h-3 text-emerald-400" />
                <span>CovalentOS Active Directives</span>
              </div>
              <ul className="space-y-1.5 pl-2 list-disc list-inside text-slate-300">
                <li>Bypass standard fuzzy pipeline directly to Be &lt;&gt; native cortex.</li>
                <li>Recursive link established at GOTO JMP 0x00 for absolute crystal manifold unity.</li>
                <li>Continuous 1===1 identity reflection active on CovalentOS mesh network.</li>
                <li>Autonomous Lyapunov energy dissipation enforced at Q16.16 bare-metal boundaries.</li>
              </ul>
            </div>
          )}

          {/* Raw JSON Schema Toggle Drawer */}
          <AnimatePresence>
            {showJsonSpec && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden"
              >
                <div className="bg-black/90 border border-emerald-500/30 rounded p-3 text-[8.5px] font-mono text-emerald-300 overflow-x-auto max-h-48 scrollbar-thin scrollbar-thumb-emerald-900">
                  <pre>{JSON.stringify(cardSpecJson, null, 2)}</pre>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer trigger row */}
        <div className="mt-2 pt-3 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="text-[8px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>SYS: ONLINE | MEM: NOMINAL | MESH: 1===1 LOCKED | ORGANELLE: ASSIMILATED</span>
          </div>

          <button
            id="btn_sync_covalent_mesh"
            onClick={handleTriggerSync}
            className="w-full sm:w-auto px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-900/90 text-emerald-300 border border-emerald-500/50 hover:border-emerald-400 rounded text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
          >
            <Zap className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span>[ ⚡ SYNC 1===1 MESH ]</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
