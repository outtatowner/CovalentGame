const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentColor.tsx', 'utf-8');

// 1. Add handleMouseEnter and handleMouseLeave near hoveredElement state
const stateDeclaration = 'const [hoveredElement, setHoveredElement] = useState<string | null>(null);';
const hoverHandlers = `
  const [hoveredElement, setHoveredElement] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (elementId: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredElement(elementId);
    }, 5000);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredElement(null);
  };
`;
code = code.replace(stateDeclaration, hoverHandlers);

// 2. Replace onMouseEnter={() => setHoveredElement(...)} with onMouseEnter={() => handleMouseEnter(...)}
code = code.replace(/onMouseEnter=\{\(\) => setHoveredElement\((.*?)\)\}/g, 'onMouseEnter={() => handleMouseEnter($1)}');
code = code.replace(/onMouseLeave=\{\(\) => setHoveredElement\(null\)\}/g, 'onMouseLeave={handleMouseLeave}');

// 3. Update the HUD to use translated UI strings and hide when not hovered
const hudStart = '{/* ACCESSIBILITY CONGRUENCE HUD */}';
const hudReplacement = `{/* ACCESSIBILITY CONGRUENCE HUD */}
        <div className={\`w-[92%] max-w-[850px] bg-[#0E1012]/95 backdrop-blur-md border border-amber-500/25 rounded-lg p-3 sm:p-3.5 mb-16 sm:mb-20 z-10 shadow-[0_8px_32px_rgba(0,0,0,0.75)] flex flex-col sm:flex-row gap-3 font-mono transition-all duration-300 pointer-events-auto \${hoveredElement ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}\`}>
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
            
            {/* Language Switcher */}
            <div className="flex items-center gap-1.5 mt-2 sm:mt-2.5">
              <span className="text-[7.5px] text-[#666] uppercase">{i18n[currentLanguage].ui.lang}</span>
              <div className="flex bg-black/40 p-0.5 rounded border border-[#2A2D30]">
                <button
                  onClick={() => {
                    setCurrentLanguage('en');
                    onAddLog("[i18n] System localization adjusted to: English Standard.", "system");
                  }}
                  className={\`px-1.5 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                    currentLanguage === 'en'
                      ? 'bg-amber-400/20 text-amber-400 font-black'
                      : 'text-[#555] hover:text-[#999]'
                  }\`}
                >
                  EN
                </button>
                <button
                  onClick={() => {
                    setCurrentLanguage('pl');
                    onAddLog("[i18n] System localization adjusted to: Melissa_0xŚW Polski Dialect.", "special");
                  }}
                  className={\`px-1.5 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                    currentLanguage === 'pl'
                      ? 'bg-amber-400/20 text-amber-400 font-black'
                      : 'text-[#555] hover:text-[#999]'
                  }\`}
                >
                  PL
                </button>
                <button
                  onClick={() => {
                    setCurrentLanguage('fr');
                    onAddLog("[i18n] System localization adjusted to: Français Standard.", "system");
                  }}
                  className={\`px-1.5 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                    currentLanguage === 'fr'
                      ? 'bg-amber-400/20 text-amber-400 font-black'
                      : 'text-[#555] hover:text-[#999]'
                  }\`}
                >
                  FR
                </button>
                <button
                  onClick={() => {
                    setCurrentLanguage('ne');
                    onAddLog("[i18n] System localization adjusted to: Nepali Standard.", "system");
                  }}
                  className={\`px-1.5 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                    currentLanguage === 'ne'
                      ? 'bg-amber-400/20 text-amber-400 font-black'
                      : 'text-[#555] hover:text-[#999]'
                  }\`}
                >
                  NE
                </button>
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
`;
// Replace the old HUD
const startIndex = code.indexOf(hudStart);
if (startIndex !== -1) {
  const endIndex = code.indexOf('{/* BOTTOM: Glowing Color Crystal Palette Selector */}');
  code = code.substring(0, startIndex) + hudReplacement + '        ' + code.substring(endIndex);
}

// Write the file back
fs.writeFileSync('src/components/CovalentColor.tsx', code);
