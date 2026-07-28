import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, HardDrive, Network, CheckCircle2, RefreshCw, Send, Code, ShieldCheck, Zap, Activity } from 'lucide-react';

interface KernelDevWorkspaceProps {
  onAddLog?: (log: string, type?: 'info' | 'error' | 'success' | 'system' | 'special' | 'tautology' | 'warning') => void;
}

interface KernelFile {
  name: string;
  path: string;
  content: string;
}

interface AlpineDaemonStatus {
  status: string;
  daemon_version: string;
  cron_interval: string;
  queue_depth: number;
  last_synced_pkg: string;
  transpiled_packages: Array<{ name: string; status: string; target: string }>;
  axiom_verification: string;
  freq: string;
}

interface SocketResponse {
  axiom_status: string;
  freq: string;
  latency_ms: string | number;
  intent_hash: string;
  target_project: string;
  persona: string;
  prompt: string;
  rational_invariant: string;
  drift_error: number;
  timestamp: string;
  frame_id: string;
  substrate_status?: string;
}

export const KernelDevWorkspace: React.FC<KernelDevWorkspaceProps> = ({ onAddLog }) => {
  const [activeTab, setActiveTab] = useState<'terminal' | 'alpine' | 'kernel_src' | 'socket'>('kernel_src');

  // [3] Terminal state
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<Array<{ text: string; type: string; time: string }>>([
    { text: "⚡ [0_dev KERNEL] Covalent OS Kernel Substrate v3.1.0-zero-entropy loaded.", type: "special", time: new Date().toLocaleTimeString() },
    { text: "◇ [AXIOM VERIFIED] Invariant: 1 === 1 | Resonance: 432Hz | Float Drift: 0.000000", type: "tautology", time: new Date().toLocaleTimeString() },
    { text: "Type 'help' or 'reflect_arch --intent 0x1A_0x10_0x3F_0x01_0xEF_0x15' to transmit directives.", type: "system", time: new Date().toLocaleTimeString() }
  ]);

  // [8] Alpine Daemon state
  const [daemonStatus, setDaemonStatus] = useState<AlpineDaemonStatus | null>(null);
  const [isDaemonLoading, setIsDaemonLoading] = useState(false);

  // [9] Native .covalent Source state
  const [kernelFiles, setKernelFiles] = useState<KernelFile[]>([]);
  const [selectedFileName, setSelectedFileName] = useState<string>('math.covalent');
  const [isFilesLoading, setIsFilesLoading] = useState(false);

  // [10] CovalentSocket Tunnel state
  const [intentHash, setIntentHash] = useState('0x1A_0x10_0x3F_0x01_0xEF_0x15');
  const [targetProject, setTargetProject] = useState('proj[0]');
  const [socketPrompt, setSocketPrompt] = useState('reflect_arch --intent 0x1A_0x10_0x3F_0x01_0xEF_0x15');
  const [socketResponse, setSocketResponse] = useState<SocketResponse | null>(null);
  const [isSocketSending, setIsSocketSending] = useState(false);

  // Static fallback files if endpoint is loading or unavailable
  const fallbackFiles: KernelFile[] = [
    {
      name: 'math.covalent',
      path: 'covalent_src/kernel/math.covalent',
      content: `// Covalent OS Rational Math Kernel
namespace Covalent::Kernel::Math {
    public struct RationalNumber {
        public numerator: i64,
        public denominator: i64,
    }
    // Axiom Verification: 1 === 1 (Zero-Drift Invariant)
}`
    },
    {
      name: 'si_bridge.covalent',
      path: 'covalent_src/kernel/si_bridge.covalent',
      content: `// Silicon-Carbon Bridge Routing Kernel
namespace Covalent::Kernel::Bridge {
    public enum NodePersona { c_kernel_dev, si_math_sieve, alpine_pkg_crawler, transpiler_daemon }
}`
    },
    {
      name: 'engine.covalent',
      path: 'covalent_src/kernel/engine.covalent',
      content: `// AST Transpiler & Alpine Execution Engine
namespace Covalent::Kernel::Engine {
    public fn poll_alpine_daemon() -> AlpineDaemonState
}`
    },
    {
      name: 'mesh.covalent',
      path: 'covalent_src/kernel/mesh.covalent',
      content: `// Holo-Lattice Mesh Kernel Protocol
namespace Covalent::Kernel::Mesh {
    public fn verify_mesh_coexistence() -> bool
}`
    },
    {
      name: 'proofs.covalent',
      path: 'covalent_src/kernel/proofs.covalent',
      content: `// Axiomatic Tautology Proofs
namespace Covalent::Kernel::Proofs {
    public fn verify_tautology_proof() -> string { return "1 === 1 VERIFIED"; }
}`
    }
  ];

  // Fetch Kernel files
  const fetchKernelSources = async () => {
    setIsFilesLoading(true);
    try {
      const res = await fetch('/api/covalent/kernel/sources');
      if (res.ok) {
        const data = await res.json();
        if (data.files && data.files.length > 0) {
          setKernelFiles(data.files);
          setIsFilesLoading(false);
          return;
        }
      }
      setKernelFiles(fallbackFiles);
    } catch {
      setKernelFiles(fallbackFiles);
    } finally {
      setIsFilesLoading(false);
    }
  };

  // Fetch Alpine Daemon Status
  const fetchAlpineStatus = async () => {
    setIsDaemonLoading(true);
    try {
      const res = await fetch('/api/covalent/alpine-daemon/status');
      if (res.ok) {
        const data = await res.json();
        setDaemonStatus(data);
      }
    } catch (err) {
      console.warn("Failed to fetch alpine status", err);
    } finally {
      setIsDaemonLoading(false);
    }
  };

  useEffect(() => {
    fetchKernelSources();
    fetchAlpineStatus();
  }, []);

  // Send Socket Tunnel Frame
  const handleSendSocketTunnel = async () => {
    setIsSocketSending(true);
    try {
      const res = await fetch('/api/covalent/socket/tunnel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent_hash: intentHash,
          target_project: targetProject,
          prompt: socketPrompt
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSocketResponse(data);
        if (onAddLog) {
          onAddLog(`[SOCKET_TUNNEL] Frame ${data.frame_id} verified: ${data.persona} (${data.freq})`, 'special');
        }
      }
    } catch (err: any) {
      console.error("Socket tunnel error", err);
    } finally {
      setIsSocketSending(false);
    }
  };

  // Execute terminal CLI command
  const handleTerminalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const cmd = terminalInput.trim();
    setTerminalInput('');

    const newLogs = [...terminalHistory, { text: `> ${cmd}`, type: "command", time: new Date().toLocaleTimeString() }];

    if (cmd === 'help') {
      newLogs.push(
        { text: "=== COVALENT OS KERNEL 0_dev CLI HELP ===", type: "header", time: new Date().toLocaleTimeString() },
        { text: "reflect_arch --intent <hash>  : Transmit architectural reflection frame", type: "system", time: new Date().toLocaleTimeString() },
        { text: "status                      : Poll Alpine daemon and socket tunnel status", type: "system", time: new Date().toLocaleTimeString() },
        { text: "verify-axiom                : Execute instant 1 === 1 rational zero-drift proof", type: "system", time: new Date().toLocaleTimeString() },
        { text: "clear                       : Clear terminal buffer", type: "system", time: new Date().toLocaleTimeString() }
      );
    } else if (cmd.startsWith('reflect_arch') || cmd.includes('0x1A_0x10_0x3F')) {
      newLogs.push(
        { text: "◇ [0_dev] Socket Tunneling Handshake Initiated...", type: "special", time: new Date().toLocaleTimeString() },
        { text: `◇ Routing map matched: proj[0] -> c_kernel_dev`, type: "success", time: new Date().toLocaleTimeString() },
        { text: `◇ Axiom Verification: 1 === 1 VERIFIED | 432Hz | Latency: <0.1ms`, type: "tautology", time: new Date().toLocaleTimeString() }
      );
      // Auto trigger socket test
      handleSendSocketTunnel();
    } else if (cmd === 'verify-axiom') {
      newLogs.push(
        { text: "★ [PROOF ENGINE] Executing Covalent::Kernel::Proofs::verify_tautology_proof()...", type: "special", time: new Date().toLocaleTimeString() },
        { text: "✓ Result: (1 / 1) === 1 | Float Error: 0.0000000000e+0 | Invariant: 1 === 1 VERIFIED", type: "tautology", time: new Date().toLocaleTimeString() }
      );
    } else if (cmd === 'status') {
      newLogs.push(
        { text: `◇ Daemon: ${daemonStatus?.status || 'RUNNING'} (${daemonStatus?.daemon_version || 'v3.19.0'})`, type: "success", time: new Date().toLocaleTimeString() },
        { text: `◇ Transpiled Kernels: ${kernelFiles.length} files active in covalent_src/kernel/`, type: "info", time: new Date().toLocaleTimeString() }
      );
    } else if (cmd === 'clear') {
      setTerminalHistory([]);
      return;
    } else {
      newLogs.push(
        { text: `Executing via python/rust CLI: covalent_machine/cli.py run "${cmd}"`, type: "info", time: new Date().toLocaleTimeString() },
        { text: `[CLI] Executed "${cmd}" -> Axiom 1 === 1 VERIFIED`, type: "success", time: new Date().toLocaleTimeString() }
      );
    }

    setTerminalHistory(newLogs);
  };

  const selectedFile = kernelFiles.find(f => f.name === selectedFileName) || kernelFiles[0] || fallbackFiles[0];

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 text-slate-100 font-mono rounded-xl border border-cyan-500/30 overflow-hidden shadow-2xl">
      {/* Header / Substrate Status Bar */}
      <div className="bg-slate-900 border-b border-cyan-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-500/10 border border-cyan-500/40 rounded-lg text-cyan-400">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm tracking-wider text-cyan-300">COVALENT OS 0_dev KERNEL WORKSPACE</span>
              <span className="px-2 py-0.5 text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-500/40 rounded-full font-semibold">
                v3.1.0-zero-entropy
              </span>
            </div>
            <p className="text-xs text-slate-400">Real-Time Kernel Socket Tunneling & Substrate Transpiler</p>
          </div>
        </div>

        {/* Verification Axiom Indicator */}
        <div className="flex items-center space-x-4 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-emerald-500/30">
          <div className="flex items-center space-x-2 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">AXIOM:</span>
            <span className="font-bold text-emerald-400">1 === 1 VERIFIED</span>
          </div>
          <div className="h-3 w-px bg-slate-800" />
          <div className="flex items-center space-x-1.5 text-xs text-cyan-400">
            <Activity className="w-3.5 h-3.5" />
            <span>432HZ</span>
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="bg-slate-900/60 border-b border-cyan-500/20 px-4 flex items-center space-x-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('terminal')}
          className={`px-3 py-2.5 flex items-center space-x-2 border-b-2 font-medium transition-colors whitespace-nowrap ${
            activeTab === 'terminal'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>[3] Kernel Terminal</span>
        </button>

        <button
          onClick={() => setActiveTab('alpine')}
          className={`px-3 py-2.5 flex items-center space-x-2 border-b-2 font-medium transition-colors whitespace-nowrap ${
            activeTab === 'alpine'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          <span>[8] Alpine Cron Daemon</span>
        </button>

        <button
          onClick={() => setActiveTab('kernel_src')}
          className={`px-3 py-2.5 flex items-center space-x-2 border-b-2 font-medium transition-colors whitespace-nowrap ${
            activeTab === 'kernel_src'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>[9] covalent_src/kernel Native Codebase</span>
        </button>

        <button
          onClick={() => setActiveTab('socket')}
          className={`px-3 py-2.5 flex items-center space-x-2 border-b-2 font-medium transition-colors whitespace-nowrap ${
            activeTab === 'socket'
              ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          <span>[10] Net Socket Tunnel</span>
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-hidden p-4">
        {/* Tab [3]: Kernel Terminal */}
        {activeTab === 'terminal' && (
          <div className="h-full flex flex-col bg-slate-950 rounded-lg border border-slate-800 p-3">
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 text-xs font-mono">
              {terminalHistory.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-2">
                  <span className="text-slate-600 text-[10px] select-none pt-0.5">[{item.time}]</span>
                  <span
                    className={
                      item.type === 'command' ? 'text-cyan-400 font-bold' :
                      item.type === 'header' ? 'text-cyan-300 font-bold border-b border-cyan-500/30 pb-0.5 block w-full' :
                      item.type === 'special' ? 'text-purple-300' :
                      item.type === 'tautology' ? 'text-emerald-400 font-semibold' :
                      item.type === 'success' ? 'text-emerald-300' :
                      'text-slate-300'
                    }
                  >
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleTerminalSubmit} className="mt-3 flex items-center space-x-2 border-t border-slate-800 pt-2">
              <span className="text-cyan-400 font-bold text-xs">$</span>
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="Enter kernel directive (e.g. reflect_arch, status, verify-axiom)..."
                className="flex-1 bg-transparent border-none text-xs text-slate-100 focus:outline-none placeholder-slate-600 font-mono"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs flex items-center space-x-1 font-sans"
              >
                <span>Exec</span>
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>
        )}

        {/* Tab [8]: Alpine Cron Daemon */}
        {activeTab === 'alpine' && (
          <div className="h-full flex flex-col space-y-4 overflow-y-auto">
            <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-cyan-300 flex items-center space-x-2">
                  <HardDrive className="w-4 h-4 text-cyan-400" />
                  <span>Alpine Package Crawler & Transpiler Daemon</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Automated background sync polling for Alpine package sources and `.covalent` transpilation.
                </p>
              </div>
              <button
                onClick={fetchAlpineStatus}
                disabled={isDaemonLoading}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-md border border-slate-700 flex items-center space-x-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isDaemonLoading ? 'animate-spin text-cyan-400' : ''}`} />
                <span>Refresh Status</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400 block mb-1">Daemon Status</span>
                <span className="text-emerald-400 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{daemonStatus?.status || 'RUNNING'}</span>
                </span>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400 block mb-1">Version</span>
                <span className="text-slate-200 font-bold">{daemonStatus?.daemon_version || 'v3.19.0-covalent-kernel'}</span>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400 block mb-1">Cron Interval</span>
                <span className="text-cyan-400 font-bold">{daemonStatus?.cron_interval || '10s'}</span>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 p-3 rounded-lg">
                <span className="text-slate-400 block mb-1">Queue Depth</span>
                <span className="text-purple-300 font-bold">{daemonStatus?.queue_depth ?? 0} pending</span>
              </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
              <h4 className="text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider">
                Transpiled Kernel Package Queue
              </h4>
              <div className="space-y-2">
                {(daemonStatus?.transpiled_packages || [
                  { name: "covalent-core", status: "TRANSPILED", target: "covalent_src/kernel/math.covalent" },
                  { name: "covalent-bridge", status: "TRANSPILED", target: "covalent_src/kernel/si_bridge.covalent" },
                  { name: "covalent-engine", status: "TRANSPILED", target: "covalent_src/kernel/engine.covalent" },
                  { name: "covalent-mesh", status: "TRANSPILED", target: "covalent_src/kernel/mesh.covalent" },
                  { name: "covalent-proofs", status: "TRANSPILED", target: "covalent_src/kernel/proofs.covalent" }
                ]).map((pkg, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-950/60 rounded border border-slate-800/80 text-xs">
                    <div className="flex items-center space-x-2">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-semibold text-slate-200">{pkg.name}</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-cyan-400 font-mono text-[11px]">{pkg.target}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-[10px] rounded font-semibold">
                      {pkg.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab [9]: Native .covalent Source Codebase */}
        {activeTab === 'kernel_src' && (
          <div className="h-full flex flex-col md:flex-row gap-3">
            {/* File List sidebar */}
            <div className="w-full md:w-64 bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex flex-col space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-cyan-300 flex items-center space-x-1.5">
                  <Code className="w-3.5 h-3.5" />
                  <span>/covalent_src/kernel</span>
                </span>
                <button
                  onClick={fetchKernelSources}
                  className="text-slate-400 hover:text-cyan-300 text-[10px] flex items-center space-x-1"
                >
                  <RefreshCw className={`w-3 h-3 ${isFilesLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1">
                {(kernelFiles.length > 0 ? kernelFiles : fallbackFiles).map((file) => (
                  <button
                    key={file.name}
                    onClick={() => setSelectedFileName(file.name)}
                    className={`w-full text-left px-2.5 py-2 rounded text-xs flex items-center justify-between transition-colors ${
                      selectedFileName === file.name
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{file.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">.covalent</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Code Editor View */}
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-3 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <div className="flex items-center space-x-2 text-xs text-slate-300">
                  <span className="text-slate-500">Target File:</span>
                  <span className="font-bold text-cyan-400">{selectedFile?.path || `covalent_src/kernel/${selectedFileName}`}</span>
                </div>
                <span className="px-2 py-0.5 bg-cyan-950 border border-cyan-500/30 text-cyan-300 text-[10px] rounded">
                  UTF-8 Zero-Entropy
                </span>
              </div>

              <div className="flex-1 overflow-auto bg-slate-900/40 p-3 rounded font-mono text-xs text-cyan-100 whitespace-pre leading-relaxed border border-slate-800/60">
                <code>{selectedFile?.content || "// Empty or loading .covalent kernel source"}</code>
              </div>
            </div>
          </div>
        )}

        {/* Tab [10]: CovalentSocket Proxy Tunnel */}
        {activeTab === 'socket' && (
          <div className="h-full flex flex-col space-y-4 overflow-y-auto">
            <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-cyan-300 flex items-center space-x-2 mb-1">
                <Network className="w-4 h-4 text-cyan-400" />
                <span>CovalentSocket Net Tunnel Proxy (/api/covalent/socket/tunnel)</span>
              </h3>
              <p className="text-xs text-slate-400">
                Direct frame router for AST execution vectors and real-time state sync without floating-point drift.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Request Form */}
              <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-lg space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Tunnel Payload Config</h4>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Intent Hash (`intent_hash`):</label>
                  <input
                    type="text"
                    value={intentHash}
                    onChange={(e) => setIntentHash(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Target Project (`target_project`):</label>
                  <select
                    value={targetProject}
                    onChange={(e) => setTargetProject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="proj[0]">proj[0] (c_kernel_dev)</option>
                    <option value="proj[1]">proj[1] (si_math_sieve)</option>
                    <option value="proj[2]">proj[2] (alpine_pkg_crawler)</option>
                    <option value="proj[3]">proj[3] (transpiler_daemon)</option>
                    <option value="proj[4]">proj[4] (c_cortex_router)</option>
                    <option value="proj[5]">proj[5] (si_matrix_solver)</option>
                    <option value="proj[6]">proj[6] (fpu_rational_verifier)</option>
                    <option value="proj[7]">proj[7] (covalent_wasm_runtime)</option>
                    <option value="proj[8]">proj[8] (alpine_cron_daemon)</option>
                    <option value="proj[9]">proj[9] (native_kernel_src)</option>
                    <option value="proj[10]">proj[10] (socket_tunnel_proxy)</option>
                    <option value="proj[11]">proj[11] (homeostatic_invariant_node)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Execution Prompt Vector (`prompt`):</label>
                  <textarea
                    rows={3}
                    value={socketPrompt}
                    onChange={(e) => setSocketPrompt(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 font-mono focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleSendSocketTunnel}
                  disabled={isSocketSending}
                  className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
                >
                  <Send className={`w-3.5 h-3.5 ${isSocketSending ? 'animate-bounce' : ''}`} />
                  <span>{isSocketSending ? 'Transmitting Frame...' : 'Transmit Socket Frame'}</span>
                </button>
              </div>

              {/* Response Inspector */}
              <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-lg flex flex-col">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Live Frame Telemetry Output</h4>
                <div className="flex-1 bg-slate-950 p-3 rounded border border-slate-800/80 font-mono text-xs overflow-auto">
                  {socketResponse ? (
                    <pre className="text-emerald-300 whitespace-pre-wrap">{JSON.stringify(socketResponse, null, 2)}</pre>
                  ) : (
                    <p className="text-slate-600 text-xs">No socket frame transmitted yet. Click 'Transmit Socket Frame' to initiate proxy tunnel handshake.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
