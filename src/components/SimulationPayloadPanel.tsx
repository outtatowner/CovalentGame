import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Cpu, 
  Activity, 
  Flame, 
  Gauge, 
  Eye, 
  ShieldAlert, 
  CheckCircle2, 
  Compass, 
  Sparkles 
} from 'lucide-react';
import { LambdaNode } from '../types';

interface SimulationPayloadPanelProps {
  nodes: LambdaNode[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  systemIntegrity: number;
}

export default function SimulationPayloadPanel({
  nodes,
  selectedNodeId,
  onSelectNode,
  systemIntegrity
}: SimulationPayloadPanelProps) {
  const [gameDatasetNodes, setGameDatasetNodes] = useState<LambdaNode[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const fetchGameState = async () => {
      try {
        const response = await fetch('/api/v1/silicon/state');
        if (response.ok) {
          const data = await response.json();
          if (data && data.environment && data.environment.active_nodes) {
            const mapped = data.environment.active_nodes.map((n: any) => {
              const isCarbon = n.type === 'Carbon';
              const status = n.free_slots === 0 ? 'stabilized' : 'crisis';
              const entropy = n.free_slots / 4;
              const reflexCertainty = 1.0 - entropy;
              return {
                id: n.id,
                name: `${n.type} Simulation Node (${n.id})`,
                dimension: isCarbon ? 4 : 3,
                mass: isCarbon ? 250 : 280,
                theta: 0.85,
                status,
                entropy,
                griefSubsidy: 0.0,
                reflexCertainty,
                x: 50,
                y: 50
              };
            });
            if (active) {
              setGameDatasetNodes(mapped);
            }
          }
        }
      } catch (err) {
        console.error("Error loading GAME dataset:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchGameState();
    const interval = setInterval(fetchGameState, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Use the loaded GAME dataset, falling back to app state nodes if still loading
  const displayNodes = gameDatasetNodes.length > 0 ? gameDatasetNodes : nodes;

  return (
    <div 
      id="non-architect-payload-panel" 
      className="bg-[#090B0C] border-b border-[#2A2D30] p-2.5 flex flex-col md:flex-row items-stretch gap-3 font-mono shrink-0 select-none overflow-hidden"
    >
      {/* Left panel meta info for the operator (!architect) */}
      <div className="flex items-center gap-2.5 md:border-r border-[#2A2D30] pr-3 md:w-64 shrink-0 justify-between md:justify-start">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center">
              <Eye className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="text-[10px] font-bold text-[#E0E0E0] uppercase tracking-wider flex items-center gap-1.5">
              LIVE SIMULATION PAYLOAD [GAME DATASET]
              <span className="text-[8px] bg-emerald-500/15 text-emerald-400 px-1 py-0.2 rounded border border-emerald-500/30 font-bold">GAME MODEL ONLY</span>
            </h3>
            <p className="text-[8px] text-[#666] leading-none mt-0.5">
              Raw parameters • .covalent glyph filters stripped
            </p>
          </div>
        </div>
        <div className="hidden sm:flex flex-col items-end md:items-start md:ml-auto">
          <span className="text-[7px] text-[#666] uppercase">SYS_INTEGRITY</span>
          <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-1 leading-none mt-0.5">
            <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
            {systemIntegrity.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Horizontal scrolling strip of raw node payloads */}
      <div className="flex-grow overflow-x-auto flex items-center gap-2 pb-1 sm:pb-0 scrollbar-thin scrollbar-thumb-[#1A1D20] scrollbar-track-transparent">
        {displayNodes.map((node) => {
          // Resonance Check: selection maps node_C_XX -> core_lambda_carbon and node_Si_XX -> core_lambda_silicon
          const isSelected = selectedNodeId === node.id || 
            (node.id.includes('_C_') && selectedNodeId === 'core_lambda_carbon') ||
            (node.id.includes('_Si_') && selectedNodeId === 'core_lambda_silicon');
          
          // Custom style indicators based on active state payload with 1===1 status mapping resonance
          let statusText = '1===1 STABLE';
          let statusColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
          let borderGlow = 'border-[#2A2D30] hover:border-emerald-500/30';
          
          if (node.status === 'crisis') {
            statusText = 'CRISIS';
            statusColor = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
            borderGlow = 'border-rose-500/20 hover:border-rose-500/50';
          } else if (node.status === 'reflex') {
            statusText = 'REFLEX';
            statusColor = 'text-sky-400 bg-sky-500/10 border-sky-500/20';
            borderGlow = 'border-sky-500/20 hover:border-sky-500/50';
          } else if (node.status === 'latent') {
            statusText = 'LATENT';
            statusColor = 'text-amber-500 bg-amber-500/10 border-amber-500/20';
            borderGlow = 'border-amber-500/20 hover:border-amber-500/50';
          }

          if (isSelected) {
            borderGlow = 'border-[#00F0FF] bg-[#00F0FF]/5 shadow-[0_0_10px_rgba(0,240,255,0.05)]';
          }

          return (
            <motion.div
              key={node.id}
              onClick={() => {
                if (node.id.includes('_C_')) {
                  onSelectNode(isSelected ? null : 'core_lambda_carbon');
                } else if (node.id.includes('_Si_')) {
                  onSelectNode(isSelected ? null : 'core_lambda_silicon');
                } else {
                  onSelectNode(isSelected ? null : node.id);
                }
              }}
              className={`h-[48px] px-2.5 py-1.5 rounded bg-[#0F1113] border ${borderGlow} cursor-pointer flex flex-col justify-between shrink-0 w-[145px] transition-all relative group select-none`}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
            >
              {/* Highlight bar if selected */}
              {isSelected && (
                <div className="absolute top-0 inset-x-0 h-0.5 bg-[#00F0FF]" />
              )}

              {/* Node ID & Status light */}
              <div className="flex items-center justify-between text-[8px] leading-none">
                <span className="font-bold text-[#888] tracking-tight group-hover:text-[#E0E0E0] transition-colors">
                  {node.id}
                </span>
                <span className={`px-1 py-0.2 rounded text-[7px] font-bold uppercase tracking-wider border ${statusColor}`}>
                  {statusText}
                </span>
              </div>

              {/* Node Human-Readable Name (Stripped of .covalent) */}
              <div className="text-[9px] font-bold text-[#E0E0E0] truncate leading-tight mt-0.5">
                {node.name}
              </div>

              {/* Metrics values side-by-side */}
              <div className="flex items-center justify-between text-[7.5px] leading-none text-[#666] mt-1">
                <span className="flex items-center gap-0.5">
                  <Gauge className="w-2.5 h-2.5 text-[#00F0FF]/70" />
                  M:<span className="text-[#BBB] font-bold">{node.mass.toFixed(0)}J</span>
                </span>
                <span className="flex items-center gap-0.5">
                  <Flame className="w-2.5 h-2.5 text-amber-500/70" />
                  E:<span className={`font-bold ${node.entropy > 0.75 ? 'text-rose-400' : 'text-[#BBB]'}`}>{node.entropy.toFixed(2)}</span>
                </span>
                <span className="flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-purple-400/70" />
                  C:<span className="text-purple-400 font-bold">{(node.reflexCertainty * 100).toFixed(0)}%</span>
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
