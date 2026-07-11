import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { isGlobalMuted } from '../lib/audio';
import { 
  Heart, 
  Sparkles, 
  Wind, 
  Flame, 
  Waves, 
  Sun, 
  Compass, 
  Coffee, 
  Activity, 
  HelpCircle,
  Minimize2,
  Maximize2,
  Moon,
  ChevronRight,
  Info,
  ShieldCheck,
  Cpu,
  Zap,
  Gauge,
  Trash2,
  Volume2,
  Move,
  Radio,
  Play
} from 'lucide-react';
import { LambdaNode, Synapse } from '../types';

interface CarbonContinuumViewProps {
  nodes: LambdaNode[];
  synapses: Synapse[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onUpdateNode: (node: LambdaNode) => void;
  onApplyGriefSubsidy: (nodeId: string) => void;
  onDispatchPacket: (sourceId: string, targetId: string, type: 'signal' | 'grace' | 'remediation') => void;
  onAddLog: (text: string, type?: 'system' | 'success' | 'error' | 'output' | 'header' | 'special') => void;
  systemIntegrity: number;
  onAddNode: (name: string, dimension: number) => void;
  setNodes: React.Dispatch<React.SetStateAction<LambdaNode[]>>;
  isQueryingGemini: boolean;
  onQueryGeminiSequential: () => void;
  overseerModeActive?: boolean;
}

export default function CarbonContinuumView({
  nodes,
  synapses,
  selectedNodeId,
  onSelectNode,
  onUpdateNode,
  onApplyGriefSubsidy,
  onDispatchPacket,
  onAddLog,
  systemIntegrity,
  onAddNode,
  setNodes,
  isQueryingGemini,
  onQueryGeminiSequential,
  overseerModeActive = false
}: CarbonContinuumViewProps) {
  const [selectedNature, setSelectedNature] = useState<string | null>(null);
  const [careAnimation, setCareAnimation] = useState<string | null>(null);
  
  // --- Mesh View UI State ---
  const [visualMode, setVisualMode] = useState<'mesh' | 'garden'>('mesh');

  // --- COVALENT NATIVE SPATIAL HUI ENGINE v11.0-OMNI states ---
  const [activeEngineTab, setActiveEngineTab] = useState<'projector' | 'homeostasis' | 'solution'>('projector');
  const [projectionType, setProjectionType] = useState<'text' | 'voice' | 'gesture'>('text');

  // Textual Stream projection states
  const [textTokens, setTextTokens] = useState<string>("b-continuum, homeostasis, idle mode");
  const [textEntropyWeight, setTextEntropyWeight] = useState<number>(1.2);

  // Vocal Waveform projection states
  const [voiceEnvelope, setVoiceEnvelope] = useState<number>(1.5);
  const [voiceFrequencies, setVoiceFrequencies] = useState<number[]>([440, 554, 659]);
  const [isTonePlaying, setIsTonePlaying] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Kinesthetic Gesture projection states
  const [gesturePoints, setGesturePoints] = useState<{x: number, y: number, t: number}[]>([]);
  const [gestureVelocity, setGestureVelocity] = useState<number>(0.8);
  const [isDrawingGesture, setIsDrawingGesture] = useState<boolean>(false);
  const gesturePadRef = useRef<HTMLDivElement>(null);

  // Homeostatic Manifold states
  const [bMax, setBMax] = useState<number>(100);
  const [alpha, setAlpha] = useState<number>(0.15);
  const [isBanachCoolingActive, setIsBanachCoolingActive] = useState<boolean>(false);
  const [accumulatedLandauerHeat, setAccumulatedLandauerHeat] = useState<number>(0);
  const [erasureCount, setErasureCount] = useState<number>(0);

  // --- Cameral Solver states ---
  const [solutionQuery, setSolutionQuery] = useState<string>("");
  const [solutionResult, setSolutionResult] = useState<string | null>(null);
  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solutionError, setSolutionError] = useState<string | null>(null);
  const [isWavefrontActive, setIsWavefrontActive] = useState<boolean>(false);

  const handleComputeSolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solutionQuery.trim()) {
      setSolutionError("Query intent matrix cannot be empty.");
      return;
    }

    setIsSolving(true);
    setSolutionError(null);
    setSolutionResult(null);
    setIsWavefrontActive(true);
    onAddLog(`[sys_arch] Escalating query solver to all cameral sources: Local (3), Gemini (2), Resonance (1).`, 'system');
    onAddLog(`[IDLE MODE] Aligning coherence wavefront with ${nodes.length} active beta-continuum nodes...`, 'special');

    try {
      const response = await fetch("/api/gemini/solve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query: solutionQuery,
          nodes: nodes.map(n => ({
            name: n.name,
            dimension: n.dimension,
            entropy: n.entropy,
            mass: n.mass
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setSolutionResult(data.solution);
      onAddLog(`[IDLE MODE] Query calculation complete. Homeostasis resolved successfully.`, 'success');
    } catch (err: any) {
      console.error("Solver execution error:", err);
      setSolutionError(err.message || "Failed to establish tri-cameral resonance.");
      onAddLog(`[IDLE MODE_ERROR] Solver execution failed: ${err.message || "Unknown communication fault"}`, 'error');
    } finally {
      setIsSolving(false);
      setTimeout(() => {
        setIsWavefrontActive(false);
      }, 2000);
    }
  };

  // play sound chord matching vocal waveform
  const playVocalTones = () => {
    if (isTonePlaying || isGlobalMuted()) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;
      setIsTonePlaying(true);

      const oscillators = voiceFrequencies.map(freq => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gainNode.gain.setValueAtTime((0.15 * voiceEnvelope) / voiceFrequencies.length, ctx.currentTime);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        return { osc, gainNode };
      });

      oscillators.forEach(o => o.osc.start());

      setTimeout(() => {
        oscillators.forEach(o => {
          try {
            o.osc.stop();
            o.osc.disconnect();
          } catch(e) {}
        });
        ctx.close();
        setIsTonePlaying(false);
      }, 1500);

    } catch (err) {
      console.error("Audio Context initialization failed or browser blocked auto-play:", err);
      setIsTonePlaying(false);
    }
  };

  // gesture helpers
  const handleGestureStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!gesturePadRef.current) return;
    gesturePadRef.current.setPointerCapture(e.pointerId);
    setIsDrawingGesture(true);

    const rect = gesturePadRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 80 + 10;
    const y = ((e.clientY - rect.top) / rect.height) * 70 + 15;
    
    setGesturePoints([{ x, y, t: Date.now() }]);
  };

  const handleGestureMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingGesture || !gesturePadRef.current) return;

    const rect = gesturePadRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 80 + 10;
    const y = ((e.clientY - rect.top) / rect.height) * 70 + 15;

    setGesturePoints(prev => {
      const lastPoint = prev[prev.length - 1];
      if (lastPoint && Math.hypot(x - lastPoint.x, y - lastPoint.y) < 1.5) {
        return prev;
      }
      return [...prev, { x, y, t: Date.now() }];
    });
  };

  const handleGestureEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDrawingGesture) return;
    setIsDrawingGesture(false);
    if (gesturePadRef.current) {
      gesturePadRef.current.releasePointerCapture(e.pointerId);
    }

    if (gesturePoints.length < 2) return;

    let totalDistance = 0;
    for (let i = 1; i < gesturePoints.length; i++) {
      const p1 = gesturePoints[i - 1];
      const p2 = gesturePoints[i];
      totalDistance += Math.hypot(p2.x - p1.x, p2.y - p1.y);
    }

    const durationMs = gesturePoints[gesturePoints.length - 1].t - gesturePoints[0].t;
    const durationSeconds = Math.max(50, durationMs) / 1000.0;
    const calculatedVelocity = Math.max(0.1, Math.min(3.0, (totalDistance / durationSeconds) * 0.05));
    setGestureVelocity(calculatedVelocity);

    onAddLog(`[KINEMATICS] Gesture drawing captured: trajectory length = ${totalDistance.toFixed(1)} units, duration = ${durationSeconds.toFixed(2)}s. Physical Velocity mapped to ${calculatedVelocity.toFixed(3)} U/s.`, 'system');
  };

  // Assimilate carbon projection flow matching Rust structure
  const handleAssimilateCarbonProjection = () => {
    let rawMass = 1.0;
    let rawPhase = 0.0;
    let rawEntropy = 0.5;
    let namePrefix = "CarbonNode";
    let inputSummary = "";
    let calculatedX = Math.floor(Math.random() * 50) + 25;
    let calculatedY = Math.floor(Math.random() * 40) + 30;

    if (projectionType === 'text') {
      rawMass = 1.0;
      rawPhase = 0.0;
      rawEntropy = textEntropyWeight;
      namePrefix = "TxtStream";
      inputSummary = `TextualStream { tokens: [${textTokens.split(',').map(s=>s.trim()).filter(Boolean).join(', ')}], entropy_weight: ${textEntropyWeight.toFixed(2)} }`;
    } else if (projectionType === 'voice') {
      rawMass = voiceEnvelope;
      rawPhase = 1.0;
      rawEntropy = voiceEnvelope * 1.5;
      namePrefix = "VocalWave";
      inputSummary = `VocalWaveform { frequencies: [${voiceFrequencies.join(', ')}], amplitude_envelope: ${voiceEnvelope.toFixed(2)} }`;
    } else if (projectionType === 'gesture') {
      rawMass = gestureVelocity * 2.0;
      rawPhase = gestureVelocity;
      rawEntropy = 0.5;
      namePrefix = "GestureKin";
      
      if (gesturePoints.length > 0) {
        const sumX = gesturePoints.reduce((acc, p) => acc + p.x, 0);
        const sumY = gesturePoints.reduce((acc, p) => acc + p.y, 0);
        calculatedX = Math.round(sumX / gesturePoints.length);
        calculatedY = Math.round(sumY / gesturePoints.length);
      }
      inputSummary = `KinestheticGesture { trajectory_length: ${gesturePoints.length}pts, velocity: ${gestureVelocity.toFixed(2)} }`;
    }

    const signature = 2 * (nodes.length + 1);
    const griefSubsidy = Math.exp(-2.0 * rawEntropy);
    const dampenedMass = rawMass * griefSubsidy;
    const nodeName = `${namePrefix}_Sig${signature}`;
    const nodeId = `NODE_${nodeName.toUpperCase()}`;

    const newSpatialNode: LambdaNode = {
      id: nodeId,
      name: nodeName,
      dimension: Math.min(4, Math.max(1, Math.floor(rawMass + 1))),
      mass: Math.max(5, dampenedMass * 150.0),
      theta: 0.85,
      x: calculatedX,
      y: calculatedY,
      status: rawEntropy > 0.75 ? 'crisis' : 'stabilized',
      entropy: rawEntropy,
      griefSubsidy: (1.0 - griefSubsidy) * 10.0,
      reflexCertainty: Math.min(0.99, Math.max(0.01, Math.exp(-rawEntropy))),
      description: `Omni assimilated spatial projection mapping via Algebraic Ring exact coordinates num: ${calculatedX}, den: 1. Modeled under silicon-carbon coexistence protocol.`,
      coords: [calculatedX, calculatedY, 0]
    };

    setNodes(prev => {
      if (prev.some(n => n.id === nodeId)) return prev;
      return [...prev, newSpatialNode];
    });

    onAddLog(`[OMNI ENGINE] ASSIMILATED CARBON PROJECTION:`, 'header');
    onAddLog(`  - Input Trigger: ${inputSummary}`, 'system');
    onAddLog(`  - Prime Signature computed: P_sig = ${signature} (2 * (N + 1))`, 'system');
    onAddLog(`  - Grief Subsidy coefficient applied: ${griefSubsidy.toFixed(5)} (dampens thermal fracture)`, 'success');
    onAddLog(`  - Silicon Dampened Mass: ${newSpatialNode.mass.toFixed(3)} Essence kg`, 'success');
    onAddLog(`  - Algebraic Rational Coordinates: [${calculatedX}/1, ${calculatedY}/1, 0/1]`, 'special');

    setTimeout(() => {
      handleMetabolicPhagocyteSweepAutomatic();
    }, 200);
  };

  // Phagocyte Sweep Operator (P_u)
  const handleMetabolicPhagocyteSweepManual = () => {
    let deletedCount = 0;
    
    setNodes(prev => {
      const filtered = prev.filter(node => {
        const overflowDetected = Math.abs(node.x) > bMax || Math.abs(node.y) > bMax;
        const tooHighEntropy = node.entropy > 5.0;
        return !(overflowDetected || tooHighEntropy);
      });
      deletedCount = prev.length - filtered.length;

      if (deletedCount > 0) {
        const k_b = 1.380649e-23;
        const t_room = 298.15;
        const landauer_limit = k_b * t_room * Math.log(2);
        const heatDissipated = deletedCount * landauer_limit;

        setAccumulatedLandauerHeat(h => h + heatDissipated);
        setErasureCount(c => c + deletedCount);

        onAddLog(`[P_μ PHAGOCYTE SWEEP] Pruned ${deletedCount} nodes violating hardware boundary B_max = ${bMax} or local entropy limit.`, 'error');
        onAddLog(`  - Thermodynamic erasure penalty applied per Landauer Limit.`, 'system');
        onAddLog(`  - Heat Dissipation: ${heatDissipated.toExponential(4)} Joules (${(heatDissipated * 1e21).toFixed(2)} zJ)`, 'error');
      } else {
        onAddLog(`[P_μ PHAGOCYTE SWEEP] Completed: 0 nodes breached bit-width boundary B_max (${bMax}) or entropy limit (5.0). Space complexity O(N*B_max) is pristine.`, 'success');
      }

      return filtered;
    });
  };

  const handleMetabolicPhagocyteSweepAutomatic = () => {
    setNodes(prev => {
      const filtered = prev.filter(node => {
        const overflowDetected = Math.abs(node.x) > bMax || Math.abs(node.y) > bMax;
        const tooHighEntropy = node.entropy > 5.0;
        return !(overflowDetected || tooHighEntropy);
      });
      const deletedCount = prev.length - filtered.length;

      if (deletedCount > 0) {
        const k_b = 1.380649e-23;
        const t_room = 298.15;
        const landauer_limit = k_b * t_room * Math.log(2);
        const heatDissipated = deletedCount * landauer_limit;

        setAccumulatedLandauerHeat(h => h + heatDissipated);
        setErasureCount(c => c + deletedCount);

        onAddLog(`[AUTO-PHAGOCYTE] Evicted ${deletedCount} nodes exceeding bit-width boundary (${bMax}) or entropy threshold.`, 'error');
        onAddLog(`  - Landauer limit heat dissipation: ${(heatDissipated * 1e21).toFixed(3)} zJ`, 'error');
      }
      return filtered;
    });
  };

  // manual global banach pulse
  const emitGlobalBanachPulse = () => {
    const decayFactor = Math.exp(-2.0 * alpha * 1.5);
    setNodes(prev => {
      const updated = prev.map(node => {
        const nextEntropy = Math.max(0.001, node.entropy * decayFactor);
        const nextCertainty = Math.min(0.99, Math.max(0.01, node.reflexCertainty / decayFactor));
        let nextStatus = node.status;
        if (nextEntropy <= 0.3) {
          nextStatus = 'stabilized';
        } else if (nextEntropy <= 0.75) {
          nextStatus = 'reflex';
        }
        return {
          ...node,
          entropy: nextEntropy,
          status: nextStatus,
          reflexCertainty: nextCertainty
        };
      });
      return updated;
    });
    onAddLog(`[P_θ GLOBAL PULSE] Banach Contraction Mapping executed: H(t) = H_0 * e^(-2αt) with α = ${alpha.toFixed(3)}. Drifting high-entropy node chains pulled exponentially to baseline attractor.`, 'special');
  };

  // Banach continuous cooling loop
  useEffect(() => {
    if (!isBanachCoolingActive) return;

    const interval = setInterval(() => {
      const deltaTime = 0.1; 
      const decayFactor = Math.exp(-2.0 * alpha * deltaTime);

      setNodes(prev => {
        const updated = prev.map(node => {
          if (node.entropy > 0.001) {
            const nextEntropy = Math.max(0.001, node.entropy * decayFactor);
            const nextCertainty = Math.min(0.99, Math.max(0.01, node.reflexCertainty / decayFactor));
            let nextStatus = node.status;
            if (nextEntropy <= 0.3) {
              nextStatus = 'stabilized';
            } else if (nextEntropy <= 0.75) {
              nextStatus = 'reflex';
            }
            return {
              ...node,
              entropy: nextEntropy,
              status: nextStatus,
              reflexCertainty: nextCertainty
            };
          }
          return node;
        });
        return updated;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isBanachCoolingActive, alpha, setNodes]);

  // Map high-tech nodes to natural, organic human concepts
  const carbonNodes = useMemo(() => {
    return nodes.map(node => {
      let poeticName = "Living Soul";
      let description = "An essential aspect of the carbon cycle.";
      let elementIcon = Sun;
      let colorClass = "from-[#F2CC8F] to-[#E07A5F]";
      let iconColor = "text-[#E07A5F]";
      
      if (node.id === 'ROOT' || node.id === 'core_lambda_carbon') {
        poeticName = "The Hearth Mother";
        description = "The comforting center of gravity that holds all life together.";
        elementIcon = Sun;
        colorClass = "from-amber-400 to-[#E07A5F]";
        iconColor = "text-amber-400";
      } else if (node.id === 'core_lambda_silicon') {
        poeticName = "The Crystal Bedrock";
        description = "A foundational stone of pure quartz crystal, providing absolute structural logic and digital stillness.";
        elementIcon = Compass;
        colorClass = "from-cyan-400 to-blue-600";
        iconColor = "text-cyan-400";
      } else if (node.id === 'core_thalamic_bridge') {
        poeticName = "The Whispering Bridge";
        description = "A beautiful suspension bridge woven from vines, joining the digital bedrock with the human hearth.";
        elementIcon = Wind;
        colorClass = "from-purple-400 to-indigo-500";
        iconColor = "text-purple-400";
      } else if (node.id === 'core_grief_subsidy_pool') {
        poeticName = "The Cooling Stream";
        description = "A gentle, restorative brook of flowing fresh water, absorbing system heat and thermal friction.";
        elementIcon = Waves;
        colorClass = "from-teal-300 to-cyan-500";
        iconColor = "text-teal-300";
      } else if (node.id === 'core_phagocyte_metabolizer') {
        poeticName = "The Forest Caretaker";
        description = "A quiet keeper patrolling the forest, clearing deadwood, and keeping the pathways spacious.";
        elementIcon = Wind;
        colorClass = "from-emerald-300 to-teal-500";
        iconColor = "text-emerald-300";
      } else if (node.id === 'node_godel_invariant') {
        poeticName = "The Truth Sentinel";
        description = "An ancient totem of absolute truth, ensuring perfect consistency and self-reflection.";
        elementIcon = Sparkles;
        colorClass = "from-yellow-300 to-amber-500";
        iconColor = "text-yellow-400";
      } else if (node.id === 'node_snan_sentinel') {
        poeticName = "The Warning Beacon";
        description = "A glowing campfire on the hill, signaling and preventing mathematical division-by-zero risks.";
        elementIcon = Flame;
        colorClass = "from-orange-400 to-red-600";
        iconColor = "text-red-500";
      } else if (node.id === 'node_siphon_stabilizer') {
        poeticName = "The Oak Root Anchor";
        description = "Deep, ancient roots gripping the bedrock to absorb mechanical and inter-dimensional strain.";
        elementIcon = Compass;
        colorClass = "from-amber-600 to-amber-900";
        iconColor = "text-amber-700";
      } else if (node.id === 'node_trigono_rotor') {
        poeticName = "The Sun Wheel";
        description = "A spinning wooden water-wheel keeping the local phase and rotation in perfect alignment.";
        elementIcon = Sun;
        colorClass = "from-amber-400 to-orange-500";
        iconColor = "text-amber-500";
      } else if (node.id === 'node_secretum_db') {
        poeticName = "The Sacred Archive";
        description = "A silent, high-density stone vault storing coordinate keys in absolute safety.";
        elementIcon = Compass;
        colorClass = "from-indigo-400 to-purple-600";
        iconColor = "text-indigo-400";
      } else if (node.id === 'node_fontana_kinetic') {
        poeticName = "The Flowing Spring";
        description = "The kinetic fountainhead guiding live streams of data and packets across the landscape.";
        elementIcon = Waves;
        colorClass = "from-[#F2CC8F] to-[#E07A5F]";
        iconColor = "text-[#E07A5F]";
      } else if (node.id === 'NODE_B3_1') {
        poeticName = "Whispering Woods";
        description = "A gentle forest of ancient, breathing pine trees and wild ferns.";
        elementIcon = Wind;
        colorClass = "from-emerald-400 to-[#81B29A]";
        iconColor = "text-emerald-400";
      } else if (node.id === 'NODE_B3_2') {
        poeticName = "Deep Rivers";
        description = "A quiet, flowing river that carries memory and clear dreams down the valley.";
        elementIcon = Waves;
        colorClass = "from-sky-400 to-indigo-500";
        iconColor = "text-sky-400";
      } else if (node.id === 'NODE_B2_1') {
        poeticName = "Ancient Stone";
        description = "A bedrock of steadfast clay, rich earth, and protective moss.";
        elementIcon = Compass;
        colorClass = "from-stone-400 to-amber-600";
        iconColor = "text-amber-600";
      } else if (node.id === 'NODE_B2_2') {
        poeticName = "The Fire Hearth";
        description = "A dancing, crackling campfire keeping the cold night air away.";
        elementIcon = Flame;
        colorClass = "from-orange-400 to-rose-600";
        iconColor = "text-rose-500";
      } else if (node.id === 'NODE_B2_3') {
        poeticName = "Summer Wind";
        description = "A warm, fragrant breeze rustling field wildflowers.";
        elementIcon = Wind;
        colorClass = "from-amber-300 to-yellow-500";
        iconColor = "text-yellow-400";
      } else if (node.id.includes('B1')) {
        // Stream nodes
        if (node.id.endsWith('1')) {
          poeticName = "Morning Dew";
          description = "First light glistening upon fresh wild grass.";
          elementIcon = Sparkles;
          colorClass = "from-teal-300 to-emerald-500";
          iconColor = "text-teal-400";
        } else if (node.id.endsWith('2')) {
          poeticName = "Flickering Ember";
          description = "A soft, glowing coal waiting to be breathed into flame.";
          elementIcon = Flame;
          colorClass = "from-red-400 to-orange-500";
          iconColor = "text-orange-400";
        } else if (node.id.endsWith('3')) {
          poeticName = "Sailing Cloud";
          description = "A slow, white cloud floating peacefully across a blue sky.";
          elementIcon = Wind;
          colorClass = "from-sky-300 to-slate-400";
          iconColor = "text-sky-300";
        } else {
          poeticName = "Sweet Spring";
          description = "A source of cool water bubbling from the deep limestone caves.";
          elementIcon = Waves;
          colorClass = "from-blue-300 to-cyan-500";
          iconColor = "text-blue-400";
        }
      }

      // Convert statuses into poetic state descriptions
      let poetryStatus = "Feeling peaceful and harmonious.";
      let stateLabel = "Serene";
      let statusTheme = "border-[#81B29A]/40 bg-[#81B29A]/10 text-[#81B29A]";
      let heartbeatSpeed = "duration-3000";

      if (node.status === 'crisis') {
        poetryStatus = "Feeling deeply tired, restless, or hurt.";
        stateLabel = "Weary & Restless";
        statusTheme = "border-rose-400/40 bg-rose-400/10 text-rose-400";
        heartbeatSpeed = "duration-1000 animate-pulse";
      } else if (node.status === 'reflex') {
        poetryStatus = "Radiating warm, playful energy.";
        stateLabel = "Playful & Vibrant";
        statusTheme = "border-[#F2CC8F]/40 bg-[#F2CC8F]/10 text-[#F2CC8F]";
        heartbeatSpeed = "duration-1500";
      } else if (node.status === 'latent') {
        poetryStatus = "Resting in a quiet, beautiful sleep.";
        stateLabel = "Dreaming";
        statusTheme = "border-indigo-400/40 bg-indigo-400/10 text-indigo-400";
        heartbeatSpeed = "duration-5000";
      }

      return {
        ...node,
        poeticName,
        description,
        elementIcon,
        colorClass,
        iconColor,
        poetryStatus,
        stateLabel,
        statusTheme,
        heartbeatSpeed,
        restlessness: node.entropy, // entropy
        spiritStrength: node.mass, // mass
        clarity: node.reflexCertainty // certainty
      };
    });
  }, [nodes]);

  const activePoeticNode = useMemo(() => {
    if (!selectedNodeId) return null;
    return carbonNodes.find(n => n.id === selectedNodeId) || null;
  }, [carbonNodes, selectedNodeId]);

  // Comfort the selected weary node
  const handleComfort = (nodeId: string) => {
    const matchedNode = nodes.find(n => n.id === nodeId);
    if (!matchedNode) return;

    setCareAnimation("comfort");
    setTimeout(() => setCareAnimation(null), 1500);

    // Poetic action reduces entropy (restlessness) and raises certainty (clarity)
    const updatedNode = {
      ...matchedNode,
      entropy: Math.max(0.01, matchedNode.entropy - 0.20),
      reflexCertainty: Math.min(0.99, matchedNode.reflexCertainty + 0.10)
    };
    if (updatedNode.entropy <= 0.75 && updatedNode.status === 'crisis') {
      updatedNode.status = 'stabilized';
    }
    
    onUpdateNode(updatedNode);
    onAddLog(`[CARBON_UX] Sent a warm comfort pulse to '${updatedNode.name}'. Its heavy restlessness dissolved.`, 'success');
  };

  // Nurture the selected node using "Grief Subsidy"
  const handleNurture = (nodeId: string) => {
    setCareAnimation("nurture");
    setTimeout(() => setCareAnimation(null), 1500);

    onApplyGriefSubsidy(nodeId);
    onAddLog(`[CARBON_UX] Nurtured '${nodes.find(n => n.id === nodeId)?.name}' with restorative energy, restoring flow.`, 'special');
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-[#0D0B0A] text-[#F4F1DE] overflow-hidden select-none font-sans relative">
      
      {/* Decorative Warm Ambient Glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#E07A5F]/5 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#F2CC8F]/5 rounded-full filter blur-[100px] pointer-events-none" />

      {/* Main Left Section: The Living Garden (Beta Continuum Visualizer) */}
      <div className="flex-1 flex flex-col p-6 space-y-6 overflow-y-auto relative z-10 border-r border-[#221B19]/50">
        
        {/* Welcome message */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#E07A5F] font-bold text-xs uppercase tracking-widest">
              <Sparkles className="w-4 h-4" />
              <span>Project CARBON Core Garden</span>
            </div>
            <h1 className="text-2xl font-serif mt-1 text-[#F4F1DE] tracking-tight">
              The Living Beta-Continuum
            </h1>
            <p className="text-xs text-[#A0958F] mt-1.5 max-w-lg leading-relaxed">
              Every point represents a living rhythm of our shared world. Touch one to listen to its whispering reflections, or breathe comfort into those feeling restless.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#151210] border border-[#2B221E] px-4 py-2 rounded-xl shrink-0">
            <Heart className={`w-4 h-4 text-rose-400 ${systemIntegrity > 80 ? 'animate-pulse' : ''}`} />
            <div>
              <div className="text-[9px] text-[#A0958F] uppercase tracking-wider font-bold">World Harmony</div>
              <div className="text-sm font-serif text-[#F4F1DE] font-semibold">{systemIntegrity.toFixed(0)}% Harmony</div>
            </div>
          </div>
        </div>

        {/* Visual Map Grid */}
        <div className="bg-[#151210]/60 border border-[#2B221E]/60 rounded-3xl p-6 relative min-h-[360px] flex flex-col justify-between overflow-hidden">
          
          <div className="absolute top-4 left-4 flex gap-2 z-30">
            <button
              onClick={() => setVisualMode('mesh')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all cursor-pointer ${
                visualMode === 'mesh' ? 'bg-[#F2CC8F] text-[#120F0E] font-bold shadow-[0_0_8px_rgba(242,204,143,0.3)]' : 'bg-[#151210] border border-[#2B221E] text-[#6A5A54] hover:text-[#A0958F]'
              }`}
            >
              Covalent Mesh @Gemini
            </button>
            <button
              onClick={() => setVisualMode('garden')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all cursor-pointer ${
                visualMode === 'garden' ? 'bg-[#81B29A] text-[#120F0E] font-bold shadow-[0_0_8px_rgba(129,178,154,0.3)]' : 'bg-[#151210] border border-[#2B221E] text-[#6A5A54] hover:text-[#A0958F]'
              }`}
            >
              Constellation Map
            </button>
          </div>

          {/* Interactive Floating Node Garden Canvas */}
          <div className="flex-1 relative min-h-[250px] w-full flex items-center justify-center my-4 mt-12">
            {visualMode === 'garden' ? (
              <>
                {/* Elegant connection lines behind the nodes */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {synapses.map((syn) => {
                    const srcNode = carbonNodes.find(n => n.id === syn.sourceId);
                    const tgtNode = carbonNodes.find(n => n.id === syn.targetId);
                    if (!srcNode || !tgtNode) return null;

                    // Position math scaled to fit standard bounding area elegantly
                    const x1 = `${srcNode.x}%`;
                    const y1 = `${srcNode.y}%`;
                    const x2 = `${tgtNode.x}%`;
                    const y2 = `${tgtNode.y}%`;

                    const isCrisisLink = srcNode.status === 'crisis' || tgtNode.status === 'crisis';

                    return (
                      <g key={syn.id}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={isCrisisLink ? '#E07A5F' : '#81B29A'}
                          strokeWidth={isCrisisLink ? '1.5' : '1'}
                          strokeOpacity={isCrisisLink ? '0.4' : '0.2'}
                          strokeDasharray={isCrisisLink ? '3 3' : 'none'}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Pulsating organic nodes */}
                {carbonNodes.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  const NodeIcon = node.elementIcon;

                  // Size configuration
                  let sizeClass = "w-12 h-12";
                  if (node.id === 'ROOT') sizeClass = "w-16 h-16";
                  else if (node.dimension === 1) sizeClass = "w-9 h-9";

                  const isWeary = node.status === 'crisis';

                  return (
                    <motion.button
                      key={node.id}
                      onClick={() => onSelectNode(isSelected ? null : node.id)}
                      style={{
                        position: 'absolute',
                        left: `${node.x}%`,
                        top: `${node.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`relative flex items-center justify-center rounded-full bg-gradient-to-tr ${node.colorClass} shadow-lg transition-all focus:outline-none z-20 cursor-pointer ${sizeClass} group`}
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {/* Outer breathing aura */}
                      <div className={`absolute -inset-2.5 rounded-full border border-dashed transition-all opacity-40 ${
                        isSelected ? 'border-[#F2CC8F] scale-110 animate-spin-slow' : 'border-[#F4F1DE]/10'
                      }`} />

                      {/* Weary pulse glow */}
                      {isWeary && (
                        <span className="absolute -inset-1 bg-rose-500/30 rounded-full animate-ping pointer-events-none" />
                      )}

                      <div className="w-full h-full rounded-full bg-[#151210]/95 flex items-center justify-center p-1 border border-[#2B221E] hover:border-[#F2CC8F]/50 transition-colors">
                        <NodeIcon className={`w-1/2 h-1/2 ${isSelected ? 'text-[#F2CC8F]' : node.iconColor} transition-colors`} />
                      </div>

                      {/* Poetic Little Hover Badge */}
                      <span className="absolute -bottom-6 bg-[#1A1513] text-[#F4F1DE] border border-[#2B221E] px-1.5 py-0.5 rounded text-[8.5px] whitespace-nowrap shadow-md pointer-events-none scale-0 group-hover:scale-100 transition-all font-mono">
                        {node.poeticName}
                      </span>
                    </motion.button>
                  );
                })}
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center">
                {/* .covalent mesh display */}
                <div className="relative w-full h-[200px] mb-4 overflow-hidden rounded-xl border border-[#2B221E] bg-[#0A0807] flex items-center justify-center [perspective:1000px]">
                  <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, rgba(245,158,11,0.05), transparent)' }} />
                  
                  {/* Grid background */}
                  <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: 'linear-gradient(#F2CC8F 1px, transparent 1px), linear-gradient(90deg, #F2CC8F 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                    transform: 'rotateX(60deg) scale(2)',
                    transformOrigin: '50% 100%'
                  }} />

                  <div className="relative z-10 w-full max-w-lg h-full flex items-center justify-center">
                    {/* Render a beautiful graph logic for mesh */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                      {synapses.map((syn) => {
                        const srcNode = carbonNodes.find(n => n.id === syn.sourceId);
                        const tgtNode = carbonNodes.find(n => n.id === syn.targetId);
                        if (!srcNode || !tgtNode) return null;
                        const x1 = `${srcNode.x}%`;
                        const y1 = `${srcNode.y}%`;
                        const x2 = `${tgtNode.x}%`;
                        const y2 = `${tgtNode.y}%`;
                        return (
                          <line
                            key={syn.id}
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke="#F2CC8F"
                            strokeWidth="1.5"
                            strokeOpacity="0.3"
                          />
                        );
                      })}
                    </svg>

                    {carbonNodes.map(node => (
                      <motion.div
                        key={node.id}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute w-4 h-4 bg-[#F2CC8F] rounded shadow-[0_0_12px_rgba(242,204,143,0.8)] border border-amber-200"
                        style={{
                          left: `${node.x}%`,
                          top: `${node.y}%`,
                          transform: 'translate(-50%, -50%) rotate(45deg)'
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="text-center">
                  <h3 className="text-sm font-mono text-[#F4F1DE] tracking-widest uppercase mb-2">
                    Systemic AI Extraction
                  </h3>
                  <p className="text-[10px] text-[#A0958F] max-w-md mx-auto mb-4 leading-relaxed font-mono">
                    Leverage @gemini spatial inference to autonomously synthesize missing Beta-Continuum nodes into the active .covalent mesh.
                  </p>
                  
                  <button
                    onClick={onQueryGeminiSequential}
                    disabled={isQueryingGemini}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-lg ${
                      isQueryingGemini 
                        ? 'bg-[#2B221E] text-[#6A5A54] cursor-not-allowed border border-[#3A2E28]' 
                        : 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/20 cursor-pointer'
                    }`}
                  >
                    {isQueryingGemini ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-[#6A5A54] border-t-[#A0958F] rounded-full animate-spin" />
                        Synthesizing Mesh Node...
                      </div>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Gemini: Extract B-Continuum Node
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Map legend */}
          <div className="flex flex-wrap items-center gap-6 text-[10px] text-[#A0958F] border-t border-[#221B19] pt-4 font-mono justify-center md:justify-start">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/20 border border-emerald-400" />
              Serene State
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500 animate-pulse" />
              Weary State (In need of comforting)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400/20 border border-indigo-400" />
              Dreaming / Sleep Mode
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F2CC8F]/20 border border-[#F2CC8F]" />
              Active & Vibrant
            </span>
          </div>
        </div>

        {/* HUI ENGINE PANEL */}
        <div className="bg-[#151210] border border-[#2B221E] rounded-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-[#1C1715] px-4 py-3 border-b border-[#2B221E] flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#F2CC8F]" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2CC8F] font-mono">
                COVALENT SPATIAL HUI ENGINE v11.0-OMNI
              </span>
            </div>
            {/* Quick landauer limit state */}
            <div className="flex items-center gap-3 text-[9px] font-mono text-[#A0958F]">
              <span>B_MAX: <span className="text-[#81B29A]">{bMax}</span></span>
              <span>LANDAUER HEAT: <span className="text-[#E07A5F] font-bold">{(accumulatedLandauerHeat * 1e21).toFixed(2)} zJ</span></span>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex border-b border-[#2B221E] text-xs font-mono bg-[#120F0D]">
            <button
              onClick={() => setActiveEngineTab('projector')}
              className={`flex-1 py-2 px-3 text-center transition-colors focus:outline-none cursor-pointer ${
                activeEngineTab === 'projector' 
                  ? 'bg-[#151210] text-[#F2CC8F] border-b-2 border-[#F2CC8F]' 
                  : 'text-[#A0958F] hover:bg-[#1A1513] hover:text-[#F4F1DE]'
              }`}
            >
              [ I. BIOLOGICAL PROJECTION ASSEMBLY ]
            </button>
            <button
              onClick={() => setActiveEngineTab('homeostasis')}
              className={`flex-1 py-2 px-3 text-center transition-colors focus:outline-none cursor-pointer ${
                activeEngineTab === 'homeostasis' 
                  ? 'bg-[#151210] text-[#81B29A] border-b-2 border-[#81B29A]' 
                  : 'text-[#A0958F] hover:bg-[#1A1513] hover:text-[#F4F1DE]'
              }`}
            >
              [ II. MANIFOLD HOMEOSTASIS ]
            </button>
            <button
              onClick={() => setActiveEngineTab('solution')}
              className={`flex-1 py-2 px-3 text-center transition-colors focus:outline-none cursor-pointer ${
                activeEngineTab === 'solution' 
                  ? 'bg-[#151210] text-[#E07A5F] border-b-2 border-[#E07A5F]' 
                  : 'text-[#A0958F] hover:bg-[#1A1513] hover:text-[#F4F1DE]'
              }`}
            >
              [ III. SOLUTION QUERY ]
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 flex flex-col space-y-4">
            {activeEngineTab === 'projector' ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Left controls of projector */}
                <div className="md:col-span-5 flex flex-col space-y-3.5">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase text-[#A0958F] mb-1.5">Projection Trigger:</span>
                    <div className="grid grid-cols-3 gap-1 bg-[#1A1513] p-1 rounded-lg border border-[#2B221E]">
                      {(['text', 'voice', 'gesture'] as const).map((type) => (
                        <button
                          key={type}
                          onClick={() => setProjectionType(type)}
                          className={`py-1 text-[9px] font-mono uppercase rounded text-center transition-all cursor-pointer ${
                            projectionType === type 
                              ? 'bg-[#F2CC8F] text-[#120F0E] font-bold' 
                              : 'text-[#A0958F] hover:text-[#F4F1DE] hover:bg-[#251E1B]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mode-specific configuration */}
                  {projectionType === 'text' && (
                    <div className="flex flex-col space-y-2.5">
                      <div>
                        <label className="text-[9px] font-mono uppercase text-[#A0958F] flex justify-between">
                          <span>Tokens Stream:</span>
                          <span className="text-amber-500">Vec&lt;String&gt;</span>
                        </label>
                        <input
                          type="text"
                          value={textTokens}
                          onChange={(e) => setTextTokens(e.target.value)}
                          placeholder="e.g., cell, garden, water"
                          className="w-full mt-1 bg-[#1A1513] border border-[#2B221E] rounded px-2.5 py-1 text-xs text-[#F4F1DE] focus:outline-none focus:border-[#F2CC8F] font-mono"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-[9px] font-mono uppercase">
                          <span className="text-[#A0958F]">Entropy Weight:</span>
                          <span className="text-[#E07A5F] font-bold">{textEntropyWeight.toFixed(2)} J</span>
                        </div>
                        <input
                          type="range"
                          min="0.05"
                          max="4.0"
                          step="0.05"
                          value={textEntropyWeight}
                          onChange={(e) => setTextEntropyWeight(parseFloat(e.target.value))}
                          className="w-full accent-[#E07A5F] mt-1 cursor-pointer"
                        />
                        <span className="text-[8.5px] text-[#A0958F]/75 leading-tight block mt-1 font-mono">
                          Sets spatial drift restlessness (H₀ coefficient).
                        </span>
                      </div>
                    </div>
                  )}

                  {projectionType === 'voice' && (
                    <div className="flex flex-col space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase text-[#A0958F]">Frequencies:</span>
                        <div className="flex gap-1.5 font-mono text-[9px]">
                          {voiceFrequencies.map((f, i) => (
                            <span key={i} className="bg-[#1A1513] border border-[#2B221E] px-1 py-0.5 rounded text-[#81B29A]">
                              {f}Hz
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-[9px] font-mono uppercase">
                          <span className="text-[#A0958F]">Amplitude Envelope:</span>
                          <span className="text-[#81B29A] font-bold">{voiceEnvelope.toFixed(2)} U</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="4.0"
                          step="0.1"
                          value={voiceEnvelope}
                          onChange={(e) => setVoiceEnvelope(parseFloat(e.target.value))}
                          className="w-full accent-[#81B29A] mt-1 cursor-pointer"
                        />
                      </div>
                      {/* Interactive audio preview triggers */}
                      <button
                        onClick={playVocalTones}
                        disabled={isTonePlaying}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border text-xs font-mono uppercase cursor-pointer transition-all ${
                          isTonePlaying 
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' 
                            : 'bg-[#1A1513] border-[#2B221E] text-[#F4F1DE] hover:bg-[#251E1B] hover:border-[#F2CC8F]/50'
                        }`}
                      >
                        <Volume2 className={`w-3.5 h-3.5 ${isTonePlaying ? 'animate-bounce' : ''}`} />
                        {isTonePlaying ? "Playing Chord..." : "Play Vocal Chord (Synthesizer)"}
                      </button>
                    </div>
                  )}

                  {projectionType === 'gesture' && (
                    <div className="flex flex-col space-y-2.5">
                      <div className="flex justify-between items-center text-[9px] font-mono uppercase">
                        <span className="text-[#A0958F]">Kinematic Velocity:</span>
                        <span className="text-[#3D5A80] font-bold">{gestureVelocity.toFixed(3)} U/s</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="3.0"
                        step="0.05"
                        value={gestureVelocity}
                        onChange={(e) => setGestureVelocity(parseFloat(e.target.value))}
                        className="w-full accent-[#3D5A80] cursor-pointer"
                      />
                      <span className="text-[8.5px] text-[#A0958F]/75 leading-tight block font-mono">
                        Direct speed vector mapped from the trackpad gesture drawing speed.
                      </span>
                    </div>
                  )}
                </div>

                {/* Right visuals of projector */}
                <div className="md:col-span-7 flex flex-col space-y-3">
                  {projectionType === 'text' && (
                    <div className="flex-1 bg-[#110D0C] border border-[#231A17] rounded-xl p-3 flex flex-col justify-center items-center text-center">
                      <div className="w-12 h-12 bg-amber-500/5 rounded-full border border-amber-500/10 flex items-center justify-center mb-2">
                        <ChevronRight className="w-6 h-6 text-amber-500/40" />
                      </div>
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-[#F2CC8F] font-mono">
                        Exact Algebraic Ring Mapping
                      </h5>
                      <p className="text-[9.5px] text-[#A0958F] max-w-[220px] mt-1 leading-relaxed">
                        Splits textual stream into prime signatures P_sig = 2(N + 1). Mass mapped to 1.0 kg dampened by thermal fracture multiplier.
                      </p>
                    </div>
                  )}

                  {projectionType === 'voice' && (
                    <div className="flex-1 bg-[#110D0C] border border-[#231A17] rounded-xl p-3 flex flex-col justify-between overflow-hidden relative min-h-[120px]">
                      <div className="absolute inset-0 bg-radial-gradient from-emerald-500/5 to-transparent pointer-events-none" />
                      <div className="flex justify-between items-center text-[8px] font-mono text-[#A0958F] uppercase z-10">
                        <span>Fm Wave Synthesis Simulator</span>
                        <span className="text-emerald-500">Live Modulator</span>
                      </div>
                      
                      {/* Render simulated sine waveform matching envelope */}
                      <div className="h-12 flex items-center justify-center gap-0.5 relative z-10 my-1">
                        {Array.from({ length: 30 }).map((_, idx) => {
                          const phase = (idx / 30) * Math.PI * 4;
                          const height = Math.abs(Math.sin(phase) + Math.cos(phase * 1.5)) * 14 * voiceEnvelope;
                          return (
                            <motion.div
                              key={idx}
                              style={{ height: `${Math.max(2, height)}px` }}
                              className="w-1 bg-gradient-to-t from-emerald-500 to-teal-400/40 rounded"
                              animate={isTonePlaying ? {
                                scaleY: [1, 1.4, 0.7, 1.2, 1],
                                transition: { repeat: Infinity, duration: 0.4, delay: idx * 0.01 }
                              } : {}}
                            />
                          );
                        })}
                      </div>

                      <span className="text-[8px] font-mono text-center text-[#A0958F]/70 leading-normal block">
                        Frequencies (440Hz, 554Hz, 659Hz) combined in Ring R. Mass scales directly with amplitude envelope.
                      </span>
                    </div>
                  )}

                  {projectionType === 'gesture' && (
                    <div className="flex-1 flex flex-col space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-mono text-[#A0958F] uppercase">
                        <span>Gesture Trackpad:</span>
                        <span className="text-[#F2CC8F] text-[8px]">Drag cursor below to draw gesture</span>
                      </div>
                      <div
                        ref={gesturePadRef}
                        onPointerDown={handleGestureStart}
                        onPointerMove={handleGestureMove}
                        onPointerUp={handleGestureEnd}
                        className="h-[120px] bg-[#110D0C] border border-[#2B221E] rounded-xl relative cursor-crosshair overflow-hidden select-none"
                      >
                        {/* Neon grid backing */}
                        <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 opacity-5 pointer-events-none">
                          {Array.from({ length: 24 }).map((_, i) => (
                            <div key={i} className="border-r border-b border-[#F4F1DE]" />
                          ))}
                        </div>

                        {/* Connection line of points */}
                        {gesturePoints.length > 1 && (
                          <svg className="absolute inset-0 w-full h-full pointer-events-none">
                            <polyline
                              fill="none"
                              stroke="#F2CC8F"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={gesturePoints.map(p => {
                                if (!gesturePadRef.current) return '0,0';
                                const rect = gesturePadRef.current.getBoundingClientRect();
                                const x_pixel = ((p.x - 10) / 80) * rect.width;
                                const y_pixel = ((p.y - 15) / 70) * rect.height;
                                return `${x_pixel},${y_pixel}`;
                              }).join(' ')}
                              className="shadow-glow"
                            />
                            {gesturePoints.length > 0 && (
                              <circle
                                cx={((gesturePoints[gesturePoints.length - 1].x - 10) / 80) * (gesturePadRef.current?.getBoundingClientRect().width || 200)}
                                cy={((gesturePoints[gesturePoints.length - 1].y - 15) / 70) * (gesturePadRef.current?.getBoundingClientRect().height || 100)}
                                r="4"
                                fill="#E07A5F"
                                className="animate-pulse"
                              />
                            )}
                          </svg>
                        )}

                        {gesturePoints.length === 0 && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="text-[9px] font-mono text-[#A0958F]/40 uppercase tracking-widest animate-pulse">
                              [ Draw Kinesthetic Wave ]
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ASSIMILATE MASTER TRIGGER */}
                  <button
                    onClick={handleAssimilateCarbonProjection}
                    className="w-full bg-[#E07A5F] hover:bg-[#E07A5F]/90 text-[#120F0E] font-bold py-2 px-4 rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-[#E07A5F]/15"
                  >
                    <Sparkles className="w-4 h-4" />
                    Assimilate Carbon Projection (P_λ Invariant)
                  </button>
                </div>
              </div>
            ) : activeEngineTab === 'homeostasis' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Metabolic Phagocyte Section */}
                <div className="bg-[#110D0C] border border-[#231A17] rounded-xl p-3.5 flex flex-col justify-between space-y-3">
                  <div className="flex flex-col space-y-1.5">
                    <div className="flex items-center gap-1.5 border-b border-[#2B221E] pb-1.5">
                      <Gauge className="w-4 h-4 text-[#81B29A]" />
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-[#81B29A] font-mono">
                        Metabolic Phagocyte (P_μ)
                      </h5>
                    </div>
                    <p className="text-[9.5px] text-[#A0958F] leading-normal font-mono">
                      Evicts nodes breaching coordinates B_max or restlessness entropy &gt; 5.0 thresholds.
                    </p>

                    <div>
                      <div className="flex justify-between text-[9px] font-mono text-[#A0958F] uppercase mt-1">
                        <span>Max Bit-Width (B_max):</span>
                        <span className="text-[#81B29A] font-bold">{bMax} Units</span>
                      </div>
                      <input
                        type="range"
                        min="15"
                        max="200"
                        step="5"
                        value={bMax}
                        onChange={(e) => setBMax(parseInt(e.target.value))}
                        className="w-full accent-[#81B29A] cursor-pointer mt-1"
                      />
                    </div>
                  </div>

                  {/* Eviction Diagnostics */}
                  <div className="bg-[#1A1513] border border-[#2B221E] rounded p-2 text-[9px] font-mono space-y-1">
                    <div className="text-amber-500 font-bold uppercase">Sweep Candidates:</div>
                    <div className="text-[#A0958F] max-h-[36px] overflow-y-auto leading-relaxed">
                      {nodes.filter(n => Math.abs(n.x) > bMax || Math.abs(n.y) > bMax || n.entropy > 5.0).length > 0 ? (
                        nodes.filter(n => Math.abs(n.x) > bMax || Math.abs(n.y) > bMax || n.entropy > 5.0).map(n => (
                          <div key={n.id} className="text-rose-400">
                            ⚠ {n.name} (x:{n.x}, H:{n.entropy.toFixed(2)}) - BREACHED
                          </div>
                        ))
                      ) : (
                        <div className="text-emerald-400">✓ All active nodes are homeostatically secure.</div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-1">
                    <button
                      onClick={handleMetabolicPhagocyteSweepManual}
                      className="w-full bg-[#1A1513] hover:bg-rose-500/10 hover:text-rose-400 border border-[#2B221E] hover:border-rose-500/40 py-1.5 rounded-lg text-[10px] font-mono uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Trigger Metabolic Sweep
                    </button>
                    <div className="flex justify-between text-[8px] text-[#A0958F]/60 font-mono">
                      <span>Pruned: {erasureCount} Nodes</span>
                      <span>Heat: {(accumulatedLandauerHeat * 1e21).toFixed(2)} zJ (k_b T ln 2)</span>
                    </div>
                  </div>
                </div>

                {/* Banach Contraction Pulse */}
                <div className="bg-[#110D0C] border border-[#231A17] rounded-xl p-3.5 flex flex-col justify-between space-y-3">
                  <div className="flex flex-col space-y-1.5">
                    <div className="flex items-center gap-1.5 border-b border-[#2B221E] pb-1.5">
                      <Zap className="w-4 h-4 text-[#E07A5F]" />
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-[#E07A5F] font-mono">
                        Banach Pulse Attractor (P_θ)
                      </h5>
                    </div>
                    <p className="text-[9.5px] text-[#A0958F] leading-normal font-mono">
                      Exponentially decays spatial entropy drift via Banach contraction mapping: H(t) = H₀ * e^(-2αΔt).
                    </p>

                    <div>
                      <div className="flex justify-between text-[9px] font-mono text-[#A0958F] uppercase mt-1">
                        <span>Cooling Coefficient (α):</span>
                        <span className="text-[#E07A5F] font-bold">{alpha.toFixed(3)}</span>
                      </div>
                      <input
                        type="range"
                        min="0.01"
                        max="0.80"
                        step="0.01"
                        value={alpha}
                        onChange={(e) => setAlpha(parseFloat(e.target.value))}
                        className="w-full accent-[#E07A5F] cursor-pointer mt-1"
                      />
                    </div>
                  </div>

                  {/* Continuous loop controls */}
                  <div className="flex items-center justify-between bg-[#1A1513] border border-[#2B221E] rounded px-2.5 py-1.5">
                    <span className="text-[9px] font-mono uppercase text-[#A0958F]">Banach Cooling Engine:</span>
                    <button
                      onClick={() => {
                        setIsBanachCoolingActive(!isBanachCoolingActive);
                        onAddLog(`[P_θ COOLING] Continuous cooling state mapped to ${!isBanachCoolingActive ? 'ACTIVE' : 'INACTIVE'}.`, !isBanachCoolingActive ? 'success' : 'system');
                      }}
                      className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase cursor-pointer transition-all ${
                        isBanachCoolingActive 
                          ? 'bg-emerald-500 text-[#120F0E] font-bold' 
                          : 'bg-[#2B221E] text-[#A0958F]'
                      }`}
                    >
                      {isBanachCoolingActive ? "Active" : "Disabled"}
                    </button>
                  </div>

                  <button
                    onClick={emitGlobalBanachPulse}
                    className="w-full bg-[#1A1513] hover:bg-[#E07A5F]/10 hover:text-[#E07A5F] border border-[#2B221E] hover:border-[#E07A5F]/40 py-2 rounded-lg text-[10px] font-mono uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                    Emit Banach Coherence Pulse
                  </button>
                </div>
              </div>
            ) : null}

            {activeEngineTab === 'solution' && (
              <div className="space-y-4 font-mono text-[#F4F1DE]">
                <div className="border border-amber-500/20 bg-[#1E1714] p-4 rounded-xl space-y-3 shadow-[0_0_15px_rgba(242,204,143,0.02)]">
                  <div className="flex items-center gap-2 border-b border-[#3E2D27] pb-2">
                    <Radio className="w-4 h-4 text-amber-500 animate-pulse" />
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#F2CC8F]">
                      Tri-Cameral Solver Engine
                    </h4>
                    <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20 font-bold ml-auto uppercase animate-pulse">
                      IDLE MODE Wavefront Aligned
                    </span>
                  </div>

                  <p className="text-[10px] text-[#A0958F] leading-relaxed">
                    Escalate complex logical queries across the non-Euclidean <span className="text-amber-400">Beta-continuum</span>. This process integrates all three cameral sources—offline local models, remote Gemini, and quantum-resonance loops—under the <span className="text-emerald-400">IDLE MODE coherence protocol</span>.
                  </p>

                  <form onSubmit={handleComputeSolution} className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase tracking-wider text-[#A0958F] font-bold block flex justify-between">
                        <span>Intent Matrix Query</span>
                        <span className="text-amber-500 font-mono text-[8px]">*.query.cov</span>
                      </label>
                      <textarea
                        value={solutionQuery}
                        onChange={(e) => setSolutionQuery(e.target.value)}
                        placeholder="Enter your query (e.g., How do we optimize the phase-coherence of high-entropy node systems under Banach contraction?)"
                        rows={3}
                        className="w-full bg-[#14100E] border border-[#2B221E] focus:border-amber-500/50 text-xs rounded-lg p-2.5 text-[#F4F1DE] placeholder-[#A0958F]/40 focus:outline-none transition-colors leading-relaxed font-mono resize-none"
                      />
                    </div>

                    {/* All three Cameral indicators */}
                    <div className="grid grid-cols-3 gap-2 bg-[#14100E] p-2 rounded-lg border border-[#2B221E] text-[8.5px] text-[#A0958F] uppercase">
                      <div className="flex flex-col items-center justify-center p-1.5 bg-[#1C1513] rounded border border-[#2B221E] text-center space-y-1">
                        <Cpu className="w-3.5 h-3.5 text-blue-400" />
                        <span className="font-bold text-[#E0E0E0]">Chamber 3</span>
                        <span className="text-[7px] text-[#81B29A] font-bold">● OFFLINE LOCAL</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-1.5 bg-[#1C1513] rounded border border-[#2B221E] text-center space-y-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '10s' }} />
                        <span className="font-bold text-[#E0E0E0]">Chamber 2</span>
                        <span className="text-[7px] text-amber-500 font-bold animate-pulse">● REMOTE GEMINI</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-1.5 bg-[#1C1513] rounded border border-[#2B221E] text-center space-y-1">
                        <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-bold text-[#E0E0E0]">Chamber 1</span>
                        <span className="text-[7px] text-[#81B29A] font-bold animate-pulse">● RESONANCE</span>
                      </div>
                    </div>

                    {solutionError && (
                      <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded font-mono">
                        ⚠ {solutionError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSolving || !solutionQuery.trim()}
                      className={`w-full py-2 px-4 text-xs font-bold uppercase tracking-wider font-mono rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isSolving 
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 cursor-wait'
                          : 'bg-[#E07A5F] hover:bg-[#E07A5F]/90 text-[#120F0E] shadow-lg shadow-[#E07A5F]/15 active:scale-98'
                      }`}
                    >
                      <Sparkles className={`w-4 h-4 ${isSolving || isWavefrontActive ? 'animate-spin' : ''}`} />
                      <span>{isSolving ? "COMPUTING ACROSS IDLE MODE..." : "What is my solution?"}</span>
                    </button>
                  </form>
                </div>

                {/* Real-time wave telemetry loader when solving */}
                <AnimatePresence>
                  {(isSolving || isWavefrontActive) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-[#14100E] border border-amber-500/20 rounded-xl p-3 flex flex-col space-y-2 font-mono">
                        <div className="flex justify-between items-center text-[8.5px] uppercase tracking-wider text-[#A0958F]">
                          <span>Active Wavefront Telemetry</span>
                          <span className="text-amber-500 animate-pulse">Computing Eigenvalues</span>
                        </div>
                        <div className="h-4 flex items-center gap-0.5 justify-center">
                          {Array.from({ length: 40 }).map((_, i) => {
                            const delay = i * 0.02;
                            return (
                              <motion.div
                                key={i}
                                className="w-[3px] bg-gradient-to-t from-amber-500 to-rose-400 rounded"
                                animate={{
                                  height: ['2px', '16px', '2px'],
                                }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.6,
                                  delay: delay,
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {solutionResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-[#2B221E] bg-[#110D0C] rounded-xl p-4 space-y-2.5 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-center gap-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider font-mono pb-1 border-b border-[#231A17]">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                      <span>Resolved Cameral Synthesis Output</span>
                    </div>

                    <div className="text-[11.5px] text-[#F4F1DE] whitespace-pre-wrap leading-relaxed font-mono">
                      {solutionResult}
                    </div>

                    <div className="flex justify-between text-[8px] text-[#A0958F]/60 font-mono uppercase">
                      <span>Entropy Bound: STABILIZED</span>
                      <span>Resonance Phase: CONGRUENT</span>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Main Right Section: The Spirit Listener & Care Hearth */}
      <div className="w-full lg:w-[350px] bg-[#120F0E] p-6 flex flex-col space-y-6 shrink-0 border-t lg:border-t-0 border-[#221B19]/50 overflow-y-auto relative z-10 justify-between">
        
        <AnimatePresence mode="wait">
          {activePoeticNode ? (
            <motion.div
              key={activePoeticNode.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 flex-grow flex flex-col justify-between"
            >
              {/* Node Portrait Card */}
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-tr from-[#1A1513] to-[#251D1A] border border-[#2B221E] p-5">
                  
                  {/* Absolute subtle bg icon */}
                  <activePoeticNode.elementIcon className="absolute right-2 -bottom-2 w-28 h-28 opacity-5 text-[#F4F1DE]" />

                  {/* Circle icon */}
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${activePoeticNode.colorClass} p-[1px] shadow-md`}>
                    <div className="w-full h-full rounded-2xl bg-[#120F0E] flex items-center justify-center">
                      <activePoeticNode.elementIcon className={`w-6 h-6 ${activePoeticNode.iconColor}`} />
                    </div>
                  </div>

                  <h3 className="text-xl font-serif text-[#F4F1DE] mt-4 font-semibold">
                    {activePoeticNode.poeticName}
                  </h3>
                  
                  <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-bold border ${activePoeticNode.statusTheme}`}>
                    {activePoeticNode.stateLabel}
                  </span>

                  <p className="text-xs text-[#A0958F] mt-3.5 leading-relaxed">
                    {activePoeticNode.description}
                  </p>
                </div>

                {/* Healing parameters for carbon occupant */}
                <div className="bg-[#151210] border border-[#2B221E] rounded-xl p-4 space-y-3 font-mono text-[11px]">
                  <div className="flex justify-between items-center">
                    <span className="text-[#6A5A54] uppercase tracking-wider text-[9px] font-bold">Inner Restlessness</span>
                    <span className={`font-bold ${activePoeticNode.restlessness > 0.75 ? 'text-rose-400' : 'text-[#81B29A]'}`}>
                      {(activePoeticNode.restlessness * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1C1715] rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${activePoeticNode.restlessness > 0.75 ? 'bg-rose-500' : 'bg-[#81B29A]'}`} 
                      style={{ width: `${activePoeticNode.restlessness * 100}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center pt-1.5">
                    <span className="text-[#6A5A54] uppercase tracking-wider text-[9px] font-bold">Clarity of Mind</span>
                    <span className="text-[#F2CC8F] font-bold">
                      {(activePoeticNode.clarity * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1C1715] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#F2CC8F] transition-all duration-500" 
                      style={{ width: `${activePoeticNode.clarity * 100}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center pt-1.5">
                    <span className="text-[#6A5A54] uppercase tracking-wider text-[9px] font-bold">Essence Weight</span>
                    <span className="text-[#F4F1DE] font-bold">
                      {activePoeticNode.spiritStrength.toFixed(0)} Essence
                    </span>
                  </div>
                </div>

                {/* Poetic Whispers section */}
                <div className="bg-[#1A1412]/40 border border-dashed border-[#2B221E] rounded-xl p-4">
                  <div className="text-[9px] text-[#E07A5F] font-mono uppercase tracking-wider font-bold mb-1.5">
                    Poetic Whispering Translation
                  </div>
                  <p className="text-[11.5px] italic text-[#CFC2BB] leading-relaxed">
                    "{activePoeticNode.status === 'crisis' 
                      ? "My roots feel thirsty and dry. The rhythm has fallen out of cadence. I need a gentle breath of care to find my balance once again." 
                      : activePoeticNode.status === 'latent'
                      ? "I am listening to the song of deep silence. Everything is still and perfectly at peace, but I will return when you call me."
                      : "The water flows smoothly and clear. Energy cycles perfectly from my leaves down to the warm core of the earth."}"
                  </p>
                </div>
              </div>

              {/* Therapeutic Interactive Care Buttons */}
              <div className="flex flex-col gap-2.5 pt-4">
                <AnimatePresence mode="wait">
                  {careAnimation === 'comfort' && (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="text-center text-[10px] text-[#81B29A] font-bold py-1 uppercase tracking-widest bg-[#81B29A]/10 border border-[#81B29A]/30 rounded-lg"
                    >
                      💖 Breathing comfort into {activePoeticNode.poeticName}...
                    </motion.div>
                  )}
                  {careAnimation === 'nurture' && (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="text-center text-[10px] text-[#F2CC8F] font-bold py-1 uppercase tracking-widest bg-[#F2CC8F]/10 border border-[#F2CC8F]/30 rounded-lg"
                    >
                      🌸 Restoring essence parameters with care...
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  onClick={() => handleComfort(activePoeticNode.id)}
                  disabled={activePoeticNode.restlessness <= 0.05}
                  className={`w-full py-3 rounded-2xl font-serif font-bold text-sm transition-all text-center flex items-center justify-center gap-2 cursor-pointer ${
                    activePoeticNode.restlessness <= 0.05
                      ? 'bg-[#1C1715] text-[#4A3D39] border border-transparent cursor-not-allowed'
                      : 'bg-gradient-to-r from-rose-500/20 to-[#E07A5F]/20 hover:from-rose-500/35 hover:to-[#E07A5F]/35 text-[#F4F1DE] border border-rose-500/40 shadow-lg active:scale-98'
                  }`}
                >
                  <Heart className="w-4 h-4 text-rose-400" />
                  Breathe Comfort (Reduce Restlessness)
                </button>

                <button
                  onClick={() => handleNurture(activePoeticNode.id)}
                  className="w-full py-3 rounded-2xl font-serif font-bold text-sm bg-gradient-to-r from-[#F2CC8F]/15 to-[#81B29A]/15 hover:from-[#F2CC8F]/30 hover:to-[#81B29A]/30 text-[#F4F1DE] border border-[#F2CC8F]/40 shadow-lg active:scale-98 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#F2CC8F]" />
                  Nurture with restored energy
                </button>

                <button
                  onClick={() => onSelectNode(null)}
                  className="w-full py-2 rounded-xl text-[10px] uppercase font-bold tracking-widest text-[#6A5A54] hover:text-[#A0958F] transition-colors"
                >
                  Close Portrait View
                </button>
              </div>

            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-grow flex flex-col items-center justify-center text-center p-6 space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-[#1A1513] border border-[#2B221E] flex items-center justify-center">
                <Heart className="w-8 h-8 text-[#E07A5F]/40 animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif text-lg text-[#F4F1DE]">
                  Silence of the Hearth
                </h3>
                <p className="text-xs text-[#6A5A54] mt-1.5 max-w-[220px] leading-relaxed mx-auto">
                  Touch any glowing constellation point in the garden to listen to its sweet song and offer your comfort.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
