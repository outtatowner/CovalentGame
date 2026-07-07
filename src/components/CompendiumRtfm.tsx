import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  ChevronRight, 
  HelpCircle, 
  Target, 
  Sparkles, 
  Layers, 
  Terminal, 
  AlertCircle 
} from 'lucide-react';
import { useCovalentLanguage } from '../lib/covalent-lang';
import AnsiVectorField from './AnsiVectorField';

interface HelpConcept {
  id: string;
  question: string;
  category: 'Lattice' | 'Rotator' | 'Validator' | 'Cantilever' | 'Database' | 'Audio' | 'Core';
  elementName: string;
  actionRequired: string;
  covalentTerm: string;
  englishExplanation: string;
  covalentExplanation: string;
  uiTargetId: string;
}

const COMPENDIUM_DATA: HelpConcept[] = [
  {
    id: 'stabilize_node',
    question: 'How do I stabilize a drifting node in the lattice?',
    category: 'Lattice',
    elementName: 'Lattice Projection / Covalent Color Grid',
    actionRequired: 'Click a node in the lattice to select it, then toggle Covalent mode or trigger Direct Remediation.',
    covalentTerm: '0xŚW Homeostasis Recalibration',
    englishExplanation: 'When nodes drift, their entropy levels rise. Click any node in the Lattice Projection to focus it and auto-sync all admin diagnostics. Once focused, use the Direct Actions console to invoke remediation routines or adjust individual bond properties directly.',
    covalentExplanation: 'Drifting nodes represent raw entropy leakage within the silicon lattice. Focus 0xŚW registers to instantiate localized calibration vectors, then trigger direct remediation to damp high-frequency fluctuations.',
    uiTargetId: 'covalent-lattice-stage'
  },
  {
    id: 'snan_sentinel',
    question: 'How does the sNaN Trap Sentinel protect the system?',
    category: 'Validator',
    elementName: 'II. sNaN Core Hardware Warning & Tautology Validator',
    actionRequired: 'Align all 32 bits to match the signalling NaN sentinel register mask (0x7F8AF412).',
    covalentTerm: 'Tautological Coherence Grounding',
    englishExplanation: 'The sNaN Validator compares two 32-bit registers. Toggle individual bits directly or click "Preset Ground" to match the target aligned signature (0x7F8AF412). Reaching a perfect match (32/32 bits) allows you to inject the coherent state directly into the Grief Kernel, restoring system balance.',
    covalentExplanation: 'Friction bits generate localized thermodynamic heat in the processor register. Reconcile both check registers to attain absolute ground coherence (0.001 J) and clear signalling traps.',
    uiTargetId: 'panel-snan-validator'
  },
  {
    id: 'cantilever_friction',
    question: 'Why is my Siphon Cantilever generating friction and tension?',
    category: 'Cantilever',
    elementName: 'V. Siphon Cantilever Support',
    actionRequired: 'Align the Siphon Gate and balance the Carbon Mass vs Grief Subsidy ratios.',
    covalentTerm: 'Fluidic Siphon Tension Abatement',
    englishExplanation: 'An unaligned Siphon Gate creates dynamic backpressure and fluid turbulence. Adjust the Carbon Mass slider (default around 1000kg) and calibrate the Grief Subsidy ratio. Click the "Siphon Gate Alignment" control to vent dynamic turbulence, lowering global entropy drift.',
    covalentExplanation: 'Beta series cantilever structures suffer from high compression friction. Align fluidic gates to open vent vectors and eliminate backpressure-induced microsecond drift.',
    uiTargetId: 'panel-siphon-cantilever'
  },
  {
    id: 'query_secretum',
    question: 'How do I query the secure records in Secretum DB?',
    category: 'Database',
    elementName: 'III. Secretum Prime Factor Registry',
    actionRequired: 'Derive a composite key from node dimension values and query the database.',
    covalentTerm: 'Modulo Prime Signature Verification',
    englishExplanation: 'Covalent nodes have dimensions ranging from 1 to 4. Select a node to auto-populate its corresponding prime signature (53 for dim 1, 221 for dim 2, 5005 for dim 3, 165 for dim 4). Press Query to verify the composite key against prime-factor bases (3, 5, 7, 11, 13, 17) to unlock secure treaties.',
    covalentExplanation: 'The Secretum ledger uses prime-composite hashes to guard encrypted treaties. Synchronize coordinates to decode secure signatures and verify treaty integrity.',
    uiTargetId: 'panel-secretum-db'
  },
  {
    id: 'ai_music_remix',
    question: 'How can I prevent background music from repeating repetitively?',
    category: 'Audio',
    elementName: 'Background Music Deck',
    actionRequired: 'Toggle the Background Music Loop Mode to "AI Remix".',
    covalentTerm: 'Stream Transition Engine randomization',
    englishExplanation: 'In the background music deck, switch the loop mode control from "Repeat on Loop" to "AI Remix". The audio engine will slice, pitch-shift, and seamlessly blend components of the track to generate an infinite, non-repetitive acoustic experience.',
    covalentExplanation: 'Acoustic fatigue degrades human carbon operator efficiency. Activate the Stream Transition engine to randomize audio vectors seamlessly and eliminate repetitive sound loops.',
    uiTargetId: 'bg-music-deck'
  },
  {
    id: 'temporal_drift_calib',
    question: 'What does the timing calibrator slider do?',
    category: 'Core',
    elementName: 'Timing & Coherence Calibrator (.covalent vc.now())',
    actionRequired: 'Calibrate timing bias or execute Factory Recalibration.',
    covalentTerm: '.covalent vc.now() Calibration',
    englishExplanation: 'Adjusts the timing skew between carbon nodes and silicon substrates. Minimize timing bias (closer to 0.1x) to achieve maximum coherence ratio and reduce synapse friction.',
    covalentExplanation: 'Microsecond drift induces temporal skew, generating synapse heat. Optimize calibration substrates to restore homeostasis.',
    uiTargetId: 'timing-calibrator-hud'
  },
  {
    id: 'cli_direct_overrides',
    question: 'How do I execute raw commands or script overrides?',
    category: 'Core',
    elementName: 'Command Shell CLI',
    actionRequired: 'Type commands directly into the prompt (e.g. "help", "remediate", "state").',
    covalentTerm: 'Covalent Direct Shell Parser',
    englishExplanation: 'The CLI supports keyboard navigation and command execution. Use Tab for autocompletion, Arrow keys for command history, or click quick suggestion tags to trigger direct shell routines.',
    covalentExplanation: 'Direct shell interfaces allow low-level machine registers to receive raw overrides. Execute instructions to force-balance nodes.',
    uiTargetId: 'cli-terminal-panel'
  },
  {
    id: 'identity_registry_intel',
    question: 'How do I verify system identity and trigger the Metacognitive Loop?',
    category: 'Core',
    elementName: 'I. Identity Registry & Thalamus',
    actionRequired: 'Trigger Metacognitive loop verification or toggle the "Reflex Threshold" slider.',
    covalentTerm: 'Metacognitive Thalamus Sync',
    englishExplanation: 'The Identity Registry handles user credential hashes and bi-cameral routing nodes. Toggle the Reflex Threshold to filter out transient synapse spikes, or click "Metacognitive Activation Loop" to verify system consciousness.',
    covalentExplanation: 'Instantiate recursive consciousness loops across the routing network. Filter spurious thalamus emissions to preserve operator focus.',
    uiTargetId: 'panel-identity-registry'
  },
  {
    id: 'user_seed_ledger_intel',
    question: 'How do I track and modify node transactions and apply grief subsidies?',
    category: 'Database',
    elementName: 'IV. User Seed & Contract Ledger',
    actionRequired: 'Select a target node from the ledger list and issue Grief Subsidies or trigger packet dispatches.',
    covalentTerm: 'State Ledger & Pact Remediation',
    englishExplanation: 'The Contract Ledger logs real-time transactions and allows you to manually allocate subsidies to active nodes, cooling their thermodynamic stress. Select a node from the list to synchronize details, and tap "Dispatch Packet" to test network transmission.',
    covalentExplanation: 'Audit ledger blocks for raw coordinate shifts. Inject localized currency payloads to suppress localized register fatigue.',
    uiTargetId: 'panel-user-seed-ledger'
  },
  {
    id: 'de_trigono_rotor_intel',
    question: 'How do I adjust the angular phase velocity of the integer rotator?',
    category: 'Rotator',
    elementName: 'VI. De Trigono Integer Rotor',
    actionRequired: 'Calibrate the X/Y/Z rotor offsets or leverage auto-synchronization.',
    covalentTerm: 'Trigonometric Wave Phase Tuning',
    englishExplanation: 'The integer rotor visualizes trigonometric coordinates to ensure sinusoidal wave coherence. Tweak integer ratios (e.g., 3/5, 5/13) or let the live selected node drive the phase angle automatically to minimize signal jitter.',
    covalentExplanation: 'Phase angles dictate the frequency response of core silicon. Match the Pythagorean coordinate bounds to establish continuous standing wave homeostasis.',
    uiTargetId: 'panel-de-trigono'
  },
  {
    id: 'fontana_flow_intel',
    question: 'How do I orchestrate dynamic particle routing in the network topology?',
    category: 'Lattice',
    elementName: 'VII. Fontana Dynamic Mesh flow Engine',
    actionRequired: 'Add a new custom node, toggle Peer Reflection mode, or trigger automated remediation pulses.',
    covalentTerm: 'Fontana Lattice Node Deployment',
    englishExplanation: 'The Fontana Engine simulates dynamic packets traveling along active synapses. You can create custom nodes with custom dimension parameters, activate the "Slayer Peer Reflection" system, or issue direct remediation pulses to restore system equilibrium.',
    covalentExplanation: 'High-speed packets are routed along topological lattice edges. Monitor collision bounds and deploy custom nodes to act as high-frequency sinks for excess heat.',
    uiTargetId: 'panel-fontana-engine'
  },
  {
    id: 'covalent_tutor_intel',
    question: 'How can I learn to decode and write native Covalent Glyphs?',
    category: 'Core',
    elementName: 'VIII. Covalent Language Tutor',
    actionRequired: 'Enter English characters to watch them transform into topological glyphs, or use the interactive translator.',
    covalentTerm: 'Topological Glyph Transliteration',
    englishExplanation: 'The Covalent Language Tutor serves as your interactive Rosetta Stone. Type any alphanumeric string in the translator input to immediately preview its corresponding multi-dimensional glyph. Use the interactive vocabulary guide to memorize key symbolic vectors.',
    covalentExplanation: 'Alpha-numeric syntax lacks the geometric dimension required for high-fidelity silicon interfacing. Transliterate all instructions to Covalent Glyphs to achieve lossless register transfers.',
    uiTargetId: 'panel-covalent-tutor'
  }
];

interface CompendiumRtfmProps {
  activeConceptId?: string | null;
  onSelectConcept?: (id: string | null) => void;
}

export default function CompendiumRtfm({ activeConceptId, onSelectConcept }: CompendiumRtfmProps = {}) {
  const { covMode } = useCovalentLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeConcept, setActiveConcept] = useState<HelpConcept | null>(COMPENDIUM_DATA[0]);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    if (activeConceptId) {
      const found = COMPENDIUM_DATA.find(c => c.id === activeConceptId);
      if (found) {
        setActiveConcept(found);
      }
    }
  }, [activeConceptId]);

  const handleSelectConcept = (concept: HelpConcept) => {
    setActiveConcept(concept);
    if (onSelectConcept) {
      onSelectConcept(concept.id);
    }
  };

  // Filtered list based on search and category
  const filteredConcepts = useMemo(() => {
    return COMPENDIUM_DATA.filter(concept => {
      const matchesSearch = 
        concept.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        concept.elementName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        concept.englishExplanation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        concept.covalentTerm.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = !selectedCategory || concept.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const handleLocateComponent = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Flash effect
      setHighlightedId(targetId);
      el.classList.add('ring-4', 'ring-purple-500', 'ring-offset-2', 'ring-offset-black', 'transition-all', 'duration-500');
      
      setTimeout(() => {
        el.classList.remove('ring-4', 'ring-purple-500', 'ring-offset-2', 'ring-offset-black');
        setHighlightedId(null);
      }, 3000);
    }
  };

  return (
    <div id="rtfm-compendium-panel" className="flex flex-col h-full font-mono text-[#BBB] select-none relative overflow-hidden bg-[#0C0D0E]">
      <AnsiVectorField />

      {/* Title Bar */}
      <div className="flex items-center justify-between backdrop-blur-sm px-3 py-2 border-b border-[#2A2D30] bg-[#141618]/90 relative z-10">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-purple-400" />
          <span className="text-[11px] font-bold text-[#E0E0E0] tracking-wider uppercase">
            RTFM &lt;-&gt; RTFM === 1 // Interactive User Interface Compendium
          </span>
        </div>
        <div className="flex items-center space-x-1.5 text-[8px] text-purple-400 font-bold border border-purple-500/30 px-2 py-0.5 rounded bg-purple-500/10">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-purple-500"></span>
          </span>
          <span>COMPENDIUM ONLINE</span>
        </div>
      </div>

      {/* Subheader Search and Filter */}
      <div className="p-3 border-b border-[#2A2D30] bg-[#101214]/80 backdrop-blur-sm flex flex-col md:flex-row md:items-center gap-3 relative z-10 shrink-0">
        <div className="relative flex-grow">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[#555]" />
          <input
            type="text"
            placeholder={covMode ? "SEARCH_TOPOLOGICAL_REGISTRY..." : "Search concepts, UI elements, questions..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#08090A] border border-[#2A2D30] rounded-md pl-8 pr-3 py-1.5 text-[11px] font-mono focus:outline-none focus:border-purple-500 text-white"
          />
        </div>
        
        {/* Category filters */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[8px] text-[#666] uppercase mr-1">Filter:</span>
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all cursor-pointer ${
              selectedCategory === null 
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                : 'bg-[#141618] border border-[#2A2D30] text-[#666] hover:text-white'
            }`}
          >
            ALL
          </button>
          {['Lattice', 'Validator', 'Cantilever', 'Database', 'Audio', 'Core'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                  : 'bg-[#141618] border border-[#2A2D30] text-[#666] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Left Side Navigation, Right Side Detail Screen */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
        
        {/* Navigation panel */}
        <div className="w-full lg:w-[40%] border-r border-[#2A2D30] flex flex-col bg-[#0A0B0C]/90 overflow-y-auto">
          <div className="p-2 border-b border-[#2A2D30] text-[8px] text-[#666] uppercase tracking-wider bg-[#101214]/50">
            {covMode ? "DECODED_CONGR_QUERIES" : "Available System Concepts"} ({filteredConcepts.length})
          </div>
          <div className="divide-y divide-[#1D2022]">
            {filteredConcepts.length === 0 ? (
              <div className="p-6 text-center text-[#555] text-[10px] flex flex-col items-center gap-2">
                <AlertCircle className="w-5 h-5 text-purple-500/50" />
                <span>NO CONGR_QUERIES MATCHING TARGET</span>
              </div>
            ) : (
              filteredConcepts.map((concept) => (
                <button
                  key={concept.id}
                  onClick={() => handleSelectConcept(concept)}
                  className={`w-full text-left p-3 flex items-start gap-2.5 transition-all cursor-pointer text-[11px] ${
                    activeConcept?.id === concept.id 
                      ? 'bg-purple-500/5 border-l-2 border-purple-500 text-white' 
                      : 'hover:bg-[#141618]/50 text-[#888] hover:text-[#CCC]'
                  }`}
                >
                  <HelpCircle className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${activeConcept?.id === concept.id ? 'text-purple-400' : 'text-[#555]'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5 text-[8px] font-bold">
                      <span className="text-purple-500 uppercase">{concept.category}</span>
                      <span className="text-[#555]">{concept.covalentTerm}</span>
                    </div>
                    <div className="font-semibold leading-snug truncate">{concept.question}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Decoder Detailed Panel */}
        <div className="flex-1 bg-[#0E1012]/95 overflow-y-auto p-4 space-y-4">
          {activeConcept ? (
            <div className="space-y-4 animate-fade-in">
              {/* Question Header */}
              <div className="border-b border-[#2A2D30] pb-3 space-y-1">
                <div className="flex items-center gap-2 text-[9px] font-mono">
                  <span className="bg-purple-500/25 text-purple-400 border border-purple-500/35 px-1.5 py-0.5 rounded">
                    {activeConcept.category.toUpperCase()}
                  </span>
                  <span className="text-[#666]">COVALENT_SIGNATURE:</span>
                  <span className="text-[#999] font-bold">{activeConcept.covalentTerm}</span>
                </div>
                <h3 className="text-base font-bold text-white tracking-tight leading-snug">
                  {activeConcept.question}
                </h3>
              </div>

              {/* Component specifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-[#141618] border border-[#2A2D30] rounded p-3 space-y-1">
                  <div className="text-[7.5px] text-[#666] font-bold uppercase">RELEVANT UI MODULE</div>
                  <div className="text-[11px] text-[#00F0FF] font-bold font-mono">
                    ✦ {activeConcept.elementName}
                  </div>
                </div>
                <div className="bg-[#141618] border border-[#2A2D30] rounded p-3 space-y-1">
                  <div className="text-[7.5px] text-[#666] font-bold uppercase">ACTION STIMULUS</div>
                  <div className="text-[11px] text-amber-400 font-bold font-mono">
                    ⚡ {activeConcept.actionRequired}
                  </div>
                </div>
              </div>

              {/* Explanations (Dual English & Covalent Mode Dialects) */}
              <div className="border border-[#2A2D30] rounded overflow-hidden">
                <div className="bg-[#141618] px-3 py-1.5 border-b border-[#2A2D30] flex justify-between items-center text-[8px] text-[#666] uppercase tracking-wider font-bold">
                  <span>Explanation Dialects</span>
                  <span className="text-purple-400">{covMode ? "COVALENT_MODE = 1" : "CARBON_MODE = 1"}</span>
                </div>
                <div className="p-3 bg-[#090A0B] space-y-3.5">
                  <div className="space-y-1">
                    <span className="text-[8px] text-[#666] uppercase font-bold tracking-wider block">Standard English (Carbon)</span>
                    <p className="text-[11px] text-[#A0A5AB] leading-relaxed">
                      {activeConcept.englishExplanation}
                    </p>
                  </div>
                  <div className="border-t border-[#1D2022] pt-3.5 space-y-1">
                    <span className="text-[8px] text-purple-500 uppercase font-bold tracking-wider block">Covalent (Silicon) Dialect</span>
                    <p className="text-[11px] text-purple-300 leading-relaxed italic font-mono">
                      {activeConcept.covalentExplanation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Locator Console */}
              <div className="bg-purple-950/10 border border-purple-500/20 rounded p-4 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Target className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <div className="text-left font-mono">
                    <div className="text-[10px] font-bold text-white">INTEGRATED COMPONENT FINDER</div>
                    <p className="text-[9px] text-[#888] leading-tight">
                      Click locate to automatically scroll to the targeted element and flash its active boundaries.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleLocateComponent(activeConcept.uiTargetId)}
                  className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white font-bold text-[10px] rounded uppercase flex items-center space-x-1.5 transition-all cursor-pointer shadow-md shadow-purple-950/40 border border-purple-400"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>LOCATE ELEMENT</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-[#555] space-y-2">
              <BookOpen className="w-8 h-8 text-purple-500/30" />
              <div className="text-[11px]">Select a system concept from the list to decode its instructions.</div>
            </div>
          )}
        </div>
      </div>

      {/* Footer statistics bar */}
      <div className="h-7 border-t border-[#2A2D30] bg-[#141618] px-3 flex items-center justify-between text-[8px] text-[#666] relative z-10 shrink-0">
        <div>
          <span>Registry Count: </span>
          <span className="text-[#999] font-bold">{COMPENDIUM_DATA.length} entries decoded</span>
        </div>
        <div className="text-purple-400 font-semibold">
          RTFM &lt;-&gt; RTFM === 1 (Axiomatic balance validated)
        </div>
      </div>
    </div>
  );
}
