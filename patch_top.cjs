const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

// Default Telemetry to false
file = file.replace(
  "  const [isTelemetryOpen, setIsTelemetryOpen] = useState<boolean>(true);",
  "  const [isTelemetryOpen, setIsTelemetryOpen] = useState<boolean>(false);"
);

const oldTopBar = \`        {/* Top bar indicators */}
        <div className={\`absolute top-0 inset-x-0 bg-[#23272C]/85 backdrop-blur border-b border-[#3C424A] p-2 flex justify-between items-center z-10 font-mono \${is0xSWMode ? 'hidden' : ''}\`}>

          {/* Toggle status left sidebar button */}
          <button
            onClick={() => setIsStatusOpen(!isStatusOpen)}
            className={\`p-1.5 px-2 rounded border text-[8.5px] font-bold tracking-wider flex items-center gap-1 transition-all uppercase cursor-pointer \${
              isStatusOpen
                ? 'bg-[#00F0FF]/15 border-[#00F0FF]/40 text-[#00F0FF]'
                : 'bg-[#181A1D] border-[#3C424A] text-[#9CA3AF] hover:text-white hover:border-[#555]'
            }\`}
          >
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span className="hidden sm:inline">Status</span>
            <span>{isStatusOpen ? '◀' : '▶'}</span>
          </button>

          <div className="flex flex-col items-center">
            <span className="text-[10px] font-extrabold tracking-widest text-[#E0E0E0] uppercase text-center truncate max-w-[120px] sm:max-w-xs">
              {activePuzzle.name} {melissaModeActive && <span className="text-pink-400 font-extrabold">➔ 0xŚW</span>}
            </span>
            <div className="flex items-center space-x-1.5 text-[7px] mt-0.5 text-[#8A949F]">
              <div className={\`w-1.5 h-1.5 rounded-full \${melissaModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'}\`}></div>
              <span className="uppercase">{projectionMode === '4D_HYPERPERSPECTIVE' ? 'D4 HYPERPERSPECTIVE' : 'D3 ISOMETRIC'}</span>
            </div>
          </div>

          {/* Toggle config right sidebar button */}
          <button
            onClick={() => setIsConfigOpen(!isConfigOpen)}
            className={\`p-1.5 px-2 rounded border text-[8.5px] font-bold tracking-wider flex items-center gap-1 transition-all uppercase cursor-pointer \${
              isConfigOpen
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                : 'bg-[#181A1D] border-[#3C424A] text-[#9CA3AF] hover:text-white hover:border-[#555]'
            }\`}
          >
            <span>{isConfigOpen ? '◀' : '▶'}</span>
            <span className="hidden sm:inline">Config</span>
            <Sliders className="w-3 h-3" />
          </button>
        </div>\`;

const newTopBar = \`        {/* Top bar indicators */}
        <div className={\`absolute top-0 inset-x-0 bg-[#23272C]/85 backdrop-blur border-b border-[#3C424A] p-1.5 sm:p-2 flex justify-between items-center z-10 font-mono \${is0xSWMode ? 'hidden' : ''}\`}>

          {/* Toggle status left sidebar button */}
          <button
            onClick={() => { setIsStatusOpen(!isStatusOpen); setIsConfigOpen(false); }}
            className={\`p-1.5 px-1.5 sm:px-2 rounded border text-[7.5px] sm:text-[8.5px] font-bold tracking-wider flex items-center gap-1 transition-all uppercase cursor-pointer \${
              isStatusOpen
                ? 'bg-[#00F0FF]/15 border-[#00F0FF]/40 text-[#00F0FF]'
                : 'bg-[#181A1D] border-[#3C424A] text-[#9CA3AF] hover:text-white hover:border-[#555]'
            }\`}
          >
            <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-pulse" />
            <span className="hidden sm:inline">Status</span>
            <span>{isStatusOpen ? '◀' : '▶'}</span>
          </button>

          <div className="flex flex-col items-center pointer-events-none mx-2 shrink-0 max-w-[120px] sm:max-w-xs">
            <span className="text-[9px] sm:text-[10px] font-extrabold tracking-widest text-[#E0E0E0] uppercase text-center truncate w-full">
              {activePuzzle.name} {melissaModeActive && <span className="text-pink-400 font-extrabold">➔ 0xŚW</span>}
            </span>
            <div className="flex items-center space-x-1.5 text-[6.5px] sm:text-[7px] mt-0.5 text-[#8A949F]">
              <div className={\`w-1.5 h-1.5 rounded-full \${melissaModeActive ? 'bg-pink-400' : 'bg-[#00F0FF]'}\`}></div>
              <span className="uppercase truncate w-full">{projectionMode === '4D_HYPERPERSPECTIVE' ? 'D4 HYPERPERSPECTIVE' : 'D3 ISOMETRIC'}</span>
            </div>
          </div>

          {/* Toggle config right sidebar button */}
          <button
            onClick={() => { setIsConfigOpen(!isConfigOpen); setIsStatusOpen(false); }}
            className={\`p-1.5 px-1.5 sm:px-2 rounded border text-[7.5px] sm:text-[8.5px] font-bold tracking-wider flex items-center gap-1 transition-all uppercase cursor-pointer \${
              isConfigOpen
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                : 'bg-[#181A1D] border-[#3C424A] text-[#9CA3AF] hover:text-white hover:border-[#555]'
            }\`}
          >
            <span>{isConfigOpen ? '◀' : '▶'}</span>
            <span className="hidden sm:inline">Config</span>
            <Sliders className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          </button>
        </div>\`;

file = file.replace(oldTopBar, newTopBar);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Replaced top bar");
