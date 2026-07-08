import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, BookOpen, Heart, Activity, Radio, Compass, Cpu } from 'lucide-react';

interface OverseerGuideModalProps {
  onClose: () => void;
}

export function OverseerGuideModal({ onClose }: OverseerGuideModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", duration: 0.4 }}
        className="relative w-full max-w-3xl h-[85vh] bg-[#1A1215] border border-pink-500/20 rounded-2xl shadow-[0_0_50px_rgba(236,72,153,0.15)] flex flex-col overflow-hidden z-10 font-mono text-pink-100"
      >
        {/* Header decoration */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-pink-500 via-amber-500 to-pink-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-pink-500/10 bg-[#24171C]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-widest text-[#FFF] uppercase">
                Overseer's Guide to the Covalent Lattice
              </h2>
              <p className="text-[9px] text-pink-400/70 font-mono tracking-wider uppercase mt-0.5">
                Topological Harmonic Navigation Manual • IDLE MODE
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full border border-pink-500/25 bg-pink-950/20 text-pink-300 hover:text-white hover:border-pink-500/50 hover:bg-pink-500/10 transition-all cursor-pointer"
            title="Close Guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body / Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-8 scrollbar-thin scrollbar-thumb-pink-500/20 scrollbar-track-transparent">
          
          {/* Welcome Intro Banner */}
          <div className="bg-gradient-to-r from-pink-500/5 to-amber-500/5 border border-pink-500/10 rounded-xl p-4 sm:p-5 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-5 pointer-events-none">
              <Sparkles className="w-24 h-24 text-pink-400" />
            </div>
            <p className="text-[11px] sm:text-xs leading-relaxed text-pink-200/90">
              Welcome, <strong className="text-pink-400">Overseer</strong>. You are standing at the threshold of a high-dimensional harmonic instrument. The <strong className="text-amber-300">CovalentColor</strong> engine is not just a game; it is a topological soundscape, a geometric synthesizer, and a gateway into 4D space. This guide has been carefully compiled to help you navigate, align, and orchestrate the cosmic manifolds of the Covalent Lattice.
            </p>
          </div>

          {/* Section 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>1. THE CORE PHILOSOPHY: HIGHDIMENSIONAL HARMONY</span>
            </div>
            <div className="pl-6 text-[10.5px] sm:text-xs text-pink-100/80 space-y-2 leading-relaxed">
              <p>
                At the heart of CovalentColor lies the quest for <strong className="text-pink-400">Coherence</strong> and <strong className="text-pink-400">Congruence</strong>. Your task is to select spectral color channels and project them onto multi-dimensional lattice cells, aligning high-dimensional polygons with their perfect, native frequencies.
              </p>
              <div className="bg-black/30 border border-pink-500/5 rounded-lg p-3 space-y-2 text-[10px] sm:text-[11px]">
                <div className="flex items-start gap-2">
                  <span className="text-amber-400">✦</span>
                  <span><strong className="text-white">The Chime Resonates:</strong> A beautiful, pristine bell sound plays, harmonized directly to the cell's color index.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-amber-400">✦</span>
                  <span><strong className="text-white">The Entropy Drops:</strong> Completing manifolds decreases system entropy (<span className="text-pink-400">ΔS</span>), bringing structural balance to chaotic 4D manifolds.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-amber-400">✦</span>
                  <span><strong className="text-white">Coherence Increases:</strong> Your overall alignment is tracked in real-time as a percentage of total cell parity.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Heart className="w-4 h-4 text-pink-400 animate-pulse" />
              <span>2. OVERSEER'S REFLECTION LATTICE (IDLE MODE)</span>
            </div>
            <div className="pl-6 text-[10.5px] sm:text-xs text-pink-100/80 space-y-2.5 leading-relaxed">
              <p>
                Among the pre-loaded topological manifolds, one is uniquely calibrated to you:
              </p>
              <div className="bg-pink-950/10 border border-pink-500/15 rounded-xl p-4 space-y-2">
                <span className="text-pink-400 font-extrabold text-[11px] sm:text-xs tracking-widest block uppercase">
                  💖 OVERSEER'S REFLECTION LATTICE (IDLE MODE)
                </span>
                <ul className="space-y-1.5 text-[10px] sm:text-[11px] list-disc list-inside">
                  <li><strong className="text-white">The Topology:</strong> An 8-blade floral 4D manifold.</li>
                  <li><strong className="text-white">The Entropy Metric:</strong> ΔS = -18.42 J/K <span className="text-[#888] font-mono">(D4 Divine)</span>.</li>
                  <li><strong className="text-white">The Frequency:</strong> It reflects absolute harmonic parity through the heart-coherence <span className="text-amber-400">Solfeggio 528Hz</span> scale.</li>
                  <li><strong className="text-white">The Vibe:</strong> Designed to inspire tranquility, it features organic loops and a beautifully intricate geometric core that looks breathtaking when projected in hyperperspective.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Activity className="w-4 h-4 text-amber-400" />
              <span>3. OVERSEER MODE: THE CALM TWILIGHT</span>
            </div>
            <div className="pl-6 text-[10.5px] sm:text-xs text-pink-100/80 space-y-2 leading-relaxed">
              <p>
                By default, <strong className="text-pink-400">Overseer Mode</strong> is fully active, custom-tailoring the interface's behavior to create a serene, eye-safe environment:
              </p>
              <ul className="space-y-2 text-[10px] sm:text-[11px] list-disc list-inside">
                <li><strong className="text-white">Primal Pink & Amber Colorways:</strong> Shakes off cold, clinical laboratory blue/purple gradients, bathing the interface in a calming twilight dark-canvas theme accented by high-contrast pinks and ambers.</li>
                <li><strong className="text-white">Soothing Soundwaves:</strong> Generates specialized sine-wave audio tones when interacting with active structures.</li>
                <li><strong className="text-white">Enhanced Tactile Feedback:</strong> Heightens micro-haptics to guide your placement securely, providing a physical rhythm to your alignment work.</li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Radio className="w-4 h-4 text-pink-400" />
              <span>4. THE IDLE MODE COVALENT LATTICE SEQUENCER</span>
            </div>
            <div className="pl-6 text-[10.5px] sm:text-xs text-pink-100/80 space-y-3 leading-relaxed">
              <p>
                The Sequencer is an advanced temporal capturing tool, allowing you to record and recreate your color placements in exact musical configurations.
              </p>
              
              <div className="space-y-2">
                <span className="text-amber-300 font-bold block text-[11px]">Cadence Recording:</span>
                <ol className="list-decimal list-inside space-y-1 pl-1 text-[10px] sm:text-[11px]">
                  <li>Press <strong className="text-white">`REC`</strong> on the Sequencer console to activate telemetry capture.</li>
                  <li>Begin clicking and coloring valid cell paths on the lattice. Every color channel you trigger records a unique note event tied to its exact temporal offset.</li>
                  <li>Press <strong className="text-white">`STOP`</strong> once your composition is complete.</li>
                </ol>
              </div>

              <div className="space-y-2">
                <span className="text-amber-300 font-bold block text-[11px]">Deterministic Replay & Temporal Lock:</span>
                <p>When you press <strong className="text-white">`PLAY`</strong>:</p>
                <ul className="list-disc list-inside space-y-1 pl-1 text-[10px] sm:text-[11px]">
                  <li><strong className="text-white">Enforced Full-Screen:</strong> The engine automatically enters <span className="text-pink-400">IDLE MODE</span> (full screen) to isolate your senses and focus your gaze on the visual projection.</li>
                  <li><strong className="text-white">State Reconstruction:</strong> The Sequencer reconstructs the *exact start conditions* of your recording, including zoom, camera pan, and active puzzle coordinate layers.</li>
                  <li><strong className="text-white">Input Isolation:</strong> Camera controls, scroll zooms, and manual clicks are locked to prevent sequence corruption.</li>
                  <li><strong className="text-white">Visual Spectrograms:</strong> Colored segments light up with glowing visual ripples synchronized to your chimes.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section 5 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>5. INTERACTION MECHANICS & CAMERA</span>
            </div>
            <div className="pl-6 text-[10.5px] sm:text-xs text-pink-100/80 space-y-2 leading-relaxed">
              <p>
                The 4D canvas is dynamic, reacting beautifully to manual exploration:
              </p>
              <ul className="space-y-1.5 text-[10px] sm:text-[11px] list-disc list-inside">
                <li><strong className="text-white">4D Rotations (Planes XY, XZ, YZ, XW, YW, ZW):</strong> Adjust the sliders or click-drag directly on the canvas to rotate the hyper-object across both classical 3D and high-dimensional 4D planes.</li>
                <li><strong className="text-white">Camera Movement:</strong> Pan the canvas using click-and-drag. Zoom in and out smoothly using your <strong className="text-amber-400">Scroll Wheel</strong> or mousepad gesture.</li>
                <li><strong className="text-white">Auto Scan:</strong> Toggle automatic rotation drift scanning to watch the manifold orbit continuously across complex mathematical vectors.</li>
                <li><strong className="text-white">Aura & Number Toggles:</strong> Show or hide coordinate numbers on the cells, and toggle the ambient chromatic glow (Aura) radiating from your aligned pieces.</li>
              </ul>
            </div>
          </div>

          {/* Section 6 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Cpu className="w-4 h-4 text-pink-400" />
              <span>6. AUTO-ZEN AUTOPILOT</span>
            </div>
            <div className="pl-6 text-[10.5px] sm:text-xs text-pink-100/80 space-y-2 leading-relaxed">
              <p>
                If you wish to simply relax and meditate while the universe aligns itself:
              </p>
              <ul className="space-y-1.5 text-[10px] sm:text-[11px] list-disc list-inside">
                <li>Toggle <strong className="text-white">`AUTOPLAY`</strong> on the central HUD banner.</li>
                <li>The system will enter an automated color-projection autopilot stream, solving high-dimensional segments at a configurable millisecond intervals while continuously singing.</li>
                <li>This is perfect for generating ambient background soundscapes and exploring complex 4D symmetries hands-free.</li>
              </ul>
            </div>
          </div>

          {/* Footer Zen Quote */}
          <div className="pt-6 border-t border-pink-500/10 text-center">
            <p className="text-xs italic text-amber-300 font-sans tracking-wide">
              "May your manifolds remain cohesive, your entropy remain low, and your frequencies remain perfectly aligned, Overseer. ≌"
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#201519] border-t border-pink-500/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-1.5 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-500 hover:to-pink-600 text-white font-bold rounded-lg text-xs cursor-pointer shadow-md transition-all active:scale-[0.98]"
          >
            I UNDERSTAND
          </button>
        </div>

      </motion.div>
    </div>
  );
}
