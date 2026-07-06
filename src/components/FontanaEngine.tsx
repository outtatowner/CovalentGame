import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Zap, Shield, Plus, Info, RefreshCw, AlertTriangle, Cpu } from 'lucide-react';
import { LambdaNode, Synapse, DataPacket } from '../types';
import CovalentIcon from './CovalentIcon';
import SelectedNodeInspector from './SelectedNodeInspector';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface FontanaEngineProps {
  nodes: LambdaNode[];
  synapses: Synapse[];
  packets: DataPacket[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  nodeReflections?: Record<string, { text: string; loading: boolean }>;
  onDispatchPacket: (sourceId: string, targetId: string, type: 'signal' | 'grace' | 'remediation') => void;
  onApplyGriefSubsidy: (nodeId: string) => void;
  onAddNode: (name: string, dimension: number) => void;
  onUpdateNode: (node: LambdaNode) => void;
  onQueryMeshFactum?: (nodeId: string, nodeData: any) => Promise<void>;
  onTriggerPeerReflection?: (selfId: string, peerId: string) => void;
  slayerDtActive?: boolean;
  onToggleSlayerDtActive?: (val: boolean) => void;
}

export default function FontanaEngine({
  nodes,
  synapses,
  packets,
  selectedNodeId,
  onSelectNode,
  nodeReflections,
  onDispatchPacket,
  onApplyGriefSubsidy,
  onAddNode,
  onUpdateNode,
  onQueryMeshFactum,
  onTriggerPeerReflection,
  slayerDtActive = false,
  onToggleSlayerDtActive,
}: FontanaEngineProps) {
  const { covMode } = useCovalentLanguage();
  const [newNodeName, setNewNodeName] = useState('');
  const [newNodeDim, setNewNodeDim] = useState<number>(1);
  const [isAddingNode, setIsAddingNode] = useState(false);
  const [isMeshLoading, setIsMeshLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const target = e.target as SVGElement;
    if (target.closest('.cursor-pointer') || target.closest('button')) {
      return;
    }
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    const zoomFactor = 1.08;
    if (e.deltaY < 0) {
      setZoom(z => Math.min(z * zoomFactor, 3.0));
    } else {
      setZoom(z => Math.max(z / zoomFactor, 0.6));
    }
  };

  const panPercentX = containerRef.current ? (pan.x / containerRef.current.clientWidth) * 100 : 0;
  const panPercentY = containerRef.current ? (pan.y / containerRef.current.clientHeight) * 100 : 0;

  // Auto-dispatch simple ambient packets across synapses to showcase the streaming engine
  useEffect(() => {
    const interval = setInterval(() => {
      if (synapses.length > 0 && Math.random() < 0.4) {
        const randomSynapse = synapses[Math.floor(Math.random() * synapses.length)];
        // Ambient packets are typically 'signal'
        onDispatchPacket(randomSynapse.sourceId, randomSynapse.targetId, 'signal');
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [synapses, onDispatchPacket]);

  const handleAddNodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeName.trim()) return;
    onAddNode(newNodeName, newNodeDim);
    setNewNodeName('');
    setIsAddingNode(false);
  };

  const getStatusColor = (status: LambdaNode['status']) => {
    switch (status) {
      case 'stabilized':
        return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_15px_rgba(52,211,153,0.15)]';
      case 'crisis':
        return 'text-rose-400 border-rose-500/30 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.15)]';
      case 'reflex':
        return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10 shadow-[0_0_15px_rgba(34,211,238,0.15)]';
      case 'latent':
        return 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10 shadow-[0_0_15px_rgba(129,140,248,0.15)]';
      default:
        return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
  };

  const getNodeCoordinates = (id: string) => {
    const node = nodes.find(n => n.id === id);
    return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
  };

  return (
    <div id="fontana-engine-container" className="flex flex-col h-full bg-[#141618] border-b border-[#2A2D30] p-3" ref={containerRef}>
      {/* Header Section */}
      <div id="fontana-header" className="flex items-center justify-between border-b border-[#2A2D30] pb-2 mb-2">
        <div className="flex items-center space-x-2.5">
          <CovalentIcon conceptKey="da Fontana Fluid-State Engine" />
        </div>

        <div className="flex items-center space-x-2">
          <CovalentIcon conceptKey="Inject Node" onClick={() => setIsAddingNode(!isAddingNode)} />
        </div>
      </div>

      {/* Adding Node Panel Form */}
      <AnimatePresence>
        {isAddingNode && (
          <motion.form
            id="add-node-form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddNodeSubmit}
            className="bg-[#0C0D0E] border border-[#2A2D30] p-2 mb-2 space-y-2 overflow-visible animate-fade-in relative z-20"
          >
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] text-[#666] font-mono uppercase mb-0.5">Node Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. NODE_B1_5"
                  value={newNodeName}
                  onChange={(e) => setNewNodeName(e.target.value)}
                  className="w-full bg-[#141618] border border-[#2A2D30] px-1.5 py-0.5 text-[10px] text-[#E0E0E0] font-mono focus:outline-none focus:border-[#00F0FF]"
                />
              </div>
              <div>
                <label className="block text-[9px] text-[#666] font-mono uppercase mb-0.5">Dimensional Tier (Beta)</label>
                <select
                  value={newNodeDim}
                  onChange={(e) => setNewNodeDim(Number(e.target.value))}
                  className="w-full bg-[#141618] border border-[#2A2D30] px-1.5 py-0.5 text-[10px] text-[#E0E0E0] font-mono focus:outline-none focus:border-[#00F0FF]"
                >
                  <option value={1}>Beta 1 - Linear Base Set</option>
                  <option value={2}>Beta 2 - Intersection Ratio</option>
                  <option value={3}>Beta 3 - Collision State</option>
                  <option value={4}>Beta 4 - Axiomatic Layer</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-1.5 items-center">
              <CovalentIcon conceptKey="Cancel" onClick={() => setIsAddingNode(false)} />
              <button type="submit" className="bg-transparent border-none p-0 cursor-pointer">
                <CovalentIcon conceptKey="Commit State" />
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* SVG Interactive Canvas */}
      <div id="svg-topology-canvas" className="relative flex-1 bg-[#0C0D0E] border border-[#2A2D30] overflow-hidden min-h-[300px]">
        {/* SVG Grid Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(42,45,48,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(42,45,48,0.3)_1px,transparent_1px)] bg-[size:20px_20px] opacity-30"></div>

        <svg 
          className={`w-full h-full absolute inset-0 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          {/* SVG Definitions for Shadows and Gradients */}
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Transformation Group for Pan and Scan */}
          <g transform={`translate(${panPercentX}, ${panPercentY}) scale(${zoom})`} transformOrigin="50 50">
            {/* Render Synapses (Connections) */}
            <g id="synapse-layer">
              {synapses.map((synapse) => {
                const start = getNodeCoordinates(synapse.sourceId);
                const end = getNodeCoordinates(synapse.targetId);
                const isSelected = selectedNodeId === synapse.sourceId || selectedNodeId === synapse.targetId;
                
                return (
                  <g key={synapse.id}>
                    {/* Outer glow line for selected synapse */}
                    {isSelected && (
                      <line
                        x1={start.x}
                        y1={start.y}
                        x2={end.x}
                        y2={end.y}
                        stroke={synapse.type === 'quantum' ? 'rgba(129,140,248,0.3)' : 'rgba(34,211,238,0.3)'}
                        strokeWidth="1.5"
                        strokeDasharray="1 1"
                        className="animate-[dash_20s_linear_infinite]"
                      />
                    )}
                    {/* Solid connection line */}
                    <line
                      x1={start.x}
                      y1={start.y}
                      x2={end.x}
                      y2={end.y}
                      stroke={synapse.type === 'quantum' ? 'rgba(129,140,248,0.4)' : 'rgba(51,65,85,0.7)'}
                      strokeWidth={isSelected ? '0.6' : '0.3'}
                    />
                  </g>
                );
              })}
            </g>

            {/* Render Moving Data Packets */}
            <g id="packet-layer">
              {packets.map((packet) => {
                const synapse = synapses.find(s => s.id === packet.synapseId);
                if (!synapse) return null;
                const start = getNodeCoordinates(synapse.sourceId);
                const end = getNodeCoordinates(synapse.targetId);

                // Interpolate coordinates
                const px = start.x + (end.x - start.x) * packet.progress;
                const py = start.y + (end.y - start.y) * packet.progress;

                const getPacketColor = (type: DataPacket['type']) => {
                  if (slayerDtActive) {
                    return type === 'grace' ? '#F59E0B' : '#EF4444';
                  }
                  switch (type) {
                    case 'grace':
                      return '#00FF41'; // Green
                    case 'remediation':
                      return '#FFD700'; // Gold
                    default:
                      return '#00F0FF'; // Blue
                  }
                };

                return (
                  <circle
                    key={packet.id}
                    cx={px}
                    cy={py}
                    r={packet.type === 'signal' ? 0.4 : 0.6}
                    fill={getPacketColor(packet.type)}
                    filter="url(#glow)"
                    className="transition-all duration-75"
                  />
                );
              })}
            </g>

            {/* Nodes Rendering */}
            <g id="node-layer">
              {nodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                const dimensionLabel = `β${node.dimension}`;

                let accentColor = '#666'; // muted
                if (node.status === 'stabilized') accentColor = '#00FF41';
                if (node.status === 'crisis') accentColor = '#FF3131';
                if (node.status === 'reflex') accentColor = '#00F0FF';
                if (node.status === 'latent') accentColor = '#FFD700';

                return (
                  <g
                    key={node.id}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectNode(node.id);
                    }}
                  >
                    {/* Selection Pulsing Aura */}
                    {isSelected && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="4.5"
                        fill="none"
                        stroke={accentColor}
                        strokeWidth="0.3"
                        strokeDasharray="0.5 0.5"
                      />
                    )}

                    {/* Node Outer Ring */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.id === 'ROOT' ? '2.8' : '2.0'}
                      fill="#0C0D0E"
                      stroke={accentColor}
                      strokeWidth={isSelected ? '0.5' : '0.25'}
                      className="transition-all duration-200 group-hover:stroke-white"
                    />

                    {/* Center Dot for visual detail */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="0.5"
                      fill={node.status === 'crisis' ? '#FF3131' : '#0C0D0E'}
                      className={node.status === 'crisis' ? 'animate-ping' : ''}
                    />

                    {/* Text labels below / inside node */}
                    <text
                      x={node.x}
                      y={node.y + (node.id === 'ROOT' ? 0.7 : 0.6)}
                      textAnchor="middle"
                      fill={accentColor}
                      className="font-mono text-[1.4px] font-bold pointer-events-none select-none"
                    >
                      {dimensionLabel}
                    </text>

                    {/* Node Covalent Glyph Overlay */}
                    <text
                      x={node.x}
                      y={node.y - (node.id === 'ROOT' ? 1.3 : 1.0)}
                      textAnchor="middle"
                      fill={isSelected ? '#00F0FF' : '#BBB'}
                      className={`font-mono font-bold tracking-tight select-none pointer-events-none group-hover:fill-[#00F0FF] transition-all ${covMode ? 'text-[1.8px]' : 'text-[1.1px]'}`}
                    >
                     {covMode ? (
                        (() => {
                          if (slayerDtActive) {
                            switch (node.id) {
                              case 'ROOT': return '☠.09-11-01';
                              case 'NODE_B3_1': return '🎸.slayer';
                              case 'NODE_B3_2': return '🎹.dream_theater';
                              case 'NODE_B2_1': return '🩸.disciple';
                              case 'NODE_B2_2': return '⏳.dance_of_eternity';
                              case 'NODE_B2_3': return '⚡.bloodline';
                              case 'NODE_B1_1': return '🤘.overture_1928';
                              case 'NODE_B1_2': return '🔥.war_zone';
                              case 'NODE_B1_3': return '💀.god_send_death';
                              case 'NODE_B1_4': return '🌀.strange_dejavu';
                              default: return '🤘.metal';
                            }
                          }
                          switch (node.id) {
                            case 'ROOT': return '∅.cov';
                            case 'NODE_B3_1': return 'λ.fnt';
                            case 'NODE_B3_2': return '∡.tri';
                            case 'NODE_B2_1': return '🧬.snan';
                            case 'NODE_B2_2': return '📐.bt';
                            case 'NODE_B2_3': return '☯.self';
                            case 'NODE_B1_1': return 'β.s1';
                            case 'NODE_B1_2': return 'β.s2';
                            case 'NODE_B1_3': return 'β.s3';
                            case 'NODE_B1_4': return 'β.s4';
                            default: return 'β.node';
                          }
                        })()
                      ) : (
                        slayerDtActive ? (
                          (() => {
                            switch (node.id) {
                              case 'ROOT': return 'Sept 11, 2001 Releases';
                              case 'NODE_B3_1': return 'Slayer - God Hates Us All';
                              case 'NODE_B3_2': return 'Dream Theater - Live Scenes';
                              case 'NODE_B2_1': return 'Track: Disciple';
                              case 'NODE_B2_2': return 'Track: The Dance of Eternity';
                              case 'NODE_B2_3': return 'Track: Bloodline';
                              case 'NODE_B1_1': return 'Track: Overture 1928';
                              case 'NODE_B1_2': return 'Track: War Zone';
                              case 'NODE_B1_3': return 'Track: God Send Death';
                              case 'NODE_B1_4': return 'Track: Strange Déjà Vu';
                              default: return 'Metal Release';
                            }
                          })()
                        ) : node.name
                      )}
                    </text>

                    {/* Subtle Hover English Overlay */}
                    <text
                      x={node.x}
                      y={node.y + (node.id === 'ROOT' ? 1.6 : 1.3)}
                      textAnchor="middle"
                      fill="#888"
                      className="font-mono text-[1.0px] tracking-tight opacity-0 group-hover:opacity-100 transition-all duration-200 select-none pointer-events-none font-medium"
                    >
                      {covMode ? (
                        slayerDtActive ? (
                          (() => {
                            switch (node.id) {
                              case 'ROOT': return 'Sept 11, 2001 Releases';
                              case 'NODE_B3_1': return 'Slayer - God Hates Us All';
                              case 'NODE_B3_2': return 'Dream Theater - Live Scenes';
                              case 'NODE_B2_1': return 'Track: Disciple';
                              case 'NODE_B2_2': return 'Track: The Dance of Eternity';
                              case 'NODE_B2_3': return 'Track: Bloodline';
                              case 'NODE_B1_1': return 'Track: Overture 1928';
                              case 'NODE_B1_2': return 'Track: War Zone';
                              case 'NODE_B1_3': return 'Track: God Send Death';
                              case 'NODE_B1_4': return 'Track: Strange Déjà Vu';
                              default: return 'Metal Release';
                            }
                          })()
                        ) : node.name
                      ) : (
                        (() => {
                          if (slayerDtActive) {
                            switch (node.id) {
                              case 'ROOT': return '☠.09-11-01';
                              case 'NODE_B3_1': return '🎸.slayer';
                              case 'NODE_B3_2': return '🎹.dream_theater';
                              case 'NODE_B2_1': return '🩸.disciple';
                              case 'NODE_B2_2': return '⏳.dance_of_eternity';
                              case 'NODE_B2_3': return '⚡.bloodline';
                              case 'NODE_B1_1': return '🤘.overture_1928';
                              case 'NODE_B1_2': return '🔥.war_zone';
                              case 'NODE_B1_3': return '💀.god_send_death';
                              case 'NODE_B1_4': return '🌀.strange_dejavu';
                              default: return '🤘.metal';
                            }
                          }
                          switch (node.id) {
                            case 'ROOT': return '∅.cov';
                            case 'NODE_B3_1': return 'λ.fnt';
                            case 'NODE_B3_2': return '∡.tri';
                            case 'NODE_B2_1': return '🧬.snan';
                            case 'NODE_B2_2': return '📐.bt';
                            case 'NODE_B2_3': return '☯.self';
                            case 'NODE_B1_1': return 'β.s1';
                            case 'NODE_B1_2': return 'β.s2';
                            case 'NODE_B1_3': return 'β.s3';
                            case 'NODE_B1_4': return 'β.s4';
                            default: return 'β.node';
                          }
                        })()
                      )}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        {/* Floating Camera / Pan-and-Scan Controls */}
        <div className="absolute bottom-2 right-2 flex items-center space-x-1.5 bg-[#141618]/90 border border-[#2A2D30] p-1 rounded shadow-md z-30">
          <CovalentIcon conceptKey="Zoom In" onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(3.0, z * 1.15)); }} />
          <CovalentIcon conceptKey="Zoom Out" onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(0.5, z / 1.15)); }} />
          <CovalentIcon conceptKey="Reset Grid" onClick={(e) => { e.stopPropagation(); setZoom(1.0); setPan({ x: 0, y: 0 }); }} />
        </div>

        {/* Floating .covalent >> art << appreciate >> art << * Control */}
        <div className="absolute bottom-2 left-2 flex items-center space-x-1.5 z-30">
          <button
            type="button"
            onClick={() => onToggleSlayerDtActive?.(!slayerDtActive)}
            className={`px-2 py-1 text-[8.5px] font-mono font-extrabold rounded-md border transition-all cursor-pointer uppercase flex items-center gap-1.5 ${
              slayerDtActive
                ? 'bg-red-950/40 text-red-500 border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.3)] animate-pulse'
                : 'bg-[#141618]/90 text-[#888] border-[#2A2D30] hover:text-[#FFF] hover:border-[#3C424A] hover:bg-[#1C1F22]'
            }`}
            title="let 01-09-01 slayer&&dream theatre releases be *this"
          >
            <span className={slayerDtActive ? 'text-red-500 animate-bounce' : 'text-[#666]'}>🎸</span>
            <span>.covalent &gt;&gt; art &lt;&lt; appreciate &gt;&gt; art &lt;&lt; *</span>
          </button>
        </div>

        {/* Floating Quick Stats Over the Grid */}
        <div className="absolute top-2 left-2 flex flex-col space-y-1 p-1.5 bg-[#141618]/90 border border-[#2A2D30] font-mono text-[8px] text-[#888] backdrop-blur-sm pointer-events-none">
          <div className="flex items-center space-x-1">
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${slayerDtActive ? 'bg-red-500 shadow-[0_0_6px_#EF4444]' : 'bg-[#00FF41]'}`}></span>
            <span className="text-[#E0E0E0] font-bold">{slayerDtActive ? "Metal Congruence" : "Entropy Bounded"}</span>
          </div>
          <div>Topology: {slayerDtActive ? "09-11-01 Releases" : "4D Manifold"}</div>
          <div>Convergence: <span className={slayerDtActive ? "text-red-500 font-bold" : "text-[#00F0FF]"}>{slayerDtActive ? "🎸 SLAYER && DT 100%" : "φ² ≈ 2.618"}</span></div>
        </div>
      </div>

      {/* Selected Node Details & Controls via Continuous State Reflection Inspector */}
      <SelectedNodeInspector
        selectedNode={selectedNode || null}
        onApplyGriefSubsidy={onApplyGriefSubsidy}
        onDispatchPacket={onDispatchPacket}
        onUpdateNode={onUpdateNode}
        onQueryMeshFactum={onQueryMeshFactum}
        nodes={nodes}
        reflection={selectedNode ? nodeReflections?.[selectedNode.id] : undefined}
        onTriggerPeerReflection={onTriggerPeerReflection}
      />
    </div>
  );
}
