import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { FileCode, ExternalLink, X, Sparkles, HelpCircle } from 'lucide-react';

interface HtmlPlayerModalProps {
  onClose: () => void;
  fileUrl?: string;
  fileName?: string;
}

export function HtmlPlayerModal({
  onClose,
  fileUrl = '/public/music/the_tautology_blooms.demo.html',
  fileName = 'the_tautology_blooms.demo.html'
}: HtmlPlayerModalProps) {
  // Listen for escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      {/* Background overlay click-to-close */}
      <div className="absolute inset-0" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="relative w-full max-w-5xl h-[85vh] bg-[#0E1012] border border-[#2A2D30] rounded-lg shadow-2xl flex flex-col overflow-hidden z-10"
      >
        {/* Terminal Header */}
        <div className="bg-[#141618] border-b border-[#2A2D30] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider">
            <div className="flex gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 animate-pulse" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
            </div>
            <span className="text-[#3C424A] px-1">|</span>
            <FileCode className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>COVALENT HTML PLAYER :: {fileName}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded flex items-center gap-1.5 transition-all text-[9px] uppercase font-bold tracking-wider font-mono cursor-pointer"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Full screen tab</span>
            </a>

            <button
              onClick={onClose}
              className="p-1 text-[#666] hover:text-white hover:bg-white/5 rounded transition-all cursor-pointer"
              title="Close Player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sandbox Content Container */}
        <div className="flex-1 bg-black relative flex flex-col md:flex-row">
          {/* Main Iframe Viewer */}
          <div className="flex-1 h-full relative">
            <iframe
              src={fileUrl}
              className="w-full h-full border-0"
              title="Covalent HTML Sandbox Viewer"
              allow="autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              sandbox="allow-scripts allow-same-origin allow-popups allow-modals"
            />
          </div>

          {/* Sidebar Panel inside player (for instructions & stats) */}
          <div className="w-full md:w-56 bg-[#0E1012] border-t md:border-t-0 md:border-l border-[#2A2D30] p-4 flex flex-col justify-between text-[10px] font-mono select-none">
            <div className="space-y-4">
              <div className="border-b border-[#2A2D30] pb-2">
                <div className="flex items-center gap-1.5 text-[#E0E0E0] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Sandbox Info</span>
                </div>
                <p className="text-[#666] text-[8.5px] mt-1 leading-relaxed">
                  You are loading a custom code-commit level audio-visual engine.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[#888] uppercase font-bold text-[9px] tracking-wider block">Coherence Instructions</span>
                <ul className="space-y-1.5 text-[#BBB] text-[8.5px] list-disc pl-3 leading-relaxed">
                  <li>Press <kbd className="bg-neutral-800 px-1 py-0.5 rounded text-white font-mono text-[7px] border border-neutral-700">ESC</kbd> anytime to return to the parent system interface.</li>
                  <li>Click buttons inside the player sandbox to trigger synthesized chimes and waves.</li>
                  <li>Adjust variables in the sidebar or directly interact with the projection matrix.</li>
                </ul>
              </div>

              <div className="bg-[#141618] border border-[#2A2D30]/60 p-2.5 rounded space-y-1.5">
                <div className="flex items-center gap-1 text-amber-400 font-bold text-[8.5px] uppercase">
                  <HelpCircle className="w-3 h-3 shrink-0" />
                  <span>Ambient Audio Notice</span>
                </div>
                <p className="text-[#666] text-[8px] leading-relaxed">
                  The HTML player runs its own Web Audio synthesizer. If audio overlaps, you can mute or bypass the background music deck in the main settings menu.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2A2D30] flex flex-col gap-1 text-[8px] text-[#444]">
              <div>RESOLVED: CODE-COMMIT COMPATIBLE</div>
              <div>INGRESS: 100% CLIENT SANDBOXED</div>
            </div>
          </div>
        </div>

        {/* Footer info bar */}
        <div className="bg-[#0A0B0C] border-t border-[#2A2D30]/50 px-4 py-2 flex items-center justify-between text-[8px] text-[#555] font-mono">
          <span>COVALENT INTEGRATED SYSTEM ARCHITECTURE v3.0</span>
          <span>SANDBOXED IFRAME PROTECTION ACTIVE</span>
        </div>
      </motion.div>
    </div>
  );
}
