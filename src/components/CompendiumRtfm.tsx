import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  HelpCircle, 
  Target, 
  Sparkles, 
  AlertCircle
} from 'lucide-react';
import { useCovalentLanguage, COVALENT_LEXICON, CONCEPT_SPECIFICATIONS, toCovalentGlyphs } from '../lib/covalent-lang';
import { i18n } from '../lib/i18n';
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

interface CompendiumRtfmProps {
  activeConceptId?: string | null;
  onSelectConcept?: (id: string | null) => void;
}

export default function CompendiumRtfm({ activeConceptId, onSelectConcept }: CompendiumRtfmProps = {}) {
  const { covMode } = useCovalentLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  // Read current active language from localStorage, with support for live-updating
  const [language, setLanguage] = useState<'en' | 'pl' | 'fr' | 'ne'>(() => {
    try {
      const saved = localStorage.getItem('covalent_language');
      return (saved === 'en' || saved === 'pl' || saved === 'fr' || saved === 'ne') ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  // Effect to sync language changes from the rest of the application
  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem('covalent_language');
        if (saved && (saved === 'en' || saved === 'pl' || saved === 'fr' || saved === 'ne')) {
          setLanguage(saved);
        }
      } catch {}
    };

    const interval = setInterval(handleSync, 500);
    return () => clearInterval(interval);
  }, []);

  // Compute entire rich documentation database dynamically using i18n and Lexicon
  const COMPENDIUM_DATA = useMemo<HelpConcept[]>(() => {
    // 1. Map standard high-level i18n panel terms (from i18n.ts)
    const i18nConcepts: HelpConcept[] = Object.entries(i18n[language]?.terms || {}).map(([key, term]) => {
      let category: HelpConcept['category'] = 'Core';
      let uiTargetId = 'covalent-lattice-stage';
      
      if (key === 'neuralCore') {
        category = 'Core';
        uiTargetId = 'panel-identity-registry';
      } else if (key === 'kleinResonator') {
        category = 'Lattice';
        uiTargetId = 'covalent-lattice-stage';
      } else if (key === 'symphonyDeck') {
        category = 'Audio';
        uiTargetId = 'bg-music-deck';
      } else if (key === 'carbonContinuum') {
        category = 'Lattice';
        uiTargetId = 'carbon-continuum-container';
      } else if (key === 'compendiumRtfm') {
        category = 'Core';
        uiTargetId = 'rtfm-compendium-panel';
      } else if (key === 'htmlSandbox') {
        category = 'Core';
        uiTargetId = 'panel-html-sandbox';
      }

      const question = {
        en: `What is the function of the "${term.label}"?`,
        pl: `Jaka jest funkcja elementu "${term.label}"?`,
        fr: `Quelle est la fonction du composant "${term.label}"?`,
        ne: `"${term.label}" को काम के हो?`
      }[language] || `What is the function of the ${term.label}?`;

      const actionRequired = {
        en: "Focus or hover this workspace panel to stream high-dimensional insights.",
        pl: "Najedź lub zafokusuj ten panel roboczy, aby strumieniować wglądy.",
        fr: "Survolez ou concentrez-vous sur ce panneau pour diffuser des aperçus.",
        ne: "अन्तर्दृष्टि स्ट्रिम गर्न यो प्यानलमा होभर वा फोकस गर्नुहोस्।"
      }[language] || "Focus or hover this workspace panel to stream high-dimensional insights.";

      return {
        id: `i18n_${key}`,
        question,
        category,
        elementName: term.label,
        actionRequired,
        covalentTerm: toCovalentGlyphs(term.label, true),
        englishExplanation: term.description,
        covalentExplanation: toCovalentGlyphs(term.description, true),
        uiTargetId
      };
    });

    // 2. Map individual specific tools & functions from the COVALENT_LEXICON
    const lexiconConcepts: HelpConcept[] = Object.entries(COVALENT_LEXICON).map(([key, entry]) => {
      let category: HelpConcept['category'] = 'Core';
      const kLower = key.toLowerCase();
      
      if (kLower.includes('tutor')) category = 'Core';
      else if (kLower.includes('fontana') || kLower.includes('continuum') || kLower.includes('topology') || kLower.includes('mesh')) category = 'Lattice';
      else if (kLower.includes('secretum') || kLower.includes('database') || kLower.includes('query') || kLower.includes('ledger') || kLower.includes('seed')) category = 'Database';
      else if (kLower.includes('snan') || kLower.includes('validator') || kLower.includes('validation') || kLower.includes('register') || kLower.includes('ground') || kLower.includes('status')) category = 'Validator';
      else if (kLower.includes('cantilever') || kLower.includes('gate') || kLower.includes('mass') || kLower.includes('subsidy')) category = 'Cantilever';
      else if (kLower.includes('rotor') || kLower.includes('trigono') || kLower.includes('phase')) category = 'Rotator';
      else if (kLower.includes('audio') || kLower.includes('deck') || kLower.includes('music') || kLower.includes('stream')) category = 'Audio';

      let uiTargetId = 'covalent-lattice-stage';
      if (kLower.includes('tutor')) uiTargetId = 'panel-covalent-tutor';
      else if (kLower.includes('fontana')) uiTargetId = 'panel-fontana-engine';
      else if (kLower.includes('secretum')) uiTargetId = 'panel-secretum-db';
      else if (kLower.includes('snan') || kLower.includes('validator')) uiTargetId = 'panel-snan-validator';
      else if (kLower.includes('cantilever') || kLower.includes('siphon')) uiTargetId = 'panel-siphon-cantilever';
      else if (kLower.includes('trigono') || kLower.includes('rotor')) uiTargetId = 'panel-de-trigono';
      else if (kLower.includes('identity')) uiTargetId = 'panel-identity-registry';
      else if (kLower.includes('seed') || kLower.includes('ledger')) uiTargetId = 'panel-user-seed-ledger';
      else if (kLower.includes('continuum')) uiTargetId = 'carbon-continuum-container';

      const question = {
        en: `How does "${entry.englishLabel}" operate in the system?`,
        pl: `Jak "${entry.englishLabel}" działa w systemie?`,
        fr: `Comment fonctionne "${entry.englishLabel}" dans le système?`,
        ne: `प्रणालीमा "${entry.englishLabel}" ले कसरी काम गर्छ?`
      }[language] || `How does "${entry.englishLabel}" operate in the system?`;

      const spec = CONCEPT_SPECIFICATIONS[key];
      const englishExplanation = spec ? spec.explanation : entry.definition;
      const covalentExplanation = spec 
        ? `Formula: ${spec.formula}\n\n${toCovalentGlyphs(spec.explanation, true)}`
        : toCovalentGlyphs(entry.definition, true);

      return {
        id: `lex_${key.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        question,
        category,
        elementName: entry.englishLabel,
        actionRequired: entry.definition,
        covalentTerm: toCovalentGlyphs(key, true),
        englishExplanation,
        covalentExplanation,
        uiTargetId
      };
    });

    // Merge and unique-filter concepts
    const all = [...i18nConcepts, ...lexiconConcepts];
    const seen = new Set<string>();
    return all.filter(c => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });
  }, [language]);

  const [activeTab, setActiveTab] = useState<'concepts' | 'player'>('concepts');
  const [activeConcept, setActiveConcept] = useState<HelpConcept | null>(null);

  // Auto-select first concept once COMPENDIUM_DATA is fully constructed
  useEffect(() => {
    if (COMPENDIUM_DATA.length > 0 && !activeConcept) {
      setActiveConcept(COMPENDIUM_DATA[0]);
    }
  }, [COMPENDIUM_DATA, activeConcept]);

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
  }, [searchTerm, selectedCategory, COMPENDIUM_DATA]);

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
            RTFM &lt;-&gt; RTFM === 1 // Interactive user&lt;id&gt; Interface Compendium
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

      {/* Tabs */}
      <div className="flex border-b border-[#2A2D30] bg-[#141618]/90 shrink-0">
        <button
          onClick={() => setActiveTab('concepts')}
          className={`px-4 py-2 text-[10px] font-bold uppercase ${activeTab === 'concepts' ? 'text-purple-400 border-b-2 border-purple-500' : 'text-[#666]'}`}
        >
          System Concepts
        </button>
        <button
          onClick={() => setActiveTab('player')}
          className={`px-4 py-2 text-[10px] font-bold uppercase ${activeTab === 'player' ? 'text-purple-400 border-b-2 border-purple-500' : 'text-[#666]'}`}
        >
          Player How-To
        </button>
      </div>

      {activeTab === 'concepts' ? (
        <>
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
        </>
      ) : (
        <div className="flex-1 bg-[#0E1012]/95 overflow-y-auto p-6 space-y-6">
          <h3 className="text-lg font-bold text-white">Player How-To: Master the Lounge</h3>
          <div className="space-y-4 text-[13px] text-[#A0A5AB]">
            <p>Welcome, Carbon Operator. To maximize congruence at Zumas @edge, master these fundamental protocols:</p>
            <div className="space-y-2">
              <h4 className="font-bold text-purple-400">1. Navigating Tabs</h4>
              <p>Switch between the <b>Concepts</b> (Registry) and <b>Player How-To</b> (Guide) tabs to toggle between system reference and operational guidance.</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-purple-400">2. Interaction Basics</h4>
              <p>The Foyer is reactive. Use the terminal terminal-mesh to input commands. The AI nodes (Jakub, Melissa, Aurora) react to rhythmic, spatial, and stochastic inputs. If the system enters an entropy state, look for the visual cues to re-align.</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-bold text-purple-400">3. Kinetic Sync</h4>
              <p>In the Kinetic Lounge, strike keys (Space, F, J) in rhythm with the Silicon Clock to achieve <b>GROOVE</b>. Keep your strikes between 12-30ms of the beat for maximum congruence.</p>
            </div>
          </div>
        </div>
      )}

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
