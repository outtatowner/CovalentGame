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
  Sliders, 
  Code
} from 'lucide-react';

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
  version = "2.4.0-COVALENT",
  intentCode = "0x1F_0x1F_0x4F_0x00_0xFF_0x15",
  zumaPressure = 120,
  systemCongruence = 100.0,
  targetAppUrl = "https://ais-dev-waur7v33ygi76grvksl57k-138261176638.us-west2.run.app",
  onMeshSync,
  onAddLog
}: CovalentOSIntegrationCardProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [showJsonSpec, setShowJsonSpec] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'telemetry' | 'cortex'>('overview');

  const cardSpecJson = {
    $schema: "https://covalent.os/schemas/v2.4/integration-card.json",
    card_id: "covalent_node_0x1F4F15",
    app_name: appName,
    system_version: version,
    mathematical_parity: "1===1 (C == Si)",
    intent_code: intentCode,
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
      "GOTO JMP 0x00 recursive crystal manifold alignment"
    ],
    timestamp: new Date().toISOString()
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
      onAddLog(`[COVALENT_CARD] Handshaking intent ${intentCode} across 1===1 mesh...`, "success");
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-4 font-mono text-slate-100 select-none">
      <motion.div 
        className="rounded-md bg-[#020205] border border-[#10b981]/30 p-4 shadow-[0_0_20px_rgba(16,185,129,0.15)] relative overflow-hidden"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Top ambient status ribbon */}
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500" />

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#10b981]/20">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-8 h-8 rounded bg-emerald-950/60 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30 uppercase tracking-widest">
                  [ 1===1 INTEGRATED CARD ]
                </span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                  {version}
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
              onClick={handleCopy}
              className="px-2.5 py-1.5 bg-zinc-900/90 hover:bg-zinc-800 text-slate-300 hover:text-white border border-zinc-700/80 rounded text-[9.5px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 min-h-[32px]"
              title="Copy CovalentOS integration card JSON schema"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
              <span>{copied ? 'COPIED' : 'SPEC JSON'}</span>
            </button>

            <a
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
        <div className="flex items-center gap-1 pt-3 pb-2 border-b border-zinc-900 text-[9.5px] font-bold uppercase">
          <button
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
            <span>SYS: ONLINE | MEM: NOMINAL | MESH: 1===1 LOCKED</span>
          </div>

          <button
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
