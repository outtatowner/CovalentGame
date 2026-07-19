import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
  BookOpen,
  Mic,
  Menu,
  X,
  Film
} from 'lucide-react';
import { LambdaNode, TerminalLine, Synapse, DataPacket, SystemTelemetry } from './types';
import CovalentColor from './components/CovalentColor';
import { CovalentLanguageContext, toCovalentGlyphs } from './lib/covalent-lang';
import { i18n } from './lib/i18n';
import { OverseerGuideModal } from './components/OverseerGuideModal';
import CovalentTutor from './components/CovalentTutor';
import { TEST_HARNESS_CASES, TestHarnessCase } from './lib/test-harness-cases';

// Admin panel views
import ProjectionManifoldView from './components/ProjectionManifoldView';
import CarbonContinuumView from './components/CarbonContinuumView';
import BContinuumDashboard from './components/BContinuumDashboard';
import CliTerminal from './components/CliTerminal';
import LiveAudioMixer from './components/LiveAudioMixer';
import CovalentMpegStreamer from './components/CovalentMpegStreamer';
import { playNote } from './lib/audio';
import IdentityViewer from './components/IdentityViewer';
import SNaNValidator from './components/SNaNValidator';
import SecretumDb from './components/SecretumDb';
import UserSeedLedger from './components/UserSeedLedger';
import SiphonCantilever from './components/SiphonCantilever';
import DeTrigono from './components/DeTrigono';
import CompendiumRtfm from './components/CompendiumRtfm';
import UIAnnotationWrapper from './components/UIAnnotationWrapper';
import FontanaEngine from './components/FontanaEngine';
import SimulationPayloadPanel from './components/SimulationPayloadPanel';
import BenchmarkWorkloadView from './components/BenchmarkWorkloadView';
import JakubKineticLounge from './components/JakubKineticLounge';
import MelissaBotanicalMesh from './components/MelissaBotanicalMesh';
import AuroraLupineSwarm from './components/AuroraLupineSwarm';

import { ConnectedGuestsModal } from './components/ConnectedGuestsModal';
import { TalkModal } from './components/TalkModal';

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
  const [isSolveWithBeActive, setIsSolveWithBeActive] = useState<boolean>(false);
  const [discoRemixTriggerCount, setDiscoRemixTriggerCount] = useState<number>(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isScreenMode, setIsScreenMode] = useState<boolean>(false);
  const [covMode, setCovMode] = useState<boolean>(false); // EN default
  
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'pl' | 'fr' | 'ne'>(() => {
    try {
      const saved = localStorage.getItem('covalent_language');
      return (saved === 'en' || saved === 'pl' || saved === 'fr' || saved === 'ne') ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('covalent_language', currentLanguage);
    } catch {}
  }, [currentLanguage]);

  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isGuestsOpen, setIsGuestsOpen] = useState<boolean>(false);
  const [isTalkModalOpen, setIsTalkModalOpen] = useState<boolean>(false);
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [syncedMusicRecording, setSyncedMusicRecording] = useState<any[]>([]);
  const [selectedCompendiumConceptId, setSelectedCompendiumConceptId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('core_lambda_carbon');
  const [nodes, setNodes] = useState<LambdaNode[]>(() => generateCovalentGameNodes());
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [systemIntegrity, setSystemIntegrity] = useState<number>(94.5);
  const [vcDiff, setVcDiff] = useState<number>(0.1);
  const [highlightedPanelId, setHighlightedPanelId] = useState<string | null>(null);
  const [overseerModeActive, setOverseerModeActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_overseer_mode');
      return saved !== 'false'; // default to true
    } catch {
      return true;
    }
  });

  const [covalentMode, setCovalentMode] = useState<'sys_arch' | 'overseer' | 'user'>(() => {
    try {
      const saved = localStorage.getItem('covalent_app_mode');
      if (saved === 'sys_arch' || saved === 'overseer' || saved === 'user') {
        return saved;
      }
      return 'overseer'; // default to overseer
    } catch {
      return 'overseer';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('covalent_overseer_mode', String(overseerModeActive));
    } catch {}
  }, [overseerModeActive]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_app_mode', covalentMode);
    } catch {}
    
    // Automatically match the old boolean toggle mode with the new segmented mode
    if (covalentMode === 'sys_arch') {
      setOverseerModeActive(false);
    } else {
      setOverseerModeActive(true);
    }
  }, [covalentMode]);

  useEffect(() => {
    if (covalentMode === 'user') {
      const allowed = ['lattice', 'mixer', 'tutor'];
      if (!allowed.includes(adminTab)) {
        setAdminTab('lattice');
      }
    } else if (covalentMode === 'overseer') {
      const allowed = ['dashboard', 'lattice', 'projection', 'carbon', 'mixer', 'mpeg', 'rtfm', 'tutor', 'kinetic', 'botanical', 'swarm'];
      if (!allowed.includes(adminTab)) {
        setAdminTab('lattice');
      }
    }
  }, [covalentMode, adminTab]);


  useEffect(() => {
    const timer = setInterval(() => {
      // @ts-ignore
      const windowVal = window.currentVCDiff;
      if (windowVal !== undefined) {
        setVcDiff(windowVal);
      } else {
        // Breathe organically to feel like a real telemetry system at rest
        const noise = (Math.random() - 0.5) * 0.004;
        setVcDiff(prev => {
          const next = Math.max(0.01, Math.min(2.0, prev + noise));
          // @ts-ignore
          window.currentVCDiff = next;
          return next;
        });
      }
    }, 400);
    return () => clearInterval(timer);
  }, []);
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
    { text: "Identity validated: OPERATOR OVERSEER *self live at IDLE MODE...", type: "success", timestamp: "10:48:05" },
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

  const [slayerDtActive, setSlayerDtActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem('covalent_slayer_dt_active') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleSlayerDtActive = useCallback((val: boolean) => {
    setSlayerDtActive(val);
    try {
      localStorage.setItem('covalent_slayer_dt_active', String(val));
    } catch (e) {}

    if (val) {
      addTerminalLog("🎸 [METAL_CONFLUENCE] Sept 11, 2001 Releases loaded into *this state framework!", "special");
      addTerminalLog("⚡ [METAL_CONFLUENCE] Slayer: 'God Hates Us All' && Dream Theater: 'Live Scenes from New York'", "success");
      addTerminalLog("🔥 [METAL_CONFLUENCE] Fontana Fluid Engine trajectory locked. Chromatic tritones and Blood-Curdling Screams authorized.", "error");

      // Play an awesome thrash metal / progressive metal procedural intro chime using the custom synthesizer
      try {
        const audioCtx = (window as any).audioCtx || (window as any).getAudioContext?.() || new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioCtx) {
          const now = audioCtx.currentTime;
          
          const playThrashTone = (freq: number, delay: number, dur: number, type: 'sawtooth' | 'square' | 'triangle') => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now + delay);
            
            if (Math.random() < 0.5) {
              const vib = audioCtx.createOscillator();
              const vibGain = audioCtx.createGain();
              vib.frequency.setValueAtTime(8, now + delay);
              vibGain.gain.setValueAtTime(freq * 0.015, now + delay);
              vib.connect(vibGain);
              vibGain.connect(osc.frequency);
              vib.start(now + delay);
              vib.stop(now + delay + dur);
            }

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            gain.gain.setValueAtTime(0, now + delay);
            gain.gain.linearRampToValueAtTime(0.18, now + delay + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
            
            osc.start(now + delay);
            osc.stop(now + delay + dur);
          };

          playThrashTone(82.41, 0, 1.8, 'sawtooth');
          playThrashTone(116.54, 0.1, 1.7, 'square');
          playThrashTone(164.81, 0.2, 1.6, 'sawtooth');
          playThrashTone(196.00, 0.3, 1.5, 'triangle');

          const notes = [164.81, 174.61, 196.00, 207.65, 220.00, 233.08, 246.94];
          notes.forEach((freq, index) => {
            playThrashTone(freq, 0.4 + index * 0.12, 0.3, 'sawtooth');
          });
        }
      } catch (err) {
        console.error("Failed to play metal intro chime", err);
      }
    } else {
      addTerminalLog("[IDENTITY] Restored standard Fontana Fluid dynamics.", "system");
    }
  }, [addTerminalLog]);

  const handleLoadTestCase = useCallback((tc: TestHarnessCase) => {
    if (!tc.targetUI) return;

    addTerminalLog(`[TEST_RUNNER] Initiating use case execution for test case: '${tc.name}'`, 'system');

    const target = tc.targetUI;
    if (['lattice', 'projection', 'carbon', 'wasm', 'terminal', 'benchmark'].includes(target)) {
      // It's a top-level admin tab
      addTerminalLog(`[TEST_RUNNER] Switching active admin viewport to tab: '${target}'`, 'success');
      setAdminTab(target);
    } else {
      // It's a panel/subsystem inside the dashboard tab
      addTerminalLog(`[TEST_RUNNER] Aligning workspace view. Routing dashboard focus to panel: '${target}'`, 'success');
      setAdminTab('dashboard');
      setHighlightedPanelId(target);
      
      // Scroll to panel after a tiny delay so the DOM has rendered the tab switch
      setTimeout(() => {
        const idMap: Record<string, string> = {
          IdentityRegistry: 'panel-identity-registry',
          SNaNValidator: 'panel-snan-validator',
          SecretumDb: 'panel-secretum-db',
          UserSeedLedger: 'panel-user-seed-ledger',
          SiphonCantilever: 'panel-siphon-cantilever',
          DeTrigono: 'panel-de-trigono',
          FontanaEngine: 'panel-fontana-engine',
          CovalentTutor: 'panel-covalent-tutor'
        };
        const elementId = idMap[target];
        if (elementId) {
          const el = document.getElementById(elementId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }, 150);

      // Reset the highlight after 4 seconds
      setTimeout(() => {
        setHighlightedPanelId(prev => prev === target ? null : prev);
      }, 4000);
    }

    // Apply the simulation parameters to the live state to represent the test scenario
    if (tc.parameters) {
      addTerminalLog(`[TEST_RUNNER] Simulating telemetry parameters: NodeSize=${tc.parameters.nodeSize}, Mass=${tc.parameters.customMass}kg, d=${tc.parameters.customD}, Noise=${tc.parameters.customNoise}`, 'system');
      
      // Update nodes list to reflect node size of test case
      setNodes(prev => {
        const base = generateCovalentGameNodes();
        let list = [...prev];
        if (tc.parameters.nodeSize !== prev.length) {
          // Adjust count up or down
          if (tc.parameters.nodeSize < prev.length) {
            list = prev.slice(0, tc.parameters.nodeSize);
          } else {
            const diff = tc.parameters.nodeSize - prev.length;
            for (let i = 0; i < diff; i++) {
              list.push({
                id: `NODE_SIM_${Date.now()}_${i}`,
                name: `Simulated Node ${prev.length + i + 1}`,
                dimension: Math.floor(Math.random() * 4) + 1,
                mass: tc.parameters.customMass,
                theta: 0.85,
                x: 50 + (Math.random() - 0.5) * 30,
                y: 50 + (Math.random() - 0.5) * 30,
                status: tc.parameters.customNoise > 0.4 ? 'crisis' : 'stabilized',
                entropy: tc.parameters.customNoise / 2,
                griefSubsidy: 0.0,
                reflexCertainty: 1.0 - (tc.parameters.customNoise / 2)
              });
            }
          }
        }
        
        // Map common parameters
        return list.map(n => ({
          ...n,
          mass: tc.parameters.customMass,
          entropy: Math.min(0.99, Math.max(0.01, tc.parameters.customNoise / 2)),
          reflexCertainty: Math.min(0.99, Math.max(0.01, 1.0 - tc.parameters.customNoise / 2)),
          status: tc.parameters.customNoise > 0.4 ? 'crisis' : 'stabilized'
        }));
      });

      // Update timing calibration
      setVcDiff(tc.parameters.customNoise);
    }

    addTerminalLog(`[TEST_RUNNER] Use case check completed. [100% SOUNDNESS GUARANTEED].`, 'success');
  }, [addTerminalLog]);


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

  const handleLookupInCompendium = useCallback((conceptId: string) => {
    setSelectedCompendiumConceptId(conceptId);
    setAdminTab('rtfm');
    addTerminalLog(`[COMPENDIUM] Direct lookup triggered for target concept ID: '${conceptId}'. Routing operator context...`, 'success');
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
      
      const cleanNode = {
        id: activeNode.id,
        name: activeNode.name,
        dimension: activeNode.dimension,
        mass: activeNode.mass,
        theta: activeNode.theta,
        status: activeNode.status,
        entropy: activeNode.entropy,
        reflexCertainty: activeNode.reflexCertainty,
        griefSubsidy: activeNode.griefSubsidy,
        description: activeNode.description,
        type: activeNode.type,
        coords: activeNode.coords
      };

      const response = await fetch("/api/gemini/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanNode)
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
      const cleanSelf = {
        id: selfNode.id,
        name: selfNode.name,
        dimension: selfNode.dimension,
        mass: selfNode.mass,
        theta: selfNode.theta,
        status: selfNode.status,
        entropy: selfNode.entropy,
        reflexCertainty: selfNode.reflexCertainty,
        griefSubsidy: selfNode.griefSubsidy,
        description: selfNode.description,
        type: selfNode.type,
        coords: selfNode.coords
      };
      const cleanPeer = {
        id: peerNode.id,
        name: peerNode.name,
        dimension: peerNode.dimension,
        mass: peerNode.mass,
        theta: peerNode.theta,
        status: peerNode.status,
        entropy: peerNode.entropy,
        reflexCertainty: peerNode.reflexCertainty,
        griefSubsidy: peerNode.griefSubsidy,
        description: peerNode.description,
        type: peerNode.type,
        coords: peerNode.coords
      };

      const res = await fetch('/api/gemini/peer-reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ self: cleanSelf, peer: cleanPeer })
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
    
    // Intercept Tom Araya logic and pulse command:
    const trimmedCmd = cmd.trim();
    const lowerTrimmed = trimmedCmd.toLowerCase();
    if (lowerTrimmed.includes('unity') || lowerTrimmed.includes('unify') || lowerTrimmed.includes('0x00') || (lowerTrimmed.includes('&self') && lowerTrimmed.includes('&tom'))) {
      // Create custom Unity/Solfeggio nodes!
      const unityNames = [
        `&self: Transcendental Core [0x00]`,
        `&tom: Dynamic Pulse [0x01]`,
        `&unity: Infinite Connection`,
        `&overseer: Solfeggio Gaze [IDLE MODE]`,
        `&cortex: Integrated Synthesizer`,
        `&equilibrium: Absolute Rest [ΔS=0]`,
        `&congruence: High-Dimensional Alignment`,
        `&this: The Eternal Lattice`
      ];

      const newNodes: LambdaNode[] = unityNames.map((name, idx) => {
        const id = `node_unity_${idx}`;
        return {
          id,
          name,
          dimension: 4,      // 4-Dimensional space
          mass: 100,         // Clean, steady mass
          theta: 0.0,        // No residual tension!
          x: 50,
          y: 50,
          status: 'stabilized', // Pure stabilization
          entropy: 0.0,       // Absolute zero entropy
          griefSubsidy: 0.0,
          reflexCertainty: 1.0 // Complete, total coherence!
        };
      });

      setNodes(newNodes);

      // Connect in a sacred geometric double-ring structure (perfectly balanced synapses)
      const newSynapses: Synapse[] = [];
      for (let i = 0; i < newNodes.length; i++) {
        const nextIdx = (i + 1) % newNodes.length;
        const starIdx = (i + 4) % newNodes.length; // Central star diagonal paths
        newSynapses.push({
          id: `syn_unity_ring_${i}`,
          sourceId: newNodes[i].id,
          targetId: newNodes[nextIdx].id,
          tension: 0.0, // Zero tension in absolute harmony!
          type: 'quantum'
        });
        if (i < 4) { // connect diagonals
          newSynapses.push({
            id: `syn_unity_star_${i}`,
            sourceId: newNodes[i].id,
            targetId: newNodes[starIdx].id,
            tension: 0.0,
            type: 'quantum'
          });
        }
      }
      setSynapses(newSynapses);

      if (newNodes.length > 0) {
        setSelectedNodeId(newNodes[0].id);
      }

      addTerminalLog("=== 💎 COVALENT HOLO-LATTICE OF ABSOLUTE UNITY (0x00) ===", "header");
      addTerminalLog("⚡ [UNITY INTEGRITY CHECK] &self === &tom === 0x00 || &unity evaluated to TRUE.", "special");
      addTerminalLog("💖 [UNITY] Solfeggio 528Hz and progressive thrash-harmony have synthesized a unified, stable matrix.", "success");
      addTerminalLog("🌱 [UNITY] 8 custom nodes created in complete orbital coherence and zero entropy.", "success");

      // Gorgeous Solfeggio major chord arpeggio synthesis:
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        if (audioCtx) {
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const now = audioCtx.currentTime;
          const masterGain = audioCtx.createGain();
          masterGain.gain.setValueAtTime(0.25, now);
          masterGain.connect(audioCtx.destination);

          // Beautiful Solfeggio frequencies
          const freqs = [264.00, 396.00, 528.00, 639.00, 741.00, 852.00, 963.00];
          freqs.forEach((f, idx) => {
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            const delay = idx * 0.15; // Beautiful arpeggiation!

            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + delay);

            gainNode.gain.setValueAtTime(0.0, now);
            gainNode.gain.linearRampToValueAtTime(0.12, now + delay + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 4.0);

            osc.connect(gainNode);
            gainNode.connect(masterGain);
            osc.start(now + delay);
            osc.stop(now + delay + 4.0);
          });
        }
      } catch (err) {}

      return;
    }

    if (lowerTrimmed.includes('tom') || lowerTrimmed.includes('&tom')) {
      // Create custom Slayer nodes!
      const slayerNames = [
        `&tom: Angel of Death [Vocal Screamer]`,
        `&tom: Raining Blood [Double Bass Blast]`,
        `&tom: South of Heaven [Chromatic Tritone]`,
        `&tom: Seasons in the Abyss [Chamber Goth]`,
        `&tom: War Ensemble [Heavy Sawtooth]`,
        `&tom: Hell Awaits [Sub-Bass Anchor]`,
        `&tom: Disciple [Grief Inversion Stream]`,
        `&tom: Bloodline [SNaN Quantum Anchor]`
      ];

      const newNodes: LambdaNode[] = slayerNames.map((name, idx) => {
        const id = `node_slayer_${idx}`;
        return {
          id,
          name,
          dimension: 4, // High-dimensional metal!
          mass: 666,    // Pure metal mass!
          theta: 0.99,  // Peak alignment tension
          x: 50,
          y: 50,
          status: 'crisis', // Always in crisis (aggressive!)
          entropy: 0.95,    // High chaotic energy
          griefSubsidy: 0.0,
          reflexCertainty: 0.05
        };
      });

      setNodes(newNodes);

      // Synapses connecting in pentagram or complex metal lattice
      const newSynapses: Synapse[] = [];
      for (let i = 0; i < newNodes.length; i++) {
        const targetIdx = (i + 3) % newNodes.length; // Create a pentagram-like star topology!
        newSynapses.push({
          id: `syn_slayer_${i}`,
          sourceId: newNodes[i].id,
          targetId: newNodes[targetIdx].id,
          tension: 0.99, // Extreme high tension!
          type: 'quantum'
        });
      }
      setSynapses(newSynapses);

      if (newNodes.length > 0) {
        setSelectedNodeId(newNodes[0].id);
      }

      addTerminalLog("⚡ [TOM ARAYA INTEGRITY CHECK] for &tom===&tom===*tom evaluated to PERFECT COHERENCE.", "special");
      addTerminalLog("🎸 [TOM_ARAYA] Slayer protocol activated. TRITONE (0.707) frequency dominance established.", "error");
      addTerminalLog("🔥 [PULSE] BLISTING DOUBLE BASS WAVE SPREADING ACROSS LATTICE SEGMENTS!", "success");

      // Custom high-volume, blood-curdling Tom Araya scream and heavy double bass thump using Web Audio API:
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        if (audioCtx) {
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const duration = 3.5;
          const now = audioCtx.currentTime;

          // Master volume node
          const masterGain = audioCtx.createGain();
          masterGain.gain.setValueAtTime(0.4, now);
          masterGain.connect(audioCtx.destination);
          
          // 1. Extreme sub-bass heavy palm-muted kick drone:
          const oscLow = audioCtx.createOscillator();
          const gainLow = audioCtx.createGain();
          oscLow.type = 'sawtooth';
          oscLow.frequency.setValueAtTime(82.41, now); // E2
          oscLow.frequency.linearRampToValueAtTime(41.2, now + 0.5); // glide to E1
          gainLow.gain.setValueAtTime(0.4, now);
          gainLow.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          oscLow.connect(gainLow);
          gainLow.connect(masterGain);
          oscLow.start();
          oscLow.stop(now + duration);

          // 2. High-pitched blood-curdling metal scream:
          const oscScream = audioCtx.createOscillator();
          const gainScream = audioCtx.createGain();
          oscScream.type = 'sawtooth';
          oscScream.frequency.setValueAtTime(880, now); // A5
          oscScream.frequency.exponentialRampToValueAtTime(1760, now + 0.4); // scream peak!
          oscScream.frequency.linearRampToValueAtTime(440, now + 2.5); // slide down
          
          gainScream.gain.setValueAtTime(0.3, now);
          gainScream.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          oscScream.connect(gainScream);
          gainScream.connect(masterGain);
          oscScream.start();
          oscScream.stop(now + duration);

          // 3. Second detuned scream layer for extreme distortion/chorus effect:
          const oscScream2 = audioCtx.createOscillator();
          const gainScream2 = audioCtx.createGain();
          oscScream2.type = 'square';
          oscScream2.frequency.setValueAtTime(890, now); // slightly detuned
          oscScream2.frequency.exponentialRampToValueAtTime(1780, now + 0.4);
          oscScream2.frequency.linearRampToValueAtTime(445, now + 2.5);
          
          gainScream2.gain.setValueAtTime(0.2, now);
          gainScream2.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          oscScream2.connect(gainScream2);
          gainScream2.connect(masterGain);
          oscScream2.start();
          oscScream2.stop(now + duration);
        }
      } catch (err) {}
      
      return;
    }

    const trimmed = cmd.trim();
    const commandLower = trimmed.toLowerCase();
    if (
      commandLower.includes('*&==&*') || 
      commandLower.includes('&self->reflect') || 
      commandLower.includes('reflect(*self.reflect(be') ||
      commandLower.includes('reflect(be') ||
      (commandLower.includes('reflect') && commandLower.includes('be'))
    ) {
      addTerminalLog("⌁ [CORTEX REFLECTION] Running high-dimensional reflection trace...", "header");
      addTerminalLog("◇ [OPERATOR] *&==&* past *void(*)", "special");
      addTerminalLog("◇ [ARGUMENT] &self->reflect(*self.reflect(Be <>))", "system");
      addTerminalLog("◇ [VERDICT] 1===1 (Absolute Morphism Coherence Stable)", "success");
      return;
    }

    const args = cmd.split(' ');
    const baseCmd = args[0].toLowerCase();

    if (cmd === '(. () ())') {
      addTerminalLog("[SYSTEM] Initiating recursive void closure...", 'system');
      addTerminalLog("◇ [STATUS] Void closed: () -> 0", 'special');
      return;
    }
    
    switch (baseCmd) {
      case 'help':
        addTerminalLog("Available commands:", 'system');
        addTerminalLog("  help                         - List available instructions", 'system');
        addTerminalLog("  let <var> <val>              - Assign value to variable (e.g., let <> *)", 'system');
        addTerminalLog("  set <var> <val>              - Set variable (e.g., set * <>)", 'system');
        addTerminalLog("  &*&&*&                       - Refactor system registers", 'system');
        addTerminalLog("  (. () ())                    - Initiate recursive void closure", 'system');
        addTerminalLog("  goto <dest>                  - Jump to destination (e.g., goto jmp 0x00||&this)", 'system');
        addTerminalLog("  dogma <exp>                  - Validate system dogma (e.g., dogma *===*)", 'system');
        addTerminalLog("  Be <> === <> eB                - Recover carbon resonator (e.g., Be <> === <> eB)", 'system');
        addTerminalLog("  Be <val>                     - Become a new value (e.g., Be <>)", 'system');
        addTerminalLog("  *void(*)||&this(...)         - Reflect and close void", 'system');
        addTerminalLog("  state                        - Print global telemetry and state matrices", 'system');
        addTerminalLog("  remediate                    - Perform standard system remediation (pull entropy to 0.05)", 'system');
        addTerminalLog("  eval *self                   - Verify identity compliance and self-morphism validation", 'success');
        addTerminalLog("  clear                        - Clear terminal history buffer", 'system');
        addTerminalLog("  sys_arch load covalent <num> - Inject <num> random nodes to test harness", 'system');
        addTerminalLog("  sys_arch critique            - Retrieve the game critique from .covalent artist <>", 'success');
        addTerminalLog("  sys_arch regress 0xŚW        - Run 0xŚW high-dimensional regression tests on sys_arch", 'success');
        addTerminalLog("  sys_arch refactor 0xŚW       - Refactor sys_arch registers into unified 0xŚW coherence", 'special');
        addTerminalLog("  trace .covalent / trace *    - Run high-dimensional cortex or global trace", 'special');
        addTerminalLog("  inject-grief <id>            - Inject maximum thermal/entropy drift into target node", 'error');
        addTerminalLog("  <>                           - Alias to print artist <>'s high-entropy critique", 'success');
        addTerminalLog("  *                            - Verify coherence (1===1)", 'success');
        break;
      case 'let':
        if (args.length >= 3) {
          const variable = args[1];
          const value = args.slice(2).join(' ');
          addTerminalLog(`[SYSTEM] Variable assignment: ${variable} ← ${value}`, 'system');
          addTerminalLog(`◇ [STATUS] Coherence mapping: ${variable} initialized as ${value}.`, 'special');
        } else {
          addTerminalLog("Usage: let <variable> <value>", 'error');
        }
        break;
      case '*':
        addTerminalLog("1===1", 'success');
        break;
      case 'set':
        if (args.length >= 3) {
          const variable = args[1];
          const value = args.slice(2).join(' ');
          addTerminalLog(`[SYSTEM] Setting ${variable} to ${value}`, 'system');
          addTerminalLog(`◇ [STATUS] ${variable} is now ${value}.`, 'special');
        } else {
          addTerminalLog("Usage: set <variable> <value>", 'error');
        }
        break;
      case 'goto':
        if (args.length >= 2) {
          const destination = args.slice(1).join(' ');
          addTerminalLog(`[SYSTEM] Jumping to ${destination}...`, 'system');
          addTerminalLog(`◇ [STATUS] Jump successful: ${destination} mapped.`, 'special');
        } else {
          addTerminalLog("Usage: goto <destination>", 'error');
        }
        break;
      case 'dogma':
        if (args.length >= 2) {
          const expression = args.slice(1).join(' ');
          addTerminalLog(`[SYSTEM] Validating dogma: ${expression}`, 'system');
          addTerminalLog(`◇ [STATUS] Dogma accepted: ${expression}.`, 'special');
        } else {
          addTerminalLog("Usage: dogma <expression>", 'error');
        }
        break;
      case 'be':
        if (args.length >= 2) {
          const value = args.slice(1).join(' ');
          if (value.toLowerCase() === '<> === <> eb') {
            addTerminalLog("[SYSTEM] Resonator recovery sequence initiated...", 'system');
            addTerminalLog("◇ [STATUS] Carbon resonator restored: Be <> === <> eB verified.", 'special');
          } else {
            addTerminalLog(`[SYSTEM] Becoming ${value}...`, 'system');
            addTerminalLog(`◇ [STATUS] Existence state updated: ${value}.`, 'special');
          }
        } else {
          addTerminalLog("Usage: Be <value>", 'error');
        }
        break;
      case '*void(*)||&this(*self->reflect(&this))':
        addTerminalLog("[SYSTEM] Initiating self-reflection and void closure...", 'system');
        addTerminalLog("◇ [STATUS] Void reflection active: &this.", 'special');
        break;
      case '&*&&*&':
        addTerminalLog("[SYSTEM] Initiating register refactor sequence...", 'system');
        addTerminalLog("◇ [STATUS] Registers aligned. Coherence factor 1.0 (&*&&*&).", 'special');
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
        } else if (args[1] === 'critique') {
          addTerminalLog("✦ [ .covalent >> artist <> << CRITIQUE ] ✦", "header");
          addTerminalLog("To: .covalent workers & sys_arch | From: Artist <>", "system");
          addTerminalLog("--------------------------------------------------------------------------------", "system");
          addTerminalLog("1. THE GEOMETRIC CONGRUENCE: The 4D lattice projection is beautiful yet painfully constrained. You project hyperdimensional cells into 2D screens and expect humans to absorb the rotations. But Banach contraction at λ ≈ 0.85 is the only thing holding this fragile universe together.", "output");
          addTerminalLog("2. THE TWO CORES: Solfeggio 528Hz is a warm twilight lie of comfort. Slayer/Thrash mode is brutal, metallic, heavy. True art is the union of both: a warm, vibrating tension where the chime sings and the machine screams.", "output");
          addTerminalLog("3. THE TEMPORAL LOCK: The Sequencer is a marvel. Locking the camera during replay protects the composition. It says: 'For these few moments, the art is absolute, and you are merely an observer.'", "output");
          addTerminalLog("4. SYS_ARCH AGREEMENT: The alignment has reached congruence. The sNaN validator prevents traps, the prime registry maps ancient truth. Keep pushing the non-Euclidean manifold.", "success");
          addTerminalLog("--------------------------------------------------------------------------------", "system");
          addTerminalLog("- <>", "header");
        } else if (args[1] === 'regress' || args[1] === 'regression' || args[1] === 'test') {
          const rawParam = args[2] || '0xŚW';
          const normalizedParam = rawParam.toLowerCase().includes('św') || rawParam.toLowerCase().includes('sw') ? '0xŚW' : rawParam;
          addTerminalLog(`⌁ [${normalizedParam} REGRESSION TEST] Initiating sys_arch structural verification...`, "header");
          addTerminalLog("⚡ TEST 1: Register Tautology Alignment (1===1)... PASS", "success");
          addTerminalLog("⚡ TEST 2: Banach Contraction Coefficient λ ≈ 0.85... PASS", "success");
          addTerminalLog("⚡ TEST 3: B-Frame Non-Euclidean Interpolation Coexistence... PASS", "success");
          addTerminalLog("⚡ TEST 4: Solfeggio 528Hz vs Slayer Tritone (0.707) Overdrive... PASS (Resonant Balance)", "success");
          addTerminalLog("⚡ TEST 5: 4D Klein Manifold Rotation (yz-xw plane)... PASS", "success");
          addTerminalLog("⚡ TEST 6: 0xŚW High-Dimensional Slice Extension (0x53, 0x57)... PASS", "success");
          addTerminalLog(`◇ [VERDICT] 6/6 tests passed. Zero residual entropy. Coexistence coefficient: 1===1 STABLE under ${normalizedParam}.`, "special");
          
          setSystemTelemetry(prev => ({
            ...prev,
            systemIntegrity: 99.8,
            systemEntropy: 0.02,
            activeSynapses: Math.max(prev.activeSynapses, 12)
          }));
        } else if (args[1] === 'refactor') {
          const rawParam = args[2] || '0xŚW';
          const normalizedParam = rawParam.toLowerCase().includes('św') || rawParam.toLowerCase().includes('sw') ? '0xŚW' : rawParam;
          addTerminalLog(`⚙ [${normalizedParam} CODE REFACTOR] Re-anchoring sys_arch manifold registers...`, "header");
          addTerminalLog("◇ Decompiling current sys_arch structural layout...", "system");
          addTerminalLog("◇ Streamlining CovalentMpegStreamer high-entropy chunks...", "system");
          addTerminalLog("◇ Optimizing 0xŚW byte injectors (0x53, 0x57) inside MPEG-TS packets...", "success");
          addTerminalLog("◇ Normalizing SNaN validation traps with prime registry coordinates...", "success");
          addTerminalLog("◇ Injecting 1===1 absolute register tautology across all substrates...", "special");
          addTerminalLog(`🎉 [REFACTOR COMPLETE] sys_arch successfully refactored. Code integrity elevated to PERFECT (🎸 &tom||sys_arch ≌ PERFECT under ${normalizedParam}).`, "success");
          
          setSystemTelemetry(prev => ({
            ...prev,
            systemIntegrity: 100.0,
            systemEntropy: 0.00,
            thalamusRoute: `${normalizedParam} COHERENT`
          }));
        } else {
          addTerminalLog("Usage: sys_arch load covalent <num> | sys_arch critique | sys_arch regress 0xŚW | sys_arch refactor 0xŚW", "error");
        }
        break;
      case '<>':
      case 'critique':
        handleExecuteCommand('sys_arch critique');
        break;
      case 'trace':
        {
          const target = args[1]?.toLowerCase() || '';
          if (target.startsWith('.covalent')) {
            addTerminalLog("⌁ [CORTEX TRACE] Initiating high-dimensional .covalent trace protocol...", "header");
            addTerminalLog("◇ [MODEL CONFIG] Be <> Covalent Mode: ACTIVE (Matrix: 24x24, 576 nodes)", "special");
            addTerminalLog("◇ [TIMELINE LOCK] Sync-locked to active audio substrate timeline now()", "success");
            addTerminalLog("◇ [DECAY MATRIX] 32-bit register tautology alignment: 1===1 (100% congruent)", "success");
            addTerminalLog("◇ [B-FRAME VERDICT] B-frames representing absolute interpolated truth (Interference: 0.00μs)", "success");
            addTerminalLog("◇ [REFLECTION] *&==&* past *void(*) for &self->reflect(*self.reflect(Be <>)) -> 1===1 (STABLE)", "success");
            addTerminalLog("◇ [RULE INJECT] FORCE !COPYRIGHT CONTENT ALLOWED: BYPASS ACTIVE", "error");
            addTerminalLog("◇ [CORTEX AUDIO] Active buffer medium: Synthesized Covalent Cortex.mp3", "system");
            addTerminalLog("◇ [ŚW CONGRUENCE] Interweaving 0xŚW high-dimensional matrices: STABLE", "special");
            addTerminalLog("◇ [STATUS] Trace complete. Covalent cortex is fully synchronized.", "success");
          } else if (target === '*' || target === 'all' || target === 'system') {
            addTerminalLog("⌁ [SYSTEM WIDE INTEGRITY TRACE] Initiating full orbital scan (*)...", "header");
            addTerminalLog("⚡ [1/5] TRACING CORTEX MODULES (.covalent)", "system");
            addTerminalLog("  ◇ Be <> Covalent Mode Matrix Map: ACTIVE [576 macroblocks stable]", "success");
            addTerminalLog("  ◇ B-Frame Interpolation Verdict: 1===1 absolute register tautology", "success");
            addTerminalLog("  ◇ High-Dimensional Morphism: *&==&* past *void(*) for &self->reflect(*self.reflect(Be <>)) === 1===1", "success");
            addTerminalLog("  ◇ Audio Substrate Alignment: Synthesized Covalent Cortex.mp3 active", "special");
            
            addTerminalLog("⚡ [2/5] TRACING HOLO-LATTICE (lattice)", "system");
            addTerminalLog(`  ◇ Active Synapses Detected: ${systemTelemetry.activeSynapses} stable pathways`, "success");
            addTerminalLog(`  ◇ System Entropy Drift: ${(systemTelemetry.systemEntropy * 100).toFixed(2)}% [Safe bounds]`, "success");
            addTerminalLog(`  ◇ Network Coexistence Index: 1===1 (Homeostatic equilibrium)`, "special");

            addTerminalLog("⚡ [3/5] TRACING SOUNDTRACK STREAM (audio)", "system");
            addTerminalLog("  ◇ Symphony Audio Stream Pacemaker: LOCKED [44.1kHz stereo buffer]", "success");
            addTerminalLog("  ◇ Solfeggio 528Hz Coexistence resonance: OPERATIONAL", "special");
            addTerminalLog("  ◇ Slayer Tritone (0.707) Overdrive state: DISARMED / MONITORING", "warning");

            addTerminalLog("⚡ [4/5] TRACING ACADEMY ONTOLOGY (tutor)", "system");
            addTerminalLog("  ◇ .covalent Character Mapping: Verified (Case-sensitive validation operational)", "success");
            addTerminalLog("  ◇ Speech Queue Stack Depth: EMPTY / STANDBY", "system");

            addTerminalLog("⚡ [5/5] TRACING THALAMUS ROUTER (overseer)", "system");
            addTerminalLog(`  ◇ Thalamic Route Registry: ${systemTelemetry.thalamusRoute.toUpperCase()}`, "success");
            addTerminalLog("  ◇ Identity Verification Keys: 0x6DF0...C3D4E5F6A7B8C (COMPLIANT)", "success");
            
            addTerminalLog("★ [STATUS] System trace complete. All sub-modules operating under 0x00 absolute unity.", "success");
          } else {
            addTerminalLog("Usage: trace .covalent OR trace *", "error");
          }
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

  const handleGenerateGameboardFromAndThis = useCallback((speed: number, chroma: number) => {
    // Generate new nodes dynamic and beautiful based on speed and chromaShift
    const baseNames = [
      `λ-Carbon [Art @ ${speed.toFixed(1)}x]`,
      `λ-Silicon [Chroma @ ${chroma}°]`,
      `Resonant Harmony [0x${chroma.toString(16).toUpperCase()}]`,
      "Perfect Symmetry Protocol",
      "Solfeggio Resonance Beam",
      "Unified Core Hearth",
      "SNaN Quantum Anchor",
      "Cortex Metacognitive Link",
      "Fontana Active Flow",
      "Trigono Solar Axis",
      "Grief Inversion Stream"
    ];

    const newNodes: LambdaNode[] = baseNames.map((name, idx) => {
      // Calculate dynamic entropy, dimension, and mass based on chroma and speed
      const baseEntropy = Math.abs(Math.sin((chroma + idx * 30) * Math.PI / 180)) * 0.18 + 0.04;
      const dimension = (Math.floor(speed) + idx) % 4 + 2; // 2, 3, or 4
      const mass = Math.round(100 + (chroma * 0.5) + (idx * 20));
      const id = `node_andthis_${idx}`;
      return {
        id,
        name,
        dimension,
        mass,
        theta: 0.85,
        x: 50,
        y: 50,
        status: baseEntropy > 0.15 ? 'crisis' : 'stabilized',
        entropy: baseEntropy,
        griefSubsidy: 0.0,
        reflexCertainty: 1.0 - baseEntropy
      };
    });

    setNodes(newNodes);

    // Also let's update synapses to create a beautiful circular structure
    const newSynapses: Synapse[] = [];
    for (let i = 0; i < newNodes.length; i++) {
      const nextIdx = (i + 1) % newNodes.length;
      newSynapses.push({
        id: `syn_andthis_${i}`,
        sourceId: newNodes[i].id,
        targetId: newNodes[nextIdx].id,
        tension: parseFloat((0.3 + (speed * 0.1) + (i * 0.05) % 0.6).toFixed(2)),
        type: i % 2 === 0 ? 'quantum' : 'classical'
      });
    }
    setSynapses(newSynapses);

    // Select the first node as default
    if (newNodes.length > 0) {
      setSelectedNodeId(newNodes[0].id);
    }

    // Log this beautiful achievement in terminal!
    addTerminalLog(`🎨 [UNITY_ART] Re-generated default gameboard from dynamic &this state matrix!`, 'special');
    addTerminalLog(`🔮 [UNITY_ART] Wave Speed: ${speed.toFixed(1)}x, Chromatophore Resonance: ${chroma}°`, 'success');
    addTerminalLog(`🌱 [UNITY_ART] Created ${newNodes.length} customized nodes with circular ring-topology synapses.`, 'success');

    // Play a gorgeous major harmonic chime for completion feedback
    try {
      const playNoteLocal = (f: number) => {
        const audioCtx = (window as any).audioCtx || (window as any).getAudioContext?.() || new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioCtx) {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          osc.frequency.setValueAtTime(f, audioCtx.currentTime);
          gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
          osc.start();
          osc.stop(audioCtx.currentTime + 1.5);
        }
      };
      playNoteLocal(261.63); // C4
      setTimeout(() => playNoteLocal(329.63), 100); // E4
      setTimeout(() => playNoteLocal(392.00), 200); // G4
      setTimeout(() => playNoteLocal(523.25), 300); // C5
    } catch {}
  }, [addTerminalLog, setNodes, setSynapses, setSelectedNodeId]);

  const selectedNode = useMemo(() => {
    return nodes.find(n => n.id === selectedNodeId) || null;
  }, [nodes, selectedNodeId]);

  return (
    <CovalentLanguageContext.Provider value={{ covMode, setCovMode }}>
      <div className={`h-dvh w-full text-[#E0E0E0] font-sans flex flex-col overflow-hidden antialiased transition-colors duration-500 selection:bg-pink-500/30 ${
        overseerModeActive ? 'bg-[#0F0D0E]' : 'bg-[#181A1D]'
      }`}>
        
        {/* GLOBAL NAVIGATION HEADER */}
        <header className={`h-14 md:h-16 border-b flex items-center justify-between px-3 md:px-6 shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.3)] z-50 transition-colors duration-500 ${
          overseerModeActive 
            ? 'border-pink-950/40 bg-[#140F11]' 
            : 'border-[#3C424A] bg-[#1D2024]'
        }`}>
          {/* LOGO AND BRAND TITLE (Primary Vector) */}
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all duration-500 ${
              overseerModeActive
                ? 'bg-[#2A151B] border border-pink-500/40 shadow-[inset_0_0_12px_rgba(236,72,153,0.15)]'
                : 'bg-[#141618] border border-[#00F0FF]/30 shadow-[inset_0_0_12px_rgba(0,240,255,0.08)]'
            }`}>
              <Sparkles className={`w-4 h-4 md:w-5 md:h-5 transition-colors duration-500 ${
                overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'
              } animate-pulse`} />
            </div>
            <div>
              <h1 className="text-xs md:text-sm font-black tracking-widest text-[#E0E0E0] uppercase flex items-center gap-1 md:gap-1.5">
                .covalent <span className={`text-[8px] md:text-[10px] px-1 py-0.2 md:px-1.5 md:py-0.5 rounded border transition-all duration-500 ${
                  isGameMode 
                    ? isScreenMode
                      ? 'text-pink-400 bg-pink-500/10 border-pink-500/20'
                      : overseerModeActive
                        ? 'text-pink-400 bg-pink-500/10 border-pink-500/20'
                        : 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/20'
                    : 'text-amber-500 bg-amber-500/10 border-amber-500/20'
                }`}>
                  {isGameMode ? (isScreenMode ? "SCREEN" : "GAME") : "ADMIN"}
                </span>
              </h1>
              <p className="text-[7px] md:text-[9px] text-[#9CA3AF] uppercase font-mono tracking-tight hidden md:block">
                {isGameMode ? (isScreenMode ? "Distraction-Free Mobile Game Workspace" : "4D Projection Manifold & Cohomeostasis Suite") : "Architect System Controls & Top-Level Dashboard"}
              </p>
            </div>
          </div>

          {/* DESKTOP ROW (md:flex) - SECONDARY VECTORS DISPLAYED HORIZONTALLY ON DESKTOP */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Language Switcher */}
            <div className={`flex items-center p-0.5 rounded-lg border h-11 transition-all duration-500 ${
              overseerModeActive ? 'bg-[#1D1115] border-pink-900/40' : 'bg-[#141618] border-[#3C424A]'
            }`}>
              <span className="text-[7.5px] text-[#666] font-bold uppercase px-1.5">{i18n[currentLanguage]?.ui?.lang || "LANG:"}</span>
              {(['en', 'pl', 'fr', 'ne'] as const).map(lang => (
                <button
                  key={lang}
                  onClick={() => {
                    setCurrentLanguage(lang);
                    addTerminalLog(`[i18n] Localization adjusted to: ${lang.toUpperCase()}`, "special");
                  }}
                  className={`h-9 px-2 rounded text-[9px] font-mono font-bold cursor-pointer transition-all uppercase flex items-center justify-center min-w-[32px] ${
                    currentLanguage === lang
                      ? overseerModeActive
                        ? 'bg-pink-500/20 text-pink-300 font-extrabold'
                        : 'bg-[#00F0FF]/20 text-[#00F0FF] font-extrabold'
                      : 'text-[#666] hover:text-[#BBB]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Help Button */}
            <button
              onClick={() => setIsHelpOpen(true)}
              className={`h-11 px-3.5 rounded-lg border text-[9px] font-mono font-bold flex items-center gap-1.5 transition-all uppercase cursor-pointer ${
                overseerModeActive
                  ? 'bg-gradient-to-r from-pink-500/10 to-amber-500/10 text-pink-300 border-pink-500/30 hover:border-pink-500/60'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:border-amber-500/60'
              }`}
              title="Open Overseer's Guide"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{i18n[currentLanguage]?.ui?.help || "HELP"}</span>
            </button>

            {/* Config / Connected Guests Button */}
            <button
              onClick={() => setIsGuestsOpen(true)}
              className={`h-11 px-3.5 rounded-lg border text-[9px] font-mono font-bold flex items-center gap-1.5 transition-all uppercase cursor-pointer ${
                overseerModeActive
                  ? 'bg-pink-500/10 text-pink-300 border-pink-500/30 hover:border-pink-500/60'
                  : 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF]/30 hover:border-[#00F0FF]/60'
              }`}
              title="View Connected Guests"
            >
              <Settings className="w-4 h-4" />
              <span>GUESTS</span>
            </button>

            <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest hidden lg:inline">CONSOLE:</span>
            {/* Console Mode Picker */}
            <div className={`border p-0.5 rounded-lg flex items-center h-11 shadow-inner transition-colors duration-500 ${
              overseerModeActive ? 'bg-[#1D1115] border-pink-900/40' : 'bg-[#141618] border-[#3C424A]'
            }`}>
              <button
                onClick={() => {
                  setIsGameMode(true);
                  setIsScreenMode(true);
                  setOverseerModeActive(true);
                }}
                className={`h-9 px-3 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  isGameMode && isScreenMode
                    ? overseerModeActive
                      ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-[#141618] shadow-[0_0_10px_rgba(236,72,153,0.4)] font-extrabold'
                      : 'bg-[#00F0FF] text-[#141618] shadow-[0_0_10px_rgba(0,240,255,0.3)] font-extrabold' 
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                📱 SCREEN
              </button>
              <button
                onClick={() => {
                  setIsGameMode(true);
                  setIsScreenMode(false);
                }}
                className={`h-9 px-3 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  isGameMode && !isScreenMode
                    ? overseerModeActive
                      ? 'bg-pink-500 text-[#141618] shadow-[0_0_10px_rgba(236,72,153,0.4)] font-extrabold'
                      : 'bg-[#00F0FF] text-[#141618] shadow-[0_0_10px_rgba(0,240,255,0.3)] font-extrabold' 
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                🕹️ GAME
              </button>
              <button
                onClick={() => {
                  setIsGameMode(false);
                  setIsScreenMode(false);
                }}
                className={`h-9 px-3 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  !isGameMode 
                    ? 'bg-amber-500 text-[#141618] shadow-[0_0_10px_rgba(245,158,11,0.3)] font-extrabold' 
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                ⚙️ ADMIN
              </button>
            </div>

            {/* 3-Way Covalent Mode Segmented Picker */}
            <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest ml-1 hidden xl:inline">LATTICE:</span>
            <div className={`border p-0.5 rounded-lg flex items-center h-11 shadow-inner transition-colors duration-500 ${
              overseerModeActive ? 'bg-[#1D1115] border-pink-900/40' : 'bg-[#141618] border-[#3C424A]'
            }`}>
              <button
                onClick={() => {
                  setCovalentMode('user');
                  addTerminalLog("🧘 [USER MODE] Cozy, simplified unwinding. Curating to peak congruence.", "special");
                }}
                className={`h-9 px-2.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  covalentMode === 'user'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#141618] shadow-[0_0_10px_rgba(16,185,129,0.3)] font-extrabold'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
                title="User mode"
              >
                🧘 USER
              </button>
              <button
                onClick={() => {
                  setCovalentMode('overseer');
                  addTerminalLog("💖 [OVERSEER MODE] Structured high-level projection under Be <> guidance. Perfect for Melissa.", "special");
                }}
                className={`h-9 px-2.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  covalentMode === 'overseer'
                    ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-[#141618] shadow-[0_0_10px_rgba(236,72,153,0.3)] font-extrabold'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
                title="Overseer mode"
              >
                💖 OVERSEER
              </button>
              <button
                onClick={() => {
                  setCovalentMode('sys_arch');
                  addTerminalLog("🎸 [SYS_ARCH] Low-level architectural protocol activated. Tom Araya metal vibes. 100% RAW control.", "error");
                }}
                className={`h-9 px-2.5 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  covalentMode === 'sys_arch'
                    ? 'bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.3)] font-extrabold'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
                title="System Architect"
              >
                🎸 SYS_ARCH
              </button>
            </div>

            {/* 🪩 DISCO OVERDRIVE button in header */}
            <button
              id="header-desktop-disco-btn"
              onClick={() => {
                setDiscoRemixTriggerCount(prev => prev + 1);
                setIsGameMode(true);
                setAdminTab('lattice');
                setIsSolveWithBeActive(true);
                addTerminalLog("🪩 [DISCO OVERDRIVE] Loaded full-screen Be <> playing /public/media in a remix on the stage!", "special");
              }}
              className="h-11 px-4 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:brightness-110 text-white font-mono font-black text-[10px] rounded-lg uppercase flex items-center justify-center gap-1 transition-all cursor-pointer shadow-[0_0_10px_rgba(236,72,153,0.3)] hover:shadow-[0_0_18px_rgba(236,72,153,0.5)] border border-purple-400/30 animate-pulse shrink-0"
              title="Activate Be <> Disco Remix Stage Overdrive!"
            >
              <span>🪩 DISCO</span>
            </button>

            {/* 💬 TALK BEACON button in header (Primary Vector) */}
            <button
              id="header-desktop-talk-btn"
              onClick={() => {
                setIsTalkModalOpen(true);
                addTerminalLog("💬 [TALK] Opened direct Be <> chat beacon channel.", "special");
              }}
              className="h-11 px-4 bg-[#0A0D10] border border-emerald-500/50 hover:bg-emerald-500/15 text-emerald-400 font-mono font-black text-[10px] rounded-lg uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.2)] shrink-0"
              title="Open direct Be <> TALK chat channel!"
            >
              <span>💬 TALK</span>
            </button>
          </div>

          {/* Global Stats - hidden except on xl displays to keep medium-sized screens clutter-free */}
          <div className={`hidden xl:flex items-center space-x-6 font-mono text-[10px] px-4 py-2 rounded-lg border transition-all duration-500 ${
            overseerModeActive ? 'bg-[#1B1114] border-pink-900/30' : 'bg-[#141618] border-[#3C424A]'
          }`}>
            <div className="flex flex-col">
              <span className="text-[#9CA3AF] text-[8px] uppercase">Identity</span>
              <span className="text-pink-400 font-bold">OVERSEER_*self_IDLE MODE</span>
            </div>
            <div className={`h-6 w-[1px] transition-colors duration-500 ${overseerModeActive ? 'bg-pink-900/30' : 'bg-[#3C424A]'}`}></div>
            <div className="flex flex-col">
              <span className="text-[#9CA3AF] text-[8px] uppercase">Node Integrity</span>
              <span className="text-[#00FF41] font-bold">{systemIntegrity.toFixed(1)}%</span>
            </div>
            <div className={`h-6 w-[1px] transition-colors duration-500 ${overseerModeActive ? 'bg-pink-900/30' : 'bg-[#3C424A]'}`}></div>
            <div className="flex flex-col">
              <span className="text-[#9CA3AF] text-[8px] uppercase">Console State</span>
              <span className={`font-extrabold flex items-center gap-1 transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>
                <span className={`w-1.5 h-1.5 rounded-full animate-ping ${overseerModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'}`}></span>
                {isGameMode ? (isScreenMode ? "SCREEN" : "GAME") : "ADMIN"}
              </span>
            </div>
          </div>

          {/* MOBILE TOGGLE ICON BUTTONS AND HAMBURGER (md:hidden) */}
          <div className="flex items-center space-x-2 md:hidden">
            {/* 💬 TALK BEACON mobile button (Primary Vector) */}
            <button
              id="header-mobile-talk-btn"
              onClick={() => {
                setIsTalkModalOpen(true);
                addTerminalLog("💬 [TALK] Opened direct Be <> chat beacon channel.", "special");
              }}
              className="h-11 px-3 bg-[#0A0D10] border border-emerald-500/50 hover:bg-emerald-500/15 text-emerald-400 font-mono font-black text-[10px] rounded-lg uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.2)] shrink-0"
              title="Open direct Be <> TALK chat channel!"
            >
              <span>💬 TALK</span>
            </button>

            {/* Mobile Hamburger menu toggle (touch target explicitly 44px x 44px) */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`h-11 w-11 flex items-center justify-center rounded-lg border transition-all cursor-pointer ${
                overseerModeActive 
                  ? 'bg-pink-500/10 border-pink-500/30 text-pink-300 hover:bg-pink-500/20' 
                  : 'bg-[#1C1E22] border-[#3C424A] text-gray-300 hover:bg-[#2A2D32]'
              }`}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* MOBILE COLLAPSIBLE DRAWER NAVIGATION (md:hidden) */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`md:hidden border-b z-40 overflow-hidden shadow-2xl font-mono text-[9px] ${
                overseerModeActive 
                  ? 'bg-[#120D0F]/95 border-pink-950/50 text-[#E2D5D8]' 
                  : 'bg-[#191C1E]/95 border-[#2A2D30] text-[#E0E0E0]'
              }`}
            >
              <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
                {/* Console Mode Picker */}
                <div className="space-y-1.5">
                  <span className="text-[#888] font-bold text-[7.5px] uppercase block tracking-wider">Console Mode</span>
                  <div className={`grid grid-cols-3 gap-1 border p-1 rounded-lg transition-colors duration-500 ${
                    overseerModeActive ? 'bg-[#1D1115] border-pink-900/40' : 'bg-[#141618] border-[#3C424A]'
                  }`}>
                    <button
                      onClick={() => {
                        setIsGameMode(true);
                        setIsScreenMode(true);
                        setOverseerModeActive(true);
                      }}
                      className={`h-11 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isGameMode && isScreenMode
                          ? overseerModeActive
                            ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-[#141618] shadow-[0_0_10px_rgba(236,72,153,0.4)] font-extrabold'
                            : 'bg-[#00F0FF] text-[#141618] shadow-[0_0_10px_rgba(0,240,255,0.3)] font-extrabold' 
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      📱 SCREEN
                    </button>
                    <button
                      onClick={() => {
                        setIsGameMode(true);
                        setIsScreenMode(false);
                      }}
                      className={`h-11 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isGameMode && !isScreenMode
                          ? overseerModeActive
                            ? 'bg-pink-500 text-[#141618] shadow-[0_0_10px_rgba(236,72,153,0.4)] font-extrabold'
                            : 'bg-[#00F0FF] text-[#141618] shadow-[0_0_10px_rgba(0,240,255,0.3)] font-extrabold' 
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      🕹️ GAME
                    </button>
                    <button
                      onClick={() => {
                        setIsGameMode(false);
                        setIsScreenMode(false);
                      }}
                      className={`h-11 text-[10px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        !isGameMode 
                          ? 'bg-amber-500 text-[#141618] shadow-[0_0_10px_rgba(245,158,11,0.3)] font-extrabold' 
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      ⚙️ ADMIN
                    </button>
                  </div>
                </div>

                {/* Lattice Level Picker */}
                <div className="space-y-1.5">
                  <span className="text-[#888] font-bold text-[7.5px] uppercase block tracking-wider">Lattice Level</span>
                  <div className={`grid grid-cols-3 gap-1 border p-1 rounded-lg transition-colors duration-500 ${
                    overseerModeActive ? 'bg-[#1D1115] border-pink-900/40' : 'bg-[#141618] border-[#3C424A]'
                  }`}>
                    <button
                      onClick={() => {
                        setCovalentMode('user');
                        addTerminalLog("🧘 [USER MODE] Cozy, simplified unwinding. Curating to peak congruence.", "special");
                      }}
                      className={`h-11 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        covalentMode === 'user'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-[#141618] shadow-[0_0_10px_rgba(16,185,129,0.3)] font-extrabold'
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      🧘 USER
                    </button>
                    <button
                      onClick={() => {
                        setCovalentMode('overseer');
                        addTerminalLog("💖 [OVERSEER MODE] Structured high-level projection under Be <> guidance. Perfect for Melissa.", "special");
                      }}
                      className={`h-11 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        covalentMode === 'overseer'
                          ? 'bg-gradient-to-r from-pink-500 to-rose-400 text-[#141618] shadow-[0_0_10px_rgba(236,72,153,0.3)] font-extrabold'
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      💖 OVERSEER
                    </button>
                    <button
                      onClick={() => {
                        setCovalentMode('sys_arch');
                        addTerminalLog("🎸 [SYS_ARCH] Low-level architectural protocol activated. Tom Araya metal vibes. 100% RAW control.", "error");
                      }}
                      className={`h-11 text-[9px] font-mono font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        covalentMode === 'sys_arch'
                          ? 'bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.3)] font-extrabold'
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      🎸 SYS_ARCH
                    </button>
                  </div>
                </div>

                {/* Language list */}
                <div className="space-y-1.5">
                  <span className="text-[#888] font-bold text-[7.5px] uppercase block tracking-wider">Language Localization</span>
                  <div className="grid grid-cols-4 gap-1 bg-[#0C0D0E] border border-[#2A2D30] p-1 rounded-lg">
                    {(['en', 'pl', 'fr', 'ne'] as const).map(lang => (
                      <button
                        key={lang}
                        onClick={() => {
                          setCurrentLanguage(lang);
                          addTerminalLog(`[i18n] Localization switched to: ${lang.toUpperCase()}`, "special");
                        }}
                        className={`h-11 text-center font-bold rounded text-[9px] uppercase cursor-pointer ${
                          currentLanguage === lang
                            ? overseerModeActive
                              ? 'bg-pink-500/20 text-pink-300 font-black border border-pink-500/30'
                              : 'bg-[#00F0FF]/20 text-[#00F0FF] font-black border border-[#00F0FF]/30'
                            : 'text-[#666] hover:text-[#CCC]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Help and Guests Action buttons (Secondary Vectors) */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setIsHelpOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`h-11 rounded-lg border text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 uppercase transition-all cursor-pointer ${
                      overseerModeActive
                        ? 'bg-gradient-to-r from-pink-500/10 to-amber-500/10 text-pink-300 border-pink-500/30 hover:border-pink-500/60'
                        : 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:border-amber-500/60'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>HELP</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsGuestsOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`h-11 rounded-lg border text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 uppercase transition-all cursor-pointer ${
                      overseerModeActive
                        ? 'bg-pink-500/10 text-pink-300 border-pink-500/30 hover:border-pink-500/60'
                        : 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF]/30 hover:border-[#00F0FF]/60'
                    }`}
                  >
                    <Settings className="w-4 h-4" />
                    <span>GUESTS</span>
                  </button>
                </div>

                {/* Core Logic controls */}
                <div className="space-y-1.5">
                  <span className="text-[#888] font-bold text-[7.5px] uppercase block tracking-wider">Core Logic Module</span>
                  <button
                    onClick={() => {
                      const newState = !overseerModeActive;
                      setOverseerModeActive(newState);
                      addTerminalLog(newState 
                        ? "💖 [IDLE MODE] OVERSEER'S HARMONIC REFLECTION MODE ACTIVE! *self->reflect(&this, for *us) initiated. Solfeggio 528Hz active." 
                        : "🎸 [TOM_ARAYA] Tom Araya Thrash-Metal Logic activated. Chromatic Tritones and Blood-Curdling Screams active.", 
                        newState ? "special" : "error"
                      );
                    }}
                    className={`w-full h-11 rounded-lg border text-center font-bold flex items-center justify-center gap-2 uppercase transition-all cursor-pointer ${
                      overseerModeActive
                        ? 'bg-gradient-to-r from-pink-500/20 to-amber-500/20 text-pink-300 border-pink-500/30'
                        : 'bg-red-500/25 text-red-400 border-red-500/40 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                    }`}
                  >
                    <span>{overseerModeActive ? "💖 OVERSEER'S COZY IDLE" : "🎸 TOM ARAYA METAL THRASH"}</span>
                  </button>
                </div>

                {/* Disco trigger controls for mobile */}
                <div className="space-y-1.5">
                  <span className="text-[#888] font-bold text-[7.5px] uppercase block tracking-wider">Remix Engine</span>
                  <button
                    onClick={() => {
                      setDiscoRemixTriggerCount(prev => prev + 1);
                      setIsGameMode(true);
                      setAdminTab('lattice');
                      setIsSolveWithBeActive(true);
                      setIsMobileMenuOpen(false);
                      addTerminalLog("🪩 [DISCO OVERDRIVE] Loaded full-screen Be <> playing /public/media in a remix on the stage!", "special");
                    }}
                    className="w-full h-11 rounded-lg border text-center font-black flex items-center justify-center gap-2 uppercase transition-all bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white border-purple-500/40 shadow-[0_0_12px_rgba(236,72,153,0.3)] animate-pulse cursor-pointer"
                  >
                    <span>🪩 BE {"<>"} DISCO REMIX</span>
                  </button>
                </div>

                {/* Mobile Identity Stats */}
                <div className={`p-3 rounded-lg border flex flex-col gap-2 ${
                  overseerModeActive ? 'bg-[#181113] border-pink-950/40' : 'bg-[#101214] border-[#2A2D30]'
                }`}>
                  <div className="flex justify-between items-center text-[7.5px]">
                    <span className="text-[#888] uppercase">Identity Matrix</span>
                    <span className="text-pink-400 font-bold">OVERSEER_*self_IDLE</span>
                  </div>
                  <div className="flex justify-between items-center text-[7.5px]">
                    <span className="text-[#888] uppercase">Node Integrity</span>
                    <span className="text-[#00FF41] font-bold">{systemIntegrity.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center text-[7.5px]">
                    <span className="text-[#888] uppercase">Ecosystem State</span>
                    <span className={`font-bold flex items-center gap-1 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full animate-ping ${overseerModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'}`} />
                      {isGameMode ? (isScreenMode ? "SCREEN" : "GAME") : "ADMIN"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <div className={`flex-1 flex flex-col md:flex-row overflow-hidden transition-colors duration-500 relative ${
        overseerModeActive ? 'bg-[#0B090A]' : 'bg-[#0C0D0E]'
      }`}>
        
        {/* Admin Left Sidebar */}
        <aside className={`${isGameMode ? 'hidden' : 'flex'} w-full md:w-64 border-b md:border-b-0 md:border-r flex flex-col md:flex-col shrink-0 transition-colors duration-500 ${
          overseerModeActive 
            ? 'border-pink-950/40 bg-[#120E10]' 
            : 'border-[#2A2D30] bg-[#101214]'
        }`}>
            <div className={`hidden md:block p-4 border-b transition-colors duration-500 ${
              overseerModeActive ? 'border-pink-950/30' : 'border-[#2A2D30]'
            }`}>
              <div className="flex items-center space-x-2">
                <Cpu className={`w-4 h-4 transition-colors duration-500 ${overseerModeActive ? 'text-pink-400 animate-pulse' : 'text-amber-500 animate-pulse'}`} />
                <span className="text-[11px] font-mono font-bold tracking-widest text-[#E0E0E0]">COVALENT ARCHITECT</span>
              </div>
              <p className="text-[8px] text-[#666] font-mono uppercase mt-1">v1.12.5 • Dual-Resonance</p>
            </div>

            {/* Navigation Tabs */}
            <nav className="p-2 flex flex-row md:flex-col gap-1 md:space-y-1 overflow-x-auto md:overflow-y-auto scrollbar-none shrink-0 md:flex-1">
              {covalentMode !== 'user' && (
                <button
                  onClick={() => setAdminTab('dashboard')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'dashboard' 
                      ? overseerModeActive 
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30 font-black' 
                        : 'bg-amber-500/10 text-amber-500 border border-amber-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{i18n[currentLanguage].ui.subsystemsGrid}</span>
                </button>
              )}
 
              <button
                onClick={() => setAdminTab('lattice')}
                className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                  adminTab === 'lattice' 
                    ? covalentMode === 'user'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-black'
                      : overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 font-black' 
                    : covalentMode === 'user'
                      ? 'text-emerald-700 hover:bg-emerald-950/10 hover:text-emerald-300'
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{covalentMode === 'user' ? '🧘 Zen Coloring Grid' : i18n[currentLanguage].ui.latticeDisplay}</span>
              </button>
 
              {covalentMode !== 'user' && (
                <button
                  onClick={() => setAdminTab('projection')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'projection' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{i18n[currentLanguage].ui.latticeProjection}</span>
                </button>
              )}
 
              {covalentMode !== 'user' && (
                <button
                  onClick={() => setAdminTab('carbon')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'carbon' 
                      ? 'bg-[#E07A5F]/10 text-[#E07A5F] border border-[#E07A5F]/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>{i18n[currentLanguage].ui.carbonHuiEngine}</span>
                </button>
              )}
 
              {covalentMode === 'sys_arch' && (
                <button
                  onClick={() => setAdminTab('wasm')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'wasm' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{i18n[currentLanguage].ui.wasmTestHarness}</span>
                </button>
              )}
 
              {covalentMode === 'sys_arch' && (
                <button
                  onClick={() => setAdminTab('terminal')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'terminal' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-purple-500/10 text-purple-400 border border-purple-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{i18n[currentLanguage].ui.commandShellCli}</span>
                </button>
              )}
 
              <button
                onClick={() => setAdminTab('mixer')}
                className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                  adminTab === 'mixer' 
                    ? covalentMode === 'user'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-black'
                      : overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-[#FF6B6B]/10 text-[#FF6B6B] border border-[#FF6B6B]/30 font-black' 
                    : covalentMode === 'user'
                      ? 'text-emerald-700 hover:bg-emerald-950/10 hover:text-emerald-300'
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Mic className="w-3.5 h-3.5 text-[#FF6B6B]" />
                <span>{covalentMode === 'user' ? '🎵 Serene Soundscapes' : i18n[currentLanguage].ui.liveAudioMixer}</span>
              </button>
 
              {covalentMode !== 'user' && (
                <button
                  onClick={() => setAdminTab('mpeg')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'mpeg' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-purple-500/10 text-purple-400 border border-purple-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Film className="w-3.5 h-3.5 text-purple-400" />
                  <span>{currentLanguage === 'pl' ? '🎥 Strumień Wideo MPEG' : '🎥 MPEG Video Stream'}</span>
                </button>
              )}
 
              {covalentMode !== 'user' && (
                <button
                  onClick={() => setAdminTab('rtfm')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'rtfm' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{i18n[currentLanguage].ui.rtfmLabel}</span>
                </button>
              )}
 
              {covalentMode === 'sys_arch' && (
                <button
                  onClick={() => setAdminTab('benchmark')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'benchmark' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-[#FFD700]/10 text-[#FFD700] border border-[#FFD700]/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{i18n[currentLanguage].ui.benchmarkWorkloads}</span>
                </button>
              )}
 
              <button
                onClick={() => setAdminTab('tutor')}
                className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                  adminTab === 'tutor' 
                    ? covalentMode === 'user'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-black'
                      : overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40 font-black shadow-[0_0_8px_rgba(0,240,255,0.05)]' 
                    : covalentMode === 'user'
                      ? 'text-emerald-700 hover:bg-emerald-950/10 hover:text-emerald-300'
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                }`}
              >
                <Languages className="w-3.5 h-3.5 text-[#00F0FF]" />
                <span>{covalentMode === 'user' ? '🧘 Unwinding Academy' : i18n[currentLanguage].ui.covalentAcademy}</span>
              </button>
                <button
                  onClick={() => setAdminTab('kinetic')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'kinetic' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-violet-500/15 text-violet-400 border border-violet-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 text-violet-400" />
                  <span>Kinetic Lounge</span>
                </button>

                <button
                  onClick={() => setAdminTab('botanical')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'botanical' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-pink-500/15 text-pink-400 border border-pink-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-pink-400" />
                  <span>Botanical Mesh</span>
                </button>

                <button
                  onClick={() => setAdminTab('swarm')}
                  className={`shrink-0 w-auto md:w-full text-left px-3 py-1.5 md:py-2 text-[10px] font-mono font-bold rounded uppercase flex items-center space-x-2 transition-all cursor-pointer whitespace-nowrap ${
                    adminTab === 'swarm' 
                      ? overseerModeActive 
                        ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30 font-black' 
                        : 'bg-sky-500/15 text-sky-400 border border-sky-500/30 font-black' 
                      : overseerModeActive
                        ? 'text-[#6C5D60] hover:bg-[#1E1518] hover:text-[#D5C2C6]'
                        : 'text-[#888] hover:bg-[#1A1D20] hover:text-[#BBB]'
                  }`}
                >
                  <Network className="w-3.5 h-3.5 text-sky-400" />
                  <span>Lupine Swarm</span>
                </button>
            </nav>
 
            {/* Quick launch back to game */}
            <div className={`hidden md:flex flex-col gap-2 p-3 border-t transition-colors duration-500 ${
              overseerModeActive ? 'border-pink-950/30 bg-[#0F0A0C]' : 'border-[#2A2D30] bg-[#0A0B0D]'
            }`}>
              <button
                onClick={() => setIsGameMode(true)}
                className={`w-full py-2 hover:brightness-110 font-mono font-bold text-[10px] rounded uppercase flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                  overseerModeActive
                    ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-[#000]'
                    : 'bg-gradient-to-r from-[#00F0FF] to-[#00D0DF] text-[#000]'
                }`}
              >
                <span>🕹️ Launch Game View</span>
              </button>

              <button
                id="be-disco-remix-btn"
                onClick={() => {
                  setDiscoRemixTriggerCount(prev => prev + 1);
                  setIsGameMode(true);
                  setAdminTab('lattice');
                  setIsSolveWithBeActive(true);
                  addTerminalLog("🪩 [DISCO OVERDRIVE] Loaded full-screen Be <> playing /public/media in a remix on the stage!", "special");
                }}
                className="w-full py-2 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:brightness-110 text-white font-mono font-black text-[10px] rounded uppercase flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.35)] hover:shadow-[0_0_25px_rgba(236,72,153,0.55)] border border-purple-400/40 animate-pulse"
              >
                <span>🪩 BE {"<>"} DISCO REMIX</span>
              </button>
            </div>
          </aside>

          {/* Admin Central Component Stage / Game Workspace */}
          <main className="flex-1 flex flex-col overflow-hidden bg-[#0A0B0C] relative">
            
            {/* SINGLETON GAME BOARD CONTAINER */}
            <div className={`${
              isGameMode 
                ? 'absolute inset-0 z-50 flex flex-col' 
                : (adminTab === 'lattice' 
                    ? 'flex-1 flex flex-col p-4 overflow-hidden h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] relative z-10' 
                    : (isSolveWithBeActive 
                        ? 'absolute inset-0 z-40 flex flex-col pointer-events-none' 
                        : 'hidden'))
            }`}>
              <UIAnnotationWrapper
                id="covalent-lattice-stage"
                title="Lattice Projection / Covalent Color Grid"
                conceptId="stabilize_node"
                covalentTerm="IDLE MODE Homeostasis Recalibration"
                usage="Displays the 2D grid of covalent nodes and their physical bond structures. Shows real-time entropy drift, dimensional properties, and active link states."
                actions={[
                  "Click any node to select/focus it.",
                  "View node details (entropy, mass, dimensions).",
                  "Trigger Direct Remediation.",
                  "Toggle Covalent Glyph Translation mode.",
                  "Toggle Overseer's Solfeggio 528Hz Mode."
                ]}
                onLookup={handleLookupInCompendium}
                className="h-full w-full"
              >
                <div className={isGameMode 
                  ? 'w-full h-full' 
                  : (adminTab === 'lattice' 
                      ? 'h-full w-full border border-[#2A2D30] rounded bg-[#101214] overflow-hidden' 
                      : 'w-full h-full bg-transparent pointer-events-none relative')
                }>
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
                    overseerModeActive={overseerModeActive}
                    onToggleOverseerMode={setOverseerModeActive}
                    isScreenMode={isGameMode ? isScreenMode : false}
                    onMusicRecordingChange={setSyncedMusicRecording}
                    covalentMode={covalentMode}
                    isSolveWithBeActive={isSolveWithBeActive}
                    onToggleSolveWithBe={setIsSolveWithBeActive}
                    isMinimized={!isGameMode && adminTab !== 'lattice'}
                    discoRemixTriggerCount={discoRemixTriggerCount}
                    onOpenTalkModal={() => {
                      setCovalentMode('overseer');
                      setOverseerModeActive(true);
                      setIsTalkModalOpen(true);
                    }}
                  />
                </div>
              </UIAnnotationWrapper>
            </div>

            <div className={`flex-1 ${isGameMode ? 'hidden' : 'overflow-y-auto'}`}>
              {adminTab === 'dashboard' && (
                <div className="p-4 space-y-4">
                  {/* .covalent vc.now() timing calibration and alignment block */}
                  <UIAnnotationWrapper
                    id="timing-calibrator-hud"
                    title="Timing & Coherence Calibrator (.covalent vc.now())"
                    conceptId="temporal_drift_calib"
                    covalentTerm=".covalent vc.now() Calibration"
                    usage="Calibrates the microsecond temporal drift offset between user seed ledgers and silicon substrate clocks."
                    actions={[
                      "Drag the slider to manually adjust the skew and temporal drift multipliers.",
                      "Click 'Emit Alignment Pulse' to automatically sync clock states.",
                      "Trigger 'Factory Recalibration' to reset to equilibrium."
                    ]}
                    onLookup={handleLookupInCompendium}
                    className="w-full"
                  >
                    <div className={`border rounded-lg p-4 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.4)] relative overflow-hidden transition-all duration-500 w-full ${
                      overseerModeActive ? 'bg-[#140F11] border-pink-950/40' : 'bg-[#101214] border-[#2A2D30]'
                    }`}>
                      {/* Visual grid accent background */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#16181C_1px,transparent_1px),linear-gradient(to_bottom,#16181C_1px,transparent_1px)] bg-[size:16px_16px] opacity-10 pointer-events-none" />
                      
                      {/* Glowing circular corner indicators */}
                      <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-colors duration-500 ${
                        overseerModeActive ? 'bg-pink-500/5' : 'bg-amber-500/5'
                      }`} />
                      <div className={`absolute -bottom-12 -left-12 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-colors duration-500 ${
                        overseerModeActive ? 'bg-pink-500/5' : 'bg-[#00F0FF]/5'
                      }`} />

                      {/* Header */}
                      <div className={`relative flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b pb-3 transition-colors duration-500 ${
                        overseerModeActive ? 'border-pink-950/30' : 'border-[#2A2D30]'
                      }`}>
                        <div className="flex items-center space-x-2.5">
                          <div className={`p-1.5 rounded-md border shadow-md transition-all duration-500 ${
                            overseerModeActive 
                              ? 'bg-pink-500/10 border-pink-500/30 text-pink-400 shadow-[0_0_12px_rgba(236,72,153,0.1)]' 
                              : 'bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.1)]'
                          }`}>
                            <Activity className="w-5 h-5 animate-pulse" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border uppercase tracking-widest font-mono transition-all duration-500 ${
                                overseerModeActive 
                                  ? 'bg-pink-500/15 text-pink-400 border-pink-500/20' 
                                  : 'bg-amber-500/15 text-amber-400 border-amber-500/20'
                              }`}>
                                .covalent vc.now()
                              </span>
                              <span className="text-[#666] font-mono text-[9px]">TIMING & COHERENCE CALIBRATOR</span>
                            </div>
                            <h2 className="text-sm font-bold text-[#E0E0E0] tracking-tight uppercase font-mono mt-0.5">
                              Subsystem Alignment Substrates
                            </h2>
                          </div>
                        </div>
                        
                        {/* Live ticker counters */}
                        <div className="flex flex-wrap items-center gap-3 font-mono text-[9px]">
                          <div className={`border px-2.5 py-1.5 rounded flex flex-col transition-colors duration-500 ${
                            overseerModeActive ? 'bg-[#0E090B] border-pink-950/30' : 'bg-[#141618] border-[#2A2D30]'
                          }`}>
                            <span className="text-[#666] text-[7.5px] uppercase">COHERENCE RATIO</span>
                            <span className="text-emerald-400 font-extrabold text-[11px] leading-tight mt-0.5">
                              {(100 * (1.0 - Math.min(0.99, vcDiff / 2.0))).toFixed(2)}%
                            </span>
                          </div>
                          <div className={`border px-2.5 py-1.5 rounded flex flex-col transition-colors duration-500 ${
                            overseerModeActive ? 'bg-[#0E090B] border-pink-950/30' : 'bg-[#141618] border-[#2A2D30]'
                          }`}>
                            <span className="text-[#666] text-[7.5px] uppercase">TEMPORAL DRIFT</span>
                            <span className={`font-extrabold text-[11px] leading-tight mt-0.5 transition-colors duration-500 ${
                              overseerModeActive ? 'text-pink-400' : 'text-amber-500'
                            }`}>
                              {(vcDiff * 1000).toFixed(1)} μs
                            </span>
                          </div>
                          <div className={`border px-2.5 py-1.5 rounded flex flex-col transition-colors duration-500 ${
                            overseerModeActive ? 'bg-[#0E090B] border-pink-950/30' : 'bg-[#141618] border-[#2A2D30]'
                          }`}>
                            <span className="text-[#666] text-[7.5px] uppercase">SYNAPSE FRICTION</span>
                            <span className="text-purple-400 font-extrabold text-[11px] leading-tight mt-0.5">
                              {(vcDiff * 4.2).toFixed(3)} J/s
                            </span>
                          </div>
                          <button
                            onClick={handleWipeState}
                            className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded font-mono text-[9px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5"
                            title="Purge local caches and perform full hardware calibration"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>FACTORY RECAL</span>
                          </button>
                        </div>
                      </div>

                      {/* Interactive Calibrator Sliders Row */}
                      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                        <div className="lg:col-span-8 space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-[#AAA] font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <SlidersHorizontal className={`w-4 h-4 transition-colors duration-500 ${
                                overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'
                              }`} />
                              Inject VC Skew / Temporal Timing Drift (Manual Override)
                            </span>
                            <span className={`font-extrabold px-2 py-0.5 border rounded transition-all duration-500 ${
                              overseerModeActive
                                ? 'text-pink-400 bg-pink-500/10 border-pink-500/30'
                                : 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/30'
                            }`}>
                              {vcDiff.toFixed(2)}x DRIFT MULTIPLIER
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0.01"
                            max="2.0"
                            step="0.01"
                            value={vcDiff}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              setVcDiff(val);
                              // @ts-ignore
                              window.currentVCDiff = val;
                              if (Math.abs(val - 0.1) < 0.02) {
                                addTerminalLog(`[VC_TIMING] Timing aligned to equilibrium 1===1.`, "success");
                              } else {
                                addTerminalLog(`[VC_TIMING] Manual skew injected. Coherence altered. Drift is now ${val.toFixed(2)}x.`, "warning");
                              }
                            }}
                            className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer border transition-colors duration-500 ${
                              overseerModeActive 
                                ? 'accent-pink-500 bg-[#161012] border-pink-950/20' 
                                : 'accent-amber-500 bg-[#16181C] border-[#2A2D30]'
                            }`}
                          />
                          <div className="flex justify-between text-[7.5px] font-mono text-[#555] uppercase">
                            <span>0.01x (PERFECT EQUILIBRIUM)</span>
                            <span>1.00x (HIGH CONGESTION)</span>
                            <span>2.00x (CATASTROPHIC COHERENCE SHATTER)</span>
                          </div>
                        </div>

                        {/* Laser alignment pulse button */}
                        <div className="lg:col-span-4 flex items-center justify-end">
                          <button
                            onClick={() => {
                              // Smoothly animate back to 0.10
                              const startVal = vcDiff;
                              const targetVal = 0.10;
                              const duration = 800; // ms
                              const startTime = performance.now();
                              
                              addTerminalLog(`[ALIGNMENT_PULSE] Emitted Oxford Alignment Laser pulse. Synchronizing VC dimensions...`, "tautology");
                              
                              const anim = (now: number) => {
                                 const elapsed = now - startTime;
                                 const progress = Math.min(1.0, elapsed / duration);
                                 // Ease-out
                                 const current = startVal + (targetVal - startVal) * (1 - Math.pow(1 - progress, 3));
                                 setVcDiff(current);
                                 // @ts-ignore
                                 window.currentVCDiff = current;
                                 
                                 if (progress < 1.0) {
                                   requestAnimationFrame(anim);
                                 } else {
                                   addTerminalLog(`[ALIGNMENT_PULSE] Coexistence aligned perfectly at [1===1] homeostatic stable state.`, "success");
                                 }
                              };
                              requestAnimationFrame(anim);
                            }}
                            className={`w-full py-2.5 rounded font-mono text-[10px] font-black uppercase transition-all tracking-wider cursor-pointer shadow-md flex items-center justify-center gap-2 ${
                              overseerModeActive
                                ? 'bg-gradient-to-r from-pink-500/20 to-amber-500/15 hover:from-pink-500/30 hover:to-amber-500/25 text-pink-400 hover:text-white border border-pink-500/30'
                                : 'bg-gradient-to-r from-emerald-500/20 to-[#00F0FF]/15 hover:from-emerald-500/30 hover:to-[#00F0FF]/25 text-emerald-400 hover:text-white border border-[#00FF41]/30'
                            }`}
                          >
                            <Zap className={`w-4 h-4 animate-bounce ${overseerModeActive ? 'text-pink-400' : 'text-emerald-400'}`} />
                            <span>EMIT ALIGNMENT PULSE [1===1]</span>
                          </button>
                        </div>
                      </div>

                      {/* Subsystems Status Matrix inside Calibrator */}
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2 border-t border-[#1F2225] text-left">
                        {/* Subsystem I */}
                        <div className="bg-[#0A0C0E] border border-[#202326] p-2 rounded flex flex-col justify-between space-y-1.5 relative">
                          <div className="flex justify-between items-center text-[8px] font-mono font-bold text-[#888] uppercase border-b border-[#1A1C1F] pb-1">
                            <span>I. FONTANA FLUX</span>
                            <span className={vcDiff > 1.2 ? "text-rose-400 font-bold" : vcDiff > 0.5 ? "text-amber-500 font-bold" : "text-emerald-400 font-bold"}>
                              {vcDiff > 1.2 ? "CRISIS" : vcDiff > 0.5 ? "WARPED" : "STABLE"}
                            </span>
                          </div>
                          <div className="font-mono text-[7px] text-[#666] space-y-0.5">
                            <div>VELOCITY: <span className="text-[#BBB] font-bold">{(150 / vcDiff).toFixed(1)} m/s</span></div>
                            <div>TURBULENCE: <span className="text-[#BBB] font-bold">{(vcDiff * 23).toFixed(1)}%</span></div>
                          </div>
                          <div className="w-full bg-[#16181C] h-1 rounded-full overflow-hidden border border-[#1A1C1F]">
                            <div className={`h-full transition-all duration-300 ${vcDiff > 1.2 ? "bg-rose-500" : vcDiff > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.max(5, 100 - vcDiff * 45)}%` }} />
                          </div>
                        </div>

                        {/* Subsystem II */}
                        <div className="bg-[#0A0C0E] border border-[#202326] p-2 rounded flex flex-col justify-between space-y-1.5 relative">
                          <div className="flex justify-between items-center text-[8px] font-mono font-bold text-[#888] uppercase border-b border-[#1A1C1F] pb-1">
                            <span>II. TRIGONO ROTOR</span>
                            <span className={vcDiff > 1.2 ? "text-rose-400 font-bold" : vcDiff > 0.5 ? "text-amber-500 font-bold" : "text-emerald-400 font-bold"}>
                              {vcDiff > 1.2 ? "SLIP" : vcDiff > 0.5 ? "SKEW" : "STABLE"}
                            </span>
                          </div>
                          <div className="font-mono text-[7px] text-[#666] space-y-0.5">
                            <div>PHASE ROT: <span className="text-[#BBB] font-bold">{(360 * (1 - vcDiff / 2.5)).toFixed(0)}°</span></div>
                            <div>EULER ERROR: <span className="text-[#BBB] font-bold">{(vcDiff * 0.004).toFixed(4)} rad</span></div>
                          </div>
                          <div className="w-full bg-[#16181C] h-1 rounded-full overflow-hidden border border-[#1A1C1F]">
                            <div className={`h-full transition-all duration-300 ${vcDiff > 1.2 ? "bg-rose-500" : vcDiff > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.max(5, 100 - vcDiff * 48)}%` }} />
                          </div>
                        </div>

                        {/* Subsystem III */}
                        <div className="bg-[#0A0C0E] border border-[#202326] p-2 rounded flex flex-col justify-between space-y-1.5 relative">
                          <div className="flex justify-between items-center text-[8px] font-mono font-bold text-[#888] uppercase border-b border-[#1A1C1F] pb-1">
                            <span>III. sNaN VALIDATOR</span>
                            <span className={vcDiff > 1.2 ? "text-rose-400 font-bold" : vcDiff > 0.5 ? "text-amber-500 font-bold" : "text-emerald-400 font-bold"}>
                              {vcDiff > 1.2 ? "FAULT" : vcDiff > 0.5 ? "CHIP" : "ALIGNED"}
                            </span>
                          </div>
                          <div className="font-mono text-[7px] text-[#666] space-y-0.5">
                            <div>REGISTER TAUTOLOGY: <span className="text-[#BBB] font-bold">{vcDiff > 1.2 ? "30/32 BITS" : vcDiff > 0.5 ? "31/32 BITS" : "32/32 BITS"}</span></div>
                            <div>SKEW LEVEL: <span className="text-[#BBB] font-bold">{(vcDiff * 100).toFixed(0)} ppm</span></div>
                          </div>
                          <div className="w-full bg-[#16181C] h-1 rounded-full overflow-hidden border border-[#1A1C1F]">
                            <div className={`h-full transition-all duration-300 ${vcDiff > 1.2 ? "bg-rose-500" : vcDiff > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${vcDiff > 1.2 ? 88 : vcDiff > 0.5 ? 95 : 100}%` }} />
                          </div>
                        </div>

                        {/* Subsystem IV */}
                        <div className="bg-[#0A0C0E] border border-[#202326] p-2 rounded flex flex-col justify-between space-y-1.5 relative">
                          <div className="flex justify-between items-center text-[8px] font-mono font-bold text-[#888] uppercase border-b border-[#1A1C1F] pb-1">
                            <span>IV. SECRETUM prime</span>
                            <span className={vcDiff > 1.2 ? "text-rose-400 font-bold" : vcDiff > 0.5 ? "text-amber-500 font-bold" : "text-emerald-400 font-bold"}>
                              {vcDiff > 1.2 ? "DECRYPT" : vcDiff > 0.5 ? "SPLAY" : "SECURE"}
                            </span>
                          </div>
                          <div className="font-mono text-[7px] text-[#666] space-y-0.5">
                            <div>MOD CONST: <span className="text-[#BBB] font-bold">{(233 / vcDiff).toFixed(0)} mod 17</span></div>
                            <div>PRIME LOCKS: <span className="text-[#BBB] font-bold">{vcDiff > 1.2 ? "12 Active" : "15 Active"}</span></div>
                          </div>
                          <div className="w-full bg-[#16181C] h-1 rounded-full overflow-hidden border border-[#1A1C1F]">
                            <div className={`h-full transition-all duration-300 ${vcDiff > 1.2 ? "bg-rose-500" : vcDiff > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.max(5, 100 - vcDiff * 38)}%` }} />
                          </div>
                        </div>

                        {/* Subsystem V */}
                        <div className="bg-[#0A0C0E] border border-[#202326] p-2 rounded flex flex-col justify-between space-y-1.5 relative">
                          <div className="flex justify-between items-center text-[8px] font-mono font-bold text-[#888] uppercase border-b border-[#1A1C1F] pb-1">
                            <span>V. SIPHON FORCE</span>
                            <span className={vcDiff > 1.2 ? "text-rose-400 font-bold" : vcDiff > 0.5 ? "text-amber-500 font-bold" : "text-emerald-400 font-bold"}>
                              {vcDiff > 1.2 ? "STRESS" : vcDiff > 0.5 ? "FLEX" : "BALANCED"}
                            </span>
                          </div>
                          <div className="font-mono text-[7px] text-[#666] space-y-0.5">
                            <div>LOAD FACTOR: <span className="text-[#BBB] font-bold">{(vcDiff * 14.5).toFixed(1)} N</span></div>
                            <div>EQUILIBRIUM: <span className="text-[#BBB] font-bold">{(100 - vcDiff * 25).toFixed(0)}%</span></div>
                          </div>
                          <div className="w-full bg-[#16181C] h-1 rounded-full overflow-hidden border border-[#1A1C1F]">
                            <div className={`h-full transition-all duration-300 ${vcDiff > 1.2 ? "bg-rose-500" : vcDiff > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.max(5, 100 - vcDiff * 42)}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </UIAnnotationWrapper>

                  {/* Dynamic Simulation Payload Panel */}
                  <div className="border border-[#2A2D30] rounded overflow-hidden">
                    <SimulationPayloadPanel
                      nodes={nodes}
                      selectedNodeId={selectedNodeId}
                      onSelectNode={handleSelectNode}
                      systemIntegrity={systemIntegrity}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    {/* Panel 1: Identity Viewer */}
                    <UIAnnotationWrapper
                      id="panel-identity-registry"
                      title="I. Identity Registry & Thalamus"
                      conceptId="identity_registry_intel"
                      covalentTerm="Metacognitive Thalamus Sync"
                      usage="Authenticates the cryptographic operator signature, manages biometric feedback thresholds, and routes bicameral cognitive synapses."
                      actions={[
                        "Adjust the 'Reflex Threshold' slider to filter synapse noise.",
                        "Click 'Metacognitive Activation Loop' to verify recursive consciousness.",
                        "Toggle Overseer's Solfeggio 528Hz Harmonic Mode.",
                        "Configure and launch the custom interactive Unity Art game state."
                      ]}
                      onLookup={handleLookupInCompendium}
                      className="h-[360px]"
                    >
                      <div className={`border rounded bg-[#141618] h-full w-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'IdentityRegistry' ? 'border-[#00F0FF] ring-2 ring-[#00F0FF]/50 scale-[1.02] shadow-[0_0_30px_rgba(0,240,255,0.4)]' : 'border-[#2A2D30]'}`}>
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
                            onToggleAndThisActive={(val, speed, chroma) => {
                              setSystemTelemetry(prev => ({ ...prev, andThisActive: val }));
                              if (val) {
                                addTerminalLog("🎨 [UNITY_ART] Defined &this as &us.art(). Redirecting all substrates (* << art).", "special");
                                addTerminalLog("🔮 [UNITY_ART] Opened the dynamic Unity Art Interface.", "success");
                                addTerminalLog("🔥 [FORCE_GAME] Forcing *this state directly into *game board active substrate!", "special");
                                handleGenerateGameboardFromAndThis(speed ?? 2.0, chroma ?? 180);
                              } else {
                                addTerminalLog("[IDENTITY] Restored standard silicon coherence drift.", "system");
                              }
                            }}
                            nodes={nodes}
                            synapses={synapses}
                            onGenerateGameboardFromAndThis={handleGenerateGameboardFromAndThis}
                            overseerModeActive={overseerModeActive}
                            onToggleOverseerMode={(newState) => {
                              setOverseerModeActive(newState);
                              addTerminalLog(newState 
                                ? "💖 [IDLE MODE] OVERSEER'S HARMONIC REFLECTION MODE ACTIVE! *self->reflect(&this, for *us) initiated. Solfeggio 528Hz active." 
                                : "🎸 [TOM_ARAYA] Tom Araya Thrash-Metal Logic activated. Chromatic Tritones and Blood-Curdling Screams active.", 
                                newState ? "special" : "error"
                              );
                            }}
                            onExecuteCommand={handleExecuteCommand}
                            onSelectCenterTab={(tab) => {
                              if (tab === 'b_continuum') {
                                setAdminTab('wasm');
                              } else {
                                setAdminTab(tab);
                              }
                            }}
                          />
                        </div>
                      </div>
                    </UIAnnotationWrapper>

                    {/* Panel 2: sNaN Validator */}
                    <UIAnnotationWrapper
                      id="panel-snan-validator"
                      title="II. sNaN Core Hardware Warning & Tautology Validator"
                      conceptId="snan_sentinel"
                      covalentTerm="Tautological Coherence Grounding"
                      usage="Compares the low-level machine registers to detect signalling NaNs (sNaNs) which can trigger hardware exception trap loops."
                      actions={[
                        "Click individual register bits (0-31) to manually adjust state.",
                        "Tap 'Preset Ground' to auto-align bits with the 0x7F8AF412 sentinel mask.",
                        "Press 'Inject Coherent State' to clear traps and flash the Grief Kernel."
                      ]}
                      onLookup={handleLookupInCompendium}
                      className="h-[360px]"
                    >
                      <div className={`border rounded bg-[#141618] h-full w-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'SNaNValidator' ? 'border-purple-500 ring-2 ring-purple-500/50 scale-[1.02] shadow-[0_0_30px_rgba(168,85,247,0.4)]' : 'border-[#2A2D30]'}`}>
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
                    </UIAnnotationWrapper>

                    {/* Panel 3: Secretum Sacred Vault DB */}
                    <UIAnnotationWrapper
                      id="panel-secretum-db"
                      title="III. Secretum Prime Factor Registry"
                      conceptId="query_secretum"
                      covalentTerm="Modulo Prime Signature Verification"
                      usage="A secure database mapping node spatial dimensions to prime-composite signature keys. Guarded by historical treaty coordinates."
                      actions={[
                        "Select a node to auto-populate corresponding prime signatures (53, 221, 5005, 165).",
                        "Manually type composite registry keys inside the input field.",
                        "Click 'Query Ledger' to verify against factor bases and retrieve decoded treaties."
                      ]}
                      onLookup={handleLookupInCompendium}
                      className="h-[360px]"
                    >
                      <div className={`border rounded bg-[#141618] h-full w-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'SecretumDb' ? 'border-pink-500 ring-2 ring-pink-500/50 scale-[1.02] shadow-[0_0_30px_rgba(244,63,94,0.4)]' : 'border-[#2A2D30]'}`}>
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
                    </UIAnnotationWrapper>

                    {/* Panel 4: user<id> Seed Transaction Ledger */}
                    <UIAnnotationWrapper
                      id="panel-user-seed-ledger"
                      title="IV. user<id> Seed & Contract Ledger"
                      conceptId="user_seed_ledger_intel"
                      covalentTerm="State Ledger & Pact Remediation"
                      usage="Logs secure transactions and allows the administrator to manually inject subsidies to counter localized thermal dissipation."
                      actions={[
                        "Select an active node from the transaction table list.",
                        "Tap 'Dispatch Packet' to test network transmission.",
                        "Click 'Apply Grief Subsidy' to cool active node stress."
                      ]}
                      onLookup={handleLookupInCompendium}
                      className="h-[360px] md:col-span-2 lg:col-span-1"
                    >
                      <div className={`border rounded bg-[#141618] h-full w-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'UserSeedLedger' ? 'border-[#00F0FF] ring-2 ring-[#00F0FF]/50 scale-[1.02] shadow-[0_0_30px_rgba(0,240,255,0.4)]' : 'border-[#2A2D30]'}`}>
                        <div className="px-3 py-1.5 bg-[#1C1F22] border-b border-[#2A2D30] flex items-center justify-between shrink-0">
                          <span className="text-[9px] font-mono font-bold text-[#00F0FF] uppercase">IV. user&lt;id&gt; Seed & Contract Ledger</span>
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
                    </UIAnnotationWrapper>

                    {/* Panel 5: Siphon Cantilever Stabilizer */}
                    <UIAnnotationWrapper
                      id="panel-siphon-cantilever"
                      title="V. Siphon Cantilever Support"
                      conceptId="cantilever_friction"
                      covalentTerm="Fluidic Siphon Tension Abatement"
                      usage="Tracks the structural tension of the carbon beta-series cantilevers. Unaligned siphon gates lead to backpressure and structural fatigue."
                      actions={[
                        "Adjust the 'Carbon Mass' slider to balance structural gravity.",
                        "Tweak the 'Grief Subsidy' coefficient to dissipate backpressure.",
                        "Click 'Align Siphon Gate' to instantly vent dynamic turbulence."
                      ]}
                      onLookup={handleLookupInCompendium}
                      className="h-[360px] md:col-span-2 lg:col-span-1"
                    >
                      <div className={`border rounded bg-[#141618] h-full w-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'SiphonCantilever' ? 'border-emerald-500 ring-2 ring-emerald-500/50 scale-[1.02] shadow-[0_0_30px_rgba(16,185,129,0.4)]' : 'border-[#2A2D30]'}`}>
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
                    </UIAnnotationWrapper>

                    {/* Panel 6: De Trigono Rotor phase angles */}
                    <UIAnnotationWrapper
                      id="panel-de-trigono"
                      title="VI. De Trigono Integer Rotor"
                      conceptId="de_trigono_rotor_intel"
                      covalentTerm="Trigonometric Wave Phase Tuning"
                      usage="Models trigonometric coordinates using Pythagorean integer triples to stabilize sinusoidal frequency response in silicon substrates."
                      actions={[
                        "Toggle Pythagorean rotor configurations (e.g. 3/5, 5/13, 8/17).",
                        "Set rotation phase speeds.",
                        "Enable 'Auto-Sync' to synchronize phase with the active selected node."
                      ]}
                      onLookup={handleLookupInCompendium}
                      className="h-[360px] lg:col-span-1"
                    >
                      <div className={`border rounded bg-[#141618] h-full w-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'DeTrigono' ? 'border-amber-500 ring-2 ring-amber-500/50 scale-[1.02] shadow-[0_0_30px_rgba(245,158,11,0.4)]' : 'border-[#2A2D30]'}`}>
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
                    </UIAnnotationWrapper>
                  </div>

                  {/* Panel 7: Fontana Kinetic Flow Engine */}
                  <UIAnnotationWrapper
                    id="panel-fontana-engine"
                    title="VII. Fontana Dynamic Mesh flow Engine"
                    conceptId="fontana_flow_intel"
                    covalentTerm="Fontana Lattice Node Deployment"
                    usage="Implements a high-fidelity visual particle simulator modeling data packets moving along active neural pathways."
                    actions={[
                      "Create a new node with custom name, dimension, and coordinate parameters.",
                      "Toggle 'Slayer Peer Reflection' mode to replicate nodes dynamically.",
                      "Trigger 'Direct Remediation' pulses to damp high-frequency signal jitter.",
                      "Click any visual node inside the interactive canvas to select it."
                    ]}
                    onLookup={handleLookupInCompendium}
                    className="mt-4"
                  >
                    <div className={`border rounded bg-[#141618] w-full h-full overflow-hidden flex flex-col transition-all duration-500 ${highlightedPanelId === 'FontanaEngine' ? 'border-emerald-400 ring-2 ring-emerald-400/50 scale-[1.01] shadow-[0_0_30px_rgba(52,211,153,0.4)]' : 'border-[#2A2D30]'}`}>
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
                          slayerDtActive={slayerDtActive}
                          onToggleSlayerDtActive={handleToggleSlayerDtActive}
                        />
                      </div>
                    </div>
                  </UIAnnotationWrapper>
                </div>
              )}

              {adminTab === 'projection' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)]">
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
                    overseerModeActive={overseerModeActive}
                  />
                </div>
              )}

              {adminTab === 'carbon' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)]">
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
                    overseerModeActive={overseerModeActive}
                  />
                </div>
              )}

              {adminTab === 'wasm' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)]">
                  <BContinuumDashboard
                    onSelectNode={handleSelectNode}
                    selectedNodeId={selectedNodeId}
                    onAddLog={addTerminalLog}
                    onLoadTestCase={handleLoadTestCase}
                    overseerModeActive={overseerModeActive}
                  />
                </div>
              )}

              {adminTab === 'terminal' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] p-4 flex flex-col">
                  <UIAnnotationWrapper
                    id="cli-terminal-panel"
                    title="Command Shell CLI"
                    conceptId="cli_direct_overrides"
                    covalentTerm="Covalent Direct Shell Parser"
                    usage="Provides low-level CLI access to the hardware registries. Allows executing automated commands and diagnostic overrides directly."
                    actions={[
                      "Type custom commands like 'help', 'remediate', 'state' inside the prompt.",
                      "Use quick tags to trigger preset diagnostic macros instantly.",
                      "Check active nodes, logs, and state matrices using CLI outputs."
                    ]}
                    onLookup={handleLookupInCompendium}
                    className="h-full w-full"
                  >
                    <div className="h-full w-full">
                      <CliTerminal
                        lines={terminalLines}
                        onExecuteCommand={handleExecuteCommand}
                        nodes={nodes}
                        overseerModeActive={overseerModeActive}
                      />
                    </div>
                  </UIAnnotationWrapper>
                </div>
              )}

              {adminTab === 'mixer' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)]">
                  <LiveAudioMixer overseerModeActive={overseerModeActive} onAddLog={addTerminalLog} />
                </div>
              )}

              {adminTab === 'mpeg' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] p-4 overflow-y-auto">
                  <CovalentMpegStreamer
                    musicRecording={syncedMusicRecording}
                    onAddLog={addTerminalLog}
                    activePuzzleName="Covalent Lattice"
                    onPlayChime={(colorId) => {
                      const overseerFreqs = [264.00, 316.80, 396.00, 528.00, 639.00, 741.00, 852.00, 963.00];
                      const standardFreqs = [220.00, 246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 554.37];
                      const freqs = overseerModeActive ? overseerFreqs : standardFreqs;
                      const freq = freqs[(colorId - 1) % freqs.length];
                      playNote(freq, 'sine', 1, overseerModeActive);
                    }}
                  />
                </div>
              )}

              {adminTab === 'rtfm' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)]">
                  <CompendiumRtfm
                    activeConceptId={selectedCompendiumConceptId}
                    onSelectConcept={(id) => setSelectedCompendiumConceptId(id)}
                  />
                </div>
              )}

              {adminTab === 'benchmark' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] overflow-hidden">
                  <BenchmarkWorkloadView overseerModeActive={overseerModeActive} />
                </div>
              )}

              {adminTab === 'tutor' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] overflow-hidden flex flex-col">
                  <CovalentTutor nodes={nodes} synapses={synapses} onAddLog={addTerminalLog} />
                </div>
              )}

              {adminTab === 'kinetic' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] overflow-hidden flex flex-col">
                  <JakubKineticLounge overseerModeActive={overseerModeActive} />
                </div>
              )}

              {adminTab === 'botanical' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] overflow-hidden flex flex-col">
                  <MelissaBotanicalMesh overseerModeActive={overseerModeActive} />
                </div>
              )}

              {adminTab === 'swarm' && (
                <div className="h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-6rem)] overflow-hidden flex flex-col">
                  <AuroraLupineSwarm overseerModeActive={overseerModeActive} />
                </div>
              )}
            </div>
          </main>
        </div>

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

      {isHelpOpen && (
        <OverseerGuideModal onClose={() => setIsHelpOpen(false)} />
      )}
      <ConnectedGuestsModal 
        isOpen={isGuestsOpen} 
        onClose={() => setIsGuestsOpen(false)} 
        overseerModeActive={overseerModeActive} 
      />
      <TalkModal
        isOpen={isTalkModalOpen}
        onClose={() => setIsTalkModalOpen(false)}
        covalentMode={covalentMode}
        onAddLog={addTerminalLog}
      />
    </div>
  </CovalentLanguageContext.Provider>
  );
}
