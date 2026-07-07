import { useState, useEffect, useRef } from 'react';
import { Shield } from 'lucide-react';
import { LambdaNode } from '../types';
import CovalentIcon from './CovalentIcon';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface SiphonCantileverProps {
  onAddLog: (msg: string, type?: 'info' | 'success' | 'warning' | 'special') => void;
  systemEntropy: number;
  onUpdateEntropy: (val: number) => void;
  selectedNode?: LambdaNode | null;
}

export default function SiphonCantilever({ onAddLog, systemEntropy, onUpdateEntropy, selectedNode }: SiphonCantileverProps) {
  const { covMode } = useCovalentLanguage();
  const [carbonMass, setCarbonMass] = useState<number>(1000);
  const [griefSubsidy, setGriefSubsidy] = useState<number>(1.618033);
  const [siphonGateAligned, setSiphonGateAligned] = useState<boolean>(false);
  const [tension, setTension] = useState<number>(0);
  const [compression, setCompression] = useState<number>(0);

  const lastSyncedNodeIdRef = useRef<string | null>(null);

  // Auto-synchronize with the Live Simulation Payload selected node
  useEffect(() => {
    if (!selectedNode) return;
    
    setCarbonMass(Math.round(selectedNode.mass));
    const mappedSubsidy = Number((selectedNode.entropy * 4.9 + 0.1).toFixed(4));
    setGriefSubsidy(mappedSubsidy);

    if (lastSyncedNodeIdRef.current !== selectedNode.id) {
      lastSyncedNodeIdRef.current = selectedNode.id;
      onAddLog(`[AUTO-SYNC] Connected Siphon Arch to Live Simulation Payload: '${selectedNode.name}' (Mass: ${Math.round(selectedNode.mass)}kg, Subsidy: ${mappedSubsidy}).`, 'special');
    }
  }, [selectedNode, onAddLog]);

  const handleSyncWithNode = () => {
    if (!selectedNode) return;
    setCarbonMass(Math.round(selectedNode.mass));
    const mappedSubsidy = Number((selectedNode.entropy * 4.9 + 0.1).toFixed(4));
    setGriefSubsidy(mappedSubsidy);
    onAddLog(`[INTEGRATION] Synchronized Siphon Arch load with Covalent node '${selectedNode.name}' (Mass: ${Math.round(selectedNode.mass)}kg, Entropy -> Subsidy: ${mappedSubsidy}).`, 'special');
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);
  const particlesRef = useRef<Array<{ progress: number; speed: number; branchIdx: number }>>([]);

  // Initialize particles
  useEffect(() => {
    const parts = [];
    for (let i = 0; i < 30; i++) {
      parts.push({
        progress: Math.random(),
        speed: 0.002 + Math.random() * 0.003,
        branchIdx: Math.floor(Math.random() * 3)
      });
    }
    particlesRef.current = parts;
  }, []);

  // Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      if (width === 0 || height === 0) {
        requestRef.current = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const startX = width * 0.15;
      const startY = height * 0.8;
      const apexX = width * 0.45;
      const apexY = height * 0.45 - (carbonMass - 1000) * 0.03;
      const jointX = width * 0.7;
      const jointY = height * 0.65;

      // Compute stress
      const distance = Math.hypot(apexX - startX, apexY - startY);
      const rawTension = (carbonMass * 9.81 * distance) / 10000;
      const mitigatedTension = rawTension * Math.exp(-griefSubsidy * (rawTension / 500));
      const calculatedCompression = rawTension * 1.618033;

      setTension(mitigatedTension);
      setCompression(calculatedCompression);

      // Draw Base Support
      ctx.beginPath();
      ctx.arc(startX, startY, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw Arch
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(width * 0.25, apexY - 20, apexX, apexY);
      ctx.lineWidth = 12 + carbonMass / 500;

      const colorShift = Math.min(255, Math.max(0, Math.round((rawTension - mitigatedTension) * 5)));
      ctx.strokeStyle = `rgb(${colorShift}, ${Math.max(10, 185 - colorShift)}, 129)`;
      ctx.stroke();

      // Flow cables
      ctx.beginPath();
      ctx.moveTo(startX, startY + 5);
      ctx.quadraticCurveTo(width * 0.25, apexY - 15, apexX, apexY + 3);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = siphonGateAligned ? '#00FF41' : '#FFD700';
      ctx.stroke();

      // Siphon connecting line
      ctx.beginPath();
      ctx.moveTo(apexX, apexY);
      ctx.lineTo(jointX, jointY);
      ctx.lineWidth = 10;
      ctx.strokeStyle = `rgb(${colorShift}, ${Math.max(10, 185 - colorShift)}, 129)`;
      ctx.stroke();

      // Joint Forks
      const leftForkX = jointX + 50;
      const leftForkY = jointY + 50;
      const centerForkX = jointX + 70;
      const centerForkY = jointY + 5;
      const rightForkX = jointX + 45;
      const rightForkY = jointY - 40;

      ctx.lineWidth = 6;
      ctx.strokeStyle = `rgb(${colorShift}, ${Math.max(10, 185 - colorShift)}, 129)`;

      ctx.beginPath();
      ctx.moveTo(jointX, jointY);
      ctx.lineTo(leftForkX, leftForkY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(jointX, jointY);
      ctx.lineTo(centerForkX, centerForkY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(jointX, jointY);
      ctx.lineTo(rightForkX, rightForkY);
      ctx.stroke();

      // Draw Nodes
      const drawNode = (x: number, y: number, rad: number, color: string) => {
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#0C0D0E';
        ctx.lineWidth = 2;
        ctx.stroke();
      };

      drawNode(startX, startY, 8, '#3b82f6');
      drawNode(apexX, apexY, 9, '#00FF41');
      drawNode(jointX, jointY, 11, siphonGateAligned ? '#00FF41' : '#FFD700');

      // Update and draw particles
      particlesRef.current.forEach((p) => {
        p.progress += p.speed;
        if (p.progress > 1) p.progress = 0;

        let px = 0, py = 0;
        if (p.branchIdx === 0) {
          px = jointX + (leftForkX - jointX) * p.progress;
          py = jointY + (leftForkY - jointY) * p.progress;
        } else if (p.branchIdx === 1) {
          px = jointX + (centerForkX - jointX) * p.progress;
          py = jointY + (centerForkY - jointY) * p.progress;
        } else {
          px = jointX + (rightForkX - jointX) * p.progress;
          py = jointY + (rightForkY - jointY) * p.progress;
        }

        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = siphonGateAligned ? '#00FF41' : '#FFD700';
        ctx.fill();
      });

      // Update global system entropy periodically
      const deltaEntropy = siphonGateAligned ? -0.002 : 0.0015;
      onUpdateEntropy(Math.min(1.0, Math.max(0.001, systemEntropy + deltaEntropy)));

      requestRef.current = requestAnimationFrame(draw);
    };

    requestRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [carbonMass, griefSubsidy, siphonGateAligned, systemEntropy, onUpdateEntropy]);

  const handleToggleSiphon = () => {
    const nextState = !siphonGateAligned;
    setSiphonGateAligned(nextState);
    if (nextState) {
      onAddLog('Fluidic Siphon gate aligned. Dynamic turbulence eliminated.', 'success');
    } else {
      onAddLog('Fluidic Siphon gate closed. Backpressure turbulence expanding.', 'warning');
    }
  };

  return (
    <div id="cantilever-simulator-container" className="flex flex-col h-full bg-[#141618] border-b border-[#2A2D30] p-3 space-y-3">
      <div className="flex justify-between items-start border-b border-[#2A2D30] pb-2">
        <div>
          <CovalentIcon conceptKey="I. Siphon Cantilever & Beta Series" />
        </div>
      </div>

      {selectedNode && (
        <div className="flex items-center justify-between bg-[#0C0D0E] border border-[#00FF41]/30 rounded p-1.5 font-mono text-[9px]">
          <div className="flex items-center gap-1.5 text-[#A0A5AB]">
            <span className="w-1.5 h-1.5 bg-[#00FF41] rounded-full animate-ping shrink-0" />
            <span className="truncate">{covMode ? "🔗 LINKED:" : "🔗 ATTACHED:"} <strong className="text-[#00FF41]">{selectedNode.name}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 text-[#00FF41] text-[8px] font-bold">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span>{covMode ? "AUTO_SYNC" : "AUTO-SYNCED"}</span>
          </div>
        </div>
      )}

      {/* Interactive Canvas Area */}
      <div className="relative flex-1 bg-[#0C0D0E] border border-[#2A2D30] min-h-[180px] overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block" />
        
        {/* HUD Overlay inside Canvas */}
        <div className="absolute top-2 left-2 flex flex-col gap-0.5 pointer-events-none font-mono text-[8px] bg-[#141618]/90 p-1.5 border border-[#2A2D30]">
          <div className="text-[#888] font-bold uppercase">
            {covMode ? "Ψ.INTEGRITY_DIAG:" : "SYSTEM INTEGRITY STATUS:"}
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#666]">{covMode ? "TENSION:" : "CABLE TENSION:"}</span>
            <span className="text-[#00FF41] font-bold">{tension.toFixed(2)} N</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#666]">{covMode ? "JOINT_L:" : "STRESS LOAD:"}</span>
            <span className="text-[#FFD700] font-bold">{compression.toFixed(2)} N</span>
          </div>
        </div>

        <div className="absolute bottom-2 right-2">
          <CovalentIcon conceptKey="Siphon Gate Alignment" onClick={handleToggleSiphon} />
        </div>
      </div>

      {/* Control Matrix Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
        <div className="flex flex-col gap-1">
          <label className="text-[9px] text-[#888] uppercase tracking-wider font-mono flex justify-between">
            <CovalentIcon conceptKey="Carbon Mass" />
            <span className="text-[#00FF41] font-bold">{carbonMass} kg</span>
          </label>
          <input 
            type="range" 
            min="200" 
            max="3000" 
            value={carbonMass} 
            onChange={(e) => setCarbonMass(Number(e.target.value))}
            className="w-full h-1 bg-[#2A2D30] appearance-none cursor-pointer accent-[#00FF41] rounded-sm"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[9px] text-[#888] uppercase tracking-wider font-mono flex justify-between">
            <CovalentIcon conceptKey="Grief Subsidy" />
            <span className="text-[#FFD700] font-bold">{griefSubsidy.toFixed(4)}</span>
          </label>
          <input 
            type="range" 
            min="0" 
            max="300" 
            value={Math.round(griefSubsidy * 100)} 
            onChange={(e) => setGriefSubsidy(Number(e.target.value) / 100)}
            className="w-full h-1 bg-[#2A2D30] appearance-none cursor-pointer accent-[#FFD700] rounded-sm"
          />
        </div>
      </div>
    </div>
  );
}
