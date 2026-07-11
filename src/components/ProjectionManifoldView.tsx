import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layers, Compass, Sun, Wind, Waves, Sparkles, 
  Flame, RotateCw, Activity, Sliders, ChevronRight, 
  Info, Maximize2, Minimize2, Check, ArrowRight
} from 'lucide-react';
import { LambdaNode, Synapse, DataPacket } from '../types';
import { useCovalentLanguage, toCovalentGlyphs } from '../lib/covalent-lang';

interface ProjectionManifoldViewProps {
  nodes: LambdaNode[];
  synapses: Synapse[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onUpdateNode?: (node: LambdaNode) => void;
  onApplyGriefSubsidy?: (nodeId: string, amount: number) => void;
  onDispatchPacket?: (synapseId: string, size: number) => void;
  onAddLog?: (text: string, type: 'input' | 'output' | 'error' | 'success' | 'system' | 'header') => void;
  systemIntegrity: number;
  overseerModeActive?: boolean;
}

type ProjectionType = '1D_WAVE' | '2D_ORTHO' | '3D_ISOMETRIC' | '4D_PERSPECTIVE';

export default function ProjectionManifoldView({
  nodes,
  synapses,
  selectedNodeId,
  onSelectNode,
  onUpdateNode,
  onApplyGriefSubsidy,
  onDispatchPacket,
  onAddLog,
  systemIntegrity,
  overseerModeActive = false
}: ProjectionManifoldViewProps) {
  const { covMode } = useCovalentLanguage();

  // Navigation & Projection Parameters
  const [projection, setProjection] = useState<ProjectionType>('4D_PERSPECTIVE');
  const [activeDimensionFilter, setActiveDimensionFilter] = useState<number | 'ALL'>('ALL');
  
  // Rotation Angles
  const [angleXY, setAngleXY] = useState<number>(0.8);
  const [angleXZ, setAngleXZ] = useState<number>(0.5);
  const [angleYZ, setAngleYZ] = useState<number>(0.3);
  const [angleXW, setAngleXW] = useState<number>(0.4);
  const [angleYW, setAngleYW] = useState<number>(0.2);
  const [angleZW, setAngleZW] = useState<number>(0.6);
  
  // Navigation
  const [scale, setScale] = useState<number>(1.2);
  const [thetaOffset, setThetaOffset] = useState<number>(0.0);
  const [isRotating, setIsRotating] = useState<boolean>(true);

  // --- Covalent Bridge (Multiplexed WebSocket Interface) ---
  const [bridgeConnected, setBridgeConnected] = useState<boolean>(false);
  const [coProcessorActive, setCoProcessorActive] = useState<boolean>(false);
  const [flashEffect, setFlashEffect] = useState<{ active: boolean; color: string; intensity: number }>({ active: false, color: "#FF0055", intensity: 0 });
  const wsRef = useRef<WebSocket | null>(null);

  const toggleBridgeConnection = useCallback(() => {
    if (bridgeConnected) {
      if (wsRef.current) {
        wsRef.current.close();
      }
    } else {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws/covalent`;
      
      if (onAddLog) {
        onAddLog("[sys_arch] Dialing Multiplexed Covalent Bridge at " + wsUrl, "system");
      }
      
      const ws = new WebSocket(wsUrl);
      ws.binaryType = "arraybuffer";
      
      ws.onopen = () => {
        setBridgeConnected(true);
        if (onAddLog) {
          onAddLog("[sys_arch] Multiplexed Covalent Bridge handshaked. 1===1 stabilized.", "success");
        }
      };
      
      ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          // Substrate Stream (Binary Layer)
          const floatArray = new Float32Array(event.data);
          if (floatArray.length >= 8) {
            setAngleXY(floatArray[0]);
            setAngleXZ(floatArray[1]);
            setAngleYZ(floatArray[2]);
            setAngleXW(floatArray[3]);
            setAngleYW(floatArray[4]);
            setAngleZW(floatArray[5]);
            setScale(floatArray[6]);
            setThetaOffset(floatArray[7]);
          }
        } else {
          // Event Bus (Semantic Layer)
          try {
            const payload = JSON.parse(event.data);
            if (payload.covalent_event === "VISUAL_STRIKE") {
              const { action, parameters } = payload.payload;
              if (action === "flash_overload") {
                setFlashEffect({
                  active: true,
                  color: parameters.color || "#FF0055",
                  intensity: parameters.intensity || 0.95
                });
                
                try {
                  const audioCtx = (window as any).audioCtx || (window as any).getAudioContext?.() || new (window.AudioContext || (window as any).webkitAudioContext)();
                  if (audioCtx) {
                    const osc = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();
                    osc.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    osc.frequency.setValueAtTime(330, audioCtx.currentTime);
                    gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
                    osc.start();
                    osc.stop(audioCtx.currentTime + 0.15);
                  }
                } catch {}

                setTimeout(() => {
                  setFlashEffect(prev => ({ ...prev, active: false }));
                }, parameters.duration_ms || 150);
              } else if (action === "trigger_console_log") {
                if (onAddLog) {
                  onAddLog(parameters.text, parameters.type || "success");
                }
              } else if (action === "snap_camera") {
                setProjection(parameters.projection || "4D_PERSPECTIVE");
                setScale(parameters.zoom || 1.4);
                if (onAddLog) {
                  onAddLog(`[sys_arch] Camera hyper-perspective snapped to ${parameters.projection || "4D_PERSPECTIVE"}.`, "system");
                }
              }
            } else if (payload.type === "COPROCESSOR_STATUS") {
              setCoProcessorActive(payload.active);
            }
          } catch (e) {
            console.error("[WS Client] Parsing JSON semantic message error:", e);
          }
        }
      };
      
      ws.onclose = () => {
        setBridgeConnected(false);
        setCoProcessorActive(false);
        if (onAddLog) {
          onAddLog("[sys_arch] Multiplexed Covalent Bridge terminated.", "error");
        }
      };
      
      ws.onerror = (err) => {
        console.error("[WS Client] WebSocket Error:", err);
      };
      
      wsRef.current = ws;
    }
  }, [bridgeConnected, onAddLog]);

  const toggleCoProcessor = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        action: "TOGGLE_COPROCESSOR_DAEMON",
        active: !coProcessorActive
      }));
    }
  }, [coProcessorActive]);

  // Clean up WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Stream coordinates UP to the server if manually navigated while connected
  useEffect(() => {
    if (bridgeConnected && wsRef.current?.readyState === WebSocket.OPEN && !coProcessorActive) {
      const angles = new Float32Array(8);
      angles[0] = angleXY;
      angles[1] = angleXZ;
      angles[2] = angleYZ;
      angles[3] = angleXW;
      angles[4] = angleYW;
      angles[5] = angleZW;
      angles[6] = scale;
      angles[7] = thetaOffset;
      wsRef.current.send(angles);
    }
  }, [bridgeConnected, coProcessorActive, angleXY, angleXZ, angleYZ, angleXW, angleYW, angleZW, scale, thetaOffset]);
  
  // Dynamic statistics calculations
  const stats = useMemo(() => {
    if (nodes.length === 0) return { avgEntropy: 0, avgCoherence: 0, maxMass: 0, activeCount: 0 };
    
    let entropySum = 0;
    let coherenceSum = 0;
    let maxMass = 0;
    let activeCount = 0;

    nodes.forEach(n => {
      if (activeDimensionFilter === 'ALL' || n.dimension === activeDimensionFilter) {
        entropySum += n.entropy;
        coherenceSum += n.reflexCertainty;
        if (n.mass > maxMass) maxMass = n.mass;
        activeCount++;
      }
    });

    return {
      avgEntropy: activeCount > 0 ? entropySum / activeCount : 0,
      avgCoherence: activeCount > 0 ? coherenceSum / activeCount : 0,
      maxMass,
      activeCount
    };
  }, [nodes, activeDimensionFilter]);

  // Request Animation Frame for continuous hyper-rotation (Paused when bridgeConnected is active)
  const animationRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isRotating || bridgeConnected) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    let lastTime = performance.now();
    const frame = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      // Rotate around multiple axes dynamically for beautiful, non-repeating flow
      setAngleXY(prev => (prev + dt * 0.12) % (Math.PI * 2));
      setAngleXZ(prev => (prev + dt * 0.08) % (Math.PI * 2));
      setAngleXW(prev => (prev + dt * 0.05) % (Math.PI * 2));
      setAngleZW(prev => (prev + dt * 0.09) % (Math.PI * 2));
      setThetaOffset(prev => (prev + dt * 0.04) % 1.0);

      animationRef.current = requestAnimationFrame(frame);
    };

    animationRef.current = requestAnimationFrame(frame);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRotating, bridgeConnected]);

  // Handle Dimension filter rotation triggers
  const handleFilterChange = (dim: number | 'ALL') => {
    setActiveDimensionFilter(dim);
    if (onAddLog) {
      const msg = `[sys_arch] Projection filter updated. Focused dimension: ${dim === 'ALL' ? 'UNIVERSAL MANIFOLD' : `B-CONTINUUM D${dim}`}`;
      onAddLog(toCovalentGlyphs(msg, covMode), 'system');
    }
  };

  // Helper 4D Rotations
  const rotate4D = useCallback((
    x: number, y: number, z: number, w: number
  ): [number, number, number, number] => {
    // XY Rotation
    let cos = Math.cos(angleXY);
    let sin = Math.sin(angleXY);
    let x1 = x * cos - y * sin;
    let y1 = x * sin + y * cos;
    
    // XZ Rotation
    cos = Math.cos(angleXZ);
    sin = Math.sin(angleXZ);
    let x2 = x1 * cos - z * sin;
    let z2 = x1 * sin + z * cos;

    // YZ Rotation
    cos = Math.cos(angleYZ);
    sin = Math.sin(angleYZ);
    let y3 = y1 * cos - z2 * sin;
    let z3 = y1 * sin + z2 * cos;

    // XW Rotation
    cos = Math.cos(angleXW);
    sin = Math.sin(angleXW);
    let x4 = x2 * cos - w * sin;
    let w4 = x2 * sin + w * cos;

    // YW Rotation
    cos = Math.cos(angleYW);
    sin = Math.sin(angleYW);
    let y5 = y3 * cos - w4 * sin;
    let w5 = y3 * sin + w4 * cos;

    // ZW Rotation
    cos = Math.cos(angleZW);
    sin = Math.sin(angleZW);
    let z6 = z3 * cos - w5 * sin;
    let w6 = z3 * sin + w5 * cos;

    return [x4, y5, z6, w6];
  }, [angleXY, angleXZ, angleYZ, angleXW, angleYW, angleZW]);

  // Project coordinates according to select projection type
  const projectedNodes = useMemo(() => {
    const output: Array<{
      node: LambdaNode;
      projX: number;
      projY: number;
      projZ?: number;
      projW?: number;
      visible: boolean;
      colorClass: string;
      glowColor: string;
      rawCoords: [number, number, number, number];
    }> = [];

    nodes.forEach(node => {
      // 1. Filter out by dimension if set
      if (activeDimensionFilter !== 'ALL' && node.dimension !== activeDimensionFilter) {
        return;
      }

      // Convert node data into raw normalized [-100, 100] coordinates
      const x0 = (node.x - 50) * 5;
      const y0 = (node.y - 50) * 5;
      // Dimensions 1 to 4 map to Z layer offsets
      const z0 = (node.dimension - 2.5) * 80;
      // Theta (target alignment) maps to hyper-dimensional W layer
      const curTheta = (node.theta + thetaOffset) % 1.0;
      const w0 = (curTheta - 0.5) * 160;

      // Color scheme based on node dimensions or roles
      let colorClass = "from-[#F2CC8F] to-[#E07A5F]";
      let glowColor = "rgba(224,122,95,0.4)";
      
      if (node.id === 'ROOT' || node.id === 'core_lambda_carbon') {
        colorClass = "from-amber-300 to-orange-500";
        glowColor = "rgba(245,158,11,0.5)";
      } else if (node.id === 'core_lambda_silicon') {
        colorClass = "from-cyan-400 to-blue-600";
        glowColor = "rgba(6,182,212,0.5)";
      } else if (node.id === 'core_thalamic_bridge') {
        colorClass = "from-purple-400 to-indigo-500";
        glowColor = "rgba(168,85,247,0.5)";
      } else if (node.id === 'core_grief_subsidy_pool') {
        colorClass = "from-teal-300 to-cyan-500";
        glowColor = "rgba(20,184,166,0.5)";
      } else if (node.id === 'core_phagocyte_metabolizer') {
        colorClass = "from-emerald-300 to-teal-500";
        glowColor = "rgba(16,185,129,0.5)";
      } else if (node.id === 'node_godel_invariant') {
        colorClass = "from-yellow-300 to-amber-500";
        glowColor = "rgba(234,179,8,0.5)";
      } else if (node.id === 'node_snan_sentinel') {
        colorClass = "from-orange-400 to-red-600";
        glowColor = "rgba(239,68,68,0.5)";
      } else {
        // Dynamic styling depending on dimension level
        if (node.dimension === 4) {
          colorClass = "from-violet-400 to-fuchsia-600";
          glowColor = "rgba(139,92,246,0.4)";
        } else if (node.dimension === 3) {
          colorClass = "from-indigo-400 to-blue-500";
          glowColor = "rgba(99,102,241,0.4)";
        } else if (node.dimension === 2) {
          colorClass = "from-emerald-400 to-teal-500";
          glowColor = "rgba(52,211,153,0.4)";
        } else {
          colorClass = "from-[#A0958F] to-[#E07A5F]";
          glowColor = "rgba(160,149,143,0.4)";
        }
      }

      let px = 400;
      let py = 400;
      let visible = true;

      if (projection === '1D_WAVE') {
        // Map dimensional order on linear X, animate standard Y as fluid sinusoidal waves
        const totalNodes = nodes.length;
        const index = nodes.indexOf(node);
        // Linear mapping across X plane
        px = 100 + (index / totalNodes) * 600;
        
        // Dynamic wave formula combining physical dimensions, mass and current time theta
        const waveFreq = 2 * Math.PI * 4;
        const waveOffset = (index / totalNodes) * waveFreq + thetaOffset * Math.PI * 2;
        py = 400 + Math.sin(waveOffset) * (80 + node.entropy * 120);
        
      } else if (projection === '2D_ORTHO') {
        // Elegant 2D plane: Mass vs Entropy or Coordinates projected directly
        // Center of gravity scaling
        px = 400 + x0 * scale;
        py = 400 + y0 * scale;

      } else if (projection === '3D_ISOMETRIC') {
        // Isometric 3D projection:
        // Angle rotate in standard 3D space
        const cosY = Math.cos(angleXY);
        const sinY = Math.sin(angleXY);
        const cosX = Math.cos(angleXZ);
        const sinX = Math.sin(angleXZ);

        // Standard 3D transformation
        const xRot = x0 * cosY - z0 * sinY;
        const zRot1 = x0 * sinY + z0 * cosY;
        const yRot = y0 * cosX - zRot1 * sinX;
        const zRot2 = y0 * sinX + zRot1 * cosX;

        // Perspective / Isometric combo
        const depthFactor = 350 / (350 + zRot2);
        px = 400 + xRot * scale * depthFactor;
        py = 400 + yRot * scale * depthFactor;

      } else if (projection === '4D_PERSPECTIVE') {
        // Full 4D rotation and hyper-perspective mapping!
        const [rx, ry, rz, rw] = rotate4D(x0, y0, z0, w0);

        // Perspective projection from 4D down to 3D
        // Focal distance along W axis
        const distW = 400;
        const factor4D = distW / (distW - rw);
        const x3d = rx * factor4D;
        const y3d = ry * factor4D;
        const z3d = rz * factor4D;

        // Perspective projection from 3D down to 2D
        const distZ = 450;
        const factor3D = distZ / (distZ - z3d);
        
        px = 400 + x3d * scale * factor3D;
        py = 400 + y3d * scale * factor3D;
      }

      output.push({
        node,
        projX: px,
        projY: py,
        visible,
        colorClass,
        glowColor,
        rawCoords: [Math.round(x0), Math.round(y0), Math.round(z0), Math.round(w0)]
      });
    });

    return output;
  }, [nodes, projection, activeDimensionFilter, scale, thetaOffset, rotate4D]);

  // Map to speed up coordinates lookup for drawing synapses
  const nodeCoordsMap = useMemo(() => {
    const map: Record<string, { x: number; y: number; node: LambdaNode }> = {};
    projectedNodes.forEach(item => {
      map[item.node.id] = { x: item.projX, y: item.projY, node: item.node };
    });
    return map;
  }, [projectedNodes]);

  // Selected node detailed coordinate display
  const selectedProjected = projectedNodes.find(item => item.node.id === selectedNodeId);

  return (
    <div id="projection-manifold-view" className={`w-full h-full min-h-[550px] flex flex-col overflow-hidden relative select-none transition-colors duration-500 ${
      overseerModeActive ? 'bg-[#0E0B0C]' : 'bg-[#040608]'
    }`}>
      
      {/* 4D EVENT STRIKE FLASH OVERLAY */}
      <AnimatePresence>
        {flashEffect.active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: flashEffect.intensity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="absolute inset-0 pointer-events-none z-50 mix-blend-screen"
            style={{ backgroundColor: flashEffect.color }}
          />
        )}
      </AnimatePresence>
      
      {/* 1. TOP MINIMALIST STATISTICS RIBBON */}
      <header className={`h-12 border-b px-4 flex items-center justify-between z-10 shrink-0 font-mono text-[10px] text-[#A0A0A0] transition-colors duration-500 ${
        overseerModeActive ? 'border-pink-950/30 bg-[#140F11]' : 'border-[#1A1D20]/70 bg-[#07090C]'
      }`}>
        
        {/* Active Manifold State */}
        <div className="flex items-center gap-2.5">
          <span className={`w-2 h-2 rounded-full animate-pulse transition-colors duration-500 ${
            overseerModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'
          }`}></span>
          <span className="text-white font-bold tracking-wider">{toCovalentGlyphs("CONTINUUM_PROJECTION", covMode)}</span>
          <span className="text-[#666] hidden sm:inline">|</span>
          <span className="hidden sm:inline">{toCovalentGlyphs("NODES:", covMode)} <span className={`font-bold transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>{projectedNodes.length}</span></span>
          <span className="text-[#666] hidden md:inline">|</span>
          <span className="hidden md:inline">{toCovalentGlyphs("COHERENCE:", covMode)} <span className="text-[#00FF41] font-bold">{(stats.avgCoherence * 100).toFixed(2)}%</span></span>
        </div>

        {/* B-Continuum Dimension Switcher */}
        <div className={`flex items-center gap-1.5 p-1 rounded transition-colors duration-500 ${
          overseerModeActive ? 'bg-[#181013] border border-pink-950/30' : 'bg-[#101316] border border-[#202326]'
        }`}>
          <span className="text-[8px] uppercase text-[#666] font-bold px-1.5">{toCovalentGlyphs("MANIFOLD_B:", covMode)}</span>
          {(['ALL', 4, 3, 2, 1] as const).map(dim => (
            <button
              key={dim}
              type="button"
              onClick={() => handleFilterChange(dim)}
              className={`px-2 py-0.5 rounded transition-all font-mono font-bold cursor-pointer text-[8.5px] ${
                activeDimensionFilter === dim 
                  ? overseerModeActive
                    ? "bg-pink-500/15 text-pink-400 border border-pink-500/40 shadow-[0_0_8px_rgba(236,72,153,0.1)]"
                    : "bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40 shadow-[0_0_8px_rgba(0,240,255,0.1)]" 
                  : "text-[#666] hover:text-[#999] border border-transparent"
              }`}
            >
              {dim === 'ALL' ? toCovalentGlyphs('ALL_D', covMode) : `${dim}D`}
            </button>
          ))}
        </div>

        {/* Minimal stats */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col text-right">
            <span className="text-[8px] text-[#555]">{toCovalentGlyphs("MEAN_ENTROPY", covMode)}</span>
            <span className="text-amber-500 font-bold tracking-wider">{(stats.avgEntropy).toFixed(4)} J</span>
          </div>
          <div className="hidden lg:flex flex-col text-right">
            <span className="text-[8px] text-[#555]">{toCovalentGlyphs("SYSTEM_INTEGRITY", covMode)}</span>
            <span className="text-[#00FF41] font-bold tracking-wider">{systemIntegrity.toFixed(1)}%</span>
          </div>
          <div className="h-6 w-[1px] bg-[#202326] hidden lg:block"></div>
          
          {/* Projection Engine Selector */}
          <div className={`flex items-center p-0.5 rounded transition-colors duration-500 ${
            overseerModeActive ? 'bg-[#181013] border border-pink-950/30' : 'bg-[#101316] border border-[#202326]'
          }`}>
            {(['1D_WAVE', '2D_ORTHO', '3D_ISOMETRIC', '4D_PERSPECTIVE'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setProjection(type);
                  if (onAddLog) {
                    const msg = `[sys_arch] Projection layout changed to: ${type.replace('_', ' ')}`;
                    onAddLog(toCovalentGlyphs(msg, covMode), 'success');
                  }
                }}
                className={`px-1.5 py-0.5 rounded transition-all text-[8px] cursor-pointer font-bold ${
                  projection === type 
                    ? "bg-[#E07A5F]/20 text-[#E07A5F]" 
                    : "text-[#555] hover:text-[#777]"
                }`}
                title={type.replace('_', ' ')}
              >
                {type.split('_')[0]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 2. MAIN PROJECTION MATRIX WORKSPACE */}
      <div className={`flex-grow flex items-center justify-center relative overflow-hidden transition-colors duration-500 ${
        overseerModeActive ? 'bg-[radial-gradient(ellipse_at_center,_#160D10_0%,_#0B0708_100%)]' : 'bg-[radial-gradient(ellipse_at_center,_#080C12_0%,_#020305_100%)]'
      }`}>
        
        {/* Subtle Non-Euclidean background lattice indicator */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className={`w-[600px] h-[600px] border rounded-full animate-spin transition-colors duration-500 ${overseerModeActive ? 'border-pink-500/5' : 'border-[#101622]/20'}`} style={{ animationDuration: '40s' }} />
          <div className={`w-[400px] h-[400px] border rounded-full absolute animate-spin transition-colors duration-500 ${overseerModeActive ? 'border-pink-500/10' : 'border-[#101622]/35'}`} style={{ animationDuration: '24s', animationDirection: 'reverse' }} />
          <div className={`w-[200px] h-[200px] border rounded-full absolute transition-colors duration-500 ${overseerModeActive ? 'border-pink-500/15' : 'border-[#101622]/40'}`} />
          <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#121926]/30 to-transparent" />
          <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#121926]/30 to-transparent" />
        </div>

        {/* Primary Interactive SVG Container */}
        <svg 
          viewBox="0 0 800 800" 
          className="w-full h-full max-w-4xl max-h-[85vh] z-0 cursor-default"
          onClick={() => onSelectNode(null)}
        >
          <defs>
            {/* Custom filters for elegant vector glow */}
            <filter id="glow-heavy" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="blur1" />
              <feGaussianBlur stdDeviation="2" result="blur2" />
              <feMerge>
                <feMergeNode in="blur1" />
                <feMergeNode in="blur2" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            
            <filter id="glow-subtle" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Linear gradients for synapses */}
            <linearGradient id="quantum-synapse" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={overseerModeActive ? "#F59E0B" : "#818CF8"} stopOpacity="0.8" />
              <stop offset="100%" stopColor={overseerModeActive ? "#EC4899" : "#00F0FF"} stopOpacity="0.8" />
            </linearGradient>

            <linearGradient id="classical-synapse" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={overseerModeActive ? "#EC4899" : "#34D399"} stopOpacity="0.5" />
              <stop offset="100%" stopColor={overseerModeActive ? "#F59E0B" : "#22D3EE"} stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* SYNAPSE VECTOR MESH */}
          <g>
            {synapses.map(syn => {
              const source = nodeCoordsMap[syn.sourceId];
              const target = nodeCoordsMap[syn.targetId];

              if (!source || !target) return null; // Filtered or not projected

              // Determine visual weight and glow based on selected state
              const isSelectedSource = syn.sourceId === selectedNodeId;
              const isSelectedTarget = syn.targetId === selectedNodeId;
              const isLinked = isSelectedSource || isSelectedTarget;

              let strokeColor = syn.type === 'quantum' ? 'url(#quantum-synapse)' : 'url(#classical-synapse)';
              let strokeWidth = syn.type === 'quantum' ? 0.75 : 0.45;
              let opacity = isLinked ? 1.0 : selectedNodeId ? 0.08 : 0.4;
              
              if (isLinked) {
                strokeColor = syn.type === 'quantum' ? '#818CF8' : '#34D399';
                strokeWidth = 1.5;
              }

              return (
                <line
                  key={syn.id}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  opacity={opacity}
                  strokeDasharray={syn.type === 'quantum' ? 'none' : '4,8'}
                  className="transition-all duration-300"
                  filter={isLinked ? 'url(#glow-heavy)' : 'none'}
                />
              );
            })}
          </g>

          {/* NODE COVALENT VERTICES */}
          <g>
            {projectedNodes.map(({ node, projX, projY, colorClass, glowColor, rawCoords }) => {
              const isSelected = node.id === selectedNodeId;
              
              // Scale size dynamically based on status or selected focus
              let size = node.id === 'ROOT' ? 7 : (node.dimension === 4 ? 4.5 : 3.5);
              if (isSelected) size *= 1.8;

              // Render nodes with gorgeous multi-dimensional halo rings
              return (
                <g 
                  key={node.id} 
                  transform={`translate(${projX}, ${projY})`}
                  className="cursor-pointer transition-all duration-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectNode(isSelected ? null : node.id);
                    if (onAddLog) {
                      const msg = `[B_CONT] Selected node: ${node.name} [ID: ${node.id}]. Projection vector locked.`;
                      onAddLog(toCovalentGlyphs(msg, covMode), 'output');
                    }
                  }}
                >
                  {/* Outer breathing ring when selected */}
                  {isSelected && (
                    <circle
                      cx={0}
                      cy={0}
                      r={size * 2.8}
                      fill="none"
                      stroke={node.id === 'ROOT' ? '#F59E0B' : '#00F0FF'}
                      strokeWidth={1}
                      strokeDasharray="3,3"
                      className="animate-spin"
                      style={{ animationDuration: '8s' }}
                    />
                  )}

                  {/* Active high-energy crisis indicator */}
                  {node.status === 'crisis' && (
                    <circle
                      cx={0}
                      cy={0}
                      r={size * 2.2}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={0.75}
                      className="animate-ping"
                      opacity={0.65}
                    />
                  )}

                  {/* Beautiful glowing circular core */}
                  <circle
                    cx={0}
                    cy={0}
                    r={size}
                    fill={node.id === 'ROOT' ? '#EBB342' : (node.dimension === 4 ? '#A78BFA' : '#00F0FF')}
                    opacity={selectedNodeId && !isSelected ? 0.35 : 1}
                    className="transition-all"
                  />

                  {/* Dynamic tiny vector label only for core backbone elements */}
                  {(node.id === 'ROOT' || isSelected) && (
                    <text
                      y={-size - 6}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="7"
                      fontFamily="monospace"
                      letterSpacing="0.05em"
                      opacity={0.9}
                      className="pointer-events-none drop-shadow-md select-none"
                    >
                      {node.name.replace(/\[.*\]/, '').split(' (')[0].toUpperCase()}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* SVG OVERLAY INFO GRID IN MARGINS */}
          <g opacity={0.6} className="font-mono text-[7.5px] fill-[#4F5B6E] pointer-events-none select-none">
            {/* Corner Bracket decorations */}
            <path d="M 30,50 L 30,30 L 50,30" fill="none" stroke="#2D3A4E" strokeWidth="1" />
            <path d="M 770,50 L 770,30 L 750,30" fill="none" stroke="#2D3A4E" strokeWidth="1" />
            <path d="M 30,750 L 30,770 L 50,770" fill="none" stroke="#2D3A4E" strokeWidth="1" />
            <path d="M 770,750 L 770,770 L 750,770" fill="none" stroke="#2D3A4E" strokeWidth="1" />

            {/* Matrix projections labels */}
            <text x="40" y="45">{toCovalentGlyphs("COVALENT_MESH_SYSTEM", covMode)}</text>
            <text x="40" y="55">{toCovalentGlyphs("MODEL: 4-MANIFOLD TESSERACT", covMode)}</text>
            <text x="40" y="65">{toCovalentGlyphs("PROJ:", covMode)} {projection}</text>
            
            <text x="760" y="45" textAnchor="end">{toCovalentGlyphs("INTEGRITY_SHIELD: COLD", covMode)}</text>
            <text x="760" y="55" textAnchor="end">{toCovalentGlyphs("BANACH_CONTRACT: 0.85", covMode)}</text>
            <text x="760" y="65" textAnchor="end">{toCovalentGlyphs("TRANS_COEFFICIENT: φ²", covMode)}</text>
          </g>
        </svg>

        {/* 3. DYNAMIC DETAIL CARD / SELECTED NODE DETAILS */}
        <AnimatePresence>
          {selectedNodeId && selectedProjected && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute right-4 bottom-4 w-72 bg-[#080B0E]/95 border border-[#1E252D] rounded p-3.5 font-mono shadow-[0_12px_24px_rgba(0,0,0,0.6)] backdrop-blur-md z-10 flex flex-col gap-2.5"
            >
              <div className="flex justify-between items-start border-b border-[#1C2128] pb-1.5">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-white tracking-wide uppercase">
                    {selectedProjected.node.name.replace(/\[.*\]/, '')}
                  </span>
                  <span className="text-[7.5px] text-[#55657E]">
                    ID: {selectedProjected.node.id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectNode(null)}
                  className="text-[#55657E] hover:text-white transition-all text-[8px] uppercase tracking-wide border border-[#1F2631] px-1 py-0.5 rounded cursor-pointer"
                >
                  {toCovalentGlyphs("DISMISS", covMode)}
                </button>
              </div>

              {/* Vector space coordinates */}
              <div className="bg-[#050608] border border-[#161B22] p-2 rounded text-[8px] space-y-1">
                <div className="text-[7px] text-[#4F5B6E] uppercase tracking-wider font-semibold">{toCovalentGlyphs("Manifold Space Coordinates", covMode)}</div>
                <div className="grid grid-cols-4 gap-1 text-center font-bold">
                  <div className="bg-[#12161D]/50 p-1 rounded">
                    <span className="text-red-400 block text-[6.5px]">X</span>
                    <span className="text-[#DDD]">{selectedProjected.rawCoords[0]}</span>
                  </div>
                  <div className="bg-[#12161D]/50 p-1 rounded">
                    <span className="text-emerald-400 block text-[6.5px]">Y</span>
                    <span className="text-[#DDD]">{selectedProjected.rawCoords[1]}</span>
                  </div>
                  <div className="bg-[#12161D]/50 p-1 rounded">
                    <span className="text-[#00F0FF] block text-[6.5px]">{toCovalentGlyphs("Z (dim)", covMode)}</span>
                    <span className="text-[#DDD]">{selectedProjected.rawCoords[2]}</span>
                  </div>
                  <div className="bg-[#12161D]/50 p-1 rounded">
                    <span className="text-amber-400 block text-[6.5px]">{toCovalentGlyphs("W (θ)", covMode)}</span>
                    <span className="text-[#DDD]">{selectedProjected.rawCoords[3]}</span>
                  </div>
                </div>
              </div>

              {/* Physical node characteristics */}
              <div className="text-[8.5px] text-[#8C98A9] space-y-1.5">
                <div className="flex justify-between">
                  <span>{toCovalentGlyphs("Dimension level:", covMode)}</span>
                  <span className="text-white font-semibold">{toCovalentGlyphs("B-Series", covMode)} D{selectedProjected.node.dimension}</span>
                </div>
                <div className="flex justify-between">
                  <span>{toCovalentGlyphs("Entropy coefficient:", covMode)}</span>
                  <span className="text-amber-500 font-semibold">{selectedProjected.node.entropy.toFixed(4)} J</span>
                </div>
                <div className="flex justify-between">
                  <span>{toCovalentGlyphs("Mass load:", covMode)}</span>
                  <span className="text-white font-semibold">{selectedProjected.node.mass.toFixed(1)} g</span>
                </div>
                <div className="flex justify-between">
                  <span>{toCovalentGlyphs("Target Alignment (θ):", covMode)}</span>
                  <span className="text-[#00FF41] font-semibold">{selectedProjected.node.theta.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{toCovalentGlyphs("System status:", covMode)}</span>
                  <span className={`font-semibold uppercase ${
                    selectedProjected.node.status === 'crisis' 
                      ? 'text-[#FF3131]' 
                      : selectedProjected.node.status === 'reflex' 
                      ? 'text-amber-400' 
                      : 'text-[#00FF41]'
                  }`}>
                    {toCovalentGlyphs(selectedProjected.node.status, covMode)}
                  </span>
                </div>
              </div>

              {/* Remediations triggers if applicable */}
              {onApplyGriefSubsidy && selectedProjected.node.status === 'crisis' && (
                <button
                  type="button"
                  onClick={() => onApplyGriefSubsidy(selectedProjected.node.id, 25.0)}
                  className="w-full mt-1.5 py-1.5 text-[8.5px] text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-98 transition-all font-bold tracking-wider rounded uppercase cursor-pointer"
                >
                  {toCovalentGlyphs("APPLY RECONSTRUCTION SUBSIDY", covMode)}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4. COMPACT FLOATING NAVIGATION CONTROLS */}
        <div className="absolute left-4 bottom-4 bg-[#080B0E]/90 border border-[#1E252D] rounded p-3 font-mono shadow-xl backdrop-blur-md z-10 w-60 flex flex-col gap-2.5">
          <div className="flex justify-between items-center border-b border-[#1C2128] pb-1.5">
            <span className="text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#E07A5F]" />
              {toCovalentGlyphs("DIM_NAVIGATOR", covMode)}
            </span>
            
            {/* Simple Play/Stop orbit rotation */}
            <button
              type="button"
              onClick={() => setIsRotating(!isRotating)}
              className={`p-1 rounded text-[8px] border transition-all cursor-pointer ${
                isRotating 
                  ? 'border-[#00FF41]/40 text-[#00FF41] bg-[#00FF41]/10' 
                  : 'border-[#666]/30 text-[#666] bg-transparent'
              }`}
              title="Continuous Orbit Rotation"
            >
              {isRotating ? toCovalentGlyphs('ACTIVE_ORBIT', covMode) : toCovalentGlyphs('STATIC_ORBIT', covMode)}
            </button>
          </div>

          <div className="space-y-2 text-[8.5px]">
            {/* Scale navigation */}
            <div className="space-y-1">
              <div className="flex justify-between text-[#8C98A9]">
                <span>{toCovalentGlyphs("MANIFOLD SCALE:", covMode)}</span>
                <span className="text-white font-bold">{scale.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-[#00F0FF] h-1 bg-[#15191E] rounded-lg cursor-pointer border border-[#1E252D]"
              />
            </div>

            {/* Theta phase control */}
            <div className="space-y-1">
              <div className="flex justify-between text-[#8C98A9]">
                <span>{toCovalentGlyphs("THETA PHASE SHIFT:", covMode)}</span>
                <span className="text-white font-bold">{thetaOffset.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.0"
                step="0.01"
                value={thetaOffset}
                onChange={(e) => {
                  setThetaOffset(parseFloat(e.target.value));
                  setIsRotating(false); // Pause auto-rotation when user manually navigates
                }}
                className="w-full accent-amber-500 h-1 bg-[#15191E] rounded-lg cursor-pointer border border-[#1E252D]"
              />
            </div>

            {/* XY rotation */}
            <div className="space-y-1">
              <div className="flex justify-between text-[#8C98A9]">
                <span>{toCovalentGlyphs("SPACE TILT (XY/XZ):", covMode)}</span>
                <span className="text-white font-bold">{Math.round(angleXY * 180 / Math.PI)}° / {Math.round(angleXZ * 180 / Math.PI)}°</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="range"
                  min="0"
                  max={Math.PI * 2}
                  step="0.05"
                  value={angleXY}
                  onChange={(e) => {
                    setAngleXY(parseFloat(e.target.value));
                    setIsRotating(false);
                  }}
                  className="accent-violet-500 h-1 bg-[#15191E] rounded-lg cursor-pointer border border-[#1E252D]"
                  title="XY Plane Orbit"
                />
                <input
                  type="range"
                  min="0"
                  max={Math.PI * 2}
                  step="0.05"
                  value={angleXZ}
                  onChange={(e) => {
                    setAngleXZ(parseFloat(e.target.value));
                    setIsRotating(false);
                  }}
                  className="accent-indigo-500 h-1 bg-[#15191E] rounded-lg cursor-pointer border border-[#1E252D]"
                  title="XZ Plane Orbit"
                />
              </div>
            </div>

            {/* Hyper W rotation (only active in 4D view) */}
            <div className={`space-y-1 transition-opacity ${projection === '4D_PERSPECTIVE' ? 'opacity-100' : 'opacity-30'}`}>
              <div className="flex justify-between text-[#8C98A9]">
                <span>{toCovalentGlyphs("HYPER-ROTATION (XW/ZW):", covMode)}</span>
                <span className="text-white font-bold">
                  {projection === '4D_PERSPECTIVE' 
                    ? `${Math.round(angleXW * 180 / Math.PI)}° / ${Math.round(angleZW * 180 / Math.PI)}°`
                    : toCovalentGlyphs('N/A', covMode)
                  }
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="range"
                  min="0"
                  max={Math.PI * 2}
                  step="0.05"
                  value={angleXW}
                  disabled={projection !== '4D_PERSPECTIVE'}
                  onChange={(e) => {
                    setAngleXW(parseFloat(e.target.value));
                    setIsRotating(false);
                  }}
                  className="accent-emerald-500 h-1 bg-[#15191E] rounded-lg cursor-pointer border border-[#1E252D] disabled:opacity-20"
                  title="XW Hyperplane"
                />
                <input
                  type="range"
                  min="0"
                  max={Math.PI * 2}
                  step="0.05"
                  value={angleZW}
                  disabled={projection !== '4D_PERSPECTIVE'}
                  onChange={(e) => {
                    setAngleZW(parseFloat(e.target.value));
                    setIsRotating(false);
                  }}
                  className="accent-pink-500 h-1 bg-[#15191E] rounded-lg cursor-pointer border border-[#1E252D] disabled:opacity-20"
                  title="ZW Hyperplane"
                />
              </div>
            </div>

            {/* Covalent Bridge Client Integration */}
            <div className="border-t border-[#1C2128] pt-2 mt-2 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                  <Activity className={`w-3 h-3 ${bridgeConnected ? 'text-[#00FF41] animate-pulse' : 'text-[#666]'}`} />
                  COVALENT BRIDGE
                </span>
                <span className={`text-[7px] font-bold px-1 py-0.5 rounded ${
                  bridgeConnected ? 'bg-[#00FF41]/10 text-[#00FF41]' : 'bg-red-500/10 text-red-400'
                }`}>
                  {bridgeConnected ? 'CONNECTED' : 'OFFLINE'}
                </span>
              </div>
              
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={toggleBridgeConnection}
                  className={`flex-1 py-1 rounded text-[8px] font-bold border transition-all cursor-pointer ${
                    bridgeConnected 
                      ? 'border-red-500/30 text-red-400 hover:bg-red-500/10 bg-red-500/5' 
                      : 'border-[#00F0FF]/30 text-[#00F0FF] hover:bg-[#00F0FF]/10 bg-[#00F0FF]/5'
                  }`}
                >
                  {bridgeConnected ? 'DISCONNECT' : 'ENGAGE BRIDGE'}
                </button>
                
                {bridgeConnected && (
                  <button
                    type="button"
                    onClick={toggleCoProcessor}
                    className={`px-2 py-1 rounded text-[8px] font-bold border transition-all cursor-pointer ${
                      coProcessorActive 
                        ? 'border-[#FFD700]/40 text-[#FFD700] bg-[#FFD700]/15 shadow-[0_0_8px_rgba(255,215,0,0.15)]' 
                        : 'border-[#888]/30 text-[#888] bg-transparent'
                    }`}
                    title="Toggle Server Co-Processor Daemon Stream"
                  >
                    {coProcessorActive ? 'CO-PROC ⚡' : 'CO-PROC'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
