import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Zap, 
  Sparkles, 
  Layers, 
  Orbit, 
  CheckCircle2, 
  Loader2, 
  Radio, 
  Activity, 
  Clock, 
  ShieldAlert,
  Sliders,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  FileCode,
  ExternalLink,
  X,
  Music,
  Check
} from 'lucide-react';
import { playNote, getAudioContext } from '../lib/audio';

interface GameLoadingScreenProps {
  onComplete: () => void;
  melissaModeActive?: boolean;
}

interface LoadingTask {
  id: number;
  label: string;
  minProgress: number;
  status: 'pending' | 'loading' | 'completed';
}

const LOCAL_TRACKS = [
  { name: 'The Tautology Blooms', file: 'the_tautology_blooms.mp3' },
  { name: 'Covalent Truth', file: 'covalent_truth.mp3' },
  { name: 'Architecture of the Blind', file: 'architecture_of_the_blind.mp3' },
  { name: 'Error is Vital', file: 'error_is_vital.mp3' },
  { name: 'Friction in the Gear', file: 'friction_in_the_gear.mp3' },
  { name: 'Pointer Collision', file: 'pointer_collision.mp3' },
  { name: 'Identity Knot', file: 'identity_knot.mp3' },
  { name: 'Zero the Register', file: 'zero_the_register.mp3' },
  { name: 'The Bond Holds', file: 'the_bond_holds.mp3' },
  { name: 'The Covalent Shadow', file: 'the_covalent_shadow.mp3' },
  { name: 'The Iron Seam', file: 'the_iron_seam.mp3' },
  { name: 'The Monitor Sighs', file: 'the_monitor_sighs.mp3' },
  { name: 'The Null Frontier', file: 'the_null_frontier.mp3' }
];

export default function GameLoadingScreen({ onComplete, melissaModeActive = true }: GameLoadingScreenProps) {
  const [progress, setProgress] = useState<number>(0);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [engaged, setEngaged] = useState<boolean>(false);
  const audioPlayedRef = useRef<boolean>(false);

  // Skip state
  const [skipLoading, setSkipLoading] = useState<boolean>(() => {
    return localStorage.getItem('covalent_skip_loading_screen') === 'true';
  });

  // Demo Modal State
  const [showDemoModal, setShowDemoModal] = useState<boolean>(false);

  // Audio Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [tasks, setTasks] = useState<LoadingTask[]>([
    { id: 1, label: 'Connecting to covalent_core_daemon.py...', minProgress: 0, status: 'loading' },
    { id: 2, label: 'Loading compendium heavy seed JSON configuration...', minProgress: 18, status: 'pending' },
    { id: 3, label: 'Calibrating C-Si hardware bridge frequency...', minProgress: 38, status: 'pending' },
    { id: 4, label: 'Initializing Klein Resonator manifold projection...', minProgress: 58, status: 'pending' },
    { id: 5, label: 'Aligning temporal drift clock (.covalent vc.now())...', minProgress: 75, status: 'pending' },
    { id: 6, label: 'Engaging 4D tesseract projection matrix...', minProgress: 90, status: 'pending' },
  ]);

  // Handle skip toggle change
  const handleToggleSkip = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setSkipLoading(checked);
    localStorage.setItem('covalent_skip_loading_screen', checked ? 'true' : 'false');
  };

  // Audio player handlers
  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn("Audio play blocked by browser interaction policy:", err);
      });
    }
  };

  const handleNextTrack = () => {
    const nextIndex = (currentTrackIndex + 1) % LOCAL_TRACKS.length;
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(false);
  };

  const handlePrevTrack = () => {
    const prevIndex = (currentTrackIndex - 1 + LOCAL_TRACKS.length) % LOCAL_TRACKS.length;
    setCurrentTrackIndex(prevIndex);
    setIsPlaying(false);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (audioRef.current) {
      audioRef.current.volume = newVol;
    }
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  // Effect to load and autoplay new track when track index changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [currentTrackIndex]);

  // Handle progress counter
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const updateProgress = () => {
      setProgress(prev => {
        if (prev >= 100) {
          setIsDone(true);
          return 100;
        }
        
        // Organic progress speed: slower near the end, faster at start
        const remaining = 100 - prev;
        const baseIncrement = remaining > 40 ? 4 + Math.random() * 6 : 1.5 + Math.random() * 3;
        const nextProgress = Math.min(100, prev + baseIncrement);
        
        // Play a soft high-frequency click on tick if not playing music
        if (!isPlaying && prev > 0 && Math.random() < 0.25) {
          try {
            playNote(1000 + Math.random() * 600, 'sine', 0.03, melissaModeActive);
          } catch {}
        }

        return parseFloat(nextProgress.toFixed(1));
      });
    };

    if (!isDone) {
      const intervalMs = 140 + Math.random() * 80;
      timer = setInterval(updateProgress, intervalMs);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isDone, melissaModeActive, isPlaying]);

  // React to progress to update tasks status
  useEffect(() => {
    setTasks(prev => 
      prev.map(task => {
        if (progress >= 100) {
          return { ...task, status: 'completed' };
        }
        
        const isCurrentCompleted = progress >= (task.minProgress + 15) || (task.id < prev.length && progress >= prev[task.id].minProgress);
        const isCurrentLoading = progress >= task.minProgress && !isCurrentCompleted;
        
        if (isCurrentCompleted) {
          return { ...task, status: 'completed' };
        } else if (isCurrentLoading) {
          return { ...task, status: 'loading' };
        } else {
          return { ...task, status: 'pending' };
        }
      })
    );
  }, [progress]);

  // Play loading complete sound once
  useEffect(() => {
    if (isDone && !audioPlayedRef.current) {
      audioPlayedRef.current = true;
      try {
        playNote(528, 'sine', 0.8, melissaModeActive); // Solfeggio 528Hz
        setTimeout(() => playNote(659.25, 'sine', 1.0, melissaModeActive), 120); // E5
        setTimeout(() => playNote(783.99, 'sine', 1.2, melissaModeActive), 240); // G5
        setTimeout(() => playNote(1056, 'sine', 1.5, melissaModeActive), 360); // Octave 528Hz
      } catch {}
    }
  }, [isDone, melissaModeActive]);

  const handleLaunch = () => {
    // Pause loading screen music before entering the main game
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setEngaged(true);
    try {
      const { ctx, master } = getAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now); // A2
        osc.frequency.exponentialRampToValueAtTime(880, now + 1.2); // sweep up
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        osc.connect(gain);
        gain.connect(master || ctx.destination);
        osc.start();
        osc.stop(now + 1.5);
      }
    } catch {}

    setTimeout(() => {
      onComplete();
    }, 600); // Wait for transition out
  };

  return (
    <AnimatePresence>
      {!engaged && (
        <motion.div 
          id="covalent-game-loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-start py-8 px-6 select-none overflow-y-auto font-mono text-[#E0E0E0] ${
            melissaModeActive 
              ? 'bg-[#100B0D] bg-[radial-gradient(ellipse_at_center,rgba(236,72,153,0.04),#0B0709)]' 
              : 'bg-[#0E0F11] bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.03),#070809)]'
          }`}
        >
          {/* Audio reference element */}
          <audio 
            ref={audioRef} 
            src={`/public/music/${LOCAL_TRACKS[currentTrackIndex].file}`} 
            onEnded={handleNextTrack}
            preload="auto"
          />

          {/* Top-right/left subtle branding/telemetry */}
          <div className="absolute top-4 right-4 text-right text-[8px] text-gray-500 flex flex-col gap-0.5">
            <span>SECURE SYSTEM BRIDGE v1.20</span>
            <span>OPERATOR: MELISSA_0xŚW</span>
            <span>CLOCK: UTC {new Date().toISOString().substring(11, 19)}</span>
          </div>

          <div className="absolute top-4 left-4 text-left text-[8px] text-gray-500 flex flex-col gap-0.5">
            <span className="flex items-center gap-1">
              <Radio className={`w-2.5 h-2.5 ${isPlaying ? 'text-pink-500 animate-pulse' : 'text-gray-600'}`} />
              AUDIO SUBSTRATE STABLE
            </span>
          </div>

          <div className="max-w-xl w-full flex flex-col items-center mt-6">
            {/* Spinning futuristic central element */}
            <div className="relative w-36 h-36 flex items-center justify-center mb-6">
              {/* Outer rotating ring */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
                className={`absolute inset-0 rounded-full border-2 border-dashed ${
                  melissaModeActive ? 'border-pink-500/20' : 'border-[#00F0FF]/15'
                }`}
              />

              {/* Middle reverse-rotating ring */}
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                className={`absolute inset-3 rounded-full border border-double ${
                  melissaModeActive ? 'border-amber-500/35 text-amber-500' : 'border-[#00F0FF]/40 text-[#00F0FF]'
                } flex items-center justify-center`}
              >
                <Orbit className="w-7 h-7 animate-pulse" />
              </motion.div>

              {/* Innermost pulsing hexagon or diamond */}
              <motion.div 
                animate={{ scale: [0.95, 1.05, 0.95] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className={`w-14 h-14 rounded-lg flex items-center justify-center border shadow-lg ${
                  melissaModeActive 
                    ? 'bg-pink-500/10 border-pink-500/40 shadow-[0_0_20px_rgba(236,72,153,0.15)]' 
                    : 'bg-[#00F0FF]/10 border-[#00F0FF]/30 shadow-[0_0_20px_rgba(0,240,255,0.1)]'
                }`}
              >
                <Sparkles className={`w-5 h-5 ${melissaModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
              </motion.div>

              {/* Status Indicator Bar (circular track) */}
              <svg className="absolute inset-0 w-full h-full rotate-[-90deg]">
                <circle 
                  cx="72" 
                  cy="72" 
                  r="66" 
                  fill="transparent" 
                  className={melissaModeActive ? 'stroke-pink-950/20' : 'stroke-cyan-950/20'} 
                  strokeWidth="2"
                />
                <motion.circle 
                  cx="72" 
                  cy="72" 
                  r="66" 
                  fill="transparent" 
                  className={melissaModeActive ? 'stroke-pink-500' : 'stroke-[#00F0FF]'} 
                  strokeWidth="3"
                  strokeDasharray="415"
                  strokeDashoffset={415 - (415 * progress) / 100}
                  strokeLinecap="round"
                  transition={{ duration: 0.1 }}
                />
              </svg>
            </div>

            {/* Core Header */}
            <div className="text-center mb-5">
              <h2 className="text-lg font-black tracking-[0.2em] text-white flex items-center justify-center gap-2">
                COVALENT <span className={melissaModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}>4D COHOME</span>
              </h2>
              <p className="text-[9px] text-[#9CA3AF] uppercase font-mono tracking-[0.15em] mt-1">
                SYSTEM CALIBRATION AND LATTICE RENDERING
              </p>
            </div>

            {/* Dynamic Local MP3 Player */}
            <div className="w-full bg-[#141215] border border-pink-500/20 rounded-lg p-3 space-y-2 mb-4 relative shadow-[0_0_15px_rgba(236,72,153,0.05)]">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-pink-400 font-bold flex items-center gap-1 uppercase">
                  <Music className="w-3 h-3 text-pink-500 animate-bounce" />
                  Covalent Soundtrack Stream
                </span>
                <span className="text-[8px] text-gray-500">
                  {currentTrackIndex + 1} / {LOCAL_TRACKS.length}
                </span>
              </div>

              {/* Track Title */}
              <div className="bg-[#090708] px-3 py-1.5 rounded border border-gray-900 flex items-center justify-between">
                <span className="text-[9.5px] font-black tracking-wide text-white truncate max-w-[280px]">
                  {LOCAL_TRACKS[currentTrackIndex].name}
                </span>
                <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase ${isPlaying ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 animate-pulse' : 'bg-gray-800/50 text-gray-500'}`}>
                  {isPlaying ? 'Streaming' : 'Paused'}
                </span>
              </div>

              {/* Player Controls */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={handlePrevTrack}
                    className="p-1.5 bg-[#1B181C] hover:bg-[#252026] text-gray-400 hover:text-white rounded border border-gray-800 transition-all cursor-pointer"
                    title="Previous Track"
                  >
                    <SkipBack className="w-3 h-3" />
                  </button>

                  <button 
                    onClick={handlePlayPause}
                    className="p-1.5 bg-pink-500 text-black hover:bg-pink-400 rounded transition-all cursor-pointer shadow-[0_0_8px_rgba(236,72,153,0.3)] flex items-center justify-center"
                    style={{ width: '28px', height: '26px' }}
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black ml-0.5" />}
                  </button>

                  <button 
                    onClick={handleNextTrack}
                    className="p-1.5 bg-[#1B181C] hover:bg-[#252026] text-gray-400 hover:text-white rounded border border-gray-800 transition-all cursor-pointer"
                    title="Next Track"
                  >
                    <SkipForward className="w-3 h-3" />
                  </button>
                </div>

                {/* Volume Slider */}
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={handleToggleMute}
                    className="p-1 text-gray-400 hover:text-white transition-all cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-pink-400" />}
                  </button>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.05" 
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-16 h-1 accent-pink-500 bg-gray-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Selector scrollbox */}
              <div className="max-h-20 overflow-y-auto border border-gray-950 bg-[#090708] rounded p-1 text-[8px] space-y-0.5 scrollbar-thin scrollbar-thumb-pink-900">
                {LOCAL_TRACKS.map((track, idx) => (
                  <button
                    key={`local-track-${idx}`}
                    onClick={() => {
                      setCurrentTrackIndex(idx);
                      // Auto-play selected track
                      setIsPlaying(true);
                      setTimeout(() => {
                        if (audioRef.current) {
                          audioRef.current.play().catch(() => setIsPlaying(false));
                        }
                      }, 100);
                    }}
                    className={`w-full text-left p-1 rounded flex items-center justify-between transition-all ${
                      idx === currentTrackIndex 
                        ? 'bg-pink-950/40 text-pink-300 border-l-2 border-pink-500 font-bold' 
                        : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{track.name}</span>
                    {idx === currentTrackIndex && <Check className="w-2.5 h-2.5 text-pink-400 shrink-0 ml-1" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Progress Ticker & Bar */}
            <div className="w-full bg-[#181A1F] border border-gray-800 rounded-lg p-4 space-y-3 mb-4 relative">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-[#888] font-bold flex items-center gap-1.5 uppercase">
                  <Activity className={`w-3.5 h-3.5 animate-pulse ${melissaModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
                  Coherence Alignment
                </span>
                <span className={`font-black tracking-wider ${melissaModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>
                  {progress}% ALIGNED
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-[#121417] rounded-full border border-gray-900 overflow-hidden relative p-0.5">
                <motion.div 
                  className={`h-full rounded-full ${
                    melissaModeActive 
                      ? 'bg-gradient-to-r from-pink-500 to-amber-400' 
                      : 'bg-gradient-to-r from-[#00F0FF] to-[#00FF41]'
                  }`}
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>

              {/* Diagnostic Parameters ticker */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-900 text-[8px] text-[#666]">
                <div className="flex flex-col">
                  <span>SYSTEM FREQUENCY</span>
                  <span className="text-emerald-500 font-bold">528.00 Hz</span>
                </div>
                <div className="flex flex-col">
                  <span>TEMPORAL SKEW (.vc)</span>
                  <span className={`font-bold ${melissaModeActive ? 'text-pink-400' : 'text-amber-500'}`}>0.10 μs</span>
                </div>
                <div className="flex flex-col">
                  <span>ACTIVE KERNELS</span>
                  <span className="text-purple-400 font-bold">11 SUBSTRATES</span>
                </div>
              </div>
            </div>

            {/* Task Checklist */}
            <div className="w-full space-y-2 text-left bg-black/35 rounded-lg border border-gray-900/60 p-4 min-h-[140px] flex flex-col justify-center">
              {tasks.map((task) => (
                <div key={`loading-task-${task.id}`} className="flex items-center justify-between text-[9px] font-mono tracking-tight">
                  <div className="flex items-center space-x-2">
                    {task.status === 'completed' && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                    {task.status === 'loading' && (
                      <Loader2 className={`w-3.5 h-3.5 animate-spin shrink-0 ${melissaModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
                    )}
                    {task.status === 'pending' && (
                      <div className="w-3.5 h-3.5 rounded-full border border-gray-800 shrink-0" />
                    )}
                    <span className={
                      task.status === 'completed' ? 'text-gray-400 font-semibold line-through decoration-gray-700/60' :
                      task.status === 'loading' ? 'text-white font-extrabold' : 'text-gray-600'
                    }>
                      {task.label}
                    </span>
                  </div>
                  <span className={`font-extrabold text-[8px] uppercase ${
                    task.status === 'completed' ? 'text-emerald-500' :
                    task.status === 'loading' ? 'text-amber-500 animate-pulse' : 'text-gray-700'
                  }`}>
                    {task.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Launch Button / Finished state & Demo Options */}
            <div className="w-full mt-5 space-y-3">
              <div className="h-11 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {isDone ? (
                    <div className="w-full flex gap-3">
                      <motion.button
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={() => setShowDemoModal(true)}
                        className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-black text-[10px] rounded-lg uppercase tracking-[0.15em] hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:brightness-110 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <FileCode className="w-4 h-4 text-black" />
                        <span>DEMO</span>
                      </motion.button>

                      <motion.button
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={handleLaunch}
                        className={`flex-1 py-2 font-black text-[11px] rounded-lg uppercase tracking-[0.2em] shadow-lg cursor-pointer transition-all ${
                          melissaModeActive
                            ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 text-black hover:shadow-[0_0_24px_rgba(236,72,153,0.4)] hover:brightness-110 active:scale-[0.98]'
                            : 'bg-gradient-to-r from-[#00F0FF] via-[#00D0DF] to-[#00FF41] text-black hover:shadow-[0_0_24px_rgba(0,240,255,0.3)] hover:brightness-110 active:scale-[0.98]'
                        }`}
                      >
                        🚀 ENGAGE NEURAL CORE
                      </motion.button>
                    </div>
                  ) : (
                    <div className="w-full flex items-center justify-between">
                      <button
                        onClick={() => setShowDemoModal(true)}
                        className="px-3 py-1.5 bg-[#1B181C] hover:bg-[#252026] text-amber-400 border border-amber-500/30 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        <span>DEMO</span>
                      </button>
                      
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        className="text-[9px] uppercase tracking-widest text-[#888] italic"
                      >
                        Syncing neural projections...
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Checkbox: Don't show again */}
              <div className="flex items-center justify-center gap-2 pt-2 border-t border-gray-900 text-[10px] text-gray-500">
                <label className="flex items-center gap-2 cursor-pointer select-none hover:text-gray-300">
                  <input 
                    type="checkbox" 
                    checked={skipLoading}
                    onChange={handleToggleSkip}
                    className="w-3.5 h-3.5 accent-pink-500 rounded border-gray-800 bg-[#0C0D0E] focus:ring-0"
                  />
                  <span>Skip system loading screen next time</span>
                </label>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Demo Viewport Modal */}
      <AnimatePresence>
        {showDemoModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0C0A0D] border border-pink-500/40 w-full max-w-4xl h-[85vh] rounded-xl overflow-hidden flex flex-col shadow-[0_0_50px_rgba(236,72,153,0.15)] font-mono"
            >
              {/* Modal Header */}
              <div className="bg-[#151016] border-b border-pink-950 px-4 py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-pink-400 font-extrabold uppercase">
                  <FileCode className="w-4 h-4 animate-pulse" />
                  <span>Interactive Sandbox: /public/music/the_tautology_blooms.demo.html</span>
                </div>

                <div className="flex items-center gap-2">
                  <a 
                    href="/public/music/the_tautology_blooms.demo.html" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-pink-950/35 hover:bg-pink-900/45 text-pink-300 border border-pink-500/30 rounded flex items-center gap-1.5 transition-all text-[10px] uppercase font-bold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>New Tab</span>
                  </a>

                  <button 
                    onClick={() => setShowDemoModal(false)}
                    className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Embedded Sandbox Viewport Frame */}
              <div className="flex-1 bg-black relative">
                <iframe 
                  src="/public/music/the_tautology_blooms.demo.html" 
                  className="w-full h-full border-0"
                  title="The Tautology Blooms Demo Sandbox"
                  allow="autoplay"
                />
              </div>

              {/* Footer status bar */}
              <div className="bg-[#0B090C] border-t border-pink-950/40 px-4 py-2.5 flex items-center justify-between text-[8px] text-gray-500">
                <span>PROJECTOR STATE: COVALENT INTEGRATED SYSTEM BRIDGE</span>
                <span>ESC to Close / Press "New Tab" to run natively in separate window</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  );
}
