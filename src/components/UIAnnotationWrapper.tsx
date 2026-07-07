import React, { useState } from 'react';
import { HelpCircle, X, BookOpen, AlertCircle, Sparkles } from 'lucide-react';

interface UIAnnotationWrapperProps {
  id: string; // targets elements for locating
  title: string;
  conceptId: string;
  usage: string;
  actions: string[];
  covalentTerm?: string;
  children: React.ReactNode;
  onLookup?: (conceptId: string) => void;
  className?: string;
}

export default function UIAnnotationWrapper({
  id,
  title,
  conceptId,
  usage,
  actions,
  covalentTerm,
  children,
  onLookup,
  className = ''
}: UIAnnotationWrapperProps) {
  const [showOverlay, setShowOverlay] = useState(false);

  const handleLookup = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onLookup) {
      onLookup(conceptId);
    }
  };

  return (
    <div id={id} className={`relative group/ann flex flex-col h-full ${className}`}>
      {/* Small floating info badge positioned in the header area */}
      <button
        onClick={() => setShowOverlay(true)}
        title="View element usage & actions"
        className="absolute top-1.5 right-8 z-30 flex items-center justify-center w-5 h-5 rounded-md bg-[#1F2226] border border-[#2A2D30] hover:bg-purple-500/20 hover:border-purple-500/50 hover:text-purple-400 text-[#888] transition-all cursor-pointer shadow-sm group-hover/ann:scale-105"
      >
        <HelpCircle className="w-3.5 h-3.5 animate-pulse" />
      </button>

      {/* Main wrapped component */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {children}
      </div>

      {/* Annotation Overlay Screen */}
      {showOverlay && (
        <div className="absolute inset-0 z-40 flex flex-col bg-[#0A0B0C]/95 backdrop-blur-md border border-purple-500/30 rounded-lg p-4 font-mono text-[#CCC] select-none animate-fade-in overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#2A2D30] pb-2 mb-3 shrink-0">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-purple-400" />
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                System Interface Annotation
              </span>
            </div>
            <button
              onClick={() => setShowOverlay(false)}
              className="p-1 rounded-md bg-[#1F2226] border border-[#2A2D30] hover:bg-rose-500/20 hover:border-rose-500/50 hover:text-rose-400 text-[#888] transition-all cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-grow space-y-3.5 overflow-y-auto pr-1">
            {/* Title & Signature */}
            <div>
              <h4 className="text-[11px] font-bold text-white uppercase">{title}</h4>
              {covalentTerm && (
                <div className="text-[8px] text-purple-400 font-bold mt-0.5 uppercase tracking-wide">
                  COVALENT REGISTER: {covalentTerm}
                </div>
              )}
            </div>

            {/* Usage */}
            <div className="space-y-1">
              <div className="text-[7.5px] text-[#666] font-bold uppercase tracking-wider">
                Functional Usage
              </div>
              <p className="text-[11px] text-[#A0A5AB] leading-relaxed bg-[#101214] border border-[#1D2022] p-2 rounded">
                {usage}
              </p>
            </div>

            {/* Interactive Actions */}
            <div className="space-y-1">
              <div className="text-[7.5px] text-[#666] font-bold uppercase tracking-wider">
                Available Interactive Actions
              </div>
              <ul className="space-y-1 bg-[#101214] border border-[#1D2022] p-2 rounded text-[10.5px] text-[#B0B5BB]">
                {actions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-snug">
                    <span className="text-purple-400 shrink-0 mt-1">✦</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-[#2A2D30] mt-3 flex items-center justify-between gap-2 shrink-0">
            <div className="text-[7.5px] text-[#555] font-bold">
              ID: {conceptId.toUpperCase()}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowOverlay(false)}
                className="px-3 py-1.5 bg-[#1F2226] border border-[#2A2D30] hover:bg-[#2A2D30] text-white font-bold text-[9px] rounded uppercase transition-all cursor-pointer"
              >
                Close
              </button>
              {onLookup && (
                <button
                  onClick={handleLookup}
                  className="px-3 py-1.5 bg-purple-500/20 border border-purple-500/50 hover:bg-purple-500/30 hover:border-purple-500 text-purple-300 font-bold text-[9px] rounded uppercase flex items-center space-x-1 transition-all cursor-pointer shadow-md shadow-purple-950/20"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>Lookup in RTFM</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
