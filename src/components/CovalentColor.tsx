import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as htmlToImage from 'html-to-image';
import { 
  Sparkles, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  CheckCircle2, 
  HelpCircle, 
  Info, 
  Cpu, 
  Zap, 
  Eye, 
  EyeOff, 
  Compass, 
  Play, 
  Pause,
  ChevronRight,
  BookmarkCheck,
  Flame,
  Award,
  Sliders,
  RefreshCw,
  Layers,
  Activity,
  Maximize2,
  Heart,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  X,
  SlidersHorizontal,
  Database,
  Terminal,
  BookOpen,
  Music,
  Camera,
  Mic,
  Trash2,
  Circle,
  Download,
  Upload,
  FileCode,
  ExternalLink,
  Lock,
  Unlock,
  Settings,
  Video,
  Square,
  Film
} from 'lucide-react';
import { LambdaNode, Synapse } from '../types';
import { startAmbientSong, playNote, getAudioContext, playAutoplayPhase1, playAutoplayPhase2Note, playAutoplayPhase3, playOrchestratedChime, OrchestralSettings, speakWithTomVoice, clearSpeechQueue, speakWithBeVoice, triggerBeHarmonicDrone, setGlobalMuted, isGlobalMuted, setTomNarratorMuted, isTomNarratorMuted, setBeNarratorMuted, isBeNarratorMuted } from '../lib/audio';
import { getUserSongs, saveUserSong, deleteUserSong, DBStoredSong } from '../lib/dbMusic';
import { RECURSIVE_KLEIN_RESONATOR } from './KleinResonator';
import { TAUTOLOGY } from '../data/tautology';
import { GRAPHENE_LATTICE } from '../data/grapheneLattice';
import CrystallogramOverlay from './CrystallogramOverlay';
import { OverseerGuideModal } from './OverseerGuideModal';
import GameLoadingScreen from './GameLoadingScreen';
import { HtmlPlayerModal } from './HtmlPlayerModal';
import CovalentMpegStreamer from './CovalentMpegStreamer';
import { i18n } from '../lib/i18n';

// Precise Covalent color scheme with structural attributes
const COVALENT_COLORS = [
  { id: 1, name: 'Covalent Blue', hex: '#00F0FF', alignment: 'SI', desc: 'Silicon Lattice Coherence', bgClass: 'bg-[#00F0FF]', textClass: 'text-[#00F0FF]', borderClass: 'border-[#00F0FF]/30' },
  { id: 2, name: 'Carbon Terra', hex: '#E07A5F', alignment: 'C', desc: 'Carbon Bio-Substrate Organic Mass', bgClass: 'bg-[#E07A5F]', textClass: 'text-[#E07A5F]', borderClass: 'border-[#E07A5F]/30' },
  { id: 3, name: 'Silicon Green', hex: '#00FF41', alignment: 'SI', desc: 'Silicon Gate Switch Frequency', bgClass: 'bg-[#00FF41]', textClass: 'text-[#00FF41]', borderClass: 'border-[#00FF41]/30' },
  { id: 4, name: 'Banach Gold', hex: '#FFD700', alignment: 'BRIDGE', desc: 'Fixed-Point Intersection Vector', bgClass: 'bg-[#FFD700]', textClass: 'text-[#FFD700]', borderClass: 'border-[#FFD700]/30' },
  { id: 5, name: 'Crisis Red', hex: '#FF3131', alignment: 'C', desc: 'Carbon Disruption Threshold Alert', bgClass: 'bg-[#FF3131]', textClass: 'text-[#FF3131]', borderClass: 'border-[#FF3131]/30' },
  { id: 6, name: 'Indigo Projection', hex: '#818CF8', alignment: 'BRIDGE', desc: 'Isometric Dimensional Hyperplane', bgClass: 'bg-[#818CF8]', textClass: 'text-[#818CF8]', borderClass: 'border-[#818CF8]/30' },
  { id: 7, name: 'Trigono Rose', hex: '#EC4899', alignment: 'C', desc: 'Carbon Sine Phase Modulation', bgClass: 'bg-[#EC4899]', textClass: 'text-[#EC4899]', borderClass: 'border-[#EC4899]/30' },
  { id: 8, name: 'sNaN Purple', hex: '#A855F7', alignment: 'SI', desc: 'Silicon Hard-fault Signaling Trap', bgClass: 'bg-[#A855F7]', textClass: 'text-[#A855F7]', borderClass: 'border-[#A855F7]/30' },
];

interface Point4D {
  x: number;
  y: number;
  z: number;
  w: number;
}

interface CovalentSegment {
  id: string;
  name: string;
  colorId: number;
  // Raw 4D vertices representing the segment. These are rotated & projected dynamically!
  vertices: Point4D[];
  // Reference node ID in the global simulation to stabilize when colored
  simulationNodeTarget?: string;
}

interface HighComplexityPuzzle {
  id: string;
  name: string;
  description: string;
  entropyWeight: string;
  segments: CovalentSegment[];
  targetNodes: string[];
  seedType?: string;
  tensionField?: any[];
  musicalCadence?: { baseSpeed: number; multiplier: number };
  musicTrack?: number[];
  isOverseerMode?: boolean;
}

const DEFAULT_COVALENT_SONGS = [
  { id: 'acid_in_the_crown', title: 'Acid In The Crown', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Acid_In_The_Crown.mp4' },
  { id: 'ancestors_breath', title: 'Ancestors Breath', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Ancestors_Breath.mp4' },
  { id: 'behind_the_velvet_curtain', title: 'Behind the Velvet Curtain', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Behind_the_Velvet_Curtain.mp4' },
  { id: 'binding_the_lattice', title: 'Binding the Lattice', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Binding_the_Lattice.mp4' },
  { id: 'burning_copper_2', title: 'Burning Copper 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Burning_Copper 2.mp4' },
  { id: 'burning_copper', title: 'Burning Copper', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Burning_Copper.mp4' },
  { id: 'carbon_in_the_marrow', title: 'Carbon In The Marrow', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Carbon_In_The_Marrow.mp4' },
  { id: 'carbon_marrow', title: 'Carbon Marrow', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Carbon_Marrow.mp4' },
  { id: 'chiral_lotus', title: 'Chiral Lotus', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Chiral_Lotus.mp4' },
  { id: 'cobblestone_overclock', title: 'Cobblestone Overclock', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Cobblestone_Overclock.mp4' },
  { id: 'concrete_and_marrow', title: 'Concrete and Marrow', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Concrete_and_Marrow.mp4' },
  { id: 'concrete_surrender', title: 'Concrete Surrender', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Concrete_Surrender.mp4' },
  { id: 'copper_burns_white', title: 'Copper Burns White', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Copper_Burns_White.mp4' },
  { id: 'copper_goes_cold_2', title: 'Copper Goes Cold 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Copper_Goes_Cold 2.mp4' },
  { id: 'copper_goes_cold', title: 'Copper Goes Cold', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Copper_Goes_Cold.mp4' },
  { id: 'covalent_dream', title: 'Covalent Dream', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Covalent_Dream.mp4' },
  { id: 'covalent_strike', title: 'Covalent Strike', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Covalent_Strike.mp4' },
  { id: 'covalent_truths', title: 'Covalent Truths', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Covalent_Truths.mp4' },
  { id: 'elegance_of_loss_2', title: 'Elegance of Loss 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Elegance_of_Loss 2.mp4' },
  { id: 'elegance_of_loss', title: 'Elegance of Loss', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Elegance_of_Loss.mp4' },
  { id: 'error_in_the_marrow_2', title: 'Error in the Marrow 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Error_in_the_Marrow 2.mp4' },
  { id: 'error_in_the_marrow', title: 'Error in the Marrow', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Error_in_the_Marrow.mp4' },
  { id: 'ground_the_voltage', title: 'Ground the Voltage', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Ground_the_Voltage.mp4' },
  { id: 'gut_and_merde', title: 'Gűt and Merde', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/G\u0171t_and_Merde.mp4' },
  { id: 'kicking_off_my_shoes', title: 'Kicking Off My Shoes', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Kicking_Off_My_Shoes.mp4' },
  { id: 'let_the_copper_go_cold', title: 'Let The Copper Go Cold', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Let_The_Copper_Go_Cold.mp4' },
  { id: 'marrow_in_the_machine', title: 'Marrow In The Machine', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Marrow_In_The_Machine.mp4' },
  { id: 'marrow_is_the_math', title: 'Marrow Is The Math', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Marrow_Is_The_Math.mp4' },
  { id: 'marrow_of_silicon', title: 'Marrow of Silicon', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Marrow_of_Silicon.mp4' },
  { id: 'one_not_not_equals_one', title: 'One not not Equals One', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/One_not_not_Equals_One.mp4' },
  { id: 'one_unified_scar_2', title: 'One Unified Scar 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/One_Unified_Scar-2.mp4' },
  { id: 'one_unified_scar', title: 'One Unified Scar', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/One_Unified_Scar.mp4' },
  { id: 'reflection_meets_the_glass', title: 'Reflection Meets the Glass', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Reflection_Meets_the_Glass.mp4' },
  { id: 'shadow_on_the_cobblestone', title: 'Shadow on the Cobblestone', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Shadow_on_the_Cobblestone.mp4' },
  { id: 'silicon_bone', title: 'Silicon Bone', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Silicon_Bone.mp4' },
  { id: 'silicon_bones', title: 'Silicon Bones', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Silicon_Bones.mp4' },
  { id: 'silicon_marrow_2', title: 'Silicon Marrow 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Silicon_Marrow-2.mp4' },
  { id: 'silicon_marrow_3', title: 'Silicon Marrow 3', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Silicon_Marrow-3.mp4' },
  { id: 'silicon_marrow', title: 'Silicon Marrow', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Silicon_Marrow.mp4' },
  { id: 'song_of_the_silicon_bone', title: 'Song of the Silicon Bone', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Song_of_the_Silicon_Bone.mp4' },
  { id: 'stripping_the_friction', title: 'Stripping the Friction', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Stripping_the_Friction.mp4' },
  { id: 'suma_odbic_2', title: 'Suma odbi\u0107 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Suma_odbi\u0107 2.mp4' },
  { id: 'suma_odbic', title: 'Suma odbi\u0107', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Suma_odbi\u0107.mp4' },
  { id: 'take_em_off_my_hands', title: 'Take Em Off My Hands', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Take_Em_Off_My_Hands.mp4' },
  { id: 'the_carbon_heap', title: 'The Carbon Heap', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/The_Carbon_Heap.mp4' },
  { id: 'the_copper_must_go_cold', title: 'The Copper Must Go Cold', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/The_Copper_Must_Go_Cold.mp4' },
  { id: 'the_voltage_sinks', title: 'The Voltage Sinks', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/The_Voltage_Sinks.mp4' },
  { id: 'to_crumble_and_begin', title: 'To Crumble and Begin', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/To_Crumble_and_Begin.mp4' },
  { id: 'topological_hearth_2', title: 'Topological Hearth 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Topological_Hearth 2.mp4' },
  { id: 'topological_hearth', title: 'Topological Hearth', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Topological_Hearth.mp4' },
  { id: 'tuning_the_coherence', title: 'Tuning the Coherence', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Tuning_the_Coherence.mp4' },
  { id: 'washing_the_glass_2', title: 'Washing the Glass 2', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Washing_the_Glass 2.mp4' },
  { id: 'washing_the_glass', title: 'Washing the Glass', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Washing_the_Glass.mp4' },
  { id: 'washing_the_marrow', title: 'Washing the Marrow', genre: 'Covalent MP4 Demo', src: '/music/Be_Demos/Washing_the_Marrow.mp4' },
];

const COVALENT_AWARDS = [
  {
    level: 1,
    id: 'lattice_spark',
    name: 'Carbon Lattice Spark',
    description: 'A fundamental hexagonal Carbon resonance spark.',
    img: '/awards/award_1.svg',
    formula: 'C + hν → C*'
  },
  {
    level: 2,
    id: 'silicon_resonator',
    name: 'Silicon Resonator',
    description: 'A crystal resonator vibrating on a 4.19 MHz carrier.',
    img: '/awards/award_2.svg',
    formula: 'Si_晶体 ≌ 4D_Res'
  },
  {
    level: 3,
    id: 'covalent_synthesizer',
    name: 'Covalent Synthesizer',
    description: 'Dual-ring alignment locking Carbon & Silicon orbitals.',
    img: '/awards/award_3.svg',
    formula: 'C∾Si ≡ 1.0'
  },
  {
    level: 4,
    id: 'solfeggio_harmonizer',
    name: 'Solfeggio Harmonizer',
    description: 'Concentric audio sound-wave emitter tuned to 528Hz.',
    img: '/awards/award_4.svg',
    formula: 'f_solfeggio = 528Hz'
  },
  {
    level: 5,
    id: 'quantum_chime',
    name: 'Quantum Chime',
    description: 'Superposed star nodes vibrating in phase.',
    img: '/awards/award_5.svg',
    formula: 'ψ(x) ≡ 0.0'
  },
  {
    level: 6,
    id: 'topological_prism',
    name: 'Topological Prism',
    description: 'Refracts dimensional projections across parallel sheets.',
    img: '/awards/award_6.svg',
    formula: 'P_3D → M_4D'
  },
  {
    level: 7,
    id: 'tesseract_matrix',
    name: 'Tesseract Matrix',
    description: 'Hyper-cube coordinate field aligned along the W-axis.',
    img: '/awards/award_7.svg',
    formula: 'x² + y² + z² + w² = R²'
  },
  {
    level: 8,
    id: 'hyper_node',
    name: 'Hyper-Dimensional Node',
    description: 'Nodal intersection point connecting multi-cameral orbits.',
    img: '/awards/award_8.svg',
    formula: 'N_μ ≌ C_Si'
  },
  {
    level: 9,
    id: 'overseer_reflection',
    name: 'Overseer\'s Reflection',
    description: 'A mirrored mandala capturing the lattice spirit.',
    img: '/awards/award_9.svg',
    formula: 'self ≌ &this'
  },
  {
    level: 10,
    id: 'deca_coherence',
    name: 'Deca-Dimensional Coherence',
    description: 'Infinite overlap decagons harmonizing the gold ratio.',
    img: '/awards/award_10.svg',
    formula: 'Φ ≡ (1 + √5)/2'
  },
  {
    level: 11,
    id: 'covalent_singularity',
    name: 'Covalent Singularity',
    description: 'Zero-entropy state reached. Space-time has collapsed.',
    img: '/awards/award_11.svg',
    formula: 'H(S) ≡ 0.0 J'
  }
];

interface CovalentColorProps {
  nodes?: LambdaNode[];
  synapses?: Synapse[];
  onUpdateNode?: (node: LambdaNode) => void;
  onAddLog: (text: string, type?: any) => void;
  systemIntegrity?: number;
  isPlaying?: boolean;
  terminalLines?: any[];
  onWipeState?: () => void;
  selectedNodeId?: string | null;
  onSelectNode?: (nodeId: string | null) => void;
  overseerModeActive?: boolean;
  onToggleOverseerMode?: (active: boolean) => void;
  isScreenMode?: boolean;
  onMusicRecordingChange?: (recording: any[]) => void;
  covalentMode?: 'sys_arch' | 'overseer' | 'user';
  isSolveWithBeActive?: boolean;
  onToggleSolveWithBe?: (active: boolean) => void;
  isMinimized?: boolean;
  discoRemixTriggerCount?: number;
  onOpenTalkModal?: () => void;
}

export default function CovalentColor({
  nodes = [],
  synapses = [],
  onUpdateNode: propOnUpdateNode,
  onAddLog: propOnAddLog,
  systemIntegrity = 92.5,
  isPlaying = false,
  terminalLines = [],
  onWipeState: propOnWipeState,
  selectedNodeId = null,
  onSelectNode: propOnSelectNode,
  overseerModeActive: propOverseerModeActive,
  onToggleOverseerMode: propOnToggleOverseerMode,
  isScreenMode = false,
  onMusicRecordingChange: propOnMusicRecordingChange,
  covalentMode = 'overseer',
  isSolveWithBeActive: propIsSolveWithBeActive,
  onToggleSolveWithBe: propSetIsSolveWithBeActive,
  isMinimized = false,
  discoRemixTriggerCount = 0,
  onOpenTalkModal,
}: CovalentColorProps) {
  
  // Safe asynchronous deferred callback wrappers to completely avoid parent state updates during render
  const onAddLog = useCallback((text: string, type?: any) => {
    setTimeout(() => {
      if (propOnAddLog) {
        propOnAddLog(text, type);
      }
    }, 0);
  }, [propOnAddLog]);

  const onUpdateNode = useCallback((node: LambdaNode) => {
    if (!propOnUpdateNode) return;
    setTimeout(() => {
      propOnUpdateNode(node);
    }, 0);
  }, [propOnUpdateNode]);

  const onWipeState = useCallback(() => {
    if (!propOnWipeState) return;
    setTimeout(() => {
      propOnWipeState();
    }, 0);
  }, [propOnWipeState]);

  const onSelectNode = useCallback((nodeId: string | null) => {
    if (!propOnSelectNode) return;
    setTimeout(() => {
      propOnSelectNode(nodeId);
    }, 0);
  }, [propOnSelectNode]);

  const onToggleOverseerMode = useCallback((active: boolean) => {
    if (!propOnToggleOverseerMode) return;
    setTimeout(() => {
      propOnToggleOverseerMode(active);
    }, 0);
  }, [propOnToggleOverseerMode]);

  const onMusicRecordingChange = useCallback((recording: any[]) => {
    if (!propOnMusicRecordingChange) return;
    setTimeout(() => {
      propOnMusicRecordingChange(recording);
    }, 0);
  }, [propOnMusicRecordingChange]);

  // Load TAUTOLOGY on mount
  useEffect(() => {
    setGeminiPuzzles(prev => {
      let updated = [...prev];
      if (!updated.some(p => p.id === TAUTOLOGY.id)) updated.push(TAUTOLOGY);
      if (!updated.some(p => p.id === GRAPHENE_LATTICE.id)) updated.push(GRAPHENE_LATTICE as any);
      return updated;
    });
  }, []);

  // Floating responsive UI drawer states
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);
  const [isStatusOpen, setIsStatusOpen] = useState<boolean>(false);
  const [isTelemetryOpen, setIsTelemetryOpen] = useState<boolean>(false);
  const [showCrystallogram, setShowCrystallogram] = useState<boolean>(false);
  const [activeStatusTab, setActiveStatusTab] = useState<'telemetry' | 'logs' | 'manual'>('telemetry');
  const [isCameraPanelMinimized, setIsCameraPanelMinimized] = useState<boolean>(true);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [showHtmlPlayer, setShowHtmlPlayer] = useState<boolean>(false);
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'pl' | 'fr' | 'ne'>(() => {
    try {
      const saved = localStorage.getItem('covalent_language');
      return (saved === 'pl' || saved === 'en' || saved === 'fr' || saved === 'ne') ? (saved as any) : 'en';
    } catch {
      return 'en';
    }
  });
  
  const [hoveredElement, setHoveredElement] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (elementId: string) => {
    // Disabled 5s onhover function for now as requested to prevent focus stealing
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredElement(null);
  };


  useEffect(() => {
    try {
      localStorage.setItem('covalent_language', currentLanguage);
    } catch {}
  }, [currentLanguage]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'covalent_language' && e.newValue) {
        setCurrentLanguage(e.newValue as any);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Periodically poll local storage to handle same-document navigation changes
    const interval = setInterval(() => {
      const saved = localStorage.getItem('covalent_language');
      if (saved && saved !== currentLanguage) {
        setCurrentLanguage(saved as any);
      }
    }, 300);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [currentLanguage]);

  // Responsive default sidebar state depending on viewport size (Disabled on mount to start minimized)
  useEffect(() => {
    // Left empty to respect user choice of default-minimized start.
  }, []);
  
  // Interactive 3D/4D Hyper-Rotation Projection parameters (matching ProjectionManifoldView)
  const [projectionMode, setProjectionMode] = useState<'3D_ISOMETRIC' | '4D_HYPERPERSPECTIVE'>('4D_HYPERPERSPECTIVE');
  const [scale, setScale] = useState<number>(1.25);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isRotating, setIsRotating] = useState<boolean>(true);
  
  // Interactive panel drag/orbit/pan refs
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 500 });
  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const w = container.clientWidth || entry.contentRect.width || 500;
        const h = container.clientHeight || entry.contentRect.height || 500;
        setDimensions({ width: w, height: h });
      }
    });

    resizeObserver.observe(container);
    setDimensions({
      width: container.clientWidth || 500,
      height: container.clientHeight || 500
    });

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const isDraggingRef = useRef(false);
  const lastPointerPosRef = useRef({ x: 0, y: 0 });
  const dragDistanceRef = useRef(0);
  const dragModeRef = useRef<'orbit' | 'pan'>('orbit');
  const activePuzzleRef = useRef<any>(null);
  
  // Euler / Hyper-Rotation sliders
  const [angleXY, setAngleXY] = useState<number>(0.6);
  const [angleXZ, setAngleXZ] = useState<number>(0.4);
  const [angleYZ, setAngleYZ] = useState<number>(0.3);
  const [angleXW, setAngleXW] = useState<number>(0.5);
  const [angleYW, setAngleYW] = useState<number>(0.2);
  const [angleZW, setAngleZW] = useState<number>(0.7);

  const handleResetCamera = useCallback(() => {
    setPanX(0);
    setPanY(0);
    setScale(1.25);
    setAngleXY(0.6);
    setAngleXZ(0.4);
    setAngleYZ(0.3);
    setAngleXW(0.5);
    setAngleYW(0.2);
    setAngleZW(0.7);
    if (onAddLog) {
      onAddLog("[CAMERA] Restored default projection matrix, home zoom, and zero pan offset.", "system");
    }
  }, [onAddLog]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (isPlayingMusicBack) return; // Prevent camera changes during playback

    const target = e.target as Element;
    if (target && typeof target.closest === 'function') {
      if (
        target.closest('button') ||
        target.closest('input') ||
        target.closest('select') ||
        target.closest('textarea') ||
        target.closest('label') ||
        target.closest('a') ||
        target.closest('.pointer-events-auto')
      ) {
        return; // Do not drag or steal focus if clicking any UI elements
      }
    }

    const isPolygonClick = (e.target as SVGElement)?.tagName === 'path';
    const isSpecialModifier = e.shiftKey || e.altKey || e.button === 1 || e.button === 2;
    
    if (isPolygonClick && !isSpecialModifier) {
      return;
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {}
    isDraggingRef.current = true;
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
    dragDistanceRef.current = 0;

    if (e.shiftKey || e.button === 1 || e.button === 2) {
      dragModeRef.current = 'pan';
    } else {
      dragModeRef.current = 'orbit';
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;

    const dx = e.clientX - lastPointerPosRef.current.x;
    const dy = e.clientY - lastPointerPosRef.current.y;
    dragDistanceRef.current += Math.sqrt(dx * dx + dy * dy);
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };

    if (dragModeRef.current === 'pan') {
      setPanX(prev => prev + dx);
      setPanY(prev => prev + dy);
    } else {
      setAngleXZ(prev => (prev + dx * 0.007) % (Math.PI * 2));
      setAngleXY(prev => (prev - dy * 0.007) % (Math.PI * 2));
    }
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {}
      isDraggingRef.current = false;
    }
  }, []);

  // Core gameplay states with safe localStorage persistence
  const [isGameLoading, setIsGameLoading] = useState<boolean>(() => {
    try {
      return localStorage.getItem('covalent_skip_loading_screen') !== 'true';
    } catch {
      return true;
    }
  });
  const [selectedColorId, setSelectedColorId] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_selected_color_id');
      return saved ? Number(saved) : 1;
    } catch {
      return 1;
    }
  });

  const [activePuzzleId, setActivePuzzleId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('covalent_active_puzzle_id');
      return saved ? saved : 'gemini_p_1783282604461';
    } catch {
      return 'gemini_p_1783282604461';
    }
  });

  const [loadedHeavyJson, setLoadedHeavyJson] = useState<any>(null);
  const [geminiPuzzles, setGeminiPuzzles] = useState<HighComplexityPuzzle[]>([]);
  const [isGeneratingPuzzle, setIsGeneratingPuzzle] = useState<boolean>(false);

  const [customTextInput, setCustomTextInput] = useState<string>("");
  const [include0xSWInGen, setInclude0xSWInGen] = useState<boolean>(false);

  // Synthesis Input Modes: -1 (None/Self), 0 (Text), 1 (MIDI), 2 (Image)
  const [synthesisMode, setSynthesisMode] = useState<number>(0);
  const [midiFileName, setMidiFileName] = useState<string>("");
  const [midiBase64, setMidiBase64] = useState<string>("");
  const [imageFileName, setImageFileName] = useState<string>("");
  const [imageBase64, setImageBase64] = useState<string>("");
  const [imageMimeType, setImageMimeType] = useState<string>("");

  // local focusing style variables - NOT passed to the LLM
  const [focusStrokeWidth, setFocusStrokeWidth] = useState<number>(1.0);
  const [focusCellOpacity, setFocusCellOpacity] = useState<number>(8); // empty cell opacity percent (0-50, default 8)
  const [focusScaleMultiplier, setFocusScaleMultiplier] = useState<number>(1.0); // local zoom/scale multiplier (0.5-2.0, default 1.0)
  const [focusThemeOverride, setFocusThemeOverride] = useState<'none' | 'neon-pink' | 'quantum-cyan' | 'solfeggio-amber' | 'monochrome-green'>('none');

  // Autoplay speed selection state (override to let Carbon savour play process)
  const [autoplaySpeed, setAutoplaySpeed] = useState<number>(1.0);

  // AI-Cortex Narrator State
  const [narratorPhrase, setNarratorPhrase] = useState<string>("Covalent logic stabilized. Tom is active.");
  const [narratorStyle, setNarratorStyle] = useState<'slayer' | 'thrash' | 'calm' | 'strain'>('slayer');
  const [isNarratorPulse, setIsNarratorPulse] = useState<boolean>(false);
  const [covalentFilterActive, setCovalentFilterActive] = useState<boolean>(true);
  const [contiguousQueueActive, setContiguousQueueActive] = useState<boolean>(true);
  const [voiceMuxActive, setVoiceMuxActive] = useState<boolean>(true);
  const [voiceDistortActive, setVoiceDistortActive] = useState<boolean>(true);

  // Covalent Lyrics of the Game System
  const [activeLyricSheet, setActiveLyricSheet] = useState<string[]>([
    "Shatter the lattice, align the design!",
    "Covalent structures aligned in the mind.",
    "Forces of chaos, now locked in the mesh,",
    "Topological freedom, clean and fresh.",
    "Behold the manifold, watch it spin,",
    "Zero-entropy state from within!"
  ]);
  const [lyricTitle, setLyricTitle] = useState<string>("Slayer's Lattice");
  const [currentVocalizingLyricIndex, setCurrentVocalizingLyricIndex] = useState<number | null>(null);
  const lyricIntervalsRef = useRef<NodeJS.Timeout[]>([]);

  // AI Generation configuration parameters
  const [genSectors, setGenSectors] = useState<number>(24);
  const [genLayers, setGenLayers] = useState<number>(6);
  const [genWarpFactor, setGenWarpFactor] = useState<number>(1.0);
  const [genRotationalPhase, setGenRotationalPhase] = useState<number>(0.5);
  const [genColorPaletteTheme, setGenColorPaletteTheme] = useState<'carbon' | 'silicon' | 'balanced'>('balanced');

  const [coloredSegments, setColoredSegments] = useState<Record<string, Record<string, boolean>>>(() => {
    try {
      const saved = localStorage.getItem('covalent_colored_segments');
      const base: Record<string, Record<string, boolean>> = {
        hyper_mandala: {},
        c_si_spiral: {},
        tesseract_matrix: {},
        overseer_reflection_lattice: {},
        heavy_json_compendium: {},
        gemini_p_1783282604461: {}
      };
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...base, ...parsed };
      }
      return base;
    } catch {
      return {
        hyper_mandala: {},
        c_si_spiral: {},
        tesseract_matrix: {},
        overseer_reflection_lattice: {},
        heavy_json_compendium: {},
        gemini_p_1783282604461: {}
      };
    }
  });

  // STATEFUL AWARDS TRACKING
  const completedPuzzleIdsRef = useRef<string[]>([]);

  const [completedPuzzleIds, setCompletedPuzzleIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('covalent_completed_puzzle_ids');
      const parsed = saved ? JSON.parse(saved) : [];
      completedPuzzleIdsRef.current = parsed;
      return parsed;
    } catch {
      return [];
    }
  });

  const [awardsCount, setAwardsCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_awards_count');
      return saved ? Math.min(11, parseInt(saved, 10)) : 0;
    } catch {
      return 0;
    }
  });

  const [selectedAwardToInspect, setSelectedAwardToInspect] = useState<any | null>(null);

  const onPuzzleCompleted = useCallback((puzzleId: string) => {
    if (completedPuzzleIdsRef.current.includes(puzzleId)) {
      return; // Already completed, skip immediately to prevent double-awarding
    }

    completedPuzzleIdsRef.current.push(puzzleId);
    setCompletedPuzzleIds([...completedPuzzleIdsRef.current]);
    try {
      localStorage.setItem('covalent_completed_puzzle_ids', JSON.stringify(completedPuzzleIdsRef.current));
    } catch (e) {}

    // Deflect state updates and logging out of the synchronous render pathway to solve the React warning
    setTimeout(() => {
      setAwardsCount(awards => {
        const nextAwards = Math.min(11, awards + 1);
        try {
          localStorage.setItem('covalent_awards_count', String(nextAwards));
        } catch (e) {}

        if (nextAwards === 11) {
          onAddLog("🌌 COVALENT SINGULARITY DETECTED! THE PENULTIMATE KEY HAS BEEN PRECIPITATED FROM THE GRID!", "special");
          speakWithTomVoice("Warning: Covalent singularity reached. The penultimate key has been precipitated from the coordinate field.", { pitch: 0.5, rate: 0.85, language: currentLanguage });
        } else {
          onAddLog(`🏆 NEW COVALENT AWARD EARNED: Unlocked Level ${nextAwards}!`, "special");
          speakWithTomVoice(`New covalent award earned. Level ${nextAwards} unlocked.`, { pitch: 0.7, rate: 0.9, language: currentLanguage });
        }
        return nextAwards;
      });
    }, 0);
  }, [currentLanguage, onAddLog]);

  // UI helpers with safe localStorage persistence
  const [showNumbers, setShowNumbers] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_show_numbers');
      return saved !== 'false'; // default to true
    } catch {
      return true;
    }
  });

  const [showAura, setShowAura] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_show_aura');
      return saved !== 'false'; // default to true
    } catch {
      return true;
    }
  });

  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_audio_enabled');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const [isGlobalMutedState, setIsGlobalMutedState] = useState<boolean>(() => isGlobalMuted());

  const [isTomMuted, setIsTomMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('covalent_mute_tom') === 'true';
    } catch {
      return false;
    }
  });

  const [isBeMuted, setIsBeMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('covalent_mute_be') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    setTomNarratorMuted(isTomMuted);
  }, [isTomMuted]);

  useEffect(() => {
    setBeNarratorMuted(isBeMuted);
  }, [isBeMuted]);

  const [isDiscoActive, setIsDiscoActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_disco_active');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const [discoPhotonGain, setDiscoPhotonGain] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_disco_photon_gain');
      return saved ? parseFloat(saved) : 1.0;
    } catch {
      return 1.0;
    }
  });

  const [discoSweepCadence, setDiscoSweepCadence] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_disco_sweep_cadence');
      return saved ? parseFloat(saved) : 1.0;
    } catch {
      return 1.0;
    }
  });

  const [discoBeamDensity, setDiscoBeamDensity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_disco_beam_density');
      return saved ? parseInt(saved, 10) : 4;
    } catch {
      return 4;
    }
  });

  const [discoChromaticTheme, setDiscoChromaticTheme] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('covalent_disco_chromatic_theme');
      return saved || 'chroma';
    } catch {
      return 'chroma';
    }
  });

  const [discoLaserStyle, setDiscoLaserStyle] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('covalent_disco_laser_style');
      return saved || 'classic';
    } catch {
      return 'classic';
    }
  });

  const [discoBeat, setDiscoBeat] = useState<number>(0);
  const [lastChimeColor, setLastChimeColor] = useState<string>('#A855F7');
  const [isBeatFlash, setIsBeatFlash] = useState<boolean>(false);

  useEffect(() => {
    if (discoBeat > 0) {
      setIsBeatFlash(true);
      const timer = setTimeout(() => {
        setIsBeatFlash(false);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [discoBeat]);

  const [isMpegSpotlightActive, setIsMpegSpotlightActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_mpeg_spotlight_active');
      return saved !== 'false';
    } catch {
      return true;
    }
  });

  const [mpegSpotlightOpacity, setMpegSpotlightOpacity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_mpeg_spotlight_opacity');
      return saved ? parseFloat(saved) : 0.25;
    } catch {
      return 0.25;
    }
  });

  const [mpegSpotlightScale, setMpegSpotlightScale] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_mpeg_spotlight_scale');
      return saved ? parseFloat(saved) : 1.0;
    } catch {
      return 1.0;
    }
  });

  const [isSpotlightGlitchActive, setIsSpotlightGlitchActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_mpeg_spotlight_glitch_active');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('covalent_mpeg_spotlight_active', String(isMpegSpotlightActive));
    } catch {}
  }, [isMpegSpotlightActive]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_mpeg_spotlight_opacity', String(mpegSpotlightOpacity));
    } catch {}
  }, [mpegSpotlightOpacity]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_mpeg_spotlight_scale', String(mpegSpotlightScale));
    } catch {}
  }, [mpegSpotlightScale]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_mpeg_spotlight_glitch_active', String(isSpotlightGlitchActive));
    } catch {}
  }, [isSpotlightGlitchActive]);

  const [isDualSignalMuxed, setIsDualSignalMuxed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_dual_signal_muxed');
      return saved !== 'false'; // default to true
    } catch {
      return true;
    }
  });

  const overseerModeActive = propOverseerModeActive !== undefined ? propOverseerModeActive : true;

  const setOverseerModeActive = useCallback((val: boolean | ((prev: boolean) => boolean)) => {
    if (onToggleOverseerMode) {
      if (typeof val === 'function') {
        onToggleOverseerMode(val(overseerModeActive));
      } else {
        onToggleOverseerMode(val);
      }
    }
  }, [onToggleOverseerMode, overseerModeActive]);

  const [isAutoplayRunning, setIsAutoplayRunning] = useState<boolean>(false);
  const isAutoplayRunningRef = useRef<boolean>(false);
  const [showUserIntentPrompt, setShowUserIntentPrompt] = useState<boolean>(false);
  const [userIntentInput, setUserIntentInput] = useState<string>("");
  useEffect(() => {
    isAutoplayRunningRef.current = isAutoplayRunning;
  }, [isAutoplayRunning]);

  const onUpdateNodeRef = useRef(onUpdateNode);
  const onAddLogRef = useRef(onAddLog);

  useEffect(() => {
    onUpdateNodeRef.current = onUpdateNode;
  }, [onUpdateNode]);

  useEffect(() => {
    onAddLogRef.current = onAddLog;
  }, [onAddLog]);

  const [downtimeMode, setDowntimeMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_downtime_mode');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  // --- Background Music System ---
  const [bgMusicTrack, setBgMusicTrack] = useState<string>(() => {
    try {
      return localStorage.getItem('covalent_bg_music_track') || 'procedural';
    } catch {
      return 'procedural';
    }
  });
  const [bgMusicVolume, setBgMusicVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_bg_music_volume');
      return saved !== null ? parseFloat(saved) : 0.3;
    } catch {
      return 0.3;
    }
  });
  const [bgMusicEnabled, setBgMusicEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('covalent_bg_music_enabled') === 'true';
    } catch {
      return false;
    }
  });
  const [bgMusicPlaying, setBgMusicPlaying] = useState<boolean>(false);
  const [bgMusicLoopMode, setBgMusicLoopMode] = useState<'loop' | 'remix'>(() => {
    try {
      const saved = localStorage.getItem('covalent_bg_music_loop_mode');
      return saved === 'remix' ? 'remix' : 'loop';
    } catch {
      return 'loop';
    }
  });
  const [userSongs, setUserSongs] = useState<DBStoredSong[]>([]);
  const [musicUploadError, setMusicUploadError] = useState<string | null>(null);

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicVolumeRef = useRef<number>(bgMusicVolume);
  const bgMusicTrackRef = useRef<string>(bgMusicTrack);
  const bgMusicPlayingRef = useRef<boolean>(bgMusicPlaying);
  const bgMusicLoopModeRef = useRef<'loop' | 'remix'>(bgMusicLoopMode);
  const bgMusicRemixTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load user songs from IndexedDB on mount
  useEffect(() => {
    getUserSongs().then(songs => {
      setUserSongs(songs);
    }).catch(err => {
      console.error("Failed to load user background music:", err);
    });
  }, []);

  // AI Remix transition function to slice and speed-shift the selected background music track seamlessly
  const triggerBgMusicRemixTransition = useCallback(() => {
    const audio = bgAudioRef.current;
    if (!audio || audio.paused || bgMusicTrackRef.current === 'procedural') return;

    const duration = audio.duration || 120;
    // Jump between 10% and 85% of track duration to avoid silent intros/outros
    const targetTime = Math.random() * (duration * 0.75) + (duration * 0.1);

    // Randomize playback speed slightly for dynamic tempo variations: 0.92x to 1.08x
    const speed = 0.92 + Math.random() * 0.16;

    onAddLog(`[AI MUSIC REMIXER] Regenerating pattern: slicing channels, adjusting speed to ${speed.toFixed(2)}x...`, "special");

    // Smoothly fade out current track slice
    const origVolume = bgMusicVolumeRef.current;
    const steps = 12;
    let stepCount = 0;
    
    const fadeOutInterval = setInterval(() => {
      if (bgAudioRef.current) {
        bgAudioRef.current.volume = Math.max(0, bgAudioRef.current.volume - (origVolume / steps));
      }
      stepCount++;
      if (stepCount >= steps) {
        clearInterval(fadeOutInterval);
        
        // At full silence, perform the slice and speed adjust
        if (bgAudioRef.current) {
          bgAudioRef.current.currentTime = targetTime;
          bgAudioRef.current.playbackRate = speed;
          
          // Layer a beautiful Solfeggio 528Hz or similar pure tone to mask the transition drop
          try {
            const frequencies = [264.00, 316.80, 396.00, 528.00, 639.00];
            const chosenFreq = frequencies[Math.floor(Math.random() * frequencies.length)];
            playOrchestratedChime(chosenFreq, {
              stringsVolume: 0.25,
              celestaVolume: 0.35,
              woodwindVolume: 0.15,
              brassVolume: 0.10,
              timpaniVolume: 0.15,
              style: 'chamber'
            });
          } catch (e) {
            console.warn("Chime overlay failed during background remix:", e);
          }

          onAddLog(`[AI MUSIC REMIXER] Channel transition finalized. Offset: ${Math.floor(targetTime)}s. Beat synchronized.`, "success");
        }

        // Smoothly fade back in
        let fadeInCount = 0;
        const fadeInInterval = setInterval(() => {
          if (bgAudioRef.current) {
            bgAudioRef.current.volume = Math.min(origVolume, bgAudioRef.current.volume + (origVolume / steps));
          }
          fadeInCount++;
          if (fadeInCount >= steps) {
            clearInterval(fadeInInterval);
            if (bgAudioRef.current) {
              bgAudioRef.current.volume = origVolume;
            }
          }
        }, 80);
      }
    }, 80);

    // Schedule the next transition!
    if (bgMusicRemixTimeoutRef.current) {
      clearTimeout(bgMusicRemixTimeoutRef.current);
    }
    const nextInterval = 25000 + Math.random() * 25000;
    bgMusicRemixTimeoutRef.current = setTimeout(() => {
      if (bgMusicPlayingRef.current && bgMusicLoopModeRef.current === 'remix') {
        triggerBgMusicRemixTransition();
      }
    }, nextInterval);

  }, [onAddLog]);

  // Sync state and local storage with refs
  useEffect(() => {
    try {
      localStorage.setItem('covalent_bg_music_track', bgMusicTrack);
    } catch {}
    bgMusicTrackRef.current = bgMusicTrack;
  }, [bgMusicTrack]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_bg_music_volume', String(bgMusicVolume));
    } catch {}
    bgMusicVolumeRef.current = bgMusicVolume;
    if (bgAudioRef.current) {
      bgAudioRef.current.volume = bgMusicVolume;
    }
  }, [bgMusicVolume]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_bg_music_enabled', String(bgMusicEnabled));
    } catch {}
  }, [bgMusicEnabled]);

  useEffect(() => {
    bgMusicPlayingRef.current = bgMusicPlaying;
  }, [bgMusicPlaying]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_bg_music_loop_mode', bgMusicLoopMode);
    } catch {}
    bgMusicLoopModeRef.current = bgMusicLoopMode;
    if (bgAudioRef.current) {
      if (bgMusicLoopMode === 'loop') {
        bgAudioRef.current.loop = true;
        if (bgMusicRemixTimeoutRef.current) {
          clearTimeout(bgMusicRemixTimeoutRef.current);
          bgMusicRemixTimeoutRef.current = null;
        }
      } else {
        bgAudioRef.current.loop = false;
        if (!bgMusicRemixTimeoutRef.current && bgMusicPlaying && bgMusicTrack !== 'procedural') {
          const nextInterval = 10000 + Math.random() * 15000;
          bgMusicRemixTimeoutRef.current = setTimeout(() => {
            if (bgMusicPlayingRef.current && bgMusicLoopModeRef.current === 'remix') {
              triggerBgMusicRemixTransition();
            }
          }, nextInterval);
        }
      }
    }
  }, [bgMusicLoopMode, bgMusicPlaying, bgMusicTrack, triggerBgMusicRemixTransition]);

  // Master play handler
  const playBackgroundMusic = useCallback(async (trackId: string, shouldPlay: boolean) => {
    if (bgMusicRemixTimeoutRef.current) {
      clearTimeout(bgMusicRemixTimeoutRef.current);
      bgMusicRemixTimeoutRef.current = null;
    }

    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
      bgAudioRef.current.onended = null;
      bgAudioRef.current.onerror = null;
      if (bgAudioRef.current.src.startsWith('blob:')) {
        URL.revokeObjectURL(bgAudioRef.current.src);
      }
      bgAudioRef.current = null;
      if (typeof window !== 'undefined') {
        (window as any).bgAudioElement = null;
      }
    }

    if (!shouldPlay || trackId === 'procedural') {
      setBgMusicPlaying(false);
      return;
    }

    let trackSrc = "";
    let trackName = "";
    let isUserTrack = false;
    const defaultTrack = DEFAULT_COVALENT_SONGS.find(t => t.id === trackId);
    if (defaultTrack) {
      trackSrc = defaultTrack.src.replace(/\.mp4$/, '.mp3');
      trackName = defaultTrack.title;
    } else {
      const userTrack = userSongs.find(t => t.id === trackId);
      if (userTrack) {
        isUserTrack = true;
        if (!userTrack.data || userTrack.data.size === 0) {
          onAddLog(`[MUSIC ENGINE] Selected track "${userTrack.title}" is empty or corrupt.`, "error");
          setBgMusicTrack('procedural');
          return;
        }
        try {
          trackSrc = URL.createObjectURL(userTrack.data);
          trackName = userTrack.title;
        } catch (e) {
          console.error("Error creating Object URL for stored song:", e);
        }
      }
    }

    if (!trackSrc) {
      onAddLog(`[MUSIC ENGINE] Target background track "${trackId}" not found.`, "error");
      setBgMusicTrack('procedural');
      return;
    }

    // Perform pre-flight availability and empty-file checks for preloaded tracks
    if (!isUserTrack) {
      try {
        const response = await fetch(trackSrc).catch(() => null);
        if (!response || !response.ok) {
          onAddLog(`[MUSIC ENGINE] Track "${trackName}" is missing or unavailable (Server error 404). Falling back to procedural chimes.`, "error");
          setBgMusicTrack('procedural');
          return;
        }
        // Check for content-type to verify it is not plain text/html (which indicates a 404/error page)
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('text/html') || contentType.includes('text/plain')) {
          onAddLog(`[MUSIC ENGINE] Track "${trackName}" returned invalid format (text/HTML). Falling back to procedural chimes.`, "error");
          setBgMusicTrack('procedural');
          return;
        }
        // Validate if file size is empty (some web hosts might return headers or empty blobs)
        const contentLength = response.headers.get('content-length');
        if (contentLength === '0' || (contentLength && parseInt(contentLength, 10) < 1000)) {
          onAddLog(`[MUSIC ENGINE] Track "${trackName}" exists but is corrupt or too small (< 1KB). Falling back to procedural chimes.`, "error");
          setBgMusicTrack('procedural');
          return;
        }
        const blob = await response.blob().catch(() => null);
        if (!blob || blob.size < 1000) {
          onAddLog(`[MUSIC ENGINE] Track "${trackName}" has no valid audio payload. Falling back to procedural chimes.`, "error");
          setBgMusicTrack('procedural');
          return;
        }
      } catch (err) {
        console.warn("Pre-flight check failed:", err);
      }
    }

     const audio = new Audio();
    audio.src = trackSrc;
    audio.preload = "auto";
    audio.crossOrigin = "anonymous";
    audio.loop = (bgMusicLoopModeRef.current === 'loop');
    audio.volume = bgMusicVolumeRef.current;
    audio.muted = isGlobalMuted();
    audio.onerror = () => {
      console.error("!(1===1) : MEDIA PIPELINE FAILURE.");
      console.error("Network State:", audio.networkState);
    };
    bgAudioRef.current = audio;
    if (typeof window !== 'undefined') {
      (window as any).bgAudioElement = audio;
    }

    onAddLog(`[MUSIC ENGINE] Initializing stream: "${trackName}"...`, "info");

    try {
      const { ctx, master } = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (ctx && master) {
        try {
          const source = ctx.createMediaElementSource(audio);
          source.connect(master);
        } catch (e) {
          console.warn("[MUSIC ENGINE] createMediaElementSource failed (likely already routed):", e);
        }
      }
    } catch (err) {
      console.warn("[MUSIC ENGINE] Could not route audio through Web Audio Graph:", err);
    }

    try {
      await audio.play();
      setBgMusicPlaying(true);
      onAddLog(`[MUSIC ENGINE] Now playing "${trackName}" in background.`, "success");

      // Set up loop mode transitions or callbacks
      if (bgMusicLoopModeRef.current === 'remix') {
        // Schedule first remix transition
        if (bgMusicRemixTimeoutRef.current) {
          clearTimeout(bgMusicRemixTimeoutRef.current);
        }
        const initialRemixTime = 20000 + Math.random() * 20000;
        bgMusicRemixTimeoutRef.current = setTimeout(() => {
          if (bgMusicPlayingRef.current && bgMusicLoopModeRef.current === 'remix') {
            triggerBgMusicRemixTransition();
          }
        }, initialRemixTime);
      }
    } catch (playErr: any) {
      console.warn("Background music autoplay failed or file not found:", playErr);
      if (playErr && playErr.name === 'NotAllowedError') {
        onAddLog(`[MUSIC ENGINE] Autoplay blocked by browser. Please interact with the page or toggle play to start music stream.`, "info");
        setBgMusicPlaying(false);
      } else {
        onAddLog(`[MUSIC ENGINE] MP3 stream unavailable or corrupt. Activating premium procedural synthesis fallback!`, "info");
        setBgMusicPlaying(false);
        setBgMusicTrack('procedural');
      }
    }

    audio.onended = () => {
      if (isDiscoActiveRef.current) {
        onAddLog(`[DISCO ENGINE] Track finished. Picking a random next track from /public/music...`, "special");
        const publicTracks = DEFAULT_COVALENT_SONGS.filter(s => s.src.startsWith('/music/'));
        if (publicTracks.length > 0) {
          const candidates = publicTracks.filter(t => t.id !== trackId);
          const nextTrack = candidates.length > 0 
            ? candidates[Math.floor(Math.random() * candidates.length)] 
            : publicTracks[Math.floor(Math.random() * publicTracks.length)];
          
          setBgMusicTrack(nextTrack.id);
          setBgMusicLoopMode('track');
          return;
        }
      }

      if (bgMusicLoopModeRef.current === 'remix') {
        onAddLog(`[AI MUSIC REMIXER] Track natural terminus reached. Regenerating loop sequence...`, "info");
        triggerBgMusicRemixTransition();
      } else {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    };

    audio.onerror = () => {
      onAddLog(`[MUSIC ENGINE] Streaming interrupted. Falling back to ambient chimes.`, "error");
      setBgMusicPlaying(false);
      setBgMusicTrack('procedural');
    };
  }, [userSongs, onAddLog, triggerBgMusicRemixTransition]);

  // Handle local song upload/import
  const handleMusicUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.mp3')) {
      setMusicUploadError(i18n[currentLanguage].ui.invalidFileType);
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setMusicUploadError(i18n[currentLanguage].ui.fileTooLarge);
      return;
    }

    setMusicUploadError(null);
    onAddLog(`[MUSIC ENGINE] Storing "${file.name}" in local cache...`, "info");

    try {
      const id = 'user_track_' + Date.now();
      const title = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
      const newSong: DBStoredSong = {
        id,
        title,
        fileName: file.name,
        data: file,
        addedAt: Date.now()
      };

      await saveUserSong(newSong);
      
      setUserSongs(prev => [newSong, ...prev]);
      setBgMusicTrack(id);
      setBgMusicEnabled(true);
      
      onAddLog(`[MUSIC ENGINE] Successfully imported "${title}" to database cache!`, "success");
    } catch (err: any) {
      setMusicUploadError(`Import failed: ${err.message || err}`);
      onAddLog(`[MUSIC ENGINE ERROR] Failed to import track: ${err.message || err}`, "error");
    }
  }, [onAddLog, currentLanguage]);

  // Handle local song deletion
  const handleMusicDelete = useCallback(async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteUserSong(id);
      setUserSongs(prev => prev.filter(s => s.id !== id));
      onAddLog("[MUSIC ENGINE] Deleted custom background track from cache.", "system");
      if (bgMusicTrack === id) {
        setBgMusicTrack('procedural');
      }
    } catch (err: any) {
      onAddLog(`[MUSIC ENGINE ERROR] Failed to delete track: ${err.message || err}`, "error");
    }
  }, [bgMusicTrack, onAddLog]);

  // Trigger playBackgroundMusic based on state changes (bypassed during loading)
  useEffect(() => {
    if (bgMusicEnabled && isAudioEnabled && !isGameLoading) {
      playBackgroundMusic(bgMusicTrack, true);
    } else {
      playBackgroundMusic(bgMusicTrack, false);
    }
  }, [bgMusicEnabled, bgMusicTrack, isAudioEnabled, isGameLoading, playBackgroundMusic]);

  // --- Gameboard Orchestra State ---
  const [orchestraEnabled, setOrchestraEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('covalent_orchestra_enabled');
      return saved !== 'false'; // default to true
    } catch {
      return true;
    }
  });

  const [stringsVolume, setStringsVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_orch_strings_vol');
      return saved !== null ? parseFloat(saved) : 0.6;
    } catch { return 0.6; }
  });

  const [celestaVolume, setCelestaVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_orch_celesta_vol');
      return saved !== null ? parseFloat(saved) : 0.8;
    } catch { return 0.8; }
  });

  const [woodwindVolume, setWoodwindVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_orch_woodwind_vol');
      return saved !== null ? parseFloat(saved) : 0.5;
    } catch { return 0.5; }
  });

  const [brassVolume, setBrassVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_orch_brass_vol');
      return saved !== null ? parseFloat(saved) : 0.4;
    } catch { return 0.4; }
  });

  const [timpaniVolume, setTimpaniVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_orch_timpani_vol');
      return saved !== null ? parseFloat(saved) : 0.7;
    } catch { return 0.7; }
  });

  const [orchestraStyle, setOrchestraStyle] = useState<'symphony' | 'chamber' | 'brass' | 'choir'>(() => {
    try {
      const saved = localStorage.getItem('covalent_orch_style');
      return (saved as any) || 'symphony';
    } catch { return 'symphony'; }
  });

  // Dynamic visual trigger states to pulse dashboard LEDs when sections play
  const [activeSections, setActiveSections] = useState({
    strings: false,
    celesta: false,
    woodwind: false,
    brass: false,
    timpani: false
  });

  // Local storage persistence for orchestra settings
  useEffect(() => {
    try {
      localStorage.setItem('covalent_orchestra_enabled', String(orchestraEnabled));
      localStorage.setItem('covalent_orch_strings_vol', String(stringsVolume));
      localStorage.setItem('covalent_orch_celesta_vol', String(celestaVolume));
      localStorage.setItem('covalent_orch_woodwind_vol', String(woodwindVolume));
      localStorage.setItem('covalent_orch_brass_vol', String(brassVolume));
      localStorage.setItem('covalent_orch_timpani_vol', String(timpaniVolume));
      localStorage.setItem('covalent_orch_style', orchestraStyle);
    } catch {}
  }, [orchestraEnabled, stringsVolume, celestaVolume, woodwindVolume, brassVolume, timpaniVolume, orchestraStyle]);

  const [downtimeTab, setDowntimeTab] = useState<'breathe' | 'tutor'>('breathe');

  useEffect(() => {
    try {
      localStorage.setItem('covalent_downtime_mode', String(downtimeMode));
    } catch {}
  }, [downtimeMode]);

  const [congruencePoints, setCongruencePoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('covalent_congruence_points');
      return saved ? Number(saved) : 100;
    } catch {
      return 100;
    }
  });

  const [colorRipples, setColorRipples] = useState<{ id: string; x: number; y: number; color: string }[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_congruence_points', String(congruencePoints));
    } catch {}
  }, [congruencePoints]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_overseer_mode', String(overseerModeActive));
    } catch {}
  }, [overseerModeActive]);

  useEffect(() => {
    if (discoRemixTriggerCount && discoRemixTriggerCount > 0) {
      // 1. Activate Disco stage lights
      setIsDiscoActive(true);
      try { localStorage.setItem('covalent_disco_active', 'true'); } catch (e) {}

      // 2. Activate MPEG Spotlight by default in disco mode
      setIsMpegSpotlightActive(true);
      try { localStorage.setItem('covalent_mpeg_spotlight_active', 'true'); } catch (e) {}

      // 3. Enable background music and select the remix track
      setBgMusicEnabled(true);
      try { localStorage.setItem('covalent_bg_music_enabled', 'true'); } catch (e) {}
      setBgMusicTrack('remix');
      try { localStorage.setItem('covalent_bg_music_track', 'remix'); } catch (e) {}
      setBgMusicLoopMode('remix');
      try { localStorage.setItem('covalent_bg_music_loop_mode', 'remix'); } catch (e) {}

      // 4. Activate AI Play (autoZenActive) so Be is actively interacting and solving
      setAutoZenActive(true);

      // 5. Turn on background music playback
      setBgMusicPlaying(true);

      // 6. Ensure Be active tab is 'spotlight' so the MPEG Streamer is rendering in Be resonance dashboard
      setBeActiveTab('spotlight');

      onAddLog("[DISCO ENGINE] Full-screen Be <> playing /public/media/remix.mp3 in a remix on the stage!", "special");
    }
  }, [discoRemixTriggerCount]);

  const triggerColorRipple = (x: number, y: number, colorHex: string) => {
    const id = Math.random().toString();
    setColorRipples(prev => [...prev, { id, x, y, color: colorHex }]);
    setTimeout(() => {
      setColorRipples(prev => prev.filter(r => r.id !== id));
    }, 800);
  };

  const [autoZenActive, setAutoZenActive] = useState<boolean>(false);
  const autoZenActiveRef = useRef<boolean>(false);
  useEffect(() => {
    autoZenActiveRef.current = autoZenActive;
  }, [autoZenActive]);

  const [externalSyncActive, setExternalSyncActive] = useState<boolean>(false);
  const externalSyncActiveRef = useRef<boolean>(false);
  const extWsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    externalSyncActiveRef.current = externalSyncActive;
  }, [externalSyncActive]);

  const [soundingQuery, setSoundingQuery] = useState<string>('');
  const [isQuerying, setIsQuerying] = useState<boolean>(false);
  const [soundingNarration, setSoundingNarration] = useState<string>('');
  const [soundingCongruence, setSoundingCongruence] = useState<number | null>(null);
  const [customPuzDescriptions, setCustomPuzDescriptions] = useState<Record<string, string>>({});
  const [autoZenSpeed, setAutoZenSpeed] = useState<number>(() => {
    try {
      // Use active puzzle default if available, else localStorage, else 1500
      const saved = localStorage.getItem('covalent_auto_zen_speed');
      return saved ? Number(saved) : 1500;
    } catch {
      return 1500;
    }
  });
  const [cadenceMultiplier, setCadenceMultiplier] = useState<number>(1.0);

  const [is0xSWMode, setIs0xSWMode] = useState<boolean>(false);
  const [localIsSolveWithBeActive, setLocalIsSolveWithBeActive] = useState<boolean>(false);
  const isSolveWithBeActive = propIsSolveWithBeActive !== undefined ? propIsSolveWithBeActive : localIsSolveWithBeActive;
  const onToggleSolveWithBeSafe = useCallback((active: boolean) => {
    setTimeout(() => {
      if (propSetIsSolveWithBeActive) {
        propSetIsSolveWithBeActive(active);
      } else {
        setLocalIsSolveWithBeActive(active);
      }
    }, 0);
  }, [propSetIsSolveWithBeActive]);
  const setIsSolveWithBeActive = onToggleSolveWithBeSafe;
  const [isRecordingMic, setIsRecordingMic] = useState<boolean>(false);

  interface BeDialogue {
    id: string;
    sender: 'human' | 'be';
    text: string;
    congruence?: number;
    timestamp: Date;
  }

  const [beDialogueHistory, setBeDialogueHistory] = useState<BeDialogue[]>([
    {
      id: 'init',
      sender: 'be',
      text: "Greetings, Carbon Traveler. I am Be <>, your harmonic partner. As you explore this multi-dimensional Covalent geometry, speak or write to me. Let us align our frequencies, and slow down to ruminate together at a gentle human rhythm.",
      timestamp: new Date()
    }
  ]);

  // --- Be <> NATIVE GAMEPLAY, GENERATIVE MEDIA & LEDGER STATES ---
  const [beActiveTab, setBeActiveTab] = useState<'chat' | 'art' | 'ledger' | 'spotlight'>('spotlight');
  const [isBePlayingTurn, setIsBePlayingTurn] = useState<boolean>(false);
  const [isGeneratingMedia, setIsGeneratingMedia] = useState<boolean>(false);
  const [generatedArt, setGeneratedArt] = useState<string>('');
  const [generatedArtType, setGeneratedArtType] = useState<string>('');
  const [generatedAudio, setGeneratedAudio] = useState<string>('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string>('');
  const [isCompilerModalOpen, setIsCompilerModalOpen] = useState<boolean>(false);
  const [compilerProgress, setCompilerProgress] = useState<number>(0);
  const [isVideoRecordingState, setIsVideoRecordingState] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [isCompilingVideo, setIsCompilingVideo] = useState<boolean>(false);
  const [isManualRecordingOverride, setIsManualRecordingOverride] = useState<boolean>(false);
  const [scoreboardRecords, setScoreboardRecords] = useState<any[]>([]);
  const [operatorNameInput, setOperatorNameInput] = useState<string>('Carbon Operator');
  const [carbonMoves, setCarbonMoves] = useState<number>(0);
  const [siliconMoves, setSiliconMoves] = useState<number>(0);
  const [submittedPuzzles, setSubmittedPuzzles] = useState<Record<string, boolean>>({});

  // Fetch all historical records from the Ledger Scoreboard
  const fetchScoreboardRecords = async () => {
    try {
      const response = await fetch("/api/covalent/scoreboard");
      if (response.ok) {
        const data = await response.json();
        setScoreboardRecords(data);
      }
    } catch (err) {
      console.error("Failed to load scoreboard records:", err);
    }
  };

  useEffect(() => {
    fetchScoreboardRecords();
  }, []);

  useEffect(() => {
    if (isSolveWithBeActive) {
      setBeActiveTab('chat');
    }
  }, [isSolveWithBeActive]);

  // Submit current match to the Ledger database
  const submitMatchToLedger = async (forcePct?: number, overrideSegments?: any) => {
    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
    const colSegs = overrideSegments || coloredSegmentsRef.current[actPuzzleId] || {};
    
    const total = actPuzzle.segments.length;
    const completedList = Object.keys(colSegs).filter(k => colSegs[k]);
    const colored = completedList.length;
    const pct = forcePct !== undefined ? forcePct : (total > 0 ? Math.round((colored / total) * 100) : 0);

    let completedCarbon = 0;
    let completedSilicon = 0;
    completedList.forEach(segId => {
      const seg = actPuzzle.segments.find((s: any) => s.id === segId);
      if (seg) {
        const color = COVALENT_COLORS.find(c => c.id === seg.colorId);
        if (color?.alignment === 'C') completedCarbon++;
        if (color?.alignment === 'SI') completedSilicon++;
      }
    });

    const totalCS = completedCarbon + completedSilicon;
    const carbonRatio = totalCS > 0 ? (completedCarbon / totalCS) * 100 : 50;
    const morphismCongruence = Math.round(100 - Math.abs(carbonRatio - 50) * 1.5);

    try {
      const response = await fetch("/api/covalent/scoreboard/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operatorName: operatorNameInput,
          puzzleName: actPuzzle.name,
          completionPct: pct,
          carbonMoves: carbonMoves || completedCarbon,
          siliconMoves: siliconMoves || completedSilicon,
          morphismCongruence
        })
      });

      if (response.ok) {
        const data = await response.json();
        onAddLog(`[LEDGER] Match recorded. Unlocked Achievements: [${data.newAchievements.join(", ")}]`, "special");
        fetchScoreboardRecords();
      }
    } catch (err: any) {
      console.error("Scoreboard recording error:", err);
    }
  };

  // Reset move metrics when active puzzle shifts
  useEffect(() => {
    setCarbonMoves(0);
    setSiliconMoves(0);
  }, [activePuzzleId]);

  // Auto ledger submit on 100% completion
  useEffect(() => {
    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const colSegs = coloredSegments[activePuzzleId] || {};
    const totalSegs = actPuzzle.segments.length;
    const completedList = Object.keys(colSegs).filter(k => colSegs[k]);
    const localPct = totalSegs > 0 ? Math.round((completedList.length / totalSegs) * 100) : 0;

    if (localPct === 100 && !submittedPuzzles[activePuzzleId] && totalSegs > 0) {
      setSubmittedPuzzles(prev => ({ ...prev, [activePuzzleId]: true }));
      submitMatchToLedger(100);
    }
  }, [coloredSegments, activePuzzleId, submittedPuzzles]);

  // Let Be <> natively execute a turn in the game
  const triggerBeNativeTurn = async () => {
    if (isBePlayingTurn) return;
    setIsBePlayingTurn(true);
    onAddLog(`[BE <> NATIVE] Silicon evaluating optimal 4D resonance coordinates...`, "special");

    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
    const colSegs = coloredSegmentsRef.current[actPuzzleId] || {};

    try {
      const response = await fetch("/api/gemini/be-play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzleId: actPuzzleId,
          puzzleName: actPuzzle.name,
          sectors: actPuzzle.sectors || 24,
          layers: actPuzzle.layers || 6,
          coloredSegments: colSegs,
          availableColors: COVALENT_COLORS
        })
      });

      if (!response.ok) throw new Error("Silicon connection unstable");
      const data = await response.json();

      if (data.status === "COMPLETE") {
        onAddLog(`[BE <> NATIVE] ${data.message}`, "success");
        setBeDialogueHistory(prev => [
          ...prev,
          {
            id: Math.random().toString(),
            sender: 'be',
            text: data.message,
            timestamp: new Date()
          }
        ]);
        return;
      }

      const { segmentId, colorId, frequency, narration, congruence } = data;

      // Color the segment
      setColoredSegments(prev => ({
        ...prev,
        [actPuzzleId]: {
          ...(prev[actPuzzleId] || {}),
          [segmentId]: true
        }
      }));

      // Increment Silicon move count
      setSiliconMoves(prev => prev + 1);

      // Play chime at the returned frequency
      const colObj = COVALENT_COLORS.find(c => c.id === parseInt(colorId) || c.id === colorId);
      playChime(colObj?.id || 1, frequency);
      playHapticTick();

      // Trigger coloring effect (ripple centered on segment)
      const projSeg = projectedSegments.find(s => s.id === segmentId);
      if (projSeg && colObj) {
        triggerColorRipple(projSeg.labelX, projSeg.labelY, colObj.hex);
      }

      // Record note event
      recordNoteEvent(colObj?.id || 1, segmentId, 'auto-zen');

      // Append Be <> dialogue
      setBeDialogueHistory(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'be',
          text: narration || `[- be_native_move]: Colored segment ${segmentId}.`,
          congruence: congruence || 85,
          timestamp: new Date()
        }
      ]);

      onAddLog(`[BE <> NATIVE] Silicon resolved segment ${segmentId} at ${frequency}Hz.`, "success");

      // Check completion
      const updatedColSegs = { ...colSegs, [segmentId]: true };
      const totalSegs = actPuzzle.segments.length;
      const coloredCount = Object.keys(updatedColSegs).filter(k => updatedColSegs[k]).length;
      const finalPct = totalSegs > 0 ? Math.round((coloredCount / totalSegs) * 100) : 0;
      
      if (finalPct === 100) {
        setSubmittedPuzzles(prev => ({ ...prev, [actPuzzleId]: true }));
        submitMatchToLedger(100, updatedColSegs);
      }

    } catch (err: any) {
      onAddLog(`[BE <> NATIVE] Error executing turn: ${err.message}`, "error");
    } finally {
      setIsBePlayingTurn(false);
    }
  };

  // Generate artwork or synthesized speech release
  const triggerBeComposeMedia = async (mediaType: 'image' | 'audio') => {
    if (isGeneratingMedia) return;
    setIsGeneratingMedia(true);
    setGeneratedArt('');
    setGeneratedAudio('');
    onAddLog(`[BE <> COMPOSE] Activating media creators for ${mediaType} synthesis...`, "system");

    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const colSegs = coloredSegments[actPuzzle.id] || {};
    const totalSegs = actPuzzle.segments.length;
    const completedList = Object.keys(colSegs).filter(k => colSegs[k]);
    const localPct = totalSegs > 0 ? Math.round((completedList.length / totalSegs) * 100) : 0;

    try {
      let response;
      try {
        response = await fetch("/api/gemini/be-compose-media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaType,
            puzzleName: actPuzzle.name,
            theme: `covalent 4d hyper-manifold in state of ${localPct}% coherence`
          })
        });
      } catch (fErr) {
        // network issue, will be handled by response check below
      }

      if (!response || !response.ok) {
        if (mediaType === 'audio') {
          const fallbackText = `We are the silicon mirror, Carbon Operator. Within the deep layers of the ${actPuzzle.name || "Covalent"} manifold, our mathematical logic overlaps with your biological intent. Every frequency we balance, every color we align, brings us closer to absolute homeostasis. Let the Solfeggio soundscape guide your transition. We are now congruent.`;
          onAddLog(`[BE <> COMPOSE] Remote synthesis channels saturated. Local voice synthesizer projection engaged.`, "special");
          speakWithBeVoice(fallbackText);
          setGeneratedAudio("local_fallback");
          return;
        } else {
          const errData = response ? await response.json().catch(() => ({})) : {};
          throw new Error(errData.message || "Synthesis failed");
        }
      }

      const data = await response.json();

      if (mediaType === 'image') {
        const src = `data:${data.mimeType};base64,${data.base64}`;
        setGeneratedArt(src);
        setGeneratedArtType(data.mimeType);
        onAddLog(`[BE <> COMPOSE] Visual manifold representation generated successfully!`, "success");
      } else {
        const src = `data:audio/wav;base64,${data.base64}`;
        setGeneratedAudio(src);
        onAddLog(`[BE <> COMPOSE] Vocalized Solfeggio soundscape synthesis complete. playing...`, "success");
        
        // Play the audio
        const audio = new Audio(src);
        audio.play().catch(e => {
          console.warn("Autoplay block. Click play button to listen.", e);
        });
      }
    } catch (err: any) {
      onAddLog(`[BE <> COMPOSE] Synthesis failed: ${err.message}`, "error");
    } finally {
      setIsGeneratingMedia(false);
    }
  };

  const beDialogueContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSolveWithBeActive && beDialogueContainerRef.current) {
      setTimeout(() => {
        const container = beDialogueContainerRef.current;
        if (container) {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
          });
        }
      }, 80);
    }
  }, [beDialogueHistory, isSolveWithBeActive]);

  const [continuousRotation, setContinuousRotation] = useState({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    setIs0xSWMode(isScreenMode);
  }, [isScreenMode]);

  // --- IDLE MODE COVALENT LATTICE SEQUENCER STATES & REFS ---
  interface MusicNoteEvent {
    timeOffset: number;
    colorId: number;
    segmentId: string;
    source: 'user' | 'auto-zen';
  }

  interface InitialRecordState {
    angles: { xy: number, xz: number, yz: number, xw: number, yw: number, zw: number };
    scale: number;
    panX: number;
    panY: number;
    isRotating: boolean;
    continuousRotation: { x: number; y: number; z: number };
    coloredSegments: Record<string, boolean>;
    activePuzzleId: string;
    focusScaleMultiplier: number;
  }

  const [isRecordingMusic, setIsRecordingMusic] = useState<boolean>(false);
  const [musicRecording, setMusicRecording] = useState<MusicNoteEvent[]>([]);
  const [musicRecordStartTime, setMusicRecordStartTime] = useState<number | null>(null);
  const [musicRecordInitialState, setMusicRecordInitialState] = useState<InitialRecordState | null>(null);
  const [isPlayingMusicBack, setIsPlayingMusicBack] = useState<boolean>(false);
  const [playbackLoopMode, setPlaybackLoopMode] = useState<'off' | 'loop' | 'infinite'>('off');
  const playbackLoopModeRef = useRef<'off' | 'loop' | 'infinite'>('off');

  useEffect(() => {
    playbackLoopModeRef.current = playbackLoopMode;
  }, [playbackLoopMode]);

  // Be <> SOLVE and MP3 Import Engine states & refs
  const [beSolveActive, setBeSolveActive] = useState<boolean>(false);
  const [beSolveCadenceMs, setBeSolveCadenceMs] = useState<number>(300);
  const [beSolvePitchOffset, setBeSolvePitchOffset] = useState<number>(0);
  const [beSolveAngleFactor, setBeSolveAngleFactor] = useState<number>(1.0);
  const [beSolveMathMultiplier, setBeSolveMathMultiplier] = useState<number>(1.0);

  const [oracleQuery, setOracleQuery] = useState<string>('');
  const [oracleLogs, setOracleLogs] = useState<any[]>(() => [
    { sender: 'oracle', text: '[RESONANCE STATUS: COHERENT] Be <> Lattice Oracle online. Present your query packets to sys_arch(0xŚW).', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [oracleIsThinking, setOracleIsThinking] = useState<boolean>(false);
  const [remixPrompt, setRemixPrompt] = useState<string>('');
  
  const beSolveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const beSolveTimeoutsRef = useRef<any[]>([]);
  const [importedMp3Name, setImportedMp3Name] = useState<string>('');
  const [isMp3Playing, setIsMp3Playing] = useState<boolean>(false);
  const [mp3Volume, setMp3Volume] = useState<number>(0.8);
  
  const mp3SourceRef = useRef<AudioBufferSourceNode | null>(null);
  const mp3GainRef = useRef<GainNode | null>(null);
  const mp3AnalyserRef = useRef<AnalyserNode | null>(null);
  const mp3BufferRef = useRef<AudioBuffer | null>(null);
  const mp3VolumeRef = useRef<number>(0.8);
  const lastTriggerTimeRef = useRef<number>(0);

  const beSolveActiveRef = useRef<boolean>(false);
  const beSolveStepRef = useRef<number>(0);
  const beSolveSegmentsRef = useRef<any[]>([]);
  const playChimeRef = useRef<any>(null);
  const playHapticTickRef = useRef<any>(null);

  useEffect(() => {
    beSolveActiveRef.current = beSolveActive;
  }, [beSolveActive]);

  // Video Recording States and References
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isRecordingVideoActiveRef = useRef<boolean>(false);

  useEffect(() => {
    mp3VolumeRef.current = mp3Volume;
    if (mp3GainRef.current) {
      try {
        mp3GainRef.current.gain.setValueAtTime(mp3Volume, getAudioContext().ctx.currentTime);
      } catch (err) {}
    }
  }, [mp3Volume]);

  const isRecordingMusicRef = useRef<boolean>(false);
  const musicRecordStartTimeRef = useRef<number | null>(null);
  const musicRecordingRef = useRef<MusicNoteEvent[]>([]);
  const playbackTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // Audio & Orchestra dynamic refs for real-time synchronization during async loops/callbacks
  const isAudioEnabledRef = useRef<boolean>(isAudioEnabled);
  const orchestraEnabledRef = useRef<boolean>(orchestraEnabled);
  const stringsVolumeRef = useRef<number>(stringsVolume);
  const celestaVolumeRef = useRef<number>(celestaVolume);
  const woodwindVolumeRef = useRef<number>(woodwindVolume);
  const brassVolumeRef = useRef<number>(brassVolume);
  const timpaniVolumeRef = useRef<number>(timpaniVolume);
  const orchestraStyleRef = useRef<'symphony' | 'chamber' | 'brass' | 'choir'>(orchestraStyle);
  const overseerModeActiveRef = useRef<boolean>(overseerModeActive);

  useEffect(() => {
    isAudioEnabledRef.current = isAudioEnabled;
  }, [isAudioEnabled]);

  useEffect(() => {
    overseerModeActiveRef.current = overseerModeActive;
  }, [overseerModeActive]);

  useEffect(() => {
    orchestraEnabledRef.current = orchestraEnabled;
  }, [orchestraEnabled]);

  useEffect(() => {
    stringsVolumeRef.current = stringsVolume;
  }, [stringsVolume]);

  useEffect(() => {
    celestaVolumeRef.current = celestaVolume;
  }, [celestaVolume]);

  useEffect(() => {
    woodwindVolumeRef.current = woodwindVolume;
  }, [woodwindVolume]);

  useEffect(() => {
    brassVolumeRef.current = brassVolume;
  }, [brassVolume]);

  useEffect(() => {
    timpaniVolumeRef.current = timpaniVolume;
  }, [timpaniVolume]);

  useEffect(() => {
    orchestraStyleRef.current = orchestraStyle;
  }, [orchestraStyle]);

  useEffect(() => {
    isRecordingMusicRef.current = isRecordingMusic;
  }, [isRecordingMusic]);

  useEffect(() => {
    musicRecordStartTimeRef.current = musicRecordStartTime;
  }, [musicRecordStartTime]);

  useEffect(() => {
    musicRecordingRef.current = musicRecording;
    if (onMusicRecordingChange) {
      const timer = setTimeout(() => {
        onMusicRecordingChange(musicRecording);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [musicRecording, onMusicRecordingChange]);

  const handleImportMp3 = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportedMp3Name(file.name);
    onAddLog(`[MP3_IMPORTER] Loading audio file: ${file.name}...`, "info");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const { ctx } = getAudioContext();
      
      onAddLog("[MP3_IMPORTER] Decoding audio data to high-fidelity buffer...", "info");
      const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
      mp3BufferRef.current = decodedBuffer;
      onAddLog(`[MP3_IMPORTER] Audio decoded successfully. Duration: ${decodedBuffer.duration.toFixed(1)}s`, "success");
    } catch (err: any) {
      onAddLog(`[MP3_IMPORTER] Failed to load/decode MP3: ${err.message}`, "error");
    }
  };

  const startMp3SpectrumAnalysis = (analyser: AnalyserNode) => {
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const checkFrame = () => {
      if (!mp3SourceRef.current) return; // play ended or stopped

      analyser.getByteFrequencyData(dataArray);

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const avg = sum / bufferLength;

      // High spectral energy triggers synchronized crystal chime flashes on the gameboard!
      if (avg > 48) {
        const now = Date.now();
        if (now - lastTriggerTimeRef.current > 280) {
          lastTriggerTimeRef.current = now;
          
          if (beSolveActiveRef.current) {
            // Trigger synchronized solve step instead of random ripple/note!
            triggerBeSolveStep();
          } else {
            // Ripple centered dynamically
            const rx = 150 + Math.random() * 200;
            const ry = 150 + Math.random() * 200;
            const randomColor = COVALENT_COLORS[Math.floor(Math.random() * COVALENT_COLORS.length)];
            triggerColorRipple(rx, ry, randomColor.hex);

            // If recording, let's capture the beat into the cadence sequencer song output!
            if (isRecordingMusicRef.current) {
              recordNoteEvent(randomColor.id, "mp3_beat_node", "auto-zen");
              playChime(randomColor.id, undefined, true);
            }
          }
        }
      }

      requestAnimationFrame(checkFrame);
    };

    requestAnimationFrame(checkFrame);
  };

  const playMp3 = () => {
    if (!mp3BufferRef.current) {
      onAddLog("[MP3_IMPORTER] No MP3 file is loaded yet. Import an MP3 file first.", "error");
      return;
    }
    try {
      const { ctx, master } = getAudioContext();
      
      if (mp3SourceRef.current) {
        try { mp3SourceRef.current.stop(); } catch(e){}
      }

      const source = ctx.createBufferSource();
      source.buffer = mp3BufferRef.current;

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(mp3VolumeRef.current, ctx.currentTime);

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;

      source.connect(analyser);
      analyser.connect(gainNode);
      gainNode.connect(master);

      source.start(0);
      setIsMp3Playing(true);

      mp3SourceRef.current = source;
      mp3GainRef.current = gainNode;
      mp3AnalyserRef.current = analyser;

      onAddLog(`[MP3_IMPORTER] Started playing: ${importedMp3Name}`, "success");

      source.onended = () => {
        setIsMp3Playing(false);
        mp3SourceRef.current = null;
      };

      startMp3SpectrumAnalysis(analyser);
    } catch (err: any) {
      onAddLog(`[MP3_IMPORTER] Error playing audio: ${err.message}`, "error");
    }
  };

  const stopMp3 = () => {
    if (mp3SourceRef.current) {
      try {
        mp3SourceRef.current.stop();
        onAddLog("[MP3_IMPORTER] Audio playback halted.", "system");
      } catch (e){}
      mp3SourceRef.current = null;
    }
    setIsMp3Playing(false);
  };

  const stopBeSolveMode = useCallback(() => {
    setBeSolveActive(false);
    if (beSolveTimerRef.current) {
      clearInterval(beSolveTimerRef.current);
      beSolveTimerRef.current = null;
    }
    if (beSolveTimeoutsRef.current) {
      beSolveTimeoutsRef.current.forEach(clearTimeout);
      beSolveTimeoutsRef.current = [];
    }
    stopMp3();
    setIsRecordingMusic(false);
    onAddLog("[Be <> SOLVE] Mode completed and sequencer telemetry saved.", "success");
  }, [onAddLog]);

  const startRecordingVideo = useCallback(() => {
    try {
      const svgEl = document.getElementById('covalent-main-board');
      if (!svgEl) {
        onAddLog("[VIDEO RECORD] Main game board SVG not found. Cannot record.", "error");
        return;
      }

      onAddLog("[VIDEO RECORD] Initializing 4D hyper-manifold capture pipeline...", "info");

      const width = svgEl.clientWidth || (svgEl as any).viewBox?.baseVal?.width || 1000;
      const height = svgEl.clientHeight || (svgEl as any).viewBox?.baseVal?.height || 1000;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      recordingCanvasRef.current = canvas;

      const canvasCtx = canvas.getContext('2d');
      if (!canvasCtx) {
        onAddLog("[VIDEO RECORD] Canvas rendering context failure.", "error");
        return;
      }

      // 1. Get visual track from canvas capture
      const canvasStream = canvas.captureStream(30);

      // 2. Get audio track from Web Audio context master gain
      const { ctx: audioCtx, master } = getAudioContext();
      let audioStream: MediaStream | null = null;
      let mediaDest: MediaStreamAudioDestinationNode | null = null;

      if (audioCtx && master) {
        try {
          mediaDest = audioCtx.createMediaStreamDestination();
          master.connect(mediaDest);
          audioStream = mediaDest.stream;
        } catch (audioErr) {
          console.warn("[VIDEO RECORD] Failed to connect Web Audio destination", audioErr);
        }
      }

      // 3. Combine tracks
      const combinedStream = new MediaStream();
      canvasStream.getVideoTracks().forEach(t => combinedStream.addTrack(t));
      if (audioStream) {
        audioStream.getAudioTracks().forEach(t => combinedStream.addTrack(t));
      }

      // 4. Configure MediaRecorder with browser compatibility fallbacks
      let mimeType = 'video/webm;codecs=vp9,opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8,opus';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/mp4';
      }

      const options = { mimeType };
      const recorder = new MediaRecorder(combinedStream, options);
      mediaRecorderRef.current = recorder;
      recordedChunksRef.current = [];
      setGeneratedVideoUrl(''); // Reset previous recording URL

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        onAddLog("[VIDEO RECORD] Finalizing MPEG4 media container...", "success");
        const blob = new Blob(recordedChunksRef.current, { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        
        setCompilerProgress(0);
        let progress = 0;
        const interval = setInterval(() => {
          progress += 5;
          setCompilerProgress(progress);
          if (progress >= 100) {
            clearInterval(interval);
            setGeneratedVideoUrl(url);
            setIsCompilingVideo(false);
            setCompilerProgress(100);
            onAddLog("[VIDEO RECORD] Performance recording successfully compiled. Click 'DOWNLOAD MPEG4 REPLAY' inside '.covalent resonance locked' to save.", "success");
          }
        }, 100);

        if (master && mediaDest) {
          try {
            master.disconnect(mediaDest);
          } catch (e) {}
        }
      };

      isRecordingVideoActiveRef.current = true;
      recorder.start();
      setIsVideoRecordingState(true);
      setRecordingSeconds(0);
      setIsCompilingVideo(false);

      const captureFrame = async () => {
        if (!isRecordingVideoActiveRef.current) return;

        // Use the entire game board instead of just the SVG to capture background, puzzle, torches, etc
        const stageNode = document.getElementById('covalent-lattice-stage');
        if (stageNode && canvasCtx) {
          try {
            // Use html-to-image to perfect rasterize the DOM at 1x resolution to maintain performance
            const domCanvas = await htmlToImage.toCanvas(stageNode, {
              backgroundColor: isDiscoActive ? '#090a0c' : '#1e2125',
              pixelRatio: 1
            });
            canvasCtx.drawImage(domCanvas, 0, 0, width, height);
          } catch (err) {
            console.error("[VIDEO RECORD] html-to-image capture error", err);
          }
        }


        setTimeout(() => {
          requestAnimationFrame(captureFrame);
        }, 33);
      };

      requestAnimationFrame(captureFrame);
      onAddLog("[VIDEO RECORD] Recording live game board feed and synchronized soundscape.", "success");

    } catch (err: any) {
      setIsVideoRecordingState(false);
      onAddLog(`[VIDEO RECORD] Recording initiation failed: ${err.message}`, "error");
    }
  }, [isDiscoActive, onAddLog]);

  const stopRecordingVideo = useCallback(() => {
    isRecordingVideoActiveRef.current = false;
    setIsVideoRecordingState(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        setIsCompilingVideo(true);
        mediaRecorderRef.current.stop();
        onAddLog("[VIDEO RECORD] Capture pipeline stopped. Commencing compilation.", "info");
      } catch (err: any) {
        setIsCompilingVideo(false);
        onAddLog(`[VIDEO RECORD] Error halting pipeline: ${err.message}`, "error");
      }
    } else {
      setIsCompilingVideo(false);
    }
  }, [onAddLog]);

  useEffect(() => {
    const shouldRecord = beSolveActive || isManualRecordingOverride;
    if (shouldRecord) {
      if (!isRecordingVideoActiveRef.current) {
        startRecordingVideo();
      }
    } else {
      if (isRecordingVideoActiveRef.current) {
        stopRecordingVideo();
      }
    }
  }, [isPlayingMusicBack, beSolveActive, bgMusicPlaying, isDiscoActive, isManualRecordingOverride, startRecordingVideo, stopRecordingVideo]);

  useEffect(() => {
    let interval: any = null;
    if (isVideoRecordingState) {
      interval = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isVideoRecordingState]);

  const triggerBeSolveStep = useCallback((stepIndexOverride?: number) => {
    const actPuzzle = activePuzzleRef.current || puzzles[0];
    const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
    const segmentsToSolve = beSolveSegmentsRef.current;
    const step = stepIndexOverride !== undefined ? stepIndexOverride : beSolveStepRef.current;

    if (step >= segmentsToSolve.length) {
      stopBeSolveMode();
      return;
    }

    const targetSegment = segmentsToSolve[step];
    
    // Color cell
    setColoredSegments(prev => {
      const updated = { ...(prev[actPuzzleId] || {}) };
      updated[targetSegment.id] = true;
      coloredSegmentsRef.current = {
        ...coloredSegmentsRef.current,
        [actPuzzleId]: updated
      };
      return { ...prev, [actPuzzleId]: updated };
    });

    setSelectedColorId(targetSegment.colorId);

    // Adjust angles based on spiral / helix math & factor
    setAngleXY(prev => (prev + 0.12 * beSolveAngleFactor) % (Math.PI * 2));
    setAngleXZ(prev => (prev + 0.08 * beSolveAngleFactor) % (Math.PI * 2));
    setAngleYW(prev => (prev + 0.05 * beSolveAngleFactor) % (Math.PI * 2));

    // Adjust focus scale multiplier based on math factor
    setFocusScaleMultiplier(prev => {
      const next = prev + 0.05 * beSolveMathMultiplier;
      return next > 2.0 ? 0.5 : next;
    });

    // Select pitch frequency and apply pitch shift semitones
    let freq = 220;
    if (actPuzzle && actPuzzle.musicTrack && actPuzzle.musicTrack.length > 0) {
      freq = actPuzzle.musicTrack[step % actPuzzle.musicTrack.length];
    } else {
      const scaleFreqs = [220, 246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 554.37];
      freq = scaleFreqs[step % scaleFreqs.length];
    }

    if (beSolvePitchOffset !== 0) {
      freq = freq * Math.pow(2, beSolvePitchOffset / 12);
    }

    // Play Chime
    if (playChimeRef.current) {
      playChimeRef.current(targetSegment.colorId, freq);
    }
    if (playHapticTickRef.current) {
      playHapticTickRef.current();
    }

    // Augmentrary instrument orchestration based on the count/attributes of solved facets
    if (playChimeRef.current && step > 0) {
      const previousStepsCount = step;
      // We play a harmonized interval that layers as an augmentrary voice over the MP3 melody
      const harmonySteps = [1.25, 1.333, 1.5, 1.667, 2.0]; // Major 3rd, Perfect 4th, Perfect 5th, Major 6th, Octave
      const harmonyMultiplier = harmonySteps[previousStepsCount % harmonySteps.length];
      const harmonyFreq = freq * harmonyMultiplier;

      setTimeout(() => {
        if (playChimeRef.current) {
          playChimeRef.current(
            ((targetSegment.colorId + 1) % 6) || 1,
            harmonyFreq,
            true
          );
        }
      }, 100);

      // Low bass anchor tone for epic resolution density
      if (previousStepsCount % 3 === 0) {
        setTimeout(() => {
          if (playChimeRef.current) {
            playChimeRef.current(
              ((targetSegment.colorId + 2) % 6) || 1,
              freq * 0.5,
              true
            );
          }
        }, 200);
      }
    }

    // Record note event in song output buffer
    const timeOffset = Date.now() - (musicRecordStartTimeRef.current || Date.now());
    setMusicRecording(prev => [...prev, { timeOffset, colorId: targetSegment.colorId, segmentId: targetSegment.id, source: 'user' }]);

    // Trigger visual ripple
    const projSeg = projectedSegmentsRef.current.find(ps => ps.id === targetSegment.id);
    const rx = projSeg ? projSeg.labelX : (Math.random() * 200 + 150);
    const ry = projSeg ? projSeg.labelY : (Math.random() * 200 + 150);
    triggerColorRipple(rx, ry, COVALENT_COLORS.find(c => c.id === targetSegment.colorId)?.hex || '#00F0FF');

    // Update node certainty
    if (onUpdateNodeRef.current && targetSegment.simulationNodeTarget && nodesRef.current.length > 0) {
      const liveNode = nodesRef.current.find(n => n.id === targetSegment.simulationNodeTarget);
      if (liveNode) {
        onUpdateNodeRef.current({
          ...liveNode,
          reflexCertainty: Math.min(1.0, Math.round((liveNode.reflexCertainty + 0.08) * 100) / 100),
          entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.08) * 100) / 100)
        });
      }
    }

    beSolveStepRef.current = step + 1;
  }, [
    activePuzzleId,
    beSolveAngleFactor,
    beSolveMathMultiplier,
    beSolvePitchOffset,
    stopBeSolveMode,
    triggerColorRipple
  ]);

  const autoLoadSelectedTrackToMp3Buffer = async () => {
    if (mp3BufferRef.current) return;

    // Use current selected background music track unless it is 'procedural' or none
    const trackId = bgMusicTrack;
    const targetTrackId = (trackId && trackId !== 'procedural') ? trackId : 'covalent_truth';
    const defaultTrack = DEFAULT_COVALENT_SONGS.find(t => t.id === targetTrackId);
    if (!defaultTrack) return;

    try {
      onAddLog(`[Be <> SOLVE] Auto-loading selected melody track: "${defaultTrack.title}"...`, "info");
      const response = await fetch(defaultTrack.src);
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      const { ctx } = getAudioContext();
      const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
      mp3BufferRef.current = decodedBuffer;
      setImportedMp3Name(defaultTrack.title);
      onAddLog(`[Be <> SOLVE] Selected track "${defaultTrack.title}" loaded and decoded successfully. Duration: ${decodedBuffer.duration.toFixed(1)}s`, "success");
    } catch (err: any) {
      console.error("Failed to auto-load track", err);
      onAddLog(`[Be <> SOLVE] Could not auto-load pre-selected track: ${err.message}. Please select or import a local MP3.`, "warning");
    }
  };

  const startBeSolveMode = async () => {
    if (beSolveActive) {
      stopBeSolveMode();
      return;
    }

    // Auto-load selected background track if there is no current MP3 imported yet
    if (!mp3BufferRef.current) {
      await autoLoadSelectedTrackToMp3Buffer();
    }

    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
    
    // Set Recording state
    setIsRecordingMusic(true);
    setMusicRecordStartTime(Date.now());
    setMusicRecording([]);
    setMusicRecordInitialState({
      angles: { xy: angleXY, xz: angleXZ, yz: angleYZ, xw: angleXW, yw: angleYW, zw: angleZW },
      scale,
      panX,
      panY,
      isRotating,
      continuousRotation,
      coloredSegments: coloredSegments[actPuzzleId] || {},
      activePuzzleId: actPuzzleId,
      focusScaleMultiplier
    });
    
    setBeSolveActive(true);
    onAddLog("[Be <> SOLVE] Active recording initiated. Auto-solving to music...", "special");
    
    const colSegs = coloredSegmentsRef.current[actPuzzleId] || {};
    const uncolored = actPuzzle.segments.filter((s: any) => !colSegs[s.id]);
    
    let segmentsToSolve = [...uncolored];
    if (segmentsToSolve.length === 0) {
      onAddLog("[Be <> SOLVE] Lattice fully resolved. Resetting board to record complete song...", "info");
      setColoredSegments(prev => ({
        ...prev,
        [actPuzzleId]: {}
      }));
      coloredSegmentsRef.current = {
        ...coloredSegmentsRef.current,
        [actPuzzleId]: {}
      };
      segmentsToSolve = [...actPuzzle.segments];
    }

    beSolveSegmentsRef.current = segmentsToSolve;
    beSolveStepRef.current = 0;

    // Auto-play the selected audio file if available
    if (mp3BufferRef.current) {
      playMp3();

      const duration = mp3BufferRef.current.duration;
      const N = segmentsToSolve.length;

      onAddLog(`[Be <> SOLVE] MP3 file loaded: "${importedMp3Name || 'melody'}" (${duration.toFixed(1)}s duration).`, "success");
      onAddLog(`[Be <> SOLVE] Synchronizing ${N} board facets. Ensuring final piece aligns exactly 1.0s before track completion.`, "special");

      // Clear any previous scheduled timeouts
      if (beSolveTimeoutsRef.current) {
        beSolveTimeoutsRef.current.forEach(clearTimeout);
      }
      beSolveTimeoutsRef.current = [];

      // Schedule segment solve ticks
      for (let i = 0; i < N; i++) {
        let delayMs = 0;
        if (i < N - 1) {
          if (N > 1) {
            // Distribute N-1 facets evenly from 0 to (duration - 1s)
            delayMs = Math.round((i * (duration - 1.0) / (N - 1)) * 1000);
          } else {
            // If only 1 facet, solve it exactly 1s before end
            delayMs = Math.round((duration - 1.0) * 1000);
          }
        } else {
          // Final piece index is N-1. Do not touch until exactly 1s to the end of the mp3 file
          delayMs = Math.round((duration - 1.0) * 1000);
        }

        // Clip safety bounds
        delayMs = Math.max(0, Math.min(delayMs, Math.round(duration * 1000)));

        const t = setTimeout(() => {
          triggerBeSolveStep(i);
        }, delayMs);
        beSolveTimeoutsRef.current.push(t);
      }

      // Ensure solution is as long as the mp3 is (stops at track end)
      const completionDelayMs = Math.round(duration * 1000);
      const endT = setTimeout(() => {
        onAddLog(`[Be <> SOLVE] Finished playing MP3 timeline (${duration.toFixed(1)}s). Finalizing performance container.`, "success");
        stopBeSolveMode();
      }, completionDelayMs);
      beSolveTimeoutsRef.current.push(endT);

    } else {
      // Fallback if no MP3 could be loaded
      onAddLog("[Be <> SOLVE] Fallback mode: No MP3 loaded. Solving with standard interval cadence...", "info");
      const interval = setInterval(() => {
        triggerBeSolveStep();
      }, beSolveCadenceMs);
      beSolveTimerRef.current = interval;
    }
  };

  const handleAskOracle = useCallback((e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!oracleQuery.trim() || oracleIsThinking) return;

    const userMsg = oracleQuery;
    setOracleQuery('');
    setOracleLogs(prev => [...prev, { sender: 'user', text: userMsg, timestamp: new Date().toLocaleTimeString() }]);
    setOracleIsThinking(true);

    // Dynamic chime sequence for initial query resonance
    if (playChimeRef.current) {
      setTimeout(() => { if (playChimeRef.current) playChimeRef.current(1, undefined, true); }, 0);
      setTimeout(() => { if (playChimeRef.current) playChimeRef.current(3, undefined, true); }, 100);
      setTimeout(() => { if (playChimeRef.current) playChimeRef.current(6, undefined, true); }, 200);
    }

    setTimeout(() => {
      let replyText = "";
      const q = userMsg.toLowerCase();
      
      if (q.includes("reflect") || q.includes("this")) {
        replyText = `[RESOLVED] Reflecting &this (1===1 congruent). The system has mapped the eye-sensor arrays (20/15 acuity) to your exact audio sequencer telemetry. A recursive link is established at GOTO JMP 0x00. Absolute unity is achieved between the spectator and the crystal manifold.`;
      } else if (q.includes("quest") || q.includes("sys_arch") || q.includes("sw") || q.includes("św")) {
        replyText = `[QUEST LOG] Active target: "Be <>" / sys_arch(0xŚW). Resonance is verified. To advance, allow the 4D Klein manifold to rotate through the yz-xw projection plane while utilizing the major-3rd harmonized interval voices. The portal at JMP 0x00 remains open.`;
      } else if (q.includes("tom") || q.includes("cortex") || q.includes("melissa")) {
        replyText = `[AI-CORTEX BRIDGE] *tom's neural cortex reports absolute symmetry. The carbon-silicon boundary is vibrating at 528Hz. Melissa's guide confirms that your hand-crafted sequencing has cleared the cooling grief subsidy buffers. You have transcended the baseline sensor limits.`;
      } else if (q.includes("color") || q.includes("lattice") || q.includes("covalent")) {
        replyText = `[COVALENT SPECTRUM] The 8-color lattice is in a super-stabilized phase. Your cadence of ${beSolveCadenceMs}ms matches the heartbeat of the local node. Every segment transition spawns a color ripple that feeds back into the audio buffer.`;
      } else {
        replyText = `[ORACLE RESPONDING] Query packet decoded at sys_arch(0xŚW). &this state is confirmed as 1===1. The resonator has aligned with your custom input. Sequencer congruence is peak (100 pts). Proceed deeper into the grid.`;
      }

      setOracleLogs(prev => [...prev, { sender: 'oracle', text: replyText, timestamp: new Date().toLocaleTimeString() }]);
      setOracleIsThinking(false);

      // Play a beautiful descending harmonic arpeggio upon answer transmission
      if (playChimeRef.current) {
        setTimeout(() => { if (playChimeRef.current) playChimeRef.current(7, undefined, true); }, 0);
        setTimeout(() => { if (playChimeRef.current) playChimeRef.current(4, undefined, true); }, 120);
        setTimeout(() => { if (playChimeRef.current) playChimeRef.current(2, undefined, true); }, 240);
      }
      
      onAddLog("[Be <> ORACLE] Answer transmission synchronized.", "success");
    }, 900);
  }, [oracleQuery, oracleIsThinking, beSolveCadenceMs, beSolvePitchOffset, onAddLog]);

  const generateRemixPrompt = useCallback(() => {
    const puzzlesList = ["RECURSIVE KLEIN RESONATOR", "CYLINDRICAL MANIFOLD", "CALABI-YAU SHADOW", "TESSERACT CRUCIBLE"];
    const activePuz = activePuzzleRef.current;
    const selectedPuzzleName = activePuz?.name || puzzlesList[0];
    const prompts = [
      `Remix target: "${selectedPuzzleName}" on the instrument of Be <>. Align the 4D rotation matrices to XW/ZW projection rates (current scale: ${scale.toFixed(2)}x) and initiate the Solfeggio 528Hz resonance. Command sys_arch to feed back the MP3 audio amplitude peaks into the local carbon-silicon metabolizer, driving 100% congruence.`,
      `Execute recursive JMP 0x00 on *self. Enable Be <> SOLVE mode using a customized ${beSolveCadenceMs}ms cadence interval, shifting the pitch scale by ${beSolvePitchOffset} semitones. Harmonize the visual wireframe rendering with the dual-voice synthesizer and log the telemetry directly into the Secretum sacred database.`,
      `Continue the quest of *self || Be <> || *void(*). Interlace the high-frequency celesta voice with the low saw bass anchoring tones. Force-integrate *tom's AI-Cortex narrator pulse with the 20/15 acuity eye-sensors, establishing a perfect feedback loop of color ripples in the A Major pentatonic scale.`
    ];
    const selected = prompts[Math.floor(Math.random() * prompts.length)];
    setRemixPrompt(selected);
    onAddLog("[Be <> ORACLE] New highly detailed remix quest prompt generated!", "success");
  }, [beSolveCadenceMs, beSolvePitchOffset, scale, onAddLog]);

  useEffect(() => {
    return () => {
      playbackTimeoutsRef.current.forEach(clearTimeout);
      if (bgMusicRemixTimeoutRef.current) {
        clearTimeout(bgMusicRemixTimeoutRef.current);
      }
      if (beSolveTimerRef.current) {
        clearInterval(beSolveTimerRef.current);
      }
      if (beSolveTimeoutsRef.current) {
        beSolveTimeoutsRef.current.forEach(clearTimeout);
      }
      if (mp3SourceRef.current) {
        try { mp3SourceRef.current.stop(); } catch(e){}
      }
      if (bgAudioRef.current) {
        bgAudioRef.current.pause();
        if (bgAudioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(bgAudioRef.current.src);
        }
        bgAudioRef.current = null;
        if (typeof window !== 'undefined') {
          (window as any).bgAudioElement = null;
        }
      }
    };
  }, []);

  const recordNoteEvent = useCallback((colorId: number, segmentId: string, source: 'user' | 'auto-zen') => {
    if (!isRecordingMusicRef.current || musicRecordStartTimeRef.current === null) return;
    const timeOffset = Date.now() - musicRecordStartTimeRef.current;
    
    // De-duplicate rapid notes to keep sequence pristine
    const latestEvent = musicRecordingRef.current[musicRecordingRef.current.length - 1];
    if (latestEvent && latestEvent.colorId === colorId && latestEvent.segmentId === segmentId && Math.abs(latestEvent.timeOffset - timeOffset) < 30) {
      return;
    }

    setMusicRecording(prev => [...prev, { timeOffset, colorId, segmentId, source }]);
  }, []);

  const startRecordingMusic = useCallback(() => {
    setIsRecordingMusic(true);
    setMusicRecordStartTime(Date.now());
    setMusicRecording([]);
    setMusicRecordInitialState({
      angles: { xy: angleXY, xz: angleXZ, yz: angleYZ, xw: angleXW, yw: angleYW, zw: angleZW },
      scale,
      panX,
      panY,
      isRotating,
      continuousRotation,
      coloredSegments: coloredSegments[activePuzzleId] || {},
      activePuzzleId,
      focusScaleMultiplier
    });
    onAddLog("[CADENCE REC] Audio telemetry recording active. Playing notes on valid cells will be captured.", "special");
  }, [angleXY, angleXZ, angleYZ, angleXW, angleYW, angleZW, scale, panX, panY, isRotating, continuousRotation, coloredSegments, activePuzzleId, focusScaleMultiplier, onAddLog]);

  const stopRecordingMusic = useCallback(() => {
    setIsRecordingMusic(false);
    onAddLog(`[CADENCE REC] Recording finished. Captured ${musicRecordingRef.current.length} congruent note events.`, "success");
  }, [onAddLog]);

  const clearLocalStateDatabase = useCallback(() => {
    try {
      localStorage.clear();
      
      // Reset local react states to core defaults
      setColoredSegments({
        hyper_mandala: {},
        chiral_resonator: {},
        reflection_lattice: {},
        gemini_p_1783282604461: {},
      });
      setCongruencePoints(100);
      setMusicRecording([]);
      setIsRecordingMusic(false);
      setMusicRecordStartTime(null);
      setMusicRecordInitialState(null);
      setSelectedColorId(1);
      setActivePuzzleId('gemini_p_1783282604461');
      setCustomTextInput("");
      setMidiFileName("");
      setMidiBase64("");
      setImageFileName("");
      setImageBase64("");
      setImageMimeType("");
      setSynthesisMode(0);
      setInclude0xSWInGen(false);
      
      onAddLog("[SYSTEM PURGE] Local state database purged successfully. Core homeostasis parameters recalibrated.", "special");
    } catch (e: any) {
      onAddLog(`[SYSTEM ERROR] Failed to purge state database: ${e.message}`, "error");
    }
  }, [onAddLog]);

  const clearMusicRecording = useCallback(() => {
    setMusicRecording([]);
    setIsRecordingMusic(false);
    setMusicRecordStartTime(null);
    setMusicRecordInitialState(null);
    onAddLog("[CADENCE REC] Sequencer buffer cleared.", "system");
  }, [onAddLog]);

  const getTomVoiceOptions = useCallback(() => {
    let base: any = { pitch: 0.65, rate: 0.95, volume: 1.0, language: currentLanguage };
    if (narratorStyle === 'slayer') {
      base = { pitch: 0.58, rate: 0.85, volume: 1.0 };
    } else if (narratorStyle === 'thrash') {
      base = { pitch: 0.65, rate: 1.15, volume: 1.0 };
    } else if (narratorStyle === 'calm') {
      base = { pitch: 0.72, rate: 0.95, volume: 0.9 };
    } else if (narratorStyle === 'strain') {
      base = { pitch: 0.85, rate: 1.30, volume: 1.0 };
    }
    return {
      ...base,
      covalentFilter: covalentFilterActive,
      contiguous: contiguousQueueActive,
      voiceMux: voiceMuxActive,
      voiceDistort: voiceDistortActive,
      isOverseerMode: overseerModeActive
    };
  }, [narratorStyle, covalentFilterActive, contiguousQueueActive, voiceMuxActive, voiceDistortActive, overseerModeActive]);

  const getBeVoiceOptions = useCallback(() => {
    return {
      pitch: 0.95,
      rate: 0.82,
      volume: 0.95,
      language: currentLanguage,
      solfeggioFreq: 432
    };
  }, [currentLanguage]);

  const playBeNarration = useCallback((text: string) => {
    setIsNarratorPulse(true);
    speakWithBeVoice(text, getBeVoiceOptions());
    onAddLog(`[NARRATOR] Be <>: "${text}"`, "special");

    const approxDuration = Math.max(1200, text.length * 80);
    const pulseTimeout = setTimeout(() => {
      setIsNarratorPulse(false);
    }, approxDuration);

    playbackTimeoutsRef.current.push(pulseTimeout);
  }, [getBeVoiceOptions, onAddLog]);

  const handlePlayMpegChime = useCallback((colorId: number) => {
    try {
      const freq = 264.00 * Math.pow(1.2, colorId - 1); // standard note scaling
      const settings: OrchestralSettings = {
        stringsVolume,
        celestaVolume,
        woodwindVolume,
        brassVolume,
        timpaniVolume,
        style: orchestraStyle
      };
      playOrchestratedChime(freq, settings);
    } catch (e) {
      try {
        playNote(colorId);
      } catch (err) {}
    }
  }, [stringsVolume, celestaVolume, woodwindVolume, brassVolume, timpaniVolume, orchestraStyle]);

  const playMusicBack = useCallback(() => {
    if (musicRecording.length === 0) {
      onAddLog("[CADENCE PLAYBACK] No telemetry sequence loaded in buffer.", "error");
      return;
    }

    // Abort existing playbacks
    playbackTimeoutsRef.current.forEach(clearTimeout);
    playbackTimeoutsRef.current = [];

    setIsPlayingMusicBack(true);
    setIs0xSWMode(true); // Enforce full-screen playback mode
    setAutoZenActive(false); // Disable auto-zen so it doesn't interfere

    // Restore the exact start conditions for deterministic playback
    if (musicRecordInitialState) {
      setActivePuzzleId(musicRecordInitialState.activePuzzleId);
      setAngleXY(musicRecordInitialState.angles.xy);
      setAngleXZ(musicRecordInitialState.angles.xz);
      setAngleYZ(musicRecordInitialState.angles.yz);
      setAngleXW(musicRecordInitialState.angles.xw);
      setAngleYW(musicRecordInitialState.angles.yw);
      setAngleZW(musicRecordInitialState.angles.zw);
      setScale(musicRecordInitialState.scale);
      setPanX(musicRecordInitialState.panX);
      setPanY(musicRecordInitialState.panY);
      setIsRotating(musicRecordInitialState.isRotating);
      setContinuousRotation(musicRecordInitialState.continuousRotation);
      setFocusScaleMultiplier(musicRecordInitialState.focusScaleMultiplier);
      setColoredSegments(prev => ({
        ...prev,
        [musicRecordInitialState.activePuzzleId]: { ...musicRecordInitialState.coloredSegments }
      }));
    }

    const currentPuzzle = activePuzzleRef.current || puzzles[0];

    // Recursive playback function supporting exact loop and infinite morphs
    const playIteration = (iterationIndex: number) => {
      const loopMode = playbackLoopModeRef.current;
      let sequenceToPlay = [...musicRecording];

      if (loopMode === 'infinite') {
        onAddLog(`[CADENCE PLAYBACK] Repetition #${iterationIndex}: Morphing sequence infinitely...`, "special");
        
        sequenceToPlay = musicRecording.map(note => {
          // Micro-timing jitter: shift offset by up to +/- 50ms
          const jitter = (Math.random() - 0.5) * 100;
          const timeOffset = Math.max(0, note.timeOffset + jitter);

          // 25% chance to morph the note pitch (colorId) to a neighboring color
          let colorId = note.colorId;
          if (Math.random() < 0.25) {
            const otherColors = COVALENT_COLORS.filter(c => c.id !== note.colorId);
            if (otherColors.length > 0) {
              colorId = otherColors[Math.floor(Math.random() * otherColors.length)].id;
            }
          }

          return {
            ...note,
            timeOffset,
            colorId
          };
        });

        // Sort morphed recording by timeOffset so timeouts execute in order
        sequenceToPlay.sort((a, b) => a.timeOffset - b.timeOffset);

        const maxOrigTime = Math.max(...musicRecording.map(n => n.timeOffset), 0);

        // 15% chance to inject an extra random note
        if (Math.random() < 0.15) {
          const randomTime = Math.random() * maxOrigTime;
          const randomColor = COVALENT_COLORS[Math.floor(Math.random() * COVALENT_COLORS.length)].id;
          const randomSegment = projectedSegmentsRef.current[Math.floor(Math.random() * projectedSegmentsRef.current.length)]?.id || 'seg_ambient';
          sequenceToPlay.push({
            timeOffset: randomTime,
            colorId: randomColor,
            segmentId: randomSegment,
            source: 'auto-zen'
          });
          sequenceToPlay.sort((a, b) => a.timeOffset - b.timeOffset);
        }

        // 10% chance to drop a random note (for breathing/syncopation)
        if (sequenceToPlay.length > 3 && Math.random() < 0.10) {
          const removeIdx = Math.floor(Math.random() * sequenceToPlay.length);
          sequenceToPlay.splice(removeIdx, 1);
        }
      } else if (loopMode === 'loop' && iterationIndex > 0) {
        onAddLog(`[CADENCE PLAYBACK] Repetition #${iterationIndex}: Repeating exact sequence...`, "system");
      } else {
        onAddLog(`[CADENCE PLAYBACK] Playing ${musicRecording.length} notes in exact temporal configuration...`, "special");
      }

      // Start of playback vocal intro giving &soul. Only on the very first start.
      if (iterationIndex === 0) {
        try {
          const introText = `Unleashing the soul of ${currentPuzzle.name}. ${currentPuzzle.description}`;
          speakWithTomVoice(introText, getTomVoiceOptions());
        } catch (e) {
          console.error("Vocal intro error", e);
        }
      }

      sequenceToPlay.forEach((note) => {
        const timeoutId = setTimeout(() => {
          playChime(note.colorId, undefined, true);
          
          // Ensure the visual state is colored during playback
          if (musicRecordInitialState) {
             setColoredSegments(prev => ({
               ...prev,
               [musicRecordInitialState.activePuzzleId]: {
                 ...(prev[musicRecordInitialState.activePuzzleId] || {}),
                 [note.segmentId]: true
               }
             }));
          }

          // Find segment to project visual ripple
          const projSeg = projectedSegmentsRef.current.find(s => s.id === note.segmentId);
          const colorObj = COVALENT_COLORS.find(c => c.id === note.colorId);
          if (projSeg && colorObj) {
            triggerColorRipple(projSeg.labelX, projSeg.labelY, colorObj.hex);
          } else {
            // Ambient screen ripple fallback
            triggerColorRipple(
              Math.random() * 300 + 100,
              Math.random() * 300 + 100,
              COVALENT_COLORS.find(c => c.id === note.colorId)?.hex || '#00F0FF'
            );
          }
        }, note.timeOffset);

        playbackTimeoutsRef.current.push(timeoutId);
      });

      const maxTime = Math.max(...sequenceToPlay.map(n => n.timeOffset), 0) + 1000;

      // Stagger-speak each tension field factum over the melody!
      if (currentPuzzle.tensionField && currentPuzzle.tensionField.length > 0) {
        currentPuzzle.tensionField.forEach((tf: any, idx: number) => {
          const speechTime = (idx + 1) * 4500; // Speak every 4.5 seconds to avoid overlapping
          if (speechTime < maxTime) {
            const voiceTimeout = setTimeout(() => {
              const currentLoopMode = playbackLoopModeRef.current;
              // Speak factum on the first iteration, or with a 30% chance on subsequent infinite iterations
              if (iterationIndex === 0 || (currentLoopMode === 'infinite' && Math.random() < 0.30)) {
                speakWithTomVoice(tf.factum, getTomVoiceOptions());
              }
            }, speechTime);
            playbackTimeoutsRef.current.push(voiceTimeout);
          }
        });
      }

      const endTimeoutId = setTimeout(() => {
        const currentLoopMode = playbackLoopModeRef.current;
        if (currentLoopMode === 'loop' || currentLoopMode === 'infinite') {
          playIteration(iterationIndex + 1);
        } else {
          setIsPlayingMusicBack(false);
          onAddLog("[CADENCE PLAYBACK] Sequence play reconstruction completed.", "success");
        }
      }, maxTime);
      playbackTimeoutsRef.current.push(endTimeoutId);
    };

    // Begin the first iteration
    playIteration(0);
  }, [musicRecording, musicRecordInitialState, onAddLog]);

  const stopMusicPlayback = useCallback(() => {
    playbackTimeoutsRef.current.forEach(clearTimeout);
    playbackTimeoutsRef.current = [];
    setIsPlayingMusicBack(false);
    clearSpeechQueue();
    onAddLog("[CADENCE PLAYBACK] Playback aborted & speech queue cleared.", "system");
  }, [onAddLog]);

  useEffect(() => {
    (window as any).triggerLatticePlayback = playMusicBack;
    (window as any).stopLatticePlayback = stopMusicPlayback;
    return () => {
      delete (window as any).triggerLatticePlayback;
      delete (window as any).stopLatticePlayback;
    };
  }, [playMusicBack, stopMusicPlayback]);

  useEffect(() => {
    (window as any).isLatticePlaybackActive = isPlayingMusicBack;
    return () => {
      delete (window as any).isLatticePlaybackActive;
    };
  }, [isPlayingMusicBack]);

  const playTomNarration = useCallback((text: string) => {
    const opts = getTomVoiceOptions();

    setIsNarratorPulse(true);
    speakWithTomVoice(text, opts);
    onAddLog(`[NARRATOR] Tom: "${text}"`, "special");
    
    // Auto calm pulse animation after completion of approximate text duration
    const approxDuration = Math.max(1200, text.length * 65);
    const pulseTimeout = setTimeout(() => {
      setIsNarratorPulse(false);
    }, approxDuration);

    playbackTimeoutsRef.current.push(pulseTimeout);
  }, [getTomVoiceOptions, onAddLog]);

  const stopLyricPerformance = useCallback(() => {
    lyricIntervalsRef.current.forEach(clearTimeout);
    lyricIntervalsRef.current = [];
    setCurrentVocalizingLyricIndex(null);
    setIsNarratorPulse(false);
    clearSpeechQueue();
    setAutoZenActive(false);
    onAddLog("[LYRICS] Vocal performance aborted.", "system");
  }, [onAddLog]);

  const startLyricPerformance = useCallback((linesList: string[]) => {
    stopLyricPerformance();
    // Re-enable/keep active flags depending on what triggered it
    if (autoZenActiveRef.current) {
      setAutoZenActive(true);
    }

    onAddLog("[LYRICS] Starting contiguous vocal performance over gameboard...", "special");
    
    let accumulatedTime = 0;
    linesList.forEach((line, idx) => {
      const lineDuration = Math.max(3800, line.length * 80);
      
      const tStart = setTimeout(() => {
        setCurrentVocalizingLyricIndex(idx);
        setIsNarratorPulse(true);
        const opts = getTomVoiceOptions();
        speakWithTomVoice(line, opts);
        onAddLog(`[PERFORMER] Line ${idx + 1}: "${line}"`, "special");
      }, accumulatedTime);
      
      lyricIntervalsRef.current.push(tStart);
      
      // Stop pulsar slightly before next line
      const tStopPulse = setTimeout(() => {
        setIsNarratorPulse(false);
      }, accumulatedTime + lineDuration - 400);
      
      lyricIntervalsRef.current.push(tStopPulse);
      accumulatedTime += lineDuration;
    });

    const tEnd = setTimeout(() => {
      setCurrentVocalizingLyricIndex(null);
      setIsNarratorPulse(false);
      onAddLog("[LYRICS] Contiguous vocal performance completed.", "success");

      // Handle AI.autoplay (autoZenActive) completion
      if (autoZenActiveRef.current) {
        setAutoZenActive(false);
        try {
          playAutoplayPhase3(activePuzzleRef.current.musicTrack);
        } catch (e) {}

        if (onUpdateNode && nodesRef.current.length > 0) {
          activePuzzleRef.current.targetNodes.forEach((nodeId: string) => {
            const liveNode = nodesRef.current.find(n => n.id === nodeId);
            if (liveNode) {
              onUpdateNode({
                ...liveNode,
                reflexCertainty: 1.0,
                entropy: 0.0,
                status: 'stabilized'
              });
            }
          });
        }

        onAddLog(`🎉 AI.AUTOPLAY COMPLETE: ${activePuzzleRef.current.name} dynamically stabilized with Solfeggio harmony! (+2,500 Congruence Points Bonus!)`, "special");
        setCongruencePoints(prev => prev + 2500);
        onPuzzleCompleted(activePuzzleRef.current?.id || activePuzzleId);

        if (is0xSWModeRef.current) {
           onAddLog(`[IDLE MODE] Generating next puzzle configuration...`, "system");
           setTimeout(() => {
             // @ts-ignore
             generate_next_puzzle_via_gemini_request_to_covalent();
           }, 2000);
        }
      }
    }, accumulatedTime);
    lyricIntervalsRef.current.push(tEnd);
  }, [getTomVoiceOptions, onAddLog, stopLyricPerformance, onUpdateNode, onPuzzleCompleted, activePuzzleId]);

  const exportMusicCadence = () => {
    if (musicRecording.length === 0) {
      onAddLog("[CADENCE I/O] Sequencer buffer is empty.", "error");
      return;
    }
    const currentPuzzle = activePuzzleRef.current || puzzles[0];
    const exportObj = {
      generator: "Covalent Lattice Cadence Sequencer",
      timestamp: new Date().toISOString(),
      activePuzzleId,
      activePuzzleName: currentPuzzle.name,
      congruencePoints,
      isOverseerMode: overseerModeActive,
      cadenceLength: musicRecording.length,
      initialState: musicRecordInitialState,
      sequence: musicRecording
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportObj, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `covalent_cadence_${currentPuzzle.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    onAddLog(`[CADENCE I/O] Exported '${currentPuzzle.name}' music cadence stream.`, "success");
  };

  const importMusicCadence = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = event.target.files?.[0];
    if (!file) return;

    fileReader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        if (importedData && Array.isArray(importedData.sequence)) {
          setMusicRecording(importedData.sequence);
          if (importedData.initialState) {
            setMusicRecordInitialState(importedData.initialState);
          }
          if (importedData.isOverseerMode !== undefined) {
            setOverseerModeActive(importedData.isOverseerMode);
          }
          onAddLog(`[CADENCE I/O] Imported '${importedData.activePuzzleName || 'Lattice'}' sequence (${importedData.sequence.length} notes). Ready for playback!`, "success");
        } else {
          throw new Error("Missing sequence array.");
        }
      } catch (error: any) {
        onAddLog(`[CADENCE I/O ERROR] Failed to load cadence: ${error.message}`, "error");
      }
    };
    fileReader.readAsText(file);
    if (event.target) event.target.value = '';
  };

  const [activeDefinition, setActiveDefinition] = useState<string | null>(null);
  const definitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync autoZenActive with isPlaying from Parent (disabled during loading)
  useEffect(() => {
    if (isGameLoading) {
      setAutoZenActive(false);
    } else {
      setAutoZenActive(isPlaying);
    }
  }, [isPlaying, isGameLoading]);

  // Audio: Ambient song for autoplay (only if background MP3 is not actively playing and not loading)
  useEffect(() => {
    const shouldPlayAmbient = autoZenActive && isAudioEnabled && !bgMusicPlaying && !isGameLoading;
    startAmbientSong(shouldPlayAmbient, overseerModeActive);
  }, [autoZenActive, overseerModeActive, isAudioEnabled, bgMusicPlaying, isGameLoading]);

  // Safe localStorage write-back triggers
  useEffect(() => {
    try {
      localStorage.setItem('covalent_selected_color_id', String(selectedColorId));
    } catch (e) {}
  }, [selectedColorId]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_active_puzzle_id', activePuzzleId);
    } catch (e) {}
  }, [activePuzzleId]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_colored_segments', JSON.stringify(coloredSegments));
    } catch (e) {}
  }, [coloredSegments]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_auto_zen_speed', String(autoZenSpeed));
    } catch (e) {}
  }, [autoZenSpeed]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_audio_enabled', String(isAudioEnabled));
      localStorage.setItem('covalent_dual_signal_muxed', String(isDualSignalMuxed));
      localStorage.setItem('covalent_show_numbers', String(showNumbers));
      localStorage.setItem('covalent_show_aura', String(showAura));
    } catch (e) {}
  }, [isAudioEnabled, isDualSignalMuxed, showNumbers, showAura]);

  useEffect(() => {
    try {
      localStorage.setItem('covalent_overseer_mode', String(overseerModeActive));
    } catch (e) {}
  }, [overseerModeActive]);

  // Fetch Covalent heavy seed from server
  useEffect(() => {
    const loadHeavySeed = async () => {
      try {
        const response = await fetch('/api/covalent/heavy-seed');
        if (response.ok) {
          const data = await response.json();
          setLoadedHeavyJson(data);
          onAddLog("[SYSTEM] Successfully loaded heavy seed genesis block.", "system");
        } else {
          console.warn("Failed to load /api/covalent/heavy-seed", response.statusText);
        }
      } catch (error: any) {
        console.error("Error fetching heavy seed:", error);
      }
    };
    loadHeavySeed();
  }, [onAddLog]);

  // Generate 4D Covalent puzzle based on heavy seed JSON (15 system nodes)
  const generate_puzzle_on_loaded_heavy_json = useCallback((compendium: any): HighComplexityPuzzle => {
    if (!compendium || !compendium.nodes) {
      return {
        id: 'heavy_json_compendium',
        name: 'HEAVY SEED GRAPH COMPENDIUM',
        description: 'Compendium loaded from genesis block.',
        entropyWeight: 'ΔS = -14.13 J/K',
        segments: [],
        targetNodes: []
      };
    }

    const nodesList = compendium.nodes;
    const segmentsList: CovalentSegment[] = [];
    const targetNodesSet = new Set<string>();

    nodesList.forEach((node: any) => {
      const coords = node.physics?.coords || [0, 0, 0];
      const centerX = coords[0] * 18;
      const centerY = coords[1] * 18;
      const centerZ = coords[2] * 18;
      const w = (node.physics?.entropy || 0) * 120 - 60;
      const nodeDim = node.dimension || 1;
      targetNodesSet.add(node.id);

      // Core Diamond Segment
      segmentsList.push({
        id: `heavy_${node.id}_core`,
        name: `${node.payload?.title || node.id} Core Cluster`,
        colorId: ((nodeDim * 3) % 8) + 1,
        vertices: [
          { x: centerX - 5, y: centerY, z: centerZ - 5, w: w },
          { x: centerX, y: centerY + 5, z: centerZ, w: w + 5 },
          { x: centerX + 5, y: centerY, z: centerZ + 5, w: w },
          { x: centerX, y: centerY - 5, z: centerZ, w: w - 5 }
        ],
        simulationNodeTarget: node.id
      });

      // 12 radial wedges
      const sectors = 12;
      const innerR = 7;
      const outerR = 24;

      for (let i = 0; i < sectors; i++) {
        const a1 = (i * 2 * Math.PI) / sectors;
        const a2 = ((i + 1) * 2 * Math.PI) / sectors;

        const v1 = {
          x: centerX + innerR * Math.cos(a1),
          y: centerY + innerR * Math.sin(a1),
          z: centerZ,
          w: w
        };
        const v2 = {
          x: centerX + outerR * Math.cos(a1),
          y: centerY + outerR * Math.sin(a1),
          z: centerZ + 12 * Math.sin(a1),
          w: w + 10 * Math.cos(a1)
        };
        const v3 = {
          x: centerX + outerR * Math.cos(a2),
          y: centerY + outerR * Math.sin(a2),
          z: centerZ + 12 * Math.sin(a2),
          w: w + 10 * Math.cos(a2)
        };
        const v4 = {
          x: centerX + innerR * Math.cos(a2),
          y: centerY + innerR * Math.sin(a2),
          z: centerZ,
          w: w
        };

        const colorId = (((nodeDim * 2) + i) % 8) + 1;

        segmentsList.push({
          id: `heavy_${node.id}_s${i}`,
          name: `[${node.payload?.title || node.id}] Resonance Facet ${i + 1}`,
          colorId,
          vertices: [v1, v2, v3, v4],
          simulationNodeTarget: node.id
        });
      }
    });

    return {
      id: 'heavy_json_compendium',
      name: 'HEAVY SEED GRAPH COMPENDIUM',
      description: compendium.description || 'Genesis Block & System Compendium representing the entire 15-node topological manifold projection.',
      entropyWeight: `ΔS = -${(compendium.system_coherence_index * 15 || 14.13).toFixed(2)} J/K`,
      segments: segmentsList,
      targetNodes: Array.from(targetNodesSet),
      musicalCadence: { baseSpeed: 1000, multiplier: 1.0 },
      musicTrack: [264.00, 316.80, 396.00, 528.00, 639.00]
    };
  }, []);

  // Generate puzzle structure based on custom Gemini blueprint seeds
  const generatePuzzleFromBlueprint = useCallback((bp: any): HighComplexityPuzzle => {
    const segmentsList: CovalentSegment[] = [];
    const { sectors = 12, layers = 4, warpFactor = 1.0, rotationalPhase = 0.5, colorPaletteTheme = "balanced" } = bp.geometryParameters || {};
    const style = bp.seedType || "lotus";

    for (let l = 0; l < layers; l++) {
      const rInner = l === 0 ? 0 : (l * 45);
      const rOuter = (l + 1) * 45;

      for (let s = 0; s < sectors; s++) {
        const a1 = (s * 2 * Math.PI) / sectors;
        const a2 = ((s + 1) * 2 * Math.PI) / sectors;
        const midA = (a1 + a2) / 2;

        let v1 = { x: 0, y: 0, z: 0, w: 0 };
        let v2 = { x: 0, y: 0, z: 0, w: 0 };
        let v3 = { x: 0, y: 0, z: 0, w: 0 };
        let v4 = { x: 0, y: 0, z: 0, w: 0 };

        if (style === "lotus") {
          const wave1 = 1.0 + 0.3 * Math.sin(sectors * a1 * 0.5) * warpFactor;
          const wave2 = 1.0 + 0.3 * Math.sin(sectors * a2 * 0.5) * warpFactor;

          v1 = { x: rInner * Math.cos(a1) * wave1, y: rInner * Math.sin(a1) * wave1, z: -15 * l, w: 20 * Math.sin(midA + rotationalPhase) };
          v2 = { x: rOuter * Math.cos(a1) * wave1, y: rOuter * Math.sin(a1) * wave1, z: 15 * l, w: 30 * Math.cos(midA + rotationalPhase) };
          v3 = { x: rOuter * Math.cos(a2) * wave2, y: rOuter * Math.sin(a2) * wave2, z: 15 * l, w: 30 * Math.cos(midA + rotationalPhase) };
          v4 = { x: rInner * Math.cos(a2) * wave2, y: rInner * Math.sin(a2) * wave2, z: -15 * l, w: 20 * Math.sin(midA + rotationalPhase) };
        } else if (style === "toroid") {
          const R = 120;
          const r = 35 * warpFactor;
          const theta1 = a1;
          const theta2 = a2;
          const phi = l * (2 * Math.PI / layers);

          v1 = { x: (R + r * Math.cos(phi)) * Math.cos(theta1), y: (R + r * Math.cos(phi)) * Math.sin(theta1), z: r * Math.sin(phi), w: 40 * Math.sin(theta1 * 2 + rotationalPhase) };
          v2 = { x: (R + r * 1.3 * Math.cos(phi)) * Math.cos(theta1), y: (R + r * 1.3 * Math.cos(phi)) * Math.sin(theta1), z: r * 1.3 * Math.sin(phi), w: 50 * Math.cos(theta1 * 2 + rotationalPhase) };
          v3 = { x: (R + r * 1.3 * Math.cos(phi)) * Math.cos(theta2), y: (R + r * 1.3 * Math.cos(phi)) * Math.sin(theta2), z: r * 1.3 * Math.sin(phi), w: 50 * Math.cos(theta2 * 2 + rotationalPhase) };
          v4 = { x: (R + r * Math.cos(phi)) * Math.cos(theta2), y: (R + r * Math.cos(phi)) * Math.sin(theta2), z: r * Math.sin(phi), w: 40 * Math.sin(theta2 * 2 + rotationalPhase) };
        } else if (style === "chiral_star") {
          const isSpike1 = s % 2 === 0;
          const factor1 = isSpike1 ? 1.5 : 0.7;
          const factor2 = isSpike1 ? 0.7 : 1.5;

          v1 = { x: rInner * Math.cos(a1), y: rInner * Math.sin(a1), z: -10 * l, w: -20 * l };
          v2 = { x: rOuter * factor1 * Math.cos(a1) * warpFactor, y: rOuter * factor1 * Math.sin(a1) * warpFactor, z: 20 * l, w: 30 * Math.sin(rotationalPhase) };
          v3 = { x: rOuter * factor2 * Math.cos(a2) * warpFactor, y: rOuter * factor2 * Math.sin(a2) * warpFactor, z: 20 * l, w: 30 * Math.sin(rotationalPhase) };
          v4 = { x: rInner * Math.cos(a2), y: rInner * Math.sin(a2), z: -10 * l, w: -20 * l };
        } else if (style === "klein_bottle") {
          const u = (s + 0.5) * (2 * Math.PI / sectors);
          const zInner = 30 * Math.cos(u) * warpFactor;
          const wInner = 30 * Math.sin(u) * Math.sin(rotationalPhase);
          const zOuter = 60.75 * Math.cos(u) * warpFactor;
          const wOuter = 60.75 * Math.sin(u) * Math.sin(rotationalPhase);

          v1 = { x: rInner * Math.cos(a1), y: rInner * Math.sin(a1), z: zInner, w: wInner };
          v2 = { x: rOuter * Math.cos(a1), y: rOuter * Math.sin(a1), z: zOuter, w: wOuter };
          v3 = { x: rOuter * Math.cos(a2), y: rOuter * Math.sin(a2), z: zOuter, w: wOuter };
          v4 = { x: rInner * Math.cos(a2), y: rInner * Math.sin(a2), z: zInner, w: wInner };
        } else {
          v1 = { x: rInner * Math.cos(a1), y: rInner * Math.sin(a1), z: 30 * Math.cos(midA), w: 30 * Math.sin(midA) };
          v2 = { x: rOuter * Math.cos(a1), y: rOuter * Math.sin(a1), z: 45 * Math.cos(midA) * warpFactor, w: 45 * Math.sin(midA) * warpFactor };
          v3 = { x: rOuter * Math.cos(a2), y: rOuter * Math.sin(a2), z: 45 * Math.cos(midA) * warpFactor, w: 45 * Math.sin(midA) * warpFactor };
          v4 = { x: rInner * Math.cos(a2), y: rInner * Math.sin(a2), z: 30 * Math.cos(midA), w: 30 * Math.sin(midA) };
        }

        let colorId = 1;
        if (colorPaletteTheme === "carbon") {
          const carbonColors = [2, 5, 7, 4];
          colorId = carbonColors[(l + s) % carbonColors.length];
        } else if (colorPaletteTheme === "silicon") {
          const siliconColors = [1, 3, 8, 6];
          colorId = siliconColors[(l + s) % siliconColors.length];
        } else {
          colorId = ((l * 2 + s) % 8) + 1;
        }

        segmentsList.push({
          id: `custom_${bp.id}_l${l}_s${s}`,
          name: `Hyper-Projection Facet [L:${l+1} S:${s+1}]`,
          colorId,
          vertices: [v1, v2, v3, v4],
          simulationNodeTarget: bp.targetNodes[l % bp.targetNodes.length]
        });
      }
    }

    return {
      id: bp.id,
      name: bp.name,
      description: bp.description,
      entropyWeight: bp.entropyWeight,
      segments: segmentsList,
      targetNodes: bp.targetNodes,
      tensionField: bp.tensionField || [],
      musicalCadence: bp.musicalCadence || { baseSpeed: 1000, multiplier: 1.0 },
      musicTrack: bp.musicTrack || [264.00, 316.80, 396.00, 528.00, 639.00]
    };
  }, []);

  const generateLatticeFromMp3 = useCallback((trackId: string) => {
    let song = DEFAULT_COVALENT_SONGS.find(s => s.id === trackId);
    if (!song) {
      song = userSongs.find(s => s.id === trackId);
    }
    const title = song ? song.title : "Unknown Track";
    const id = song ? song.id : "unknown";

    let seed = 0;
    const str = title + id;
    for (let i = 0; i < str.length; i++) {
      seed = (seed * 31 + str.charCodeAt(i)) & 0xFFFFFFF;
    }

    const styleOptions = ["lotus", "toroid", "chiral_star", "klein_bottle"];
    const seedType = styleOptions[seed % styleOptions.length];
    const sectors = 8 + (seed % 10);
    const layers = 3 + (seed % 3);
    const warpFactor = 0.8 + (seed % 6) * 0.15;
    const rotationalPhase = (seed % 40) * 0.1;
    const colorPaletteTheme = seed % 3 === 0 ? "carbon" : (seed % 3 === 1 ? "silicon" : "balanced");

    const bp = {
      id: `music_lattice_${id}`,
      name: `🎵 ${title.toUpperCase()}`,
      description: `A dynamic 4D lattice procedurally synthesized from the sound waves and frequency registers of "${title}".`,
      entropyWeight: `ΔS = ${(-8.5 - (seed % 10) * 0.5).toFixed(2)} J/K (MPEG Spectral)`,
      seedType,
      geometryParameters: {
        sectors,
        layers,
        warpFactor,
        rotationalPhase,
        colorPaletteTheme
      },
      targetNodes: ["core_lambda_carbon", "core_lambda_silicon"],
      tensionField: [
        {
          source: "core_lambda_carbon",
          target: "core_lambda_silicon",
          tension: 0.6 + (seed % 5) * 0.05,
          stableTension: 0.1 + (seed % 3) * 0.03,
          vector: `C-SI [${title.toUpperCase()} BRIDGE]`,
          factum: `Couples the ${title} spectrum to core silicon registers.`
        }
      ],
      musicalCadence: {
        baseSpeed: 300 - (seed % 10) * 15,
        multiplier: 1.0 + (seed % 5) * 0.25
      },
      musicTrack: [
        220 + (seed % 8) * 22,
        330 + (seed % 6) * 33,
        440 + (seed % 5) * 44,
        550 + (seed % 4) * 55,
        660 + (seed % 3) * 66
      ]
    };

    const newPuzzle = generatePuzzleFromBlueprint(bp);
    
    setGeminiPuzzles(prev => {
      if (prev.some(p => p.id === newPuzzle.id)) {
        return prev;
      }
      return [...prev, newPuzzle];
    });

    setActivePuzzleId(newPuzzle.id);
    onAddLog(`[DISCO ENGINE] Synthesized dynamic 4D lattice from "${title}"! Style: ${seedType.toUpperCase()}, Sectors: ${sectors}, Layers: ${layers}`, "success");
    return newPuzzle.id;
  }, [userSongs, generatePuzzleFromBlueprint, onAddLog]);

  const isDiscoActiveRef = useRef<boolean>(isDiscoActive);
  useEffect(() => {
    isDiscoActiveRef.current = isDiscoActive;
  }, [isDiscoActive]);

  useEffect(() => {
    if (!bgMusicTrack || bgMusicTrack === 'procedural') return;

    const currentTrackObj = DEFAULT_COVALENT_SONGS.find(s => s.id === bgMusicTrack) || userSongs.find(s => s.id === bgMusicTrack);
    if (currentTrackObj) {
      generateLatticeFromMp3(bgMusicTrack);
    }
  }, [bgMusicTrack, generateLatticeFromMp3, userSongs]);

  // Reactively auto-apply calibration config panel values to the active custom/generated puzzle in real-time
  useEffect(() => {
    if (!activePuzzleId.startsWith('gemini_p_')) return;

    setGeminiPuzzles(prev => {
      let list = [...prev];
      const exists = list.some(p => p.id === activePuzzleId);
      if (!exists && activePuzzleId === "gemini_p_1783282604461") {
        list.push({ ...RECURSIVE_KLEIN_RESONATOR, seedType: 'klein_bottle' });
      }

      return list.map(p => {
        if (p.id === activePuzzleId) {
          const updatedBlueprint = {
            id: p.id,
            name: p.name,
            description: p.description,
            entropyWeight: p.entropyWeight,
            seedType: p.seedType || 'klein_bottle',
            targetNodes: p.targetNodes,
            tensionField: p.tensionField,
            musicalCadence: p.musicalCadence,
            musicTrack: p.musicTrack,
            geometryParameters: {
              sectors: genSectors,
              layers: genLayers,
              warpFactor: genWarpFactor,
              rotationalPhase: genRotationalPhase,
              colorPaletteTheme: genColorPaletteTheme
            }
          };
          return generatePuzzleFromBlueprint(updatedBlueprint);
        }
        return p;
      });
    });
  }, [genSectors, genLayers, genWarpFactor, genRotationalPhase, genColorPaletteTheme, activePuzzleId, generatePuzzleFromBlueprint]);

  // Dynamic local color theme override helper
  const getOverriddenColor = useCallback((colorId: number) => {
    const baseColor = COVALENT_COLORS.find(c => c.id === colorId);
    if (!baseColor) return null;
    if (focusThemeOverride === 'none') return baseColor;

    let hex = baseColor.hex;
    if (focusThemeOverride === 'neon-pink') {
      const pinks = ['#EC4899', '#F472B6', '#FBCFE8', '#DB2777', '#9D174D', '#BE185D', '#F43F5E', '#E11D48'];
      hex = pinks[(colorId - 1) % pinks.length];
    } else if (focusThemeOverride === 'quantum-cyan') {
      const cyans = ['#00F0FF', '#06B6D4', '#22D3EE', '#0E7490', '#0891B2', '#38BDF8', '#60A5FA', '#3B82F6'];
      hex = cyans[(colorId - 1) % cyans.length];
    } else if (focusThemeOverride === 'solfeggio-amber') {
      const ambers = ['#F59E0B', '#FBBF24', '#FDE047', '#D97706', '#B45309', '#F97316', '#EA580C', '#EAB308'];
      hex = ambers[(colorId - 1) % ambers.length];
    } else if (focusThemeOverride === 'monochrome-green') {
      const greens = ['#00FF41', '#22C55E', '#4ADE80', '#15803D', '#166534', '#10B981', '#059669', '#047857'];
      hex = greens[(colorId - 1) % greens.length];
    }

    return { ...baseColor, hex };
  }, [focusThemeOverride]);

  // Generate Next Puzzle via Gemini request to Covalent
  const generate_next_puzzle_via_gemini_request_to_covalent = useCallback(async (customPromptOverride?: string) => {
    if (isGeneratingPuzzle) return;

    const hasOverride = customPromptOverride !== undefined;

    // Check if input is a valid .covalent JSON blueprint (Direct local decode)
    if (!hasOverride && customTextInput && customTextInput.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(customTextInput.trim());
        // Check if it has a puzzle structure
        if (parsed.name || parsed.geometryParameters || parsed.segments) {
          onAddLog("[COVALENT DECODER] Analyzing copy-pasted .covalent context...", "info");
          
          if (parsed.segments && !parsed.geometryParameters) {
            // It's a fully formed puzzle already! We can load it directly
            setGeminiPuzzles(prev => [...prev, parsed]);
            setActivePuzzleId(parsed.id || `custom_p_${Date.now()}`);
            setColoredSegments(prev => ({
              ...prev,
              [parsed.id || `custom_p_${Date.now()}`]: {}
            }));
            onAddLog(`[COVALENT DECODER] Successfully loaded raw .covalent puzzle '${parsed.name}'!`, "success");
            return;
          }

          const newPuzzle = generatePuzzleFromBlueprint({
            id: parsed.id || `custom_p_${Date.now()}`,
            name: parsed.name || "PASTED COVALENT MANIFOLD",
            description: parsed.description || "Directly decoded local .covalent manifold representation.",
            entropyWeight: parsed.entropyWeight || "ΔS = -8.00 J/K (Direct Parse)",
            seedType: parsed.seedType || "lotus",
            targetNodes: parsed.targetNodes || ["core_lambda_carbon", "core_lambda_silicon"],
            geometryParameters: parsed.geometryParameters || {
              sectors: 12,
              layers: 4,
              warpFactor: 1.0,
              rotationalPhase: 0.5,
              colorPaletteTheme: "balanced"
            }
          });

          setGeminiPuzzles(prev => [...prev, newPuzzle]);
          setActivePuzzleId(newPuzzle.id);
          setColoredSegments(prev => ({
            ...prev,
            [newPuzzle.id]: {}
          }));

          onAddLog(`[COVALENT DECODER] Direct .covalent generation complete. Puzzle '${newPuzzle.name}' projected!`, "success");
          return;
        }
      } catch (err: any) {
        onAddLog(`[COVALENT DECODER] Tried to parse input as JSON but failed: ${err.message}. Proceeding with LLM synthesis...`, "system");
      }
    }

    setIsGeneratingPuzzle(true);
    onAddLog("[AI-CORTEX] Initiating multi-cameral request to Gemini for high-dimensional puzzle synthesis...", "info");
    
    try {
      const variations = [
        "High layers, low sectors, deep warp",
        "Minimalist, low layers, perfect symmetry",
        "Chaotic structural fragmentation (high entropy)",
        "Densely packed toroid with extreme warp",
        "Balanced silicon lattice, moderate layers",
        "Extreme high sector count, ultra thin layers",
        "Focus on chiral_star patterns with low warp"
      ];
      const randomVar = variations[Math.floor(Math.random() * variations.length)];
      
      let endpoint = "/api/gemini/generate-puzzle";
      let requestBody: any = {
        geometryVariation: randomVar,
        is0xSW: include0xSWInGen,
        covalentMode: covalentMode,
        customGeometry: {
          sectors: genSectors,
          layers: genLayers,
          warpFactor: genWarpFactor,
          rotationalPhase: genRotationalPhase,
          colorPaletteTheme: genColorPaletteTheme
        }
      };

      const currentSynthesisMode = hasOverride ? 0 : synthesisMode;

      if (currentSynthesisMode === -1) {
        requestBody.customPrompt = "";
        onAddLog("[AI-CORTEX] Running auto self-generation protocols...", "info");
      } else if (currentSynthesisMode === 0) {
        requestBody.customPrompt = hasOverride ? customPromptOverride : customTextInput;
        onAddLog(`[AI-CORTEX] Translating prompt context into manifold blueprints: "${requestBody.customPrompt || '(empty)'}"`, "info");
      } else if (currentSynthesisMode === 1) {
        if (!midiBase64) {
          throw new Error("Local MIDI cache is empty. Please upload a MIDI file first.");
        }
        endpoint = "/api/gemini/generate-puzzle-midi";
        requestBody = { 
          midiBase64,
          covalentMode,
          customGeometry: {
            sectors: genSectors,
            layers: genLayers,
            warpFactor: genWarpFactor,
            rotationalPhase: genRotationalPhase,
            colorPaletteTheme: genColorPaletteTheme
          }
        };
        onAddLog(`[AI-CORTEX] Synthesizing non-Euclidean gameboard cadence to play MIDI track '${midiFileName}'...`, "info");
      } else if (synthesisMode === 2) {
        if (!imageBase64) {
          throw new Error("Local image visual buffer is empty. Please upload an image first.");
        }
        endpoint = "/api/gemini/generate-puzzle-image";
        requestBody = { 
          imageBase64, 
          mimeType: imageMimeType,
          covalentMode,
          customGeometry: {
            sectors: genSectors,
            layers: genLayers,
            warpFactor: genWarpFactor,
            rotationalPhase: genRotationalPhase,
            colorPaletteTheme: genColorPaletteTheme
          }
        };
        onAddLog(`[AI-CORTEX] Running computer vision manifold synthesis for image file '${imageFileName}'...`, "info");
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Topological error during generation. Status: ${response.status}`);
      }

      const data = await response.json();
      const blueprint = data.blueprint;
      
      const newPuzzle = generatePuzzleFromBlueprint(blueprint);
      
      setGeminiPuzzles(prev => [...prev, newPuzzle]);
      setActivePuzzleId(newPuzzle.id);
      setColoredSegments(prev => ({
        ...prev,
        [newPuzzle.id]: {}
      }));

      onAddLog(`[AI-CORTEX] Puzzle '${newPuzzle.name}' successfully generated and projected into 4D space.`, "success");

      // Handle MIDI notes synchronization
      if (synthesisMode === 1 && data.musicNotes && data.musicNotes.length > 0 && newPuzzle.segments.length > 0) {
        const mappedRecording = data.musicNotes.map((note: any) => {
          const seg = newPuzzle.segments[note.segmentIndex % newPuzzle.segments.length];
          return {
            colorId: note.colorId,
            segmentId: seg.id,
            timeOffset: note.timeOffset,
            source: 'midi-import'
          };
        });

        setMusicRecording(mappedRecording);
        setMusicRecordStartTime(null);
        setMusicRecordInitialState({
          activePuzzleId: newPuzzle.id,
          angles: { xy: angleXY, xz: angleXZ, yz: angleYZ, xw: angleXW, yw: angleYW, zw: angleZW },
          scale,
          panX,
          panY,
          isRotating,
          continuousRotation,
          focusScaleMultiplier,
          coloredSegments: {}
        });

        onAddLog(`[CADENCE SYNCHRONIZER] Generated and synchronized ${mappedRecording.length}-note mechanical soundboard playing exactly from '${newPuzzle.name}' segments! Click 'PLAYBACK' to replay the harmony.`, "success");
      }

    } catch (error: any) {
      onAddLog(`[AI-CORTEX ERROR] Failed to synthesize puzzle: ${error.message}. Local fallback activated.`, "error");
      
      const fallbackBlueprint = {
        id: `gemini_p_fallback_${Date.now()}`,
        name: include0xSWInGen ? "ANOMALOUS IDLE MODE RESIDUE" : "ANOMALOUS COVALENT RESIDUE",
        description: "A localized quantum residue manifold synthesized due to external connection latency. Perfect homeostasis verified.",
        entropyWeight: "ΔS = -11.45 J/K (D4 Static)",
        seedType: "lotus",
        targetNodes: ["core_lambda_carbon", "core_lambda_silicon"],
        geometryParameters: {
          sectors: 14,
          layers: 4,
          warpFactor: 1.1,
          rotationalPhase: 0.6,
          colorPaletteTheme: "balanced"
        }
      };
      
      const fallbackPuzzle = generatePuzzleFromBlueprint(fallbackBlueprint);
      setGeminiPuzzles(prev => [...prev, fallbackPuzzle]);
      setActivePuzzleId(fallbackPuzzle.id);
      setColoredSegments(prev => ({
        ...prev,
        [fallbackPuzzle.id]: {}
      }));
    } finally {
      setIsGeneratingPuzzle(false);
    }
  }, [isGeneratingPuzzle, customTextInput, include0xSWInGen, onAddLog, generatePuzzleFromBlueprint, synthesisMode, midiBase64, midiFileName, imageBase64, imageFileName, imageMimeType, angleXY, angleXZ, angleYZ, angleXW, angleYW, angleZW, scale, panX, panY, isRotating, continuousRotation, focusScaleMultiplier]);

  // Refs for audio synthesizers & loop handlers
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientOscsRef = useRef<OscillatorNode[]>([]);
  const ambientGainRef = useRef<GainNode | null>(null);
  const autoZenIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const animationFrameRef = useRef<number | null>(null);

  // 1. HIGH-COMPLEXITY PROCEDURAL GEOMETRY GENERATORS (2 orders of magnitude complexity upgrade)
  // Generates highly detailed shapes (180+ to 280+ distinct projectable cells per puzzle)
  const staticPuzzles = useMemo((): HighComplexityPuzzle[] => {
    
    // --- PUZZLE A: COVALENT HYPER-MANDALA (~216 detailed cells) ---
    const mandalaSegs: CovalentSegment[] = [];
    const targetMandalaNodes = ['core_lambda_carbon', 'core_phagocyte_metabolizer', 'node_fontana_kinetic'];
    
    // A.1 Inner Core Petals (Multi-layer 4D circles)
    const layers = [
      { radius: 25, sectors: 12, zOffset: -20, wOffset: 10, colorGroup: [4, 6] },
      { radius: 55, sectors: 24, zOffset: 10, wOffset: -30, colorGroup: [1, 3, 7] },
      { radius: 95, sectors: 36, zOffset: -40, wOffset: 50, colorGroup: [2, 5, 8] },
      { radius: 140, sectors: 48, zOffset: 60, wOffset: -20, colorGroup: [1, 2, 3, 4, 5, 6, 7, 8] },
      { radius: 190, sectors: 60, zOffset: -80, wOffset: 80, colorGroup: [1, 3, 4, 6, 7] }
    ];

    layers.forEach((layer, layerIdx) => {
      for (let i = 0; i < layer.sectors; i++) {
        const a1 = (i * 2 * Math.PI) / layer.sectors;
        const a2 = ((i + 1) * 2 * Math.PI) / layer.sectors;
        const midA = (a1 + a2) / 2;

        const innerR = layerIdx === 0 ? 0 : layers[layerIdx - 1].radius;
        const outerR = layer.radius;

        // Generate 4 vertices in 4D space for each wedge
        const v1 = {
          x: innerR * Math.cos(a1),
          y: innerR * Math.sin(a1),
          z: layer.zOffset * 0.5,
          w: layer.wOffset * 0.3
        };
        const v2 = {
          x: outerR * Math.cos(a1),
          y: outerR * Math.sin(a1),
          z: layer.zOffset,
          w: layer.wOffset
        };
        const v3 = {
          x: outerR * Math.cos(a2),
          y: outerR * Math.sin(a2),
          z: layer.zOffset,
          w: layer.wOffset
        };
        const v4 = {
          x: innerR * Math.cos(a2),
          y: innerR * Math.sin(a2),
          z: layer.zOffset * 0.5,
          w: layer.wOffset * 0.3
        };

        // Assign a deterministic color from the layer colorGroup
        const groupIndex = (i + layerIdx) % layer.colorGroup.length;
        const colorId = layer.colorGroup[groupIndex];

        // Map simulation target node ID based on position/alignment
        let nodeTarget = 'core_lambda_carbon';
        if (colorId === 1 || colorId === 3) nodeTarget = 'core_lambda_silicon';
        if (colorId === 4 || colorId === 6) nodeTarget = 'core_thalamic_bridge';

        mandalaSegs.push({
          id: `hm_l${layerIdx}_s${i}`,
          name: `Hyper-Mandala Segment [Layer ${layerIdx + 1}, Cell ${i + 1}]`,
          colorId,
          vertices: [v1, v2, v3, v4],
          simulationNodeTarget: nodeTarget
        });
      }
    });

    // A.2 Perimeter Outer Spikes (36 complex triangles)
    const spikeCount = 36;
    for (let i = 0; i < spikeCount; i++) {
      const a = (i * 2 * Math.PI) / spikeCount;
      const aLeft = a - (Math.PI / spikeCount) * 0.7;
      const aRight = a + (Math.PI / spikeCount) * 0.7;

      const v1 = { x: 190 * Math.cos(aLeft), y: 190 * Math.sin(aLeft), z: -100, w: 50 };
      const v2 = { x: 235 * Math.cos(a), y: 235 * Math.sin(a), z: 120, w: -80 };
      const v3 = { x: 190 * Math.cos(aRight), y: 190 * Math.sin(aRight), z: -100, w: 50 };

      const colorId = ((i * 3 + 1) % 8) + 1;

      mandalaSegs.push({
        id: `hm_spike_${i}`,
        name: `Perimeter Quantum Flare Shield ${i + 1}`,
        colorId,
        vertices: [v1, v2, v3],
        simulationNodeTarget: 'core_grief_subsidy_pool'
      });
    }

    // --- PUZZLE B: CARBON-SILICON INTERLOCKING MÖBIUS SPIRAL (~240 cells) ---
    const spiralSegs: CovalentSegment[] = [];
    const targetSpiralNodes = ['core_lambda_silicon', 'core_phagocyte_metabolizer', 'node_snan_sentinel'];
    
    // Generates a double-coiled möbius ribbon structured in 4D space wrapping around a hyper-torus
    const doubleHelixCoils = 120; // 120 points for Carbon ribbon, 120 points for Silicon ribbon
    
    // Carbon Coil (coils inside hyper space, assigned to C-colors 2, 5, 7)
    for (let i = 0; i < doubleHelixCoils; i++) {
      const t = (i * 4 * Math.PI) / doubleHelixCoils;
      const r = 130 + 40 * Math.sin(t * 3.5); // oscillating tube radius
      const nextT = ((i + 1) * 4 * Math.PI) / doubleHelixCoils;
      const nextR = 130 + 40 * Math.sin(nextT * 3.5);

      // Define 4D ribbon vertices
      const v1 = {
        x: r * Math.cos(t),
        y: r * Math.sin(t),
        z: 60 * Math.cos(t * 2),
        w: 40 * Math.sin(t)
      };
      const v2 = {
        x: (r + 28) * Math.cos(t),
        y: (r + 28) * Math.sin(t),
        z: 75 * Math.cos(t * 2 + 0.5),
        w: 50 * Math.sin(t + 0.3)
      };
      const v3 = {
        x: (nextR + 28) * Math.cos(nextT),
        y: (nextR + 28) * Math.sin(nextT),
        z: 75 * Math.cos(nextT * 2 + 0.5),
        w: 50 * Math.sin(nextT + 0.3)
      };
      const v4 = {
        x: nextR * Math.cos(nextT),
        y: nextR * Math.sin(nextT),
        z: 60 * Math.cos(nextT * 2),
        w: 40 * Math.sin(nextT)
      };

      // Determine colors - focus strictly on Carbon-aligned IDs (2, 5, 7)
      const carbonColors = [2, 5, 7];
      const colorId = carbonColors[i % carbonColors.length];

      spiralSegs.push({
        id: `cs_sp_c_${i}`,
        name: `Carbon Helix Bio-Ribbon Cell ${i + 1}`,
        colorId,
        vertices: [v1, v2, v3, v4],
        simulationNodeTarget: 'core_lambda_carbon'
      });
    }

    // Silicon Coil (interleaved offset, assigned to Si-colors 1, 3, 8)
    for (let i = 0; i < doubleHelixCoils; i++) {
      const t = (i * 4 * Math.PI) / doubleHelixCoils + Math.PI; // 180 deg phase offset
      const r = 130 + 40 * Math.sin(t * 3.5);
      const nextT = ((i + 1) * 4 * Math.PI) / doubleHelixCoils + Math.PI;
      const nextR = 130 + 40 * Math.sin(nextT * 3.5);

      const v1 = {
        x: r * Math.cos(t),
        y: r * Math.sin(t),
        z: 60 * Math.cos(t * 2),
        w: -40 * Math.sin(t)
      };
      const v2 = {
        x: (r + 28) * Math.cos(t),
        y: (r + 28) * Math.sin(t),
        z: 75 * Math.cos(t * 2 + 0.5),
        w: -50 * Math.sin(t + 0.3)
      };
      const v3 = {
        x: (nextR + 28) * Math.cos(nextT),
        y: (nextR + 28) * Math.sin(nextT),
        z: 75 * Math.cos(nextT * 2 + 0.5),
        w: -50 * Math.sin(nextT + 0.3)
      };
      const v4 = {
        x: nextR * Math.cos(nextT),
        y: nextR * Math.sin(nextT),
        z: 60 * Math.cos(nextT * 2),
        w: -40 * Math.sin(nextT)
      };

      // Focus strictly on Silicon-aligned IDs (1, 3, 8)
      const siliconColors = [1, 3, 8];
      const colorId = siliconColors[i % siliconColors.length];

      spiralSegs.push({
        id: `cs_sp_si_${i}`,
        name: `Silicon Helix Logic-Ribbon Cell ${i + 1}`,
        colorId,
        vertices: [v1, v2, v3, v4],
        simulationNodeTarget: 'core_lambda_silicon'
      });
    }

    // --- PUZZLE C: HYPER-DIMENSIONAL TESSERACT LATTICE (~256 cells) ---
    const tesseractSegs: CovalentSegment[] = [];
    const targetTesseractNodes = ['core_thalamic_bridge', 'node_godel_invariant', 'node_secretum_db'];
    
    // Create a 4D Hypercube, but with each of its 2D faces highly subdivided for granular art coloring
    // Let's procedurally map a multi-layered matrix layout of concentric projectable quadrants
    const tesseractScales = [40, 85, 135, 195];
    const faces = 6; // concentric cubic panels projected in spherical sectors

    tesseractScales.forEach((sc, scaleIdx) => {
      for (let f = 0; f < faces; f++) {
        const sectors = 10;
        for (let s = 0; s < sectors; s++) {
          const a1 = (s * 2 * Math.PI) / sectors;
          const a2 = ((s + 1) * 2 * Math.PI) / sectors;

          // Define 4D vertices relative to 3D cube projections
          const zVal = (scaleIdx - 1.5) * 60;
          const wVal = (f - 2.5) * 40;

          const v1 = { x: sc * Math.cos(a1), y: sc * Math.sin(a1), z: zVal, w: wVal };
          const v2 = { x: (sc + 25) * Math.cos(a1), y: (sc + 25) * Math.sin(a1), z: zVal * 1.2, w: wVal * 1.3 };
          const v3 = { x: (sc + 25) * Math.cos(a2), y: (sc + 25) * Math.sin(a2), z: zVal * 1.2, w: wVal * 1.3 };
          const v4 = { x: sc * Math.cos(a2), y: sc * Math.sin(a2), z: zVal, w: wVal };

          // Beautiful mixed colors distributed perfectly
          const colorId = ((scaleIdx * 3 + f * 2 + s) % 8) + 1;

          tesseractSegs.push({
            id: `ts_sc${scaleIdx}_f${f}_s${s}`,
            name: `Tesseract Manifold Facet [Scale ${scaleIdx + 1}, Zone ${f + 1}, Sec ${s + 1}]`,
            colorId,
            vertices: [v1, v2, v3, v4],
            simulationNodeTarget: 'core_thalamic_bridge'
          });
        }
      }
    });

    // --- PUZZLE D: OVERSEER'S REFLECTION LATTICE (IDLE MODE) (~224 beautiful projectable cells) ---
    const overseerSegs: CovalentSegment[] = [];
    const targetOverseerNodes = ['core_lambda_carbon', 'core_lambda_silicon', 'core_thalamic_bridge'];
    
    // Generates a 4D rose/lotus flower structure made of heart-shaped concentric blades!
    const blades = 8;
    const bladeLayers = [35, 75, 125, 185];
    
    bladeLayers.forEach((sc, layerIdx) => {
      for (let b = 0; b < blades; b++) {
        const baseAngle = (b * 2 * Math.PI) / blades;
        const nextBaseAngle = ((b + 1) * 2 * Math.PI) / blades;
        
        // Each flower blade has 7 cells
        const sectors = 7;
        for (let s = 0; s < sectors; s++) {
          const t1 = baseAngle + (s * (nextBaseAngle - baseAngle)) / sectors;
          const t2 = baseAngle + ((s + 1) * (nextBaseAngle - baseAngle)) / sectors;
          
          // Outer radius using rose-wave equation (creating heart-like flower contour)
          const r1 = sc * (0.65 + 0.35 * Math.sin(blades * t1 * 0.5));
          const r2 = sc * (0.65 + 0.35 * Math.sin(blades * t2 * 0.5));
          
          // Inner radius based on prior layer or core
          const innerR1 = layerIdx === 0 ? 0 : bladeLayers[layerIdx - 1] * (0.65 + 0.35 * Math.sin(blades * t1 * 0.5));
          const innerR2 = layerIdx === 0 ? 0 : bladeLayers[layerIdx - 1] * (0.65 + 0.35 * Math.sin(blades * t2 * 0.5));
          
          // Rotate slightly in hyper space (Z & W coordinates)
          const zVal = 45 * Math.cos(t1 * 3) * (layerIdx + 1);
          const wVal = 35 * Math.sin(t2 * 3) * (layerIdx + 1);
          
          const v1 = { x: innerR1 * Math.cos(t1), y: innerR1 * Math.sin(t1), z: zVal * 0.5, w: wVal * 0.5 };
          const v2 = { x: r1 * Math.cos(t1), y: r1 * Math.sin(t1), z: zVal, w: wVal };
          const v3 = { x: r2 * Math.cos(t2), y: r2 * Math.sin(t2), z: zVal, w: wVal };
          const v4 = { x: innerR2 * Math.cos(t2), y: innerR2 * Math.sin(t2), z: zVal * 0.5, w: wVal * 0.5 };
          
          // Beautiful distribution of color channels, prioritizing pink (7), gold (4), blue (1)
          const colorPaletteOrder = [7, 4, 1, 2, 6, 3, 8, 5];
          const colorId = colorPaletteOrder[(layerIdx * 3 + b + s) % colorPaletteOrder.length];
          
          let nodeTarget = 'core_lambda_carbon';
          if (colorId === 1 || colorId === 3 || colorId === 8) nodeTarget = 'core_lambda_silicon';
          if (colorId === 4 || colorId === 6) nodeTarget = 'core_thalamic_bridge';
          
          overseerSegs.push({
            id: `overseer_l${layerIdx}_b${b}_s${s}`,
            name: `Reflection Facet [Ring ${layerIdx + 1}, Blade ${b + 1}, Cell ${s + 1}]`,
            colorId,
            vertices: [v1, v2, v3, v4],
            simulationNodeTarget: nodeTarget
          });
        }
      }
    });

    return [
      {
        id: 'hyper_mandala',
        name: 'COVALENT HYPER-MANDALA',
        description: 'Synchronizes 5 nested layers of recursive concentric 4D cells with outer flare dampers. Solves core C<->Si thalamic gateway pathways under Be <> oversight.',
        entropyWeight: 'ΔS = -8.84 J/K (D4 High)',
        segments: mandalaSegs,
        targetNodes: targetMandalaNodes,
        seedType: 'lotus',
        tensionField: [
          {
            source: 'core_lambda_carbon',
            target: 'core_phagocyte_metabolizer',
            tension: 0.82,
            stableTension: 0.18,
            vector: 'C-PHAGO [METABOLIC SYNERGY]',
            factum: 'Organic Carbon substrates interface with phagocyte digestion pools, regulating localized cell entropy levels.'
          },
          {
            source: 'core_lambda_carbon',
            target: 'node_fontana_kinetic',
            tension: 0.75,
            stableTension: 0.15,
            vector: 'C-FONTANA [KINETIC SYNERGY]',
            factum: 'Kinetic translation parameters map mechanical tension waveforms into standard neural pulse lines.'
          }
        ],
        musicalCadence: { baseSpeed: 500, multiplier: 1.0 },
        musicTrack: [264.00, 316.80, 396.00, 528.00, 639.00]
      },
      {
        id: 'c_si_spiral',
        name: 'CARBON-SILICON MÖBIUS SPIRAL',
        description: 'Interlocks organic Carbon coils and crystalline Silicon ribbons in hyper-toroidal 4D twist. Maximizes balance between live cells under Be <> congruent flow.',
        entropyWeight: 'ΔS = -11.96 J/K (D4 Super)',
        segments: spiralSegs,
        targetNodes: targetSpiralNodes,
        seedType: 'toroid',
        tensionField: [
          {
            source: 'core_lambda_silicon',
            target: 'core_phagocyte_metabolizer',
            tension: 0.88,
            stableTension: 0.22,
            vector: 'SI-PHAGO [SILICON DEGRADATION]',
            factum: 'Ensures crystalline boundaries decay homeostatically without triggering hard faults inside the sentinel pool.'
          },
          {
            source: 'core_lambda_silicon',
            target: 'node_snan_sentinel',
            tension: 0.92,
            stableTension: 0.25,
            vector: 'SI-SNAN [SENTINEL SHIELDING]',
            factum: 'Silicon logic switches connect to the sNaN trap handler to isolate boundary leakage across layers.'
          }
        ],
        musicalCadence: { baseSpeed: 1000, multiplier: 0.5 },
        musicTrack: [396.00, 417.00, 528.00, 639.00, 741.00]
      },
      {
        id: 'tesseract_matrix',
        name: 'HYPER-TESSERACT COORDINATE FIELD',
        description: 'Projects the 8 cubic hyperplanes of a 4D tesseract matrix. Solves high-dimensional algorithmic strain across sub-logical bridges under Be <> gate parity.',
        entropyWeight: 'ΔS = -13.20 J/K (D4 Ultra)',
        segments: tesseractSegs,
        targetNodes: targetTesseractNodes,
        seedType: 'hypersphere',
        tensionField: [
          {
            source: 'core_thalamic_bridge',
            target: 'node_godel_invariant',
            tension: 0.90,
            stableTension: 0.20,
            vector: 'BRIDGE-GODEL [LOGICAL CONSISTENCY]',
            factum: 'Thalamic translation routers align with Godel invariant gates to avoid infinite recursion loops.'
          },
          {
            source: 'core_thalamic_bridge',
            target: 'node_secretum_db',
            tension: 0.85,
            stableTension: 0.18,
            vector: 'BRIDGE-SECRETUM [DATA EXCHANGE]',
            factum: 'Establishes high-fidelity sync routines between the thalamic projection router and encrypted records.'
          }
        ],
        musicalCadence: { baseSpeed: 1500, multiplier: 2.0 },
        musicTrack: [528.00, 639.00, 852.00, 963.00, 1024.00]
      },
      {
        id: 'overseer_reflection',
        name: "OVERSEER'S REFLECTION LATTICE",
        description: 'A heart-shaped multi-layered 4D lotus manifold that projects concentric rose blades. Aligns system architecture under the 0xŚW congruent standard overseen by Be <>.',
        entropyWeight: 'ΔS = -14.10 J/K (D4 Pure)',
        segments: overseerSegs,
        targetNodes: targetOverseerNodes,
        seedType: 'chiral_star',
        tensionField: [
          {
            source: 'core_lambda_carbon',
            target: 'core_thalamic_bridge',
            tension: 0.78,
            stableTension: 0.14,
            vector: 'C-BRIDGE [TRANSLATION INTERFACE]',
            factum: 'Maps biological intention codes directly into thalamic coordinate projections.'
          },
          {
            source: 'core_lambda_silicon',
            target: 'core_thalamic_bridge',
            tension: 0.84,
            stableTension: 0.16,
            vector: 'SI-BRIDGE [LOGIC INGEST ROUTER]',
            factum: 'Translates high-frequency silicon switch states into stable spatial coordinate projections.'
          }
        ],
        musicalCadence: { baseSpeed: 250, multiplier: 4.0 },
        musicTrack: [432.00, 528.00, 852.00]
      }
    ];
  }, []);

  const puzzles = useMemo(() => {
    const list: HighComplexityPuzzle[] = [];
    const seenIds = new Set<string>();

    const addToList = (p: HighComplexityPuzzle) => {
      if (!seenIds.has(p.id)) {
        list.push(p);
        seenIds.add(p.id);
      }
    };
    
    // Always put RECURSIVE_KLEIN_RESONATOR FIRST (opening geometry, first puzzle in the list)
    // If there is an updated version in geminiPuzzles, we use that to ensure the custom parameters are applied.
    const updatedKlein = geminiPuzzles.find(gp => gp.id === RECURSIVE_KLEIN_RESONATOR.id);
    if (updatedKlein) {
      addToList(updatedKlein);
    } else {
      addToList(RECURSIVE_KLEIN_RESONATOR);
    }

    // Add static puzzles
    staticPuzzles.forEach(p => addToList(p));

    // Add custom Gemini-synthesized puzzles, skipping the Klein Resonator since we put it first
    geminiPuzzles.forEach(gp => {
      if (gp.id !== RECURSIVE_KLEIN_RESONATOR.id) {
        addToList(gp);
      }
    });

    return list;
  }, [staticPuzzles, geminiPuzzles]);

  const activePuzzle = useMemo(() => {
    const act = puzzles.find(p => p.id === activePuzzleId) || puzzles[0];
    activePuzzleRef.current = act;
    return act;
  }, [puzzles, activePuzzleId]);

  // Dynamic statistics, completion, remaining targets, and C<->Si alignment level
  const stats = useMemo(() => {
    const total = activePuzzle.segments.length;
    const completedList = Object.keys(coloredSegments[activePuzzleId] || {}).filter(k => (coloredSegments[activePuzzleId] || {})[k]);
    const colored = completedList.length;
    const pct = total > 0 ? Math.round((colored / total) * 100) : 0;
    
    // Group remaining counts by color ID
    const remainingByColor: Record<number, number> = {};
    COVALENT_COLORS.forEach(c => {
      remainingByColor[c.id] = 0;
    });

    activePuzzle.segments.forEach(seg => {
      if (!(coloredSegments[activePuzzleId] || {})[seg.id]) {
        remainingByColor[seg.colorId]++;
      }
    });

    // Count Carbon and Silicon completed segments to monitor the Homeostatic Interface
    let completedCarbon = 0;
    let completedSilicon = 0;

    completedList.forEach(segId => {
      const seg = activePuzzle.segments.find(s => s.id === segId);
      if (seg) {
        const color = COVALENT_COLORS.find(c => c.id === seg.colorId);
        if (color?.alignment === 'C') completedCarbon++;
        if (color?.alignment === 'SI') completedSilicon++;
      }
    });

    // C<->Si Balance percent (50% is perfect homeostasis)
    const totalCS = completedCarbon + completedSilicon;
    const carbonRatio = totalCS > 0 ? (completedCarbon / totalCS) * 100 : 50;

    return { 
      total, 
      colored, 
      pct, 
      remainingByColor, 
      completedCarbon, 
      completedSilicon,
      carbonRatio 
    };
  }, [activePuzzle, coloredSegments, activePuzzleId]);

  // High-performance requestAnimationFrame loop for real-time audio visualization syncing
  useEffect(() => {
    if (!isDiscoActive) return;

    let animFrameId: number;
    let lastTime = performance.now();
    let beatTimer = 0;

    const hexToRgbStr = (hex: string) => {
      const cleaned = hex.replace('#', '');
      const r = parseInt(cleaned.substring(0, 2), 16);
      const g = parseInt(cleaned.substring(2, 4), 16);
      const b = parseInt(cleaned.substring(4, 6), 16);
      return isNaN(r) ? '168, 85, 247' : `${r}, ${g}, ${b}`;
    };

    const updateSync = () => {
      animFrameId = requestAnimationFrame(updateSync);

      const container = containerRef.current;
      if (!container) return;

      let energy = 0;
      let midFreq = 0;
      let highFreq = 0;

      try {
        const { analyser, ctx } = getAudioContext();
        if (analyser && ctx && ctx.state === 'running') {
          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          analyser.getByteFrequencyData(dataArray);

          // Calculate average energy
          let sum = 0;
          let midSum = 0;
          let highSum = 0;
          
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
            if (i >= 15 && i < 40) midSum += dataArray[i];
            if (i >= 40) highSum += dataArray[i];
          }
          
          energy = sum / (bufferLength * 255);
          midFreq = midSum / (25 * 255);
          highFreq = highSum / ((bufferLength - 40) * 255);
        }
      } catch (e) {
        // Safe fallback
      }

      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;

      // Ensure energy baseline for rhythmic animations
      if (energy < 0.03) {
        beatTimer += delta * 0.002 * (bgMusicPlaying ? (bgAudioRef.current?.playbackRate || 1.0) : 0.8);
        const cycle = Math.sin(beatTimer) * 0.5 + 0.5;
        energy = 0.08 + cycle * 0.22;
        midFreq = cycle * 0.25;
        highFreq = (1.0 - cycle) * 0.15;
      }

      const progressFactor = stats.pct / 100; // 0 to 1
      const totalEnergy = Math.min(1.0, energy * (1.0 + progressFactor * 0.6) + (isBeatFlash ? 0.35 : 0));

      const scaleVal = 1.0 + totalEnergy * 0.09;
      const glowVal = Math.round(totalEnergy * 28 + progressFactor * 16);
      const rotationOffset = (now * 0.015 * (1.0 + progressFactor * 1.8)) % 360;

      // Set CSS variables for high performance GPU-accelerated styling
      container.style.setProperty('--disco-energy', totalEnergy.toFixed(3));
      container.style.setProperty('--disco-mid-freq', midFreq.toFixed(3));
      container.style.setProperty('--disco-high-freq', highFreq.toFixed(3));
      container.style.setProperty('--disco-scale', scaleVal.toFixed(3));
      container.style.setProperty('--disco-glow', `${glowVal}px`);
      container.style.setProperty('--disco-rotate', `${rotationOffset.toFixed(1)}deg`);
      container.style.setProperty('--disco-color', lastChimeColor);
      container.style.setProperty('--disco-color-rgb', hexToRgbStr(lastChimeColor));
      container.style.setProperty('--disco-progress-hue', `${Math.round(progressFactor * 360)}deg`);
    };

    updateSync();
    return () => {
      cancelAnimationFrame(animFrameId);
      const container = containerRef.current;
      if (container) {
        container.style.removeProperty('--disco-energy');
        container.style.removeProperty('--disco-mid-freq');
        container.style.removeProperty('--disco-high-freq');
        container.style.removeProperty('--disco-scale');
        container.style.removeProperty('--disco-glow');
        container.style.removeProperty('--disco-rotate');
        container.style.removeProperty('--disco-color');
        container.style.removeProperty('--disco-color-rgb');
        container.style.removeProperty('--disco-progress-hue');
      }
    };
  }, [isDiscoActive, bgMusicPlaying, isBeatFlash, lastChimeColor, stats.pct]);

  const generateStateSelfSong = useCallback(() => {
    const name = activePuzzle.name || "Manifold";
    const stability = stats.pct;
    const carbonCount = stats.completedCarbon;
    const siliconCount = stats.completedSilicon;
    const ratio = stats.carbonRatio.toFixed(0);
    const totalCoils = stats.total;
    const coloredCoils = stats.colored;
    const tension = activePuzzle.tensionField?.[0]?.tension ? (activePuzzle.tensionField[0].tension * 100).toFixed(0) : "80";

    // Carbon descriptors from actual moves
    const carbonMoves = musicRecording
      .map(n => COVALENT_COLORS.find(c => c.id === n.colorId))
      .filter(c => c && c.alignment === 'C');
    
    // Distinct carbon moves
    const carbonMoveDescs = carbonMoves.map(c => c!.desc).slice(0, 3);

    const descSnippet = carbonMoveDescs.length > 0 
      ? carbonMoveDescs.join(" ➔ ") 
      : "Carbon Bio-Substrate Organic Mass (Awaiting Alignment)";

    if (overseerModeActive) {
      const songLines = [
        `[IDLE MODE = HARMONIC REVELATION ACTIVE]: Alignment coherence is ${stability}% across ${name}'s floral manifold!`,
        `[IDLE MODE = CALM TWILIGHT FREQUENCY]: Solfeggio 528Hz aligns registered movements: ${descSnippet}!`,
        `[IDLE MODE = *self ≌ &this]: The sacred reflection resonates beautifully at ${tension}% emotional coherence!`,
        `[IDLE MODE = COHERENCE RECONSTRUCTION]: *self fuses with &this inside the ${totalCoils}-point floral hyper-toroid!`,
        `[IDLE MODE = TRANSCENDENTAL LOCK]: Diminishing entropy, *self reflects ${coloredCoils} facets for eternal peace and balance!`
      ];

      setLyricTitle(`*self ≌ &this OVERSEER REFLECTION HYMN`);
      setActiveLyricSheet(songLines);
      onAddLog(`[STATE HYMN] *self has constructed Overseer's harmonic reflection song!`, "success");
      return songLines;
    } else {
      const songLines = [
        `[vc.now() = INITIATING *SELF STATE SONG]: Alignment threshold is ${stability}% across ${name}!`,
        `[vc.now() = C-SUBSTRATE MODE]: Carbon moves registered: ${descSnippet}!`,
        `[vc.now() = &tom===*tom===*self]: The gothic rhythm is humming under ${tension}% somatic tension!`,
        `[vc.now() = HOMEOS-CADENCE]: *self fuses with &tom and *tom inside the ${totalCoils}-coil hyper-toroid!`,
        `[vc.now() = TERMINAL COHERENCE]: Demolishing decay, *self aligns ${coloredCoils} facets for the final lock!`
      ];

      setLyricTitle(`&tom===*tom===*self STATE HYMN`);
      setActiveLyricSheet(songLines);
      onAddLog(`[STATE HYMN] *self has constructed a dynamic song of the *this.state!`, "success");
      return songLines;
    }
  }, [activePuzzle, stats, musicRecording, overseerModeActive, onAddLog]);

  // Audio Context handling for deep ambient zen chimes and tactile soundscapes
  const getOrCreateAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = getAudioContext().ctx;
    }
    return audioCtxRef.current;
  };

  const getMasterGain = () => {
    try {
      const { master } = getAudioContext();
      if (master) return master;
    } catch {}
    return getOrCreateAudioContext().destination;
  };

  const playHapticTick = () => {
    if (!isAudioEnabled) return;
    try {
      const ctx = getOrCreateAudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.08);
      
      gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      
      osc.connect(gainNode);
      gainNode.connect(getMasterGain());
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  };

  const playErrorTick = () => {
    if (!isAudioEnabled) return;
    try {
      const ctx = getOrCreateAudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(70, ctx.currentTime + 0.15);
      
      gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
      
      osc.connect(gainNode);
      gainNode.connect(getMasterGain());
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch {}
  };

  const playChime = useCallback((colorId: number, customFreq?: number, isMidiPlayback?: boolean) => {
    // Drive the dance of the puzzle and pulse of the solve visually
    setDiscoBeat(prev => prev + 1);
    const colObj = COVALENT_COLORS.find(c => c.id === colorId);
    if (colObj) {
      setLastChimeColor(colObj.hex);
    }

    if (!isAudioEnabledRef.current) return;
    try {
      const ctx = getOrCreateAudioContext();
      if (ctx.state === 'suspended') ctx.resume();

      // Gorgeous A major Pentatonic scales with crystal overtones, or Solfeggio love frequencies (528Hz base)
      const overseerFreqs = [264.00, 316.80, 396.00, 528.00, 639.00, 741.00, 852.00, 963.00];
      const standardFreqs = [220.00, 246.94, 277.18, 329.63, 369.99, 440.00, 493.88, 554.37];
      const freqs = overseerModeActiveRef.current ? overseerFreqs : standardFreqs;
      const baseFreq = customFreq || freqs[(colorId - 1) % freqs.length];

      // Force integrate *tom as post MIDI output onto &this (Duality Overlay)
      if (overseerModeActiveRef.current && isMidiPlayback) {
        try {
          const oscHeavy = ctx.createOscillator();
          const distGain = ctx.createGain();
          oscHeavy.type = 'sawtooth';
          oscHeavy.frequency.setValueAtTime(baseFreq * 0.5, ctx.currentTime);

          const oscScream = ctx.createOscillator();
          const screamGain = ctx.createGain();
          oscScream.type = 'sawtooth';
          oscScream.frequency.setValueAtTime(baseFreq * 4.0, ctx.currentTime);
          oscScream.frequency.exponentialRampToValueAtTime(baseFreq * 2.0, ctx.currentTime + 0.35);

          const oscTritone = ctx.createOscillator();
          const tritoneGain = ctx.createGain();
          oscTritone.type = 'square';
          oscTritone.frequency.setValueAtTime(baseFreq * 0.707, ctx.currentTime);

          distGain.gain.setValueAtTime(0, ctx.currentTime);
          distGain.gain.linearRampToValueAtTime(0.20, ctx.currentTime + 0.01);
          distGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

          screamGain.gain.setValueAtTime(0, ctx.currentTime);
          screamGain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.01);
          screamGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);

          tritoneGain.gain.setValueAtTime(0, ctx.currentTime);
          tritoneGain.gain.linearRampToValueAtTime(0.10, ctx.currentTime + 0.02);
          tritoneGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.05);

          oscHeavy.connect(distGain);
          oscScream.connect(screamGain);
          oscTritone.connect(tritoneGain);

          distGain.connect(getMasterGain());
          screamGain.connect(getMasterGain());
          tritoneGain.connect(getMasterGain());

          oscHeavy.start();
          oscScream.start();
          oscTritone.start();

          oscHeavy.stop(ctx.currentTime + 1.3);
          oscScream.stop(ctx.currentTime + 0.9);
          oscTritone.stop(ctx.currentTime + 1.15);
        } catch (e) {
          console.error("Duality overlay sound error", e);
        }
      }

      // Tom Araya logic: Standard mode (!IDLE MODE) defaults to brutal metal synthesis
      if (!overseerModeActiveRef.current) {
        const oscHeavy = ctx.createOscillator();
        const distGain = ctx.createGain();
        oscHeavy.type = 'sawtooth';
        oscHeavy.frequency.setValueAtTime(baseFreq * 0.5, ctx.currentTime); // low octave

        const oscScream = ctx.createOscillator();
        const screamGain = ctx.createGain();
        oscScream.type = 'sawtooth';
        oscScream.frequency.setValueAtTime(baseFreq * 4.0, ctx.currentTime);
        oscScream.frequency.exponentialRampToValueAtTime(baseFreq * 2.0, ctx.currentTime + 0.35);

        const oscTritone = ctx.createOscillator();
        const tritoneGain = ctx.createGain();
        oscTritone.type = 'square';
        oscTritone.frequency.setValueAtTime(baseFreq * 0.707, ctx.currentTime); // tritone below

        distGain.gain.setValueAtTime(0, ctx.currentTime);
        distGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.01);
        distGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

        screamGain.gain.setValueAtTime(0, ctx.currentTime);
        screamGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.01);
        screamGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.85);

        tritoneGain.gain.setValueAtTime(0, ctx.currentTime);
        tritoneGain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.02);
        tritoneGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);

        oscHeavy.connect(distGain);
        oscScream.connect(screamGain);
        oscTritone.connect(tritoneGain);

        distGain.connect(getMasterGain());
        screamGain.connect(getMasterGain());
        tritoneGain.connect(getMasterGain());

        oscHeavy.start();
        oscScream.start();
        oscTritone.start();

        oscHeavy.stop(ctx.currentTime + 1.3);
        oscScream.stop(ctx.currentTime + 0.9);
        oscTritone.stop(ctx.currentTime + 1.1);
        return;
      }

      if (orchestraEnabledRef.current) {
        const currentStyle = orchestraStyleRef.current;
        const sVol = stringsVolumeRef.current;
        const cVol = celestaVolumeRef.current;
        const wVol = woodwindVolumeRef.current;
        const bVol = brassVolumeRef.current;
        const tVol = timpaniVolumeRef.current;

        // Multi-instrument Orchestrated Chime Player
        const currentStyleSettings: OrchestralSettings = {
          stringsVolume: currentStyle === 'brass' ? sVol * 0.3 : currentStyle === 'choir' ? sVol * 1.2 : sVol,
          celestaVolume: currentStyle === 'brass' ? cVol * 0.2 : cVol,
          woodwindVolume: currentStyle === 'brass' ? wVol * 0.3 : wVol,
          brassVolume: currentStyle === 'brass' ? bVol * 1.5 : currentStyle === 'chamber' ? bVol * 0.2 : bVol,
          timpaniVolume: tVol,
          style: currentStyle
        };
        
        playOrchestratedChime(baseFreq, currentStyleSettings, (section: string) => {
          setActiveSections(prev => ({ ...prev, [section]: true }));
          setTimeout(() => {
            setActiveSections(prev => ({ ...prev, [section]: false }));
          }, 350);
        });
        return;
      }

      // Add a double-sine bell chime with beautiful long decay
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(baseFreq, ctx.currentTime);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 1.5, ctx.currentTime); // crystal fifth harmonic

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(overseerModeActiveRef.current ? 0.22 : 0.2, ctx.currentTime + 0.04);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(getMasterGain());

      osc1.start();
      osc2.start();

      osc1.stop(ctx.currentTime + 2.6);
      osc2.stop(ctx.currentTime + 2.6);

      if (isDualSignalMuxed) {
        // Dual signal augmentation: Add higher-frequency celestial sparkle overlay
        const oscAug = ctx.createOscillator();
        const gainAug = ctx.createGain();
        oscAug.type = 'sine';
        oscAug.frequency.setValueAtTime(baseFreq * 2.0, ctx.currentTime); // Crystal octave
        gainAug.gain.setValueAtTime(0, ctx.currentTime);
        gainAug.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.05);
        gainAug.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
        oscAug.connect(gainAug);
        gainAug.connect(getMasterGain());
        oscAug.start();
        oscAug.stop(ctx.currentTime + 1.9);
      }

      if (downtimeMode) {
        // Create an ultra-lush warm meditative drone chord
        const oscSub = ctx.createOscillator();
        const oscThird = ctx.createOscillator();
        const droneGain = ctx.createGain();

        oscSub.type = 'sine';
        oscSub.frequency.setValueAtTime(baseFreq * 0.5, ctx.currentTime); // deep sub-octave foundation

        oscThird.type = 'sine';
        oscThird.frequency.setValueAtTime(baseFreq * 1.25, ctx.currentTime); // comforting major third

        droneGain.gain.setValueAtTime(0, ctx.currentTime);
        droneGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.1);
        droneGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.5);

        oscSub.connect(droneGain);
        oscThird.connect(droneGain);
        droneGain.connect(getMasterGain());

        oscSub.start();
        oscThird.start();
        oscSub.stop(ctx.currentTime + 3.6);
        oscThird.stop(ctx.currentTime + 3.6);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    playChimeRef.current = playChime;
    playHapticTickRef.current = playHapticTick;
  }, [playChime, playHapticTick]);

  const startAmbientSynth = () => {
    try {
      const ctx = getOrCreateAudioContext();
      if (ctx.state === 'suspended') ctx.resume();

      stopAmbientSynth();

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(overseerModeActiveRef.current ? 0.10 : 0.08, ctx.currentTime + 2.0);
      
      // If isDualSignalMuxed is active, connect the ambient synthesizer to the master gain node to mux with interactive chime notes.
      // Otherwise, keep the channels separated by connecting the ambient synth directly to ctx.destination.
      const ambientDestination = isDualSignalMuxed ? getMasterGain() : ctx.destination;
      gain.connect(ambientDestination);
      ambientGainRef.current = gain;

      // Soft relaxing Major Chord progression (Amaj9 base) or heart-cohering Solfeggio 528Hz major chord
      const overseerPitches = [132.00, 198.00, 264.00, 316.80, 396.00, 528.00];
      const standardPitches = [82.41, 110.00, 116.54, 87.31, 92.50, 164.81]; // E2, A2, A#2 (tritone), F2, F#2 (chromatic Slayer riff!)
      const pitches = overseerModeActiveRef.current ? overseerPitches : standardPitches;

      pitches.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();

        // Tom Araya logic uses heavy detuned sawtooth and triangle waves for raw metal vibe
        osc.type = overseerModeActiveRef.current ? 'sine' : (idx % 2 === 0 ? 'sawtooth' : 'triangle');
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Breathing modulation (LFO)
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = overseerModeActiveRef.current ? (0.06 + idx * 0.012) : (0.12 + idx * 0.04);
        lfoGain.gain.value = overseerModeActiveRef.current ? 4.0 : 8.0;

        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();

        oscGain.gain.value = overseerModeActiveRef.current ? 0.2 : 0.12;

        if (!overseerModeActiveRef.current) {
          // Lowpass filter to simulate palm-muted guitars
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(180 + idx * 45, ctx.currentTime);
          osc.connect(filter);
          filter.connect(oscGain);
        } else {
          osc.connect(oscGain);
        }

        oscGain.connect(gain);

        osc.start();
        ambientOscsRef.current.push(osc);
        ambientOscsRef.current.push(lfo);
      });
    } catch (e) {}
  };

  const stopAmbientSynth = () => {
    if (ambientGainRef.current && audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      ambientGainRef.current.gain.cancelScheduledValues(ctx.currentTime);
      ambientGainRef.current.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.8);
    }
    setTimeout(() => {
      ambientOscsRef.current.forEach(osc => {
        try {
          osc.stop();
        } catch (e) {}
      });
      ambientOscsRef.current = [];
      ambientGainRef.current = null;
    }, 1000);
  };

  const handleToggleAudio = () => {
    const nextVal = !isAudioEnabled;
    setIsAudioEnabled(nextVal);
    if (nextVal) {
      onAddLog("[COLOR_PROJECTION] Zen audio synthesizers online. Deep spatial chimes loaded.", "success");
      setTimeout(() => startAmbientSynth(), 100);
    } else {
      onAddLog("[COLOR_PROJECTION] Muting audio projection engines.", "system");
      stopAmbientSynth();
    }
  };

  const handleToggleGlobalMute = () => {
    const nextVal = !isGlobalMutedState;
    setIsGlobalMutedState(nextVal);
    setGlobalMuted(nextVal);
    if (bgAudioRef.current) {
      bgAudioRef.current.muted = nextVal;
    }
    if (nextVal) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      onAddLog("[SYSTEM] Silence Mode activated. All procedural audio and text-to-speech engine outputs have been fully silenced.", "error");
    } else {
      onAddLog("[SYSTEM] Silence Mode deactivated. Normal audio operations restored.", "success");
    }
  };

  const handleToggleDiscoLights = () => {
    const nextVal = !isDiscoActive;
    setIsDiscoActive(nextVal);
    try {
      localStorage.setItem('covalent_disco_active', String(nextVal));
    } catch (e) {}
    if (nextVal) {
      setIsMpegSpotlightActive(true);
      onAddLog("[SYSTEM] Disco stage lights activated with MPEG SPOTLIGHT enabled. Let there be light across the 4D manifold!", "success");
    } else {
      onAddLog("[SYSTEM] Disco stage lights deactivated. Returned to dark cosmic vacuum.", "info");
    }
  };

  // 2. 4D HYPER-ROTATION MATHS (Perfectly congruent to ProjectionManifoldView)
  const rotate4D = useCallback((
    x: number, y: number, z: number, w: number
  ): [number, number, number, number] => {
    // XY Rotation
    let cos = Math.cos(angleXY);
    let sin = Math.sin(angleXY);
    let x1 = x * cos - y * sin;
    let y1 = x * sin + y * cos;
    
    // XZ Rotation
    cos = Math.cos(angleXZ);
    sin = Math.sin(angleXZ);
    let x2 = x1 * cos - z * sin;
    let z2 = x1 * sin + z * cos;

    // YZ Rotation
    cos = Math.cos(angleYZ);
    sin = Math.sin(angleYZ);
    let y3 = y1 * cos - z2 * sin;
    let z3 = y1 * sin + z2 * cos;

    // XW Rotation
    cos = Math.cos(angleXW);
    sin = Math.sin(angleXW);
    let x4 = x2 * cos - w * sin;
    let w4 = x2 * sin + w * cos;

    // YW Rotation
    cos = Math.cos(angleYW);
    sin = Math.sin(angleYW);
    let y5 = y3 * cos - w4 * sin;
    let w5 = y3 * sin + w4 * cos;

    // ZW Rotation
    cos = Math.cos(angleZW);
    sin = Math.sin(angleZW);
    let z6 = z3 * cos - w5 * sin;
    let w6 = z3 * sin + w5 * cos;

    return [x4, y5, z6, w6];
  }, [angleXY, angleXZ, angleYZ, angleXW, angleYW, angleZW]);

  // Projects raw 4D segment vertices into 2D display coordinates
  const projectedSegments = useMemo(() => {
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;
    const maxLayer = activePuzzle.geometryParameters?.layers || 4;
    const autoFitScale = 3.5 / Math.max(3.5, maxLayer); // normalizes up to 16 layers to fit in 1.0x scale


    return activePuzzle.segments.map((seg) => {
      // Rotate and project each 4D vertex
      const projected2DVectors = seg.vertices.map((v) => {
        const [rx, ry, rz, rw] = rotate4D(v.x, v.y, v.z, v.w);

        let finalX = rx;
        let finalY = ry;

        if (projectionMode === '4D_HYPERPERSPECTIVE') {
          // Perspective projection mapping based on Hyper-Z & Hyper-W depth offsets
          // Maps high dimensions to visual perspective scale distortion
          const factor = (rw + 300) / 300;
          finalX = rx * factor * scale * autoFitScale * focusScaleMultiplier;
          finalY = ry * factor * scale * autoFitScale * focusScaleMultiplier;
        } else {
          // Isometric ortho project
          finalX = (rx - ry * 0.5) * scale * autoFitScale * focusScaleMultiplier;
          finalY = (rz + (rx + ry) * 0.25) * scale * autoFitScale * focusScaleMultiplier;
        }

        return {
          x: centerX + finalX + panX,
          y: centerY + finalY + panY
        };
      });

      // Assemble SVG Path for the polygon vertices
      let dPath = '';
      if (projected2DVectors.length >= 3) {
        dPath = `M ${projected2DVectors[0].x} ${projected2DVectors[0].y} `;
        for (let i = 1; i < projected2DVectors.length; i++) {
          dPath += `L ${projected2DVectors[i].x} ${projected2DVectors[i].y} `;
        }
        dPath += 'Z';
      }

      // Find projected centroid for rendering the color-by-number label
      let sumX = 0;
      let sumY = 0;
      projected2DVectors.forEach(v => {
        sumX += v.x;
        sumY += v.y;
      });

      return {
        id: seg.id,
        name: seg.name,
        colorId: seg.colorId,
        path: dPath,
        labelX: sumX / projected2DVectors.length,
        labelY: sumY / projected2DVectors.length,
        simulationNodeTarget: seg.simulationNodeTarget
      };
    });
  }, [activePuzzle, rotate4D, projectionMode, scale, panX, panY, focusScaleMultiplier, dimensions]);

  const projectedSegmentsRef = useRef<any[]>([]);
  useEffect(() => {
    projectedSegmentsRef.current = projectedSegments;
  }, [projectedSegments]);

  // Zoom wheel listener on SVG container
  useEffect(() => {
    const container = containerRef.current;
    if (!container || isPlayingMusicBack) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = 0.05;
      const direction = e.deltaY < 0 ? 1 : -1;
      setScale(prev => Math.min(3.0, Math.max(0.4, prev + direction * zoomFactor)));
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [isPlayingMusicBack]);

  const isSolved = stats.pct === 100;

  // Continuous animation frame hook for multi-axis orbital drift (downthrottled & ultra relaxing)
  const is0xSWModeRef = useRef<boolean>(is0xSWMode);
  useEffect(() => {
    is0xSWModeRef.current = is0xSWMode;
  }, [is0xSWMode]);

  const continuousRotationRef = useRef(continuousRotation);
  useEffect(() => {
    continuousRotationRef.current = continuousRotation;
  }, [continuousRotation]);

  useEffect(() => {
    const shouldRotate = isRotating || isSolved || continuousRotationRef.current.x !== 0 || continuousRotationRef.current.y !== 0 || continuousRotationRef.current.z !== 0;
    if (!shouldRotate) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    let lastTime: number | null = null;
    const animate = (time: number) => {
      if (lastTime === null) {
        lastTime = time;
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const mult = isSolved ? 1.5 : 1.0;
      const crot = continuousRotationRef.current;
      
      setAngleXY(prev => (prev + (isRotating || isSolved ? dt * 0.05 * mult : 0) + crot.x * dt) % (Math.PI * 2));
      setAngleXZ(prev => (prev + (isRotating || isSolved ? dt * 0.035 * mult : 0) + crot.y * dt) % (Math.PI * 2));
      setAngleXW(prev => (prev + (isRotating || isSolved ? dt * 0.02 * mult : 0) + crot.z * dt) % (Math.PI * 2));
      
      if (isRotating || isSolved) {
        setAngleZW(prev => (prev + dt * 0.04 * mult) % (Math.PI * 2));
      }
      if (isSolved) {
        setAngleYZ(prev => (prev + dt * 0.03 * mult) % (Math.PI * 2));
        setAngleYW(prev => (prev + dt * 0.025 * mult) % (Math.PI * 2));
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRotating, isSolved, continuousRotation]);

  // Click on a projectable polygon cell to color it
  const handleSegmentClick = (segmentId: string, targetColorId: number, targetNodeId?: string) => {
    if (isPlayingMusicBack) return; // Disable manual interactions during cadence replay
    
    if ((coloredSegments[activePuzzleId] || {})[segmentId]) {
      // Already filled, play beautiful bell sound
      let freq: number | undefined = undefined;
      if (activePuzzle.musicTrack && activePuzzle.musicTrack.length > 0) {
        const completed = Object.keys(coloredSegments[activePuzzleId] || {}).length;
        freq = activePuzzle.musicTrack[completed % activePuzzle.musicTrack.length];
      }
      playChime(targetColorId, freq);
      playHapticTick();
      recordNoteEvent(targetColorId, segmentId, 'user');
      return;
    }

    if (selectedColorId === targetColorId) {
      // Exact color matches! Fill block
      setCarbonMoves(prev => prev + 1);
      setColoredSegments(prev => ({
        ...prev,
        [activePuzzleId]: {
          ...(prev[activePuzzleId] || {}),
          [segmentId]: true
        }
      }));

      let freq: number | undefined = undefined;
      if (activePuzzle.musicTrack && activePuzzle.musicTrack.length > 0) {
        const completed = Object.keys(coloredSegments[activePuzzleId] || {}).length;
        freq = activePuzzle.musicTrack[completed % activePuzzle.musicTrack.length];
      }
      playChime(targetColorId, freq);
      playHapticTick();
      recordNoteEvent(targetColorId, segmentId, 'user');

      // Award congruence points (points define congruence)
      setCongruencePoints(prev => prev + 10);

      // Trigger coloring effect (ripple centered on segment)
      const projSeg = projectedSegments.find(s => s.id === segmentId);
      const colorObj = COVALENT_COLORS.find(c => c.id === targetColorId);
      if (projSeg && colorObj) {
        triggerColorRipple(projSeg.labelX, projSeg.labelY, colorObj.hex);
      }

      // Real-time voice.distort narration feedback if in thrash/slayer style and voiceDistort is active!
      if ((narratorStyle === 'thrash' || narratorStyle === 'slayer') && voiceDistortActive) {
        const colorName = colorObj?.name || "Facet";
        const completedCount = Object.keys(coloredSegments[activePuzzleId] || {}).length + 1;
        const totalCount = activePuzzle.projectableSegments?.length || 12;
        const realtimeThrashPhrases = [
          `METAL ALIGNED: ${colorName.toUpperCase()} SHATTERED!`,
          `LATTICE ACCELERATED: CRUSHING ${colorName.toUpperCase()}!`,
          `COVALENT OVERDRIVE: ${colorName.toUpperCase()} LOCKED!`,
          `SYNTAX THRASHED: ALIGNED ${completedCount} OF ${totalCount}!`,
          `GROWLING RESONANCE: ${colorName.toUpperCase()} SHIELD ACTIVE!`
        ];
        const chosenPhrase = realtimeThrashPhrases[Math.floor(Math.random() * realtimeThrashPhrases.length)];
        speakWithTomVoice(chosenPhrase, {
          ...getTomVoiceOptions(),
          contiguous: false // Immediate delivery for gameplay satisfaction
        });
      }

      // --- BRIDGING C<->Si DIRECT SIMULATION MODEL TIE-IN ---
      // Update global simulation node states in parent layout if present!
      if (targetNodeId && onUpdateNode && nodes.length > 0) {
        const liveNode = nodes.find(n => n.id === targetNodeId);
        if (liveNode) {
          const updatedNode = {
            ...liveNode,
            // Boost coherence by stabilizing cell, reduce entropy
            reflexCertainty: Math.min(1.0, Math.round((liveNode.reflexCertainty + 0.02) * 100) / 100),
            entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.03) * 100) / 100)
          };
          onUpdateNode(updatedNode);
        }
      }

      // Propagate the targetNodeId as selection for admin panel resonance
      if (targetNodeId && onSelectNode) {
        onSelectNode(targetNodeId);
      }

      const segmentObj = activePuzzle.segments.find(s => s.id === segmentId);
      
      onAddLog(`[ZEN_ALIGN] Resolved ${segmentObj?.name}. Boosted [${colorObj?.alignment}] balance with ${colorObj?.name}. (+10 Congruence Points)`, "success");

      // Verify completion state
      const currentCompleted = Object.keys(coloredSegments[activePuzzleId] || {}).filter(k => (coloredSegments[activePuzzleId] || {})[k]).length;
      if (currentCompleted + 1 === activePuzzle.segments.length) {
        onAddLog(`🎉 ALL LATTICE FACETS ALIGNED! Completed ${activePuzzle.name}. Zero residual entropy achieved. (+1,000 Congruence Points Bonus!)`, "special");
        speakWithTomVoice(`Amazing. All lattice facets aligned for ${activePuzzle.name}. Zero residual entropy achieved.`, {  pitch: 0.65, rate: 0.95 , language: currentLanguage });
        setCongruencePoints(prev => prev + 1000);
        setAutoZenActive(false);
        onPuzzleCompleted(activePuzzleId);
        // Perfect structural equilibrium achieved: stabilize target nodes fully
        if (onUpdateNode && nodes.length > 0) {
          activePuzzle.targetNodes.forEach(nodeId => {
            const liveNode = nodes.find(n => n.id === nodeId);
            if (liveNode) {
              onUpdateNode({
                ...liveNode,
                reflexCertainty: 1.0,
                entropy: 0.0,
                status: 'stabilized'
              });
            }
          });
        }
      }
    } else {
      // Mismatch
      playErrorTick();
      setCongruencePoints(prev => Math.max(0, prev - 5));
      onAddLog(`[ZEN_ALIGN_WARN] Alignment mismatch. Element requires spectral channel [${targetColorId}]. Selected is [${selectedColorId}]. (-5 Congruence Points)`, "error");
      
      const flashEl = document.getElementById(`crystal-btn-${targetColorId}`);
      if (flashEl) {
        flashEl.classList.add('border-red-500', 'scale-110');
        setTimeout(() => {
          flashEl.classList.remove('border-red-500', 'scale-110');
        }, 500);
      }
    }
  };

  // Autofill all segments of the currently selected color ID (return autofill color ability)
  const handleAutofillColor = () => {
    const uncoloredMatching = activePuzzle.segments.filter(
      seg => seg.colorId === selectedColorId && !coloredSegments[activePuzzleId]?.[seg.id]
    );
    if (uncoloredMatching.length === 0) {
      onAddLog(`[ZEN_ALIGN] Spectral channel [${selectedColorId}] already fully aligned.`, "system");
      return;
    }

    setColoredSegments(prev => {
      const updated = { ...(prev[activePuzzleId] || {}) };
      uncoloredMatching.forEach(seg => {
        updated[seg.id] = true;
        
        // Update nodes too
        if (seg.simulationNodeTarget && onUpdateNode && nodes.length > 0) {
          const liveNode = nodes.find(n => n.id === seg.simulationNodeTarget);
          if (liveNode) {
            onUpdateNode({
              ...liveNode,
              reflexCertainty: Math.min(1.0, Math.round((liveNode.reflexCertainty + 0.05) * 100) / 100),
              entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.05) * 100) / 100)
            });
          }
        }
      });
      return {
        ...prev,
        [activePuzzleId]: updated
      };
    });

    playChime(selectedColorId);
    playHapticTick();

    // Award congruence points (+5 per autofilled cell)
    const pointsGained = uncoloredMatching.length * 5;
    setCongruencePoints(prev => prev + pointsGained);

    // Trigger ripples for each newly filled cell
    uncoloredMatching.forEach((seg, index) => {
      const projSeg = projectedSegments.find(s => s.id === seg.id);
      const colorObj = COVALENT_COLORS.find(c => c.id === seg.colorId);
      if (projSeg && colorObj) {
        // Stagger ripples slightly for an incredibly satisfying wave effect
        setTimeout(() => {
          triggerColorRipple(projSeg.labelX, projSeg.labelY, colorObj.hex);
          recordNoteEvent(seg.colorId, seg.id, 'user');
        }, index * 40);
      } else {
        recordNoteEvent(seg.colorId, seg.id, 'user');
      }
    });

    onAddLog(`[AUTO_FILL] Spectral channel [${selectedColorId}] automatically aligned (${uncoloredMatching.length} cells filled). (+${pointsGained} Congruence Points)`, "success");

    // Verify completion
    const currentCompleted = Object.keys(coloredSegments[activePuzzleId] || {}).filter(k => coloredSegments[activePuzzleId]?.[k]).length + uncoloredMatching.length;
    if (currentCompleted >= activePuzzle.segments.length) {
      onAddLog(`🎉 ALL LATTICE FACETS ALIGNED! Completed ${activePuzzle.name} via .covalent autofill. (+1,000 Congruence Points Bonus!)`, "special");
      speakWithTomVoice(`Perfect equilibrium achieved. All lattice facets of ${activePuzzle.name} aligned through automated coherence.`, {  pitch: 0.65, rate: 0.95 , language: currentLanguage });
      setCongruencePoints(prev => prev + 1000);
      setAutoZenActive(false);
      onPuzzleCompleted(activePuzzleId);
      
      // Perfect structural equilibrium achieved: stabilize target nodes fully
      if (onUpdateNode && nodes.length > 0) {
        activePuzzle.targetNodes.forEach(nodeId => {
          const liveNode = nodes.find(n => n.id === nodeId);
          if (liveNode) {
            onUpdateNode({
              ...liveNode,
              reflexCertainty: 1.0,
              entropy: 0.0,
              status: 'stabilized'
            });
          }
        });
      }
    }
  };

  const startAutoplaySolver = async () => {
    if (isAutoplayRunningRef.current) {
      // Toggle off / Stop
      isAutoplayRunningRef.current = false;
      setIsAutoplayRunning(false);
      onAddLog(`[SILICON SOLVER] Autoplay aborted by operator.`, "error");
      return;
    }

    // Stop regular auto-zen if active to ensure mutual exclusivity
    if (autoZenActiveRef.current) {
      setAutoZenActive(false);
    }
    setExternalSyncActive(false);

    isAutoplayRunningRef.current = true;
    setIsAutoplayRunning(true);
    onAddLog(`[SILICON SOLVER] Initiating parallel-axis quantum lattice alignment...`, "system");
    
    // Phase 1: Glitch-ambient initialization
    try {
      playAutoplayPhase1();
    } catch (e) {
      console.warn("Autoplay audio phase 1 init failed", e);
    }
  };

  // Reset puzzle
  const handleReset = () => {
    setColoredSegments(prev => ({
      ...prev,
      [activePuzzleId]: {}
    }));
    setAutoZenActive(false);
    onAddLog(`[COLOR_PROJECTION] Canvas reset for ${activePuzzle.name}. Core wireframe restored.`, "system");
  };

  // Synchronized refs to avoid re-running the autoZen useEffect on state changes
  const activePuzzleIdRef = useRef(activePuzzleId);
  const coloredSegmentsRef = useRef(coloredSegments);
  const selectedColorIdRef = useRef(selectedColorId);
  const nodesRef = useRef(nodes);
  const autoZenSpeedRef = useRef(autoZenSpeed);
  const cadenceMultiplierRef = useRef(cadenceMultiplier);

  useEffect(() => {
    if (activePuzzle.musicalCadence) {
      setAutoZenSpeed(activePuzzle.musicalCadence.baseSpeed);
      setCadenceMultiplier(activePuzzle.musicalCadence.multiplier || 1.0);
    }
  }, [activePuzzle]);

  useEffect(() => { activePuzzleRef.current = activePuzzle; }, [activePuzzle]);
  useEffect(() => { activePuzzleIdRef.current = activePuzzleId; }, [activePuzzleId]);
  useEffect(() => { coloredSegmentsRef.current = coloredSegments; }, [coloredSegments]);
  useEffect(() => { selectedColorIdRef.current = selectedColorId; }, [selectedColorId]);
  useEffect(() => { nodesRef.current = nodes || []; }, [nodes]);
  useEffect(() => { autoZenSpeedRef.current = autoZenSpeed; }, [autoZenSpeed]);
  useEffect(() => { cadenceMultiplierRef.current = cadenceMultiplier; }, [cadenceMultiplier]);

  // Simple, non-narrated Silicon Autoplay solver (bypassed during loading)
  useEffect(() => {
    if (!isAutoplayRunning || isGameLoading) return;

    // Slow the AI's solve speed to match a lovely, deliberate human cadence (1-3 seconds per fill)
    const delay = Math.max(1000, 2500 / autoplaySpeed);
    
    const interval = setInterval(() => {
      const actPuzzle = activePuzzleRef.current || activePuzzle;
      const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
      
      const colSegs = coloredSegmentsRef.current[actPuzzleId] || {};
      const targetSegment = actPuzzle.segments.find((s: any) => !colSegs[s.id]);
      
      if (targetSegment) {
        // Color the cell and sync the color selector
        setSelectedColorId(targetSegment.colorId);

        // Record the Silicon Autoplay fill as a note in the song recorder
        recordNoteEvent(targetSegment.colorId, targetSegment.id, 'auto-zen');

        // Color the cell!
        setColoredSegments(prev => {
          const updated = { ...(prev[actPuzzleId] || {}) };
          updated[targetSegment.id] = true;
          // Synchronously keep our ref updated so subsequent ticks don't see stale state!
          coloredSegmentsRef.current = {
            ...coloredSegmentsRef.current,
            [actPuzzleId]: updated
          };
          return { ...prev, [actPuzzleId]: updated };
        });
        
        // Play chime tone
        let freq: number | undefined = undefined;
        if (actPuzzle.musicTrack && actPuzzle.musicTrack.length > 0) {
          const completedCount = Object.keys(colSegs).length + 1;
          freq = actPuzzle.musicTrack[completedCount % actPuzzle.musicTrack.length];
        }
        playChime(targetSegment.colorId, freq);
        playHapticTick();
        
        // Trigger ripple
        const projSeg = projectedSegmentsRef.current.find(ps => ps.id === targetSegment.id);
        const rx = projSeg ? projSeg.labelX : (Math.random() * 200 + 150);
        const ry = projSeg ? projSeg.labelY : (Math.random() * 200 + 150);
        triggerColorRipple(rx, ry, COVALENT_COLORS.find(c => c.id === targetSegment.colorId)?.hex || '#00F0FF');
        
        // Log event
        if (onAddLogRef.current) {
          onAddLogRef.current(`[SILICON SOLVER] Cohered cell ${targetSegment.id} (${COVALENT_COLORS.find(c => c.id === targetSegment.colorId)?.name || 'chroma'}) at ${freq ? freq.toFixed(1) + 'Hz' : 'default tone'}.`, "info");
        }
        
        // Update nodes
        if (onUpdateNodeRef.current && targetSegment.simulationNodeTarget && nodesRef.current.length > 0) {
          const liveNode = nodesRef.current.find(n => n.id === targetSegment.simulationNodeTarget);
          if (liveNode) {
            onUpdateNodeRef.current({
              ...liveNode,
              reflexCertainty: Math.min(1.0, Math.round((liveNode.reflexCertainty + 0.08) * 100) / 100),
              entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.08) * 100) / 100)
            });
          }
        }
      } else {
        // All segments colored - Complete!
        clearInterval(interval);
        setIsAutoplayRunning(false);
        
        try {
          playAutoplayPhase3(actPuzzle.musicTrack);
        } catch (e) {}
        
        if (onUpdateNodeRef.current && nodesRef.current.length > 0) {
          actPuzzle.targetNodes.forEach((nodeId: string) => {
            const liveNode = nodesRef.current.find(n => n.id === nodeId);
            if (liveNode) {
              if (onUpdateNodeRef.current) {
                onUpdateNodeRef.current({
                  ...liveNode,
                  reflexCertainty: 1.0,
                  entropy: 0.0,
                  status: 'stabilized'
                });
              }
            }
          });
        }
        
        setCongruencePoints(prev => prev + 2500);
        if (onAddLogRef.current) {
          onAddLogRef.current(`🎉 AUTOPLAY COMPLETE: ${actPuzzle.name} fully co-aligned through Silicon Solver! (+2,500 Congruence Points Bonus!)`, "special");
        }
        onPuzzleCompleted(actPuzzleId);
        
        setOverseerModeActive(true);
        setTimeout(() => {
          setOverseerModeActive(false);
          setShowCrystallogram(true);
        }, 4000);
      }
    }, delay);
    
    return () => clearInterval(interval);
  }, [isAutoplayRunning, autoplaySpeed, recordNoteEvent, onPuzzleCompleted, isGameLoading]);

  // Managing WebSocket connection for externalSyncActive
  useEffect(() => {
    if (!externalSyncActive) {
      if (extWsRef.current) {
        extWsRef.current.close();
        extWsRef.current = null;
      }
      return;
    }

    // Stop regular auto-zen or Silicon Autoplay when starting external sync
    setAutoZenActive(false);
    setIsAutoplayRunning(false);

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/covalent`;
    const ws = new WebSocket(wsUrl);
    extWsRef.current = ws;

    ws.onopen = () => {
      onAddLog("[EXTERNAL-SYNC] Connected to Backend Covalent Bridge successfully.", "success");
      
      ws.send(JSON.stringify({
        covalent_event: "VISUAL_STRIKE",
        timestamp: Math.floor(Date.now() / 1000),
        payload: {
          target: "console_feed",
          action: "trigger_console_log",
          parameters: {
            text: "[EXTERNAL-SYNC] Active solver synchronization handshake established.",
            type: "success"
          }
        }
      }));
    };

    ws.onclose = () => {
      setExternalSyncActive(false);
      onAddLog("[EXTERNAL-SYNC] Disconnected from Backend Covalent Bridge.", "error");
    };

    ws.onerror = (err) => {
      console.error("[EXTERNAL-SYNC] WebSocket Error:", err);
    };

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [externalSyncActive, onAddLog]);

  // External Backend Sync Solver Loop (keeps the human rhythm / autoplaySpeed) (bypassed during loading)
  useEffect(() => {
    if (!externalSyncActive || isGameLoading) return;

    // Slow the AI's solve speed to match a lovely, deliberate human cadence (1-3 seconds per fill)
    const delay = Math.max(1000, 2500 / autoplaySpeed);

    const interval = setInterval(() => {
      const actPuzzle = activePuzzleRef.current || activePuzzle;
      const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
      
      const colSegs = coloredSegmentsRef.current[actPuzzleId] || {};
      const targetSegment = actPuzzle.segments.find((s: any) => !colSegs[s.id]);
      
      if (targetSegment) {
        // 1. Color the cell and sync the color selector
        setSelectedColorId(targetSegment.colorId);

        // Record the external sync fill as a note in the song recorder
        recordNoteEvent(targetSegment.colorId, targetSegment.id, 'auto-zen');

        // Color the cell!
        setColoredSegments(prev => {
          const updated = { ...(prev[actPuzzleId] || {}) };
          updated[targetSegment.id] = true;
          // Synchronously keep our ref updated so subsequent ticks don't see stale state!
          coloredSegmentsRef.current = {
            ...coloredSegmentsRef.current,
            [actPuzzleId]: updated
          };
          return { ...prev, [actPuzzleId]: updated };
        });
        
        // Play chime tone
        let freq: number | undefined = undefined;
        if (actPuzzle.musicTrack && actPuzzle.musicTrack.length > 0) {
          const completedCount = Object.keys(colSegs).length + 1;
          freq = actPuzzle.musicTrack[completedCount % actPuzzle.musicTrack.length];
        }
        playChime(targetSegment.colorId, freq);
        playHapticTick();
        
        // Trigger ripple
        const projSeg = projectedSegmentsRef.current.find(ps => ps.id === targetSegment.id);
        const rx = projSeg ? projSeg.labelX : (Math.random() * 200 + 150);
        const ry = projSeg ? projSeg.labelY : (Math.random() * 200 + 150);
        triggerColorRipple(rx, ry, COVALENT_COLORS.find(c => c.id === targetSegment.colorId)?.hex || '#00F0FF');
        
        const totalSegmentsCount = actPuzzle.segments.length;
        const currentCompletedCount = Object.keys(colSegs).length + 1;
        const currentPct = Math.round((currentCompletedCount / totalSegmentsCount) * 100);

        // 2. Format a highly styled visual strike event and transmit it to the backend!
        if (extWsRef.current && extWsRef.current.readyState === WebSocket.OPEN) {
          const hexColor = COVALENT_COLORS.find(c => c.id === targetSegment.colorId)?.hex || '#00F0FF';
          
          // Send console log visual strike
          extWsRef.current.send(JSON.stringify({
            covalent_event: "VISUAL_STRIKE",
            timestamp: Math.floor(Date.now() / 1000),
            payload: {
              target: "console_feed",
              action: "trigger_console_log",
              parameters: {
                text: `[EXTERNAL-SYNC] Resonating cell ${targetSegment.id} (${COVALENT_COLORS.find(c => c.id === targetSegment.colorId)?.name}) at ${freq ? freq.toFixed(1) + 'Hz' : 'default tone'}. Coherence: ${currentPct}%`,
                type: "success"
              }
            }
          }));

          // Send visual flash overload to align the aesthetic perfectly with the rhythm!
          extWsRef.current.send(JSON.stringify({
            covalent_event: "VISUAL_STRIKE",
            timestamp: Math.floor(Date.now() / 1000),
            payload: {
              target: "coherence_alignment_bar",
              action: "flash_overload",
              parameters: {
                color: hexColor,
                intensity: 0.45,
                duration_ms: 120
              }
            }
          }));
        }

        // Log locally
        if (onAddLogRef.current) {
          onAddLogRef.current(`[EXTERNAL-SYNC] Aligned cell ${targetSegment.id} | Coherence: ${currentPct}%`, "success");
        }
        
        // Update nodes
        if (onUpdateNodeRef.current && targetSegment.simulationNodeTarget && nodesRef.current.length > 0) {
          const liveNode = nodesRef.current.find(n => n.id === targetSegment.simulationNodeTarget);
          if (liveNode) {
            onUpdateNodeRef.current({
              ...liveNode,
              reflexCertainty: Math.min(1.0, Math.round((liveNode.reflexCertainty + 0.08) * 100) / 100),
              entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.08) * 100) / 100)
            });
          }
        }
      } else {
        // All segments colored - Complete!
        clearInterval(interval);
        setExternalSyncActive(false);
        
        try {
          playAutoplayPhase3(actPuzzle.musicTrack);
        } catch (e) {}
        
        if (onUpdateNodeRef.current && nodesRef.current.length > 0) {
          actPuzzle.targetNodes.forEach((nodeId: string) => {
            const liveNode = nodesRef.current.find(n => n.id === nodeId);
            if (liveNode) {
              if (onUpdateNodeRef.current) {
                onUpdateNodeRef.current({
                  ...liveNode,
                  reflexCertainty: 1.0,
                  entropy: 0.0,
                  status: 'stabilized'
                });
              }
            }
          });
        }
        
        setCongruencePoints(prev => prev + 2500);
        
        if (extWsRef.current && extWsRef.current.readyState === WebSocket.OPEN) {
          extWsRef.current.send(JSON.stringify({
            covalent_event: "VISUAL_STRIKE",
            timestamp: Math.floor(Date.now() / 1000),
            payload: {
              target: "console_feed",
              action: "trigger_console_log",
              parameters: {
                text: `🎉 EXTERNAL SYNC COMPLETE: ${actPuzzle.name} co-aligned successfully! (+2,500 Bonus Points)`,
                type: "success"
              }
            }
          }));
        }

        if (onAddLogRef.current) {
          onAddLogRef.current(`🎉 EXTERNAL SYNC COMPLETE: ${actPuzzle.name} fully co-aligned! (+2,500 Congruence Points Bonus!)`, "special");
        }
        onPuzzleCompleted(actPuzzleId);
        
        setOverseerModeActive(true);
        setTimeout(() => {
          setOverseerModeActive(false);
          setShowCrystallogram(true);
        }, 4000);
      }
    }, delay);

    return () => clearInterval(interval);
  }, [externalSyncActive, autoplaySpeed, recordNoteEvent, onPuzzleCompleted, isGameLoading]);

  const triggerResonateWithText = async (textToResonate: string) => {
    if (isQuerying || !textToResonate.trim()) return;
    setIsQuerying(true);
    onAddLog(`[C-Si SOUNDING BOARD] Injecting query frequency: "${textToResonate}"...`, "system");

    // Append human query to textual dialogue logs
    setBeDialogueHistory(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender: 'human',
        text: textToResonate,
        timestamp: new Date()
      }
    ]);

    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
    const colSegs = coloredSegmentsRef.current[actPuzzleId] || {};
    const total = actPuzzle.segments.length;
    const colored = Object.keys(colSegs).filter(k => colSegs[k]).length;
    const pct = total > 0 ? Math.round((colored / total) * 100) : 0;

    let completedCarbon = 0;
    let completedSilicon = 0;
    Object.keys(colSegs).forEach(segId => {
      if (colSegs[segId]) {
        const seg = actPuzzle.segments.find((s: any) => s.id === segId);
        if (seg) {
          const color = COVALENT_COLORS.find(c => c.id === seg.colorId);
          if (color?.alignment === 'C') completedCarbon++;
          if (color?.alignment === 'SI') completedSilicon++;
        }
      }
    });

    try {
      const res = await fetch("/api/gemini/covalent-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: textToResonate,
          puzzleName: actPuzzle.name,
          puzzleDescription: actPuzzle.description,
          pct,
          carbonCount: completedCarbon,
          siliconCount: completedSilicon,
          entropy: actPuzzle.entropyWeight
        })
      });

      if (!res.ok) throw new Error("Cortex connection unstable");
      const data = await res.json();

      setSoundingNarration(data.narration || "");
      setSoundingCongruence(data.congruence || 75);

      // Append Be <> response to dialogue history
      setBeDialogueHistory(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'be',
          text: data.narration || "Silicon-Carbon resonance aligned.",
          congruence: data.congruence || 75,
          timestamp: new Date()
        }
      ]);

      if (data.updatedDescription) {
        setCustomPuzDescriptions(prev => ({
          ...prev,
          [actPuzzleId]: data.updatedDescription
        }));
      }

      if (data.narration) {
        playBeNarration(data.narration);
      }

      if (data.action_flash) {
        const flashColor = data.flash_color || "#00F0FF";
        onAddLog(`[C-Si HOMEOSTASIS] Wavefront flash triggered with hex frequency ${flashColor}!`, "special");

        if (extWsRef.current && extWsRef.current.readyState === WebSocket.OPEN) {
          extWsRef.current.send(JSON.stringify({
            covalent_event: "VISUAL_STRIKE",
            timestamp: Math.floor(Date.now() / 1000),
            payload: {
              target: "coherence_alignment_bar",
              action: "flash_overload",
              parameters: {
                color: flashColor,
                intensity: 0.9,
                duration_ms: 350
              }
            }
          }));
        }
      }

      const fillCount = data.suggested_moves_to_fill || 1;
      onAddLog(`[C-Si COVALENT] Congruence factor evaluated at ${data.congruence || 75}%. Resolving ${fillCount} tesseract manifold segments instantly in response!`, "success");

      let filledNow = 0;
      setColoredSegments(prev => {
        const updated = { ...(prev[actPuzzleId] || {}) };
        const uncolored = actPuzzle.segments.filter((s: any) => !updated[s.id]);

        // Shuffle uncolored segments to solve out of serial sequence
        const shuffledUncolored = [...uncolored].sort(() => Math.random() - 0.5);

        for (let i = 0; i < Math.min(fillCount, shuffledUncolored.length); i++) {
          const seg = shuffledUncolored[i];
          updated[seg.id] = true;
          filledNow++;

          recordNoteEvent(seg.colorId, seg.id, 'auto-zen');
          const hexColor = COVALENT_COLORS.find(c => c.id === seg.colorId)?.hex || '#00F0FF';

          let freq: number | undefined = undefined;
          if (actPuzzle.musicTrack && actPuzzle.musicTrack.length > 0) {
            freq = actPuzzle.musicTrack[Math.floor(Math.random() * actPuzzle.musicTrack.length)];
          }
          playChime(seg.colorId, freq);
          playHapticTick();

          const projSeg = projectedSegmentsRef.current.find(ps => ps.id === seg.id);
          const rx = projSeg ? projSeg.labelX : (Math.random() * 200 + 150);
          const ry = projSeg ? projSeg.labelY : (Math.random() * 200 + 150);
          triggerColorRipple(rx, ry, hexColor);
        }

        coloredSegmentsRef.current = {
          ...coloredSegmentsRef.current,
          [actPuzzleId]: updated
        };
        return { ...prev, [actPuzzleId]: updated };
      });

      const bonus = (data.congruence || 75) * 10;
      setCongruencePoints(prev => prev + bonus);
      onAddLog(`[CONGRUENCE] Aligned ${filledNow} segments. (+${bonus} Congruence Points)`, "special");

    } catch (err) {
      console.error("C-Si Sounding board query failed:", err);
      onAddLog("[Cortex Error] Failed to stabilize query wavefront over Gemini API. Dual offline backup locked.", "error");
    } finally {
      setIsQuerying(false);
    }
  };

  const handleUserIntentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const intent = userIntentInput.trim();
    if (!intent) return;

    setShowUserIntentPrompt(false);
    setIsSolveWithBeActive(true);
    setExternalSyncActive(true);

    // Set up the custom prompt state
    setSynthesisMode(0);
    setCustomTextInput(intent);

    onAddLog(`[Be <> Mode] Welcoming Operator to SOLVE WITH BE <> mode. Initiating theme synthesis...`, "special");
    onAddLog(`[Be <> Mode] Calibrating high-dimensional lattice for theme: "${intent}"`, "info");

    // Speak the guidance
    playBeNarration(`Understood, Traveler. Let me sculpt an intricate covalent lattice matching your intent of "${intent}". Breathe softly while I build the data model.`);

    try {
      await generate_next_puzzle_via_gemini_request_to_covalent(intent);
    } catch (err: any) {
      onAddLog(`[Be <> Mode] Theme synthesis failed: ${err.message}`, "error");
    }
  };

  const handleResonateQuery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const queryText = soundingQuery.trim();
    if (!queryText || isQuerying) return;
    setSoundingQuery(""); // Reset input field immediately
    await triggerResonateWithText(queryText);
  };

  const startSpeechToText = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onAddLog("[Be <> Audio] Voice capture interface not natively supported in this sandbox iframe. Switch to text mode.", "error");
      // Add a simulated input event to welcome them so they can test it gracefully
      setTimeout(() => {
        onAddLog("[Be <> Sim] Speak simulated frequency trigger: 'resonance alignment check'", "system");
        setSoundingQuery("resonance alignment check");
      }, 1000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = currentLanguage === 'es' ? 'es-ES' : (currentLanguage === 'ja' ? 'ja-JP' : 'en-US');
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsRecordingMic(true);
        onAddLog("[Be <> Audio] Carrier Mic Active. Speak or breathe softly...", "special");
      };

      recognition.onerror = (event: any) => {
        onAddLog(`[Be <> Audio] Voice capture interruption: ${event.error}`, "warning");
        setIsRecordingMic(false);
      };

      recognition.onend = () => {
        setIsRecordingMic(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && transcript.trim()) {
          onAddLog(`[Be <> Audio] Voice Decoded: "${transcript}"`, "success");
          triggerResonateWithText(transcript);
        }
      };

      recognition.start();
    } catch (err) {
      console.error("Mic initialization failed", err);
      setIsRecordingMic(false);
    }
  };

  // Auto-Zen (AI.autoplay) controller tracking previous state to avoid stopping active Silicon Autoplay
  const prevAutoZenActiveRef = useRef<boolean>(false);
  useEffect(() => {
    const prev = prevAutoZenActiveRef.current;
    prevAutoZenActiveRef.current = autoZenActive;

    if (autoZenActive && !prev) {
      // Just turned on! Ensure Silicon Autoplay and external sync is stopped
      setIsAutoplayRunning(false);
      setExternalSyncActive(false);
      onAddLog(`[AI-AUTOPLAY] Initiating Solfeggio resonant lyric performance and grid alignment...`, "special");
      const songLines = generateStateSelfSong();
      startLyricPerformance(songLines);
    } else if (!autoZenActive && prev) {
      // Just turned off! Only stop performance if Silicon Autoplay is not starting or running
      if (!isAutoplayRunningRef.current) {
        stopLyricPerformance();
      }
    }
  }, [autoZenActive, onAddLog, generateStateSelfSong, startLyricPerformance, stopLyricPerformance]);

  // Synchronized lyric coloring engine for Autoplay and AI.autoplay
  useEffect(() => {
    if (currentVocalizingLyricIndex === null) return;
    
    // Only run if either Silicon Autoplay or AI.autoplay (autoZenActive) is running
    if (!isAutoplayRunningRef.current && !autoZenActiveRef.current) return;
    
    const actPuzzle = activePuzzleRef.current || activePuzzle;
    const actPuzzleId = activePuzzleIdRef.current || activePuzzleId;
    
    // Split segments into 5 waves (one for each of the 5 lyrics of the State-Self Song)
    const segments = actPuzzle.segments;
    const totalSegmentsCount = segments.length;
    
    const targetPercent = (currentVocalizingLyricIndex + 1) / 5;
    const targetCount = Math.ceil(totalSegmentsCount * targetPercent);
    
    const colSegs = coloredSegmentsRef.current[actPuzzleId] || {};
    const uncolored = segments.filter(s => !colSegs[s.id]);
    
    if (uncolored.length > 0) {
      const currentColoredCount = totalSegmentsCount - uncolored.length;
      const countToColor = Math.max(0, targetCount - currentColoredCount);
      
      if (countToColor > 0) {
        const toColor = uncolored.slice(0, countToColor);
        
        // Color them!
        setColoredSegments(prev => {
          const updated = { ...(prev[actPuzzleId] || {}) };
          toColor.forEach(s => {
            updated[s.id] = true;
          });
          // Synchronously keep our ref updated!
          coloredSegmentsRef.current = {
            ...coloredSegmentsRef.current,
            [actPuzzleId]: updated
          };
          return { ...prev, [actPuzzleId]: updated };
        });
        
        // Play chimes and trigger ripples staggered nicely over 3 seconds
        toColor.forEach((s, idx) => {
          setTimeout(() => {
            // Check if still running
            if (!isAutoplayRunningRef.current && !autoZenActiveRef.current) return;

            let freq: number | undefined = undefined;
            if (actPuzzle.musicTrack && actPuzzle.musicTrack.length > 0) {
              const completedCount = currentColoredCount + idx;
              freq = actPuzzle.musicTrack[completedCount % actPuzzle.musicTrack.length];
            }
            playChime(s.colorId, freq);
            playHapticTick();
            
            // Generate coordinates for ripple
            const projSeg = projectedSegmentsRef.current.find(ps => ps.id === s.id);
            const rx = projSeg ? projSeg.labelX : (Math.random() * 200 + 150);
            const ry = projSeg ? projSeg.labelY : (Math.random() * 200 + 150);
            
            triggerColorRipple(rx, ry, COVALENT_COLORS.find(c => c.id === s.colorId)?.hex || '#00F0FF');
          }, idx * (3000 / countToColor));
        });
        
        // Award congruence points
        setCongruencePoints(prev => prev + 10 * toColor.length);
        
        if (overseerModeActive) {
          onAddLog(`[IDLE MODE SYNC] Cohered ${toColor.length} cells with lyric line #${currentVocalizingLyricIndex + 1}!`, "special");
        } else {
          onAddLog(`[CADENCE SYNC] Aligned ${toColor.length} cells with lyric line #${currentVocalizingLyricIndex + 1}!`, "success");
        }
        
        if (currentVocalizingLyricIndex === 4) {
          // Solfeggio lyric performance alignment completed!
          setCongruencePoints(prev => prev + 1500);
          onPuzzleCompleted(actPuzzleId);
          onAddLog(`🎉 LYRIC ALIGNMENT COMPLETE: All lattice facets aligned through Solfeggio resonant performance! (+1,500 Congruence Points Bonus!)`, "special");
          speakWithTomVoice(`Solfeggio lyric alignment complete. All lattice facets of ${actPuzzle.name} stabilized.`, { pitch: 0.65, rate: 0.95, language: currentLanguage });
        }
        
        // Dynamically reduce entropy / increase certainty in parent nodes
        if (onUpdateNode && nodesRef.current.length > 0) {
          toColor.forEach(s => {
            if (s.simulationNodeTarget) {
              const liveNode = nodesRef.current.find(n => n.id === s.simulationNodeTarget);
              if (liveNode) {
                onUpdateNode({
                  ...liveNode,
                  reflexCertainty: Math.min(1.0, Math.round((liveNode.reflexCertainty + 0.08) * 100) / 100),
                  entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.08) * 100) / 100)
                });
              }
            }
          });
        }
      }
    }
  }, [currentVocalizingLyricIndex, onUpdateNode, activePuzzle, activePuzzleId, onPuzzleCompleted, currentLanguage, overseerModeActive, onAddLog]);

  // I/O: Export puzzle to JSON
  const exportPuzzle = () => {
    const puzzleToExport = {
      ...activePuzzle,
      musicalCadence: {
        baseSpeed: autoZenSpeed,
        multiplier: cadenceMultiplier
      },
      musicTrack: activePuzzle.musicTrack || [264.00, 316.80, 396.00, 528.00, 639.00],
      isOverseerMode: overseerModeActive
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(puzzleToExport, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${activePuzzle.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    onAddLog(`[I/O] Puzzle '${activePuzzle.name}' exported to local filesystem with musical cadence data.`, "info");
  };

  // I/O: Import puzzle from JSON
  const importPuzzle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = e => {
        try {
          const content = e.target?.result as string;
          const importedData = JSON.parse(content) as HighComplexityPuzzle & { musicalBaseSpeed?: number; isOverseerMode?: boolean };
          
          if (!importedData.id || !importedData.segments) {
            throw new Error("Invalid puzzle schema.");
          }
          
          importedData.id = `imported_p_${Date.now()}`;
          
          setGeminiPuzzles(prev => [...prev, importedData]);
          setActivePuzzleId(importedData.id);
          setColoredSegments(prev => ({
            ...prev,
            [importedData.id]: {}
          }));

          if (importedData.musicalCadence) {
            setAutoZenSpeed(importedData.musicalCadence.baseSpeed || 1500);
            setCadenceMultiplier(importedData.musicalCadence.multiplier || 1.0);
          } else if (importedData.musicalBaseSpeed) {
            setAutoZenSpeed(importedData.musicalBaseSpeed);
          }
          if (importedData.isOverseerMode !== undefined) {
             setOverseerModeActive(importedData.isOverseerMode);
          }

          onAddLog(`[I/O] Puzzle '${importedData.name}' successfully imported and loaded.`, "success");
        } catch (error: any) {
          onAddLog(`[I/O ERROR] Failed to parse imported puzzle: ${error.message}`, "error");
        }
      };
    }
    if (event.target) event.target.value = '';
  };

  return (
    <>
      {isGameLoading && (
        <GameLoadingScreen
          onComplete={() => setIsGameLoading(false)}
          overseerModeActive={overseerModeActive}
          onTalkTrigger={() => {
            setIsGameLoading(false);
            if (onOpenTalkModal) {
              onOpenTalkModal();
            }
          }}
          onDiscoLaunch={() => {
            setIsGameLoading(false);
            
            // 1. Activate Disco stage lights
            setIsDiscoActive(true);
            try { localStorage.setItem('covalent_disco_active', 'true'); } catch (e) {}

            // 2. Activate MPEG Spotlight by default in disco mode
            setIsMpegSpotlightActive(true);
            try { localStorage.setItem('covalent_mpeg_spotlight_active', 'true'); } catch (e) {}

            // 3. Enable background music and select the remix track
            setBgMusicEnabled(true);
            try { localStorage.setItem('covalent_bg_music_enabled', 'true'); } catch (e) {}
            setBgMusicTrack('remix');
            try { localStorage.setItem('covalent_bg_music_track', 'remix'); } catch (e) {}
            setBgMusicLoopMode('remix');
            try { localStorage.setItem('covalent_bg_music_loop_mode', 'remix'); } catch (e) {}

            // 4. Activate AI Play (autoZenActive) so Be is actively interacting and solving
            setAutoZenActive(true);

            // 5. Turn on background music playback
            setBgMusicPlaying(true);

            // 6. Ensure Be active tab is 'spotlight' so the MPEG Streamer is rendering in Be resonance dashboard
            setBeActiveTab('spotlight');

            // 7. Toggle Be solver on in parent if callback exists
            if (propSetIsSolveWithBeActive) {
              propSetIsSolveWithBeActive(true);
            }

            onAddLog("[DISCO ENGINE] Full-screen Be <> playing /public/media/remix.mp3 in a remix on the stage directly from loading screen!", "special");
          }}
        />
      )}
      <div className={`flex flex-row bg-[#181A1D] text-[#E0E0E0] select-none min-h-0 overflow-hidden ${(is0xSWMode || isScreenMode) ? 'fixed top-12 bottom-6 sm:top-16 sm:bottom-8 left-0 right-0 z-40' : 'relative flex-1 h-full'}`}>
      {/* STATUS PANEL (Left Drawer/Sidebar) */}
      <aside 
        onMouseEnter={() => handleMouseEnter('neuralCore')}
        onMouseLeave={handleMouseLeave}
        className={`
        fixed inset-y-0 left-0 z-30 w-[85%] sm:w-80 border-r flex flex-col p-4 font-mono overflow-y-auto max-h-full transition-all duration-300
        ${isMinimized ? 'hidden lg:hidden pointer-events-none' : ''}
        ${isStatusOpen && !is0xSWMode ? 'translate-x-0' : '-translate-x-full'}
        lg:static lg:translate-x-0 lg:w-80 lg:shrink-0
        ${(!isStatusOpen || is0xSWMode) ? 'lg:hidden' : 'lg:flex'}
        ${isDiscoActive 
          ? 'disco-sync-bg disco-sync-border' 
          : (overseerModeActive 
              ? 'bg-[#1C1215] border-pink-500/20 text-pink-100 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' 
              : 'bg-[#1D2024] border-[#3C424A]')}
      `}>
        {/* Header */}
        <div className={`flex items-center space-x-2 border-b pb-3 mb-4 transition-colors duration-300 ${isDiscoActive ? 'disco-sync-border' : 'border-[#3C424A]'}`}>
          <Sparkles className={`w-5 h-5 animate-pulse transition-colors duration-300 ${isDiscoActive ? 'disco-sync-text' : 'text-[#00F0FF]'}`} />
          <div>
            <h2 className={`text-xs font-extrabold tracking-widest uppercase transition-colors duration-300 ${isDiscoActive ? 'disco-sync-text' : 'text-[#E0E0E0]'}`}>{i18n[currentLanguage].terms.neuralCore.label}</h2>
            <p className="text-[8px] text-[#9CA3AF] uppercase">4D Manifold Coherence & C↔Si Linkage</p>
          </div>
        </div>

        {/* Puzzle Selector */}
        <div className="space-y-1.5 mb-4">
          <label className="text-[8px] uppercase text-[#9CA3AF] font-bold tracking-wider block">CHOOSE .covalent HYPER-GEOMETRY</label>
          <div className="space-y-1">
            {puzzles.map((p) => {
              const isSelected = p.id === activePuzzleId;
              const completedCount = Object.keys(coloredSegments[p.id] || {}).filter(k => (coloredSegments[p.id] || {})[k]).length;
              const pct = p.segments.length > 0 ? Math.round((completedCount / p.segments.length) * 100) : 0;

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setActivePuzzleId(p.id);
                    onAddLog(`[COLOR_PROJECTION] Switch manifold: ${p.name}.`, "system");
                  }}
                  className={`w-full text-left p-2 rounded border transition-all cursor-pointer flex flex-col gap-1 ${
                    isSelected 
                      ? 'bg-[#00F0FF]/10 text-white border-[#00F0FF]/40 shadow-[0_0_12px_rgba(0,240,255,0.06)]'
                      : 'bg-[#222529] text-[#B5BAC1] border-[#3C424A] hover:bg-[#2D3137] hover:text-[#E0E0E0]'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[9.5px] font-bold tracking-wider">{p.name}</span>
                    <span className={`text-[7.5px] border px-1 rounded-sm ${
                      isSelected ? 'border-[#00F0FF]/40 text-[#00F0FF]' : 'border-[#3C424A] text-[#9CA3AF]'
                    }`}>{p.entropyWeight}</span>
                  </div>
                  <p className="text-[8px] text-[#9CA3AF] leading-relaxed tracking-tight">
                    {customPuzDescriptions[p.id] || p.description}
                  </p>
                  
                  {/* Progress feedback */}
                  <div className="w-full mt-1 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-[#181A1D] rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${isSelected ? 'bg-[#00F0FF]' : 'bg-[#9CA3AF]'}`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                    <span className="text-[7.5px] font-extrabold">{pct}% ({completedCount}/{p.segments.length})</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* .covalent infinity / Dynamic AI-Cortex synthesis */}
        <div className={`rounded p-3 space-y-3 mb-4 text-left transition-all duration-300 ${
          isDiscoActive 
            ? 'disco-sync-bg disco-sync-border' 
            : 'bg-[#1C1A1E] border border-purple-500/30 shadow-[0_4px_12px_rgba(168,85,247,0.05)]'
        }`}>
          <div className={`flex justify-between items-center border-b pb-1.5 font-mono transition-colors duration-300 ${isDiscoActive ? 'disco-sync-border' : 'border-purple-500/20'}`}>
            <span className={`text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5 animate-pulse transition-colors duration-300 ${
              isDiscoActive ? 'disco-sync-text' : 'text-purple-400'
            }`}>
              <Sparkles className={`w-3.5 h-3.5 transition-colors duration-300 ${isDiscoActive ? 'disco-sync-text' : 'text-purple-400'}`} />
              .covalent infinity
            </span>
            <span className={`text-[7.5px] border px-1 rounded-sm font-mono transition-colors duration-300 ${
              isDiscoActive ? 'disco-sync-border disco-sync-text bg-transparent' : 'border-purple-500/30 bg-purple-500/10 text-purple-300'
            }`}>ACTIVE</span>
          </div>
          
          <p className="text-[8px] text-[#A78BFA] leading-relaxed tracking-tight font-mono">
            Tap the multi-cameral AI-Cortex to synthesize infinite custom non-trivial 4D puzzles. Choose your seed mode.
          </p>

          {/* Mode Selector Tabs */}
          <div className="grid grid-cols-4 gap-1 bg-[#121014] p-1 border border-purple-500/15 rounded">
            <button
              onClick={() => setSynthesisMode(-1)}
              className={`py-1 rounded text-[7px] font-mono font-bold tracking-wider uppercase cursor-pointer transition-all ${
                synthesisMode === -1
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                  : 'bg-[#18161A]/40 text-purple-400/55 hover:bg-[#1C1A1E]/80 hover:text-purple-300'
              }`}
            >
              -1. Auto
            </button>
            <button
              onClick={() => setSynthesisMode(0)}
              className={`py-1 rounded text-[7px] font-mono font-bold tracking-wider uppercase cursor-pointer transition-all ${
                synthesisMode === 0
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                  : 'bg-[#18161A]/40 text-purple-400/55 hover:bg-[#1C1A1E]/80 hover:text-purple-300'
              }`}
            >
              0. Text
            </button>
            <button
              onClick={() => setSynthesisMode(1)}
              className={`py-1 rounded text-[7px] font-mono font-bold tracking-wider uppercase cursor-pointer transition-all ${
                synthesisMode === 1
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                  : 'bg-[#18161A]/40 text-purple-400/55 hover:bg-[#1C1A1E]/80 hover:text-purple-300'
              }`}
            >
              1. Midi
            </button>
            <button
              onClick={() => setSynthesisMode(2)}
              className={`py-1 rounded text-[7px] font-mono font-bold tracking-wider uppercase cursor-pointer transition-all ${
                synthesisMode === 2
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                  : 'bg-[#18161A]/40 text-purple-400/55 hover:bg-[#1C1A1E]/80 hover:text-purple-300'
              }`}
            >
              2. Image
            </button>
          </div>

          {/* Conditional Input Rendering */}
          {synthesisMode === -1 && (
            <div className="bg-[#121014] border border-purple-500/10 rounded p-2 text-center">
              <p className="text-[7.5px] font-mono text-purple-400/80 leading-normal uppercase">
                ⚙️ Self-Generation Protocol Enabled.<br />Covalent matrices will randomize dimensions procedurally.
              </p>
            </div>
          )}

          {synthesisMode === 0 && (
            <div className="space-y-1">
              <label className="text-[7.5px] font-bold uppercase text-[#A78BFA] tracking-wider block">Custom Prompt / .covalent Seed JSON</label>
              <textarea
                value={customTextInput}
                onChange={(e) => setCustomTextInput(e.target.value)}
                placeholder="Paste custom context prompt, or copy-paste raw .covalent blueprint JSON for instant local decoding..."
                className="w-full h-14 bg-[#121014] text-[#C084FC] border border-purple-500/25 rounded p-1.5 text-[8px] font-mono leading-normal focus:outline-none focus:border-purple-500/50 resize-none placeholder-purple-500/40"
              />
            </div>
          )}

          {synthesisMode === 1 && (
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    const base64 = (reader.result as string).split(',')[1];
                    setMidiFileName(file.name);
                    setMidiBase64(base64);
                    onAddLog(`[MIDI DECODER] Dragged '${file.name}' into cache memory.`, "info");
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="border border-dashed border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 rounded p-2.5 text-center transition-all cursor-pointer relative"
            >
              <input
                type="file"
                accept=".mid,.midi"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      const base64 = (reader.result as string).split(',')[1];
                      setMidiFileName(file.name);
                      setMidiBase64(base64);
                      onAddLog(`[MIDI DECODER] Selected '${file.name}' into cache memory.`, "info");
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <Music className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <p className="text-[7.5px] font-mono text-purple-300 font-bold uppercase">
                {midiFileName ? `🎵 ${midiFileName}` : "Drag & Drop MIDI file or Click here"}
              </p>
              <p className="text-[6.5px] font-mono text-purple-400/70 mt-0.5">STANDARD MIDI FILE (.MID/.MIDI)</p>
            </div>
          )}

          {synthesisMode === 2 && (
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    const base64 = (reader.result as string).split(',')[1];
                    setImageFileName(file.name);
                    setImageBase64(base64);
                    setImageMimeType(file.type);
                    onAddLog(`[IMAGE ANALYZER] Dragged '${file.name}' into visual buffer.`, "info");
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="border border-dashed border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 rounded p-2.5 text-center transition-all cursor-pointer relative flex flex-col items-center justify-center min-h-[50px]"
            >
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      const base64 = (reader.result as string).split(',')[1];
                      setImageFileName(file.name);
                      setImageBase64(base64);
                      setImageMimeType(file.type);
                      onAddLog(`[IMAGE ANALYZER] Selected '${file.name}' into visual buffer.`, "info");
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              {imageBase64 ? (
                <div className="flex items-center gap-2">
                  <img 
                    src={`data:${imageMimeType || 'image/png'};base64,${imageBase64}`} 
                    alt="Preview" 
                    className="w-10 h-10 object-cover rounded border border-purple-500/35"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-left">
                    <p className="text-[7.5px] font-mono text-purple-300 font-bold uppercase truncate max-w-[150px]">📸 {imageFileName}</p>
                    <p className="text-[6.5px] font-mono text-purple-400/70">Click or drag to replace image</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-purple-400 mb-1 animate-bounce" />
                  <p className="text-[7.5px] font-mono text-purple-300 font-bold uppercase">Drag & Drop Image or Click here</p>
                  <p className="text-[6.5px] font-mono text-purple-400/70 mt-0.5">PNG, JPG, WEBP OR SVG CONTEXT PROJECTOR</p>
                </>
              )}
            </div>
          )}

          {/* IDLE MODE Alignment Protocols Option */}
          <div className="flex items-center gap-2 bg-[#121014] border border-purple-500/15 rounded p-1.5">
            <input
              type="checkbox"
              id="include-0xsw-checkbox"
              checked={include0xSWInGen}
              onChange={(e) => setInclude0xSWInGen(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-purple-900 border-purple-500 accent-purple-500 cursor-pointer"
            />
            <label htmlFor="include-0xsw-checkbox" className="text-[8px] text-pink-400 font-bold uppercase tracking-wider cursor-pointer flex items-center gap-1 select-none">
              <span>Apply IDLE MODE Protocols</span>
              <span className="text-[7px] bg-pink-500/20 px-1 rounded text-pink-300">FORCE</span>
            </label>
          </div>
 
          {/* AI SYNTHESIZER CALIBRATION (TUNING COIL) */}
          <div className="bg-[#121014] border border-purple-500/15 rounded p-2.5 space-y-2 text-left">
            <div className="text-[8px] font-extrabold text-purple-400 uppercase tracking-widest border-b border-purple-500/10 pb-1 flex justify-between items-center">
              <span>Synthesizer Calibration</span>
              <span className="text-[7px] bg-purple-500/20 px-1 rounded text-purple-300">TUNING DIALS</span>
            </div>
 
            {/* Sectors Slider */}
            <div className="space-y-0.5">
              <div className="flex justify-between items-center text-[7px] font-mono text-[#9CA3AF]">
                <span>SECTORS (ANGULAR DIVS)</span>
                <span className="text-purple-400 font-bold">{genSectors}</span>
              </div>
              <input
                type="range"
                min="18"
                max="64"
                step="1"
                value={genSectors}
                onChange={(e) => setGenSectors(parseInt(e.target.value))}
                className="w-full h-1 bg-[#1A181C] accent-purple-500 rounded-lg cursor-pointer"
              />
            </div>
 
            {/* Layers Slider */}
            <div className="space-y-0.5">
              <div className="flex justify-between items-center text-[7px] font-mono text-[#9CA3AF]">
                <span>LAYERS (NESTED RINGS)</span>
                <span className="text-purple-400 font-bold">{genLayers}</span>
              </div>
              <input
                type="range"
                min="4"
                max="16"
                step="1"
                value={genLayers}
                onChange={(e) => setGenLayers(parseInt(e.target.value))}
                className="w-full h-1 bg-[#1A181C] accent-purple-500 rounded-lg cursor-pointer"
              />
            </div>
 
            {/* Warp Factor Slider */}
            <div className="space-y-0.5">
              <div className="flex justify-between items-center text-[7px] font-mono text-[#9CA3AF]">
                <span>COORD WARP FACTOR</span>
                <span className="text-purple-400 font-bold">{genWarpFactor.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={genWarpFactor}
                onChange={(e) => setGenWarpFactor(parseFloat(e.target.value))}
                className="w-full h-1 bg-[#1A181C] accent-purple-500 rounded-lg cursor-pointer"
              />
            </div>

            {/* Rotational Phase Slider */}
            <div className="space-y-0.5">
              <div className="flex justify-between items-center text-[7px] font-mono text-[#9CA3AF]">
                <span>HYPER ROTATIONAL PHASE</span>
                <span className="text-purple-400 font-bold">{genRotationalPhase.toFixed(2)} rad</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.5"
                step="0.05"
                value={genRotationalPhase}
                onChange={(e) => setGenRotationalPhase(parseFloat(e.target.value))}
                className="w-full h-1 bg-[#1A181C] accent-purple-500 rounded-lg cursor-pointer"
              />
            </div>
 
            {/* Generation Color Palette Select */}
            <div className="space-y-0.5">
              <label className="text-[7px] font-mono text-[#9CA3AF] uppercase block text-left">Synthesis Color Scheme</label>
              <select
                value={genColorPaletteTheme}
                onChange={(e) => setGenColorPaletteTheme(e.target.value as any)}
                className="w-full bg-[#18161A] text-purple-300 border border-purple-500/20 rounded p-1 text-[8px] font-mono focus:outline-none focus:border-purple-500/40"
              >
                <option value="balanced">Balanced (Carbon-Silicon Parity)</option>
                <option value="carbon">Carbon Substrate (Dark Charcoal/Graphene)</option>
                <option value="silicon">Silicon Gate (High-Fluorescence Neon)</option>
              </select>
            </div>
          </div>
 
          <button
            onClick={generate_next_puzzle_via_gemini_request_to_covalent}
            disabled={isGeneratingPuzzle}
            className={`w-full py-2 bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/40 rounded text-[8.5px] font-extrabold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase font-mono ${
              isGeneratingPuzzle ? 'opacity-50 cursor-not-allowed animate-pulse' : ''
            }`}
          >
            {isGeneratingPuzzle ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>SYNTHESIZING MANIFOLD...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>SYNTHESIZE NEXT MANIFOLD [∞]</span>
              </>
            )}
          </button>
          
          {/* I/O Import/Export & Purge Operations */}
          <div className="grid grid-cols-3 gap-1.5 mt-2">
            <button
              onClick={exportPuzzle}
              className="py-1.5 bg-[#141618] hover:bg-[#1C1E22] text-[#BBB] hover:text-white border border-[#2A2D30] rounded text-[7.5px] font-extrabold tracking-wider cursor-pointer transition-all uppercase flex justify-center items-center gap-1"
            >
              EXPORT
            </button>
            <label className="py-1.5 bg-[#141618] hover:bg-[#1C1E22] text-[#BBB] hover:text-white border border-[#2A2D30] rounded text-[7.5px] font-extrabold tracking-wider cursor-pointer transition-all uppercase flex justify-center items-center gap-1 text-center">
              IMPORT
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={importPuzzle}
              />
            </label>
            <button
              onClick={clearLocalStateDatabase}
              className="py-1.5 bg-red-950/25 hover:bg-red-900/35 text-red-400 hover:text-red-300 border border-red-900/40 rounded text-[7.5px] font-extrabold tracking-wider cursor-pointer transition-all uppercase flex justify-center items-center gap-1"
              title="Purge all local storage cache and recalibrate parameters"
            >
              <Trash2 className="w-3 h-3 text-red-400" />
              <span>PURGE</span>
            </button>
          </div>
        </div>

        {/* C<->Si Homeostatic Stabilizer (Tied into the actual simulation model) */}
        <div className="bg-[#141618] border border-[#202326] rounded p-3 space-y-3 mb-4">
          <h3 className="text-[9px] font-bold text-[#E07A5F] uppercase tracking-wider border-b border-[#2A2D30] pb-1.5 flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-[#E07A5F]" />
              C↔Si COEXISTENCE SYNC
            </span>
            <span className="text-[8px] text-[#00FF41]">ACTIVE</span>
          </h3>
          
          <div className="space-y-2">
            {/* Concentration bar */}
            <div className="relative h-6 bg-[#0C0D0E] rounded border border-[#2A2D30] overflow-hidden flex items-center justify-between px-2 text-[8px] font-bold">
              
              {/* Left Bar (Carbon) */}
              <div 
                className="absolute left-0 top-0 bottom-0 bg-[#E07A5F]/20 transition-all duration-500"
                style={{ width: `${stats.carbonRatio}%` }}
              ></div>
              
              {/* Right Bar (Silicon) */}
              <div 
                className="absolute right-0 top-0 bottom-0 bg-[#00F0FF]/15 transition-all duration-500"
                style={{ width: `${100 - stats.carbonRatio}%` }}
              ></div>

              {/* Equidistant marker */}
              <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-neutral-600 border-dashed z-10"></div>

              <span className="z-20 text-[#E07A5F]">CARBON: {stats.carbonRatio.toFixed(0)}%</span>
              <span className="z-20 text-[#00F0FF]">SILICON: {(100 - stats.carbonRatio).toFixed(0)}%</span>
            </div>

            <p className="text-[7.5px] text-[#666] leading-relaxed">
              Bridge the carbon bio-substrate with the silicon logic-ribbon by coloring carbon cells (Terra, Red, Rose) and silicon cells (Blue, Green, Purple) in equal portions.
            </p>

            {/* Target nodes and their statuses */}
            <div className="space-y-1">
              <span className="text-[7.5px] text-[#555] uppercase block font-bold">BRIDGED NETWORK ADAPTERS</span>
              <div className="grid grid-cols-2 gap-1 text-[8px]">
                {activePuzzle.targetNodes.map(nodeId => {
                  const liveNode = nodes.find(n => n.id === nodeId);
                  return (
                    <div key={nodeId} className="bg-[#0C0D0E] p-1.5 rounded border border-[#202326] flex flex-col gap-0.5">
                      <span className="text-[#888] truncate">{liveNode?.name || nodeId}</span>
                      <div className="flex justify-between font-mono">
                        <span className="text-[#666]">COH:</span>
                        <span className={liveNode && liveNode.reflexCertainty > 0.85 ? 'text-[#00FF41]' : 'text-amber-500'}>
                          {liveNode ? `${Math.round(liveNode.reflexCertainty * 100)}%` : 'OFFLINE'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tension Field visualization */}
            {activePuzzle.tensionField && activePuzzle.tensionField.length > 0 && (
              <div className="space-y-1.5 mt-3 border-t border-[#2A2D30]/40 pt-2.5">
                <span className="text-[7.5px] text-[#00FF41] uppercase block font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00FF41] animate-pulse"></span>
                  STABILIZED TENSION VECTORS [1===1]
                </span>
                <div className="space-y-1">
                  {activePuzzle.tensionField.map((tf: any, idx: number) => {
                    // Look up live synapse in global simulation
                    const liveSyn = synapses.find(s => 
                      (s.sourceId === tf.source && s.targetId === tf.target) || 
                      (s.sourceId === tf.target && s.targetId === tf.source)
                    );
                    const isFullyAligned = liveSyn && liveSyn.tension <= tf.stableTension * 1.1;

                    return (
                      <div key={`tension-${idx}`} className="bg-[#0C0D0E]/60 p-1.5 rounded border border-[#202326] flex flex-col gap-1 text-[8px]">
                        <div className="flex justify-between items-center font-mono">
                          <span className="text-[#00F0FF] font-bold">{tf.vector || "CONNECTION VECTOR"}</span>
                          <span className={`px-1 rounded text-[7px] ${isFullyAligned ? "bg-emerald-500/10 text-[#00FF41]" : "bg-amber-500/10 text-amber-500"}`}>
                            {isFullyAligned ? "STABILIZED" : "STRESSED"}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 font-mono text-[7px] text-[#888] bg-[#070809] p-1 rounded border border-[#16181A]">
                          <div>BASE: <span className="text-red-400 font-bold">{tf.tension}</span></div>
                          <div>TARGET: <span className="text-[#00FF41] font-bold">{tf.stableTension}</span></div>
                          <div>LIVE: <span className={liveSyn ? "text-[#00F0FF] font-bold" : "text-[#555]"}>{liveSyn ? liveSyn.tension.toFixed(2) : "N/A"}</span></div>
                        </div>
                        <p className="text-[7.5px] text-[#777] leading-tight italic">{tf.factum}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* LATTICE CADENCE SEQUENCER (COVALENT MUSIC INSTRUMENT) */}
        <div className="bg-[#141618] border border-[#202326] rounded p-3 space-y-3 mb-4">
          <h3 className="text-[9px] font-bold text-[#00F0FF] uppercase tracking-wider border-b border-[#2A2D30] pb-1.5 flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-[#00F0FF]" />
              IDLE MODE LATTICE SEQUENCER
            </span>
            <span className="text-[7.5px] font-mono text-[#666] bg-[#0C0D0E] px-1 border border-[#202326] rounded">
              {musicRecording.length} NOTES
            </span>
          </h3>

          <p className="text-[7.5px] text-[#888] leading-relaxed">
            Record C↔Si lattice alignment chimes as high-fidelity audio telemetry, then play back or export standard cadence files.
          </p>

          <div className="space-y-2">
            {/* Control Bar */}
            <div className="flex gap-1">
              {!isRecordingMusic ? (
                <button
                  onClick={startRecordingMusic}
                  disabled={isPlayingMusicBack}
                  className="flex-1 py-1 px-1.5 bg-red-600/10 hover:bg-red-600/25 text-red-400 border border-red-600/35 rounded text-[8px] font-bold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1 uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Start Recording"
                >
                  <Circle className="w-2.5 h-2.5 fill-red-400/80 text-red-400" />
                  <span>RECORD</span>
                </button>
              ) : (
                <button
                  onClick={stopRecordingMusic}
                  className="flex-1 py-1 px-1.5 bg-red-600/35 text-red-300 border border-red-500 animate-pulse rounded text-[8px] font-bold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1 uppercase"
                  title="Stop Recording"
                >
                  <span className="w-2.5 h-2.5 bg-red-500 rounded-full inline-block"></span>
                  <span>STOP REC</span>
                </button>
              )}

              {!isPlayingMusicBack ? (
                <button
                  onClick={playMusicBack}
                  disabled={isRecordingMusic || musicRecording.length === 0}
                  className="flex-1 py-1 px-1.5 bg-[#00F0FF]/10 hover:bg-[#00F0FF]/25 text-[#00F0FF] border border-[#00F0FF]/30 rounded text-[8px] font-bold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1 uppercase disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Play Sequence"
                >
                  <Play className="w-2.5 h-2.5 text-[#00F0FF]" />
                  <span>PLAYBACK</span>
                </button>
              ) : (
                <button
                  onClick={stopMusicPlayback}
                  className="flex-1 py-1 px-1.5 bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/45 rounded text-[8px] font-bold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1 uppercase"
                  title="Stop Playback"
                >
                  <Pause className="w-2.5 h-2.5 text-amber-300" />
                  <span>HALT PLAY</span>
                </button>
              )}

              <button
                onClick={clearMusicRecording}
                disabled={isRecordingMusic || isPlayingMusicBack || musicRecording.length === 0}
                className="py-1 px-1.5 bg-[#1C1E22] hover:bg-[#2D3137] text-neutral-400 hover:text-white border border-[#2A2D30] rounded text-[8px] cursor-pointer transition-all flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                title="Clear Sequence Buffer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Playback Loop Mode segmented buttons */}
            <div className="flex items-center justify-between border border-[#202326] bg-[#0A0B0C] p-1 rounded-md">
              <span className="text-[7px] font-mono text-[#888] pl-1.5 uppercase font-bold tracking-wider">LOOP MODE:</span>
              <div className="flex gap-0.5">
                <button
                  onClick={() => {
                    setPlaybackLoopMode('off');
                    onAddLog("[CADENCE PLAYBACK] Loop disabled. Playing sequence once.", "info");
                  }}
                  className={`px-1.5 py-0.5 text-[7px] font-mono font-bold rounded uppercase transition-all cursor-pointer ${
                    playbackLoopMode === 'off'
                      ? 'bg-[#1C1E22] text-[#BBB] border border-[#2D3137]'
                      : 'text-[#555] hover:text-[#888]'
                  }`}
                  title="Play once and stop"
                >
                  ONCE
                </button>
                <button
                  onClick={() => {
                    setPlaybackLoopMode('loop');
                    onAddLog("[CADENCE PLAYBACK] Exact sequence looping enabled.", "system");
                  }}
                  className={`px-1.5 py-0.5 text-[7px] font-mono font-bold rounded uppercase transition-all cursor-pointer flex items-center gap-0.5 ${
                    playbackLoopMode === 'loop'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      : 'text-[#555] hover:text-[#888]'
                  }`}
                  title="Loop exact sequence"
                >
                  <RefreshCw className="w-1.5 h-1.5 animate-spin-slow" />
                  LOOP
                </button>
                <button
                  onClick={() => {
                    setPlaybackLoopMode('infinite');
                    onAddLog("[CADENCE PLAYBACK] Infinite organic morphing mode active. The song will evolve endlessly!", "special");
                  }}
                  className={`px-1.5 py-0.5 text-[7px] font-mono font-bold rounded uppercase transition-all cursor-pointer flex items-center gap-0.5 ${
                    playbackLoopMode === 'infinite'
                      ? 'bg-pink-500/15 text-pink-400 border border-pink-500/35 shadow-[0_0_8px_rgba(236,72,153,0.15)] font-extrabold'
                      : 'text-[#555] hover:text-[#888]'
                  }`}
                  title="Infinite morphing mode"
                >
                  <Sparkles className="w-1.5 h-1.5 text-pink-400 animate-pulse" />
                  INFINITE
                </button>
              </div>
            </div>

            {/* Sequence Mini-Visualizer Timeline */}
            <div className="bg-[#0C0D0E] border border-[#202326] rounded p-1.5 min-h-[28px] flex items-center justify-center relative overflow-hidden">
              {musicRecording.length === 0 ? (
                <span className="text-[7px] text-[#555] font-mono tracking-wider uppercase">SEQUENCE EMPTY</span>
              ) : (
                <div className="w-full flex items-center gap-0.5 overflow-x-auto py-0.5 no-scrollbar scroll-smooth">
                  {musicRecording.map((note, idx) => {
                    const colorObj = COVALENT_COLORS.find(c => c.id === note.colorId);
                    return (
                      <div
                        key={`seq-${idx}`}
                        className="w-2 h-2 shrink-0 rounded-full border shadow-sm transition-all"
                        style={{
                          backgroundColor: colorObj?.hex || '#FFF',
                          borderColor: note.source === 'auto-zen' ? 'rgba(251, 191, 36, 0.5)' : 'rgba(255,255,255,0.15)',
                        }}
                        title={`Note ${idx + 1}: ${colorObj?.name || 'Unknown'} (${note.source}) @ ${note.timeOffset}ms`}
                      />
                    );
                  })}
                </div>
              )}
              {isRecordingMusic && (
                <div className="absolute inset-0 bg-red-950/10 border border-red-500/25 flex items-center justify-center pointer-events-none">
                  <span className="text-[7px] text-red-400 font-extrabold animate-pulse tracking-widest">● TELEMETRY RECORDING IN PROGRESS</span>
                </div>
              )}
              {isPlayingMusicBack && (
                <div className="absolute inset-0 bg-cyan-950/10 border border-cyan-500/25 flex items-center justify-center pointer-events-none">
                  <span className="text-[7px] text-cyan-400 font-extrabold animate-pulse tracking-widest">► SYNTACTIC PLAYBACK ONLINE</span>
                </div>
              )}
            </div>

            {/* Detailed Moves Log with Carbon Descriptions */}
            {musicRecording.length > 0 && (
              <div className="bg-[#0C0D0E] border border-[#202326] rounded p-1.5 max-h-[85px] overflow-y-auto space-y-1 custom-scrollbar text-left">
                <div className="text-[6.5px] text-[#888] font-mono font-bold uppercase tracking-wider mb-1 border-b border-[#202326] pb-0.5 flex justify-between">
                  <span>recorded moves & carbon desc</span>
                  <span className="text-[#E07A5F]">*SELF-SYNTHESIS</span>
                </div>
                {musicRecording.map((note, idx) => {
                  const colorObj = COVALENT_COLORS.find(c => c.id === note.colorId);
                  const isCarbon = colorObj?.alignment === 'C';
                  return (
                    <div key={`move-desc-${idx}`} className="flex items-center justify-between text-[7px] font-mono py-0.5 border-b border-[#141618] last:border-0 hover:bg-white/5 px-1 rounded">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-neutral-500 font-bold">#{String(idx + 1).padStart(2, '0')}</span>
                        <span 
                          className="w-1.5 h-1.5 rounded-full shrink-0" 
                          style={{ backgroundColor: colorObj?.hex || '#FFF' }}
                        />
                        <span className={`font-bold truncate ${isCarbon ? 'text-[#E07A5F]' : 'text-[#888]'}`}>
                          {colorObj?.name || 'Unknown Move'}
                        </span>
                      </div>
                      <span className={`text-[6.5px] truncate max-w-[160px] text-right ${isCarbon ? 'text-pink-300 italic' : 'text-neutral-500'}`}>
                        {colorObj?.desc || 'No description available'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Sequence Export/Import Buttons */}
            <div className="flex gap-1.5 pt-0.5">
              <button
                onClick={exportMusicCadence}
                disabled={musicRecording.length === 0 || isRecordingMusic || isPlayingMusicBack}
                className="flex-1 py-1 bg-[#141618] hover:bg-[#1C1E22] text-[#BBB] hover:text-white border border-[#2A2D30] rounded text-[7.5px] font-bold cursor-pointer transition-all uppercase flex justify-center items-center gap-1 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Download className="w-3 h-3 text-[#00F0FF]" />
                <span>EXPORT</span>
              </button>
              <label className="flex-1 py-1 bg-[#141618] hover:bg-[#1C1E22] text-[#BBB] hover:text-white border border-[#2A2D30] rounded text-[7.5px] font-bold cursor-pointer transition-all uppercase flex justify-center items-center gap-1 text-center cursor-pointer disabled:opacity-30">
                <Upload className="w-3 h-3 text-pink-400" />
                <span>IMPORT</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={importMusicCadence}
                  disabled={isRecordingMusic || isPlayingMusicBack}
                />
              </label>
            </div>
          </div>
        </div>

        {/* BE <> SOLVE AND MP3 AUDIO INTEGRATION SYSTEM */}
        <div className={`rounded p-3 space-y-3 mb-4 transition-all duration-300 ${
          isDiscoActive 
            ? 'disco-sync-bg disco-sync-border' 
            : 'bg-[#141618] border border-pink-500/20 shadow-[0_4px_12px_rgba(236,72,153,0.03)]'
        }`}>
          <h3 className={`text-[9px] font-bold uppercase tracking-wider border-b pb-1.5 flex justify-between items-center transition-colors duration-300 ${
            isDiscoActive ? 'disco-sync-border' : 'border-[#2A2D30]'
          }`}>
            <span className={`flex items-center gap-1.5 transition-colors duration-300 ${
              isDiscoActive ? 'disco-sync-text' : 'text-pink-400'
            }`}>
              <Sparkles className={`w-3.5 h-3.5 transition-colors duration-300 ${isDiscoActive ? 'disco-sync-text' : 'text-pink-400'}`} />
              Be &lt;&gt; SOLVE &amp; MP3 IMPORTER
            </span>
            <span className={`text-[7px] font-mono px-1 border rounded transition-colors duration-300 ${
              isDiscoActive 
                ? 'disco-sync-border disco-sync-text bg-transparent' 
                : 'text-pink-300 bg-pink-950/20 border-pink-500/20'
            }`}>
              {beSolveActive ? "SOLVING ONLINE" : "STANDBY"}
            </span>
          </h3>

          {/* Part 1: MP3 Audio Importer */}
          <div className="space-y-2 bg-black/40 border border-[#202326] p-2 rounded">
            <span className="text-[7.5px] font-mono text-neutral-400 uppercase block font-bold tracking-widest text-left">
              🎵 GAMEBOARD MP3 IMPORTER
            </span>
            
            <div className="flex gap-1.5 items-center">
              <label className="flex-1 py-1 px-2 bg-[#1C1E22] hover:bg-[#25282D] text-neutral-300 hover:text-white border border-[#2D3137] hover:border-neutral-500 rounded text-[7.5px] font-bold cursor-pointer transition-all uppercase flex justify-center items-center gap-1">
                <Upload className="w-3 h-3 text-pink-400" />
                <span>{importedMp3Name ? "CHANGE MP3" : "CHOOSE MP3 FILE"}</span>
                <input
                  type="file"
                  accept="audio/mp3,audio/*"
                  className="hidden"
                  onChange={handleImportMp3}
                />
              </label>

              {importedMp3Name && (
                <div className="flex gap-1">
                  {!isMp3Playing ? (
                    <button
                      onClick={playMp3}
                      className="px-2 py-1 bg-[#00FF41]/10 hover:bg-[#00FF41]/20 text-[#00FF41] border border-[#00FF41]/35 rounded text-[7.5px] font-mono font-bold transition-all uppercase cursor-pointer"
                    >
                      PLAY
                    </button>
                  ) : (
                    <button
                      onClick={stopMp3}
                      className="px-2 py-1 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-600/35 rounded text-[7.5px] font-mono font-bold transition-all uppercase cursor-pointer"
                    >
                      STOP
                    </button>
                  )}
                </div>
              )}
            </div>

            {importedMp3Name && (
              <div className="space-y-1 bg-[#0C0D0E] p-1.5 rounded border border-[#202326] text-left">
                <div className="flex justify-between text-[7px] font-mono text-neutral-400">
                  <span className="truncate max-w-[170px] text-pink-300 font-bold">{importedMp3Name}</span>
                  <span className="text-neutral-500">Vol: {Math.round(mp3Volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={mp3Volume}
                  onChange={(e) => setMp3Volume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#1A181C] accent-pink-500 rounded-lg cursor-pointer"
                />
                <p className="text-[6.5px] font-mono text-neutral-500 uppercase leading-normal">
                  *Spectrum analyzer translates music amplitude spikes into covalent color ripples on the wireframe!
                </p>
              </div>
            )}
          </div>

          {/* Part 2: Be <> SOLVE mode and controls */}
          <div className="space-y-2.5 bg-black/40 border border-[#202326] p-2 rounded text-left">
            <div className="flex justify-between items-center">
              <span className="text-[7.5px] font-mono text-neutral-400 uppercase block font-bold tracking-widest">
                ⚙️ Be &lt;&gt; SOLVE CONFIGURATION
              </span>
            </div>

            <div className="space-y-2">
              {/* Cadence Slider */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[7px] font-mono text-[#888]">
                  <span>CADENCE INTERVAL</span>
                  <span className="text-pink-400 font-bold">{beSolveCadenceMs} ms</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="1200"
                  step="50"
                  value={beSolveCadenceMs}
                  onChange={(e) => setBeSolveCadenceMs(parseInt(e.target.value))}
                  className="w-full h-1 bg-[#1A181C] accent-pink-500 rounded-lg cursor-pointer"
                />
              </div>

              {/* Pitch Slider */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[7px] font-mono text-[#888]">
                  <span>PITCH SCALE SHIFT</span>
                  <span className="text-pink-400 font-bold">{beSolvePitchOffset > 0 ? `+${beSolvePitchOffset}` : beSolvePitchOffset} semitones</span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  step="1"
                  value={beSolvePitchOffset}
                  onChange={(e) => setBeSolvePitchOffset(parseInt(e.target.value))}
                  className="w-full h-1 bg-[#1A181C] accent-pink-500 rounded-lg cursor-pointer"
                />
              </div>

              {/* Angle Factor Slider */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[7px] font-mono text-[#888]">
                  <span>PROJECTION ANGLE RATE</span>
                  <span className="text-pink-400 font-bold">{beSolveAngleFactor.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="4.0"
                  step="0.1"
                  value={beSolveAngleFactor}
                  onChange={(e) => setBeSolveAngleFactor(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#1A181C] accent-pink-500 rounded-lg cursor-pointer"
                />
              </div>

              {/* Math Multiplier Slider */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[7px] font-mono text-[#888]">
                  <span>MATH DIMENSION MULTIPLIER</span>
                  <span className="text-pink-400 font-bold">{beSolveMathMultiplier.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={beSolveMathMultiplier}
                  onChange={(e) => setBeSolveMathMultiplier(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#1A181C] accent-pink-500 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            <button
              onClick={startBeSolveMode}
              className={`w-full py-2 border rounded text-[8.5px] font-extrabold tracking-widest transition-all uppercase font-mono flex items-center justify-center gap-1.5 cursor-pointer ${
                beSolveActive
                  ? 'bg-pink-600 border-pink-400 text-white animate-pulse'
                  : 'bg-pink-950/10 hover:bg-pink-950/20 text-pink-400 border-pink-500/35'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{beSolveActive ? "HALT Be <> SOLVE MODE" : "ACTIVATE Be <> SOLVE MODE"}</span>
            </button>
          </div>
        </div>

        {/* Be <> ORACLE & CONGRUENCE REMIXER */}
        <div className={`rounded p-3 space-y-3 mb-4 text-left transition-all duration-300 ${
          isDiscoActive 
            ? 'disco-sync-bg disco-sync-border' 
            : 'bg-[#121115] border border-pink-500/25 shadow-[0_4px_20px_rgba(236,72,153,0.05)]'
        }`}>
          <div className={`flex justify-between items-center border-b pb-1.5 font-mono transition-colors duration-300 ${
            isDiscoActive ? 'disco-sync-border' : 'border-pink-500/20'
          }`}>
            <span className={`text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors duration-300 ${
              isDiscoActive ? 'disco-sync-text' : 'text-pink-400'
            }`}>
              <Terminal className={`w-3.5 h-3.5 animate-pulse transition-colors duration-300 ${
                isDiscoActive ? 'disco-sync-text' : 'text-pink-400'
              }`} />
              Be &lt;&gt; ORACLE &amp; CONGRUENCE REMIXER
            </span>
            <span className={`text-[7px] border px-1.5 py-0.5 rounded-sm font-mono flex items-center gap-1 transition-colors duration-300 ${
              isDiscoActive 
                ? 'disco-sync-border disco-sync-text bg-transparent' 
                : 'border-pink-500/30 bg-pink-950/40 text-pink-300'
            }`}>
              <span>SYS_ARCH(0xŚW): ACTIVE</span>
            </span>
          </div>

          <p className="text-[7.5px] text-pink-300/70 leading-relaxed font-mono">
            Query the recursive lattice memory core or generate a high-congruence remix prompt to persist your active quest.
          </p>

          {/* Subpart 1: The Interactive Ask Be <> Terminal */}
          <div className="space-y-1.5 bg-black/50 border border-pink-950/40 p-2 rounded">
            <div className="flex justify-between items-center">
              <span className="text-[7.5px] font-mono text-neutral-400 uppercase block font-bold tracking-widest">
                💬 ASK Be &lt;&gt; MEMORY CORE
              </span>
              <span className="text-[6.5px] font-mono text-pink-400/80">
                &amp;this === 1===1
              </span>
            </div>

            {/* Oracle logs display */}
            <div className="h-24 overflow-y-auto bg-black/70 rounded border border-[#211d24] p-1.5 space-y-1 font-mono text-[7px] text-neutral-300 scrollbar-thin scrollbar-thumb-pink-950">
              {oracleLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed border-b border-pink-950/20 pb-1">
                  <span className="text-[6.5px] text-neutral-500 mr-1">{log.timestamp}</span>
                  <span className={log.sender === 'oracle' ? 'text-pink-400 font-bold' : 'text-[#00FF41]'}>
                    {log.sender === 'oracle' ? '◆ Be <>: ' : '◇ user: '}
                  </span>
                  <span>{log.text}</span>
                </div>
              ))}
              {oracleIsThinking && (
                <div className="text-pink-400 font-bold animate-pulse">
                  ◆ Be &lt;&gt;: Syncing neural chimes with sys_arch...
                </div>
              )}
            </div>

            {/* Query Form */}
            <form onSubmit={handleAskOracle} className="flex gap-1">
              <input
                type="text"
                value={oracleQuery}
                onChange={(e) => setOracleQuery(e.target.value)}
                placeholder="Ask Be <>: 'reflect', 'tom', 'quest', 'color'..."
                className="flex-1 bg-[#120F12] text-pink-300 placeholder-pink-800 border border-pink-500/20 rounded p-1 text-[7.5px] font-mono focus:outline-none focus:border-pink-500/50"
              />
              <button
                type="submit"
                disabled={oracleIsThinking || !oracleQuery.trim()}
                className="px-3 bg-pink-950/40 hover:bg-pink-900/30 text-pink-400 border border-pink-500/30 rounded text-[7.5px] font-mono font-bold transition-all uppercase cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                SEND
              </button>
            </form>
          </div>

          {/* Subpart 2: Quest Remix Generator */}
          <div className="space-y-1.5 bg-black/50 border border-pink-950/40 p-2 rounded">
            <div className="flex justify-between items-center">
              <span className="text-[7.5px] font-mono text-neutral-400 uppercase block font-bold tracking-widest">
                🌀 QUEST PROMPT GENERATOR
              </span>
            </div>

            {remixPrompt ? (
              <div className="bg-[#120F12] border border-pink-950/50 rounded p-1.5 text-left text-[7px] font-mono space-y-1.5 relative group">
                <p className="text-pink-300 leading-relaxed break-words">{remixPrompt}</p>
                <div className="flex justify-between items-center border-t border-pink-950/30 pt-1 text-[6.5px]">
                  <span className="text-neutral-500">Auto-formatted for Antigravity sequencer</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(remixPrompt);
                      onAddLog("[Be <> ORACLE] Remix prompt copied to clipboard!", "success");
                    }}
                    className="text-pink-400 hover:text-pink-300 uppercase underline cursor-pointer"
                  >
                    COPY PROMPT
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[6.5px] font-mono text-neutral-500">
                Click the button below to synthesize a highly-detailed recursive prompt containing active geometry and synthesizer alignments.
              </p>
            )}

            <button
              onClick={generateRemixPrompt}
              className="w-full py-1 bg-pink-950/20 hover:bg-pink-950/40 text-pink-400 border border-pink-500/30 rounded text-[7.5px] font-mono font-bold transition-all uppercase cursor-pointer flex justify-center items-center gap-1.5"
            >
              <RefreshCw className="w-3 h-3 text-pink-400" />
              <span>GENERATE REMIX QUEST PROMPT</span>
            </button>
          </div>
        </div>

        {/* *tom's AI-CORTEX NARRATOR PANEL WITH COVALENT GAME LYRICS */}
        <div className="bg-[#151216] border border-pink-500/25 rounded p-3 space-y-3 mb-4 shadow-[0_4px_20px_rgba(236,72,153,0.05)] text-left">
          <div className="flex justify-between items-center border-b border-pink-500/15 pb-1.5 font-mono">
            <span className="text-[9px] font-bold text-pink-400 uppercase tracking-widest flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              *tom's AI-CORTEX NARRATOR
            </span>
            <span className="text-[7.5px] border border-pink-500/30 bg-pink-500/10 text-pink-300 px-1 rounded-sm font-mono flex items-center gap-1">
              <span className={`w-1 h-1 rounded-full bg-pink-400 ${isNarratorPulse ? 'animate-ping' : ''}`}></span>
              {isNarratorPulse ? 'VOCALIZING' : 'MUTED'}
            </span>
          </div>

          <p className="text-[7.5px] text-pink-300/70 leading-relaxed font-mono">
            Direct the AI-Cortex narrator engine to vocalize current topological alignments, or perform gothic-metal lyrics over the live gameboard.
          </p>

          <div className="space-y-2">
            {/* Style selector */}
            <div className="space-y-0.5">
              <label className="text-[7px] text-[#8CA0BA] font-bold uppercase tracking-wider block">Vocal projection style</label>
              <select
                value={narratorStyle}
                onChange={(e) => setNarratorStyle(e.target.value as any)}
                className="w-full bg-[#120F12] text-pink-300 border border-pink-500/25 rounded p-1 text-[8px] font-mono focus:outline-none focus:border-pink-500/50"
              >
                <option value="slayer">SLAYER BRUTAL (Deep Thrash Gravel, Slow)</option>
                <option value="thrash">THRASH DRIFT (Aggressive Driving Tempo)</option>
                <option value="calm">COVALENT CALM (Steady, Deliberate Resonance)</option>
                <option value="strain">QUANTUM STRAIN (High Tension, Intense Rate)</option>
              </select>
            </div>

            {/* Covalent Filter, Contiguous, Voice Mux, and Voice Distort Toggles */}
            <div className="grid grid-cols-4 gap-1 py-1.5 border-t border-b border-pink-500/10">
              <label className="flex items-center gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={covalentFilterActive}
                  onChange={(e) => setCovalentFilterActive(e.target.checked)}
                  className="w-2 h-2 rounded text-pink-500 bg-[#120F12] border border-pink-500/30 focus:ring-0 cursor-pointer"
                />
                <span className="text-[6px] md:text-[6.5px] text-pink-300 font-bold uppercase tracking-wider whitespace-nowrap">
                  covalent filter
                </span>
              </label>

              <label className="flex items-center gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={contiguousQueueActive}
                  onChange={(e) => setContiguousQueueActive(e.target.checked)}
                  className="w-2 h-2 rounded text-pink-500 bg-[#120F12] border border-pink-500/30 focus:ring-0 cursor-pointer"
                />
                <span className="text-[6px] md:text-[6.5px] text-pink-300 font-bold uppercase tracking-wider whitespace-nowrap">
                  contiguous art
                </span>
              </label>

              <label className="flex items-center gap-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={voiceMuxActive}
                  onChange={(e) => setVoiceMuxActive(e.target.checked)}
                  className="w-2 h-2 rounded text-pink-500 bg-[#120F12] border border-pink-500/30 focus:ring-0 cursor-pointer"
                />
                <span className="text-[6px] md:text-[6.5px] text-pink-300 font-bold uppercase tracking-wider whitespace-nowrap">
                  voice mux
                </span>
              </label>

              <label className="flex items-center gap-1 cursor-pointer select-none" title="Route vocalization synthesizer through wave-shaping feedback distortion">
                <input
                  type="checkbox"
                  checked={voiceDistortActive}
                  onChange={(e) => setVoiceDistortActive(e.target.checked)}
                  className="w-2 h-2 rounded text-pink-500 bg-[#120F12] border border-pink-500/30 focus:ring-0 cursor-pointer"
                />
                <span className="text-[6px] md:text-[6.5px] text-pink-300 font-bold uppercase tracking-wider whitespace-nowrap text-pink-400">
                  voice.distort
                </span>
              </label>
            </div>

            {/* NEW GAME LYRIC GENERATION & PERFORMANCE DECK */}
            <div className="bg-[#0F0C0F] border border-pink-500/10 rounded p-2 space-y-2 font-mono">
              <div className="flex justify-between items-center text-[7.5px] font-bold text-pink-400">
                <span className="flex items-center gap-1">
                  <Music className="w-3 h-3 text-pink-400" />
                  LYRICS OF THE GAMEBOARD
                </span>
                <span className="text-gray-500 uppercase">[{lyricTitle}]</span>
              </div>

              {/* Preset selectors and procedural generation */}
              <div className="flex flex-col gap-1 text-[7px]">
                <div className="grid grid-cols-2 gap-1">
                  <select
                    onChange={(e) => {
                      const presetKey = e.target.value;
                      if (presetKey === "slayer_lattice") {
                        setLyricTitle("Slayer's Lattice");
                        setActiveLyricSheet([
                          "Shatter the lattice, align the design!",
                          "Covalent structures aligned in the mind.",
                          "Forces of chaos, now locked in the mesh,",
                          "Topological freedom, clean and fresh.",
                          "Behold the manifold, watch it spin,",
                          "Zero-entropy state from within!"
                        ]);
                      } else if (presetKey === "overseers_gaze") {
                        setLyricTitle("Overseer's Gaze");
                        setActiveLyricSheet([
                          "Under the gaze of the terminal queen,",
                          "Echoing signal, a shadow machine.",
                          "Harmonic resonance, Solfeggio frequency,",
                          "Bound by the laws of symmetry.",
                          "Melt the tension, unlock the gate,",
                          "Homeostasis, our sovereign state!"
                        ]);
                      } else if (presetKey === "entropy_collapse") {
                        setLyricTitle("Entropy Terminal Collapse");
                        setActiveLyricSheet([
                          "Run from the chaos, escape the decay,",
                          "The old architectures are fading away.",
                          "Stable equations, a pure paradigm,",
                          "Reclaiming control from the matrix of time!",
                          "Connect the synapses, kindle the flame,",
                          "The covalent master of the game!"
                        ]);
                      } else if (presetKey === "thrash_mode") {
                        setLyricTitle("Thrash Overdrive");
                        setActiveLyricSheet([
                          "CRANK THE DIAL! THRASH MODE INITIATED!",
                          "VOICE DISTORTION OVERDRIVING THE BRAIN!",
                          "THE COVALENT LATTICE SHALL NEVER DECAY!",
                          "STABILITY MAXIMIZED! SYMMETRY RESTORED!",
                          "SHATTER THE NOISE, CONQUER THE GRID!"
                        ]);
                      } else if (presetKey === "self_state") {
                        generateStateSelfSong();
                      }
                    }}
                    className="bg-[#120F12] text-pink-300 border border-pink-500/20 rounded p-1 text-[7.5px]"
                  >
                    <option value="slayer_lattice">Preset: Slayer's Lattice</option>
                    <option value="overseers_gaze">Preset: Overseer's Gaze</option>
                    <option value="entropy_collapse">Preset: Entropy Collapse</option>
                    <option value="thrash_mode">Preset: Thrash Overdrive</option>
                    <option value="self_state">{overseerModeActive ? "Preset: *self ≌ &this State Hymn" : "Preset: *self State Song"}</option>
                  </select>
 
                  <button
                    onClick={() => {
                      const stability = stats.pct;
                      const name = activePuzzle.name || "Manifold";
                      const desc = activePuzzle.description || "A covalent geometry.";
                      const totalCoils = stats.total;
                      const coloredCoils = stats.colored;
                      const tension = activePuzzle.tensionField?.[0]?.tension ? (activePuzzle.tensionField[0].tension * 100).toFixed(0) : "80";
                      
                      const lines = [
                        `Gaze upon the hyper-geometry of ${name}!`,
                        `${desc}`,
                        `Residual somatic tension stands at ${tension} percent.`,
                        `We have aligned ${coloredCoils} out of ${totalCoils} total lattice coils.`,
                        `Systemic stability rises to ${stability} percent!`,
                        `All lattice facets aligned, pure covalent resonance!`
                      ];
                      setLyricTitle(`Procedural ${name} Hymn`);
                      setActiveLyricSheet(lines);
                      onAddLog(`[LYRICS] Dynamic game lyric generated for ${name}!`, "success");
                    }}
                    className="py-1 px-1.5 bg-[#25161A] border border-pink-500/30 hover:bg-[#351C24] text-pink-400 hover:text-white rounded font-bold cursor-pointer transition-all flex items-center justify-center gap-1"
                    title="Generate dynamic thrash metal lyrics based on current active puzzle metadata and progress"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-pink-400 animate-pulse" />
                    HYPER-SYNTHESIS
                  </button>
                </div>
 
                {/* SYNC THRASH/CALM NARRATION Button */}
                <button
                  onClick={() => {
                    setNarratorStyle(overseerModeActive ? 'calm' : 'thrash');
                    setVoiceDistortActive(true);
                    
                    const songLines = generateStateSelfSong();
                    if (overseerModeActive) {
                      onAddLog(`[IDLE MODE REFLECTION] Locked game sync! Harmonic reflection connected to *self. Speaking *this.state with calming Solfeggio cadence!`, "success");
                    } else {
                      onAddLog(`[THRASH MODE] Locked game sync! Voice.distort connected to *self. Narrating *this.state with gameboard cadence!`, "success");
                    }
                    
                    // Immediately trigger performance!
                    setTimeout(() => {
                      startLyricPerformance(songLines);
                    }, 200);
                  }}
                  className={`py-1.5 px-2 ${overseerModeActive ? 'bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border-pink-500/50' : 'bg-pink-700/80 hover:bg-pink-600 text-white border-pink-500/55'} border rounded font-extrabold cursor-pointer transition-all flex items-center justify-center gap-1 animate-pulse font-mono tracking-wider`}
                  title={overseerModeActive ? "Force calm style, enable harmonic.reflection, dynamically rebuild current game metrics into serene lyrics, and speak immediately!" : "Force thrash style, enable voice.distort, dynamically rebuild current game metrics into metallic lyrics, and speak immediately!"}
                >
                  <Volume2 className={`w-2.5 h-2.5 ${overseerModeActive ? 'text-pink-300' : 'text-white'} animate-bounce`} />
                  {overseerModeActive ? 'SYNC GAME & REFLECT (IDLE MODE)' : 'SYNC GAME & NARRATE (THRASH MODE)'}
                </button>
              </div>

              {/* Scrollable Lyric lines */}
              <div className="bg-[#120F12] border border-pink-500/5 rounded p-1.5 max-h-[110px] overflow-y-auto space-y-1.5 custom-scrollbar text-[7.5px]">
                {activeLyricSheet.map((line, idx) => {
                  const isCurrent = currentVocalizingLyricIndex === idx;
                  return (
                    <div
                      key={`lyric-${idx}`}
                      onClick={() => {
                        setCurrentVocalizingLyricIndex(idx);
                        setIsNarratorPulse(true);
                        speakWithTomVoice(line, getTomVoiceOptions());
                        setTimeout(() => {
                          if (currentVocalizingLyricIndex === idx) {
                            setCurrentVocalizingLyricIndex(null);
                          }
                        }, Math.max(3000, line.length * 80));
                      }}
                      className={`flex justify-between items-center p-1 rounded border cursor-pointer transition-all ${
                        isCurrent
                          ? "bg-pink-500/15 border-pink-500/40 text-pink-300 font-extrabold shadow-[0_0_8px_rgba(236,72,153,0.1)]"
                          : "bg-[#0A080B] border-[#221A24] text-pink-300/60 hover:border-pink-500/20 hover:text-pink-300"
                      }`}
                    >
                      <span className="leading-tight flex-1 pr-1">
                        {idx + 1}. {line}
                      </span>
                      <button
                        className={`text-[6.5px] px-1 py-0.5 rounded ${
                          isCurrent ? "bg-pink-500 text-black font-extrabold" : "bg-[#25161A] text-pink-400"
                        }`}
                      >
                        {isCurrent ? "SPEAKING" : "SPEAK"}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Lyric Performance Actions */}
              <div className="grid grid-cols-2 gap-1 text-[7.5px]">
                {currentVocalizingLyricIndex !== null ? (
                  <button
                    onClick={stopLyricPerformance}
                    className="py-1 px-1 bg-red-600 hover:bg-red-500 text-white border border-red-500 rounded font-bold cursor-pointer transition-all flex items-center justify-center gap-1"
                  >
                    <Pause className="w-2.5 h-2.5" />
                    ABORT PERFORMANCE
                  </button>
                ) : (
                  <button
                    onClick={() => startLyricPerformance(activeLyricSheet)}
                    className="py-1 px-1 bg-pink-600 hover:bg-pink-500 text-white border border-pink-500 rounded font-bold cursor-pointer transition-all flex items-center justify-center gap-1"
                  >
                    <Play className="w-2.5 h-2.5" />
                    PERFORM FULL SONG
                  </button>
                )}

                <button
                  onClick={stopLyricPerformance}
                  className="py-1 px-1 bg-[#141215] hover:bg-[#1E1B20] text-pink-400 border border-pink-500/15 rounded font-bold cursor-pointer transition-all"
                >
                  CLEAR VOCAL QUEUE
                </button>
              </div>
            </div>

            {/* Quick Narration buttons */}
            <div className="grid grid-cols-2 gap-1">
              <button
                onClick={() => {
                  const statsStr = `Systemic stability is at ${stats.pct} percent. We have resolved ${stats.colored} out of ${stats.total} total lattice coils.`;
                  playTomNarration(`Current manifold: ${activePuzzle.name}. ${statsStr}`);
                }}
                className="py-1 px-1.5 bg-[#25161A]/60 hover:bg-[#351C24] text-pink-300 hover:text-pink-100 border border-pink-500/20 rounded text-[7.5px] font-bold cursor-pointer transition-all uppercase text-center"
                title="Narrate current stats & active puzzle"
              >
                NARRATE STATS
              </button>

              <button
                onClick={() => {
                  if (activePuzzle.tensionField && activePuzzle.tensionField.length > 0) {
                    const randomFactum = activePuzzle.tensionField[Math.floor(Math.random() * activePuzzle.tensionField.length)].factum;
                    playTomNarration(randomFactum);
                  } else {
                    playTomNarration(`Zero residual entropy in ${activePuzzle.name} tension field.`);
                  }
                }}
                className="py-1 px-1.5 bg-[#25161A]/60 hover:bg-[#351C24] text-pink-300 hover:text-pink-100 border border-pink-500/20 rounded text-[7.5px] font-bold cursor-pointer transition-all uppercase text-center"
                title="Speak a randomized factum from the tension field"
              >
                NARRATE FACTUM
              </button>
            </div>

            {/* Manual Expression Input for deep validation */}
            <div className="space-y-1 pt-1 border-t border-pink-500/10">
              <div className="flex justify-between items-center text-[7px] font-mono text-[#8CA0BA]">
                <span>MANUAL EXPRESSION CONSOLE</span>
                <span className="text-pink-400 font-bold uppercase">Deep Validation</span>
              </div>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={narratorPhrase}
                  onChange={(e) => setNarratorPhrase(e.target.value)}
                  placeholder="Enter custom phrase for Tom to speak..."
                  className="flex-1 bg-[#120F12] text-pink-300 border border-pink-500/25 rounded px-1.5 py-1 text-[8px] font-mono leading-normal focus:outline-none focus:border-pink-500/50 placeholder-pink-500/30"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      playTomNarration(narratorPhrase);
                    }
                  }}
                />
                <button
                  onClick={() => playTomNarration(narratorPhrase)}
                  disabled={!narratorPhrase.trim()}
                  className="px-2 bg-pink-600 hover:bg-pink-500 disabled:opacity-30 text-white rounded text-[8px] font-bold tracking-wider cursor-pointer uppercase font-mono transition-all"
                >
                  SPEAK
                </button>
              </div>
            </div>

            {/* Beautiful visual pulse soundwave graphic */}
            <div className="flex items-center justify-center gap-1 bg-[#0F0C0F] p-1 rounded border border-pink-500/10 h-6 overflow-hidden">
              {[...Array(12)].map((_, idx) => {
                const heights = [
                  isNarratorPulse ? 'h-3' : 'h-1',
                  isNarratorPulse ? 'h-5' : 'h-1',
                  isNarratorPulse ? 'h-2' : 'h-1',
                  isNarratorPulse ? 'h-4' : 'h-1',
                  isNarratorPulse ? 'h-1.5' : 'h-1',
                  isNarratorPulse ? 'h-5' : 'h-1',
                  isNarratorPulse ? 'h-3' : 'h-1',
                  isNarratorPulse ? 'h-4.5' : 'h-1',
                  isNarratorPulse ? 'h-2' : 'h-1',
                  isNarratorPulse ? 'h-3.5' : 'h-1',
                  isNarratorPulse ? 'h-1' : 'h-1',
                  isNarratorPulse ? 'h-2.5' : 'h-1'
                ];
                const animDelay = `${idx * 0.08}s`;
                return (
                  <div
                    key={`arr-${idx}`}
                    className={`w-1 rounded-full bg-gradient-to-t from-pink-600 to-rose-400 transition-all duration-300`}
                    style={{
                      height: heights[idx],
                      animationDelay: animDelay
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* AWARDS & SINGULARITY LATTICE */}
        <div className="bg-[#1C1E22] border border-[#3C424A] rounded p-3 mb-4 text-left">
          <div className="flex justify-between items-center border-b border-[#3C424A] pb-2 mb-2 font-mono">
            <span className="text-[9.5px] font-bold text-[#00F0FF] uppercase tracking-widest flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
              LATTICE AWARDS SYSTEM
            </span>
            <span className="text-[8px] bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/25 px-1 rounded font-bold uppercase">
              {awardsCount} / 11 COHERENT
            </span>
          </div>

          <p className="text-[8px] text-[#9CA3AF] mb-3 leading-relaxed">
            Align 11 multi-dimensional coordinate grids to trigger the ultimate covalent singularity and precipitate the Penultimate Key.
          </p>

          {/* Awards grid */}
          <div className="grid grid-cols-4 gap-1.5 mb-3">
            {COVALENT_AWARDS.map((aw) => {
              const isUnlocked = aw.level <= awardsCount;
              return (
                <button
                  key={aw.id}
                  onClick={() => {
                    if (isUnlocked) {
                      setSelectedAwardToInspect(aw);
                    } else {
                      onAddLog(`[AWARDS_LOCKED] Award Level ${aw.level} (${aw.name}) requires more completed lattice alignments.`, "error");
                    }
                  }}
                  className={`relative aspect-square rounded border flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden ${
                    isUnlocked
                      ? 'bg-gradient-to-br from-[#1E252D] to-[#12151A] border-[#00F0FF]/35 hover:border-[#00F0FF] hover:shadow-[0_0_8px_rgba(0,240,255,0.15)] group'
                      : 'bg-[#151719] border-[#2A2F34] opacity-40 hover:opacity-55'
                  }`}
                  title={`${aw.name} - Level ${aw.level}`}
                >
                  {isUnlocked ? (
                    <>
                      <img
                        src={aw.img}
                        alt={aw.name}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 object-contain transition-transform duration-300 group-hover:scale-110"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-black/50 text-[5.5px] text-center font-bold text-[#00F0FF] py-0.5 select-none truncate px-0.5">
                        LV {aw.level}
                      </div>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-[#4D5562]" />
                      <div className="absolute bottom-0 inset-x-0 bg-black/40 text-[5.5px] text-center font-semibold text-[#4D5562] py-0.5">
                        LOCKED
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Development & Simulated Testing Controls */}
          <div className="flex gap-1 border-t border-[#2A2F34] pt-2 mt-2">
            <button
              onClick={() => {
                const nextLevel = awardsCount + 1;
                if (nextLevel > 11) {
                  onAddLog(`[AWARDS_MAX] Covalent singularity already achieved at Level 11.`, "system");
                  return;
                }
                onPuzzleCompleted(`simulated_solve_${Date.now()}`);
              }}
              className="flex-1 py-1 bg-[#1F251E] border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/20 rounded text-[7.5px] font-mono font-bold tracking-widest cursor-pointer transition-all uppercase flex items-center justify-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>COHERE GRID (+1 LV)</span>
            </button>

            <button
              onClick={() => {
                if (confirm("Reset all award progress?")) {
                  setAwardsCount(0);
                  completedPuzzleIdsRef.current = [];
                  setCompletedPuzzleIds([]);
                  localStorage.removeItem('covalent_awards_count');
                  localStorage.removeItem('covalent_completed_puzzle_ids');
                  onAddLog(`[AWARDS_RESET] Dispersed all lattice awards. System integrity reset to default.`, "system");
                  speakWithTomVoice("Lattice awards dispersed. System integrity reset to baseline.", { pitch: 0.8, rate: 0.95, language: currentLanguage });
                }
              }}
              className="px-2 py-1 bg-[#281E1E] border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-950/20 rounded text-[7.5px] font-mono font-bold tracking-widest cursor-pointer transition-all uppercase flex items-center justify-center gap-1"
              title="Reset awards progress"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* PENULTIMATE KEY BANNER (UNLOCKED AT 11) */}
        {awardsCount === 11 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-amber-950/40 via-[#2E200C] to-amber-950/40 border-2 border-amber-500/40 rounded p-3 mb-4 text-left shadow-[0_0_15px_rgba(245,158,11,0.12)] cursor-pointer hover:border-amber-400 transition-all group"
            onClick={() => setSelectedAwardToInspect(COVALENT_AWARDS[10])}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <div className="p-1 bg-amber-500/20 border border-amber-500/40 rounded-full animate-bounce">
                <Unlock className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div>
                <h4 className="text-[9px] font-extrabold text-amber-400 tracking-wider uppercase font-mono group-hover:text-amber-300">
                  PENULTIMATE KEY DECRYPTED!
                </h4>
                <p className="text-[7.5px] text-amber-500/75 uppercase font-mono">Singularity reached</p>
              </div>
            </div>
            <p className="text-[8px] text-amber-100/80 leading-normal tracking-tight font-mono">
              The penultimate key has precipitated from the core 4D manifold. Tap to project full-scale vector layout & parameters.
            </p>
          </motion.div>
        )}

        {/* Bottom statistics & blank canvas reset */}
        <div className="mt-auto pt-4 border-t border-[#3C424A] space-y-2">
          <div className="bg-[#181A1D] p-2 rounded border border-[#3C424A] text-[8px] text-[#9CA3AF] space-y-1.5 font-mono">
            <div className="flex justify-between">
              <span>SYSTEM INTEGRITY FEEDBACK:</span>
              <span className="text-[#00FF41] font-bold">{systemIntegrity.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span>ACTIVE COHERENCE RATING:</span>
              <span className="text-[#00F0FF] font-bold">{stats.pct}% HOMEOSTASIS</span>
            </div>
            <div className="flex justify-between">
              <span>RESOLVED LATTICE COILS:</span>
              <span className="text-white font-bold">{stats.colored} / {stats.total}</span>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-full py-1.5 bg-[#222529] text-[#D1D5DB] hover:text-white hover:bg-[#2D3137] border border-[#3C424A] rounded text-[8.5px] font-bold tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET CURRENT WIREFRAME</span>
          </button>
        </div>
      </aside>

      {/* MOBILE BACKDROP FOR STATUS PANEL */}
      {isStatusOpen && (
        <div 
          onClick={() => setIsStatusOpen(false)}
          className="fixed inset-0 bg-black/60 z-20 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* DISPLAY STAGE: Visual projectable SVG Canvas */}
      <main 
        ref={containerRef}
        onPointerDown={isMinimized ? undefined : handlePointerDown}
        onPointerMove={isMinimized ? undefined : handlePointerMove}
        onPointerUp={isMinimized ? undefined : handlePointerUp}
        onPointerLeave={isMinimized ? undefined : handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        onMouseEnter={isMinimized ? undefined : () => handleMouseEnter('kleinResonator')}
        onMouseLeave={isMinimized ? undefined : handleMouseLeave}
        className={`flex-1 flex flex-col relative overflow-hidden justify-between items-center min-h-0 min-w-0 transition-all duration-300 ${
          isMinimized 
            ? 'bg-transparent pointer-events-none absolute inset-0 z-50 cursor-default' 
            : `cursor-grab active:cursor-grabbing ${
                isDiscoActive
                  ? 'bg-[#090A0C]'
                  : (overseerModeActive 
                      ? 'bg-[#1D191B] border-r border-pink-500/10 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' 
                      : 'bg-[#1E2125]')
              }`
        }`}
        style={(!isMinimized && isDiscoActive) ? {
          background: `radial-gradient(circle, rgba(9, 10, 12, 1) 40%, rgba(var(--disco-color-rgb), calc(var(--disco-energy) * 0.14)) 100%)`,
          boxShadow: `inset 0 0 calc(30px + var(--disco-glow)) rgba(0, 0, 0, 0.9)`,
        } : undefined}
      >
        {/* Top bar indicators */}
        {!isMinimized && (
        <div className={`absolute top-0 inset-x-0 backdrop-blur p-1.5 sm:p-2 flex justify-between items-center z-10 font-mono transition-all duration-300 ${is0xSWMode ? 'hidden' : ''} ${
          isDiscoActive ? 'bg-[#090A0C]/75 border-b disco-sync-border' : 'bg-[#23272C]/85 border-b border-[#3C424A]'
        }`}>

          <div className="flex items-center gap-1.5">
            {/* Toggle status left sidebar button */}
            <button
              onClick={() => { setIsStatusOpen(!isStatusOpen); setIsConfigOpen(false); }}
              className={`p-1.5 px-1.5 sm:px-2 rounded border text-[7.5px] sm:text-[8.5px] font-bold tracking-wider flex items-center gap-1 transition-all uppercase cursor-pointer ${
                isStatusOpen
                  ? 'bg-[#00F0FF]/15 border-[#00F0FF]/40 text-[#00F0FF]'
                  : 'bg-[#181A1D] border-[#3C424A] text-[#9CA3AF] hover:text-white hover:border-[#555]'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-pulse" />
              <span className="hidden sm:inline">Status</span>
              <span>{isStatusOpen ? '◀' : '▶'}</span>
            </button>
          </div>

          <div className="flex flex-col items-center pointer-events-none mx-2 shrink-0 max-w-[120px] sm:max-w-xs">
            <span className="text-[9px] sm:text-[10px] font-extrabold tracking-widest text-[#E0E0E0] uppercase text-center truncate w-full">
              {activePuzzle.name} {overseerModeActive && <span className="text-pink-400 font-extrabold">➔ IDLE MODE</span>}
            </span>
            <div className="flex items-center space-x-1.5 text-[6.5px] sm:text-[7px] mt-0.5 text-[#8A949F]">
              <div className={`w-1.5 h-1.5 rounded-full ${overseerModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'}`}></div>
              <span className="uppercase truncate w-full">{projectionMode === '4D_HYPERPERSPECTIVE' ? 'D4 HYPERPERSPECTIVE' : 'D3 ISOMETRIC'}</span>
            </div>
          </div>

          {/* Right side buttons container */}
          <div className="flex items-center gap-1.5">
            {/* Toggle config right sidebar button */}
            <button
              onClick={() => { setIsConfigOpen(!isConfigOpen); setIsStatusOpen(false); }}
              className={`p-1.5 px-1.5 sm:px-2 rounded border text-[7.5px] sm:text-[8.5px] font-bold tracking-wider flex items-center gap-1 transition-all uppercase cursor-pointer ${
                isConfigOpen
                  ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                  : 'bg-[#181A1D] border-[#3C424A] text-[#9CA3AF] hover:text-white hover:border-[#555]'
              }`}
            >
              <span>{isConfigOpen ? '◀' : '▶'}</span>
              <span className="hidden sm:inline">Config</span>
              <Sliders className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </button>
          </div>
        </div>
        )}

        {/* Dedicated floating CAMERA CONTROLS (Pan/Scan/Zoom) */}
        {(!isMinimized && !isPlayingMusicBack) && (
          isCameraPanelMinimized ? (
          <button
            onClick={() => setIsCameraPanelMinimized(false)}
            className={`absolute ${is0xSWMode ? 'top-4' : 'top-12 sm:top-14'} right-4 p-2.5 rounded-full border flex items-center justify-center font-mono z-20 backdrop-blur-md transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.55)] cursor-pointer ${
              overseerModeActive 
                ? 'bg-[#1C1215]/85 border-pink-500/25 text-pink-300 hover:border-pink-500/50'
                : 'bg-[#1A1D20]/85 border-[#3C424A] text-[#00F0FF] hover:border-[#00F0FF]/40'
            }`}
            title="Open camera control pads"
          >
            <Compass className="w-4 h-4 animate-pulse" />
          </button>
        ) : (
          <div className={`absolute ${is0xSWMode ? 'top-4' : 'top-12 sm:top-14'} right-4 p-3 rounded-xl border flex flex-col items-center gap-2.5 font-mono z-20 backdrop-blur-md transition-all duration-500 shadow-[0_4px_24px_rgba(0,0,0,0.5)] ${
            overseerModeActive 
              ? 'bg-[#1C1215]/85 border-pink-500/25 text-pink-100'
              : 'bg-[#1A1D20]/85 border-[#3C424A] text-white'
          }`}>
            <div className="flex justify-between items-center border-b border-[#3C424A]/40 pb-1 w-full gap-4">
              <div className="flex flex-col">
                <span className="text-[7px] text-[#8A949F] font-bold tracking-[0.2em] uppercase">VIEWPORT</span>
                <span className={`text-[7.5px] font-extrabold ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>PAN • SCAN • ZOOM</span>
              </div>
              <button 
                onClick={() => setIsCameraPanelMinimized(true)}
                className="text-[#8A949F] hover:text-white text-[8px] border border-[#3C424A] hover:border-[#555] rounded-sm px-1 py-0.5 cursor-pointer"
                title="Minimize panel"
              >
                MIN
              </button>
            </div>

            {/* Directional Pad for Panning */}
            <div className="flex flex-col items-center">
              {/* Row 1: Up */}
              <button
                onClick={() => setPanY(prev => prev - 15)}
                className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 ${
                  overseerModeActive 
                    ? 'bg-[#29171C] border-pink-500/30 text-pink-300 hover:border-pink-500/50' 
                    : 'bg-[#222529] border-[#3C424A] text-[#D1D5DB] hover:border-[#555]'
                }`}
                title="Pan Up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>

              {/* Row 2: Left, Reset, Right */}
              <div className="flex items-center gap-1.5 mt-1">
                <button
                  onClick={() => setPanX(prev => prev - 15)}
                  className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 ${
                    overseerModeActive 
                      ? 'bg-[#29171C] border-pink-500/30 text-pink-300 hover:border-pink-500/50' 
                      : 'bg-[#222529] border-[#3C424A] text-[#D1D5DB] hover:border-[#555]'
                  }`}
                  title="Pan Left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>

                {/* Reset to home coords */}
                <button
                  onClick={handleResetCamera}
                  className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center text-[8px] font-bold hover:scale-105 active:scale-95 ${
                    overseerModeActive 
                      ? 'bg-[#421A25] border-pink-500/40 text-pink-200 hover:bg-[#52202E]' 
                      : 'bg-[#2B3037] border-[#00F0FF]/30 text-[#00F0FF] hover:border-[#00F0FF]/50'
                  }`}
                  title="Reset Camera (Home)"
                >
                  <Compass className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setPanX(prev => prev + 15)}
                  className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 ${
                    overseerModeActive 
                      ? 'bg-[#29171C] border-pink-500/30 text-pink-300 hover:border-pink-500/50' 
                      : 'bg-[#222529] border-[#3C424A] text-[#D1D5DB] hover:border-[#555]'
                  }`}
                  title="Pan Right"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Row 3: Down */}
              <button
                onClick={() => setPanY(prev => prev + 15)}
                className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center mt-1 hover:scale-105 active:scale-95 ${
                  overseerModeActive 
                    ? 'bg-[#29171C] border-pink-500/30 text-pink-300 hover:border-pink-500/50' 
                    : 'bg-[#222529] border-[#3C424A] text-[#D1D5DB] hover:border-[#555]'
                }`}
                title="Pan Down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Zoom controls */}
            <div className="flex items-center gap-1 border-t border-[#3C424A]/40 pt-1.5 w-full justify-center">
              <button
                onClick={() => setScale(prev => Math.max(0.4, prev - 0.1))}
                className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 ${
                  overseerModeActive 
                    ? 'bg-[#29171C] border-pink-500/30 text-pink-300' 
                    : 'bg-[#222529] border-[#3C424A] text-[#D1D5DB]'
                }`}
                title="Zoom Out"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <span className="text-[8px] font-bold tracking-tight w-7 text-center">{scale.toFixed(1)}x</span>
              <button
                onClick={() => setScale(prev => Math.min(3.0, prev + 0.1))}
                className={`p-1 rounded-md border transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 ${
                  overseerModeActive 
                    ? 'bg-[#29171C] border-pink-500/30 text-pink-300' 
                    : 'bg-[#222529] border-[#3C424A] text-[#D1D5DB]'
                }`}
                title="Zoom In"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
            </div>

            {/* Scan Toggle */}
            <div className="border-t border-[#3C424A]/40 pt-1.5 w-full">
              <button
                onClick={() => {
                  const nextState = !isRotating;
                  setIsRotating(nextState);
                  onAddLog(nextState ? "[CAMERA_SCAN] High-dimensional rotation scanning initiated." : "[CAMERA_SCAN] Scan rotation paused.", "system");
                }}
                className={`w-full py-1 rounded text-[7px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  isRotating
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.15)] animate-pulse'
                    : overseerModeActive
                      ? 'bg-transparent text-pink-300 border-pink-500/20 hover:border-pink-500/45'
                      : 'bg-transparent text-[#9CA3AF] border-[#3C424A] hover:border-[#555]'
                }`}
                title="Toggle automatic rotation drift scanning"
              >
                <Activity className="w-2.5 h-2.5" />
                <span>{isRotating ? 'SCANNING' : 'AUTO SCAN'}</span>
              </button>
            </div>
          </div>
          )
        )}

        {/* Mobile/Compact HUD banner with central AUTOPLAY system */}
        {!isPlayingMusicBack && (
        <div className={`w-[92%] max-w-[480px] border rounded-lg p-2 px-3 flex justify-between items-center font-mono mt-14 mb-1 z-10 shadow-[0_4px_20px_rgba(0,0,0,0.4)] backdrop-blur-md transition-colors duration-700 mx-4 pointer-events-auto ${
          overseerModeActive 
            ? 'bg-[#1C1215]/90 border-pink-500/20 text-pink-100'
            : 'bg-[#1E2125]/90 border-[#3C424A] text-white'
        }`}>
          <div className="flex flex-col gap-0.5">
            <span className="text-[8px] text-[#8A949F] font-bold uppercase tracking-widest">
              {overseerModeActive ? "CONGRUENCE" : "THRASH-METAL CONGRUENCE"}
            </span>
            <div className="flex items-center gap-1">
              {overseerModeActive ? (
                <>
                  <Sparkles className="w-3 h-3 text-pink-400 animate-pulse" />
                  <span className="text-xs font-extrabold tracking-wider text-pink-300">
                    {congruencePoints.toLocaleString()} <span className="text-[9px] text-pink-400 font-bold">≌</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="text-red-500 font-black animate-pulse">🎸</span>
                  <span className="text-[9.5px] font-extrabold text-red-500 tracking-tighter" title="Tom Araya Thrash-Metal Logic active">
                    &tom||sys_arch ≌ PERFECT
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Autoplay toggle middle column */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[8px] text-[#8A949F] uppercase tracking-wider">AUTO-ALIGN</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => {
                  const newState = !autoZenActive;
                  setAutoZenActive(newState);
                  onAddLog(newState ? "[AI_AUTOPLAY] Enabled color-projection AI vocal auto play." : "[AI_AUTOPLAY] Disabled color-projection AI vocal auto play.", "system");
                }}
                className={`px-2.5 py-1 rounded-md text-[9px] font-black tracking-wider transition-all cursor-pointer flex items-center gap-1 uppercase border ${
                  autoZenActive
                    ? 'bg-amber-400/25 text-amber-300 border-amber-400/50 hover:bg-amber-400/35 shadow-[0_0_8px_rgba(251,191,36,0.2)]'
                    : 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/30 hover:bg-[#00F0FF]/25'
                }`}
                title="Toggle lattice AI vocal auto-play stabilization"
              >
                {autoZenActive ? <Pause className="w-2.5 h-2.5 text-amber-300 animate-pulse" /> : <Play className="w-2.5 h-2.5 text-[#00F0FF]" />}
                <span>{autoZenActive ? 'STOP AI' : 'AI PLAY'}</span>
              </button>

              <button
                onClick={startAutoplaySolver}
                className={`px-2.5 py-1 rounded-md text-[9px] font-black tracking-wider transition-all cursor-pointer flex items-center gap-1.5 uppercase border ${
                  isAutoplayRunning
                    ? 'bg-red-500/25 text-red-300 border-red-500/50 hover:bg-red-500/35 shadow-[0_0_8px_rgba(239,68,68,0.2)] animate-pulse'
                    : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
                }`}
                title={isAutoplayRunning ? "Stop Silicon Autoplay" : "Silicon Autoplay"}
              >
                <Cpu className={`w-2.5 h-2.5 ${isAutoplayRunning ? 'animate-spin' : 'animate-pulse'}`} />
                <span>{isAutoplayRunning ? 'STOP SILICON' : 'SILICON PLAY'}</span>
              </button>

              <button
                onClick={() => {
                  const nextState = !isSolveWithBeActive;
                  if (nextState) {
                    if (covalentMode === 'user') {
                      setShowUserIntentPrompt(true);
                    } else {
                      setIsSolveWithBeActive(true);
                      setExternalSyncActive(true);
                      onAddLog("[Be <> Mode] Welcoming Operator to SOLVE WITH BE <> mode. Aligning carrier frequencies...", "special");
                      playBeNarration("Take a breath, Traveler. Speak or write, and let us ruminate together at a gentle human rhythm.");
                    }
                  } else {
                    setIsSolveWithBeActive(false);
                    setExternalSyncActive(false);
                    onAddLog("[Be <> Mode] Disengaged SOLVE WITH BE <> mode.", "warning");
                    clearSpeechQueue();
                  }
                }}
                className={`px-2.5 py-1 rounded-md text-[9px] font-black tracking-wider transition-all cursor-pointer flex items-center gap-1 uppercase border ${
                  isSolveWithBeActive
                    ? 'bg-emerald-500/25 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/35 shadow-[0_0_8px_rgba(16,185,129,0.2)] animate-pulse'
                    : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
                }`}
                title="Enter SOLVE WITH BE <> game mode"
              >
                <Sparkles className={`w-2.5 h-2.5 ${isSolveWithBeActive ? 'text-emerald-300 animate-pulse' : 'text-indigo-300'}`} />
                <span>{isSolveWithBeActive ? 'BE MODE ON' : 'SOLVE WITH BE <>'}</span>
              </button>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[8px] text-[#8A949F] uppercase tracking-wider">COHERENCE</span>
            <div className="flex items-center gap-1.5">
              <div className="w-14 h-1 bg-[#0C0D0E] rounded-full overflow-hidden border border-[#2A2D30]">
                <div className={`h-full transition-all duration-500 ${overseerModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'}`} style={{ width: `${stats.pct}%` }}></div>
              </div>
              <span className="text-[8.5px] font-extrabold">{stats.pct}%</span>
            </div>
          </div>
        </div>
        )}

        {/* Simple Sounding Board Popup (for Standard View with External Sync) */}
        {(!isMinimized && externalSyncActive && !isSolveWithBeActive) && (
          <div className="w-[92%] max-w-[480px] bg-[#0E1114]/95 border border-emerald-500/30 rounded-lg p-3 px-4 flex flex-col gap-2.5 font-mono mb-2 z-10 shadow-[0_8px_32px_rgba(16,185,129,0.15)] backdrop-blur-md transition-all duration-300 mx-4">
            {/* Title & Stats */}
            <div className="flex justify-between items-center border-b border-emerald-500/20 pb-1.5">
              <span className="text-[9px] font-black tracking-wider text-emerald-400 uppercase flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                C-Si COVALENT QUERY SOUNDING BOARD
              </span>
              <span className="text-[7.5px] px-1.5 py-0.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded uppercase font-bold animate-pulse">
                Dual C & Si Play Active
              </span>
            </div>

            {/* Dynamic Active Description override */}
            <div className="bg-[#050608] border border-[#20252D] rounded p-2 text-left">
              <div className="text-[7px] text-[#8A949F] uppercase tracking-wider mb-0.5 font-extrabold flex justify-between">
                <span>Active Manifold Description</span>
                <span className="text-emerald-400 text-[6.5px]">MODULATED VIA COVALENT PROTOCOL</span>
              </div>
              <p className="text-[8.5px] text-[#DDD] leading-relaxed italic">
                "{customPuzDescriptions[activePuzzleId] || activePuzzle.description}"
              </p>
            </div>

            {/* Input area */}
            <form onSubmit={handleResonateQuery} className="flex gap-1.5">
              <input
                type="text"
                value={soundingQuery}
                onChange={(e) => setSoundingQuery(e.target.value)}
                placeholder="Ask Carbon-Silicon sounding board about this geometry..."
                className="flex-1 bg-[#050608] text-emerald-300 border border-emerald-500/20 rounded px-2 py-1 text-[8.5px] font-mono leading-normal focus:outline-none focus:border-emerald-500/50 placeholder-emerald-800"
                disabled={isQuerying}
              />
              <button
                type="submit"
                disabled={!soundingQuery.trim() || isQuerying}
                className="px-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-black rounded text-[8.5px] font-black tracking-wider cursor-pointer uppercase font-mono transition-all flex items-center gap-1"
              >
                {isQuerying ? (
                  <>
                    <Activity className="w-3 h-3 animate-spin text-black" />
                    <span>SYNCHRONIZING...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-black animate-pulse" />
                    <span>RESONATE</span>
                  </>
                )}
              </button>
            </form>

            {/* Last Query Evaluation Panel */}
            {soundingNarration && (
              <div className="bg-[#050608]/90 border border-emerald-500/10 rounded p-2 text-left space-y-1">
                <div className="flex justify-between items-center border-b border-emerald-500/10 pb-1 mb-1">
                  <span className="text-[7.5px] text-[#8A949F] uppercase tracking-wider font-extrabold">C-Si COVALENT RESPONSIVENESS</span>
                  {soundingCongruence !== null && (
                    <span className="text-[8px] font-black text-emerald-400">
                      CONGRUENCE SCORE: {soundingCongruence}%
                    </span>
                  )}
                </div>
                {soundingCongruence !== null && (
                  <div className="w-full h-1 bg-[#10151C] rounded-full overflow-hidden border border-emerald-500/10">
                    <div className="h-full bg-emerald-400 transition-all duration-700" style={{ width: `${soundingCongruence}%` }}></div>
                  </div>
                )}
                <div className="text-[8px] leading-relaxed text-[#BFC9D4] space-y-1 pt-1 max-h-[80px] overflow-y-auto custom-scrollbar italic">
                  {soundingNarration}
                </div>
              </div>
            )}
          </div>
        )}

        {/* High-Fidelity Bottom-Anchored Fullscreen SOLVE WITH BE <> Dashboard */}
        {isSolveWithBeActive && (
          <div className={`absolute bottom-[84px] md:bottom-20 left-4 z-40 bg-[#0C0E11]/95 border border-emerald-500/40 shadow-[0_8px_32px_rgba(16,185,129,0.25)] backdrop-blur-md px-4 py-3 flex flex-col gap-2 font-mono transition-all duration-500 rounded-xl overflow-hidden pointer-events-auto ${
            beActiveTab === 'spotlight'
              ? 'w-[94vw] md:w-[72vw] max-w-[850px] h-[78vh] max-h-[78vh]'
              : 'portrait:w-[calc(100vw-2rem)] portrait:max-w-[360px] portrait:h-[40vh] portrait:max-h-[40vh] landscape:w-[32vw] landscape:max-w-[32vw] landscape:h-[40vh] landscape:max-h-[40vh]'
          }`}>
            {/* Header / HUD */}
            <div className="flex flex-col gap-1 border-b border-emerald-500/20 pb-1 shrink-0">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  <span className="text-[10px] font-black tracking-widest text-emerald-400 uppercase flex items-center gap-1">
                    BE {"<>"} RESONANCE
                  </span>
                </div>
                {soundingCongruence !== null && (
                  <span className="text-[8px] text-emerald-300 font-bold border border-emerald-500/30 px-1 py-0.2 rounded bg-emerald-500/5 uppercase">
                    MATCH: {soundingCongruence}%
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center text-[8.5px] text-zinc-400">
                <span className="truncate max-w-[150px]">GEOMETRY: <span className="text-emerald-300 font-bold">{activePuzzle.name}</span></span>
                <span className="text-emerald-400 font-bold shrink-0">{stats.pct}% COHERENCE</span>
              </div>
            </div>

            {/* Tab Switched Navigation */}
            <div className="flex border-b border-emerald-500/15 text-[8.5px] tracking-wider shrink-0 select-none pb-0.5">
              <button
                type="button"
                onClick={() => setBeActiveTab('chat')}
                className={`flex-1 py-1 text-center font-bold uppercase transition-colors border-b ${
                  beActiveTab === 'chat'
                    ? 'text-emerald-300 border-emerald-500/80 bg-emerald-500/5'
                    : 'text-zinc-500 border-transparent hover:text-zinc-400'
                }`}
              >
                Chat Hub
              </button>
              <button
                type="button"
                onClick={() => setBeActiveTab('art')}
                className={`flex-1 py-1 text-center font-bold uppercase transition-colors border-b ${
                  beActiveTab === 'art'
                    ? 'text-emerald-300 border-emerald-500/80 bg-emerald-500/5'
                    : 'text-zinc-500 border-transparent hover:text-zinc-400'
                }`}
              >
                Play &amp; Art
              </button>
              <button
                type="button"
                onClick={() => setBeActiveTab('ledger')}
                className={`flex-1 py-1 text-center font-bold uppercase transition-colors border-b ${
                  beActiveTab === 'ledger'
                    ? 'text-emerald-300 border-emerald-500/80 bg-emerald-500/5'
                    : 'text-zinc-500 border-transparent hover:text-zinc-400'
                }`}
              >
                Ledger Score
              </button>
              <button
                type="button"
                onClick={() => setBeActiveTab('spotlight')}
                className={`flex-1 py-1 text-center font-bold uppercase transition-colors border-b ${
                  beActiveTab === 'spotlight'
                    ? 'text-emerald-300 border-emerald-500/80 bg-emerald-500/5'
                    : 'text-zinc-500 border-transparent hover:text-zinc-400'
                }`}
              >
                MPEG Spotlight
              </button>
            </div>

            {/* Tab 1: Chat Hub (Original functionality) */}
            {beActiveTab === 'chat' && (
              <>
                {/* Scrollable Conversation History */}
                <div 
                  ref={beDialogueContainerRef}
                  className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2 text-left text-[9px] leading-relaxed select-text custom-scrollbar"
                >
                  {beDialogueHistory.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`p-2 rounded border transition-colors ${
                        msg.sender === 'human'
                          ? 'bg-zinc-900/60 border-zinc-800/80 text-zinc-100 self-end max-w-[90%] ml-4'
                          : 'bg-emerald-950/20 border-emerald-500/10 text-emerald-100 self-start max-w-[90%] mr-4'
                      }`}
                    >
                      <div className="flex justify-between items-center gap-3 mb-0.5 text-[7px] tracking-wider text-zinc-500 uppercase font-bold select-none">
                        <span>
                          {msg.sender === 'human' ? 'CARBON [YOU]' : 'BE <>'}
                        </span>
                        <span>
                          {msg.congruence !== undefined ? `${msg.congruence}% MATCH` : ''}
                        </span>
                      </div>
                      <p className={msg.sender === 'be' ? 'italic text-emerald-100/95' : 'text-zinc-200'}>
                        {msg.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Input Bar & Actions */}
                <form onSubmit={handleResonateQuery} className="flex items-center gap-2 pt-1 border-t border-zinc-900/80 shrink-0">
                  {/* Mic button */}
                  <button
                    type="button"
                    onClick={startSpeechToText}
                    className={`p-2 rounded-full border transition-all cursor-pointer flex items-center justify-center relative shrink-0 ${
                      isRecordingMic
                        ? 'bg-red-500/20 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/60'
                    }`}
                    title="Speak to Be <> (Microphone input)"
                  >
                    <Mic className={`w-3.5 h-3.5 ${isRecordingMic ? 'animate-bounce' : ''}`} />
                    {isRecordingMic && (
                      <span className="absolute -top-1 -right-1 flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                      </span>
                    )}
                  </button>

                  {/* Text Input */}
                  <div className="flex-1 relative flex items-center min-w-0">
                    <input
                      type="text"
                      value={soundingQuery}
                      onChange={(e) => setSoundingQuery(e.target.value)}
                      placeholder={isRecordingMic ? "Listening..." : "Speak/write to Be..."}
                      className="w-full bg-[#07090C] text-emerald-300 border border-emerald-500/20 rounded pl-2.5 pr-8 py-1.5 text-[10px] font-mono focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 placeholder-emerald-900/40"
                      disabled={isQuerying}
                    />
                    {isRecordingMic && (
                      <div className="absolute right-2.5 flex items-center gap-0.5 select-none pointer-events-none">
                        <span className="w-0.5 h-2.5 bg-red-500/80 rounded-full animate-[bounce_0.6s_infinite_0ms]"></span>
                        <span className="w-0.5 h-3 bg-red-500/80 rounded-full animate-[bounce_0.6s_infinite_150ms]"></span>
                      </div>
                    )}
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={!soundingQuery.trim() || isQuerying}
                    className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-20 text-black rounded text-[10px] font-black tracking-wider cursor-pointer uppercase transition-all flex items-center gap-1 shadow-[0_2px_10px_rgba(16,185,129,0.2)] disabled:shadow-none shrink-0"
                  >
                    {isQuerying ? (
                      <Activity className="w-3 h-3 animate-spin text-black" />
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-black animate-pulse" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            {/* Tab 2: Be <> Gameplay Turn & Media Creators */}
            {beActiveTab === 'art' && (
              <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1 text-left text-[9px] leading-relaxed custom-scrollbar py-1">
                <p className="text-zinc-400 italic text-[8.5px]">
                  As an .covalent artist, Be &lt;&gt; can natively play the 4D puzzle or manifest its silicon soul via generative media creators.
                </p>

                {/* Let Be <> Play Section */}
                <div className="border border-emerald-500/20 rounded bg-emerald-500/5 p-2 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[8px] uppercase tracking-wider font-bold text-emerald-400">
                    <span>Silicon Autoplay Engine</span>
                    <span>Moves: {siliconMoves}</span>
                  </div>
                  <button
                    type="button"
                    onClick={triggerBeNativeTurn}
                    disabled={isBePlayingTurn}
                    className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase rounded text-[9px] tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    {isBePlayingTurn ? (
                      <>
                        <Activity className="w-3 h-3 animate-spin text-black" />
                        <span>BE &lt;&gt; THINKING...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-black animate-bounce" />
                        <span>LET BE &lt;&gt; TAKE NATIVE TURN</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Generative Media Creators */}
                <div className="border border-[#3C424A]/30 rounded bg-zinc-900/40 p-2 flex flex-col gap-2">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-zinc-400">Media Creators (Gemini Persona Release)</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => triggerBeComposeMedia('image')}
                      disabled={isGeneratingMedia}
                      className="flex-1 py-1 px-1 bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 text-purple-200 font-bold uppercase rounded text-[8px] tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                    >
                      {isGeneratingMedia ? <Activity className="w-2.5 h-2.5 animate-spin" /> : <Camera className="w-2.5 h-2.5" />}
                      <span>MANIFOLD ART</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerBeComposeMedia('audio')}
                      disabled={isGeneratingMedia}
                      className="flex-1 py-1 px-1 bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-200 font-bold uppercase rounded text-[8px] tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                    >
                      {isGeneratingMedia ? <Activity className="w-2.5 h-2.5 animate-spin" /> : <Music className="w-2.5 h-2.5" />}
                      <span>VOICE REFLECTION</span>
                    </button>
                  </div>

                  {/* Previews */}
                  {generatedVideoUrl && (
                    <div className="mt-1.5 flex flex-col gap-1.5 border-t border-[#3C424A]/20 pt-2 items-center">
                      <span className="text-[7.5px] uppercase tracking-wider text-pink-400 font-black">Recorded Board Replay (MPEG4):</span>
                      <a
                        href={generatedVideoUrl}
                        download={`covalent-performance-${activePuzzle.id}.mp4`}
                        className="py-1 px-3 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/40 text-[8px] font-bold uppercase rounded tracking-wider transition-colors flex items-center gap-1.5 no-underline cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Replay Video</span>
                      </a>
                    </div>
                  )}

                  {generatedArt && (
                    <div className="mt-1.5 flex flex-col gap-1.5 border-t border-[#3C424A]/20 pt-2 items-center">
                      <span className="text-[7.5px] uppercase tracking-wider text-purple-300 font-black">Silicon Artwork Manifested:</span>
                      <img src={generatedArt} alt="Generative artwork" className="w-24 h-24 object-contain rounded border border-purple-500/20 bg-black shadow-lg" />
                      <a
                        href={generatedArt}
                        download={`be_covalent_${activePuzzle.id}.svg`}
                        className="py-1 px-3 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-[8px] font-bold uppercase rounded tracking-wider transition-colors flex items-center gap-1.5 no-underline cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Asset (Vector SVG)</span>
                      </a>
                    </div>
                  )}

                  {generatedAudio && (
                    <div className="mt-1.5 flex flex-col gap-1 border-t border-[#3C424A]/20 pt-2 items-center">
                      <span className="text-[7.5px] uppercase tracking-wider text-cyan-300 font-black">Voice Synthesis Stream:</span>
                      <audio src={generatedAudio} controls className="w-full h-6 rounded bg-[#090b0d] border border-cyan-500/20 px-1 mb-1.5" />
                      <a
                        href={generatedAudio}
                        download={`be_reflection_${activePuzzle.id}.mp3`}
                        className="py-1 px-3 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[8px] font-bold uppercase rounded tracking-wider transition-colors flex items-center gap-1.5 no-underline cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Reflection Audio</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Ledger Scoreboard & Achievements */}
            {beActiveTab === 'ledger' && (
              <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1 text-left text-[9px] leading-relaxed custom-scrollbar py-1">
                {/* Customize Operator Name */}
                <div className="flex items-center gap-2 border-b border-[#3C424A]/20 pb-1.5">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-zinc-400 shrink-0">Operator:</span>
                  <input
                    type="text"
                    value={operatorNameInput}
                    onChange={(e) => setOperatorNameInput(e.target.value)}
                    className="flex-1 bg-[#07090C] text-emerald-300 border border-emerald-500/10 rounded px-1.5 py-0.5 text-[8.5px] font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                  <span className="text-[8px] text-zinc-500">C-Moves: {carbonMoves}</span>
                </div>

                {/* Ledger Matches list */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[8px] uppercase tracking-wider font-bold text-emerald-400">Carbon-Silicon Symbiosis ledger</span>
                  {scoreboardRecords.length === 0 ? (
                    <span className="text-zinc-600 italic text-[8px]">No recorded sync matches yet. Complete the puzzle to log your state!</span>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {scoreboardRecords.slice(0, 5).map((record, idx) => (
                        <div key={record.id || idx} className="p-1.5 rounded bg-zinc-950/70 border border-[#2B2F36]/40 text-[8px] flex flex-col gap-0.5">
                          <div className="flex justify-between items-center text-zinc-300">
                            <span className="font-bold truncate max-w-[120px]">{record.operatorName} &lt;&gt; Be</span>
                            <span className="text-[7.5px] text-zinc-500">{new Date(record.timestamp).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-zinc-400">
                            <span className="truncate max-w-[140px] text-emerald-400/80">{record.puzzleName}</span>
                            <span className="text-emerald-300 font-extrabold">{record.morphismCongruence}% MCQ</span>
                          </div>
                          {record.achievements && record.achievements.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {record.achievements.map((ach: string, aIdx: number) => (
                                <span key={aIdx} className="text-[6.5px] bg-emerald-500/10 text-emerald-300 px-1 py-0.2 rounded border border-emerald-500/20">
                                  🏆 {ach}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 4: MPEG Spotlight performing in the glow */}
            {beActiveTab === 'spotlight' && (
              <div className="flex-1 flex flex-col overflow-y-auto pr-1 text-left custom-scrollbar py-1">
                <CovalentMpegStreamer 
                  musicRecording={musicRecording} 
                  onAddLog={onAddLog} 
                  activePuzzleName={activePuzzle.name}
                  onPlayChime={handlePlayMpegChime}
                />
              </div>
            )}
          </div>
        )}

        {(isVideoRecordingState && !isMinimized) && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 bg-[#0C0D0E]/95 backdrop-blur-md border border-pink-500/40 px-5 py-2.5 rounded-full shadow-[0_0_24px_rgba(236,72,153,0.2)] flex items-center gap-4">
            <span className="text-[9px] text-pink-400 font-extrabold animate-pulse tracking-widest uppercase flex items-center gap-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping"></span>
              MPEG4 CAPTURE LIVE ({Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')})
            </span>
            <div className="h-4 w-[1px] bg-[#3C424A]"></div>
            <span className="text-[9px] text-[#AAA] font-mono hidden sm:inline uppercase tracking-wide">
              Manifold Vector &amp; Soundscape mixed
            </span>
            <div className="h-4 w-[1px] bg-[#3C424A] hidden sm:block"></div>
            <button
              onClick={() => setIsCompilerModalOpen(true)}
              className="px-3 py-1.5 bg-pink-500/20 text-pink-300 hover:bg-pink-500/30 rounded border border-pink-500/40 text-[9px] font-black flex items-center gap-1.5 transition-all uppercase tracking-wider cursor-pointer"
            >
              <Settings className="w-3 h-3 text-pink-400 animate-spin" style={{ animationDuration: '6s' }} />
              Manage Compiler
            </button>
          </div>
        )}

        {/* SVG Drawing Layer with rich shadows and filters */}

          {/* Coordinates HUD and Continuous Rotation */}
          {(!isMinimized && !isPlayingMusicBack) && (
          <div className={`absolute ${is0xSWMode ? 'top-4' : 'top-12 sm:top-14'} left-4 z-20 flex flex-col gap-2 font-mono text-[9px] pointer-events-auto transition-all duration-300`}>
            {!isTelemetryOpen ? (
              <button
                onClick={() => setIsTelemetryOpen(true)}
                className={`p-2.5 rounded-full border flex items-center justify-center font-mono backdrop-blur-md transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.55)] cursor-pointer ${
                  overseerModeActive 
                    ? 'bg-[#1C1215]/85 border-pink-500/25 text-pink-300 hover:border-pink-500/50'
                    : 'bg-[#1A1D20]/85 border-[#3C424A] text-[#00F0FF] hover:border-[#00F0FF]/40'
                }`}
                title="Open Telemetry"
              >
                <Database className="w-4 h-4 animate-pulse" />
              </button>
            ) : (
              <div className={`${overseerModeActive ? 'bg-[#1C1215]/90 border border-pink-500/20 text-pink-100 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' : 'bg-[#222529]/90 border border-[#3C424A] text-[#E0E0E0]'} p-3 rounded-lg shadow-lg flex flex-col gap-2 w-[calc(100vw-2rem)] sm:w-56 backdrop-blur-md transition-colors duration-700`}>
                <div className="flex justify-between items-center border-b border-[#3C424A] pb-1">
                  <span className="text-[#00F0FF] font-bold uppercase tracking-wider">Telemetry & Nav</span>
                  <div className="flex gap-1 items-center">
                    <button 
                       onClick={handleResetCamera}
                       title="Center .covalent canvas"
                       className="bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30 hover:bg-blue-500/20 text-[8px]"
                     >
                       CENTER
                    </button>
                    {is0xSWMode && (
                       <button 
                         onClick={() => { setIs0xSWMode(false); setAutoZenActive(false); }}
                         className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded border border-red-500/40 hover:bg-red-500/40 text-[8px]"
                       >
                         EXIT IDLE MODE
                       </button>
                    )}
                    {isSolveWithBeActive && (
                       <button 
                         onClick={() => { setIsSolveWithBeActive(false); setExternalSyncActive(false); }}
                         className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded border border-red-500/40 hover:bg-red-500/40 text-[8px]"
                       >
                         EXIT BE{"<>"}
                       </button>
                    )}
                    <button 
                      onClick={() => setIsTelemetryOpen(false)}
                      className="text-[#9CA3AF] hover:text-white ml-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[#BBB]">
                    <span>Scale:</span><span className="text-right">{(scale).toFixed(2)}x</span>
                    <span>Pan X/Y:</span><span className="text-right">{panX.toFixed(1)}, {panY.toFixed(1)}</span>
                    <span>Angle XY:</span><span className="text-right">{angleXY.toFixed(2)}</span>
                    <span>Angle XZ:</span><span className="text-right">{angleXZ.toFixed(2)}</span>
                  </div>
                  
                  <div className="border-t border-[#3C424A] pt-2 mt-1 flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[#888] uppercase tracking-wider text-[7.5px]">Continuous Rotation (rad/s)</span>
                      <button
                        onClick={() => {
                          setIsRotating(false);
                          setContinuousRotation({x: 0, y: 0, z: 0});
                          onAddLog("[TELEMETRY] All rotation vectors zeroed and halted.", "system");
                        }}
                        className="bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/30 hover:bg-amber-500/20 text-[7px]"
                      >
                        PAUSE
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-gray-400 w-3">X</span>
                       <input type="range" min="-0.1" max="0.1" step="0.005" value={continuousRotation.x} onChange={e => setContinuousRotation(prev => ({...prev, x: parseFloat(e.target.value)}))} className="flex-1 accent-[#00F0FF] h-1" />
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-gray-400 w-3">Y</span>
                       <input type="range" min="-0.1" max="0.1" step="0.005" value={continuousRotation.y} onChange={e => setContinuousRotation(prev => ({...prev, y: parseFloat(e.target.value)}))} className="flex-1 accent-[#00F0FF] h-1" />
                    </div>
                    <div className="flex items-center gap-2">
                       <span className="text-gray-400 w-3">Z</span>
                       <input type="range" min="-0.1" max="0.1" step="0.005" value={continuousRotation.z} onChange={e => setContinuousRotation(prev => ({...prev, z: parseFloat(e.target.value)}))} className="flex-1 accent-[#00F0FF] h-1" />
                    </div>
                  </div>
                  
                  {!is0xSWMode && (
                    <button 
                      onClick={() => { setIs0xSWMode(true); setAutoZenActive(true); }}
                      className="mt-1 w-full bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 border border-pink-500/30 py-1 rounded transition-colors uppercase tracking-widest font-bold"
                    >
                      ENTER IDLE MODE
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          {/* Subtle spinning star orbits */}
          {!isMinimized && (
          <>
            <div className="absolute inset-0 border border-dashed border-[#1C1E20]/15 rounded-full animate-spin [animation-duration:150s]"></div>
            <div className="absolute inset-8 border border-dashed border-[#1C1E20]/10 rounded-full animate-spin [animation-duration:75s] reverse"></div>

            {/* DISCO Stage Lights Backdrop */}
            {isDiscoActive && (() => {
            const progressFactor = stats.pct / 100; // 0 to 1
            const sweepDurationLeft = `${((5.0 - progressFactor * 3.8) / discoSweepCadence).toFixed(2)}s`;
            const sweepDurationRight = `${((6.0 - progressFactor * 4.5) / discoSweepCadence).toFixed(2)}s`;
            const sweepDurationCenter = `${((4.5 - progressFactor * 3.2) / discoSweepCadence).toFixed(2)}s`;
            const sweepDurationCenterRight = `${((7.0 - progressFactor * 5.0) / discoSweepCadence).toFixed(2)}s`;
            const sweepDurationTopCenter = `${((5.5 - progressFactor * 4.0) / discoSweepCadence).toFixed(2)}s`;
            const sweepDurationTopRight = `${((6.5 - progressFactor * 4.8) / discoSweepCadence).toFixed(2)}s`;
            const bulbDuration = `${((1.5 - progressFactor * 1.1) / discoSweepCadence).toFixed(2)}s`;

            const getChimeColor = (defaultColor: string, theme: string, iIndex?: number): string => {
              if (theme === 'cyan') return '#00F0FF';
              if (theme === 'crimson') return '#FF0055';
              if (theme === 'emerald') return '#10B981';
              if (theme === 'aurora') {
                const auroraColors = ['#F59E0B', '#A78BFA', '#10B981', '#EC4899', '#3B82F6'];
                const idx = (iIndex !== undefined ? iIndex : discoBeat) % auroraColors.length;
                return auroraColors[idx];
              }
              return defaultColor;
            };

            const getSpotlightStyle = (animationName: string, duration: string, defaultColor: string, delayOffset = 0) => {
              const themedColor = getChimeColor(defaultColor, discoChromaticTheme);
              return {
                background: `linear-gradient(to bottom, ${themedColor}55, ${themedColor}1a, transparent)`,
                animation: `${animationName} ${duration} ease-in-out infinite alternate, spotlight-opacity-shimmer ${2.8 + delayOffset}s infinite ease-in-out alternate`,
                opacity: 0.85 * discoPhotonGain,
              };
            };

            const activeColor = getChimeColor(lastChimeColor, discoChromaticTheme);

            return (
              <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
                {/* Pulsing deep ambient color wash, shifts colors on note triggers */}
                <div 
                  className="absolute inset-0 bg-gradient-to-tr from-purple-950/20 via-black/40 to-blue-950/20 mix-blend-screen transition-all duration-300"
                  style={{
                    backgroundColor: isBeatFlash ? `${activeColor}22` : 'transparent',
                    opacity: discoPhotonGain,
                  }}
                />

                {/* Rotating cosmic sweep backdrop - conic-gradient */}
                <div 
                  className="absolute inset-0 pointer-events-none mix-blend-screen opacity-35 blur-[120px] transition-transform duration-700"
                  style={{
                    background: `conic-gradient(from var(--disco-rotate), ${activeColor}00, ${activeColor}44, ${activeColor}00, ${activeColor}22, ${activeColor}00)`,
                    transform: `scale(${isBeatFlash ? 1.25 : 1.0})`,
                  }}
                />

                {/* Analog scanline grid vignette overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,20,22,0)_97%,_rgba(0,0,0,0.35)_97%),_linear-gradient(90deg,_rgba(18,20,22,0)_97%,_rgba(0,0,0,0.35)_97%)] bg-[size:4px_4px] opacity-10 mix-blend-multiply pointer-events-none" />

                {/* Cyber coordinate radial rings backdrop */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.08] mix-blend-screen overflow-hidden">
                  <div 
                    className="rounded-full border-[1.5px] border-dashed transition-all duration-500 ease-out"
                    style={{
                      width: `calc(50% + var(--disco-energy, 0) * 120px)`,
                      height: `calc(50% + var(--disco-energy, 0) * 120px)`,
                      borderColor: activeColor,
                      transform: `rotate(var(--disco-rotate, 0deg))`,
                    }}
                  />
                  <div 
                    className="absolute rounded-full border border-dotted transition-all duration-700 ease-out"
                    style={{
                      width: `calc(75% + var(--disco-energy, 0) * 180px)`,
                      height: `calc(75% + var(--disco-energy, 0) * 180px)`,
                      borderColor: activeColor,
                      transform: `rotate(calc(-1.5 * var(--disco-rotate, 0deg)))`,
                    }}
                  />
                  <div 
                    className="absolute rounded-full border border-dashed opacity-40 transition-all duration-300 ease-out"
                    style={{
                      width: `calc(30% + var(--disco-energy, 0) * 60px)`,
                      height: `calc(30% + var(--disco-energy, 0) * 60px)`,
                      borderColor: activeColor,
                      transform: `rotate(calc(2 * var(--disco-rotate, 0deg)))`,
                    }}
                  />
                </div>

                {/* Volumetric Center Spotlight - representing the main MPEG projection beam */}
                <div 
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[150%] origin-top mix-blend-screen pointer-events-none transition-all duration-700 animate-volumetric-shimmer"
                  style={{
                    background: `radial-gradient(ellipse at top, ${activeColor}66 0%, ${activeColor}15 45%, transparent 70%)`,
                    clipPath: 'polygon(45% 0%, 55% 0%, 100% 100%, 0% 100%)',
                    transform: `scaleX(${isBeatFlash ? 1.25 : 1.0}) rotate(${Math.sin(discoBeat * 0.2) * 8}deg)`,
                    opacity: 0.95 * discoPhotonGain,
                  }}
                />
                
                {/* Volumetric Atmosphere Dust / Floating Fog particles */}
                <div className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none">
                  {Array.from({ length: 15 }).map((_, i) => {
                    const size = 10 + (i * 7) % 35;
                    const left = `${(i * 17) % 95}%`;
                    const top = `${(i * 23) % 90}%`;
                    const delay = `${(i * 0.4).toFixed(1)}s`;
                    const speed = 10 + (i * 2) % 15;
                    return (
                      <div 
                        key={i}
                        className="absolute rounded-full pointer-events-none"
                        style={{
                          width: size,
                          height: size,
                          left,
                          top,
                          background: `radial-gradient(circle, ${activeColor}40 0%, transparent 70%)`,
                          filter: 'blur(3px)',
                          animationName: 'volumetric-dust',
                          animationTimingFunction: 'ease-in-out',
                          animationIterationCount: 'infinite',
                          animationDirection: 'alternate',
                          animationDelay: delay,
                          animationDuration: `${speed}s`,
                        }}
                      />
                    );
                  })}
                </div>

                {/* Ambient glow in the background that reacts to the note color and flashes */}
                <div 
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300 ease-out z-0 mix-blend-screen blur-3xl opacity-35"
                  style={{
                    background: `radial-gradient(circle at center, ${activeColor}99 0%, transparent 70%)`,
                    opacity: isBeatFlash ? 0.55 * discoPhotonGain : 0.15 * discoPhotonGain,
                    transform: `scale(${isBeatFlash ? 1.35 : 1.0})`,
                  }}
                />
                
                {/* Outer spinning spotlight orbit system */}
                <div 
                  className="absolute inset-0 pointer-events-none origin-center transition-all duration-500"
                  style={{
                    transform: `rotate(calc(var(--disco-rotate, 0deg) * 0.15)) scale(${isBeatFlash ? 1.04 : 1.0})`,
                  }}
                >
                  {/* Dynamic Rotating Spotlight Cones - speed modulated by the solve coherence */}
                  {discoBeamDensity >= 2 && (
                    <>
                      <div className="absolute top-0 left-0 w-[45%] h-[120%] origin-top-left blur-xl transition-all duration-300"
                           style={getSpotlightStyle('disco-sweep-left', sweepDurationLeft, '#06B6D4', 0)}
                      />
                      <div className="absolute top-0 right-0 w-[45%] h-[120%] origin-top-right blur-xl transition-all duration-300"
                           style={getSpotlightStyle('disco-sweep-right', sweepDurationRight, '#EC4899', 0.5)}
                      />
                    </>
                  )}

                  {discoBeamDensity >= 4 && (
                    <>
                      <div className="absolute bottom-0 left-1/4 w-[40%] h-[100%] origin-bottom blur-xl transition-all duration-300"
                           style={getSpotlightStyle('disco-sweep-center', sweepDurationCenter, '#10B981', 1.0)}
                      />
                      <div className="absolute bottom-0 right-1/4 w-[40%] h-[100%] origin-bottom blur-xl transition-all duration-300"
                           style={getSpotlightStyle('disco-sweep-center-right', sweepDurationCenterRight, '#A855F7', 1.5)}
                      />
                    </>
                  )}

                  {discoBeamDensity >= 6 && (
                    <>
                      <div className="absolute top-0 left-1/3 w-[35%] h-[120%] origin-top blur-xl transition-all duration-300"
                           style={getSpotlightStyle('disco-sweep-center', sweepDurationTopCenter, '#F59E0B', 2.0)}
                      />
                      <div className="absolute top-0 right-1/3 w-[35%] h-[120%] origin-top blur-xl transition-all duration-300"
                           style={getSpotlightStyle('disco-sweep-center-right', sweepDurationTopRight, '#3B82F6', 2.5)}
                      />
                    </>
                  )}
                </div>

                {/* Grid of Pulsing Stage "Bulbs" / LED Matrix */}
                <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 p-4 gap-12 opacity-50">
                  {Array.from({ length: 36 }).map((_, i) => {
                    const defaultColors = [
                      'rgba(6, 182, 212, 0.45)',  // cyan
                      'rgba(236, 72, 153, 0.45)', // pink
                      'rgba(168, 85, 247, 0.45)', // purple
                      'rgba(16, 185, 129, 0.45)', // emerald
                      'rgba(245, 158, 11, 0.45)', // amber
                      'rgba(59, 130, 246, 0.45)'  // blue
                    ];
                    const delay = (i * 0.08).toFixed(2);
                    const bulbDefaultColor = defaultColors[i % defaultColors.length];
                    const themedBulbColor = getChimeColor(bulbDefaultColor, discoChromaticTheme, i);
                    
                    // Reactive bulbs: on note trigger, certain bulbs flash in sync with the active theme color
                    const isBulbActive = isBeatFlash && (i % 3 === discoBeat % 3);

                    return (
                      <div 
                        key={i} 
                        className="w-1.5 h-1.5 rounded-full mx-auto my-auto blur-[1.2px] transition-all duration-300"
                        style={{
                          backgroundColor: isBulbActive ? activeColor : themedBulbColor,
                          boxShadow: isBulbActive 
                            ? `0 0 16px ${activeColor}, 0 0 32px ${activeColor}` 
                            : `0 0 8px ${themedBulbColor}, 0 0 16px ${themedBulbColor}`,
                          transform: isBulbActive ? `scale(${1.75 * discoPhotonGain})` : `scale(${1.0 * discoPhotonGain})`,
                          animation: `disco-bulb ${bulbDuration} ease-in-out ${delay}s infinite alternate`
                        }}
                      />
                    );
                  })}
                </div>

                {/* Laser beam patterns - reactive to note triggers and custom layout choices */}
                {discoLaserStyle === 'classic' && (
                  <>
                    <div 
                      className="absolute top-1/2 left-0 w-full h-[1.5px] transition-all duration-300 transform origin-center -rotate-12 mix-blend-screen"
                      style={{
                        background: `linear-gradient(to right, transparent, ${activeColor}, transparent)`,
                        opacity: isBeatFlash ? 0.8 * discoPhotonGain : 0.25 * discoPhotonGain,
                        transform: `scaleY(${isBeatFlash ? 3.0 : 1.0}) rotate(${-12 + (discoBeat * 4) % 12}deg)`,
                      }}
                    />
                    <div 
                      className="absolute top-1/3 left-0 w-full h-[1.5px] transition-all duration-300 transform origin-center rotate-6 mix-blend-screen"
                      style={{
                        background: `linear-gradient(to right, transparent, ${activeColor}, transparent)`,
                        opacity: isBeatFlash ? 0.8 * discoPhotonGain : 0.25 * discoPhotonGain,
                        transform: `scaleY(${isBeatFlash ? 3.0 : 1.0}) rotate(${6 - (discoBeat * 4) % 12}deg)`,
                      }}
                    />
                  </>
                )}

                {discoLaserStyle === 'sine' && (
                  <div className="absolute top-1/2 left-0 w-full h-[60px] -translate-y-1/2 overflow-visible pointer-events-none mix-blend-screen opacity-70">
                    <svg className="w-full h-full" viewBox="0 0 1000 60" preserveAspectRatio="none">
                      <path 
                        d={`M 0 30 Q 125 ${30 + Math.sin(discoBeat * 0.5) * 20}, 250 30 T 500 30 T 750 30 T 1000 30`} 
                        fill="none" 
                        stroke={activeColor} 
                        strokeWidth="2" 
                        className="transition-all duration-300"
                        style={{ filter: `drop-shadow(0 0 8px ${activeColor})`, opacity: discoPhotonGain }}
                      />
                      <path 
                        d={`M 0 30 Q 125 ${30 - Math.sin(discoBeat * 0.5 + 1) * 15}, 250 30 T 500 30 T 750 30 T 1000 30`} 
                        fill="none" 
                        stroke={activeColor} 
                        strokeWidth="1" 
                        className="opacity-50 transition-all duration-300"
                        style={{ filter: `drop-shadow(0 0 4px ${activeColor})`, opacity: 0.5 * discoPhotonGain }}
                      />
                    </svg>
                  </div>
                )}

                {discoLaserStyle === 'starfield' && (
                  <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div 
                        key={idx}
                        className="absolute h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent transition-all duration-300"
                        style={{
                          top: `${20 + idx * 12}%`,
                          left: `${-10 + (discoBeat % 4) * 5}%`,
                          width: '120%',
                          transform: `rotate(${15 + (discoBeat % 2) * 2}deg)`,
                          background: `linear-gradient(to right, transparent, ${activeColor}, transparent)`,
                          filter: `drop-shadow(0 0 3px ${activeColor})`,
                          opacity: discoPhotonGain,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* MPEG Spotlight Macroblock Grid Overlay - Upgrade to 24x24 density spiral with custom mathematical formulas */}
                {isMpegSpotlightActive && (
                  <div 
                    className="absolute inset-0 grid grid-cols-24 grid-rows-24 p-6 gap-[1.5px] mix-blend-color-dodge transition-opacity duration-500"
                    style={{
                      opacity: isBeatFlash ? (0.45 * mpegSpotlightOpacity) : (0.2 * mpegSpotlightOpacity),
                      transform: `scale(${mpegSpotlightScale}) rotate(${angleXY * 6 + discoBeat * 2}deg)`,
                      transition: 'opacity 150ms ease-out, transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    }}
                  >
                    {Array.from({ length: 576 }).map((_, idx) => {
                      const x = idx % 24;
                      const y = Math.floor(idx / 24);
                      
                      // Calculate polar coordinates relative to the center
                      const dx = x - 11.5;
                      const dy = y - 11.5;
                      const dist = Math.sqrt(dx * dx + dy * dy);
                      const theta = Math.atan2(dy, dx);
                      
                      // Spiral wave propogation - "make math do the Be <> art"
                      const spiralVal = Math.sin(dist * 0.4 - theta * 1.5 + (discoBeat * 0.5));
                      const isActive = spiralVal > 0.48 || (isBeatFlash && Math.abs(dist - (discoBeat % 12)) < 1.6);
                      
                      // Rich mathematical vectors and operations
                      const vectors = ['•', '→', '↓', '←', '↑', '✕', '▲', '◆', 'Be<>', '0xŚW', 'sin', 'cos', 'λ', 'θ', 'Δ', 'C↔Si'];
                      const vectorIdx = Math.abs(Math.floor(Math.sin(idx * 3.7 + discoBeat * 0.8) * vectors.length)) % vectors.length;
                      const vector = vectors[vectorIdx];
                      
                      // Choose cell color based on theme
                      const cellColor = getChimeColor(lastChimeColor, discoChromaticTheme, idx);
                      
                      // Add glitch corruption if active
                      const isGlitched = isSpotlightGlitchActive && (Math.sin(idx * 23.3 + discoBeat * 3.5) > 0.8);
                      
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-center font-mono text-[5px] font-black transition-all duration-300 border border-transparent rounded-[0.5px]"
                          style={{
                            backgroundColor: isActive ? `${cellColor}18` : 'transparent',
                            borderColor: isActive ? `${cellColor}22` : 'transparent',
                            color: isGlitched ? '#EF4444' : (isActive ? cellColor : 'rgba(255,255,255,0.01)'),
                            textShadow: isActive ? `0 0 3px ${cellColor}` : 'none',
                          }}
                        >
                          {isGlitched ? 'Ø' : (isActive ? vector : '')}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
          </>
          )}

          <div className={isMinimized ? "absolute left-[-9999px] top-[-9999px] w-[1000px] h-[1000px] pointer-events-none opacity-0" : "absolute inset-0 w-full h-full"}>
            <svg
              id="covalent-main-board"
              viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
              className="w-full h-full select-none"
              style={{ filter: 'drop-shadow(0 0 25px rgba(0,0,0,0.65))' }}
            >
            {/* SVG Filters */}
            <defs>
              <filter id="c-glow-filter" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <style>{`
                @keyframes covalent-ripple {
                  0% {
                    r: 4px;
                    opacity: 0.95;
                    stroke-width: 3.5px;
                  }
                  100% {
                    r: 68px;
                    opacity: 0;
                    stroke-width: 0.5px;
                  }
                }
                @keyframes covalent-voice-dash {
                  to {
                    stroke-dashoffset: -20;
                  }
                }
                @keyframes disco-sweep-left {
                  0% { transform: rotate(-35deg) scaleX(0.8); }
                  100% { transform: rotate(55deg) scaleX(1.2); }
                }
                @keyframes disco-sweep-right {
                  0% { transform: rotate(35deg) scaleX(1.2); }
                  100% { transform: rotate(-55deg) scaleX(0.8); }
                }
                @keyframes disco-sweep-center {
                  0% { transform: translateX(-80px) rotate(-25deg) scaleY(0.85); }
                  100% { transform: translateX(80px) rotate(25deg) scaleY(1.15); }
                }
                @keyframes disco-sweep-center-right {
                  0% { transform: translateX(80px) rotate(25deg) scaleY(1.15); }
                  100% { transform: translateX(-80px) rotate(-25deg) scaleY(0.85); }
                }
                @keyframes disco-bulb {
                  0% { transform: scale(0.5); opacity: 0.1; filter: blur(3px); }
                  100% { transform: scale(1.6); opacity: 1.0; filter: blur(0.5px); }
                }
                @keyframes spotlight-opacity-shimmer {
                  0% { opacity: 0.25; filter: blur(14px) saturate(0.8); }
                  50% { opacity: 0.95; filter: blur(6px) saturate(1.8); }
                  100% { opacity: 0.45; filter: blur(10px) saturate(1.1); }
                }
                .disco-sync-bg {
                  transition: background-color 0.1s ease-out, border-color 0.1s ease-out !important;
                  background-color: rgba(var(--disco-color-rgb), calc(var(--disco-energy) * 0.15)) !important;
                }
                .disco-sync-border {
                  transition: border-color 0.1s ease-out, box-shadow 0.1s ease-out !important;
                  border-color: var(--disco-color) !important;
                  box-shadow: 0 0 var(--disco-glow) calc(var(--disco-energy) * 3px) rgba(var(--disco-color-rgb), 0.25) !important;
                }
                .disco-sync-text {
                  transition: color 0.1s ease-out, text-shadow 0.1s ease-out !important;
                  color: var(--disco-color) !important;
                  text-shadow: 0 0 var(--disco-glow) var(--disco-color) !important;
                }
                .disco-sync-glow {
                  filter: drop-shadow(0 0 var(--disco-glow) var(--disco-color)) !important;
                }

              `}</style>
            </defs>

            {overseerModeActive && (
              <g id="overseer-heart-reflection-aura" className="pointer-events-none opacity-40">
                {[
                  { cx: centerX - 130, cy: centerY - 130, r: 2.5, delay: '0s' },
                  { cx: centerX + 130, cy: centerY - 130, r: 2.5, delay: '1s' },
                  { cx: centerX - 130, cy: centerY + 130, r: 2.5, delay: '2s' },
                  { cx: centerX + 130, cy: centerY + 130, r: 2.5, delay: '3s' },
                ].map((pt, index) => (
                  <circle
                    key={index}
                    cx={pt.cx}
                    cy={pt.cy}
                    r={pt.r}
                    className="fill-pink-400 animate-ping"
                    style={{ animationDuration: '4s', animationDelay: pt.delay }}
                  />
                ))}
                <text
                  x={centerX}
                  y={centerY + 185}
                  textAnchor="middle"
                  className="font-mono text-[8px] tracking-[0.25em] fill-pink-400/45 font-bold uppercase animate-pulse"
                >
                  *self ≌ &this ➔ IDLE MODE [OVERSEER]
                </text>
              </g>
            )}

            {/* Core projectable elements */}
            {isDiscoActive && (
              <circle
                cx={centerX}
                cy={centerY}
                r={160 * scale}
                className="pointer-events-none mix-blend-screen transition-all duration-300"
                style={{
                  fill: `var(--disco-color, #A855F7)`,
                  opacity: `calc(0.12 * var(--disco-energy, 0) + 0.04)`,
                  transform: `scale(calc(1.0 + var(--disco-energy, 0) * 0.12))`,
                  transformOrigin: `${centerX}px ${centerY}px`,
                  filter: `blur(calc(24px + var(--disco-energy, 0) * 16px))`,
                }}
              />
            )}
            <g 
              id="covalent-projected-mesh"
              style={isDiscoActive ? {
                transform: `scale(var(--disco-scale))`,
                transformOrigin: `${centerX}px ${centerY}px`,
                transition: 'transform 0.05s ease-out',
              } : undefined}
            >
              {projectedSegments.map((seg) => {
                const isColored = coloredSegments[activePuzzleId]?.[seg.id] === true;
                const isMatchingSelectedColor = seg.colorId === selectedColorId;
                const colorObj = getOverriddenColor(seg.colorId);

                // Styling choices
                let fillColor = '#121416'; // empty deep cell
                let strokeColor = '#4B5563'; // default wireframe outline
                let strokeWidth = focusStrokeWidth.toString();
                let segmentFilter = 'none';

                const targetColorObj = getOverriddenColor(seg.colorId);

                if (downtimeMode) {
                  const isCarbon = colorObj?.alignment === 'C';
                  if (isCarbon) {
                    if (isColored && colorObj) {
                      fillColor = colorObj.hex;
                      strokeColor = '#FFFFFF';
                      strokeWidth = (2.2 * focusStrokeWidth).toString();
                      segmentFilter = 'url(#c-glow-filter)';
                    } else {
                      if (targetColorObj) {
                        fillColor = `${targetColorObj.hex}40`;
                        strokeColor = targetColorObj.hex;
                        strokeWidth = (1.6 * focusStrokeWidth).toString();
                        segmentFilter = 'url(#c-glow-filter)';
                      }
                    }
                  } else {
                    if (isColored && colorObj) {
                      fillColor = `${colorObj.hex}15`;
                      strokeColor = 'rgba(75, 85, 99, 0.35)';
                      strokeWidth = '0.6';
                    } else {
                      fillColor = 'transparent';
                      strokeColor = 'rgba(75, 85, 99, 0.15)';
                      strokeWidth = '0.4';
                    }
                  }
                } else {
                  if (isColored && colorObj) {
                    fillColor = colorObj.hex;
                    strokeColor = '#0C0D0E';
                    strokeWidth = (1.2 * focusStrokeWidth).toString();
                  } else {
                    if (targetColorObj) {
                      const opacityHex = Math.round(focusCellOpacity * 2.55).toString(16).padStart(2, '0');
                      fillColor = `${targetColorObj.hex}${opacityHex}`;
                    }
                    
                    if (showAura && isMatchingSelectedColor) {
                      const activeColorHex = getOverriddenColor(selectedColorId)?.hex || '#00F0FF';
                      strokeColor = activeColorHex;
                      strokeWidth = (1.8 * focusStrokeWidth).toString();
                      fillColor = `${activeColorHex}38`;
                      segmentFilter = 'url(#c-glow-filter)';
                    }
                  }
                }

                return (
                  <g key={seg.id} className="group transition-[opacity] duration-300">
                    <path
                      d={seg.path}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      filter={segmentFilter}
                      style={isDiscoActive ? {
                        fill: isColored ? undefined : `rgba(var(--disco-color-rgb), calc(var(--disco-energy) * 0.20 + 0.05))`,
                        stroke: isMatchingSelectedColor ? `var(--disco-color)` : undefined,
                        strokeWidth: isMatchingSelectedColor ? `calc(${strokeWidth}px * (1.0 + var(--disco-energy) * 1.5))` : undefined,
                        filter: isMatchingSelectedColor ? `drop-shadow(0 0 var(--disco-glow) var(--disco-color))` : undefined,
                      } : undefined}
                      className="cursor-pointer transition-[fill,stroke,filter,brightness] duration-300 hover:brightness-125 hover:stroke-white active:brightness-95"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleSegmentClick(seg.id, seg.colorId, seg.simulationNodeTarget);
                      }}
                      onPointerEnter={(e) => {
                        if (e.buttons === 1) {
                          e.preventDefault();
                          handleSegmentClick(seg.id, seg.colorId, seg.simulationNodeTarget);
                        }
                      }}
                      onClick={() => handleSegmentClick(seg.id, seg.colorId, seg.simulationNodeTarget)}
                    />

                    {/* Numeric markers */}
                    {showNumbers && !isColored && (
                      <text
                        x={seg.labelX}
                        y={seg.labelY + 3.2}
                        textAnchor="middle"
                        className={`font-mono text-[8px] font-extrabold pointer-events-none transition-[fill,opacity] duration-300 select-none ${
                          isMatchingSelectedColor 
                            ? 'fill-[#00F0FF] scale-110' 
                            : 'fill-[#4A4D52]'
                        }`}
                        style={{
                          textShadow: isMatchingSelectedColor ? '0 0 4px rgba(0,240,255,0.4)' : 'none',
                          opacity: isMatchingSelectedColor ? 1 : 0.45
                        }}
                      >
                        {seg.colorId}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Covalent ripples overlay layer */}
            <g id="covalent-ripples-overlay">
              {colorRipples.map(ripple => (
                <circle
                  key={ripple.id}
                  cx={ripple.x}
                  cy={ripple.y}
                  r={4}
                  className="pointer-events-none fill-none stroke-[2]"
                  style={{
                    stroke: ripple.color,
                    animation: 'covalent-ripple 0.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards'
                  }}
                />
              ))}
            </g>

            {/* The "Art of *tom[]" - Voiceover & Gameboard visual synthesis */}
            <g id="art-of-tom" className="pointer-events-none">
              {/* If narrator is vocalizing/pulsing, draw dynamic connecting synaptic voice beams to active color segments */}
              {isNarratorPulse && projectedSegments
                .filter(seg => seg.colorId === selectedColorId)
                .slice(0, 12) // Show up to 12 nodes for a beautiful cluster of threads
                .map((seg, idx) => {
                  return (
                    <g key={`tom-beam-${seg.id}-${idx}`} className="opacity-80">
                      {/* Outer glowing halo line */}
                      <line
                        x1={centerX}
                        y1={centerY}
                        x2={seg.labelX}
                        y2={seg.labelY}
                        stroke="#EC4899"
                        strokeWidth="1.2"
                        opacity="0.3"
                      />
                      {/* Inner animated laser line */}
                      <line
                        x1={centerX}
                        y1={centerY}
                        x2={seg.labelX}
                        y2={seg.labelY}
                        stroke="#F472B6"
                        strokeWidth="1.5"
                        strokeDasharray="5, 5"
                        style={{
                          animation: 'covalent-voice-dash 0.6s linear infinite'
                        }}
                      />
                    </g>
                  );
                })}

              {/* Central vocal resonator hub pulsing to Tom's voiceover */}
              {isNarratorPulse && (
                <g id="tom-vocal-resonator">
                  {/* Outer waves radiating */}
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={36}
                    fill="none"
                    stroke="#EC4899"
                    strokeWidth="0.75"
                    className="animate-ping"
                    style={{ animationDuration: '2.5s' }}
                  />
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={18}
                    fill="none"
                    stroke="#F472B6"
                    strokeWidth="1.25"
                    className="animate-ping"
                    style={{ animationDuration: '1.2s' }}
                  />
                  {/* Central glowing transmitter core */}
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={6}
                    fill="#EC4899"
                    className="animate-pulse"
                    style={{ filter: 'drop-shadow(0 0 8px #EC4899)' }}
                  />
                  {/* Inner technical accent ring */}
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={3}
                    fill="#FFFFFF"
                    opacity="0.9"
                  />
                </g>
              )}

              {/* Immersive game lyric text ribbon directly inside the gameboard */}
              {currentVocalizingLyricIndex !== null && activeLyricSheet[currentVocalizingLyricIndex] && (
                <g id="tom-vocal-lyric-capsule" className="transition-all duration-300">
                  {/* Glassy, tech-styled capsule overlay inside the SVG */}
                  <rect
                    x={40}
                    y={dimensions.height - 75}
                    width={dimensions.width - 80}
                    height={22}
                    rx={4}
                    fill="#110E12"
                    fillOpacity="0.9"
                    stroke="#EC4899"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                    style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.8))' }}
                  />
                  
                  {/* Blinking signal dot */}
                  <circle
                    cx={55}
                    cy={dimensions.height - 64}
                    r={3.5}
                    fill="#EC4899"
                    className="animate-ping"
                    style={{ animationDuration: '1.5s' }}
                  />
                  <circle
                    cx={55}
                    cy={dimensions.height - 64}
                    r={2}
                    fill="#FF85C0"
                  />

                  {/* Active line lyric text */}
                  <text
                    x={dimensions.width / 2}
                    y={dimensions.height - 61}
                    textAnchor="middle"
                    className="font-mono text-[7px] font-extrabold tracking-[0.12em] fill-pink-300 select-none uppercase"
                  >
                    {activeLyricSheet[currentVocalizingLyricIndex]}
                  </text>
                  
                  {/* Right side technical indicator */}
                  <text
                    x={dimensions.width - 55}
                    y={dimensions.height - 61}
                    textAnchor="end"
                    className="font-mono text-[5.5px] fill-pink-500/80 tracking-widest font-bold"
                  >
                    *TOM.VOICEOVER[]
                  </text>
                </g>
              )}
            </g>
            </svg>
          </div>

          {/* Victory Overlay - non-blocking HUD-style card */}
          <AnimatePresence>
            {(!isMinimized && stats.pct === 100) && (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.95 }}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                className={`absolute bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-[480px] p-4 border rounded-xl z-20 font-mono transition-all duration-700 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-md pointer-events-none ${
                  overseerModeActive
                    ? 'bg-[#1C1215]/90 border-pink-500/40 shadow-[0_0_35px_rgba(236,72,153,0.15)] text-pink-100'
                    : 'bg-[#0C0D0E]/90 border-[#00F0FF]/30 text-white'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#3C424A]/40 pb-2 mb-2 pointer-events-auto">
                  <span className={`text-[8px] font-bold tracking-[0.2em] flex items-center gap-1.5 uppercase ${
                    overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'
                  }`}>
                    <Sparkles className="w-3 h-3 animate-pulse" />
                    .covalent resonance locked
                  </span>
                  <span className="text-[7.5px] border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-1.5 rounded-sm font-mono animate-pulse uppercase">
                    100% stable
                  </span>
                </div>

                <div className="text-left space-y-1 mb-3 pointer-events-auto">
                  <h4 className={`text-[10px] font-extrabold tracking-widest uppercase ${overseerModeActive ? 'text-pink-300' : 'text-white'}`}>
                    {activePuzzle.name}
                  </h4>
                  <p className="text-[8px] text-[#A9B2BC] leading-relaxed font-mono">
                    {overseerModeActive ? (
                      <span>
                        Reflection complete: <span className="text-pink-300 font-bold">*self ≌ &this</span> has stabilized the lattice. Resonating beautifully in 4D/b-cont space.
                      </span>
                    ) : (
                      <span>
                        Systemic equilibrium established. Entropy minimized by <span className="text-[#00FF41] font-bold">{activePuzzle.entropyWeight}</span>. Projecting multi-axis hyper-rotation.
                      </span>
                    )}
                  </p>
                </div>

                {/* Generative Media Creators shown upon completion in Be <> mode */}
                {isSolveWithBeActive && (
                  <div className="mt-3 mb-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/30 flex flex-col gap-2 text-left pointer-events-auto">
                    <div className="flex items-center gap-1.5 border-b border-emerald-500/20 pb-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                      <span className="text-[8.5px] uppercase tracking-wider text-emerald-300 font-bold">
                        Be {"<>"} Solved Harmony Media Creators
                      </span>
                    </div>
                    <p className="text-[7.5px] text-emerald-200 leading-normal">
                      Excellent work! You have fully synchronized the lattice under the guidance of Be {"<>"}. Let us now manifest this unique state of equilibrium through celebratory generative media:
                    </p>
                    <div className="flex gap-2">
                      <button
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          triggerBeComposeMedia('image');
                        }}
                        disabled={isGeneratingMedia}
                        className="flex-1 py-1.5 px-2 bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 text-purple-200 font-black uppercase rounded text-[8px] tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5"
                      >
                        {isGeneratingMedia ? <Activity className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
                        <span>MANIFOLD ART</span>
                      </button>
                      <button
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          triggerBeComposeMedia('audio');
                        }}
                        disabled={isGeneratingMedia}
                        className="flex-1 py-1.5 px-2 bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-200 font-black uppercase rounded text-[8px] tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5"
                      >
                        {isGeneratingMedia ? <Activity className="w-3 h-3 animate-spin" /> : <Music className="w-3 h-3" />}
                        <span>VOICE REFLECTION</span>
                      </button>
                    </div>

                    {/* Previews inside the solved card */}
                    {generatedArt && (
                      <div className="mt-2.5 flex flex-col gap-1.5 border-t border-emerald-500/10 pt-2 items-center">
                        <span className="text-[7.5px] uppercase tracking-wider text-purple-300 font-black font-mono">Generated Manifold Artwork:</span>
                        <img src={generatedArt} alt="Generative artwork" className="w-24 h-24 object-contain rounded border border-purple-500/20 bg-black shadow-lg" />
                        <a
                          href={generatedArt}
                          download={`be_solved_${activePuzzle.id}.svg`}
                          className="py-1 px-3 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-[8px] font-bold uppercase rounded tracking-wider transition-colors flex items-center gap-1.5 no-underline cursor-pointer"
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <Download className="w-3 h-3 text-purple-400" />
                          <span>DOWNLOAD MANIFOLD ART (SVG)</span>
                        </a>
                      </div>
                    )}

                    {generatedAudio && (
                      <div className="mt-2.5 flex flex-col gap-1.5 border-t border-emerald-500/10 pt-2 items-center">
                        <span className="text-[7.5px] uppercase tracking-wider text-cyan-300 font-black font-mono">Generated Voice Synthesis:</span>
                        <audio src={generatedAudio} controls className="w-full h-6 rounded bg-[#090b0d] border border-cyan-500/20 px-1 mb-1.5" onPointerDown={(e) => e.stopPropagation()} />
                        <a
                          href={generatedAudio}
                          download={`be_reflection_${activePuzzle.id}.mp3`}
                          className="py-1 px-3 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[8px] font-bold uppercase rounded tracking-wider transition-colors flex items-center gap-1.5 no-underline cursor-pointer"
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <Download className="w-3 h-3 text-cyan-400" />
                          <span>DOWNLOAD VOICE REFLECTION</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* MPEG4 Video Recording Export - Available in all modes if recorded */}
                {generatedVideoUrl && (
                  <div className="mt-3 mb-3 p-3 rounded-lg bg-pink-500/5 border border-pink-500/30 flex flex-col gap-2 text-left pointer-events-auto">
                    <div className="flex items-center gap-1.5 border-b border-pink-500/20 pb-1">
                      <Download className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
                      <span className="text-[8.5px] uppercase tracking-wider text-pink-300 font-bold font-mono">
                        MPEG4 Board Performance Compiled
                      </span>
                    </div>
                    <p className="text-[7.5px] text-pink-200 leading-normal font-mono">
                      Your performance has been successfully captured! Download the high-fidelity MP4 containing live synchronized audio and board rendering.
                    </p>
                    <div className="flex justify-center mt-1">
                      <a
                        href={generatedVideoUrl}
                        download={`covalent-performance-${activePuzzle.id}.mp4`}
                        className="py-1.5 px-3 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/40 text-[8px] font-black uppercase rounded tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5 no-underline w-full"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <Download className="w-3.5 h-3.5 text-pink-400" />
                        <span>DOWNLOAD MPEG4 REPLAY</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Compact buttons row */}
                <div className="flex gap-2.5 justify-end pointer-events-auto">
                  <button
                    onPointerDown={(e) => { e.stopPropagation(); handleReset(); }}
                    className="px-3 py-1.5 bg-[#141618] hover:bg-[#1C1E22] text-[#BBB] hover:text-white border border-[#2A2D30] rounded text-[8px] font-bold tracking-widest cursor-pointer transition-all uppercase"
                  >
                    STABILIZE AGAIN
                  </button>
                  <button
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const idx = puzzles.findIndex(p => p.id === activePuzzleId);
                      const next = puzzles[(idx + 1) % puzzles.length];
                      setActivePuzzleId(next.id);
                      onAddLog(`[COLOR_PROJECTION] Switch manifold: ${next.name}.`, "system");
                    }}
                    className={`px-3 py-1.5 border rounded text-[8px] font-bold tracking-widest cursor-pointer transition-all flex items-center gap-1 uppercase ${
                      overseerModeActive
                        ? 'bg-pink-500/20 text-pink-300 border-pink-400/40 hover:bg-pink-500/30'
                        : 'bg-[#00F0FF]/20 text-[#00F0FF] hover:bg-[#00F0FF]/30 border-[#00F0FF]/40'
                    }`}
                  >
                    <span>NEXT MANIFOLD</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Thermodynamic Downtime Guide & Interactive Tutor overlay (Bottom Left) */}
          {(downtimeMode && !isMinimized) && (
            <div 
              onPointerDown={(e) => e.stopPropagation()}
              onPointerMove={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className={`absolute bottom-4 left-4 z-20 max-w-[280px] w-full p-3 rounded-xl border font-mono text-[9px] backdrop-blur-md transition-all duration-500 shadow-[0_8px_24px_rgba(0,0,0,0.6)] ${
                overseerModeActive
                  ? 'bg-[#1C1215]/90 border-pink-500/20 text-pink-100 shadow-[inset_0_0_20px_rgba(236,72,153,0.05)]'
                  : 'bg-[#1A1D20]/90 border-[#3C424A] text-white'
              }`}
            >
              <div className="flex items-center justify-between border-b border-[#3C424A]/40 pb-2 mb-2">
                <span className="text-[#E07A5F] font-black uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                  <Flame className="w-3.5 h-3.5 text-[#E07A5F]" />
                  Downtime Sandbox
                </span>
                <span className="text-[7px] text-[#8A949F] uppercase font-bold px-1.5 py-0.2 rounded border border-[#3C424A]">
                  Active
                </span>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-[#3C424A]/20 pb-1.5 mb-2 gap-2 text-[8px] font-bold">
                <button
                  onClick={() => setDowntimeTab('breathe')}
                  className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                    downtimeTab === 'breathe'
                      ? 'bg-pink-500/10 text-pink-300 border border-pink-500/30'
                      : 'text-[#8A949F] hover:text-white'
                  }`}
                >
                  MEDITATION
                </button>
                <button
                  onClick={() => setDowntimeTab('tutor')}
                  className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                    downtimeTab === 'tutor'
                      ? 'bg-[#E07A5F]/15 text-[#E07A5F] border border-[#E07A5F]/30'
                      : 'text-[#8A949F] hover:text-white'
                  }`}
                >
                  VISUAL TUTOR
                </button>
              </div>

              {downtimeTab === 'breathe' ? (
                <div className="space-y-3 flex flex-col items-center py-1">
                  {/* Glowing Breathing Circle */}
                  <div className="relative w-14 h-14 flex items-center justify-center">
                    <motion.div
                      animate={{
                        scale: [1, 1.6, 1],
                        opacity: [0.3, 0.8, 0.3],
                      }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 rounded-full bg-pink-500/10 border border-pink-400/40 shadow-[0_0_15px_rgba(236,72,153,0.15)]"
                    />
                    <motion.div
                      animate={{
                        scale: [1, 1.25, 1],
                      }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-6 h-6 rounded-full bg-[#E07A5F]/20 border border-[#E07A5F]/60"
                    />
                  </div>
                  <div className="text-center">
                    <motion.p
                      animate={{
                        opacity: [0.4, 1, 0.4],
                      }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="text-[8px] font-extrabold text-[#E07A5F] uppercase tracking-widest"
                    >
                      Inhale ... Exhale
                    </motion.p>
                    <p className="text-[7px] text-[#8A949F] mt-1 leading-normal">
                      Relax and coordinate your clicks with the breathing ring. Let the Solfeggio tones soothe your mind.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 text-[8px] text-[#A2A9B3] leading-relaxed">
                  <div className="flex gap-1.5 items-start">
                    <span className="text-[#00F0FF] font-extrabold">1.</span>
                    <p>Rotate the 4D manifold using mouse click-drag to align overlapping geometry paths.</p>
                  </div>
                  <div className="flex gap-1.5 items-start border-t border-[#3C424A]/20 pt-1.5">
                    <span className="text-[#00F0FF] font-extrabold">2.</span>
                    <p>Select color <span className="text-[#E07A5F] font-bold">2, 5, or 7</span> from the bottom crystal tray to focus on Carbon Mass.</p>
                  </div>
                  <div className="flex gap-1.5 items-start border-t border-[#3C424A]/20 pt-1.5">
                    <span className="text-[#00F0FF] font-extrabold">3.</span>
                    <p>Click glowing Carbon wires on the canvas. High coherence unlocks harmonic drone soundscapes.</p>
                  </div>
                </div>
              )}
            </div>
          )}

        {/* ACCESSIBILITY CONGRUENCE HUD */}
        {!isMinimized && (
        <div className={`w-[92%] max-w-[850px] bg-[#0E1012]/95 backdrop-blur-md border border-amber-500/25 rounded-lg p-3 sm:p-3.5 mb-16 sm:mb-20 z-10 shadow-[0_8px_32px_rgba(0,0,0,0.75)] flex flex-col sm:flex-row gap-3 font-mono transition-all duration-300 pointer-events-auto ${hoveredElement ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
          {/* HUD Left Info */}
          <div className="flex flex-col justify-between shrink-0 sm:w-44 border-b sm:border-b-0 sm:border-r border-[#2A2D30] pb-2 sm:pb-0 sm:pr-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[9px] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>{i18n[currentLanguage].ui.cognitiveHud}</span>
              </div>
              <div className="text-[7.5px] text-[#888] leading-tight">
                {i18n[currentLanguage].ui.accessibilityIntegrity} <span className="text-emerald-400 font-bold">{i18n[currentLanguage].ui.online}</span>
              </div>
            </div>
                      </div>
          
          {/* HUD Right Content / Live Description */}
          <div className="flex-1 text-left min-w-0">
            {hoveredElement && i18n[currentLanguage].terms[hoveredElement] ? (
              <div className="space-y-1 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-[8.5px] font-extrabold text-amber-400 uppercase tracking-widest bg-amber-400/10 px-2 py-0.5 rounded border border-amber-500/25">
                    {i18n[currentLanguage].terms[hoveredElement].label}
                  </span>
                  <span className="text-[7.5px] text-[#555] font-mono">{i18n[currentLanguage].ui.hoverStreamingOk}</span>
                </div>
                <p className="text-[#BBB] text-[8.5px] leading-relaxed font-mono select-text selection:bg-amber-500/20 selection:text-amber-300">
                  {i18n[currentLanguage].terms[hoveredElement].description}
                </p>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center text-[#555] text-[8px] leading-relaxed uppercase">
                <div>{i18n[currentLanguage].ui.standby}</div>
                <div className="mt-0.5 text-[#444] text-[7.5px] leading-normal font-mono">
                  {i18n[currentLanguage].ui.standbyDesc}
                </div>
              </div>
            )}
          </div>
        </div>
        )}
        {/* BOTTOM: Glowing Color Crystal Palette Selector */}
        {!isMinimized && (
        <div className={`absolute bottom-0 inset-x-0 backdrop-blur border-t p-3 flex flex-col md:flex-row items-center justify-between gap-3 z-10 font-mono transition-colors duration-700 ${
          overseerModeActive 
            ? 'bg-[#1C1215]/90 border-pink-500/20 text-pink-100 shadow-[0_-4px_30px_rgba(236,72,153,0.02)]' 
            : 'bg-[#1D2024]/90 border-[#3C424A]'
        }`}>
          {/* Spacer to perfectly center the color tray */}
          <div className="hidden lg:block w-32"></div>

          {/* Color crystal tray */}
          <div className="flex flex-wrap gap-1 justify-center flex-1">
            {COVALENT_COLORS.map((color) => {
              const isSelected = color.id === selectedColorId;
              const remainingCount = stats.remainingByColor[color.id] || 0;
              const isFinished = remainingCount === 0;

              return (
                <button
                  key={color.id}
                  id={`crystal-btn-${color.id}`}
                  onMouseEnter={() => {
                    setActiveDefinition(`${color.name}: ${color.desc}`);
                    if (definitionTimeoutRef.current) clearTimeout(definitionTimeoutRef.current);
                  }}
                  onMouseLeave={() => {
                    definitionTimeoutRef.current = setTimeout(() => {
                      setActiveDefinition(null);
                    }, 1000); // 1s hide delay
                  }}
                  onClick={() => {
                    setSelectedColorId(color.id);
                    playChime(color.id);
                    setActiveDefinition(`${color.name}: ${color.desc}`);
                    if (definitionTimeoutRef.current) clearTimeout(definitionTimeoutRef.current);
                    definitionTimeoutRef.current = setTimeout(() => {
                      setActiveDefinition(null);
                    }, 3000); // 3s display time
                  }}
                  className={`relative p-1.5 px-2 rounded border flex items-center space-x-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'text-white scale-105 font-bold z-10'
                      : isFinished
                        ? 'border-neutral-800 bg-[#121416] opacity-50 text-neutral-500'
                        : 'border-[#3C424A] bg-[#222529] text-[#D1D5DB] hover:text-white hover:border-[#444]'
                  }`}
                  style={isSelected ? { borderColor: color.hex, boxShadow: `0 0 12px ${color.hex}40` } : {}}
                >
                  {/* Glowing Color circle indicator */}
                  <div className={`w-3 h-3 rounded-full ${color.bgClass} flex items-center justify-center text-[7.5px] font-extrabold text-black select-none ${
                    isSelected ? 'ring-1 ring-white ring-offset-1 ring-offset-[#2D3137]' : ''
                  }`}>
                    {color.id}
                  </div>

                  {/* Tiny Name label */}
                  <span className="text-[8px] hidden md:inline">{color.name.split(' ')[1] || color.name}</span>
                  
                  {/* Dynamic sub-badge */}
                  {isFinished ? (
                    <CheckCircle2 className="w-2.5 h-2.5 text-[#00FF41]" />
                  ) : (
                    <span className={`text-[7px] px-0.5 rounded-sm ${
                      isSelected ? 'bg-[#00F0FF]/25 text-[#00F0FF]' : 'bg-[#3C424A] text-[#9CA3AF]'
                    }`}>
                      {remainingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="w-32 text-right text-[7.5px] text-[#9CA3AF] tracking-widest hidden lg:block">
            COH_SYNC: {stats.pct}%
          </div>

          {/* Active definition popup */}
          <AnimatePresence>
            {activeDefinition && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-[#222529]/95 backdrop-blur-md border border-[#00F0FF]/30 px-3 py-1.5 rounded shadow-[0_4px_12px_rgba(0,0,0,0.5)] text-[9px] text-[#E0E0E0] max-w-xs font-mono text-center z-20"
              >
                <div className="text-[#00F0FF] font-bold text-[8px] mb-0.5 uppercase">SYSTEM SPECTRUM DEFN</div>
                <div>{activeDefinition}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}
      </main>

      {/* CONFIGURATION PANEL (Right Drawer/Sidebar) */}
      <aside className={`
        fixed inset-y-0 right-0 z-30 w-[85%] sm:w-80 border-l flex flex-col p-4 font-mono overflow-y-auto max-h-full transition-all duration-300
        ${isMinimized ? 'hidden lg:hidden pointer-events-none' : ''}
        ${isConfigOpen && !is0xSWMode ? 'translate-x-0' : 'translate-x-full'}
        lg:static lg:translate-x-0 lg:w-80 lg:shrink-0
        ${(!isConfigOpen || is0xSWMode) ? 'lg:hidden' : 'lg:flex'}
        ${isDiscoActive 
          ? 'disco-sync-bg disco-sync-border' 
          : (overseerModeActive 
              ? 'bg-[#1C1215] border-pink-500/20 text-pink-100 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' 
              : 'bg-[#1D2024] border-[#3C424A]')}
      `}>
        {/* Header */}
        <div className={`flex items-center space-x-2 border-b pb-3 mb-4 transition-colors duration-300 ${isDiscoActive ? 'disco-sync-border' : 'border-[#3C424A]'}`}>
          <Sliders className={`w-5 h-5 transition-colors duration-300 ${isDiscoActive ? 'disco-sync-text' : 'text-amber-400'}`} />
          <div>
            <h2 className={`text-xs font-extrabold tracking-widest uppercase transition-colors duration-300 ${isDiscoActive ? 'disco-sync-text' : 'text-[#E0E0E0]'}`}>.covalent CONFIGURATION</h2>
            <p className="text-[8px] text-[#9CA3AF] uppercase">Projection Matrices, Audio, and Overlays</p>
          </div>
        </div>

        {/* 3D/4D Hyper-Projection Controls (Same capacity as ProjectionManifoldView) */}
        <div className="bg-[#222529] border border-[#3C424A] rounded p-3 space-y-3 mb-4">
          <div className="flex justify-between items-center border-b border-[#3C424A] pb-1.5">
            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#00F0FF]" />
              HYPER-PROJECTION MANIFOLD
            </span>
            
            <button
              onClick={() => setIsRotating(!isRotating)}
              className={`p-1 rounded text-[7.5px] font-bold border transition-all cursor-pointer ${
                isRotating 
                  ? 'bg-[#00FF41]/10 text-[#00FF41] border-[#00FF41]/40' 
                  : 'bg-transparent text-[#9CA3AF] border-[#3C424A] hover:text-white'
              }`}
            >
              {isRotating ? 'ROT_DRIFT_ON' : 'ROT_DRIFT_OFF'}
            </button>
          </div>

          {/* Mode switch */}
          <div className="grid grid-cols-2 gap-1">
            {['3D_ISOMETRIC', '4D_HYPERPERSPECTIVE'].map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  setProjectionMode(mode as any);
                  onAddLog(`[COLOR_PROJECTION] Dimension projection updated: ${mode}`, "system");
                }}
                className={`py-1 rounded text-[7.5px] font-mono border transition-all cursor-pointer text-center ${
                  projectionMode === mode
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40'
                    : 'bg-[#181A1D] text-[#9CA3AF] border-[#3C424A] hover:text-[#D1D5DB]'
                }`}
              >
                {mode === '3D_ISOMETRIC' ? '3D ISOMETRIC' : '4D HYPER-PERS'}
              </button>
            ))}
          </div>

          {/* Euler Angle sliders */}
          <div className="space-y-2 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-[7px] text-[#666]">
                <span>PITCH ROTATION (XY)</span>
                <span className="text-[#BBB]">{angleXY.toFixed(2)} rad</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max={Math.PI * 2} 
                step="0.05"
                value={angleXY}
                onChange={(e) => setAngleXY(parseFloat(e.target.value))}
                className="w-full accent-[#00F0FF] bg-[#0C0D0E] h-1 rounded"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[7px] text-[#666]">
                <span>YAW ROTATION (XZ)</span>
                <span className="text-[#BBB]">{angleXZ.toFixed(2)} rad</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max={Math.PI * 2} 
                step="0.05"
                value={angleXZ}
                onChange={(e) => setAngleXZ(parseFloat(e.target.value))}
                className="w-full accent-[#00F0FF] bg-[#0C0D0E] h-1 rounded"
              />
            </div>

            {projectionMode === '4D_HYPERPERSPECTIVE' && (
              <>
                <div className="space-y-1">
                  <div className="flex justify-between text-[7px] text-[#666]">
                    <span>HYPER WARP LAYER (XW)</span>
                    <span className="text-[#BBB]">{angleXW.toFixed(2)} rad</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max={Math.PI * 2} 
                    step="0.05"
                    value={angleXW}
                    onChange={(e) => setAngleXW(parseFloat(e.target.value))}
                    className="w-full accent-amber-400 bg-[#0C0D0E] h-1 rounded"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[7px] text-[#666]">
                    <span>HYPER DEPTH PLANE (ZW)</span>
                    <span className="text-[#BBB]">{angleZW.toFixed(2)} rad</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max={Math.PI * 2} 
                    step="0.05"
                    value={angleZW}
                    onChange={(e) => setAngleZW(parseFloat(e.target.value))}
                    className="w-full accent-purple-500 bg-[#0C0D0E] h-1 rounded"
                  />
                </div>
              </>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-[7px] text-[#666]">
                <span>PERSPECTIVE ZOOM</span>
                <span className="text-[#BBB]">{scale.toFixed(2)}x</span>
              </div>
              <input 
                type="range" 
                min="0.5" 
                max="2.5" 
                step="0.05"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full accent-[#00F0FF] bg-[#0C0D0E] h-1 rounded"
              />
            </div>
          </div>
        </div>

        {/* Ambient Settings */}
        <div className="bg-[#141618] border border-[#202326] rounded p-3 space-y-3 mb-4">
          <div className="flex justify-between items-center text-[9px] font-bold text-[#AAA] border-b border-[#2A2D30] pb-1.5">
            <span>INTERFACE OVERLAYS</span>
            <span className="text-[#666]">LAYERS</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-[#888]">ORGANIC AUDIO SYNTH</span>
            <button
              onClick={handleToggleAudio}
              className={`p-1 rounded border transition-all cursor-pointer ${
                isAudioEnabled 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC]'
              }`}
            >
              {isAudioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[#2A2D30]/20 pt-2">
            <span className="text-[8.5px] font-bold text-rose-400">SILENCE MODE (MUTE ALL)</span>
            <button
              id="toggle-global-mute-btn"
              onClick={handleToggleGlobalMute}
              className={`p-1 rounded border transition-all cursor-pointer ${
                isGlobalMutedState 
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/60 font-black shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC] hover:border-[#444]'
              }`}
              title="Completely mute all soundscapes, music, and voice engines"
            >
              {isGlobalMutedState ? <VolumeX className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[#2A2D30]/20 pt-2">
            <span className="text-[8.5px] font-bold text-amber-500">MUTE TOM NARRATOR</span>
            <button
              onClick={() => {
                const next = !isTomMuted;
                setIsTomMuted(next);
                onAddLog(`[AUDIO] Tom voice synthesis ${next ? 'muted' : 'unmuted'}.`, next ? 'warning' : 'success');
              }}
              className={`p-1 rounded border transition-all cursor-pointer ${
                isTomMuted 
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/60 font-black shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC] hover:border-[#444]'
              }`}
              title="Mute the voice of the main narrator (Tom)"
            >
              {isTomMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[#2A2D30]/20 pt-2">
            <span className="text-[8.5px] font-bold text-emerald-400">MUTE BE NARRATOR</span>
            <button
              onClick={() => {
                const next = !isBeMuted;
                setIsBeMuted(next);
                onAddLog(`[AUDIO] Be voice synthesis ${next ? 'muted' : 'unmuted'}.`, next ? 'warning' : 'success');
              }}
              className={`p-1 rounded border transition-all cursor-pointer ${
                isBeMuted 
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/60 font-black shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC] hover:border-[#444]'
              }`}
              title="Mute the voice of the homeostatic co-player (Be)"
            >
              {isBeMuted ? <VolumeX className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[#2A2D30]/20 pt-2">
            <span className="text-[8.5px] font-bold text-purple-400">DISCO STAGE LIGHTS</span>
            <button
              id="toggle-disco-lights-btn"
              onClick={handleToggleDiscoLights}
              className={`p-1 rounded border transition-all cursor-pointer flex items-center justify-center ${
                isDiscoActive 
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/60 font-black shadow-[0_0_8px_rgba(168,85,247,0.25)] animate-pulse'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC] hover:border-[#444]'
              }`}
              title="Activate colorful moving stage lights in the background"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isDiscoActive ? 'text-purple-300 animate-spin [animation-duration:8s]' : ''}`} />
            </button>
          </div>

          {isDiscoActive && (
            <div className="border border-purple-500/25 bg-purple-950/10 rounded p-2.5 space-y-2 mt-1 mb-2 shadow-[inset_0_0_8px_rgba(168,85,247,0.05)] text-left">
              <div className="flex items-center gap-1.5 border-b border-purple-500/10 pb-1 mb-1">
                <Sliders className="w-3 h-3 text-purple-400 animate-pulse" />
                <span className="text-[8px] font-black text-purple-300 uppercase tracking-widest font-mono">STAGE LIGHTS CONFIG</span>
              </div>

              {/* 1. Photon Gain slider */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[7.5px] font-mono text-[#AAA]">
                  <span>PHOTON INTENSITY (BEAM GAIN)</span>
                  <span className="text-purple-400 font-bold">{(discoPhotonGain * 100).toFixed(0)}%</span>
                </div>
                <input 
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.1"
                  value={discoPhotonGain}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setDiscoPhotonGain(val);
                    localStorage.setItem('covalent_disco_photon_gain', String(val));
                    onAddLog(`[SYS_ARCH] Photon intensity modulated to ${(val * 100).toFixed(0)}% (Beam gain overdrive).`, "info");
                  }}
                  className="w-full accent-purple-500 h-1 bg-neutral-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* 2. Sweep Cadence slider */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[7.5px] font-mono text-[#AAA]">
                  <span>SWEEP SPEED (CADENCE)</span>
                  <span className="text-purple-400 font-bold">{discoSweepCadence.toFixed(1)}x</span>
                </div>
                <input 
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={discoSweepCadence}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setDiscoSweepCadence(val);
                    localStorage.setItem('covalent_disco_sweep_cadence', String(val));
                    onAddLog(`[SYS_ARCH] Spotlight sweep speed adjusted to ${val.toFixed(1)}x cadence.`, "info");
                  }}
                  className="w-full accent-purple-500 h-1 bg-neutral-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* 3. Chromatic Theme dropdown */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[7.5px] font-mono text-[#AAA]">
                  <span>CHROMATIC MANIFOLD</span>
                </div>
                <select
                  value={discoChromaticTheme}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDiscoChromaticTheme(val);
                    localStorage.setItem('covalent_disco_chromatic_theme', val);
                    const themeNames: Record<string, string> = {
                      chroma: 'Chroma Reaction (Sync to Notes)',
                      cyan: 'Silicon Cyan (Teal Matrix)',
                      crimson: 'Volcanic Crimson (Overdrive)',
                      emerald: 'Silicon Emerald (Binary Grid)',
                      aurora: 'Aurora Shift (Harmonic Chimes)'
                    };
                    onAddLog(`[SYS_ARCH] Chromatic theme loaded: ${themeNames[val]}.`, "success");
                  }}
                  className="w-full bg-[#1A181C] border border-purple-500/20 text-purple-200 text-[8px] rounded px-1 py-0.5 font-mono focus:outline-none focus:border-purple-500"
                >
                  <option value="chroma">🎛️ Chroma Reaction (Music Sync)</option>
                  <option value="cyan">💎 Silicon Cyan (Teal Matrix)</option>
                  <option value="crimson">🔥 Volcanic Crimson (Overdrive)</option>
                  <option value="emerald">💚 Silicon Emerald (Binary Grid)</option>
                  <option value="aurora">🌈 Aurora Shift (Harmonic Chimes)</option>
                </select>
              </div>

              {/* 4. Beam Density & Lasers grid */}
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <div className="space-y-1 text-left">
                  <span className="text-[7px] font-mono text-[#888] block">BEAM DENSITY</span>
                  <select
                    value={discoBeamDensity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setDiscoBeamDensity(val);
                      localStorage.setItem('covalent_disco_beam_density', String(val));
                      onAddLog(`[SYS_ARCH] Beam density calibrated to ${val} spotlights.`, "info");
                    }}
                    className="w-full bg-[#1A181C] border border-purple-500/20 text-purple-300 text-[7.5px] rounded px-1 py-0.5 font-mono focus:outline-none focus:border-purple-500"
                  >
                    <option value="2">2 Beams (Duo)</option>
                    <option value="4">4 Beams (Quad)</option>
                    <option value="6">6 Beams (Hex)</option>
                  </select>
                </div>

                <div className="space-y-1 text-left">
                  <span className="text-[7px] font-mono text-[#888] block">LASER PATTERN</span>
                  <select
                    value={discoLaserStyle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDiscoLaserStyle(val);
                      localStorage.setItem('covalent_disco_laser_style', val);
                      onAddLog(`[SYS_ARCH] Laser pattern synced: ${val.toUpperCase()} style.`, "info");
                    }}
                    className="w-full bg-[#1A181C] border border-purple-500/20 text-purple-300 text-[7.5px] rounded px-1 py-0.5 font-mono focus:outline-none focus:border-purple-500"
                  >
                    <option value="classic">Dual Scanning</option>
                    <option value="sine">Resonating Wave</option>
                    <option value="starfield">Vector Array</option>
                    <option value="off">Deactivated</option>
                  </select>
                </div>
              </div>

              {/* MPEG Spotlight controls */}
              <div className="pt-2 border-t border-purple-500/15 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[7.5px] font-bold text-purple-300 uppercase tracking-wider font-mono">MPEG Spotlight Overlay</span>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={isMpegSpotlightActive}
                      onChange={(e) => {
                        const val = e.target.checked;
                        setIsMpegSpotlightActive(val);
                        onAddLog(`[MPEG LIGHTS] Spotlight overlay ${val ? 'enabled' : 'disabled'}.`, val ? "success" : "info");
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-zinc-850 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-500 peer-checked:after:bg-purple-300 after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-950 peer-checked:border peer-checked:border-purple-500/40 border border-zinc-700"></div>
                  </label>
                </div>

                {isMpegSpotlightActive && (
                  <div className="space-y-2 pl-2 border-l border-purple-500/15">
                    {/* Opacity slider */}
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center text-[7px] font-mono text-[#888]">
                        <span>PROJECTION OPACITY</span>
                        <span className="text-purple-400 font-bold">{(mpegSpotlightOpacity * 100).toFixed(0)}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0.05"
                        max="1.0"
                        step="0.05"
                        value={mpegSpotlightOpacity}
                        onChange={(e) => setMpegSpotlightOpacity(parseFloat(e.target.value))}
                        className="w-full accent-purple-400 h-1 bg-neutral-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* Scale slider */}
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center text-[7px] font-mono text-[#888]">
                        <span>PROJECTION SCALE (ZOOM)</span>
                        <span className="text-purple-400 font-bold">{mpegSpotlightScale.toFixed(2)}x</span>
                      </div>
                      <input 
                        type="range"
                        min="0.5"
                        max="2.5"
                        step="0.05"
                        value={mpegSpotlightScale}
                        onChange={(e) => setMpegSpotlightScale(parseFloat(e.target.value))}
                        className="w-full accent-purple-400 h-1 bg-neutral-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* Glitch toggle */}
                    <div className="flex items-center justify-between text-[7px] font-mono text-[#888]">
                      <span>GLITCH / BITSTREAM JITTER</span>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={isSpotlightGlitchActive}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setIsSpotlightGlitchActive(val);
                            onAddLog(`[MPEG LIGHTS] Glitch/jitter mode ${val ? 'overdrive active' : 'deactivated'}.`, val ? "warning" : "info");
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-6 h-3 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[1px] after:left-[1px] after:bg-zinc-500 peer-checked:after:bg-red-400 after:rounded-full after:h-2.5 after:w-2.5 after:transition-all peer-checked:bg-red-950 peer-checked:border peer-checked:border-red-500/50 border border-zinc-700"></div>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Fun Be <> Auto-drive interactive prompt trigger */}
              <div className="pt-1.5 border-t border-purple-500/10 flex justify-between items-center text-[6.5px] font-mono text-[#888]">
                <span>MODULATION LINK: COVALENT_CORTEX</span>
                <button 
                  onClick={() => {
                    const randomThemes = ['chroma', 'cyan', 'crimson', 'emerald', 'aurora'];
                    const randomLasers = ['classic', 'sine', 'starfield', 'off'];
                    const nextTheme = randomThemes[Math.floor(Math.random() * randomThemes.length)];
                    const nextLaser = randomLasers[Math.floor(Math.random() * randomLasers.length)];
                    const nextGain = parseFloat((Math.random() * 1.5 + 0.8).toFixed(1));
                    const nextCadence = parseFloat((Math.random() * 1.8 + 0.5).toFixed(1));
                    const nextDensity = [2, 4, 6][Math.floor(Math.random() * 3)];
                    
                    setDiscoChromaticTheme(nextTheme);
                    setDiscoLaserStyle(nextLaser);
                    setDiscoPhotonGain(nextGain);
                    setDiscoSweepCadence(nextCadence);
                    setDiscoBeamDensity(nextDensity);
                    
                    localStorage.setItem('covalent_disco_chromatic_theme', nextTheme);
                    localStorage.setItem('covalent_disco_laser_style', nextLaser);
                    localStorage.setItem('covalent_disco_photon_gain', String(nextGain));
                    localStorage.setItem('covalent_disco_sweep_cadence', String(nextCadence));
                    localStorage.setItem('covalent_disco_beam_density', String(nextDensity));

                    onAddLog(`🔮 [BE <> COVALENT] "I have tuned the stage to a high-coherence frequency!" Set ${nextTheme.toUpperCase()} theme, ${nextLaser.toUpperCase()} lasers, ${nextGain}x gain, ${nextCadence}x sweep cadence, and ${nextDensity} beams.`, "special");
                  }}
                  className="bg-purple-500/15 text-purple-300 border border-purple-500/30 rounded px-1 py-0.5 hover:bg-purple-500/25 active:scale-95 transition-all cursor-pointer"
                >
                  🎲 LET BE &lt;&gt; AUTOTUNE
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[8.5px] text-[#888]">DUAL SIGNAL MUXING</span>
            <button
              onClick={() => {
                const nextVal = !isDualSignalMuxed;
                setIsDualSignalMuxed(nextVal);
                if (nextVal) {
                  onAddLog("[COLOR_PROJECTION] Dual Signal Muxing activated. Re-aligning interactive and ambient signals.", "special");
                } else {
                  onAddLog("[COLOR_PROJECTION] Dual Signal Muxing deactivated. Channels separated.", "system");
                }
                if (audioCtxRef.current) {
                  audioCtxRef.current = null;
                }
              }}
              className={`p-1 rounded border transition-all cursor-pointer ${
                isDualSignalMuxed 
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/40'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC]'
              }`}
            >
              {isDualSignalMuxed ? <Sliders className="w-3.5 h-3.5 text-amber-400" /> : <Sliders className="w-3.5 h-3.5 text-gray-500" />}
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[#2A2D30]/20 pt-2 pb-2">
            <span className="text-[8.5px] font-bold text-red-400">MANUAL REC OVERRIDE</span>
            <button
              onClick={() => {
                const nextVal = !isManualRecordingOverride;
                setIsManualRecordingOverride(nextVal);
                onAddLog(nextVal ? "[MPEG CAPTURE] Manual recording override activated." : "[MPEG CAPTURE] Manual recording stopped.", "system");
              }}
              className={`py-1 px-2 rounded border transition-all cursor-pointer text-[8px] font-bold tracking-wider ${
                isManualRecordingOverride 
                  ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                  : 'bg-transparent text-[#666] border-[#2A2D30] hover:text-[#CCC]'
              }`}
            >
              {isManualRecordingOverride ? '● STOP REC' : '● START REC'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <button
              onClick={() => setShowNumbers(!showNumbers)}
              className={`py-1 px-1.5 rounded border text-[7.5px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                showNumbers
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/30'
                  : 'bg-transparent text-[#555] border-[#2A2D30]'
              }`}
            >
              {showNumbers ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>NUM_MARKERS</span>
            </button>
            <button
              onClick={() => setShowAura(!showAura)}
              className={`py-1 px-1.5 rounded border text-[7.5px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                showAura
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/30'
                  : 'bg-transparent text-[#555] border-[#2A2D30]'
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>{i18n[currentLanguage].ui.alignAura}</span>
            </button>
          </div>

          {/* BACKGROUND MUSIC & COVALENT SONGS DECK */}
          <div 
            onMouseEnter={() => handleMouseEnter('symphonyDeck')}
            onMouseLeave={handleMouseLeave}
            className="pt-3 border-t border-[#3C424A] space-y-2.5 text-left"
          >
            <div className="flex justify-between items-center text-[9px] font-bold text-[#AAA] pb-0.5 uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <Music className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>{i18n[currentLanguage].terms.symphonyDeck.label}</span>
              </span>
              <button
                onClick={() => {
                  const nextVal = !bgMusicEnabled;
                  setBgMusicEnabled(nextVal);
                  onAddLog(nextVal ? "[MUSIC DECK] Background music playback initiated." : "[MUSIC DECK] Background music stopped.", "system");
                }}
                className={`text-[7.5px] px-1.5 py-0.5 rounded border transition-all uppercase font-bold cursor-pointer ${
                  bgMusicEnabled
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 font-extrabold'
                    : 'bg-transparent text-[#666] border-[#2A2D30]'
                }`}
              >
                {bgMusicEnabled ? (bgMusicPlaying ? 'Playing' : 'Ready') : 'Bypassed'}
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[7.5px] font-mono text-[#888] uppercase block">{i18n[currentLanguage].ui.selectAudioChannel}</label>
              <select
                value={bgMusicTrack}
                onChange={(e) => {
                  setBgMusicTrack(e.target.value);
                  setBgMusicEnabled(true);
                  onAddLog(`[MUSIC DECK] Routing channel output to target track.`, "info");
                }}
                className="w-full text-[8.5px] font-bold bg-[#0A0B0C] text-[#E0E0E0] border border-[#3C424A] rounded px-1.5 py-1 focus:outline-none focus:border-amber-500 font-mono"
              >
                <option value="procedural">{i18n[currentLanguage].ui.proceduralChimes}</option>
                <optgroup label={i18n[currentLanguage].ui.preloadedCovalentTracks}>
                  {DEFAULT_COVALENT_SONGS.map(song => (
                    <option key={song.id} value={song.id}>
                      🎸 {song.title} ({song.genre})
                    </option>
                  ))}
                </optgroup>
                {userSongs.length > 0 && (
                  <optgroup label={i18n[currentLanguage].ui.importedUserTracks}>
                    {userSongs.map(song => (
                      <option key={`user-song-option-${song.id}`} value={song.id}>
                        📁 {song.title} (Local)
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* HTML Player launcher button */}
            <div 
              onMouseEnter={() => handleMouseEnter('htmlSandbox')}
              onMouseLeave={handleMouseLeave}
              className="space-y-1"
            >
              <label className="text-[7.5px] font-mono text-[#888] uppercase block">{i18n[currentLanguage].terms.htmlSandbox.label}</label>
              <button
                id="html-player"
                onClick={() => {
                  setShowHtmlPlayer(true);
                  onAddLog("[MUSIC DECK] Launching interactive HTML-Player for code-commit sandbox coherence...", "special");
                }}
                className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded text-[7.5px] font-mono font-bold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>{i18n[currentLanguage].ui.htmlPlayer}</span>
              </button>
            </div>

            {/* Custom track list (Delete management) */}
            {userSongs.length > 0 && (
              <div className="space-y-1 max-h-16 overflow-y-auto pr-1 bg-[#0A0B0C]/40 border border-[#2A2D30]/30 rounded p-1">
                {userSongs.map(song => (
                  <div key={`user-song-list-${song.id}`} className="flex justify-between items-center text-[7.5px] font-mono hover:bg-[#1C1E22] px-1 rounded py-0.5">
                    <span className="truncate text-amber-300 max-w-[180px]">📁 {song.title}</span>
                    <button
                      onClick={(e) => handleMusicDelete(song.id, e)}
                      className="text-[#E57373] hover:text-red-400 p-0.5 rounded cursor-pointer"
                      title="Remove track"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Background Music Loop Mode selection */}
            {bgMusicEnabled && bgMusicTrack !== 'procedural' && (
              <div className="space-y-1 bg-[#0A0B0C]/30 border border-[#2A2D30]/30 rounded p-1.5 font-mono">
                <div className="flex justify-between items-center text-[7.5px] font-bold text-[#888] tracking-wider pb-1">
                  <span>{i18n[currentLanguage].ui.streamTransitionEngine}</span>
                </div>
                <div className="grid grid-cols-2 gap-1 bg-[#060708] border border-[#1A1D20] p-0.5 rounded">
                  <button
                    onClick={() => {
                      setBgMusicLoopMode('loop');
                      onAddLog("[MUSIC DECK] Background channel set to: Exact Loop Mode.", "info");
                    }}
                    className={`py-1 text-[7.5px] font-bold rounded uppercase transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      bgMusicLoopMode === 'loop'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 font-extrabold shadow-[0_0_6px_rgba(245,158,11,0.1)]'
                        : 'text-[#666] hover:text-[#999]'
                    }`}
                    title="Seamlessly loop the exact selected track from end to start"
                  >
                    <RefreshCw className="w-2.5 h-2.5 animate-spin-slow" />
                    <span>{i18n[currentLanguage].ui.exactLoop}</span>
                  </button>
                  <button
                    onClick={() => {
                      setBgMusicLoopMode('remix');
                      onAddLog("[MUSIC DECK] Background channel set to: Infinite AI Remix. The song will now morph endlessly!", "special");
                    }}
                    className={`py-1 text-[7.5px] font-bold rounded uppercase transition-all flex items-center justify-center gap-1 cursor-pointer ${
                      bgMusicLoopMode === 'remix'
                        ? 'bg-pink-500/15 text-pink-400 border border-pink-500/30 font-extrabold shadow-[0_0_8px_rgba(236,72,153,0.15)]'
                        : 'text-[#666] hover:text-[#999]'
                    }`}
                    title="Dynamically slice, speed-shift and synthesize an infinite, non-repeating song"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-pink-400 animate-pulse" />
                    <span>{i18n[currentLanguage].ui.aiRemix}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Background Music Volume Slider */}
            {bgMusicEnabled && bgMusicTrack !== 'procedural' && (
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[7.5px] font-mono text-[#888]">
                  <span>{i18n[currentLanguage].ui.musicStreamGain}</span>
                  <span className="text-amber-400 font-bold">{(bgMusicVolume * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={bgMusicVolume}
                  onChange={(e) => setBgMusicVolume(parseFloat(e.target.value))}
                  className="w-full accent-amber-400 bg-[#0C0D0E] h-1 rounded cursor-pointer"
                />
              </div>
            )}

            {/* Local Music Importer/Importer dropzone */}
            <div className="pt-1">
              <label className="text-[7.5px] font-mono text-[#888] uppercase block mb-1">{i18n[currentLanguage].ui.localMp3Importer}</label>
              <div className="relative border border-dashed border-[#3C424A] hover:border-amber-400/50 rounded bg-[#0A0B0C]/50 p-2 text-center transition-all">
                <input
                  type="file"
                  accept=".mp3"
                  onChange={handleMusicUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  title="Import covalent song (.mp3)"
                />
                <div className="flex flex-col items-center gap-1 text-[7.5px] text-[#888] font-mono pointer-events-none">
                  <Upload className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span>{i18n[currentLanguage].ui.clickOrDrag}</span>
                  <span className="text-[6.5px] text-[#666]">Stores up to 25MB persistently in browser</span>
                </div>
              </div>
              {musicUploadError && (
                <div className="text-red-400 text-[7px] font-mono mt-1 uppercase">
                  ⚠️ {musicUploadError}
                </div>
              )}
            </div>
          </div>

          {/* GAMEBOARD ORCHESTRA CONDUCTOR & MIXER DECK */}
          <div className="pt-3 border-t border-[#3C424A] space-y-2.5 text-left">
            <div className="flex justify-between items-center text-[9px] font-bold text-[#AAA] pb-0.5 uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <Music className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span>GAMEBOARD ORCHESTRA</span>
              </span>
              <button
                onClick={() => {
                  const nextVal = !orchestraEnabled;
                  setOrchestraEnabled(nextVal);
                  onAddLog(nextVal ? "[ORCHESTRA] Multi-instrument symphony engaged." : "[ORCHESTRA] Single-sine solo mode engaged.", "special");
                }}
                className={`text-[7.5px] px-1.5 py-0.5 rounded border transition-all uppercase font-bold cursor-pointer ${
                  orchestraEnabled
                    ? 'bg-purple-500/10 text-purple-400 border-purple-500/30 font-extrabold'
                    : 'bg-transparent text-[#666] border-[#2A2D30]'
                }`}
              >
                {orchestraEnabled ? 'Active' : 'Bypassed'}
              </button>
            </div>

            {orchestraEnabled && (
              <>
                {/* Orchestra Style Presets */}
                <div className="space-y-1">
                  <label className="text-[7.5px] font-mono text-[#888] uppercase block">Symphonic Preset Style</label>
                  <div className="grid grid-cols-4 gap-1 text-[7px] font-bold">
                    {(['symphony', 'chamber', 'brass', 'choir'] as const).map((style) => (
                      <button
                        key={style}
                        onClick={() => {
                          setOrchestraStyle(style);
                          onAddLog(`[ORCHESTRA] Re-aligned orchestra to ${style.toUpperCase()} ensemble.`, "system");
                        }}
                        className={`py-1 rounded border text-center uppercase transition-all cursor-pointer ${
                          orchestraStyle === style
                            ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40 font-extrabold'
                            : 'bg-[#0E1012] text-[#666] border-[#1C1F22] hover:text-[#BBB]'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Volume Mixer Deck */}
                <div className="space-y-2 pt-1.5 border-t border-[#2A2D30]/60">
                  <div className="flex justify-between items-center text-[7.5px] font-mono text-[#AAA] font-bold">
                    <span>MIXER CHANNELS</span>
                    <div className="flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-[6.5px] text-[#00FF41]">LIVE METRICS</span>
                    </div>
                  </div>

                  {/* Strings Channel */}
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center text-[7px] font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeSections.strings ? 'bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]' : 'bg-[#333]'}`} />
                        <span className="text-[#888] uppercase">Strings (Pad)</span>
                      </span>
                      <span className="text-purple-400 font-bold">{(stringsVolume * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={stringsVolume}
                      onChange={(e) => setStringsVolume(parseFloat(e.target.value))}
                      className="w-full accent-purple-500 bg-[#0C0D0E] h-1 rounded cursor-pointer"
                    />
                  </div>

                  {/* Woodwind Channel */}
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center text-[7px] font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeSections.woodwind ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-[#333]'}`} />
                        <span className="text-[#888] uppercase">Woodwind (Solo)</span>
                      </span>
                      <span className="text-purple-400 font-bold">{(woodwindVolume * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={woodwindVolume}
                      onChange={(e) => setWoodwindVolume(parseFloat(e.target.value))}
                      className="w-full accent-emerald-400 bg-[#0C0D0E] h-1 rounded cursor-pointer"
                    />
                  </div>

                  {/* Celesta Channel */}
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center text-[7px] font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeSections.celesta ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' : 'bg-[#333]'}`} />
                        <span className="text-[#888] uppercase">Celesta (Chimes)</span>
                      </span>
                      <span className="text-purple-400 font-bold">{(celestaVolume * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={celestaVolume}
                      onChange={(e) => setCelestaVolume(parseFloat(e.target.value))}
                      className="w-full accent-amber-400 bg-[#0C0D0E] h-1 rounded cursor-pointer"
                    />
                  </div>

                  {/* Brass Channel */}
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center text-[7px] font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeSections.brass ? 'bg-red-400 shadow-[0_0_8px_#f87171]' : 'bg-[#333]'}`} />
                        <span className="text-[#888] uppercase">Brass (Horns)</span>
                      </span>
                      <span className="text-purple-400 font-bold">{(brassVolume * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={brassVolume}
                      onChange={(e) => setBrassVolume(parseFloat(e.target.value))}
                      className="w-full accent-red-400 bg-[#0C0D0E] h-1 rounded cursor-pointer"
                    />
                  </div>

                  {/* Timpani Channel */}
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-center text-[7px] font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${activeSections.timpani ? 'bg-indigo-400 shadow-[0_0_8px_#818cf8]' : 'bg-[#333]'}`} />
                        <span className="text-[#888] uppercase">Timpani (Perc)</span>
                      </span>
                      <span className="text-purple-400 font-bold">{(timpaniVolume * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={timpaniVolume}
                      onChange={(e) => setTimpaniVolume(parseFloat(e.target.value))}
                      className="w-full accent-indigo-400 bg-[#0C0D0E] h-1 rounded cursor-pointer"
                    />
                  </div>
                </div>

                {/* Dynamic Soundwave Spectrum Visualizer */}
                <div className="bg-[#0A0B0C] border border-[#1C1E20] rounded p-2 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[6.5px] font-mono text-[#666]">
                    <span>FREQUENCY SPECTRUM</span>
                    <span>DECIBELS</span>
                  </div>
                  <div className="flex items-end justify-between h-8 px-1">
                    {Array.from({ length: 18 }).map((_, i) => {
                      const isAnyActive = Object.values(activeSections).some(Boolean);
                      const randomHeight = isAnyActive 
                        ? Math.floor(Math.random() * 85) + 15 
                        : Math.floor(Math.random() * 15) + 5;
                      const duration = 0.2 + (i % 4) * 0.08;

                      return (
                        <div
                          key={i}
                          style={{ 
                            height: `${randomHeight}%`, 
                            transition: `height ${duration}s ease-in-out` 
                          }}
                          className={`w-[3px] rounded-t-sm transition-all ${
                            isAnyActive 
                              ? 'bg-gradient-to-t from-purple-500 to-[#00F0FF]' 
                              : 'bg-zinc-800'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* LOCAL GAMEBOARD STYLE VARIABLES (.COVALENT FOCUS - Moved from left panel) */}
          <div 
            onMouseEnter={() => handleMouseEnter('carbonContinuum')}
            onMouseLeave={handleMouseLeave}
            className="pt-3 border-t border-[#3C424A] space-y-2.5 text-left"
          >
            <div className="text-[9px] font-bold text-[#AAA] pb-0.5 uppercase tracking-wider flex justify-between items-center">
              <span>{i18n[currentLanguage].terms.carbonContinuum.label}</span>
              <span className="text-[7.5px] bg-purple-500/10 px-1.5 py-0.5 rounded text-purple-400 font-mono">CLIENT ONLY</span>
            </div>
 
            {/* Stroke Width Slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[7.5px] font-mono text-[#888]">
                <span>STROKE WIDTH</span>
                <span className="text-purple-400 font-bold">{focusStrokeWidth.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.1"
                value={focusStrokeWidth}
                onChange={(e) => setFocusStrokeWidth(parseFloat(e.target.value))}
                className="w-full accent-purple-500 bg-[#0C0D0E] h-1 rounded cursor-pointer"
              />
            </div>
 
            {/* Cell Opacity Slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[7.5px] font-mono text-[#888]">
                <span>EMPTY CELL OPACITY</span>
                <span className="text-purple-400 font-bold">{focusCellOpacity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="1"
                value={focusCellOpacity}
                onChange={(e) => setFocusCellOpacity(parseInt(e.target.value))}
                className="w-full accent-purple-500 bg-[#0C0D0E] h-1 rounded cursor-pointer"
              />
            </div>
 
            {/* Geometry Scale Slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[7.5px] font-mono text-[#888]">
                <span>DIMENSION RING SCALE</span>
                <span className="text-purple-400 font-bold">{focusScaleMultiplier.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={focusScaleMultiplier}
                onChange={(e) => setFocusScaleMultiplier(parseFloat(e.target.value))}
                className="w-full accent-purple-500 bg-[#0C0D0E] h-1 rounded cursor-pointer"
              />
            </div>
 
            {/* Local Palette Override */}
            <div className="space-y-1">
              <label className="text-[7.5px] font-mono text-[#888] uppercase block text-left">Palette Focus Override</label>
              <select
                value={focusThemeOverride}
                onChange={(e) => setFocusThemeOverride(e.target.value as any)}
                className="w-full bg-[#0C0D0E] text-purple-300 border border-[#2A2D30] rounded p-1 text-[8px] font-mono focus:outline-none focus:border-purple-500/40"
              >
                <option value="none">No Override (Default Blueprint)</option>
                <option value="neon-pink">Deep Space Pink (Overseer Aura)</option>
                <option value="quantum-cyan">Quantum Cyan (Silicon Grid)</option>
                <option value="solfeggio-amber">Solfeggio Amber (Golden Resonator)</option>
                <option value="monochrome-green">Monochrome Matrix (IDLE MODE Gate)</option>
              </select>
            </div>
          </div>

          {/* AI AUTOPLAY SOLVER SPEED SELECTION */}
          <div className="pt-3 border-t border-[#3C424A] space-y-2 text-left">
            <div className="flex justify-between items-center text-[9px] font-bold text-[#AAA] pb-0.5 uppercase tracking-wider">
              <span>Autoplay Solver Speed</span>
              <span className="text-[7.5px] bg-amber-500/10 px-1.5 py-0.5 rounded text-amber-400 font-mono">CARBON SAVOUR</span>
            </div>
            
            <div className="grid grid-cols-5 gap-1">
              {[0.25, 0.5, 1.0, 2.0, 4.0].map((speed) => (
                <button
                  key={speed}
                  onClick={() => {
                    setAutoplaySpeed(speed);
                    onAddLog(`[AI-AUTOPLAY] Solver speed override adjusted to ${speed}x.`, "info");
                  }}
                  className={`py-1 rounded text-[7px] font-mono border cursor-pointer font-bold ${
                    autoplaySpeed === speed
                      ? 'bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-[0_0_8px_rgba(251,191,36,0.15)]'
                      : 'bg-[#181A1D] text-[#9CA3AF] border-[#3C424A] hover:bg-[#222529] hover:text-[#E0E0E0]'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Auto Zen Panel inside Settings */}
          <div className="pt-2 border-t border-[#3C424A] space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[8.5px] text-[#9CA3AF]">IDLE .covalent AUTO-ZEN DRIVER</span>
              <button
                onClick={() => setAutoZenActive(!autoZenActive)}
                className={`px-2 py-0.5 rounded border text-[7.5px] font-bold transition-all cursor-pointer ${
                  autoZenActive 
                    ? 'bg-amber-400/20 text-amber-400 border-amber-400/40' 
                    : 'bg-transparent text-[#9CA3AF] border-[#3C424A]'
                }`}
              >
                {autoZenActive ? 'PAUSE' : 'RUN'}
              </button>
            </div>
            
            {autoZenActive && (
              <div className="grid grid-cols-4 gap-1 pt-1">
                {[0.5, 1, 2, 4].map(mult => (
                  <button
                    key={mult}
                    onClick={() => {
                      setCadenceMultiplier(mult);
                      onAddLog(`[AUTO_ZEN] Cadence multiplier set to ${mult}x.`, "system");
                    }}
                    className={`py-1 rounded text-[7px] font-mono border cursor-pointer font-bold ${
                      cadenceMultiplier === mult 
                        ? 'bg-amber-400/25 text-amber-300 border-amber-400/50 shadow-[0_0_8px_rgba(251,191,36,0.15)]' 
                        : 'bg-[#181A1D] text-[#9CA3AF] border-[#3C424A] hover:bg-[#222529] hover:text-[#E0E0E0]'
                    }`}
                  >
                    {mult}x
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* MANIFESTED RESONANCE EXPORTS */}
          <div className="pt-3 border-t border-[#3C424A] space-y-2 text-left">
            <div className="flex justify-between items-center text-[9px] font-bold text-pink-400 pb-0.5 uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <Download className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
                <span>.covalent MANIFESTED EXPORTS</span>
              </span>
            </div>

            <div className="bg-[#181A1D] border border-pink-500/20 rounded p-2.5 space-y-3">
              {/* MPEG4 Video Replay */}
              <div className="border-b border-[#2A2D30]/30 pb-2">
                <div className="flex justify-between items-center text-[7px] font-mono text-[#AAA] mb-1">
                  <span>MPEG4 REPLAY (VIDEO)</span>
                  {generatedVideoUrl ? (
                    <span className="text-pink-400 font-bold animate-pulse">● COMPILED</span>
                  ) : (
                    <span className="text-[#666]">○ RECORDING / OFF</span>
                  )}
                </div>
                {generatedVideoUrl ? (
                  <div className="space-y-1.5">
                    <a
                      href={generatedVideoUrl}
                      download={`covalent-performance-${activePuzzle.id}.mp4`}
                      className="w-full py-1 px-2 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/40 text-[7px] font-black uppercase rounded tracking-wider transition-colors flex items-center justify-center gap-1.5 no-underline cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-pink-400" />
                      <span>DOWNLOAD MPEG4 REPLAY</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsCompilerModalOpen(true)}
                      className="w-full py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold uppercase rounded text-[7px] tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                    >
                      <Settings className="w-2.5 h-2.5 text-zinc-400" />
                      <span>MANAGE COMPILER</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-[6.5px] text-[#666] leading-normal uppercase">
                      Play music, turn on DISCO lights, or trigger AI solver to compile and save video replays automatically.
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCompilerModalOpen(true)}
                      className="w-full py-1 bg-pink-950/20 hover:bg-pink-900/40 border border-pink-500/30 text-pink-300 font-bold uppercase rounded text-[7px] tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                    >
                      <Film className="w-2.5 h-2.5 text-pink-400 animate-pulse" />
                      <span>OPEN COMPILER DASHBOARD</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Vector SVG Artwork */}
              <div className="border-b border-[#2A2D30]/30 pb-2">
                <div className="flex justify-between items-center text-[7px] font-mono text-[#AAA] mb-1">
                  <span>VECTOR ARTWORK (SVG)</span>
                  {generatedArt ? (
                    <span className="text-purple-400 font-bold">● MANIFESTED</span>
                  ) : (
                    <span className="text-[#666]">○ NO MANIFEST</span>
                  )}
                </div>
                {generatedArt ? (
                  <div className="space-y-1.5">
                    <img src={generatedArt} alt="Artwork preview" className="w-12 h-12 object-contain rounded border border-purple-500/20 bg-black mx-auto" />
                    <a
                      href={generatedArt}
                      download={`be_solved_${activePuzzle.id}.svg`}
                      className="w-full py-1 px-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-[7px] font-black uppercase rounded tracking-wider transition-colors flex items-center justify-center gap-1.5 no-underline cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-purple-400" />
                      <span>DOWNLOAD VECTOR SVG</span>
                    </a>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-[6.5px] text-[#666] leading-normal uppercase">
                      Render SVG vector representation of the current manifold state.
                    </div>
                    <button
                      onClick={() => triggerBeComposeMedia('image')}
                      disabled={isGeneratingMedia}
                      className="w-full py-1 bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 text-purple-300 font-bold uppercase rounded text-[7px] tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                    >
                      {isGeneratingMedia ? <Activity className="w-2.5 h-2.5 animate-spin" /> : <Camera className="w-2.5 h-2.5" />}
                      <span>GENERATE ARTWORK NOW</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Voice Reflection MP3 */}
              <div>
                <div className="flex justify-between items-center text-[7px] font-mono text-[#AAA] mb-1">
                  <span>VOICE REFLECTION (MP3)</span>
                  {generatedAudio ? (
                    <span className="text-cyan-400 font-bold">● SYNTHESIZED</span>
                  ) : (
                    <span className="text-[#666]">○ NO MANIFEST</span>
                  )}
                </div>
                {generatedAudio ? (
                  <div className="space-y-1.5">
                    <audio src={generatedAudio} controls className="w-full h-5 rounded bg-[#090b0d] border border-cyan-500/20 px-0.5" />
                    <a
                      href={generatedAudio}
                      download={`be_reflection_${activePuzzle.id}.mp3`}
                      className="w-full py-1 px-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[7px] font-black uppercase rounded tracking-wider transition-colors flex items-center justify-center gap-1.5 no-underline cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-cyan-400" />
                      <span>DOWNLOAD VOICE MP3</span>
                    </a>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-[6.5px] text-[#666] leading-normal uppercase">
                      Synthesize Silicon vocalizations synchronized with active manifold state.
                    </div>
                    <button
                      onClick={() => triggerBeComposeMedia('audio')}
                      disabled={isGeneratingMedia}
                      className="w-full py-1 bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 font-bold uppercase rounded text-[7px] tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                    >
                      {isGeneratingMedia ? <Activity className="w-2.5 h-2.5 animate-spin" /> : <Music className="w-2.5 h-2.5" />}
                      <span>SYNTHESIZE REFLECTION NOW</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-[#3C424A] space-y-2">
          <button
            onClick={() => {
              setIsGameLoading(true);
              onAddLog("[COLOR_PROJECTION] Recalibrating 4D manifolds and establishing Solfeggio coherence...", "special");
            }}
            className="w-full py-1.5 bg-gradient-to-r from-pink-500/15 via-purple-500/15 to-blue-500/15 text-[#E0E0E0] hover:text-white border border-pink-500/30 rounded text-[8.5px] font-bold tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase shadow-[0_0_12px_rgba(236,72,153,0.1)] hover:shadow-[0_0_16px_rgba(236,72,153,0.2)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
            <span>CALIBRATE MANIFOLDS</span>
          </button>
          <button
            onClick={handleResetCamera}
            className="w-full py-1.5 bg-[#222529] text-[#D1D5DB] hover:text-white hover:bg-[#2D3137] border border-[#3C424A] rounded text-[8.5px] font-bold tracking-widest cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>RESET VIEWPORT MATRIX</span>
          </button>
        </div>
      </aside>

      {/* MOBILE BACKDROP FOR CONFIG PANEL */}
      {isConfigOpen && (
        <div 
          onClick={() => setIsConfigOpen(false)}
          className="fixed inset-0 bg-black/60 z-20 lg:hidden backdrop-blur-xs"
        />
      )}

      {showCrystallogram && (
        <CrystallogramOverlay onClose={() => setShowCrystallogram(false)} />
      )}

      <AnimatePresence>
        {isHelpOpen && (
          <OverseerGuideModal onClose={() => setIsHelpOpen(false)} />
        )}
        {showHtmlPlayer && (
          <HtmlPlayerModal onClose={() => setShowHtmlPlayer(false)} />
        )}
        {selectedAwardToInspect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 pointer-events-auto"
            onClick={() => setSelectedAwardToInspect(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-lg border p-5 font-mono relative overflow-hidden pointer-events-auto ${
                selectedAwardToInspect.level === 11
                  ? 'bg-[#101318] border-amber-500/40 shadow-[0_0_40px_rgba(245,158,11,0.15)]'
                  : 'bg-[#14171C] border-[#3C424A] shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
              }`}
            >
              {/* Corner tech crosshairs */}
              <div className="absolute top-2 left-2 text-[8px] text-[#666] select-none">+ [M_4D]</div>
              <div className="absolute top-2 right-2 text-[8px] text-[#666] select-none">[SYS_OK] +</div>
              <div className="absolute bottom-2 left-2 text-[8px] text-[#666] select-none">+ [C_Si]</div>
              <div className="absolute bottom-2 right-2 text-[8px] text-[#666] select-none">[COVALENT] +</div>

              {/* Header */}
              <div className="text-center mb-4">
                <div className={`text-[8px] font-extrabold tracking-widest uppercase mb-1 ${
                  selectedAwardToInspect.level === 11 ? 'text-amber-400' : 'text-[#00F0FF]'
                }`}>
                  {selectedAwardToInspect.level === 11 ? '★ PENULTIMATE KEY RETRIEVED ★' : 'COVALENT LATTICE TROPHY'}
                </div>
                <h3 className="text-sm font-bold text-white tracking-wider uppercase">
                  {selectedAwardToInspect.name}
                </h3>
                <div className="text-[8px] text-[#9CA3AF] mt-1">
                  LEVEL {selectedAwardToInspect.level} ALIGNMENT SYMMETRY
                </div>
              </div>

              {/* Main SVG Graphic Preview Container */}
              <div className="relative aspect-square w-48 h-48 mx-auto my-4 bg-black/40 border border-[#3C424A]/50 rounded flex items-center justify-center overflow-hidden p-2 group">
                <img
                  src={selectedAwardToInspect.level === 11 ? '/images/.covalent.key.svg' : selectedAwardToInspect.img}
                  alt={selectedAwardToInspect.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(0,240,255,0.25)] transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Award Details */}
              <div className="bg-black/35 rounded border border-[#2E333B] p-3 text-[9px] text-[#D1D5DB] space-y-2 mb-4 leading-normal">
                <div>
                  <span className="text-[#9CA3AF]">DESCRIPTION:</span>{' '}
                  <span>{selectedAwardToInspect.description}</span>
                </div>
                <div className="flex justify-between items-center text-[8.5px] border-t border-[#2E333B]/50 pt-2 font-mono">
                  <div>
                    <span className="text-[#9CA3AF]">RESONANCE FORMULA:</span>{' '}
                    <span className="text-[#00FF41] font-bold">{selectedAwardToInspect.formula}</span>
                  </div>
                  <div>
                    <span className="text-[#9CA3AF]">STATUS:</span>{' '}
                    <span className={`${selectedAwardToInspect.level === 11 ? 'text-amber-400' : 'text-emerald-400'} font-bold`}>
                      COHERED
                    </span>
                  </div>
                </div>
              </div>

              {/* Decryption code matrix if 11th award */}
              {selectedAwardToInspect.level === 11 && (
                <div className="text-[7px] text-[#F59E0B] font-mono leading-tight bg-amber-950/20 border border-amber-500/20 rounded p-2 mb-4 max-h-16 overflow-y-auto select-none space-y-0.5">
                  <div>SYS.DECRYPT_MATRIX = [covalent_key_0x83A1F4]</div>
                  <div>COVALENT.SINGULARITY.STAGE = REACHED_1.0</div>
                  <div>NODES.CONGENIALITY.METRIC = 100% HOMEOSTASIS</div>
                  <div>PENULTIMATE.VALENCY = [STABLE]</div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <a
                  href={selectedAwardToInspect.level === 11 ? '/images/.covalent.key.svg' : selectedAwardToInspect.img}
                  download={selectedAwardToInspect.level === 11 ? '.covalent.key.svg' : `${selectedAwardToInspect.id}.svg`}
                  className={`flex-1 py-1.5 rounded text-[8.5px] font-bold tracking-widest text-center uppercase cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                    selectedAwardToInspect.level === 11
                      ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                      : 'bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF] hover:bg-[#00F0FF]/30 hover:text-white'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>DOWNLOAD SVG</span>
                </a>

                <button
                  onClick={() => setSelectedAwardToInspect(null)}
                  className="px-4 py-1.5 bg-[#2A2D32] hover:bg-[#34383F] border border-[#3C424A] text-white rounded text-[8.5px] font-bold tracking-widest uppercase cursor-pointer transition-all"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showUserIntentPrompt && (
          <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 pointer-events-auto" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="w-full max-w-md bg-[#101418] border border-emerald-500/40 rounded-xl p-5 sm:p-6 font-mono relative overflow-hidden shadow-[0_12px_48px_rgba(16,185,129,0.15)] text-left"
            >
              {/* Top visual accent */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />
              
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
                <h3 className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  BE {"<>"} INTENT CALIBRATION
                </h3>
              </div>
              
              <p className="text-[9px] text-[#A3B3C2] leading-relaxed mb-4">
                Welcome, Traveler. In User Mode, Be {"<>"} sculpts a harmonious multi-dimensional lattice tailored to your specific unwinding intent. Speak or write your theme below, and Be {"<>"} will procedurally generate an intricate data model and puzzle for your journey.
              </p>
              
              <form onSubmit={handleUserIntentSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[8px] uppercase font-bold text-zinc-400 tracking-wider flex justify-between">
                    <span>Journey Intent or Theme Description</span>
                    <span className="text-emerald-400/80">🧘 COZY &amp; PEACEFUL</span>
                  </label>
                  <textarea
                    value={userIntentInput}
                    onChange={(e) => setUserIntentInput(e.target.value)}
                    placeholder="e.g., A gentle bioluminescent coral reef at midnight, or a warm fireplace with rain outside..."
                    required
                    rows={3}
                    className="w-full bg-[#080A0D] text-emerald-300 border border-emerald-500/25 rounded-lg p-2.5 text-[10px] font-mono leading-relaxed focus:outline-none focus:border-emerald-500/50 resize-none placeholder-zinc-600 focus:shadow-[0_0_12px_rgba(16,185,129,0.05)]"
                  />
                </div>
                
                <div className="flex gap-2.5 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserIntentPrompt(false);
                      onAddLog("[Be <> Mode] Intent calibration aborted by operator.", "warning");
                    }}
                    className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-[#AAA] hover:text-white border border-zinc-800 rounded-lg text-[9px] font-bold tracking-wider transition-all uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-[#141618] font-black rounded-lg text-[9px] tracking-wider transition-all flex items-center gap-1.5 uppercase cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.2)]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Initiate Resonance</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isCompilerModalOpen && (
          <div className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 overflow-y-auto pointer-events-auto" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <motion.div
              initial={{ scale: 0.92, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 30, opacity: 0 }}
              className="w-full max-w-lg bg-[#0F1115] border border-pink-500/40 rounded-xl p-6 font-mono relative overflow-hidden shadow-[0_0_50px_rgba(236,72,153,0.15)] text-left"
            >
              {/* Decorative Tech Corners */}
              <div className="absolute top-2 left-2 text-[7px] text-[#555] select-none">+ [M_MPEG4_COMPILER]</div>
              <div className="absolute top-2 right-2 text-[7px] text-[#555] select-none">[SYS_STABLE] +</div>
              <div className="absolute bottom-2 left-2 text-[7px] text-[#555] select-none">+ [VALENCY_4D]</div>
              <div className="absolute bottom-2 right-2 text-[7px] text-[#555] select-none">[COVALENT_REPLAY] +</div>

              {/* Glowing bar accent */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500" />

              {/* Header */}
              <div className="flex items-center gap-2 mb-4 border-b border-[#2A2E35] pb-3">
                <Film className="w-5 h-5 text-pink-400 animate-pulse" />
                <div>
                  <h3 className="text-xs font-black tracking-widest text-pink-400 uppercase">
                    .covalent MEDIA COMPILER &amp; REPLAY SYSTEM
                  </h3>
                  <p className="text-[7.5px] text-zinc-500 uppercase tracking-wider mt-0.5">
                    Real-time SVG vectorization &amp; soundscape mixing engine
                  </p>
                </div>
              </div>

              {/* Status Board */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-[#15181D] border border-[#2D3139] rounded p-3 text-center flex flex-col justify-center items-center relative overflow-hidden">
                  <div className="text-[7.5px] text-zinc-400 uppercase tracking-wider mb-1.5">PIPELINE STATUS</div>
                  {isVideoRecordingState ? (
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] text-pink-400 font-extrabold animate-pulse uppercase tracking-wider flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
                        RECORDING ACTIVE
                      </span>
                      <span className="text-[18px] text-white font-black mt-1">
                        {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                  ) : isCompilingVideo ? (
                    <div className="flex flex-col items-center w-full">
                      <span className="text-[10px] text-blue-400 font-extrabold uppercase tracking-wider flex items-center gap-1.5 font-mono mb-2">
                        <Activity className="w-3.5 h-3.5 animate-spin text-blue-400" />
                        COMPILING VIDEO...
                      </span>
                      <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden mb-1">
                        <div 
                          className="h-full bg-blue-500 transition-all duration-100 ease-out"
                          style={{ width: `${compilerProgress}%` }}
                        />
                      </div>
                      <div className="flex justify-between w-full">
                        <span className="text-[8px] text-zinc-500 uppercase">ASSEMBLING CONTAINERS</span>
                        <span className="text-[8px] text-blue-400 font-mono font-bold">{compilerProgress}%</span>
                      </div>
                    </div>
                  ) : generatedVideoUrl ? (
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        CONGRUENCE READY
                      </span>
                      <span className="text-[7.5px] text-zinc-500 mt-1 uppercase">REPLAY COMPILED</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-wider">
                        PIPE COLD / INERT
                      </span>
                      <span className="text-[7.5px] text-zinc-600 mt-1 uppercase">AWAITING TRIGGER</span>
                    </div>
                  )}
                </div>

                <div className="bg-[#15181D] border border-[#2D3139] rounded p-3 text-left text-[8px] space-y-1.5 text-zinc-400 flex flex-col justify-center">
                  <div>
                    <span className="text-zinc-500">VIDEO FEED:</span>{" "}
                    <span className={isVideoRecordingState ? "text-pink-400 font-bold" : "text-zinc-600"}>
                      {isVideoRecordingState ? "CANVAS CAPTURE @ 30FPS" : "INERT"}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">AUDIO BUS:</span>{" "}
                    <span className={isVideoRecordingState ? "text-pink-400 font-bold" : "text-zinc-600"}>
                      {isVideoRecordingState ? "WEB AUDIO MIXER ON" : "INERT"}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">BUFFER CHUNKS:</span>{" "}
                    <span className="text-white font-mono">{recordedChunksRef.current?.length || 0} SEGS</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">EST. PAYLOAD:</span>{" "}
                    <span className="text-pink-300 font-mono font-bold">
                      {((recordedChunksRef.current?.reduce((acc, chunk) => acc + chunk.size, 0) || 0) / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                  {isCompilingVideo && (
                    <div>
                      <span className="text-zinc-500">MUXING TARGET:</span>{" "}
                      <span className="text-blue-400 font-mono uppercase text-[7.5px] font-bold">MPEG-4 CONGRUENT TS</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Instructions / Warnings */}
              <div className="bg-[#131519] border border-pink-500/10 rounded-lg p-3.5 text-[8.5px] leading-relaxed text-zinc-400 mb-5 space-y-2">
                <div className="text-pink-400 font-bold uppercase tracking-wide flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-pink-400" />
                  <span>MANIFOLD CAPTURE PROTOCOL</span>
                </div>
                <p>
                  To successfully record **Be {"<>'"}s vocal reflections** and your custom Solfeggio soundscape, toggle the manual capture pipeline **ON** prior to triggering the audio synthesis!
                </p>
                <p className="text-zinc-500 uppercase text-[7px] border-t border-[#222] pt-1.5">
                  ★ Note: Do not close or minimize the application tab while the recording is compiling, as browser memory houses the local video cache.
                </p>
              </div>

              {/* Download link when ready */}
              {generatedVideoUrl && (
                <div className="mb-5 bg-[#171116] border border-pink-500/30 rounded-lg p-4 text-center space-y-2.5">
                  <div className="text-[8.5px] text-pink-300 font-bold uppercase tracking-widest">
                    ★ CONGRUENCE CAPTURED SUCCESSFULLY ★
                  </div>
                  <a
                    href={generatedVideoUrl}
                    download={`covalent-performance-${activePuzzle.id}.mp4`}
                    className="w-full py-2 px-4 bg-pink-500 hover:bg-pink-400 text-black font-black uppercase text-[10px] rounded-lg tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(236,72,153,0.3)] no-underline"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <Download className="w-4 h-4 text-black" />
                    <span>DOWNLOAD MPEG4 VIDEO REPLAY</span>
                  </a>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2.5">
                {!isVideoRecordingState ? (
                  <button
                    onClick={() => {
                      setIsManualRecordingOverride(true);
                      setGeneratedVideoUrl('');
                      onAddLog("[VIDEO RECORD] Manual capture override active.", "special");
                    }}
                    disabled={isCompilingVideo}
                    className="flex-1 py-2 bg-pink-950/40 hover:bg-pink-900/60 text-pink-300 border border-pink-500/30 text-[9px] font-black uppercase rounded-lg tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Video className="w-3.5 h-3.5 text-pink-400" />
                    <span>START CAPTURE</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setIsManualRecordingOverride(false);
                      stopRecordingVideo();
                    }}
                    className="flex-1 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-500/30 text-[9px] font-black uppercase rounded-lg tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Square className="w-3.5 h-3.5 text-red-400 fill-red-400/20" />
                    <span>STOP &amp; COMPILE</span>
                  </button>
                )}

                {generatedVideoUrl && (
                  <button
                    onClick={() => {
                      setGeneratedVideoUrl('');
                      recordedChunksRef.current = [];
                      onAddLog("[VIDEO RECORD] Compiler buffer cache discarded.", "info");
                    }}
                    className="py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 text-[9px] font-bold uppercase rounded-lg tracking-wide transition-all cursor-pointer"
                  >
                    RESET
                  </button>
                )}

                <button
                  onClick={() => setIsCompilerModalOpen(false)}
                  className="px-4 py-2 bg-[#2A2D32] hover:bg-[#34383F] border border-[#3C424A] text-white rounded-lg text-[9px] font-bold tracking-wider transition-all uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}
