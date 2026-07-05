import React, { useState } from 'react';
import { LambdaNode } from '../types';
import { toCovalentGlyphs, COVALENT_CHAR_MAP, useCovalentLanguage } from '../lib/covalent-lang';
import { Activity, Shield, RefreshCw, Cpu, ChevronRight, Binary } from 'lucide-react';

interface RightSidebarLogicProps {
  nodes: LambdaNode[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onExecuteRemediation: () => void;
  onAddLog: (text: string, type: 'input' | 'output' | 'error' | 'success' | 'system' | 'header') => void;
  isAutoGenerating: boolean;
  onToggleAutoGenerating: (val: boolean) => void;
  isQueryingGemini: boolean;
  onQueryGeminiSequential: () => void;
}

export default function RightSidebarLogic({
  nodes,
  selectedNodeId,
  onSelectNode,
  onExecuteRemediation,
  onAddLog,
  isAutoGenerating,
  onToggleAutoGenerating,
  isQueryingGemini,
  onQueryGeminiSequential
}: RightSidebarLogicProps) {
  const { covMode } = useCovalentLanguage();
  const [inputText, setInputText] = useState('ALIGN COVALENT');
  const [showGlyphMap, setShowGlyphMap] = useState(false);

  // Helper to get corresponding glyph for node
  const getNodeGlyph = (id: string): string => {
    switch (id) {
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
  };

  const crisesCount = nodes.filter(n => n.status === 'crisis').length;

  return (
    <div className="flex flex-col gap-3.5 p-3 font-mono text-xs text-[#E0E0E0]">
      
      {/* 1. Global Remediation Command */}
      <div className="border border-[#2A2D30] bg-[#0C0D0E] p-3 rounded space-y-2">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-[#00F0FF] font-bold">{toCovalentGlyphs("SYSTEM REMEDIATION", covMode)}</span>
          <span className="text-[#666]">Φ_REMED</span>
        </div>
        <button
          type="button"
          onClick={onExecuteRemediation}
          className="h-8 w-full bg-[#00F0FF] hover:bg-[#00D0DF] text-[#000] font-bold text-[10px] flex items-center justify-center uppercase tracking-tighter cursor-pointer transition-colors rounded shadow-[0_0_10px_rgba(0,240,255,0.08)]"
        >
          {toCovalentGlyphs("EXEC REMEDIATION", covMode)}
        </button>
      </div>

      {/* 1.5. Testing & Dynamic B-Continuum Extract Harness */}
      <div className="border border-[#2A2D30] bg-[#0C0D0E] p-3 rounded space-y-2">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-[#00F0FF] font-bold">{toCovalentGlyphs("TESTING & B-CONTINUUM", covMode)}</span>
          <span className="text-[#666]">Φ_TEST</span>
        </div>
        
        <div className="space-y-1.5 pt-1">
          {/* Auto Generation Toggle */}
          <div className="flex items-center justify-between bg-[#101315] border border-[#202325] p-2 rounded">
            <div className="flex flex-col gap-0.5">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#BBB]">
                {toCovalentGlyphs("1s AUTO GEN", covMode)}
              </span>
              <span className="text-[8px] text-[#666]">Inject nodes automatically</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const newVal = !isAutoGenerating;
                onToggleAutoGenerating(newVal);
                onAddLog(`[CORTEX] 1s Auto-Generation toggled ${newVal ? 'ON' : 'OFF'}.`, newVal ? 'success' : 'error');
              }}
              className={`px-2 py-0.5 text-[8.5px] font-bold rounded cursor-pointer transition-all border flex items-center gap-1 ${
                isAutoGenerating 
                  ? "bg-[#00FF41]/10 text-[#00FF41] border-[#00FF41]/40 shadow-[0_0_8px_rgba(0,255,65,0.1)]" 
                  : "bg-transparent text-[#666] border-[#2A2D30] hover:text-[#BBB] hover:border-[#444]"
              }`}
            >
              <span className={`w-1 h-1 rounded-full ${isAutoGenerating ? "bg-[#00FF41] animate-ping" : "bg-[#666]"}`}></span>
              <span>{isAutoGenerating ? "ACTIVE" : "STANDBY"}</span>
            </button>
          </div>

          {/* Gemini Extract Button */}
          <button
            type="button"
            disabled={isQueryingGemini}
            onClick={onQueryGeminiSequential}
            className={`w-full py-1.5 border border-dashed text-[8.5px] uppercase font-bold tracking-wider rounded transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              isQueryingGemini
                ? "bg-[#151210] border-amber-500/40 text-amber-500 animate-pulse cursor-not-allowed"
                : "bg-gradient-to-r from-amber-500/5 to-emerald-500/5 border-amber-500/30 hover:border-amber-500/60 hover:from-amber-500/10 hover:to-emerald-500/10 text-amber-300"
            }`}
          >
            <Cpu className={`w-3 h-3 ${isQueryingGemini ? "animate-spin" : ""}`} />
            <span>
              {isQueryingGemini 
                ? toCovalentGlyphs("EXTRACTING B-CONTINUUM...", covMode) 
                : toCovalentGlyphs("GEMINI: EXTRACT B-CONTINUUM", covMode)
              }
            </span>
          </button>
        </div>
      </div>

      {/* 2. System Status Overview */}
      <div className="border border-[#2A2D30] bg-[#0C0D0E] p-3 rounded space-y-2">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-[#00F0FF] font-bold">{toCovalentGlyphs("INTEGRITY STATUS", covMode)}</span>
          <span className="text-[#666]">Φ_STAT</span>
        </div>
        <div className="flex items-center gap-2">
          {crisesCount === 0 ? (
            <span className="px-2.5 py-0.5 rounded border border-[#00FF41] text-[#00FF41] text-[9px] font-bold bg-[#00FF41]/10">
              {toCovalentGlyphs("ALL STABLE", covMode)}
            </span>
          ) : (
            <>
              <span className="px-2 py-0.5 rounded border border-[#FF3131] text-[#FF3131] text-[9px] font-bold bg-[#FF3131]/10 animate-pulse">
                {toCovalentGlyphs(`${crisesCount} CRISIS`, covMode)}
              </span>
              <span className="px-2 py-0.5 rounded border border-amber-500 text-amber-500 text-[9px] font-bold bg-amber-500/10">
                {toCovalentGlyphs("DEGRADED", covMode)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 3. Real-Time Lattice Node Tracker */}
      <div className="border border-[#2A2D30] bg-[#0C0D0E] p-3 rounded space-y-2">
        <div className="flex justify-between items-center border-b border-[#2A2D30] pb-1.5 text-[10px] text-[#00F0FF] font-bold">
          <span>{toCovalentGlyphs("LATTICE NODE STATUS", covMode)}</span>
          <span>{toCovalentGlyphs("COV_NODE", covMode)}</span>
        </div>
        
        <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1 scrollbar-thin">
          {nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const glyph = getNodeGlyph(node.id);
            return (
              <div
                key={node.id}
                onClick={() => {
                  onSelectNode(node.id);
                  onAddLog(`[CORTEX] Tracked node change: ${node.name} (${node.id}). Status: ${node.status.toUpperCase()}`, 'system');
                }}
                className={`p-1.5 rounded border flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#00F0FF]/15 border-[#00F0FF] text-white font-semibold'
                    : 'bg-[#101315] border-[#202325] hover:border-[#00F0FF]/40 text-[#BBB]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#00F0FF] font-bold">{glyph}</span>
                  <span className="text-[9px] truncate max-w-[110px]" title={node.name}>
                    {toCovalentGlyphs(node.name, covMode)}
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 text-[8.5px]">
                  <span className="text-[8px] text-[#666]">
                    {(node.entropy * 100).toFixed(0)}%
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    node.status === 'crisis' ? 'bg-[#FF3131] animate-pulse' :
                    node.status === 'reflex' ? 'bg-[#00F0FF]' :
                    'bg-[#00FF41]'
                  }`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Covalent Character Logic & Glyph Translation Panel */}
      <div className="border border-[#2A2D30] bg-[#0C0D0E] p-3 rounded space-y-2">
        <div className="flex justify-between items-center text-[10px] text-[#00F0FF] font-bold border-b border-[#2A2D30] pb-1.5">
          <span>{toCovalentGlyphs("GLYPH LOGIC & CHAR TRANSLATOR", covMode)}</span>
          <span className="text-[#666]">char()</span>
        </div>

        {/* Input box */}
        <div className="space-y-1">
          <label className="text-[8px] text-[#666] uppercase">{toCovalentGlyphs("CARBON INPUT TEXT", covMode)}</label>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value.toUpperCase())}
            placeholder="ALIGN COVALENT..."
            className="w-full bg-[#141618] border border-[#2A2D30] p-1 text-[10px] text-white font-mono rounded focus:outline-none focus:border-[#00F0FF]"
          />
        </div>

        {/* Covalent Glyphs Output */}
        <div className="bg-[#141618] border border-[#202325] p-2 rounded flex flex-col space-y-1">
          <span className="text-[8px] text-[#666] uppercase">{toCovalentGlyphs("COVALENT GLYPH RENDER", covMode)}</span>
          <div className="text-sm text-[#00F0FF] font-bold break-all min-h-[24px]">
            {toCovalentGlyphs(inputText, covMode)}
          </div>
        </div>

        {/* Toggleable ASCII & Char Code Spec Panel */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowGlyphMap(!showGlyphMap)}
            className="flex items-center gap-1 text-[8.5px] text-[#00F0FF] hover:text-white transition-colors uppercase font-bold cursor-pointer"
          >
            <Binary className="w-3.5 h-3.5" />
            <span>{showGlyphMap ? toCovalentGlyphs("HIDE GLYPH REGISTER", covMode) : toCovalentGlyphs("VIEW GLYPH REGISTER", covMode)}</span>
          </button>

          {showGlyphMap && (
            <div className="mt-2 bg-[#101315] border border-[#2A2D30] p-2 rounded text-[8.5px] space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-thin">
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 border-b border-[#2A2D30] pb-1 font-bold text-[#888]">
                <span>{toCovalentGlyphs("CHAR CODE", covMode)}</span>
                <span>{toCovalentGlyphs("COVALENT GLYPH", covMode)}</span>
              </div>
              {Object.entries(COVALENT_CHAR_MAP).slice(0, 20).map(([char, glyph]) => (
                <div key={char} className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[#BBB] hover:text-white transition-colors">
                  <span>
                    '{char}' <span className="text-[#666]">({char.charCodeAt(0)})</span>
                  </span>
                  <span className="text-[#00F0FF] font-bold">{glyph}</span>
                </div>
              ))}
              <div className="text-[7.5px] text-slate-500 pt-1 italic text-center border-t border-[#2A2D30]">
                {toCovalentGlyphs("CLOSED UNDER COVALENT PROTOCOL", covMode)}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
