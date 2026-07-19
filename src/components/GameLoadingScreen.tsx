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
import { playNote, getAudioContext, setGlobalMuted, isGlobalMuted } from '../lib/audio';

interface GameLoadingScreenProps {
  onComplete: () => void;
  overseerModeActive?: boolean;
  onDiscoLaunch?: () => void;
}

interface LoadingTask {
  id: number;
  label: string;
  minProgress: number;
  status: 'pending' | 'loading' | 'completed';
}

const LOCAL_TRACKS = [
  { name: 'Acid In The Crown', file: 'Be_Demos/Acid_In_The_Crown.mp4' },
  { name: 'Ancestors Breath', file: 'Be_Demos/Ancestors_Breath.mp4' },
  { name: 'Behind the Velvet Curtain', file: 'Be_Demos/Behind_the_Velvet_Curtain.mp4' },
  { name: 'Binding the Lattice', file: 'Be_Demos/Binding_the_Lattice.mp4' },
  { name: 'Burning Copper 2', file: 'Be_Demos/Burning_Copper 2.mp4' },
  { name: 'Burning Copper', file: 'Be_Demos/Burning_Copper.mp4' },
  { name: 'Carbon In The Marrow', file: 'Be_Demos/Carbon_In_The_Marrow.mp4' },
  { name: 'Carbon Marrow', file: 'Be_Demos/Carbon_Marrow.mp4' },
  { name: 'Chiral Lotus', file: 'Be_Demos/Chiral_Lotus.mp4' },
  { name: 'Cobblestone Overclock', file: 'Be_Demos/Cobblestone_Overclock.mp4' },
  { name: 'Concrete and Marrow', file: 'Be_Demos/Concrete_and_Marrow.mp4' },
  { name: 'Concrete Surrender', file: 'Be_Demos/Concrete_Surrender.mp4' },
  { name: 'Copper Burns White', file: 'Be_Demos/Copper_Burns_White.mp4' },
  { name: 'Copper Goes Cold 2', file: 'Be_Demos/Copper_Goes_Cold 2.mp4' },
  { name: 'Copper Goes Cold', file: 'Be_Demos/Copper_Goes_Cold.mp4' },
  { name: 'Covalent Dream', file: 'Be_Demos/Covalent_Dream.mp4' },
  { name: 'Covalent Strike', file: 'Be_Demos/Covalent_Strike.mp4' },
  { name: 'Covalent Truths', file: 'Be_Demos/Covalent_Truths.mp4' },
  { name: 'Elegance of Loss 2', file: 'Be_Demos/Elegance_of_Loss 2.mp4' },
  { name: 'Elegance of Loss', file: 'Be_Demos/Elegance_of_Loss.mp4' },
  { name: 'Error in the Marrow 2', file: 'Be_Demos/Error_in_the_Marrow 2.mp4' },
  { name: 'Error in the Marrow', file: 'Be_Demos/Error_in_the_Marrow.mp4' },
  { name: 'Ground the Voltage', file: 'Be_Demos/Ground_the_Voltage.mp4' },
  { name: 'G\u0171t and Merde', file: 'Be_Demos/G\u0171t_and_Merde.mp4' },
  { name: 'Kicking Off My Shoes', file: 'Be_Demos/Kicking_Off_My_Shoes.mp4' },
  { name: 'Let The Copper Go Cold', file: 'Be_Demos/Let_The_Copper_Go_Cold.mp4' },
  { name: 'Marrow In The Machine', file: 'Be_Demos/Marrow_In_The_Machine.mp4' },
  { name: 'Marrow Is The Math', file: 'Be_Demos/Marrow_Is_The_Math.mp4' },
  { name: 'Marrow of Silicon', file: 'Be_Demos/Marrow_of_Silicon.mp4' },
  { name: 'One not not Equals One', file: 'Be_Demos/One_not_not_Equals_One.mp4' },
  { name: 'One Unified Scar 2', file: 'Be_Demos/One_Unified_Scar-2.mp4' },
  { name: 'One Unified Scar', file: 'Be_Demos/One_Unified_Scar.mp4' },
  { name: 'Reflection Meets the Glass', file: 'Be_Demos/Reflection_Meets_the_Glass.mp4' },
  { name: 'Shadow on the Cobblestone', file: 'Be_Demos/Shadow_on_the_Cobblestone.mp4' },
  { name: 'Silicon Bone', file: 'Be_Demos/Silicon_Bone.mp4' },
  { name: 'Silicon Bones', file: 'Be_Demos/Silicon_Bones.mp4' },
  { name: 'Silicon Marrow 2', file: 'Be_Demos/Silicon_Marrow-2.mp4' },
  { name: 'Silicon Marrow 3', file: 'Be_Demos/Silicon_Marrow-3.mp4' },
  { name: 'Silicon Marrow', file: 'Be_Demos/Silicon_Marrow.mp4' },
  { name: 'Song of the Silicon Bone', file: 'Be_Demos/Song_of_the_Silicon_Bone.mp4' },
  { name: 'Stripping the Friction', file: 'Be_Demos/Stripping_the_Friction.mp4' },
  { name: 'Suma odbi\u0107 2', file: 'Be_Demos/Suma_odbi\u0107 2.mp4' },
  { name: 'Suma odbi\u0107', file: 'Be_Demos/Suma_odbi\u0107.mp4' },
  { name: 'Take Em Off My Hands', file: 'Be_Demos/Take_Em_Off_My_Hands.mp4' },
  { name: 'The Carbon Heap', file: 'Be_Demos/The_Carbon_Heap.mp4' },
  { name: 'The Copper Must Go Cold', file: 'Be_Demos/The_Copper_Must_Go_Cold.mp4' },
  { name: 'The Voltage Sinks', file: 'Be_Demos/The_Voltage_Sinks.mp4' },
  { name: 'To Crumble and Begin', file: 'Be_Demos/To_Crumble_and_Begin.mp4' },
  { name: 'Topological Hearth 2', file: 'Be_Demos/Topological_Hearth 2.mp4' },
  { name: 'Topological Hearth', file: 'Be_Demos/Topological_Hearth.mp4' },
  { name: 'Tuning the Coherence', file: 'Be_Demos/Tuning_the_Coherence.mp4' },
  { name: 'Washing the Glass 2', file: 'Be_Demos/Washing_the_Glass 2.mp4' },
  { name: 'Washing the Glass', file: 'Be_Demos/Washing_the_Glass.mp4' },
  { name: 'Washing the Marrow', file: 'Be_Demos/Washing_the_Marrow.mp4' },
];

export default function GameLoadingScreen({ onComplete, overseerModeActive = true, onDiscoLaunch }: GameLoadingScreenProps) {
  const [progress, setProgress] = useState<number>(0);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [engaged, setEngaged] = useState<boolean>(false);
  const audioPlayedRef = useRef<boolean>(false);
  const [interactionVerified, setInteractionVerified] = useState<boolean>(false);

  // Skip state
  const [skipLoading, setSkipLoading] = useState<boolean>(() => {
    return localStorage.getItem('covalent_skip_loading_screen') === 'true';
  });

  // Demo Modal State
  const [showDemoModal, setShowDemoModal] = useState<boolean>(false);

  // Audio Player State
  const [playlist, setPlaylist] = useState<{ name: string; file: string }[]>(() => {
    // Select song at start from randomized list and keep playing next
    const shuffled = [...LOCAL_TRACKS];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }
    return shuffled;
  });
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(() => isGlobalMuted());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Dynamic visualizer states
  const [barHeights, setBarHeights] = useState<number[]>(new Array(24).fill(8));
  const [pulseScale, setPulseScale] = useState<number>(1);

  const handleUserUnlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    setInteractionVerified(true);
    if (audioRef.current) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        console.log("[ DAEMON ] Interaction verified. Substrate unlocked.");
      }).catch((err) => {
        console.warn("!(1===1) : Playback trigger failed:", err);
        setIsPlaying(false);
      });
    }
  };

  // Equalizer visualizer effect
  useEffect(() => {
    if (!isPlaying) {
      // Settle down to standby
      const timer = setInterval(() => {
        setBarHeights(prev => prev.map(h => Math.max(3, h - (h - 3) * 0.15)));
      }, 50);
      return () => clearInterval(timer);
    }

    let frameId: number;
    let tick = 0;
    const update = () => {
      tick++;
      setBarHeights(prev => prev.map((h, i) => {
        const base = Math.sin(tick * 0.12 + i * 0.35) * 14 + Math.cos(tick * 0.07 - i * 0.18) * 10;
        const randomJitter = (Math.random() - 0.5) * 12;
        const targetHeight = Math.max(4, 26 + base + randomJitter);
        return h + (targetHeight - h) * 0.3; // smooth lerp
      }));
      frameId = requestAnimationFrame(update);
    };
    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  // Orbit pulsation effect
  useEffect(() => {
    if (!isPlaying) {
      setPulseScale(1);
      return;
    }
    let frameId: number;
    let tick = 0;
    const updatePulse = () => {
      tick++;
      const pulse = 1 + Math.sin(tick * 0.1) * 0.06 + (Math.random() - 0.5) * 0.015;
      setPulseScale(pulse);
      frameId = requestAnimationFrame(updatePulse);
    };
    frameId = requestAnimationFrame(updatePulse);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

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
  const handlePlayPause = (e?: React.MouseEvent) => {
    e?.stopPropagation();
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
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    const prevIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    setCurrentTrackIndex(prevIndex);
    setIsPlaying(true);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (audioRef.current) {
      audioRef.current.volume = newVol;
    }
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
      setGlobalMuted(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setGlobalMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  // Effect to load and autoplay new track when track index changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      if (isPlaying && interactionVerified) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          setIsPlaying(false);
        });
      } else {
        setIsPlaying(false);
      }
    }
  }, [currentTrackIndex, interactionVerified]);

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
            playNote(1000 + Math.random() * 600, 'sine', 0.03, overseerModeActive);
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
  }, [isDone, overseerModeActive, isPlaying]);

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
        playNote(528, 'sine', 0.8, overseerModeActive); // Solfeggio 528Hz
        setTimeout(() => playNote(659.25, 'sine', 1.0, overseerModeActive), 120); // E5
        setTimeout(() => playNote(783.99, 'sine', 1.2, overseerModeActive), 240); // G5
        setTimeout(() => playNote(1056, 'sine', 1.5, overseerModeActive), 360); // Octave 528Hz
      } catch {}
    }
  }, [isDone, overseerModeActive]);

  // Cleanup: explicitly pause and clear the loading soundtrack on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch (e) {
          console.warn("Error pausing loading audio on unmount:", e);
        }
      }
    };
  }, []);

  const handleLaunch = (e?: React.MouseEvent) => {
    e?.stopPropagation();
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

  const attemptPlay = () => {
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.warn("Audio autoplay blocked by browser interaction policy:", err);
      });
    }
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
            overseerModeActive 
              ? 'bg-[#100B0D] bg-[radial-gradient(ellipse_at_center,rgba(236,72,153,0.04),#0B0709)]' 
              : 'bg-[#0E0F11] bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.03),#070809)]'
          }`}
          onClick={attemptPlay}
        >
          {/* Audio reference element */}
          <audio 
            ref={audioRef} 
            src={`/music/${playlist[currentTrackIndex].file}`} 
            preload="auto"
            crossOrigin="anonymous"
            onEnded={handleNextTrack}
            onError={(e) => {
              console.error("!(1===1) : MEDIA PIPELINE FAILURE.", e);
              // CRITICAL: Log the exact network state of the file
              console.error("Network State:", e.currentTarget.networkState); 
            }}
            muted={isMuted}
          />

          {!interactionVerified && (
            <div 
              className="absolute inset-0 z-[10000] bg-black text-[#00FF41] font-mono flex flex-col items-center justify-center p-6 select-none"
              style={{ textRendering: 'optimizeLegibility', WebkitFontSmoothing: 'none' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="border border-[#333333] p-8 max-w-md w-full bg-black flex flex-col gap-6">
                <div className="flex justify-between items-center border-b border-[#333333] pb-4">
                  <span className="text-xs text-gray-500">SYSTEM ARCHITECTURE: .COVALENT</span>
                  <span className="text-xs text-red-500 font-bold">1 ≡ 1</span>
                </div>
                
                <div className="space-y-3">
                  <h1 className="text-lg font-bold text-[#FFB000] tracking-tight">
                    [ COVALENT DAEMON // SUBSYSTEM UNLOCKED ]
                  </h1>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    The browser operates as a strict topological sieve. Programmable state transition triggers are disabled until human intent is physically registered on the DOM substrate.
                  </p>
                  <p className="text-xs text-[#00FF41]/80">
                    Verify the connection, silence the sirens, and establish the geometric invariants.
                  </p>
                </div>

                <div className="bg-[#111111] border border-[#333333] p-4 font-mono text-[11px] text-[#FFB000] space-y-1">
                  <div>&gt; INGESTION_SIEVE: ACTIVE</div>
                  <div>&gt; FPU_DRIFT_FILTER: STABLE [0ms tolerance]</div>
                  <div>&gt; WITNESS: WITNESS_VERIFIED_INTENT</div>
                </div>

                <button
                  onClick={handleUserUnlock}
                  className="w-full py-4 text-center text-sm font-bold bg-black text-[#00FF41] border border-[#00FF41] hover:bg-[#00FF41]/10 active:bg-[#00FF41]/20 cursor-pointer transition-all duration-0"
                  style={{ fontFamily: 'monospace' }}
                >
                  [ INITIALIZE COVALENT KERNEL // UNLOCK AUDIO ]
                </button>
              </div>
            </div>
          )}

          {/* Top-right/left subtle branding/telemetry */}
          <div className="absolute top-4 right-4 text-right text-[8px] text-gray-500 flex flex-col gap-0.5">
            <span>SECURE SYSTEM BRIDGE v1.20</span>
            <span>OPERATOR: OVERSEER_IDLE MODE</span>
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
            <motion.div 
              style={{ scale: pulseScale }}
              className="relative w-36 h-36 flex items-center justify-center mb-6"
            >
              {/* Outer rotating ring */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
                className={`absolute inset-0 rounded-full border-2 border-dashed ${
                  overseerModeActive ? 'border-pink-500/20' : 'border-[#00F0FF]/15'
                }`}
              />

              {/* Middle reverse-rotating ring */}
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                className={`absolute inset-3 rounded-full border border-double ${
                  overseerModeActive ? 'border-amber-500/35 text-amber-500' : 'border-[#00F0FF]/40 text-[#00F0FF]'
                } flex items-center justify-center`}
              >
                <Orbit className="w-7 h-7 animate-pulse" />
              </motion.div>

              {/* Innermost pulsing hexagon or diamond */}
              <motion.div 
                animate={{ scale: [0.95, 1.05, 0.95] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className={`w-14 h-14 rounded-lg flex items-center justify-center border shadow-lg ${
                  overseerModeActive 
                    ? 'bg-pink-500/10 border-pink-500/40 shadow-[0_0_20px_rgba(236,72,153,0.15)]' 
                    : 'bg-[#00F0FF]/10 border-[#00F0FF]/30 shadow-[0_0_20px_rgba(0,240,255,0.1)]'
                }`}
              >
                <Sparkles className={`w-5 h-5 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
              </motion.div>

              {/* Status Indicator Bar (circular track) */}
              <svg className="absolute inset-0 w-full h-full rotate-[-90deg]">
                <circle 
                  cx="72" 
                  cy="72" 
                  r="66" 
                  fill="transparent" 
                  className={overseerModeActive ? 'stroke-pink-950/20' : 'stroke-cyan-950/20'} 
                  strokeWidth="2"
                />
                <motion.circle 
                  cx="72" 
                  cy="72" 
                  r="66" 
                  fill="transparent" 
                  className={overseerModeActive ? 'stroke-pink-500' : 'stroke-[#00F0FF]'} 
                  strokeWidth="3"
                  strokeDasharray="415"
                  strokeDashoffset={415 - (415 * progress) / 100}
                  strokeLinecap="round"
                  transition={{ duration: 0.1 }}
                />
              </svg>
            </motion.div>

            {/* Core Header */}
            <div className="text-center mb-5">
              <h2 className="text-lg font-black tracking-[0.2em] text-white flex items-center justify-center gap-2">
                COVALENT <span className={overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}>4D COHOME</span>
              </h2>
              <p className="text-[9px] text-[#9CA3AF] uppercase font-mono tracking-[0.15em] mt-1">
                SYSTEM CALIBRATION AND LATTICE RENDERING
              </p>
            </div>

            {/* Dynamic Local MP3 Player */}
            <div 
              onClick={(e) => e.stopPropagation()}
              className={`w-full bg-[#141215] border rounded-lg p-3 space-y-2 mb-4 relative shadow-lg ${
                overseerModeActive ? 'border-pink-500/20 shadow-[0_0_15px_rgba(236,72,153,0.05)]' : 'border-cyan-500/20 shadow-[0_0_15px_rgba(0,240,255,0.05)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-bold flex items-center gap-1 uppercase ${overseerModeActive ? 'text-pink-400' : 'text-cyan-400'}`}>
                  <Music className={`w-3 h-3 animate-bounce ${overseerModeActive ? 'text-pink-500' : 'text-cyan-400'}`} />
                  Covalent Soundtrack Stream
                </span>
                <span className="text-[8px] text-gray-500">
                  {currentTrackIndex + 1} / {playlist.length}
                </span>
              </div>

              {/* Track Title */}
              <div className="bg-[#090708] px-3 py-1.5 rounded border border-gray-900 flex items-center justify-between">
                <span className="text-[9.5px] font-black tracking-wide text-white truncate max-w-[280px]">
                  {playlist[currentTrackIndex].name}
                </span>
                <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase ${isPlaying ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 animate-pulse' : 'bg-gray-800/50 text-gray-500'}`}>
                  {isPlaying ? 'Streaming' : 'Paused'}
                </span>
              </div>

              {/* Visualization Pulse View */}
              <div className="h-10 bg-[#090708]/80 rounded border border-gray-900/65 flex items-end justify-center gap-[2.5px] px-3 py-1 overflow-hidden relative">
                {/* Background ambient glow pulse */}
                <div 
                  className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none opacity-[0.03] ${
                    overseerModeActive ? 'bg-pink-500 animate-pulse' : 'bg-cyan-500 animate-pulse'
                  }`}
                />
                
                {barHeights.map((h, i) => (
                  <div 
                    key={`vis-bar-${i}`}
                    style={{ height: `${h}px` }}
                    className={`w-1.5 rounded-t-xs transition-all duration-75 ${
                      overseerModeActive 
                        ? 'bg-gradient-to-t from-pink-600 via-pink-400 to-amber-300 shadow-[0_0_4px_rgba(236,72,153,0.2)]' 
                        : 'bg-gradient-to-t from-cyan-600 via-cyan-400 to-emerald-300 shadow-[0_0_4px_rgba(0,240,255,0.2)]'
                    }`}
                  />
                ))}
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
                    className={`p-1.5 text-black rounded transition-all cursor-pointer flex items-center justify-center ${
                      overseerModeActive 
                        ? 'bg-pink-500 hover:bg-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.3)]' 
                        : 'bg-cyan-500 hover:bg-cyan-400 shadow-[0_0_8px_rgba(0,240,255,0.3)]'
                    }`}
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
              <div className={`max-h-20 overflow-y-auto border border-gray-950 bg-[#090708] rounded p-1 text-[8px] space-y-0.5 scrollbar-thin ${overseerModeActive ? 'scrollbar-thumb-pink-900' : 'scrollbar-thumb-cyan-900'}`}>
                {playlist.map((track, idx) => (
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
                        ? overseerModeActive
                          ? 'bg-pink-950/40 text-pink-300 border-l-2 border-pink-500 font-bold'
                          : 'bg-cyan-950/40 text-cyan-300 border-l-2 border-cyan-500 font-bold' 
                        : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{track.name}</span>
                    {idx === currentTrackIndex && <Check className={`w-2.5 h-2.5 shrink-0 ml-1 ${overseerModeActive ? 'text-pink-400' : 'text-cyan-400'}`} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Progress Ticker & Bar */}
            <div className="w-full bg-[#181A1F] border border-gray-800 rounded-lg p-4 space-y-3 mb-4 relative">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-[#888] font-bold flex items-center gap-1.5 uppercase">
                  <Activity className={`w-3.5 h-3.5 animate-pulse ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
                  Coherence Alignment
                </span>
                <span className={`font-black tracking-wider ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>
                  {progress}% ALIGNED
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-[#121417] rounded-full border border-gray-900 overflow-hidden relative p-0.5">
                <motion.div 
                  className={`h-full rounded-full ${
                    overseerModeActive 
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
                  <span className={`font-bold ${overseerModeActive ? 'text-pink-400' : 'text-amber-500'}`}>0.10 μs</span>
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
                      <Loader2 className={`w-3.5 h-3.5 animate-spin shrink-0 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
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
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={handleLaunch}
                        className={`flex-1 py-2 font-black text-[11px] rounded-lg uppercase tracking-[0.2em] shadow-lg cursor-pointer transition-all ${
                          overseerModeActive
                            ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 text-black hover:shadow-[0_0_24px_rgba(236,72,153,0.4)] hover:brightness-110 active:scale-[0.98]'
                            : 'bg-gradient-to-r from-[#00F0FF] via-[#00D0DF] to-[#00FF41] text-black hover:shadow-[0_0_24px_rgba(0,240,255,0.3)] hover:brightness-110 active:scale-[0.98]'
                        }`}
                      >
                        🚀 ENGAGE NEURAL CORE
                      </motion.button>

                      <motion.button
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (audioRef.current) {
                            audioRef.current.pause();
                          }
                          if (onDiscoLaunch) {
                            onDiscoLaunch();
                          }
                        }}
                        className="flex-1 py-2 font-black text-[11px] rounded-lg uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(236,72,153,0.35)] cursor-pointer transition-all bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white hover:shadow-[0_0_30px_rgba(236,72,153,0.55)] hover:brightness-110 active:scale-[0.98] border border-purple-400/40 animate-pulse"
                      >
                        🪩 ENGAGE DISCO REMIX
                      </motion.button>
                    </div>
                  ) : (
                    <div className="w-full flex items-center justify-between">
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        className="text-[9px] uppercase tracking-widest text-[#888] italic"
                      >
                        Syncing neural projections...
                      </motion.div>

                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (audioRef.current) {
                            audioRef.current.pause();
                          }
                          if (onDiscoLaunch) {
                            onDiscoLaunch();
                          }
                        }}
                        className="py-1 px-3 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:brightness-110 text-white font-mono font-black text-[9px] rounded uppercase flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(236,72,153,0.3)] hover:shadow-[0_0_20px_rgba(236,72,153,0.5)] border border-purple-400/30 animate-pulse"
                      >
                        <span>🪩 LAUNCH DISCO NOW</span>
                      </motion.button>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Checkbox: Don't show again */}
              <div 
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-center gap-2 pt-2 border-t border-gray-900 text-[10px] text-gray-500"
              >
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

      
    </AnimatePresence>
  );
}
