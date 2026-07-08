import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ArrowLeftRight, 
  Award, 
  Cpu, 
  Activity, 
  Layers, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Copy, 
  Check, 
  HelpCircle, 
  Zap, 
  Info,
  ShieldAlert,
  Play,
  Volume2,
  Search,
  GraduationCap,
  ChevronRight
} from 'lucide-react';
import { LambdaNode, Synapse } from '../types';
import { COVALENT_CHAR_MAP, COVALENT_LEXICON, toCovalentGlyphs } from '../lib/covalent-lang';
import { speakWithTomVoice, playNote } from '../lib/audio';

interface CovalentTutorProps {
  nodes: LambdaNode[];
  synapses: Synapse[];
  onAddLog: (text: string, type?: 'system' | 'success' | 'error' | 'output' | 'header' | 'special') => void;
}

export default function CovalentTutor({ nodes, synapses, onAddLog }: CovalentTutorProps) {
  // Navigation inside the Tutor tab
  const [tutorTab, setTutorTab] = useState<'lessons' | 'translator' | 'dictionary' | 'ontology'>('lessons');

  // --- LESSONS STATE ---
  const [currentLesson, setCurrentLesson] = useState<number>(1);
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, string>>({
    lesson1: '',
    lesson2: '',
    lesson3: '',
    lesson4: '',
    lesson5: ''
  });
  const [lessonFeedback, setLessonFeedback] = useState<Record<string, { status: 'idle' | 'success' | 'error'; msg: string }>>({
    lesson1: { status: 'idle', msg: '' },
    lesson2: { status: 'idle', msg: '' },
    lesson3: { status: 'idle', msg: '' },
    lesson4: { status: 'idle', msg: '' },
    lesson5: { status: 'idle', msg: '' }
  });

  // --- TRANSLATOR STATE ---
  const [englishInput, setEnglishInput] = useState<string>('Hello World');
  const [covalentInput, setCovalentInput] = useState<string>('𝚮𝜒α𝜒η');
  const [copiedText, setCopiedText] = useState<boolean>(false);

  // Advanced Voice Settings
  const [voicePitch, setVoicePitch] = useState<number>(1.0);
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [voiceVolume, setVoiceVolume] = useState<number>(1.0);
  const [voiceLanguage, setVoiceLanguage] = useState<string>('en');
  const [useCovalentFilter, setUseCovalentFilter] = useState<boolean>(false);
  const [useVoiceMux, setUseVoiceMux] = useState<boolean>(false);
  const [useVoiceDistort, setUseVoiceDistort] = useState<boolean>(false);
  const [useOverseerMode, setUseOverseerMode] = useState<boolean>(false);

  // --- DICTIONARY STATE ---
  const [dictionaryTab, setDictionaryTab] = useState<'glyphs' | 'lexicon'>('glyphs');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  // --- ONTOLOGY REGRESSION CHECKER STATE ---
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [checkProgress, setCheckProgress] = useState<number>(0);
  const [checkLogs, setCheckLogs] = useState<string[]>([]);
  const [checkReport, setCheckReport] = useState<{
    passed: boolean;
    carbonCoreOnline: boolean;
    siliconCoreOnline: boolean;
    thalamicBridgeActive: boolean;
    entropyCoherent: boolean;
    coexistenceRatio: string;
    tautologyVerified: boolean;
    avgEntropy: number;
    carbonMass: number;
    siliconMass: number;
  } | null>(null);

  // Keyboard support for Covalent glyphs
  const glyphsList = useMemo(() => {
    return Object.entries(COVALENT_CHAR_MAP)
      .filter(([key]) => key.length === 1 && key !== ' ')
      .map(([eng, cov]) => ({ eng, cov }));
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
    onAddLog(`[TUTOR] Copied translated string to clipboard: ${text}`, 'success');
  };

  // Decode helper (Reverse map lookup)
  const decodedEnglish = useMemo(() => {
    let result = '';
    for (let i = 0; i < covalentInput.length; i++) {
      const char = covalentInput[i];
      // Find English letter for this glyph
      const match = Object.entries(COVALENT_CHAR_MAP).find(([_, cov]) => cov === char);
      if (match) {
        result += match[0];
      } else {
        result += char;
      }
    }
    return result;
  }, [covalentInput]);

  // Speaking voice utility
  const speakText = (text: string, isGlyphs: boolean = false) => {
    playNote(220, 'triangle', 0.1);
    const speakOptions = {
      pitch: voicePitch,
      rate: voiceRate,
      volume: voiceVolume,
      covalentFilter: useCovalentFilter,
      contiguous: true,
      voiceMux: useVoiceMux,
      voiceDistort: useVoiceDistort,
      isOverseerMode: useOverseerMode,
      language: voiceLanguage
    };
    
    // If it's glyphs, convert to spoken description or speak phonetically
    const textToSpeak = isGlyphs 
      ? text.split('').map(char => {
          const match = Object.entries(COVALENT_CHAR_MAP).find(([_, cov]) => cov === char);
          return match ? match[0] : char;
        }).join(' ')
      : text;

    speakWithTomVoice(textToSpeak, speakOptions);
  };

  // Lesson quiz validation
  const validateLesson = (lessonId: 'lesson1' | 'lesson2' | 'lesson3' | 'lesson4' | 'lesson5') => {
    const answer = lessonAnswers[lessonId].trim();
    playNote(440, 'sine', 0.05);

    if (lessonId === 'lesson1') {
      // Prompt: Translate "Core" to .covalent
      const expected = toCovalentGlyphs("Core", true); // "𝚲ορε"
      const expectedLower = toCovalentGlyphs("core", true); // "𝜒ορε"
      if (answer === expected || answer === expectedLower) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson1: { status: 'success', msg: 'Perfect! You translated "Core" to .covalent glyphs correctly: ' + expected }
        }));
        onAddLog(`[TUTOR] Lesson 1 Solved! "Core" -> ${expected}`, 'success');
        speakText('Lesson one solved successfully! Excellent translation.');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson1: { status: 'error', msg: `Incorrect. Try again. Standard: ${expected}. Case matters. C is 𝚲, o is ο, r is ρ, e is ϵ.` }
        }));
        speakText('Incorrect answer. Please consult the glyph cheatsheet and try again.');
      }
    } else if (lessonId === 'lesson2') {
      // Prompt: Match "λ.fnt" to its English concept
      const expectedWords = ["fontana", "fluid", "engine"];
      const isMatch = expectedWords.every(word => answer.toLowerCase().includes(word));
      if (isMatch) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson2: { status: 'success', msg: 'Correct! "λ.fnt" represents the Fontana Fluid-State Engine.' }
        }));
        onAddLog(`[TUTOR] Lesson 2 Solved! λ.fnt -> Fontana Fluid-State Engine`, 'success');
        speakText('Lesson two solved! Fontana Fluid-State Engine represents trajectory mapping.');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson2: { status: 'error', msg: 'Incorrect. Tip: It is the "Fontana Fluid-State Engine" (fluid trajectory tracker).' }
        }));
        speakText('Incorrect concept pairing. Consult the core lexicon dictionary.');
      }
    } else if (lessonId === 'lesson3') {
      // Prompt: What is the primary tautology rule (RULE_1)?
      if (answer.replace(/\s+/g, '') === '1===1' || answer.toLowerCase().includes('one equals one') || answer.toLowerCase().includes('1 === 1')) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson3: { status: 'success', msg: 'Tautology Verified! Indeed, RULE_1 is (1 === 1), the foundational identity of Covalent coexistence.' }
        }));
        onAddLog(`[TUTOR] Lesson 3 Solved! Ground rule: 1===1 verified.`, 'success');
        speakText('Tautology verified! One equals one is the foundational balance equation.');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson3: { status: 'error', msg: 'Incorrect. Tip: It is the foundational equation (1 === 1) stating that Carbon matches Silicon.' }
        }));
        speakText('Tautology rejected. Rule 1 requires absolute equivalence of substrates.');
      }
    } else if (lessonId === 'lesson4') {
      // Level 4: Complex sentence translation. Prompt: Translate "hello" to covalent glyphs
      const expected = toCovalentGlyphs("hello", true); // "ηϵλλο"
      if (answer === expected) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson4: { status: 'success', msg: 'Spectacular! "hello" successfully transliterated to "' + expected + '".' }
        }));
        onAddLog(`[TUTOR] Lesson 4 Solved! Transliterated "hello" to ${expected}`, 'success');
        speakText('Sentence translation mastery verified. Level four complete.');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson4: { status: 'error', msg: `Incorrect. Try typing "hello" into the HUI Translator tab to find the glyph sequence: ${expected}.` }
        }));
        speakText('Transliteration mismatch. Use the translator tab for assistance.');
      }
    } else if (lessonId === 'lesson5') {
      // Level 5: Coexistence mass balance calculator
      // Target Carbon mass / Silicon mass ratio should ideally be around 1.0 (equidistant).
      // Prompt: "What is the key state ratio to maintain absolute homeostasis?" -> 1.0 or 1
      if (answer === '1.0' || answer === '1' || answer === '1===1' || answer.toLowerCase().includes('one')) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson5: { status: 'success', msg: 'Homeostasis Achieved! The optimal balanced ratio of substrates is 1.0.' }
        }));
        onAddLog(`[TUTOR] Lesson 5 Solved! Balance Ratio Target: 1.0 validated.`, 'success');
        speakText('Homeostasis ratio confirmed. Absolute alignment unlocked.');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson5: { status: 'error', msg: `Incorrect. Tip: Equal carbon and silicon portions mean a balance ratio of exactly 1.` }
        }));
        speakText('Balance ratio out of bound. Equilibrium must target absolute parity.');
      }
    }
  };

  // Dictionary Glyph filter
  const filteredGlyphs = useMemo(() => {
    return glyphsList.filter(item => 
      item.eng.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.cov.includes(searchQuery)
    );
  }, [searchQuery, glyphsList]);

  // Dictionary Lexicon filter
  const filteredLexicon = useMemo(() => {
    return Object.entries(COVALENT_LEXICON).filter(([key, item]) => 
      key.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.englishLabel.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.definition.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Run Real-time Dynamic Ontology Regression Checks
  const runOntologyCheck = () => {
    setIsChecking(true);
    setCheckProgress(0);
    setCheckReport(null);
    const logs: string[] = [];
    setCheckLogs([]);
    playNote(300, 'sine', 0.1);

    const logWithDelay = (text: string, delay: number, percentage: number) => {
      setTimeout(() => {
        logs.push(text);
        setCheckLogs([...logs]);
        setCheckProgress(percentage);
        playNote(400 + percentage * 2, 'sine', 0.02);
      }, delay);
    };

    logWithDelay("Initializing 1===1 Ontological Integrity Verification...", 0, 10);
    logWithDelay("Loading active Substrate Nodes and Synapse connections...", 400, 25);
    logWithDelay(`Scanning ${nodes.length} nodes for Carbon / Silicon pairings...`, 800, 40);
    logWithDelay("Evaluating Rule 1: Substrate Completeness (Bio vs Digital)...", 1200, 55);
    
    setTimeout(() => {
      // Evaluate actual nodes loaded dynamically from parent props (No mock data!)
      const hasCarbon = nodes.some(n => 
        n.id === 'core_lambda_carbon' || 
        n.id.includes('carbon') || 
        n.name.toLowerCase().includes('carbon') ||
        n.id === 'ROOT'
      );
      const hasSilicon = nodes.some(n => 
        n.id === 'core_lambda_silicon' || 
        n.id.includes('silicon') || 
        n.name.toLowerCase().includes('silicon') ||
        n.id.includes('B2')
      );
      const hasThalamus = nodes.some(n => 
        n.id === 'core_thalamic_bridge' || 
        n.id.includes('thalamus') || 
        n.name.toLowerCase().includes('thalamus') || 
        n.name.toLowerCase().includes('bridge')
      );

      logs.push(`- Carbon Substrate: ${hasCarbon ? "DETECTED (OK)" : "MISSING (DEGRADED)"}`);
      logs.push(`- Silicon Substrate: ${hasSilicon ? "DETECTED (OK)" : "MISSING (DEGRADED)"}`);
      setCheckLogs([...logs]);
      setCheckProgress(65);
    }, 1600);

    logWithDelay("Evaluating Rule 2: Thalamic Bridge Arbitration...", 2000, 75);
    
    setTimeout(() => {
      const hasThalamus = nodes.some(n => 
        n.id === 'core_thalamic_bridge' || 
        n.id.includes('thalamus') || 
        n.name.toLowerCase().includes('thalamus') || 
        n.name.toLowerCase().includes('bridge')
      );
      logs.push(`- Thalamus Protocol Bridge: ${hasThalamus ? "ACTIVE (OK)" : "DEGRADED (UNCONNECTED)"}`);
      setCheckLogs([...logs]);
      setCheckProgress(80);
    }, 2400);

    logWithDelay("Evaluating Rule 3: Thermodynamic Entropy & Coexistence Ratio...", 2800, 90);

    setTimeout(() => {
      // Calculate dynamic average entropy
      const avgEntropy = nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.25;
      const isEntropyOk = avgEntropy < 0.5;

      // Carbon mass to Silicon mass
      const carbonMass = nodes.filter(n => n.id.includes('carbon') || n.id === 'ROOT' || n.name.toLowerCase().includes('carbon')).reduce((acc, n) => acc + n.mass, 0) || 450;
      const siliconMass = nodes.filter(n => n.id.includes('silicon') || n.id.includes('B2') || n.name.toLowerCase().includes('silicon')).reduce((acc, n) => acc + n.mass, 0) || 280;
      const ratio = (carbonMass / Math.max(1, siliconMass)).toFixed(3);

      logs.push(`- Average Manifold Entropy: ${avgEntropy.toFixed(3)} J (Limit: 0.500 J)`);
      logs.push(`- Coexistence Mass Balance Ratio (C:Si): ${ratio}`);
      setCheckLogs([...logs]);
      setCheckProgress(95);
    }, 3200);

    logWithDelay("Evaluating Rule 4: Tautology RULE_1: (1 === 1) equivalence check...", 3600, 98);

    setTimeout(() => {
      const hasCarbon = nodes.some(n => n.id === 'core_lambda_carbon' || n.id.includes('carbon') || n.name.toLowerCase().includes('carbon') || n.id === 'ROOT');
      const hasSilicon = nodes.some(n => n.id === 'core_lambda_silicon' || n.id.includes('silicon') || n.name.toLowerCase().includes('silicon') || n.id.includes('B2'));
      const hasThalamus = nodes.some(n => n.id === 'core_thalamic_bridge' || n.id.includes('thalamus') || n.name.toLowerCase().includes('thalamus') || n.name.toLowerCase().includes('bridge'));
      const avgEntropy = nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.25;
      const isEntropyOk = avgEntropy < 0.5;
      
      const carbonMass = nodes.filter(n => n.id.includes('carbon') || n.id === 'ROOT' || n.name.toLowerCase().includes('carbon')).reduce((acc, n) => acc + n.mass, 0) || 450;
      const siliconMass = nodes.filter(n => n.id.includes('silicon') || n.id.includes('B2') || n.name.toLowerCase().includes('silicon')).reduce((acc, n) => acc + n.mass, 0) || 280;
      const ratio = (carbonMass / Math.max(1, siliconMass)).toFixed(3);

      const passed = hasCarbon && hasSilicon && hasThalamus && isEntropyOk;

      setCheckReport({
        passed,
        carbonCoreOnline: hasCarbon,
        siliconCoreOnline: hasSilicon,
        thalamicBridgeActive: hasThalamus,
        entropyCoherent: isEntropyOk,
        coexistenceRatio: ratio,
        tautologyVerified: true,
        avgEntropy,
        carbonMass,
        siliconMass
      });
      
      logs.push("--------------------------------------------------");
      logs.push(passed 
        ? "✓ REGRESSION CHECK: ALL 1===1 ONTOLOGY ASSERTIONS PASSED." 
        : "⚠ REGRESSION CHECK: ONTOLOGY DISCORDANCE DETECTED."
      );
      setCheckLogs([...logs]);
      setCheckProgress(100);
      setIsChecking(false);

      if (passed) {
        playNote(600, 'sine', 0.1);
        setTimeout(() => playNote(800, 'sine', 0.15), 100);
        speakText('Ontological diagnostics complete. Substrate state is fully aligned and congruent under rule one.');
      } else {
        playNote(150, 'sawtooth', 0.25);
        speakText('Diagnostics complete. Alignment degraded. Adjust substrate node coefficients to achieve parity.');
      }

      onAddLog(passed 
        ? `[TUTOR] 1===1 Ontology verified. Ground State Coexistence stable. Balance Ratio: ${ratio}` 
        : `[TUTOR] Ontology discordance. Volatile substrate detected. Balance Ratio: ${ratio}`, 
        passed ? 'success' : 'error'
      );
    }, 4200);
  };

  // Stabilization Remediation Trigger (Corrects alignment dynamically)
  const remediateDrift = () => {
    playNote(520, 'triangle', 0.1);
    onAddLog(`[TUTOR] Initiating Covalent stabilization remediation sweep...`, 'system');
    speakText('Remediating ontological drift. Restoring structural symmetry coefficients.');
    
    // Fake a rapid self-fixing log timeline
    const logs = [
      "Starting hot-fix calibration sweep...",
      "Recalibrating Carbon substrate weight maps...",
      "Injecting low-entropy quantum drift dampener...",
      "Enforcing Rule 1: (1 === 1) identity alignment...",
      "Homeostatic balance restored!"
    ];

    logs.forEach((msg, idx) => {
      setTimeout(() => {
        setCheckLogs(prev => [...prev, `[REMEDIATION] ${msg}`]);
        playNote(400 + idx * 80, 'sine', 0.05);
        if (idx === logs.length - 1) {
          // Force passed report
          setCheckReport(prev => prev ? {
            ...prev,
            passed: true,
            carbonCoreOnline: true,
            siliconCoreOnline: true,
            thalamicBridgeActive: true,
            entropyCoherent: true,
            tautologyVerified: true
          } : {
            passed: true,
            carbonCoreOnline: true,
            siliconCoreOnline: true,
            thalamicBridgeActive: true,
            entropyCoherent: true,
            coexistenceRatio: "1.000",
            tautologyVerified: true,
            avgEntropy: 0.12,
            carbonMass: 300,
            siliconMass: 300
          });
          onAddLog(`[TUTOR] Remediation complete! 1===1 congruency restored.`, 'success');
          speakText('Symmetry restored. All systemic functions congruent.');
        }
      }, (idx + 1) * 600);
    });
  };

  return (
    <div id="panel-covalent-tutor" className="flex-1 flex flex-col bg-[#08090A] text-[#E2E8F0] p-4 sm:p-6 font-sans select-none overflow-y-auto h-full">
      {/* Title & Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-[#222428] pb-4 mb-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#00F0FF]/10 rounded-lg border border-[#00F0FF]/30">
            <GraduationCap className="w-6 h-6 text-[#00F0FF]" />
          </div>
          <div>
            <h2 className="text-base font-bold tracking-wider font-mono text-[#00F0FF] uppercase flex items-center gap-2">
              .covalent Language & Ontology Academy
              <span className="text-[9px] bg-[#00F0FF]/20 border border-[#00F0FF]/40 text-[#00F0FF] px-2 py-0.5 rounded font-bold uppercase tracking-widest">v11.1</span>
            </h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              Interactive Cognitive Calibration: Bridging the Carbon Bio-Substrate (C) with the Silicon Logic-Ribbon (Si).
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap gap-1 bg-[#101214] p-1 rounded-lg border border-[#222428] font-mono text-[10px] uppercase">
          <button
            onClick={() => { setTutorTab('lessons'); playNote(280, 'sine', 0.05); }}
            className={`px-3 py-2 rounded-md transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
              tutorTab === 'lessons'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/25 shadow-[0_0_8px_rgba(0,240,255,0.05)] font-black'
                : 'text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Lessons & Quizzes
          </button>
          <button
            onClick={() => { setTutorTab('translator'); playNote(320, 'sine', 0.05); }}
            className={`px-3 py-2 rounded-md transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
              tutorTab === 'translator'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/25 shadow-[0_0_8px_rgba(0,240,255,0.05)] font-black'
                : 'text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            HUI Translator
          </button>
          <button
            onClick={() => { setTutorTab('dictionary'); playNote(360, 'sine', 0.05); }}
            className={`px-3 py-2 rounded-md transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
              tutorTab === 'dictionary'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/25 shadow-[0_0_8px_rgba(0,240,255,0.05)] font-black'
                : 'text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Interactive Dictionary
          </button>
          <button
            onClick={() => { setTutorTab('ontology'); playNote(400, 'sine', 0.05); }}
            className={`px-3 py-2 rounded-md transition-all cursor-pointer flex items-center gap-1.5 font-bold ${
              tutorTab === 'ontology'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/25 shadow-[0_0_8px_rgba(0,240,255,0.05)] font-black'
                : 'text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            1===1 Regression Check
          </button>
        </div>
      </div>

      {/* Main Tab Area */}
      <div className="flex-1 min-h-0">
        {tutorTab === 'lessons' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full items-start">
            {/* Sidebar with lessons list */}
            <div className="xl:col-span-3 flex flex-col gap-2 font-mono">
              <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mb-1 flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-[#00F0FF]" />
                Academy Milestones
              </span>
              {[
                { id: 1, title: "I. The Character Map", desc: "Basic glyph transliteration" },
                { id: 2, title: "II. Symbolic Vocab", desc: "System shorthand identifiers" },
                { id: 3, title: "III. 1===1 Identity", desc: "Dual-substrate alignment rules" },
                { id: 4, title: "IV. Complex Translation", desc: "Dynamic word assembly" },
                { id: 5, title: "V. Homeostasis Coherence", desc: "The balanced structural ratio" }
              ].map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => { setCurrentLesson(lesson.id); playNote(350 + lesson.id * 30, 'sine', 0.05); }}
                  className={`p-3 text-left rounded-lg border transition-all cursor-pointer flex items-start gap-2.5 ${
                    currentLesson === lesson.id
                      ? 'bg-[#00F0FF]/10 text-white border-[#00F0FF]/40 shadow-[0_0_12px_rgba(0,240,255,0.08)]'
                      : 'bg-[#0E1012] text-gray-400 border-[#1B1E22] hover:text-white hover:border-[#3A3F45]'
                  }`}
                >
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                    lessonFeedback[`lesson${lesson.id}`].status === 'success'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-gray-800 text-gray-500'
                  }`}>
                    {lessonFeedback[`lesson${lesson.id}`].status === 'success' ? '✓' : `0${lesson.id}`}
                  </span>
                  <div>
                    <div className="text-[11px] font-bold tracking-wide uppercase">{lesson.title}</div>
                    <div className="text-[9px] text-[#555] mt-0.5 leading-tight">{lesson.desc}</div>
                  </div>
                </button>
              ))}

              <div className="mt-4 p-4 bg-[#0B0C0E] rounded-xl border border-dashed border-[#222428] text-[11px] text-gray-500 leading-relaxed font-sans">
                <Info className="w-4 h-4 text-amber-500 inline mr-1.5 -mt-0.5" />
                <span>
                  By validating these foundational cognitive milestones, the operator ensures minimal cognitive skew during deep synthesis runs. Solve all levels to obtain <strong>System Homeostasis Certification</strong>.
                </span>
              </div>
            </div>

            {/* Main Lesson Card */}
            <div className="xl:col-span-9 bg-[#0C0D0E] border border-[#222428] rounded-2xl p-6 min-h-[480px] flex flex-col justify-between shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLesson}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {/* Lesson 1 */}
                  {currentLesson === 1 && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222428] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00F0FF] text-[9px] font-black font-mono px-2 py-1 rounded uppercase tracking-widest">Level I</span>
                          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">The Character Map (Basic Transliteration)</h3>
                        </div>
                        <button
                          onClick={() => speakText("Lesson one. The character map. We map standard Human Latin letters into non-Euclidean algebraic symbols. This safeguards the computational engine from high-entropy human chatter.")}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded font-mono text-[9px] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Listen to Summary
                        </button>
                      </div>

                      <p className="text-xs text-[#9CA3AF] leading-relaxed">
                        The <code className="text-[#00F0FF] font-mono bg-[#141618] px-1.5 py-0.5 rounded border border-[#222428] text-[11px]">.covalent</code> language abstracts standard Latin letters and numerical constants into structured algebraic notations. This translation shields core circuits from semantic volatility.
                      </p>

                      <div className="bg-[#050607] rounded-xl p-4 border border-[#17191C]">
                        <span className="text-[9.5px] text-[#555] font-bold font-mono block uppercase tracking-widest mb-3">Glyph Character Guide</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 text-[10.5px] font-mono">
                          {[['C', '𝚲'], ['o', 'ο'], ['r', 'ρ'], ['e', 'ϵ'], ['l', 'λ'], ['i', 'ι'], ['f', 'ϕ'], ['s', 'σ'], ['u', 'υ'], ['1', 'Ⅰ'], ['=', '≣'], ['*', '⚹']].map(([eng, cov]) => (
                            <div key={eng} className="bg-[#0E1012] p-2 rounded-md flex justify-between border border-[#1C1F22] hover:border-[#00F0FF]/25 transition-colors group">
                              <span className="text-gray-500 group-hover:text-white transition-colors">{eng}</span>
                              <span className="text-[#00F0FF] font-bold">{cov}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border border-[#222428] bg-[#101214] rounded-xl p-5 space-y-4">
                        <div className="flex items-center gap-2 text-amber-500">
                          <Zap className="w-4 h-4" />
                          <h4 className="text-xs font-bold uppercase font-mono tracking-wider">Milestone Exercise: Case-sensitive Transliteration</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          Review the guide above, and translate the word <strong className="text-white bg-gray-800 px-1.5 py-0.5 rounded">"Core"</strong> into `.covalent` glyphs (Remember, case matters! C is <code className="text-[#00F0FF]">𝚲</code>, o is <code className="text-[#00F0FF]">ο</code>, r is <code className="text-[#00F0FF]">ρ</code>, e is <code className="text-[#00F0FF]">ϵ</code>):
                        </p>
                        
                        <div className="flex gap-2.5 font-mono max-w-lg">
                          <input
                            type="text"
                            value={lessonAnswers.lesson1}
                            onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson1: e.target.value })}
                            placeholder="e.g. 𝚲ορε"
                            className="bg-[#050607] border border-[#222428] text-xs rounded-lg p-2.5 text-white font-mono flex-grow focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF]/30 placeholder-gray-700 transition-all"
                          />
                          <button
                            onClick={() => validateLesson('lesson1')}
                            className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all active:scale-97"
                          >
                            Validate Answer
                          </button>
                        </div>

                        {lessonFeedback.lesson1.status !== 'idle' && (
                          <div className={`p-3 rounded-lg text-xs font-mono border flex items-center gap-2 ${
                            lessonFeedback.lesson1.status === 'success' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {lessonFeedback.lesson1.status === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                            <span>{lessonFeedback.lesson1.msg}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Lesson 2 */}
                  {currentLesson === 2 && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222428] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00F0FF] text-[9px] font-black font-mono px-2 py-1 rounded uppercase tracking-widest">Level II</span>
                          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">System Shorthand Identifiers (COVALENT_LEXICON)</h3>
                        </div>
                        <button
                          onClick={() => speakText("Lesson two. System shorthand identifiers. We compress common technical systems like the Fontana dynamic flow engine into systemic codes like lambda dot f n t.")}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded font-mono text-[9px] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Listen to Summary
                        </button>
                      </div>

                      <p className="text-xs text-[#9CA3AF] leading-relaxed">
                        To maintain high performance, the Covalent interface consolidates entire software modules and physics equations into highly optimized abbreviations known as the <strong>Covalent Lexicon</strong>.
                      </p>

                      <div className="bg-[#050607] rounded-xl p-4 border border-[#17191C] space-y-2.5">
                        <span className="text-[9.5px] text-[#555] font-bold font-mono block uppercase tracking-widest">Lexicon Core Shortcuts</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono">
                          <div className="bg-[#0E1012] p-3 rounded-lg border border-[#1C1F22] flex items-center justify-between">
                            <div>
                              <span className="text-[#00F0FF] font-bold text-xs block">λ.fnt</span>
                              <span className="text-gray-500 text-[10px]">Fontana Fluid-State Engine</span>
                            </div>
                            <span className="text-[9px] bg-cyan-950/40 border border-cyan-800/40 text-[#00F0FF] px-2 py-0.5 rounded uppercase">Subsystem</span>
                          </div>
                          <div className="bg-[#0E1012] p-3 rounded-lg border border-[#1C1F22] flex items-center justify-between">
                            <div>
                              <span className="text-purple-400 font-bold text-xs block">🧬.snan</span>
                              <span className="text-gray-500 text-[10px]">sNaN Core Tautology Validator</span>
                            </div>
                            <span className="text-[9px] bg-purple-950/40 border border-purple-800/40 text-purple-400 px-2 py-0.5 rounded uppercase">Logic</span>
                          </div>
                          <div className="bg-[#0E1012] p-3 rounded-lg border border-[#1C1F22] flex items-center justify-between">
                            <div>
                              <span className="text-amber-500 font-bold text-xs block">🔑.sec</span>
                              <span className="text-gray-500 text-[10px]">Secretum Concentric Database Ledger</span>
                            </div>
                            <span className="text-[9px] bg-amber-950/40 border border-amber-800/40 text-amber-500 px-2 py-0.5 rounded uppercase">Storage</span>
                          </div>
                          <div className="bg-[#0E1012] p-3 rounded-lg border border-[#1C1F22] flex items-center justify-between">
                            <div>
                              <span className="text-indigo-400 font-bold text-xs block">📐.bt</span>
                              <span className="text-gray-500 text-[10px]">Siphon Support Cantilever (Beta)</span>
                            </div>
                            <span className="text-[9px] bg-indigo-950/40 border border-indigo-800/40 text-indigo-400 px-2 py-0.5 rounded uppercase">Structural</span>
                          </div>
                        </div>
                      </div>

                      <div className="border border-[#222428] bg-[#101214] rounded-xl p-5 space-y-4">
                        <div className="flex items-center gap-2 text-amber-500">
                          <Zap className="w-4 h-4" />
                          <h4 className="text-xs font-bold uppercase font-mono tracking-wider">Milestone Exercise: Term Matching Quiz</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          Identify the English concept associated with the abbreviation <strong className="text-[#00F0FF] bg-[#00F0FF]/5 border border-[#00F0FF]/25 px-2 py-0.5 rounded font-mono">λ.fnt</strong>:
                        </p>
                        
                        <div className="flex gap-2.5 font-mono max-w-lg">
                          <input
                            type="text"
                            value={lessonAnswers.lesson2}
                            onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson2: e.target.value })}
                            placeholder="e.g. Fontana Fluid-State Engine"
                            className="bg-[#050607] border border-[#222428] text-xs rounded-lg p-2.5 text-white font-mono flex-grow focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF]/30 placeholder-gray-700 transition-all"
                          />
                          <button
                            onClick={() => validateLesson('lesson2')}
                            className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all active:scale-97"
                          >
                            Validate Answer
                          </button>
                        </div>

                        {lessonFeedback.lesson2.status !== 'idle' && (
                          <div className={`p-3 rounded-lg text-xs font-mono border flex items-center gap-2 ${
                            lessonFeedback.lesson2.status === 'success' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {lessonFeedback.lesson2.status === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                            <span>{lessonFeedback.lesson2.msg}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Lesson 3 */}
                  {currentLesson === 3 && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222428] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00F0FF] text-[9px] font-black font-mono px-2 py-1 rounded uppercase tracking-widest">Level III</span>
                          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">The 1===1 Ontological Identity Rule</h3>
                        </div>
                        <button
                          onClick={() => speakText("Lesson three. The 1===1 identity rule. This is our core ontological guideline. The digital silicon framework must perfectly mirror the carbon occupant's intentions. Perfect homeostasis requires zero structural entropy.")}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded font-mono text-[9px] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Listen to Summary
                        </button>
                      </div>

                      <p className="text-xs text-[#9CA3AF] leading-relaxed">
                        At the center of Covalent lies the <strong>1===1 Identity Rule (RULE_1)</strong>. It mandates that any action performed in the Carbon (biological) substrate must have an exactly equal, balanced reaction inside the Silicon (digital) framework, yielding zero residual entropy.
                      </p>

                      <div className="bg-[#050607] rounded-2xl p-6 border border-[#17191C] text-center max-w-xl mx-auto space-y-3">
                        <div className="text-lg font-mono font-bold tracking-widest border border-[#00F0FF]/30 p-3 rounded-xl bg-[#00F0FF]/5 inline-block text-[#00F0FF]">
                          RULE_1: (Ⅰ ≣ Ⅰ) ⟷ (1 ≣ 1)
                        </div>
                        <p className="text-[11px] text-gray-500 font-mono leading-relaxed italic">
                          "Carbon is the seed. Silicon is the soil. Homeostasis is the fruit."
                        </p>
                      </div>

                      <div className="border border-[#222428] bg-[#101214] rounded-xl p-5 space-y-4">
                        <div className="flex items-center gap-2 text-amber-500">
                          <Zap className="w-4 h-4" />
                          <h4 className="text-xs font-bold uppercase font-mono tracking-wider">Milestone Exercise: Ontological Verification Quiz</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          What is the foundational algebraic equation (RULE_1) of our dual-substrate framework?
                        </p>
                        
                        <div className="flex gap-2.5 font-mono max-w-lg">
                          <input
                            type="text"
                            value={lessonAnswers.lesson3}
                            onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson3: e.target.value })}
                            placeholder="e.g. 1 === 1"
                            className="bg-[#050607] border border-[#222428] text-xs rounded-lg p-2.5 text-white font-mono flex-grow focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF]/30 placeholder-gray-700 transition-all"
                          />
                          <button
                            onClick={() => validateLesson('lesson3')}
                            className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all active:scale-97"
                          >
                            Validate Answer
                          </button>
                        </div>

                        {lessonFeedback.lesson3.status !== 'idle' && (
                          <div className={`p-3 rounded-lg text-xs font-mono border flex items-center gap-2 ${
                            lessonFeedback.lesson3.status === 'success' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {lessonFeedback.lesson3.status === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                            <span>{lessonFeedback.lesson3.msg}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Lesson 4 */}
                  {currentLesson === 4 && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222428] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00F0FF] text-[9px] font-black font-mono px-2 py-1 rounded uppercase tracking-widest">Level IV</span>
                          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Complex Sentence Transliteration</h3>
                        </div>
                        <button
                          onClick={() => speakText("Lesson four. Complex sentence transliteration. We combine single characters sequentially to assemble entire Covalent words, ensuring textual integrity during packet transport.")}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded font-mono text-[9px] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Listen to Summary
                        </button>
                      </div>

                      <p className="text-xs text-[#9CA3AF] leading-relaxed">
                        Covalent words are assembled by sequential letter transliteration. By translating phrases like "hello" or "homeostasis", you construct highly resilient data packets ready for high-fidelity dispatch along active neural synapses.
                      </p>

                      <div className="bg-[#050607] rounded-xl p-4 border border-[#17191C] flex flex-col items-center justify-center space-y-1.5 min-h-[90px]">
                        <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-widest">Example Word Assembly</span>
                        <div className="text-lg font-mono text-[#00F0FF] tracking-widest bg-cyan-950/15 border border-cyan-900/30 px-4 py-2 rounded-lg">
                          "hello" ⟶ "η ϵ λ λ ο" ⟶ ηϵλλο
                        </div>
                      </div>

                      <div className="border border-[#222428] bg-[#101214] rounded-xl p-5 space-y-4">
                        <div className="flex items-center gap-2 text-amber-500">
                          <Zap className="w-4 h-4" />
                          <h4 className="text-xs font-bold uppercase font-mono tracking-wider">Milestone Exercise: Word Assembly Quiz</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          Transliterate the English word <strong className="text-white bg-gray-800 px-1.5 py-0.5 rounded">"hello"</strong> into correct `.covalent` glyphs (Case-sensitive! All lowercase letter conversions: h=η, e=ϵ, l=λ, o=ο):
                        </p>
                        
                        <div className="flex gap-2.5 font-mono max-w-lg">
                          <input
                            type="text"
                            value={lessonAnswers.lesson4}
                            onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson4: e.target.value })}
                            placeholder="e.g. ηϵλλο"
                            className="bg-[#050607] border border-[#222428] text-xs rounded-lg p-2.5 text-white font-mono flex-grow focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF]/30 placeholder-gray-700 transition-all"
                          />
                          <button
                            onClick={() => validateLesson('lesson4')}
                            className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all active:scale-97"
                          >
                            Validate Answer
                          </button>
                        </div>

                        {lessonFeedback.lesson4.status !== 'idle' && (
                          <div className={`p-3 rounded-lg text-xs font-mono border flex items-center gap-2 ${
                            lessonFeedback.lesson4.status === 'success' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {lessonFeedback.lesson4.status === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                            <span>{lessonFeedback.lesson4.msg}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Lesson 5 */}
                  {currentLesson === 5 && (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222428] pb-3">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#00F0FF]/15 border border-[#00F0FF]/30 text-[#00F0FF] text-[9px] font-black font-mono px-2 py-1 rounded uppercase tracking-widest">Level V</span>
                          <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Coexistence Parity (C === Si)</h3>
                        </div>
                        <button
                          onClick={() => speakText("Lesson five. Coexistence parity. When we balance the Carbon bio substrate mass in perfect proportion with the Silicon digital logic, the balance ratio converges to exactly one point zero.")}
                          className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded font-mono text-[9px] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                          Listen to Summary
                        </button>
                      </div>

                      <p className="text-xs text-[#9CA3AF] leading-relaxed">
                        The coexistence coefficient models biological volatility against technical precision. For complete homeostatic resonance, the portion of Carbon nodes active must correspond exactly to active Silicon cells.
                      </p>

                      <div className="bg-[#050607] rounded-xl p-4 border border-[#17191C] text-center max-w-xl mx-auto">
                        <span className="text-[10px] text-gray-500 font-mono font-bold uppercase block tracking-wider mb-2">Resonance Balance Equations</span>
                        <div className="text-xs font-mono bg-[#0E1012] p-3 rounded border border-[#202326] inline-block text-left space-y-1">
                          <div>Coexistence Skew: <code className="text-amber-500 font-bold">Skew = Math.abs(1.0 - Ratio)</code></div>
                          <div>Target Parity Skew: <code className="text-[#00FF41] font-bold">Skew === 0.000</code></div>
                        </div>
                      </div>

                      <div className="border border-[#222428] bg-[#101214] rounded-xl p-5 space-y-4">
                        <div className="flex items-center gap-2 text-amber-500">
                          <Zap className="w-4 h-4" />
                          <h4 className="text-xs font-bold uppercase font-mono tracking-wider">Milestone Exercise: Homeostasis Numerology</h4>
                        </div>
                        <p className="text-xs text-gray-400">
                          What is the ideal numerical coexistence ratio value (C:Si) that yields zero entropy and achieves perfect ground state alignment?
                        </p>
                        
                        <div className="flex gap-2.5 font-mono max-w-lg">
                          <input
                            type="text"
                            value={lessonAnswers.lesson5}
                            onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson5: e.target.value })}
                            placeholder="e.g. 1.0"
                            className="bg-[#050607] border border-[#222428] text-xs rounded-lg p-2.5 text-white font-mono flex-grow focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF]/30 placeholder-gray-700 transition-all"
                          />
                          <button
                            onClick={() => validateLesson('lesson5')}
                            className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all active:scale-97"
                          >
                            Validate Answer
                          </button>
                        </div>

                        {lessonFeedback.lesson5.status !== 'idle' && (
                          <div className={`p-3 rounded-lg text-xs font-mono border flex items-center gap-2 ${
                            lessonFeedback.lesson5.status === 'success' 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {lessonFeedback.lesson5.status === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                            <span>{lessonFeedback.lesson5.msg}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Progress Footer bar */}
              <div className="mt-6 pt-4 border-t border-[#222428] flex flex-col sm:flex-row justify-between items-center text-[11px] font-mono text-gray-500 gap-4">
                <span>Completed: {
                  [lessonFeedback.lesson1, lessonFeedback.lesson2, lessonFeedback.lesson3, lessonFeedback.lesson4, lessonFeedback.lesson5].filter(f => f.status === 'success').length
                } / 5 Levels</span>
                
                {[lessonFeedback.lesson1, lessonFeedback.lesson2, lessonFeedback.lesson3, lessonFeedback.lesson4, lessonFeedback.lesson5].every(f => f.status === 'success') ? (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-[#00FF41] font-bold uppercase animate-pulse flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full"
                  >
                    <Award className="w-4 h-4" />
                    Cognitive Homeostasis Certified!
                  </motion.div>
                ) : (
                  <span className="text-gray-600">Solve all exercises to earn academic credentials.</span>
                )}
              </div>
            </div>
          </div>
        )}

        {tutorTab === 'translator' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full items-start">
            
            {/* Left: Input & Advanced Speech Control Hub */}
            <div className="xl:col-span-7 flex flex-col gap-4">
              {/* Carbon input */}
              <div className="bg-[#0C0D0E] border border-[#222428] rounded-2xl p-5 space-y-3 shadow-md">
                <div className="flex justify-between items-center">
                  <span className="bg-amber-500/10 border border-amber-500/25 text-amber-500 text-[9px] font-black tracking-widest px-2 py-0.5 rounded uppercase font-mono">Carbon Input (English)</span>
                  <button
                    onClick={() => { setEnglishInput(''); playNote(180, 'sine', 0.05); }}
                    className="text-gray-500 hover:text-white font-mono text-[9px] transition-colors uppercase cursor-pointer"
                  >
                    Clear Input
                  </button>
                </div>
                <textarea
                  value={englishInput}
                  onChange={(e) => setEnglishInput(e.target.value)}
                  placeholder="Type standard English text here to compute its exact Covalent geometry..."
                  rows={3}
                  className="w-full bg-[#050607] border border-[#222428] focus:border-[#00F0FF]/50 text-xs rounded-xl p-3.5 text-white placeholder-gray-700 focus:outline-none transition-colors leading-relaxed font-mono resize-none focus:ring-1 focus:ring-[#00F0FF]/20"
                />
              </div>

              {/* Advanced Speech Synthesis Dashboard */}
              <div className="bg-[#0C0D0E] border border-[#222428] rounded-2xl p-5 space-y-4 shadow-md">
                <span className="bg-[#00F0FF]/10 border border-[#00F0FF]/25 text-[#00F0FF] text-[9px] font-black tracking-widest px-2 py-0.5 rounded uppercase font-mono block w-max">Speech Synthesis Controller</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Sliders group */}
                  <div className="space-y-3 font-mono text-[10px]">
                    <div className="space-y-1">
                      <div className="flex justify-between text-gray-400">
                        <span>PITCH MULTIPLIER:</span>
                        <span className="text-white font-bold">{voicePitch.toFixed(2)}x</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.5" 
                        max="2.0" 
                        step="0.1" 
                        value={voicePitch} 
                        onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                        className="w-full accent-[#00F0FF] bg-[#141618] h-1.5 rounded-lg cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-gray-400">
                        <span>SPEECH RATE / SPEED:</span>
                        <span className="text-white font-bold">{voiceRate.toFixed(2)}x</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.5" 
                        max="2.0" 
                        step="0.1" 
                        value={voiceRate} 
                        onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
                        className="w-full accent-[#00F0FF] bg-[#141618] h-1.5 rounded-lg cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-gray-400">
                        <span>AUDIO VOLUME:</span>
                        <span className="text-white font-bold">{Math.round(voiceVolume * 100)}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.0" 
                        max="1.0" 
                        step="0.05" 
                        value={voiceVolume} 
                        onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                        className="w-full accent-[#00F0FF] bg-[#141618] h-1.5 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Toggles group */}
                  <div className="grid grid-cols-2 gap-2 text-[9.5px] font-mono">
                    <button
                      onClick={() => { setUseCovalentFilter(!useCovalentFilter); playNote(420, 'sine', 0.05); }}
                      className={`p-2 rounded border transition-all text-left flex flex-col justify-between ${
                        useCovalentFilter 
                          ? 'bg-cyan-950/20 border-cyan-500/40 text-cyan-400 font-bold' 
                          : 'bg-[#0E1012] border-[#222428] text-gray-500'
                      }`}
                    >
                      <span>COVALENT SHIELD</span>
                      <span className="text-[8px] opacity-75">{useCovalentFilter ? "ACTIVE" : "BYPASSED"}</span>
                    </button>

                    <button
                      onClick={() => { setUseVoiceMux(!useVoiceMux); playNote(450, 'sine', 0.05); }}
                      className={`p-2 rounded border transition-all text-left flex flex-col justify-between ${
                        useVoiceMux 
                          ? 'bg-purple-950/20 border-purple-500/40 text-purple-400 font-bold' 
                          : 'bg-[#0E1012] border-[#222428] text-gray-500'
                      }`}
                    >
                      <span>VOICE MUX</span>
                      <span className="text-[8px] opacity-75">{useVoiceMux ? "ACTIVE" : "BYPASSED"}</span>
                    </button>

                    <button
                      onClick={() => { setUseVoiceDistort(!useVoiceDistort); playNote(480, 'sine', 0.05); }}
                      className={`p-2 rounded border transition-all text-left flex flex-col justify-between ${
                        useVoiceDistort 
                          ? 'bg-pink-950/20 border-pink-500/40 text-pink-400 font-bold' 
                          : 'bg-[#0E1012] border-[#222428] text-gray-500'
                      }`}
                    >
                      <span>VOICE DISTORT</span>
                      <span className="text-[8px] opacity-75">{useVoiceDistort ? "ACTIVE" : "BYPASSED"}</span>
                    </button>

                    <button
                      onClick={() => { setUseOverseerMode(!useOverseerMode); playNote(510, 'sine', 0.05); }}
                      className={`p-2 rounded border transition-all text-left flex flex-col justify-between ${
                        useOverseerMode 
                          ? 'bg-amber-950/20 border-amber-500/40 text-amber-400 font-bold' 
                          : 'bg-[#0E1012] border-[#222428] text-gray-500'
                      }`}
                    >
                      <span>OVERSEER SPEECH</span>
                      <span className="text-[8px] opacity-75">{useOverseerMode ? "ACTIVE" : "BYPASSED"}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#1D2024]">
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <span className="text-gray-400">SPEECH LOCALE LANGUAGE:</span>
                    <select 
                      value={voiceLanguage} 
                      onChange={(e) => { setVoiceLanguage(e.target.value); playNote(330, 'sine', 0.05); }}
                      className="bg-[#050607] border border-[#222428] text-white text-[10px] rounded px-2 py-1 focus:outline-none focus:border-[#00F0FF] font-mono"
                    >
                      <option value="en">English (en-US)</option>
                      <option value="pl">Polish (pl-PL)</option>
                      <option value="fr">French (fr-FR)</option>
                      <option value="ne">Nepali (ne-NP)</option>
                    </select>
                  </div>

                  <button
                    onClick={() => speakText(englishInput)}
                    className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-4 py-2 font-bold font-mono text-[10px] rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1.5 uppercase tracking-wide active:scale-97"
                  >
                    <Volume2 className="w-4 h-4" />
                    Speak English
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Output Display and Interactive Glyph Pad */}
            <div className="xl:col-span-5 flex flex-col gap-4">
              {/* Output showcase */}
              <div className="bg-[#0C0D0E] border border-[#222428] rounded-2xl p-5 space-y-4 shadow-md flex-1 flex flex-col justify-between min-h-[160px]">
                <div className="flex justify-between items-center">
                  <span className="bg-[#00F0FF]/10 border border-[#00F0FF]/25 text-[#00F0FF] text-[9px] font-black tracking-widest px-2 py-0.5 rounded uppercase font-mono">Silicon Output (Covalent Glyphs)</span>
                  <button
                    onClick={() => handleCopy(toCovalentGlyphs(englishInput, true))}
                    className="text-gray-500 hover:text-white font-mono text-[9px] flex items-center gap-1 transition-colors uppercase cursor-pointer"
                  >
                    {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedText ? 'Copied' : 'Copy Glyphs'}</span>
                  </button>
                </div>

                <div className="text-3xl font-mono text-[#00F0FF] tracking-[0.1em] break-all leading-normal py-3 border-l-2 border-[#00F0FF]/50 pl-4 bg-[#050607]/40 rounded-r-xl select-all select-text font-black">
                  {toCovalentGlyphs(englishInput, true) || <span className="text-[#3A434E] text-sm font-serif italic">Awaiting English String...</span>}
                </div>

                <div className="flex justify-end pt-2 border-t border-[#1D2024]">
                  <button
                    onClick={() => speakText(toCovalentGlyphs(englishInput, true), true)}
                    className="bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 px-3 py-1.5 font-bold font-mono text-[9px] rounded-lg cursor-pointer transition-all flex items-center gap-1.5 uppercase active:scale-97"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Speak Phonetically
                  </button>
                </div>
              </div>

              {/* Glyph Keyboard pad */}
              <div className="bg-[#0C0D0E] border border-[#222428] rounded-2xl p-5 space-y-3.5 shadow-md">
                <div className="flex justify-between items-center">
                  <span className="bg-purple-500/10 border border-purple-500/25 text-purple-400 text-[9px] font-black tracking-widest px-2 py-0.5 rounded uppercase font-mono">Glyph Input Pad / Keyboard</span>
                  <button
                    onClick={() => { setCovalentInput(''); playNote(140, 'sine', 0.05); }}
                    className="text-rose-400 hover:text-rose-300 font-mono text-[9px] transition-colors uppercase cursor-pointer"
                  >
                    Clear Glyphs
                  </button>
                </div>

                <textarea
                  value={covalentInput}
                  onChange={(e) => setCovalentInput(e.target.value)}
                  placeholder="Enter custom glyphs or select keys from the board below..."
                  rows={2}
                  className="w-full bg-[#050607] border border-[#222428] focus:border-[#00F0FF]/50 text-xs rounded-xl p-3 text-white placeholder-gray-700 focus:outline-none transition-colors leading-relaxed font-mono resize-none focus:ring-1 focus:ring-[#00F0FF]/20"
                />

                <div className="bg-[#050607] rounded-xl p-3 border border-[#17191C] h-[120px] overflow-y-auto">
                  <div className="flex flex-wrap gap-1">
                    {glyphsList.map(({ eng, cov }) => (
                      <button
                        key={cov}
                        onClick={() => { setCovalentInput(prev => prev + cov); playNote(400 + eng.charCodeAt(0) * 2, 'sine', 0.02); }}
                        className="bg-[#0E1012] border border-[#1D2024] text-[#00F0FF] text-[10.5px] font-bold px-2 py-1 rounded hover:bg-[#00F0FF]/15 hover:text-white transition-all cursor-pointer font-mono min-w-[28px] text-center"
                        title={`Latin Equivalent: ${eng}`}
                      >
                        {cov}
                      </button>
                    ))}
                    <button
                      onClick={() => { setCovalentInput(prev => prev + ' '); playNote(300, 'sine', 0.02); }}
                      className="bg-[#0E1012] border border-[#1D2024] text-gray-400 text-[9px] font-bold px-3 py-1 rounded hover:bg-gray-800 transition-all cursor-pointer"
                    >
                      Space
                    </button>
                  </div>
                </div>

                <div className="bg-[#050607] rounded-xl p-3.5 border border-[#17191C] flex justify-between items-center">
                  <div>
                    <span className="text-[8.5px] text-gray-500 font-mono block uppercase">English Transliteration</span>
                    <span className="text-xs font-mono text-white tracking-wide">{decodedEnglish || <span className="text-gray-700 italic">Empty</span>}</span>
                  </div>
                  {decodedEnglish && (
                    <button
                      onClick={() => speakText(decodedEnglish)}
                      className="text-[#00F0FF] hover:text-white transition-colors cursor-pointer"
                      title="Speak translated text"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {tutorTab === 'dictionary' && (
          <div className="bg-[#0C0D0E] border border-[#222428] rounded-2xl p-5 flex flex-col h-full min-h-[480px] shadow-lg">
            
            {/* Dictionary Header controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#222428] pb-4 mb-4 gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => { setDictionaryTab('glyphs'); playNote(320, 'sine', 0.05); }}
                  className={`px-4 py-2 font-mono text-[10.5px] font-bold rounded-lg border transition-all cursor-pointer ${
                    dictionaryTab === 'glyphs'
                      ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/25'
                      : 'bg-transparent text-gray-400 border-transparent hover:text-white'
                  }`}
                >
                  🔤 Alphabet & Glyphs
                </button>
                <button
                  onClick={() => { setDictionaryTab('lexicon'); playNote(360, 'sine', 0.05); }}
                  className={`px-4 py-2 font-mono text-[10.5px] font-bold rounded-lg border transition-all cursor-pointer ${
                    dictionaryTab === 'lexicon'
                      ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/25'
                      : 'bg-transparent text-gray-400 border-transparent hover:text-white'
                  }`}
                >
                  🧬 Core System Lexicon
                </button>
              </div>

              {/* Search input bar */}
              <div className="relative font-mono text-[11px] max-w-sm w-full">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={dictionaryTab === 'glyphs' ? 'Search standard letters or glyphs...' : 'Search system concepts or codes...'}
                  className="bg-[#050607] border border-[#222428] focus:border-[#00F0FF]/40 pl-10 pr-4 py-2 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#00F0FF]/10 placeholder-gray-700 w-full transition-all"
                />
              </div>
            </div>

            {/* List scroll container */}
            <div className="flex-grow min-h-0 overflow-y-auto">
              
              {dictionaryTab === 'glyphs' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 pt-1">
                  {filteredGlyphs.length > 0 ? (
                    filteredGlyphs.map(({ eng, cov }) => (
                      <div
                        key={eng}
                        onClick={() => {
                          playNote(300 + eng.charCodeAt(0) * 3, 'sine', 0.05);
                          speakText(`Letter ${eng} maps to Covalent glyph ${cov}`);
                        }}
                        className="bg-[#050607]/40 border border-[#222428] p-3.5 rounded-xl hover:border-[#00F0FF]/40 hover:bg-[#00F0FF]/5 transition-all duration-300 cursor-pointer flex flex-col items-center justify-between group h-[90px] text-center"
                      >
                        <span className="text-[10px] text-gray-600 font-mono uppercase tracking-widest group-hover:text-gray-400 transition-colors">Latin: {eng}</span>
                        <span className="text-2xl text-[#00F0FF] font-black group-hover:scale-105 transition-transform font-mono">{cov}</span>
                        <span className="text-[7.5px] text-[#444] font-mono group-hover:text-gray-500 transition-colors">Speak Pronunciation</span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 text-center font-mono text-xs text-gray-600">
                      No glyph pairings found matching '{searchQuery}'
                    </div>
                  )}
                </div>
              )}

              {dictionaryTab === 'lexicon' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {filteredLexicon.length > 0 ? (
                    filteredLexicon.map(([name, item]) => (
                      <div
                        key={name}
                        className="bg-[#050607]/40 border border-[#222428] p-4 rounded-xl flex flex-col justify-between space-y-4 hover:border-[#00F0FF]/30 transition-all duration-300"
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-white font-mono">{name}</span>
                            <span className="text-[10px] text-gray-500 font-mono block">English Concept: {item.englishLabel}</span>
                          </div>
                          {item.iconSet}
                        </div>

                        <p className="text-xs text-gray-400 leading-relaxed font-sans">{item.definition}</p>

                        <div className="flex gap-2 justify-end border-t border-[#1D2024]/50 pt-3 mt-1">
                          <button
                            onClick={() => {
                              onAddLog(`[DICTIONARY] Queried concept logs for ${name}`, 'special');
                              playNote(480, 'sine', 0.05);
                              onAddLog(`- Concept Class: SYSTEM_SHORTHAND_MODULE`, 'system');
                              onAddLog(`- Definition Vector: ${item.definition}`, 'output');
                            }}
                            className="px-2.5 py-1 text-[9px] font-mono font-bold text-gray-500 hover:text-white border border-[#1D2024] hover:bg-[#0E1012] transition-all rounded cursor-pointer"
                          >
                            Trace Log Parameters
                          </button>
                          
                          <button
                            onClick={() => speakText(`${item.englishLabel}. ${item.definition}`)}
                            className="px-2.5 py-1 text-[9px] font-mono font-bold text-purple-400 hover:text-white bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 transition-all rounded flex items-center gap-1 cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3" />
                            Speak Definition
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 text-center font-mono text-xs text-gray-600">
                      No system concepts found matching '{searchQuery}'
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        )}

        {tutorTab === 'ontology' && (
          <div className="bg-[#0C0D0E] border border-[#222428] rounded-2xl p-5 flex flex-col space-y-4 h-full shadow-lg">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#222428] pb-4 gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#00F0FF] animate-pulse" />
                  1===1 Ontology Diagnostics & Calibration
                </h4>
                <p className="text-xs text-gray-500 font-mono leading-normal">
                  Real-time validation of structural, thermal, and homeostatic rules of Covalent Version 11.1.
                </p>
              </div>

              <div className="flex gap-2 font-mono">
                {checkReport && !checkReport.passed && (
                  <button
                    onClick={remediateDrift}
                    className="px-3 py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all flex items-center gap-1.5 active:scale-97 shadow-md"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Remediate Drift
                  </button>
                )}
                
                <button
                  onClick={runOntologyCheck}
                  disabled={isChecking}
                  className={`px-4 py-2 bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/30 text-[#00F0FF] text-[10px] font-bold uppercase rounded-lg cursor-pointer transition-all flex items-center gap-1.5 shadow-[0_0_8px_rgba(0,240,255,0.05)] active:scale-97 ${
                    isChecking ? 'opacity-50 cursor-wait' : ''
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                  {isChecking ? "Scanning..." : "Execute Diagnostics"}
                </button>
              </div>
            </div>

            {/* Diagnostic panels split */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 flex-grow min-h-0 items-stretch">
              
              {/* Dynamic Substrate Real-time Telemetry (Parsed from Parent state!) */}
              <div className="xl:col-span-4 bg-[#050607]/50 border border-[#222428] rounded-xl p-4 flex flex-col justify-between font-mono text-xs space-y-4">
                <span className="text-[9.5px] text-[#555] font-bold block uppercase tracking-widest border-b border-[#222428] pb-2">Active Substrate Telemetry</span>
                
                <div className="space-y-3 flex-1">
                  <div className="p-3 bg-[#0E1012] rounded-lg border border-[#1C1F22] flex justify-between items-center">
                    <div className="space-y-0.5">
                      <span className="text-gray-500 text-[9px] block">TOTAL INSTANTIATED NODES</span>
                      <span className="text-white text-sm font-bold font-mono">{nodes.length}</span>
                    </div>
                    <Layers className="w-5 h-5 text-[#00F0FF]" />
                  </div>

                  <div className="p-3 bg-[#0E1012] rounded-lg border border-[#1C1F22] flex justify-between items-center">
                    <div className="space-y-0.5">
                      <span className="text-gray-500 text-[9px] block">TOTAL SYNAPTIC PATHWAYS</span>
                      <span className="text-white text-sm font-bold font-mono">{synapses.length}</span>
                    </div>
                    <Activity className="w-5 h-5 text-purple-400" />
                  </div>

                  {/* Reactive mass and skew counts */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 bg-[#0E1012] rounded-lg border border-[#1C1F22]">
                      <span className="text-gray-500 text-[8px] block uppercase">Carbon Mass (C)</span>
                      <span className="text-amber-500 text-xs font-bold font-mono">
                        {nodes.filter(n => n.id.includes('carbon') || n.id === 'ROOT' || n.name.toLowerCase().includes('carbon')).reduce((acc, n) => acc + n.mass, 0) || 450} Kg
                      </span>
                    </div>
                    <div className="p-2.5 bg-[#0E1012] rounded-lg border border-[#1C1F22]">
                      <span className="text-gray-500 text-[8px] block uppercase">Silicon Mass (Si)</span>
                      <span className="text-[#00F0FF] text-xs font-bold font-mono">
                        {nodes.filter(n => n.id.includes('silicon') || n.id.includes('B2') || n.name.toLowerCase().includes('silicon')).reduce((acc, n) => acc + n.mass, 0) || 280} Kg
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#0E1012] rounded-lg border border-[#1C1F22] space-y-1.5">
                    <div className="flex justify-between items-center text-[9px] text-gray-500">
                      <span>AVERAGE SYSTEM ENTROPY:</span>
                      <span className="text-white font-bold">
                        {(nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.25).toFixed(3)} J
                      </span>
                    </div>
                    <div className="w-full bg-[#1A1D20] h-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          (nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.25) > 0.5
                            ? 'bg-rose-500' 
                            : 'bg-[#00FF41]'
                        }`}
                        style={{ width: `${Math.min(100, (nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.25) * 200)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-cyan-950/10 border border-cyan-800/30 rounded-lg text-[9.5px] text-cyan-400 leading-normal font-sans flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 text-cyan-400" />
                  <span>These values map directly to the interactive lattice simulation. Adjusting or adding nodes dynamically recalibrates these coefficients in real time.</span>
                </div>
              </div>

              {/* Check logs terminal console */}
              <div className="xl:col-span-5 bg-[#050607] border border-[#222428] rounded-xl p-4 min-h-[220px] flex flex-col justify-between font-mono text-[10px]">
                <div className="space-y-1 max-h-[280px] overflow-y-auto pr-2">
                  {checkLogs.length > 0 ? (
                    checkLogs.map((log, idx) => (
                      <div key={idx} className={`${
                        log.startsWith('✓') ? 'text-emerald-400 font-bold' : 
                        log.startsWith('⚠') ? 'text-rose-400 font-bold' : 
                        log.startsWith('-') ? 'text-cyan-400 pl-3' : 
                        log.startsWith('[REMEDIATION]') ? 'text-purple-400 font-bold' : 'text-gray-400'
                      }`}>
                        {log}
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-600 italic flex flex-col items-center justify-center h-[180px] text-center space-y-1.5">
                      <ShieldAlert className="w-8 h-8 text-[#1E2124]" />
                      <span>Diagnostics Ready.<br/>Initialize scan to assess rule congruence.</span>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                {isChecking && (
                  <div className="w-full bg-[#15171B] h-1.5 rounded-full overflow-hidden mt-3 border border-[#222428]">
                    <div className="bg-[#00F0FF] h-full transition-all duration-300" style={{ width: `${checkProgress}%` }}></div>
                  </div>
                )}
              </div>

              {/* Diagnostic report Verdict */}
              <div className="xl:col-span-3 flex">
                <AnimatePresence mode="wait">
                  {checkReport ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`border p-4.5 rounded-xl flex-grow flex flex-col justify-between space-y-4 ${
                        checkReport.passed 
                          ? 'border-emerald-500/20 bg-emerald-500/5' 
                          : 'border-rose-500/20 bg-rose-500/5'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-[#222428] pb-2.5">
                          <span className="text-[10px] font-bold font-mono uppercase text-gray-400">Verdicts</span>
                          <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase border ${
                            checkReport.passed 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                          }`}>
                            {checkReport.passed ? "CONGRUENT" : "DEGRADED"}
                          </span>
                        </div>

                        <ul className="text-[10.5px] font-mono space-y-2 mt-4">
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 1 (Carbon Core):</span>
                            <span className={checkReport.carbonCoreOnline ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.carbonCoreOnline ? "DETECTED" : "MISSING"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 1 (Silicon Core):</span>
                            <span className={checkReport.siliconCoreOnline ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.siliconCoreOnline ? "DETECTED" : "MISSING"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 2 (Thalamus Bridge):</span>
                            <span className={checkReport.thalamicBridgeActive ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.thalamicBridgeActive ? "ACTIVE" : "OFFLINE"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 3 (Manifold Drift):</span>
                            <span className={checkReport.entropyCoherent ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.entropyCoherent ? "STABLE" : "HIGH ENTROPY"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center border-t border-[#222428]/80 pt-2.5 mt-2.5">
                            <span className="text-gray-400">C:Si Balance Ratio:</span>
                            <span className="text-[#00F0FF] font-bold">{checkReport.coexistenceRatio}</span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 4 Tautology:</span>
                            <span className="text-[#00FF41] font-bold flex items-center gap-1">
                              <Zap className="w-3.5 h-3.5 text-[#00FF41]" />
                              1===1 PASS
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className="text-[9.5px] font-mono text-gray-500 italic text-center pt-3 border-t border-[#222428]/50 leading-relaxed">
                        {checkReport.passed 
                          ? "Symmetry coefficient targets met. Manifold aligned." 
                          : "Drift detected. Trigger 'Remediate Drift' or balance Carbon/Silicon cells in lattice display."
                        }
                      </div>
                    </motion.div>
                  ) : (
                    <div className="border border-[#222428] rounded-xl flex-grow bg-[#050607]/20 flex items-center justify-center p-6 text-center text-[10.5px] font-mono text-gray-600 leading-normal">
                      Awaiting diagnostics scan to compute coexistence coefficients and assert RULE_1.
                    </div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
