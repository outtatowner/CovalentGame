const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentColor.tsx', 'utf-8');

const langSwitcherCode = `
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
`;

// Remove from HUD
code = code.replace(langSwitcherCode, '');

// Insert to Top Bar right side
const topBarRight = `          {/* Right side buttons container */}
          <div className="flex items-center gap-1.5">`;

const langTopBarCode = `          {/* Right side buttons container */}
          <div className="flex items-center gap-1.5">
            {/* Language Switcher */}
            <div className="hidden sm:flex items-center bg-[#181A1D]/80 p-0.5 rounded border border-[#2A2D30] shadow-inner">
              <span className="text-[7.5px] text-[#666] font-bold uppercase px-1.5">{i18n[currentLanguage].ui.lang}</span>
              <button
                onClick={() => {
                  setCurrentLanguage('en');
                  onAddLog("[i18n] System localization adjusted to: English Standard.", "system");
                }}
                className={\`px-2 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                  currentLanguage === 'en'
                    ? 'bg-amber-400/20 text-amber-400 font-black'
                    : 'text-[#777] hover:text-[#BBB]'
                }\`}
              >
                EN
              </button>
              <button
                onClick={() => {
                  setCurrentLanguage('pl');
                  onAddLog("[i18n] System localization adjusted to: Melissa_0xŚW Polski Dialect.", "special");
                }}
                className={\`px-2 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                  currentLanguage === 'pl'
                    ? 'bg-amber-400/20 text-amber-400 font-black'
                    : 'text-[#777] hover:text-[#BBB]'
                }\`}
              >
                PL
              </button>
              <button
                onClick={() => {
                  setCurrentLanguage('fr');
                  onAddLog("[i18n] System localization adjusted to: Français Standard.", "system");
                }}
                className={\`px-2 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                  currentLanguage === 'fr'
                    ? 'bg-amber-400/20 text-amber-400 font-black'
                    : 'text-[#777] hover:text-[#BBB]'
                }\`}
              >
                FR
              </button>
              <button
                onClick={() => {
                  setCurrentLanguage('ne');
                  onAddLog("[i18n] System localization adjusted to: Nepali Standard.", "system");
                }}
                className={\`px-2 py-0.5 rounded text-[7px] font-bold cursor-pointer transition-all \${
                  currentLanguage === 'ne'
                    ? 'bg-amber-400/20 text-amber-400 font-black'
                    : 'text-[#777] hover:text-[#BBB]'
                }\`}
              >
                NE
              </button>
            </div>
`;
code = code.replace(topBarRight, langTopBarCode);
fs.writeFileSync('src/components/CovalentColor.tsx', code);
