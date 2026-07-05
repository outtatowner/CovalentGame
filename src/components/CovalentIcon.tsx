import React, { useState, useEffect, useRef } from 'react';
import { 
  COVALENT_LEXICON, 
  CONCEPT_SPECIFICATIONS, 
  getSpec,
  IconConcept,
  useCovalentLanguage
} from '../lib/covalent-lang';

// Re-export for any backward-compatible imports in other modules
export { COVALENT_LEXICON, CONCEPT_SPECIFICATIONS };

interface CovalentIconProps {
  conceptKey: string;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  disabled?: boolean;
}

export default function CovalentIcon({ conceptKey, className = '', onClick, disabled = false }: CovalentIconProps) {
  const { covMode } = useCovalentLanguage();
  const [showTooltip, setShowTooltip] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const concept = COVALENT_LEXICON[conceptKey];

  // Timers to handle 1s (1000ms) and 2s (2000ms) hover milestones
  const timerShort = useRef<NodeJS.Timeout | null>(null);
  const timerLong = useRef<NodeJS.Timeout | null>(null);
  const hasOpenedModal = useRef(false);

  const handleMouseEnter = () => {
    if (disabled) return;
    hasOpenedModal.current = false;

    // Trigger brief tooltip after 1s (1000ms) - Carbon lang pref in hover window
    timerShort.current = setTimeout(() => {
      setShowTooltip(true);
    }, 1000);

    // Trigger high-fidelity specification modal after 2s (2000ms) - Carbon lang glyph dissertation hijack
    timerLong.current = setTimeout(() => {
      setShowTooltip(false); // hide tooltip to prevent overlapping
      setShowModal(true);
      hasOpenedModal.current = true;
    }, 2000);
  };

  const handleMouseLeave = () => {
    if (timerShort.current) clearTimeout(timerShort.current);
    if (timerLong.current) clearTimeout(timerLong.current);
    setShowTooltip(false);
  };

  useEffect(() => {
    return () => {
      if (timerShort.current) clearTimeout(timerShort.current);
      if (timerLong.current) clearTimeout(timerLong.current);
    };
  }, []);

  // Fallback if the key is not in our lexicon
  if (!concept) {
    return (
      <span 
        onClick={(!disabled && onClick) ? onClick : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`${className} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} hover:underline`}
      >
        {conceptKey}
      </span>
    );
  }

  const spec = getSpec(conceptKey);

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        onClick={(!disabled && onClick) ? onClick : undefined}
        className={`${className} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} select-none`}
      >
        {covMode ? (
          concept.iconSet
        ) : (
          <span className="inline-flex items-center space-x-1.5 border border-neutral-700/60 px-2 py-0.5 bg-neutral-800/80 hover:bg-neutral-800 text-[#E0E0E0] rounded text-[9px] font-sans font-medium transition-all">
            <span className="text-[#00F0FF] font-bold">✦</span>
            <span>{concept.englishLabel}</span>
          </span>
        )}
      </div>

      {/* Brief Tooltip after 1s (< 200 words) */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 bg-[#0A0B0C] border border-[#3A3D40] p-3 rounded shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 pointer-events-none animate-fade-in text-left">
          {/* Decorative Corner Glows */}
          <div className="absolute top-0 left-0 w-1 h-1 bg-[#00F0FF]" />
          <div className="absolute top-0 right-0 w-1 h-1 bg-amber-500" />
          
          <div className="flex flex-col space-y-1.5">
            <div className="flex items-center space-x-1.5 border-b border-[#2A2D30] pb-1">
              <span className="text-[10px] font-bold text-[#E0E0E0] uppercase tracking-wider font-sans">
                {concept.englishLabel}
              </span>
            </div>
            <p className="text-[9px] text-[#A0A5AB] leading-relaxed font-mono">
              {concept.definition}
            </p>
            <div className="flex items-center justify-between text-[7px] text-[#666] font-mono pt-1">
              <span>CARBON TRANSLATION PREFERENCE</span>
              <span className="text-[#00FF41]">[T = 1.00s]</span>
            </div>
          </div>
        </div>
      )}

      {/* Immersive high-fidelity detailed modal after 2s (dissertation hijack) */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in pointer-events-auto">
          {/* Modal Container */}
          <div className="relative w-full max-w-lg bg-[#0C0D0E] border-2 border-[#2A2D30] rounded shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col text-left font-mono">
            {/* Ambient top lines */}
            <div className="h-1 w-full bg-gradient-to-r from-[#00F0FF] via-purple-500 to-[#00FF41]" />
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2A2D30] p-4 bg-[#141618]">
              <div className="flex items-center space-x-2">
                <span className="text-amber-500">⚜</span>
                <div>
                  <h4 className="text-xs font-bold text-[#E0E0E0] uppercase tracking-widest">{concept.englishLabel}</h4>
                  <p className="text-[8px] text-[#00F0FF] uppercase">CARBON LANG GLYPH DISSERTATION HIJACK [T = 2.00s]</p>
                </div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowModal(false);
                }}
                className="px-2 py-0.5 text-[9px] border border-rose-500/30 hover:border-rose-500 bg-rose-500/10 text-rose-400 hover:text-white rounded cursor-pointer font-bold font-mono transition-all"
              >
                DISMISS
              </button>
            </div>

            {/* Scrollable Specification Body */}
            <div className="p-4 space-y-4 overflow-y-auto max-h-[350px] text-[10px] leading-relaxed text-[#BBB]">
              {/* TeX Formula Panel */}
              <div className="bg-[#141618] border border-[#2A2D30] p-3 text-center rounded text-[#00F0FF] font-bold overflow-x-auto">
                <div className="text-[8px] text-[#666] text-left uppercase mb-1 font-mono">Topological Formula Invariant • Si4C&&C4Si</div>
                <code>{spec.formula}</code>
              </div>

              {/* Schematic ASCII Art */}
              <div className="bg-[#040506] border border-[#1C1E20] p-3 rounded text-[#00FF41] whitespace-pre font-mono leading-none overflow-x-auto">
                {spec.asciiArt}
              </div>

              {/* Rich Narrative (>200 words explanation) */}
              <div className="space-y-1.5">
                <h5 className="text-[9px] font-bold text-[#E0E0E0] uppercase tracking-wider border-b border-[#1F2225] pb-0.5">Glyph Dissertation</h5>
                <p className="text-[9.5px] leading-relaxed text-[#A0A5AB]">
                  {spec.explanation}
                </p>
              </div>
            </div>

            {/* Footer Status */}
            <div className="flex items-center justify-between border-t border-[#2A2D30] p-3 bg-[#101214] text-[8px] text-[#666]">
              <span>CONGRUENT SYSTEM LATTICE: Si4C&&C4Si</span>
              <span className="text-[#00FF41] font-bold">(*self&&*us&&8void(*) compliant)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
