import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  Search, 
  TrendingUp, 
  Layers, 
  Heart, 
  ShieldAlert, 
  Flame, 
  Check, 
  Sparkles, 
  ChevronRight, 
  Copy, 
  Sliders, 
  RotateCcw, 
  SlidersHorizontal,
  Compass
} from 'lucide-react';
import { LambdaNode, Synapse } from '../types';
import { toCovalentGlyphs, useCovalentLanguage } from '../lib/covalent-lang';

interface UserSeedLedgerProps {
  nodes: LambdaNode[];
  synapses: Synapse[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onUpdateNode: (node: LambdaNode) => void;
  onDispatchPacket: (sourceId: string, targetId: string, type: 'signal' | 'grace' | 'remediation') => void;
  onApplyGriefSubsidy: (nodeId: string) => void;
  onAddLog: (text: string, type?: 'system' | 'success' | 'error' | 'output' | 'header' | 'special') => void;
}

export default function UserSeedLedger({
  nodes,
  synapses,
  selectedNodeId,
  onSelectNode,
  onUpdateNode,
  onDispatchPacket,
  onApplyGriefSubsidy,
  onAddLog,
}: UserSeedLedgerProps) {
  const { covMode } = useCovalentLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'stabilized' | 'crisis' | 'reflex' | 'latent'>('all');
  const [sortBy, setSortBy] = useState<'id' | 'mass' | 'entropy' | 'certainty'>('id');
  const [copiedText, setCopiedText] = useState(false);

  // Filter and sort nodes dynamically for precise stable analysis
  const filteredNodes = useMemo(() => {
    return nodes
      .filter(node => {
        const matchesSearch = 
          node.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          node.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || node.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'mass') return b.mass - a.mass;
        if (sortBy === 'entropy') return b.entropy - a.entropy;
        if (sortBy === 'certainty') return b.reflexCertainty - a.reflexCertainty;
        return a.id.localeCompare(b.id);
      });
  }, [nodes, searchTerm, statusFilter, sortBy]);

  // Overall statistics derived for human reading
  const stats = useMemo(() => {
    const count = nodes.length;
    if (count === 0) return { avgEntropy: 0, avgCertainty: 0, totalMass: 0, crisisCount: 0 };
    const avgEntropy = nodes.reduce((sum, n) => sum + n.entropy, 0) / count;
    const avgCertainty = nodes.reduce((sum, n) => sum + n.reflexCertainty, 0) / count;
    const totalMass = nodes.reduce((sum, n) => sum + n.mass, 0);
    const crisisCount = nodes.filter(n => n.status === 'crisis').length;
    return { avgEntropy, avgCertainty, totalMass, crisisCount };
  }, [nodes]);

  // Handle local state actions cleanly with logging
  const handleApplyGrace = (node: LambdaNode) => {
    const updatedNode = {
      ...node,
      entropy: Math.max(0.01, node.entropy - 0.25),
      reflexCertainty: Math.min(0.99, node.reflexCertainty + 0.15)
    };
    if (updatedNode.entropy <= 0.75 && updatedNode.status === 'crisis') {
      updatedNode.status = 'stabilized';
    }
    onUpdateNode(updatedNode);
    onAddLog(`[HUMAN_UX] Applied tactical grace pulse to Node ${node.id}. Entropy reduced by 25%.`, 'success');
  };

  const handleApplySubsidy = (node: LambdaNode) => {
    onApplyGriefSubsidy(node.id);
    onAddLog(`[HUMAN_UX] Initiated Banach contraction conformal transformation on Node ${node.id}.`, 'system');
  };

  const handleCopyJSON = () => {
    const cleanNodes = nodes.map(n => ({
      id: n.id,
      name: n.name,
      dimension: n.dimension,
      mass: n.mass,
      theta: n.theta,
      status: n.status,
      entropy: n.entropy,
      griefSubsidy: n.griefSubsidy,
      reflexCertainty: n.reflexCertainty,
      description: n.description,
      type: n.type,
      coords: n.coords
    }));
    const cleanSynapses = synapses.map(s => ({
      id: s.id,
      sourceId: s.sourceId,
      targetId: s.targetId,
      tension: s.tension,
      type: s.type
    }));
    const dataString = JSON.stringify({ nodes: cleanNodes, synapses: cleanSynapses }, null, 2);
    navigator.clipboard.writeText(dataString);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
    onAddLog(`[HUMAN_UX] Seed compendium JSON state copied to clipboard.`, 'success');
  };

  return (
    <div id="panel-user-seed-ledger" className="flex-1 overflow-y-auto p-4 bg-[#0A0D0E] text-[#00F0FF] font-mono space-y-4">
      {/* Visual Header with Covalent details */}
      <div className="border border-[#00F0FF]/30 bg-[#00F0FF]/5 p-3.5 rounded flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-[0_0_15px_rgba(0,240,255,0.05)]">
        <div>
          <h1 className="text-sm font-bold tracking-widest text-[#00F0FF] flex items-center gap-2 uppercase">
            <Database className="w-4 h-4 text-rose-400" />
            <span title={covMode ? "Seed Core Ledger" : "Seed Core Data Ledger"}>
              {covMode ? toCovalentGlyphs("Seed Core Ledger") : "Seed Core Data Ledger"}
            </span>
          </h1>
          <h2 className="text-[10px] text-[#888] mt-1 flex items-center gap-1.5 leading-relaxed">
            <span title={covMode ? "Static ledger for human operator audit & review." : "A static, stabilized, non-spatial representation of the active topology seed contents."}>
              {covMode 
                ? toCovalentGlyphs("Static ledger for human operator audit & review.") 
                : "A static, stabilized, non-spatial representation of active topology seed contents."}
            </span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyJSON}
            className="px-2.5 py-1 text-[9px] font-bold border border-[#2A2D30] bg-[#141618] text-[#E0E0E0] hover:text-[#FFF] hover:border-[#444] transition-all rounded cursor-pointer uppercase flex items-center gap-1.5"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>{covMode ? toCovalentGlyphs("COPIED") : "COPIED"}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#888]" />
                <span>{covMode ? toCovalentGlyphs("COPY SEED") : "COPY SEED JSON"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Human UX Bento Stats Panel in native .covalent lang sizing */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#101315] border border-[#2A2D30] p-3 rounded flex flex-col justify-between h-[85px] hover:border-[#00F0FF]/30 transition-all">
          <div className="flex items-center justify-between text-[#888]">
            <span className="text-[8px] uppercase tracking-wider font-semibold" title={covMode ? "TOTAL MASS" : "Total Node Mass"}>
              {covMode ? toCovalentGlyphs("TOTAL MASS") : "Total Node Mass"}
            </span>
            <TrendingUp className="w-3.5 h-3.5 text-[#00F0FF]" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-lg font-bold text-[#00F0FF]">
              {stats.totalMass.toLocaleString()}
            </span>
            <span className="text-[8px] text-[#666] uppercase font-bold" title={covMode ? "JOULES" : "Joules"}>
              {covMode ? toCovalentGlyphs("JOULES") : "Joules"}
            </span>
          </div>
        </div>

        <div className="bg-[#101315] border border-[#2A2D30] p-3 rounded flex flex-col justify-between h-[85px] hover:border-amber-500/30 transition-all">
          <div className="flex items-center justify-between text-[#888]">
            <span className="text-[8px] uppercase tracking-wider font-semibold" title={covMode ? "AVG ENTROPY" : "Avg Entropy"}>
              {covMode ? toCovalentGlyphs("AVG ENTROPY") : "Avg Entropy"}
            </span>
            <Flame className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className={`text-lg font-bold ${stats.avgEntropy > 0.5 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {(stats.avgEntropy * 100).toFixed(1)}%
            </span>
            <span className="text-[8px] text-[#666] uppercase font-bold" title={covMode ? "THERMAL DRIFT" : "thermal drift"}>
              {covMode ? toCovalentGlyphs("THERMAL DRIFT") : "thermal drift"}
            </span>
          </div>
        </div>

        <div className="bg-[#101315] border border-[#2A2D30] p-3 rounded flex flex-col justify-between h-[85px] hover:border-purple-400/30 transition-all">
          <div className="flex items-center justify-between text-[#888]">
            <span className="text-[8px] uppercase tracking-wider font-semibold" title={covMode ? "CERTAINTY" : "Reflex Certainty"}>
              {covMode ? toCovalentGlyphs("CERTAINTY") : "Reflex Certainty"}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-lg font-bold text-purple-400">
              {(stats.avgCertainty * 100).toFixed(1)}%
            </span>
            <span className="text-[8px] text-[#666] uppercase font-bold" title={covMode ? "HOMEO CONFIDENCE" : "homeostatic confidence"}>
              {covMode ? toCovalentGlyphs("HOMEO CONFIDENCE") : "homeostatic confidence"}
            </span>
          </div>
        </div>

        <div className="bg-[#101315] border border-[#2A2D30] p-3 rounded flex flex-col justify-between h-[85px] hover:border-rose-500/30 transition-all">
          <div className="flex items-center justify-between text-[#888]">
            <span className="text-[8px] uppercase tracking-wider font-semibold" title={covMode ? "CRISIS ANOMALIES" : "Crisis Anomaly Exceptions"}>
              {covMode ? toCovalentGlyphs("CRISIS ANOMALIES") : "Crisis Anomaly Exceptions"}
            </span>
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className={`text-lg font-bold ${stats.crisisCount > 0 ? 'text-[#FF3131]' : 'text-[#00FF41]'}`}>
              {stats.crisisCount}
            </span>
            <span className="text-[8px] text-[#666] uppercase font-bold" title={covMode ? "NODES ACTIVE" : "nodes active"}>
              {covMode ? toCovalentGlyphs("NODES ACTIVE") : "nodes active"}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#101315] border border-[#2A2D30] p-3 rounded flex flex-col lg:flex-row gap-3 items-center justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#666]" />
          <input
            type="text"
            placeholder={covMode ? toCovalentGlyphs("Search seed state...") : "Search active seed nodes..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0C0D0E] border border-[#2A2D30] pl-8 pr-3 py-1 text-xs text-[#E0E0E0] font-mono rounded focus:outline-none focus:border-[#00F0FF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto justify-end text-[10px]">
          <div className="flex items-center gap-1.5">
            <span className="text-[#666] uppercase tracking-wider text-[8px] font-bold" title={covMode ? "FLTR:" : "Filter:"}>
              {covMode ? toCovalentGlyphs("FLTR:") : "Filter:"}
            </span>
            <div className="flex gap-1 bg-[#0C0D0E] border border-[#2A2D30] p-0.5 rounded">
              {(['all', 'stabilized', 'crisis', 'reflex', 'latent'] as const).map(f => {
                const labelText = f === 'all' ? 'all' : f === 'stabilized' ? 'stabl' : f === 'crisis' ? 'cris' : f === 'reflex' ? 'rflx' : 'ltnt';
                return (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition-all cursor-pointer ${
                      statusFilter === f 
                        ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40' 
                        : 'text-[#666] hover:text-[#BBB]'
                    }`}
                  >
                    {covMode ? toCovalentGlyphs(labelText.toUpperCase()) : labelText}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#666] uppercase tracking-wider text-[8px] font-bold" title={covMode ? "SORT:" : "Sort:"}>
              {covMode ? toCovalentGlyphs("SORT:") : "Sort:"}
            </span>
            <div className="flex gap-1 bg-[#0C0D0E] border border-[#2A2D30] p-0.5 rounded">
              {(['id', 'mass', 'entropy', 'certainty'] as const).map(s => {
                const labelText = s === 'id' ? 'id' : s === 'mass' ? 'mass' : s === 'entropy' ? 'entr' : 'cert';
                return (
                  <button
                    key={s}
                    onClick={() => setSortBy(s)}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition-all cursor-pointer ${
                      sortBy === s 
                        ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40' 
                        : 'text-[#666] hover:text-[#BBB]'
                    }`}
                  >
                    {covMode ? toCovalentGlyphs(labelText.toUpperCase()) : labelText}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Node Stable Data Ledger Table */}
      <div className="bg-[#101315] border border-[#2A2D30] rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-[10px]">
            <thead className="bg-[#0C0D0E] text-[#666] uppercase border-b border-[#2A2D30] text-[8px] tracking-wider font-bold">
              <tr>
                <th className="p-3" title={covMode ? "NODE ID / NAME" : "Node ID / Name"}>
                  {covMode ? toCovalentGlyphs("NODE ID / NAME") : "Node ID / Name"}
                </th>
                <th className="p-3 text-center" title={covMode ? "BETA TIER" : "Beta Tier"}>
                  {covMode ? toCovalentGlyphs("BETA TIER") : "Beta Tier"}
                </th>
                <th className="p-3" title={covMode ? "STATUS" : "Status"}>
                  {covMode ? toCovalentGlyphs("STATUS") : "Status"}
                </th>
                <th className="p-3 text-right" title={covMode ? "MASS (J)" : "Mass (J)"}>
                  {covMode ? toCovalentGlyphs("MASS (J)") : "Mass (J)"}
                </th>
                <th className="p-3 text-right" title={covMode ? "ENTROPY" : "Entropy"}>
                  {covMode ? toCovalentGlyphs("ENTROPY") : "Entropy"}
                </th>
                <th className="p-3 text-right" title={covMode ? "CERTAINTY" : "Certainty"}>
                  {covMode ? toCovalentGlyphs("CERTAINTY") : "Certainty"}
                </th>
                <th className="p-3 text-center" title={covMode ? "OPERATIONS" : "Operations / Actions"}>
                  {covMode ? toCovalentGlyphs("OPERATIONS") : "Operations / Actions"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#202326]">
              {filteredNodes.length > 0 ? (
                filteredNodes.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  
                  let statusColor = 'text-slate-400 bg-slate-400/10 border-slate-500/20';
                  if (node.status === 'stabilized') statusColor = 'text-[#00FF41] bg-[#00FF41]/10 border-[#00FF41]/20';
                  if (node.status === 'crisis') statusColor = 'text-[#FF3131] bg-[#FF3131]/10 border-[#FF3131]/20';
                  if (node.status === 'reflex') statusColor = 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/20';
                  if (node.status === 'latent') statusColor = 'text-amber-500 bg-amber-500/10 border-amber-500/20';

                  return (
                    <tr 
                      key={node.id} 
                      className={`hover:bg-[#14181B]/60 transition-all ${isSelected ? 'bg-[#00F0FF]/5 border-l-2 border-l-[#00F0FF]' : ''}`}
                    >
                      <td className="p-3">
                        <div className="font-bold text-[#E0E0E0]">{node.id}</div>
                        <div className="text-[9px] text-[#666] mt-0.5">{covMode ? toCovalentGlyphs(node.name) : node.name}</div>
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-1.5 py-0.5 bg-[#0C0D0E] border border-[#2A2D30] rounded text-[9px] text-[#BBB]">
                          β{node.dimension}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-bold border ${statusColor}`}>
                          {node.status === 'stabilized'
                            ? (covMode ? toCovalentGlyphs("1===1") : "1===1 STABLE")
                            : (covMode ? toCovalentGlyphs(node.status.substring(0,4).toUpperCase()) : node.status)}
                        </span>
                      </td>
                      <td className="p-3 text-right font-bold text-[#BBB]">{node.mass.toFixed(1)}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <div className="w-12 h-1 bg-[#0C0D0E] rounded overflow-hidden border border-[#2A2D30] hidden md:block">
                            <div 
                              className={`h-full ${node.entropy > 0.75 ? 'bg-[#FF3131]' : 'bg-amber-500'}`} 
                              style={{ width: `${node.entropy * 100}%` }}
                            ></div>
                          </div>
                          <span className={node.entropy > 0.75 ? 'text-[#FF3131] font-bold' : 'text-amber-500'}>
                            {node.entropy.toFixed(3)}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-right text-[#00F0FF] font-bold">{(node.reflexCertainty * 100).toFixed(0)}%</td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onSelectNode(node.id)}
                            className="px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider bg-[#0C0D0E] hover:bg-[#1A1D20] text-[#BBB] hover:text-[#00F0FF] border border-[#2A2D30] rounded transition-all cursor-pointer"
                            title="Inspect in workspace"
                          >
                            {covMode ? toCovalentGlyphs("INSP") : "INSPECT"}
                          </button>
                          
                          <button
                            onClick={() => handleApplyGrace(node)}
                            disabled={node.entropy <= 0.05}
                            className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider border rounded transition-all cursor-pointer ${
                              node.entropy <= 0.05
                                ? 'border-[#2A2D30] text-[#555] cursor-not-allowed bg-transparent'
                                : 'border-[#00FF41]/30 bg-[#00FF41]/5 text-[#00FF41] hover:bg-[#00FF41]/15 hover:border-[#00FF41]'
                            }`}
                            title="Apply Grace entropy reduction pulse"
                          >
                            {covMode ? toCovalentGlyphs("GRAC") : "GRACE"}
                          </button>

                          <button
                            onClick={() => handleApplySubsidy(node)}
                            className="px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider border border-rose-500/30 bg-rose-500/5 text-rose-400 hover:bg-rose-500/15 hover:border-rose-500 rounded transition-all cursor-pointer"
                            title="Apply Grief Subsidy contraction"
                          >
                            {covMode ? toCovalentGlyphs("SUBS") : "SUBSIDY"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-[#666] font-bold" title={covMode ? "NO NODES MATCH CRITERIA" : "No active seed nodes match the specified search or filter criteria."}>
                    {covMode ? toCovalentGlyphs("NO NODES MATCH CRITERIA") : "No active seed nodes match the specified search or filter criteria."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Synapse Linkages Registry in native .covalent high-density formatting */}
      <div className="bg-[#101315] border border-[#2A2D30] rounded p-4">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5" title={covMode ? "SYNAPSE LINKAGES REGISTER" : "Active Synapse Linkages Invariant Register"}>
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          <span>{covMode ? toCovalentGlyphs("SYNAPSE LINKAGES REGISTER") : "Active Synapse Linkages Invariant Register"}</span>
        </h3>
        <p className="text-[9px] text-[#666] font-mono mb-3" title={covMode ? "SYNAPSE ROUTING CONDUITS" : "List of persistent physical structures and conduits that route packets between discrete dimensions."}>
          {covMode 
            ? toCovalentGlyphs("SYNAPSE ROUTING CONDUITS") 
            : "List of persistent physical structures and conduits that route packets between discrete dimensions."}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {synapses.map((synapse) => {
            return (
              <div 
                key={synapse.id} 
                className="bg-[#0C0D0E] border border-[#2A2D30] p-2.5 rounded flex flex-col justify-between font-mono text-[9px] hover:border-indigo-500/30 transition-all"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="px-1.5 py-0.5 bg-[#141618] text-[#888] rounded text-[8px] font-bold border border-[#2A2D30]">
                    {covMode ? toCovalentGlyphs("ID:") : "ID:"} {synapse.id}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${
                    synapse.type === 'quantum' 
                      ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                      : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                  }`}>
                    {covMode ? toCovalentGlyphs(synapse.type.toUpperCase()) : synapse.type.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center justify-between my-2 py-1 px-1.5 bg-[#141618] rounded border border-[#202326]">
                  <span className="text-[#00F0FF] font-bold">{covMode ? toCovalentGlyphs(synapse.sourceId) : synapse.sourceId}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#666] animate-pulse" />
                  <span className="text-amber-500 font-bold">{covMode ? toCovalentGlyphs(synapse.targetId) : synapse.targetId}</span>
                </div>

                <div className="flex items-center justify-between text-[8px] pt-1">
                  <span className="text-[#666] font-bold uppercase tracking-wider">
                    {covMode ? toCovalentGlyphs("TENSION:") : "TENSION:"} <span className="text-[#BBB]">{synapse.tension.toFixed(2)}</span>
                  </span>
                  <button
                    onClick={() => {
                      onDispatchPacket(synapse.sourceId, synapse.targetId, 'signal');
                      onAddLog(`[HUMAN_UX] Transmitted interactive signal packet across synapse ${synapse.id}.`, 'system');
                    }}
                    className="px-2 py-0.5 bg-[#141618] hover:bg-[#202326] text-[#00F0FF] hover:text-white border border-[#2A2D30] rounded text-[8px] cursor-pointer font-bold uppercase"
                  >
                    {covMode ? toCovalentGlyphs("SEND PULSE") : "SEND PULSE"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
