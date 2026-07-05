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
  Play
} from 'lucide-react';
import { LambdaNode, Synapse } from '../types';
import { COVALENT_CHAR_MAP, COVALENT_LEXICON, toCovalentGlyphs } from '../lib/covalent-lang';

interface CovalentTutorProps {
  nodes: LambdaNode[];
  synapses: Synapse[];
  onAddLog: (text: string, type?: 'system' | 'success' | 'error' | 'output' | 'header' | 'special') => void;
}

export default function CovalentTutor({ nodes, synapses, onAddLog }: CovalentTutorProps) {
  // Navigation inside the Tutor tab
  const [tutorTab, setTutorTab] = useState<'lessons' | 'translator' | 'ontology'>('lessons');

  // --- LESSONS STATE ---
  const [currentLesson, setCurrentLesson] = useState<number>(1);
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, string>>({
    lesson1: '',
    lesson2: '',
    lesson3: ''
  });
  const [lessonFeedback, setLessonFeedback] = useState<Record<string, { status: 'idle' | 'success' | 'error'; msg: string }>>({
    lesson1: { status: 'idle', msg: '' },
    lesson2: { status: 'idle', msg: '' },
    lesson3: { status: 'idle', msg: '' }
  });

  // --- TRANSLATOR STATE ---
  const [englishInput, setEnglishInput] = useState<string>('Hello World');
  const [covalentInput, setCovalentInput] = useState<string>('𝚮𝜒α𝜒η');
  const [copiedText, setCopiedText] = useState<boolean>(false);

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
        // Handle double-wide characters if needed or fallback
        result += char;
      }
    }
    return result;
  }, [covalentInput]);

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
  } | null>(null);

  // Lesson quiz validation
  const validateLesson = (lessonId: 'lesson1' | 'lesson2' | 'lesson3') => {
    const answer = lessonAnswers[lessonId].trim();
    if (lessonId === 'lesson1') {
      // Prompt: Translate "Core" to .covalent
      // C -> 𝚲, o -> ο, r -> ρ, e -> ϵ. So "𝚲ορε" or case-insensitive variants
      const expected = toCovalentGlyphs("Core", true); // "𝚲ορε"
      const expectedLower = toCovalentGlyphs("core", true); // "𝜒ορε"
      if (answer === expected || answer === expectedLower) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson1: { status: 'success', msg: 'Perfect! You translated "Core" to .covalent glyphs correctly: ' + expected }
        }));
        onAddLog(`[TUTOR] Carbon occupant successfully solved Lesson 1! "Core" -> ${expected}`, 'success');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson1: { status: 'error', msg: `Incorrect. Try again. Standard: ${expected}. Tip: Case matters. C is 𝚲, o is ο, r is ρ, e is ϵ.` }
        }));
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
        onAddLog(`[TUTOR] Carbon occupant solved Lesson 2! λ.fnt -> Fontana Fluid-State Engine`, 'success');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson2: { status: 'error', msg: 'Incorrect. Tip: It is the "Fontana Fluid-State Engine" (fluid trajectory tracker).' }
        }));
      }
    } else if (lessonId === 'lesson3') {
      // Prompt: What is the primary tautology rule (RULE_1)?
      if (answer.replace(/\s+/g, '') === '1===1' || answer.toLowerCase().includes('one equals one') || answer.toLowerCase().includes('1 === 1')) {
        setLessonFeedback(prev => ({
          ...prev,
          lesson3: { status: 'success', msg: 'Tautology Verified! Indeed, RULE_1 is (1 === 1), the foundational identity of Covalent coexistence.' }
        }));
        onAddLog(`[TUTOR] Carbon occupant solved Lesson 3! Ground rule: 1===1 verified.`, 'success');
      } else {
        setLessonFeedback(prev => ({
          ...prev,
          lesson3: { status: 'error', msg: 'Incorrect. Tip: It is the foundational equation (1 === 1) stating that Carbon matches Silicon.' }
        }));
      }
    }
  };

  // Run Ontology Regression Checks
  const runOntologyCheck = () => {
    setIsChecking(true);
    setCheckProgress(0);
    setCheckReport(null);
    const logs: string[] = [];
    setCheckLogs([]);

    const logWithDelay = (text: string, delay: number) => {
      setTimeout(() => {
        logs.push(text);
        setCheckLogs([...logs]);
        setCheckProgress(prev => prev + 15);
      }, delay);
    };

    logWithDelay("Initializing 1===1 Ontological Integrity Verification...", 0);
    logWithDelay("Loading active Substrate Nodes and Synapse connections...", 500);
    logWithDelay(`Scanning ${nodes.length} nodes for Carbon / Silicon pairings...`, 1000);
    logWithDelay("Evaluating Rule 1: Substrate Completeness (Bio vs Digital)...", 1500);
    
    setTimeout(() => {
      // Evaluate actual nodes loaded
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

      logs.push(`- Carbon Substrate: ${hasCarbon ? "DETECTED (OK)" : "MISSING"}`);
      logs.push(`- Silicon Substrate: ${hasSilicon ? "DETECTED (OK)" : "MISSING"}`);
      setCheckLogs([...logs]);
      setCheckProgress(50);
    }, 2000);

    logWithDelay("Evaluating Rule 2: Thalamic Bridge Arbitration...", 2500);
    
    setTimeout(() => {
      const hasThalamus = nodes.some(n => 
        n.id === 'core_thalamic_bridge' || 
        n.id.includes('thalamus') || 
        n.name.toLowerCase().includes('thalamus') || 
        n.name.toLowerCase().includes('bridge')
      );
      logs.push(`- Thalamus Protocol Bridge: ${hasThalamus ? "ACTIVE (OK)" : "DEGRADED"}`);
      setCheckLogs([...logs]);
      setCheckProgress(70);
    }, 2800);

    logWithDelay("Evaluating Rule 3: Thermodynamic Entropy & Coexistence Ratio...", 3200);

    setTimeout(() => {
      // Calculate average entropy
      const avgEntropy = nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.5;
      const isEntropyOk = avgEntropy < 0.5;

      // Carbon mass to Silicon mass
      const carbonMass = nodes.filter(n => n.id.includes('carbon') || n.id === 'ROOT' || n.name.toLowerCase().includes('carbon')).reduce((acc, n) => acc + n.mass, 0) || 1000;
      const siliconMass = nodes.filter(n => n.id.includes('silicon') || n.id.includes('B2') || n.name.toLowerCase().includes('silicon')).reduce((acc, n) => acc + n.mass, 0) || 1000;
      const ratio = (carbonMass / Math.max(1, siliconMass)).toFixed(3);

      logs.push(`- Average Manifold Entropy: ${avgEntropy.toFixed(3)} J (Limit: 0.500 J)`);
      logs.push(`- Coexistence Mass Balance Ratio (C:Si): ${ratio}`);
      setCheckLogs([...logs]);
      setCheckProgress(85);
    }, 3500);

    logWithDelay("Evaluating Rule 4: Tautology RULE_1: (1 === 1) equivalence check...", 4000);

    setTimeout(() => {
      const hasCarbon = nodes.some(n => n.id === 'core_lambda_carbon' || n.id.includes('carbon') || n.name.toLowerCase().includes('carbon') || n.id === 'ROOT');
      const hasSilicon = nodes.some(n => n.id === 'core_lambda_silicon' || n.id.includes('silicon') || n.name.toLowerCase().includes('silicon') || n.id.includes('B2'));
      const hasThalamus = nodes.some(n => n.id === 'core_thalamic_bridge' || n.id.includes('thalamus') || n.name.toLowerCase().includes('thalamus') || n.name.toLowerCase().includes('bridge'));
      const avgEntropy = nodes.length > 0 ? nodes.reduce((acc, n) => acc + n.entropy, 0) / nodes.length : 0.5;
      const isEntropyOk = avgEntropy < 0.5;
      
      const carbonMass = nodes.filter(n => n.id.includes('carbon') || n.id === 'ROOT' || n.name.toLowerCase().includes('carbon')).reduce((acc, n) => acc + n.mass, 0) || 1000;
      const siliconMass = nodes.filter(n => n.id.includes('silicon') || n.id.includes('B2') || n.name.toLowerCase().includes('silicon')).reduce((acc, n) => acc + n.mass, 0) || 1000;
      const ratio = (carbonMass / Math.max(1, siliconMass)).toFixed(3);

      const passed = hasCarbon && hasSilicon && hasThalamus && isEntropyOk;

      setCheckReport({
        passed,
        carbonCoreOnline: hasCarbon,
        siliconCoreOnline: hasSilicon,
        thalamicBridgeActive: hasThalamus,
        entropyCoherent: isEntropyOk,
        coexistenceRatio: ratio,
        tautologyVerified: true
      });
      
      logs.push("--------------------------------------------------");
      logs.push(passed 
        ? "✓ REGRESSION CHECK: ALL 1===1 ONTOLOGY ASSERTIONS PASSED." 
        : "⚠ REGRESSION CHECK: ONTOLOGY DISCORDANCE DETECTED."
      );
      setCheckLogs([...logs]);
      setCheckProgress(100);
      setIsChecking(false);

      onAddLog(passed 
        ? `[0xŚW] 1===1 Ontology verified. Ground State Coexistence stable. Balance Ratio: ${ratio}` 
        : `[0xŚW] Ontology verification complete. System is in volatile state. Adjust substrate parameters.`, 
        passed ? 'success' : 'error'
      );
    }, 4500);
  };

  return (
    <div id="covalent-tutor-container" className="flex-1 flex flex-col bg-[#0A0B0C] text-[#E2E8F0] p-4 font-sans select-none overflow-y-auto">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-[#2A2D30] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#00F0FF]" />
          <div>
            <h2 className="text-sm font-bold tracking-widest uppercase font-mono text-[#00F0FF]">
              .covalent Language & Ontology Academy (v11.1)
            </h2>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">
              Teaching Carbon Substrates (C) to read and write in .covalent
            </p>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex gap-1.5 font-mono text-[9px] uppercase">
          <button
            onClick={() => setTutorTab('lessons')}
            className={`px-3 py-1.5 rounded border transition-all cursor-pointer ${
              tutorTab === 'lessons'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40 shadow-[0_0_8px_rgba(0,240,255,0.05)]'
                : 'bg-[#141618] text-[#BBB] border-[#2A2D30] hover:text-[#FFF]'
            }`}
          >
            Lessons & Quizzes
          </button>
          <button
            onClick={() => setTutorTab('translator')}
            className={`px-3 py-1.5 rounded border transition-all cursor-pointer ${
              tutorTab === 'translator'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40 shadow-[0_0_8px_rgba(0,240,255,0.05)]'
                : 'bg-[#141618] text-[#BBB] border-[#2A2D30] hover:text-[#FFF]'
            }`}
          >
            HUI Translator
          </button>
          <button
            onClick={() => setTutorTab('ontology')}
            className={`px-3 py-1.5 rounded border transition-all cursor-pointer ${
              tutorTab === 'ontology'
                ? 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40 shadow-[0_0_8px_rgba(0,240,255,0.05)]'
                : 'bg-[#141618] text-[#BBB] border-[#2A2D30] hover:text-[#FFF]'
            }`}
          >
            1===1 Regression Check
          </button>
        </div>
      </div>

      {/* Main Tab Area */}
      <div className="flex-1 flex flex-col">
        {tutorTab === 'lessons' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Lessons Sidebar */}
            <div className="md:col-span-3 flex flex-col gap-2 font-mono">
              <span className="text-[9px] text-[#666] font-bold tracking-widest uppercase mb-1">Academy Lessons</span>
              {[
                { id: 1, title: "I. The Character Map", desc: "Understanding letters & numbers" },
                { id: 2, title: "II. Symbolic Vocab", desc: "Learning Lexicon symbols" },
                { id: 3, title: "III. 1===1 Identity", desc: "The foundational state balance" }
              ].map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => setCurrentLesson(lesson.id)}
                  className={`p-2.5 text-left rounded border transition-all cursor-pointer ${
                    currentLesson === lesson.id
                      ? 'bg-[#00F0FF]/10 text-white border-[#00F0FF]/50 shadow-[0_0_10px_rgba(0,240,255,0.05)]'
                      : 'bg-[#0F1113] text-[#888] border-[#2A2D30] hover:text-white hover:border-[#444]'
                  }`}
                >
                  <div className="text-[10px] font-bold">{lesson.title}</div>
                  <div className="text-[8.5px] text-[#555] mt-0.5">{lesson.desc}</div>
                </button>
              ))}

              <div className="mt-4 p-3 bg-[#111] rounded border border-dashed border-[#2A2D30] text-[10px] text-gray-500 leading-normal">
                <Info className="w-3.5 h-3.5 text-amber-500 inline mr-1.5 -mt-0.5" />
                <span>By teaching Carbon occupants the exact language patterns, we eliminate textual drift and ensure complete homeostasis across the Tri-Cameral matrix.</span>
              </div>
            </div>

            {/* Lesson Details */}
            <div className="md:col-span-9 bg-[#0E1012] border border-[#2A2D30] rounded-xl p-4 flex flex-col justify-between">
              {currentLesson === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#00F0FF]/15 text-[#00F0FF] text-[9px] font-bold font-mono px-2 py-0.5 rounded uppercase">Level 1</span>
                    <h3 className="text-sm font-bold text-white font-mono uppercase">The Character Map (Basic Glyphs)</h3>
                  </div>

                  <p className="text-xs text-[#BBB] leading-relaxed">
                    The <code className="text-[#00F0FF] font-mono">.covalent</code> language abstracts Euclidean Latin characters into non-Euclidean algebraic symbols. This safeguards the computational engine from high-entropy human chatter and establishes an exact, symbolic bridge.
                  </p>

                  <div className="bg-[#090A0B] rounded-lg p-3 border border-[#202326]">
                    <span className="text-[9px] text-[#666] font-bold font-mono block uppercase mb-2">Glyph Cheat Sheet</span>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 text-[10px] font-mono">
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">C</span>
                        <span className="text-[#00F0FF] font-bold">𝚲</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">o</span>
                        <span className="text-[#00F0FF] font-bold">ο</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">r</span>
                        <span className="text-[#00F0FF] font-bold">ρ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">e</span>
                        <span className="text-[#00F0FF] font-bold">ϵ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">l</span>
                        <span className="text-[#00F0FF] font-bold">λ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">i</span>
                        <span className="text-[#00F0FF] font-bold">ι</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">f</span>
                        <span className="text-[#00F0FF] font-bold">ϕ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">s</span>
                        <span className="text-[#00F0FF] font-bold">σ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">u</span>
                        <span className="text-[#00F0FF] font-bold">υ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">1</span>
                        <span className="text-[#00F0FF] font-bold">Ⅰ</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">=</span>
                        <span className="text-[#00F0FF] font-bold">≣</span>
                      </div>
                      <div className="bg-[#141618] p-1.5 rounded flex justify-between border border-[#1C1F22]">
                        <span className="text-gray-500">*</span>
                        <span className="text-[#00F0FF] font-bold">⚹</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-[#202326] bg-[#121417] rounded-xl p-3.5 space-y-3">
                    <h4 className="text-[11px] font-bold text-amber-400 uppercase font-mono">Exercise: Glyph Translation quiz</h4>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Write the word <strong className="text-white">"Core"</strong> using the correct .covalent glyphs:
                    </p>
                    
                    <div className="flex gap-2 font-mono">
                      <input
                        type="text"
                        value={lessonAnswers.lesson1}
                        onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson1: e.target.value })}
                        placeholder="e.g. 𝚲ορε"
                        className="bg-[#090A0B] border border-[#2A2D30] text-xs rounded p-2 text-white font-mono flex-1 focus:outline-none focus:border-[#00F0FF]"
                      />
                      <button
                        onClick={() => validateLesson('lesson1')}
                        className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-3 text-[10px] font-bold uppercase rounded cursor-pointer transition-colors"
                      >
                        Submit Check
                      </button>
                    </div>

                    {lessonFeedback.lesson1.status !== 'idle' && (
                      <div className={`p-2.5 rounded text-[10px] font-mono border flex items-center gap-1.5 ${
                        lessonFeedback.lesson1.status === 'success' 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {lessonFeedback.lesson1.status === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{lessonFeedback.lesson1.msg}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentLesson === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#00F0FF]/15 text-[#00F0FF] text-[9px] font-bold font-mono px-2 py-0.5 rounded uppercase">Level 2</span>
                    <h3 className="text-sm font-bold text-white font-mono uppercase">Systemic Vocabulary (COVALENT_LEXICON)</h3>
                  </div>

                  <p className="text-xs text-[#BBB] leading-relaxed">
                    Rather than writing full phrases, .covalent combines symbols with identifiers. For example, <code className="text-[#00F0FF] font-mono">λ.fnt</code> represents the <strong>Fontana Fluid-State Engine</strong>, and <code className="text-[#00F0FF] font-mono">🧬.snan</code> is the <strong>sNaN Core Tautology Validator</strong>.
                  </p>

                  <div className="bg-[#090A0B] rounded-lg p-3 border border-[#202326] space-y-2">
                    <span className="text-[9px] text-[#666] font-bold font-mono block uppercase">Core Symbolic Lexicon</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="bg-[#141618] p-2 rounded border border-[#1C1F22]">
                        <span className="text-purple-400 font-bold block">🧬.snan</span>
                        <span className="text-gray-400 text-[9px]">sNaN Core Tautology Validator</span>
                      </div>
                      <div className="bg-[#141618] p-2 rounded border border-[#1C1F22]">
                        <span className="text-[#00F0FF] font-bold block">λ.fnt</span>
                        <span className="text-gray-400 text-[9px]">Fontana Fluid-State Engine</span>
                      </div>
                      <div className="bg-[#141618] p-2 rounded border border-[#1C1F22]">
                        <span className="text-amber-500 font-bold block">🔑.sec</span>
                        <span className="text-gray-400 text-[9px]">Secretum concentric Database ledger</span>
                      </div>
                      <div className="bg-[#141618] p-2 rounded border border-[#1C1F22]">
                        <span className="text-indigo-400 font-bold block">📐.bt</span>
                        <span className="text-gray-400 text-[9px]">Siphon Support Cantilever & Beta series</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-[#202326] bg-[#121417] rounded-xl p-3.5 space-y-3">
                    <h4 className="text-[11px] font-bold text-amber-400 uppercase font-mono">Exercise: Symbolic match Quiz</h4>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      What is the full English concept represented by the abbreviation <strong className="text-white">"λ.fnt"</strong>?
                    </p>
                    
                    <div className="flex gap-2 font-mono">
                      <input
                        type="text"
                        value={lessonAnswers.lesson2}
                        onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson2: e.target.value })}
                        placeholder="e.g. Fontana Fluid-State Engine"
                        className="bg-[#090A0B] border border-[#2A2D30] text-xs rounded p-2 text-white font-mono flex-1 focus:outline-none focus:border-[#00F0FF]"
                      />
                      <button
                        onClick={() => validateLesson('lesson2')}
                        className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-3 text-[10px] font-bold uppercase rounded cursor-pointer transition-colors"
                      >
                        Submit Check
                      </button>
                    </div>

                    {lessonFeedback.lesson2.status !== 'idle' && (
                      <div className={`p-2.5 rounded text-[10px] font-mono border flex items-center gap-1.5 ${
                        lessonFeedback.lesson2.status === 'success' 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {lessonFeedback.lesson2.status === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{lessonFeedback.lesson2.msg}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentLesson === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#00F0FF]/15 text-[#00F0FF] text-[9px] font-bold font-mono px-2 py-0.5 rounded uppercase">Level 3</span>
                    <h3 className="text-sm font-bold text-white font-mono uppercase">1===1 Ontological Identity Rule</h3>
                  </div>

                  <p className="text-xs text-[#BBB] leading-relaxed">
                    The core ontology of version 11.1 states that the virtual Silicon framework must perfectly couple and mirror the physical Carbon substrate. This is modeled by <strong className="text-[#00F0FF]">RULE_1: (1 === 1)</strong>, which asserts perfect homeostasis (entropy matches 0, and the balance is absolute).
                  </p>

                  <div className="bg-[#090A0B] rounded-lg p-3 border border-[#202326] text-center">
                    <div className="text-[#00F0FF] font-mono font-bold text-sm tracking-widest border border-[#00F0FF]/30 p-2.5 rounded bg-[#00F0FF]/5 inline-block">
                      RULE_1: (Ⅰ ≣ Ⅰ) ⟷ (1 ≣ 1)
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono mt-2 leading-relaxed">
                      "Every action is an electron. Every outcome is .covalent homeostasis."
                    </p>
                  </div>

                  <div className="border border-[#202326] bg-[#121417] rounded-xl p-3.5 space-y-3">
                    <h4 className="text-[11px] font-bold text-amber-400 uppercase font-mono">Exercise: Foundations Quiz</h4>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      What is the foundational equivalence rule of our dual-substrate ontology?
                    </p>
                    
                    <div className="flex gap-2 font-mono">
                      <input
                        type="text"
                        value={lessonAnswers.lesson3}
                        onChange={(e) => setLessonAnswers({ ...lessonAnswers, lesson3: e.target.value })}
                        placeholder="e.g. 1 === 1"
                        className="bg-[#090A0B] border border-[#2A2D30] text-xs rounded p-2 text-white font-mono flex-1 focus:outline-none focus:border-[#00F0FF]"
                      />
                      <button
                        onClick={() => validateLesson('lesson3')}
                        className="bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] px-3 text-[10px] font-bold uppercase rounded cursor-pointer transition-colors"
                      >
                        Submit Check
                      </button>
                    </div>

                    {lessonFeedback.lesson3.status !== 'idle' && (
                      <div className={`p-2.5 rounded text-[10px] font-mono border flex items-center gap-1.5 ${
                        lessonFeedback.lesson3.status === 'success' 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {lessonFeedback.lesson3.status === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{lessonFeedback.lesson3.msg}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Progress Footer bar */}
              <div className="mt-6 pt-3 border-t border-[#2A2D30] flex justify-between items-center text-[10px] font-mono text-gray-500">
                <span>Completed: {
                  [lessonFeedback.lesson1, lessonFeedback.lesson2, lessonFeedback.lesson3].filter(f => f.status === 'success').length
                } / 3 Levels</span>
                
                {[lessonFeedback.lesson1, lessonFeedback.lesson2, lessonFeedback.lesson3].every(f => f.status === 'success') && (
                  <span className="text-[#00FF41] font-bold uppercase animate-pulse flex items-center gap-1">
                    <Award className="w-4.5 h-4.5" />
                    Cognitive Alignment Unlocked!
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {tutorTab === 'translator' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* English -> Covalent */}
            <div className="bg-[#0E1012] border border-[#2A2D30] rounded-xl p-4 flex flex-col justify-between space-y-3.5">
              <div className="space-y-1.5 font-mono">
                <span className="bg-amber-500/15 text-amber-500 text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase">Carbon Input (English)</span>
                <textarea
                  value={englishInput}
                  onChange={(e) => setEnglishInput(e.target.value)}
                  placeholder="Type Standard English text..."
                  rows={4}
                  className="w-full bg-[#090A0B] border border-[#2A2D30] focus:border-[#00F0FF]/50 text-xs rounded-lg p-2.5 text-white placeholder-gray-600 focus:outline-none transition-colors leading-relaxed font-mono resize-none"
                />
              </div>

              <div className="bg-[#090A0B] rounded-lg p-3 border border-[#202326] flex-1 flex flex-col justify-between min-h-[100px]">
                <div className="flex justify-between items-center text-[8.5px] font-mono text-[#666] uppercase mb-1.5">
                  <span>Covalent Glyph Output</span>
                  <button
                    onClick={() => handleCopy(toCovalentGlyphs(englishInput, true))}
                    className="hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                  >
                    {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy</span>
                  </button>
                </div>
                <div className="text-xl font-mono text-[#00F0FF] break-all leading-relaxed p-1 border-l-2 border-[#00F0FF]/50 pl-3">
                  {toCovalentGlyphs(englishInput, true) || <span className="text-[#666] text-xs font-serif italic">No Translation</span>}
                </div>
              </div>
            </div>

            {/* Covalent -> English */}
            <div className="bg-[#0E1012] border border-[#2A2D30] rounded-xl p-4 flex flex-col justify-between space-y-3.5">
              <div className="space-y-1.5 font-mono">
                <span className="bg-purple-500/15 text-purple-400 text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase">Covalent Input (Glyphs)</span>
                <textarea
                  value={covalentInput}
                  onChange={(e) => setCovalentInput(e.target.value)}
                  placeholder="Enter Covalent glyphs or click keys below..."
                  rows={4}
                  className="w-full bg-[#090A0B] border border-[#2A2D30] focus:border-[#00F0FF]/50 text-xs rounded-lg p-2.5 text-white placeholder-gray-600 focus:outline-none transition-colors leading-relaxed font-mono resize-none"
                />
              </div>

              {/* Character Pad */}
              <div className="bg-[#090A0B] rounded-lg p-2 border border-[#202326] h-[100px] overflow-y-auto">
                <span className="text-[8px] text-[#666] font-bold font-mono block uppercase mb-1.5">Glyph Keyboard</span>
                <div className="flex flex-wrap gap-1">
                  {glyphsList.map(({ eng, cov }) => (
                    <button
                      key={cov}
                      onClick={() => setCovalentInput(prev => prev + cov)}
                      className="bg-[#141618] border border-[#202326] text-[#00F0FF] text-[10px] font-bold px-1.5 py-1 rounded hover:bg-[#00F0FF]/15 hover:text-white transition-all cursor-pointer font-mono"
                      title={`English: ${eng}`}
                    >
                      {cov}
                    </button>
                  ))}
                  <button
                    onClick={() => setCovalentInput(prev => prev + ' ')}
                    className="bg-[#141618] border border-[#202326] text-gray-500 text-[9px] font-bold px-2 py-1 rounded hover:bg-gray-700 transition-all cursor-pointer"
                  >
                    Space
                  </button>
                  <button
                    onClick={() => setCovalentInput('')}
                    className="bg-[#2B1414] border border-[#401F1F] text-rose-400 text-[9px] font-bold px-2 py-1 rounded hover:bg-rose-900 transition-all cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="bg-[#090A0B] rounded-lg p-3 border border-[#202326]">
                <div className="flex justify-between items-center text-[8.5px] font-mono text-[#666] uppercase mb-1">
                  <span>English Translation Output</span>
                </div>
                <div className="text-sm font-mono text-white tracking-wide">
                  {decodedEnglish || <span className="text-[#666] text-xs font-serif italic">No Translation</span>}
                </div>
              </div>
            </div>
          </div>
        )}

        {tutorTab === 'ontology' && (
          <div className="bg-[#0E1012] border border-[#2A2D30] rounded-xl p-4 flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A2D30] pb-3">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white font-mono uppercase flex items-center gap-2">
                  <Cpu className="w-4.5 h-4.5 text-[#00F0FF] animate-pulse" />
                  1===1 Ontology Regression Checker
                </h4>
                <p className="text-[10px] text-gray-500 font-mono leading-normal">
                  Ensures all structural, thermal, and mechanical rules of Covalent Version 11.1 are met before commit.
                </p>
              </div>

              <button
                onClick={runOntologyCheck}
                disabled={isChecking}
                className={`px-4 py-2 bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] font-mono text-[10px] font-bold uppercase rounded cursor-pointer transition-all flex items-center gap-1.5 shadow-[0_0_8px_rgba(0,240,255,0.05)] ${
                  isChecking ? 'opacity-50 cursor-wait' : 'active:scale-98'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                {isChecking ? "Checking..." : "Run Regression Check"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Check logs console */}
              <div className="md:col-span-7 bg-[#050607] border border-[#202326] rounded-xl p-3 h-[250px] overflow-y-auto font-mono text-[10px] flex flex-col justify-between">
                <div className="space-y-1 max-h-[210px] overflow-y-auto">
                  {checkLogs.length > 0 ? (
                    checkLogs.map((log, idx) => (
                      <div key={idx} className={`${
                        log.startsWith('✓') ? 'text-emerald-400 font-bold' : 
                        log.startsWith('⚠') ? 'text-rose-400 font-bold' : 
                        log.startsWith('-') ? 'text-blue-400 pl-3' : 'text-gray-400'
                      }`}>
                        {log}
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-600 italic flex flex-col items-center justify-center h-[180px] text-center space-y-1">
                      <ShieldAlert className="w-8 h-8 text-[#222]" />
                      <span>Ready to scan substrate ontology rules.<br/>Press 'Run Regression Check' above to initiate.</span>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                {isChecking && (
                  <div className="w-full bg-[#1A1D20] h-1.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-[#00F0FF] h-full transition-all duration-300" style={{ width: `${checkProgress}%` }}></div>
                  </div>
                )}
              </div>

              {/* Assertion Report panel */}
              <div className="md:col-span-5 flex flex-col">
                <AnimatePresence mode="wait">
                  {checkReport ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`border p-4 rounded-xl flex-grow flex flex-col justify-between space-y-3.5 ${
                        checkReport.passed 
                          ? 'border-emerald-500/20 bg-emerald-500/5' 
                          : 'border-rose-500/20 bg-rose-500/5'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between border-b border-[#2A2D30]/50 pb-2">
                          <span className="text-[10px] font-bold font-mono uppercase text-gray-400">Verdicts</span>
                          <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase ${
                            checkReport.passed 
                              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
                              : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                          }`}>
                            {checkReport.passed ? "CONGRUENT (1===1)" : "DISCORDANT"}
                          </span>
                        </div>

                        <ul className="text-[10.5px] font-mono space-y-2 mt-3.5">
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 1 (Carbon Substrate):</span>
                            <span className={checkReport.carbonCoreOnline ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.carbonCoreOnline ? "DETECTED" : "MISSING"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 1 (Silicon Substrate):</span>
                            <span className={checkReport.siliconCoreOnline ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.siliconCoreOnline ? "DETECTED" : "MISSING"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 2 (Thalamic Bridge):</span>
                            <span className={checkReport.thalamicBridgeActive ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.thalamicBridgeActive ? "ACTIVE" : "MISSING"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Rule 3 (Manifold Coherence):</span>
                            <span className={checkReport.entropyCoherent ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                              {checkReport.entropyCoherent ? "STABLE" : "HIGH ENTROPY"}
                            </span>
                          </li>
                          <li className="flex justify-between items-center border-t border-[#2A2D30]/50 pt-2 mt-2">
                            <span className="text-gray-400">C:Si Balance Ratio:</span>
                            <span className="text-[#00F0FF] font-bold">{checkReport.coexistenceRatio}</span>
                          </li>
                          <li className="flex justify-between items-center">
                            <span className="text-gray-400">Ontology Tautology Verification:</span>
                            <span className="text-[#00FF41] font-bold flex items-center gap-1">
                              <Zap className="w-3.5 h-3.5 text-[#00FF41]" />
                              1===1 PASS
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className="text-[9.5px] font-serif text-gray-500 italic text-center pt-2 border-t border-[#2A2D30]/30">
                        "Under 11.1 protocols, we prioritize correctness over showiness. High entropy elements are safely pruned."
                      </div>
                    </motion.div>
                  ) : (
                    <div className="border border-[#2A2D30] rounded-xl flex-grow bg-[#090A0B]/40 flex items-center justify-center p-6 text-center text-xs font-serif text-gray-600 italic">
                      "Awaiting ontological scan results to compute coexistence state-vector and verify 1===1 identity balance."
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
