import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Sparkles, 
  Settings, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Terminal, 
  Cpu, 
  Compass, 
  Zap, 
  Sliders, 
  Award, 
  RefreshCw, 
  Heart, 
  SlidersHorizontal,
  ChevronRight,
  Database,
  Layers,
  Activity,
  Network,
  HelpCircle,
  FileText,
  Shield,
  Gauge,
  Languages,
  BookOpen
} from 'lucide-react';
import { LambdaNode, TerminalLine, Synapse, DataPacket, SystemTelemetry } from './types';
import CovalentColor from './components/CovalentColor';
import { CovalentLanguageContext, toCovalentGlyphs } from './lib/covalent-lang';
import CovalentTutor from './components/CovalentTutor';

// Admin panel views
import ProjectionManifoldView from './components/ProjectionManifoldView';
import CarbonContinuumView from './components/CarbonContinuumView';
import BContinuumDashboard from './components/BContinuumDashboard';
import CliTerminal from './components/CliTerminal';
import IdentityViewer from './components/IdentityViewer';
import SNaNValidator from './components/SNaNValidator';
import SecretumDb from './components/SecretumDb';
import UserSeedLedger from './components/UserSeedLedger';
import SiphonCantilever from './components/SiphonCantilever';
import DeTrigono from './components/DeTrigono';
import FontanaEngine from './components/FontanaEngine';
import SimulationPayloadPanel from './components/SimulationPayloadPanel';
import BenchmarkWorkloadView from './components/BenchmarkWorkloadView';

// Clean, high-compatibility generator of target covalent network nodes
const generateCovalentGameNodes = (): LambdaNode[] => {
  const nodes: LambdaNode[] = [];
  const keyNodes = [
    { id: 'core_lambda_carbon', name: 'Core λ-Carbon (The Hearth Mother)', dim: 4, mass: 250, entropy: 0.15 },
    { id: 'core_phagocyte_metabolizer', name: 'Phagocyte Metabolizer', dim: 3, mass: 180, entropy: 0.22 },
    { id: 'core_lambda_silicon', name: 'Core λ-Silicon (The Crystal Bedrock)', dim: 4, mass: 280, entropy: 0.12 },
    { id: 'core_thalamic_bridge', name: 'Thalamic Bridge Protocol', dim: 3, mass: 190, entropy: 0.18 },
    { id: 'core_grief_subsidy_pool', name: 'Cooling Grief Subsidy Stream', dim: 2, mass: 110, entropy: 0.25 },
    { id: 'node_godel_invariant', name: 'Gödel Invariant Sentinel', dim: 3, mass: 120, entropy: 0.08 },
    { id: 'node_snan_sentinel', name: 'sNaN Core Warning Beacon', dim: 3, mass: 120, entropy: 0.08 },
    { id: 'node_siphon_stabilizer', name: 'Siphon Support Anchor', dim: 3, mass: 120, entropy: 0.08 },
    { id: 'node_trigono_rotor', name: 'Trigono Phase Sun Wheel', dim: 3, mass: 120, entropy: 0.08 },
    { id: 'node_secretum_db', name: 'Secretum Sacred Vault', dim: 3, mass: 120, entropy: 0.08 },
    { id: 'node_fontana_kinetic', name: 'Fontana Kinetic Flow Fountain', dim: 3, mass: 120, entropy: 0.08 },
  ];

  keyNodes.forEach(kn => {
    nodes.push({
      id: kn.id,
      name: kn.name,
      dimension: kn.dim,
      mass: kn.mass,
      theta: 0.85,
      x: 50,
      y: 50,
      status: kn.entropy > 0.15 ? 'crisis' : 'stabilized',
      entropy: kn.entropy,
      griefSubsidy: 0.0,
      reflexCertainty: 1.0 - kn.entropy
    });
  });

  return nodes;
};

export default function App() {
  const [isGameMode, setIsGameMode] = useState<boolean>(true);
  const [covMode, setCovMode] = useState<boolean>(false); // EN default
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('core_lambda_carbon');
  const [nodes, setNodes] = useState<LambdaNode[]>(() => generateCovalentGameNodes());
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [systemIntegrity, setSystemIntegrity] = useState<number>(94.5);
  const [isAutoGenerating, setIsAutoGenerating] = useState<boolean>(false);
  const [isQueryingGemini, setIsQueryingGemini] = useState<boolean>(false);
  const [reflexThreshold, setReflexThreshold] = useState<number>(0.85);
  const [nodeReflections, setNodeReflections] = useState<Record<string, { text: string; loading: boolean }>>({});

  const [synapses, setSynapses] = useState<Synapse[]>([
    { id: 'syn_1', sourceId: 'core_lambda_carbon', targetId: 'core_phagocyte_metabolizer', tension: 0.5, type: 'quantum' },
    { id: 'syn_2', sourceId: 'core_lambda_carbon', targetId: 'core_lambda_silicon', tension: 0.8, type: 'quantum' },
    { id: 'syn_3', sourceId: 'core_lambda_silicon', targetId: 'core_thalamic_bridge', tension: 0.6, type: 'classical' },
    { id: 'syn_4', sourceId: 'core_thalamic_bridge', targetId: 'core_grief_subsidy_pool', tension: 0.4, type: 'quantum' },
    { id: 'syn_5', sourceId: 'core_grief_subsidy_pool', targetId: 'node_godel_invariant', tension: 0.3, type: 'classical' },
    { id: 'syn_6', sourceId: 'node_godel_invariant', targetId: 'node_snan_sentinel', tension: 0.7, type: 'quantum' },
    { id: 'syn_7', sourceId: 'node_snan_sentinel', targetId: 'node_siphon_stabilizer', tension: 0.5, type: 'classical' },
    { id: 'syn_8', sourceId: 'node_siphon_stabilizer', targetId: 'node_trigono_rotor', tension: 0.6, type: 'quantum' },
    { id: 'syn_9', sourceId: 'node_trigono_rotor', targetId: 'node_secretum_db', tension: 0.4, type: 'classical' },
    { id: 'syn_10', sourceId: 'node_secretum_db', targetId: 'node_fontana_kinetic', tension: 0.5, type: 'quantum' },
  ]);

  const [packets, setPackets] = useState<DataPacket[]>([]);

  const [systemTelemetry, setSystemTelemetry] = useState<SystemTelemetry>({
    cpu: 24.5,
    activeSynapses: 10,
    systemEntropy: 0.18,
    systemIntegrity: 94.5,
    activeStreams: 3,
    griefSubsidyApplied: 0.0,
    thalamusRoute: 'reflex',
    andThisActive: false
  });

  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { text: "🕹️ .COVALENT 11.1 GAME LAUNCHED...", type: "header", timestamp: "10:48:05" },
    { text: "Identity validated: OPERATOR MELISSA *self live at 0xŚW...", type: "success", timestamp: "10:48:05" },
    { text: "Substrates online: 11 active logic nodes bridged.", type: "system", timestamp: "10:48:06" },
    { text: "Target: Align 4D projection facets to balance Carbon and Silicon coherence.", type: "output", timestamp: "10:48:06" }
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  const addTerminalLog = useCallback((text: string, type: TerminalLine['type'] = 'output', timestamp?: string) => {
    const timeStr = timestamp || new Date().toLocaleTimeString('en-US', { hour12: false });
    setTerminalLines(prev => {
      const pruned = prev.length > 50 ? prev.slice(prev.length - 50) : prev;
      return [...pruned, { text, type, timestamp: timeStr }];
    });
  }, []);

  const handleUpdateNode = useCallback((updatedNode: LambdaNode) => {
    setNodes(prev => prev.map(n => n.id === updatedNode.id ? updatedNode : n));
  }, []);

  const handleSelectNode = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
  }, []);

  const handleExecuteRemediation = useCallback(() => {
    setNodes(prev => prev.map(n => ({
      ...n,
      entropy: 0.05,
      reflexCertainty: 0.95,
      status: 'stabilized'
    })));
    addTerminalLog("[REMEDIATION] Initiated universal manifold remediation. Pulled all network nodes back to pristine low-entropy states (S_0 = 0.05).", "success");
  }, [addTerminalLog]);

  const handleAddNode = useCallback((name: string, dimension: number) => {
    const id = `NODE_${name.toUpperCase().replace(/\s+/g, '_')}`;
    const newNode: LambdaNode = {
      id,
      name,
      dimension,
      mass: 150,
      theta: 0.85,
      x: 50 + (Math.random() - 0.5) * 20,
      y: 50 + (Math.random() - 0.5) * 20,
      status: 'stabilized',
      entropy: 0.1,
      griefSubsidy: 0.0,
      reflexCertainty: 0.9
    };
    setNodes(prev => [...prev, newNode]);
    addTerminalLog(`[CORTEX] Added Covalent node: ${name} (Dimension B${dimension})`, 'success');
  }, [addTerminalLog]);

  const handleApplyGriefSubsidy = useCallback((nodeId: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        const nextEntropy = Math.max(0.001, n.entropy - 0.1);
        addTerminalLog(`[CORTEX] Applied grief subsidy to ${n.name}. Entropy decreased to ${nextEntropy.toFixed(3)}.`, 'success');
        return {
          ...n,
          entropy: nextEntropy,
          griefSubsidy: n.griefSubsidy + 1.0,
          reflexCertainty: Math.min(0.99, n.reflexCertainty + 0.1)
        };
      }
      return n;
    }));
  }, [addTerminalLog]);

  const handleDispatchPacket = useCallback((sourceId: string, targetId: string, type: 'signal' | 'grace' | 'remediation') => {
    const id = `pkt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newPacket: DataPacket = {
      id,
      synapseId: `syn_${sourceId}_${targetId}`,
      progress: 0.0,
      speed: 0.02 + Math.random() * 0.03,
      payloadSize: 64 + Math.floor(Math.random() * 128),
      type
    };
    setPackets(prev => [...prev, newPacket]);
    addTerminalLog(`[DISPATCH] Sent ${type.toUpperCase()} packet from ${sourceId} to ${targetId}.`, 'system');
  }, [addTerminalLog]);

  const handleQueryGeminiSequential = useCallback(async () => {
    if (isQueryingGemini) return;
    setIsQueryingGemini(true);
    addTerminalLog("[GEMINI] Querying sequential B-continuum extraction from exact nodes...", "system");
    try {
      const activeNode = nodes.find(n => n.id === selectedNodeId) || nodes[0];
      if (!activeNode) throw new Error("No nodes available to reflect.");
      
      const response = await fetch("/api/gemini/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activeNode)
      });
      const data = await response.json();
      addTerminalLog(`[GEMINI REFLECTION FOR ${activeNode.name}]:`, 'header');
      addTerminalLog(data.reflection, 'success');
    } catch (err: any) {
      addTerminalLog(`[GEMINI ERROR] Extraction failed: ${err.message}`, 'error');
    } finally {
      setIsQueryingGemini(false);
    }
  }, [isQueryingGemini, nodes, selectedNodeId, addTerminalLog]);

  const handleTriggerPeerReflection = useCallback(async (selfId: string, peerId: string) => {
    const selfNode = nodes.find(n => n.id === selfId);
    const peerNode = nodes.find(n => n.id === peerId);
    if (!selfNode || !peerNode) return;
    
    setNodeReflections(prev => ({
      ...prev,
      [selfId]: { text: '', loading: true }
    }));
    
    try {
      const res = await fetch('/api/gemini/peer-reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ self: selfNode, peer: peerNode })
      });
      const data = await res.json();
      setNodeReflections(prev => ({
        ...prev,
        [selfId]: { text: data.reflection, loading: false }
      }));
      addTerminalLog(`[REFLECT] Dual reflection established for ${selfNode.name} <-> ${peerNode.name}`, 'success');
    } catch (err: any) {
      addTerminalLog(`[REFLECT] Fallback activated: ${err.message}`, 'error');
    }
  }, [nodes, addTerminalLog]);

  const handleExecuteCommand = useCallback((cmd: string) => {
    addTerminalLog(cmd, 'input');
    const args = cmd.split(' ');
    const baseCmd = args[0].toLowerCase();
    
    switch (baseCmd) {
      case 'help':
        addTerminalLog("Available commands:", 'system');
        addTerminalLog("  help                         - List available instructions", 'system');
        addTerminalLog("  state                        - Print global telemetry and state matrices", 'system');
        addTerminalLog("  remediate                    - Perform standard system remediation (pull entropy to 0.05)", 'system');
        addTerminalLog("  eval *self                   - Verify identity compliance and self-morphism validation", 'success');
        addTerminalLog("  clear                        - Clear terminal history buffer", 'system');
        addTerminalLog("  sys_arch load covalent <num> - Inject <num> random nodes to test harness", 'system');
        addTerminalLog("  inject-grief <id>            - Inject maximum thermal/entropy drift into target node", 'error');
        break;
      case 'clear':
        setTerminalLines([]);
        break;
      case 'state':
        addTerminalLog("=== COVALENT ECOSYSTEM STATE MATRIX ===", 'header');
        addTerminalLog(`System Integrity: ${systemTelemetry.systemIntegrity.toFixed(1)}%`, 'success');
        addTerminalLog(`System Entropy: ${(systemTelemetry.systemEntropy * 100).toFixed(1)}%`, 'system');
        addTerminalLog(`Active Synaptic Connections: ${systemTelemetry.activeSynapses}`, 'system');
        addTerminalLog(`Thalamic Decision Arbitration: ${systemTelemetry.thalamusRoute.toUpperCase()}`, 'system');
        break;
      case 'remediate':
        handleExecuteRemediation();
        break;
      case 'eval':
        if (args[1] === '*self') {
          addTerminalLog("EVAL COMPLIANT: (*self === *self) evaluated to TRUE.", "success");
          addTerminalLog("Identity verification key K validated: 0x6DF0...C3D4E5F6A7B8C verified perfectly.", "success");
        } else {
          addTerminalLog("EVAL FAILED: Invalid operand. Syntax: eval *self", "error");
        }
        break;
      case 'sys_arch':
        if (args[1] === 'load' && args[2] === 'covalent') {
          const num = parseInt(args[3]) || 5;
          for (let i = 0; i < num; i++) {
            handleAddNode(`SimNode_${Math.floor(Math.random() * 1000)}`, Math.floor(Math.random() * 4) + 1);
          }
        } else {
          addTerminalLog("Usage: sys_arch load covalent <num>", "error");
        }
        break;
      case 'inject-grief':
        const targetId = args[1];
        if (targetId) {
          setNodes(prev => prev.map(n => {
            if (n.id === targetId || n.name.toLowerCase().includes(targetId.toLowerCase())) {
              addTerminalLog(`[CORTEX] Injected maximum grief entropy into ${n.name}! Status degraded to CRISIS.`, 'error');
              return {
                ...n,
                entropy: 0.95,
                reflexCertainty: 0.05,
                status: 'crisis'
              };
            }
            return n;
          }));
        } else {
          addTerminalLog("Usage: inject-grief <node_id>", "error");
        }
        break;
      default:
        addTerminalLog(`Command not recognized: '${cmd}'. Type 'help' for valid instruction matrices.`, 'error');
    }
  }, [systemTelemetry, handleExecuteRemediation, handleAddNode, addTerminalLog]);

  // Ambient packet movement simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setPackets(prev => {
        const updated = prev
          .map(p => ({ ...p, progress: p.progress + p.speed }))
          .filter(p => p.progress < 1.0);
        return updated;
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // 1-second auto node-generator telemetry injector
  useEffect(() => {
    if (!isAutoGenerating) return;
    const interval = setInterval(() => {
      setNodes(prev => {
        if (prev.length === 0) return prev;
        const idx = Math.floor(Math.random() * prev.length);
        const target = prev[idx];
        const nextEntropy = Math.min(0.99, Math.max(0.01, target.entropy + (Math.random() - 0.5) * 0.15));
        const nextCertainty = 1.0 - nextEntropy;
        const updatedNode = {
          ...target,
          entropy: nextEntropy,
          reflexCertainty: nextCertainty,
          status: (nextEntropy > 0.4 ? 'crisis' : 'stabilized') as any
        };
        return prev.map((n, i) => i === idx ? updatedNode : n);
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [isAutoGenerating]);

  // Calculate live global average of system coherence (theta reflex) and integrity
  useEffect(() => {
    if (nodes.length === 0) return;
    const avgCoherence = nodes.reduce((acc, n) => acc + n.reflexCertainty, 0) / nodes.length;
    const avgEntropy = nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length;
    const computedIntegrity = Math.round((avgCoherence * 0.7 + (1.0 - avgEntropy) * 0.3) * 1000) / 10;
    
    setSystemIntegrity(computedIntegrity);
    setSystemTelemetry(prev => ({
      ...prev,
      systemEntropy: avgEntropy,
      systemIntegrity: computedIntegrity,
      activeSynapses: synapses.length,
    }));
  }, [nodes, synapses.length]);

  // Calibration tool to manually reset network node coherence
  const handleWipeState = () => {
    localStorage.removeItem('covalent_selected_color_id');
    localStorage.removeItem('covalent_active_puzzle_id');
    localStorage.removeItem('covalent_colored_segments');
    localStorage.removeItem('covalent_congruence_points');
    setNodes(generateCovalentGameNodes());
    addTerminalLog("♻️ Reset complete. Local storage and node structures initialized to defaults.", "system");
    window.location.reload();
  };

  const selectedNode = useMemo(() => {
    return nodes.find(n => n.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId]);

  return (
    <CovalentLanguageContext.Provider value={{ covMode, setCovMode }}>
      <div className="h-dvh w-full bg-[#181A1D] text-[#E0E0E0] font-sans flex flex-col overflow-hidden antialiased selection:bg-[#00F0FF]/30">
        
        {/* GLOBAL NAVIGATION HEADER */}
        <header className="h-12 sm:h-16 border-b border-[#3C424A] bg-[#1D2024] flex items-center justify-between px-2 sm:px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.3)] z-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#141618] border border-[#00F0FF]/30 flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,240,255,0.08)]">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#00F0FF] animate-pulse" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-black tracking-widest text-[#E0E0E0] uppercase flex items-center gap-1.5">
                .covalent <span className={`text-[10px] px-1.5 py-0.5 rounded border ${isGameMode ? 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/20' : 'text-amber-500 bg-amber-500/10 border-amber-500/20'}`}>
                  {isGameMode ? "GAME ACTIVE" : "ADMIN PORTAL"}
                </span>
              </h1>
              <p className="text-[7px] sm:text-[9px] text-[#9CA3AF] uppercase font-mono tracking-tight hidden xs:block">
                {isGameMode ? "4D Projection Manifold & Cohomeostasis Suite" : "Architect System Controls & Top-Level Dashboard"}
              </p>
            </div>
          </div>

          {/* Dynamic Console Mode Switch */}
          <div className="flex items-center space-x-3">
            {!isGameMode && (
              <button
                onClick={() => setCovMode(!covMode)}
                className={`p-2 rounded-lg border transition-all ${
                  covMode
                    ? 'bg-[#00F0FF]/20 border-[#00F0FF]/40 text-[#00F0FF]'
                    : 'bg-[#141618] border-[#3C424A] text-[#9CA3AF] hover:text-white'
                }`}
                title="Toggle Language"
              >
                <Languages className="w-4 h-4" />
              </button>
            )}
            <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest hidden xs:inline">CONSOLE MODE:</span>
            <div className="bg-[#141618] border border-[#3C424A] p-0.5 rounded-lg flex items-center shadow-inner">
              <button
                onClick={() => setIsGameMode(true)}
                className={`px-3 py-1 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  isGameMode 
                    ? 'bg-[#00F0FF] text-[#141618] shadow-[0_0_10px_rgba(0,240,255,0.3)] font-extrabold' 
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                🕹️ GAME
              </button>
              <button
                onClick={() => setIsGameMode(false)}
                className={`px-3 py-1 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  !isGameMode 
                    ? 'bg-amber-500 text-[#141618] shadow-[0_0_10px_rgba(245,158,11,0.3)] font-extrabold' 
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                ⚙️ ADMIN
              </button>
            </div>
          </div>

        {/* Global Stats */}
        <div className="hidden lg:flex items-center space-x-6 font-mono text-[10px] bg-[#141618] px-4 py-2 rounded-lg border border-[#3C424A]">
          <div className="flex flex-col">
            <span className="text-[#9CA3AF] text-[8px] uppercase">Identity</span>
            <span className="text-pink-400 font-bold">MELISSA_*self_0xŚW</span>
          </div>
          <div className="h-6 w-[1px] bg-[#3C424A]"></div>
          <div className="flex flex-col">
            <span className="text-[#9CA3AF] text-[8px] uppercase">Node Integrity</span>
            <span className="text-[#00FF41] font-bold">{systemIntegrity.toFixed(1)}%</span>
          </div>
          <div className="h-6 w-[1px] bg-[#3C424A]"></div>
          <div className="flex flex-col">
            <span className="text-[#9CA3AF] text-[8px] uppercase">Console State</span>
            <span className="text-[#00F0FF] font-extrabold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-ping"></span>
              {isGameMode ? "GAME" : "ADMIN"}
            </span>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      {isGameMode ? (
        /* GAME WORKSPACE (1==1 exactly as original) */
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <CovalentColor
            nodes={nodes}
            synapses={synapses}
            onUpdateNode={handleUpdateNode}
            onAddLog={addTerminalLog}
            systemIntegrity={systemIntegrity}
            isPlaying={isPlaying}
            terminalLines={terminalLines}
            onWipeState={handleWipeState}
            selectedNodeId={selectedNodeId}
            onSelectNode={handleSelectNode}
          />
        </div>
      ) : (
        /* COVALENT ARCHITECT ADMIN PORTAL */
        <div className="flex-1 flex overflow-hidden bg-[#0C0D0E] relative">
          
          {/* Admin Left Sidebar */}
          <aside className="w-64 border-r border-[#2A2D30] bg-[#101214] flex flex-col shrink-0">
            <div className="p-4 border-b border-[#2A2D30]">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-amber-500 animate-pulse" />
                <span className="text-[11px] font-mono font-bold tracking-widest text-[#E0E0E0]">COVALENT ARCHITECT</span>
              </div>
              <p className="text-[8px] text-[#666] font-mono uppercase mt-1">v1.12.5 • Dual-Resonance</p>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
              <button
                onClick={() => setAdminTab('dashboard')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'dashboard' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>🎛️ Subsystems Grid</span>
              </button>

              <button
                onClick={() => setAdminTab('lattice')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'lattice' ? 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>🧊 Lattice Display</span>
              </button>

              <button
                onClick={() => setAdminTab('projection')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'projection' ? 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>📐 Lattice Projection</span>
              </button>

              <button
                onClick={() => setAdminTab('carbon')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'carbon' ? 'bg-[#E07A5F]/10 text-[#E07A5F] border border-[#E07A5F]/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>🧬 Carbon HUI Engine</span>
              </button>

              <button
                onClick={() => setAdminTab('wasm')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'wasm' ? 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>💻 WASM Test Harness</span>
              </button>

              <button
                onClick={() => setAdminTab('terminal')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'terminal' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>🐚 Command Shell CLI</span>
              </button>

              <button
                onClick={() => setAdminTab('benchmark')}
                className={`w-full text-left px-3 py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer ${
                  adminTab === 'benchmark' ? 'bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/30 font-black' : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>📄 Benchmark Workloads</span>
              </button>
            </nav>

            {/* Quick launch back to game */}
            <div className="p-3 border-t border-[#2A2D30] bg-[#0A0B0D]">
              <button
                onClick={() => setIsGameMode(true)}
                className="w-full py-2 bg-gradient-to-r from-[#00F0FF] to-[#00D0DF] hover:brightness-110 text-[#000] font-mono font-bold text-[10px] rounded uppercase flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <span>🕹️ Launch Game View</span>
              </button>
            </div>
          </aside>

          {/* Admin Central Component Stage */}
          <main className="flex-1 flex flex-col overflow-hidden bg-[#0A0B0C]">
            <div className="flex-1 overflow-y-auto">
              {adminTab === 'lattice' && (
                <div className="flex-1 flex flex-col p-4 overflow-hidden">
                  <div className="h-full border border-[#2A2D30] rounded bg-[#101214] overflow-hidden">
                    <CovalentColor
                      nodes={nodes}
                      synapses={synapses}
                      onUpdateNode={handleUpdateNode}
                      onAddLog={addTerminalLog}
                      systemIntegrity={systemIntegrity}
                      isPlaying={isPlaying}
                      terminalLines={terminalLines}
                      onWipeState={handleWipeState}
                      selectedNodeId={selectedNodeId}
                      onSelectNode={handleSelectNode}
                    />
                  </div>
                </div>
              )}
              {adminTab === 'dashboard' && (
                <div className="p-4 space-y-4">
                  {/* Banner bar */}
                  <div className="bg-[#141618] border border-[#2A2D30] p-4 rounded flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-mono font-bold text-amber-500 uppercase tracking-widest">COVALENT OPERATIONAL DECK</h2>
                      <p className="text-[10px] text-[#888] font-mono mt-0.5">Dual cognitive integration substrates & local micro-controllers active.</p>
                    </div>
                    <button
                      onClick={handleWipeState}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded font-mono text-[9px] font-bold uppercase transition-all cursor-pointer"
                    >
                      ♻️ Factory Calibration
                    </button>
                  </div>

                  {/* Dynamic Simulation Payload Panel */}
                  <div className="border border-[#2A2D30] rounded overflow-hidden">
                    <SimulationPayloadPanel
                      nodes={nodes}
                      selectedNodeId={selectedNodeId}
                      onSelectNode={handleSelectNode}
                      systemIntegrity={systemIntegrity}
                    />
                  </div>

                  {/* Dense Bento Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Panel 1: Identity Viewer */}
                    <div className="border border-[#2A2D30] rounded bg-[#141618] h-[360px] overflow-hidden flex flex-col">
                      <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                        <span className="text-[9px] font-mono font-bold text-amber-500 uppercase">I. Identity Registry & Thalamus</span>
                        <Shield className="w-3 h-3 text-amber-500" />
                      </div>
                      <div className="flex-grow overflow-y-auto">
                        <IdentityViewer
                          telemetry={systemTelemetry}
                          reflexThreshold={reflexThreshold}
                          onUpdateReflexThreshold={setReflexThreshold}
                          onTriggerMetacognitiveLoop={() => addTerminalLog("[IDENTITY] Metacognitive verification initiated...", "system")}
                          onToggleAndThisActive={(val) => setSystemTelemetry(prev => ({ ...prev, andThisActive: val }))}
                        />
                      </div>
                    </div>

                    {/* Panel 2: sNaN Validator */}
                    <div className="border border-[#2A2D30] rounded bg-[#141618] h-[360px] overflow-hidden flex flex-col">
                      <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                        <span className="text-[9px] font-mono font-bold text-purple-400 uppercase">II. sNaN Core Hardware Warning</span>
                        <Cpu className="w-3 h-3 text-purple-400" />
                      </div>
                      <div className="flex-grow overflow-y-auto">
                        <SNaNValidator
                          onAddLog={addTerminalLog}
                          onAlignPulse={handleExecuteRemediation}
                          selectedNode={selectedNode}
                        />
                      </div>
                    </div>

                    {/* Panel 3: Secretum Sacred Vault DB */}
                    <div className="border border-[#2A2D30] rounded bg-[#141618] h-[360px] overflow-hidden flex flex-col">
                      <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                        <span className="text-[9px] font-mono font-bold text-pink-400 uppercase">III. Secretum Prime Factor Registry</span>
                        <Database className="w-3 h-3 text-pink-400" />
                      </div>
                      <div className="flex-grow overflow-y-auto">
                        <SecretumDb
                          onAddLog={addTerminalLog}
                          selectedNode={selectedNode}
                        />
                      </div>
                    </div>

                    {/* Panel 4: User Seed Transaction Ledger */}
                    <div className="border border-[#2A2D30] rounded bg-[#141618] h-[360px] overflow-hidden flex flex-col md:col-span-2 lg:col-span-1">
                      <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                        <span className="text-[9px] font-mono font-bold text-[#00F0FF] uppercase">IV. User Seed & Contract Ledger</span>
                        <Activity className="w-3 h-3 text-[#00F0FF]" />
                      </div>
                      <div className="flex-grow overflow-y-auto">
                        <UserSeedLedger
                          nodes={nodes}
                          synapses={synapses}
                          selectedNodeId={selectedNodeId}
                          onSelectNode={handleSelectNode}
                          onUpdateNode={handleUpdateNode}
                          onDispatchPacket={handleDispatchPacket}
                          onApplyGriefSubsidy={handleApplyGriefSubsidy}
                          onAddLog={addTerminalLog}
                        />
                      </div>
                    </div>

                    {/* Panel 5: Siphon Cantilever Stabilizer */}
                    <div className="border border-[#2A2D30] rounded bg-[#141618] h-[360px] overflow-hidden flex flex-col md:col-span-2 lg:col-span-1">
                      <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                        <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase">V. Siphon Cantilever Support</span>
                        <Gauge className="w-3 h-3 text-emerald-400" />
                      </div>
                      <div className="flex-grow overflow-y-auto">
                        <SiphonCantilever
                          onAddLog={addTerminalLog}
                          systemEntropy={systemTelemetry.systemEntropy}
                          onUpdateEntropy={(val) => {}}
                          selectedNode={selectedNode}
                        />
                      </div>
                    </div>

                    {/* Panel 6: De Trigono Rotor phase angles */}
                    <div className="border border-[#2A2D30] rounded bg-[#141618] h-[360px] overflow-hidden flex flex-col lg:col-span-1">
                      <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                        <span className="text-[9px] font-mono font-bold text-amber-400 uppercase">VI. De Trigono Integer Rotor</span>
                        <RefreshCw className="w-3 h-3 text-amber-400" />
                      </div>
                      <div className="flex-grow overflow-y-auto">
                        <DeTrigono
                          onAddLog={addTerminalLog}
                          selectedNode={selectedNode}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Panel 7: Fontana Kinetic Flow Engine */}
                  <div className="border border-[#2A2D30] rounded bg-[#141618] overflow-hidden flex flex-col">
                    <div className="px-3 py-2 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">VII. Fontana Dynamic Mesh flow Engine</span>
                      <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    </div>
                    <div className="h-[480px]">
                      <FontanaEngine
                        nodes={nodes}
                        synapses={synapses}
                        packets={packets}
                        selectedNodeId={selectedNodeId}
                        onSelectNode={handleSelectNode}
                        nodeReflections={nodeReflections}
                        onDispatchPacket={handleDispatchPacket}
                        onApplyGriefSubsidy={handleApplyGriefSubsidy}
                        onAddNode={handleAddNode}
                        onUpdateNode={handleUpdateNode}
                        onTriggerPeerReflection={handleTriggerPeerReflection}
                      />
                    </div>
                  </div>

                  {/* Panel 8: Covalent Language Tutor */}
                  <div className="border border-[#2A2D30] rounded bg-[#141618] overflow-hidden flex flex-col">
                    <div className="px-3 py-2 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                      <span className="text-[10px] font-mono font-bold text-[#00F0FF] uppercase">VIII. Covalent Language Tutor</span>
                      <BookOpen className="w-3.5 h-3.5 text-[#00F0FF]" />
                    </div>
                    <div className="p-4">
                      <CovalentTutor nodes={nodes} synapses={synapses} onAddLog={addTerminalLog} />
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'projection' && (
                <div className="h-[calc(100vh-4rem)]">
                  <ProjectionManifoldView
                    nodes={nodes}
                    synapses={synapses}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={handleSelectNode}
                    onUpdateNode={handleUpdateNode}
                    onApplyGriefSubsidy={(nodeId) => handleApplyGriefSubsidy(nodeId)}
                    onDispatchPacket={(synapseId, size) => {}}
                    onAddLog={addTerminalLog}
                    systemIntegrity={systemIntegrity}
                  />
                </div>
              )}

              {adminTab === 'carbon' && (
                <div className="h-[calc(100vh-4rem)]">
                  <CarbonContinuumView
                    nodes={nodes}
                    synapses={synapses}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={handleSelectNode}
                    onUpdateNode={handleUpdateNode}
                    onApplyGriefSubsidy={handleApplyGriefSubsidy}
                    onDispatchPacket={handleDispatchPacket}
                    onAddLog={addTerminalLog}
                    systemIntegrity={systemIntegrity}
                    onAddNode={handleAddNode}
                    setNodes={setNodes}
                    isQueryingGemini={isQueryingGemini}
                    onQueryGeminiSequential={handleQueryGeminiSequential}
                  />
                </div>
              )}

              {adminTab === 'wasm' && (
                <div className="h-[calc(100vh-4rem)]">
                  <BContinuumDashboard
                    onSelectNode={handleSelectNode}
                    selectedNodeId={selectedNodeId}
                    onAddLog={addTerminalLog}
                  />
                </div>
              )}

              {adminTab === 'terminal' && (
                <div className="h-[calc(100vh-4rem)]">
                  <CliTerminal
                    lines={terminalLines}
                    onExecuteCommand={handleExecuteCommand}
                    nodes={nodes}
                  />
                </div>
              )}

              {adminTab === 'benchmark' && (
                <div className="h-[calc(100vh-4rem)] overflow-hidden">
                  <BenchmarkWorkloadView />
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      {/* FOOTER BAR */}
      <footer className="h-6 sm:h-8 border-t border-[#3C424A] bg-[#141618] flex items-center justify-between px-2 sm:px-6 text-[8px] sm:text-[9.5px] text-[#666] font-mono shrink-0">
        <div>
          <span>Operator Verification: </span>
          <span className="text-[#9CA3AF]">COVALENT_SYNCED_11.1</span>
        </div>
        <div className="text-[#A0958F] font-bold uppercase tracking-[0.15em] hidden md:block">
          Each facet aligned is a silicon path balanced with Carbon.
        </div>
        <div className="flex items-center space-x-1.5 text-[#00FF41]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF41] animate-pulse"></span>
          <span>SYSTEM READY</span>
        </div>
      </footer>
    </div>
  </CovalentLanguageContext.Provider>
  );
}
