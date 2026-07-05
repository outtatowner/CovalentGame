const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

// 1. Update sidebars to hide on 0xSW mode
file = file.replace(
  "fixed inset-y-0 left-0 z-30 w-[85%] sm:w-80 border-r flex flex-col p-4 font-mono overflow-y-auto max-h-full transition-all duration-300\n        ${isStatusOpen ? 'translate-x-0' : '-translate-x-full'}\n        lg:static lg:translate-x-0 lg:w-80 lg:shrink-0\n        ${!isStatusOpen ? 'lg:hidden' : 'lg:flex'}",
  "fixed inset-y-0 left-0 z-30 w-[85%] sm:w-80 border-r flex flex-col p-4 font-mono overflow-y-auto max-h-full transition-all duration-300\n        ${isStatusOpen && !is0xSWMode ? 'translate-x-0' : '-translate-x-full'}\n        lg:static lg:translate-x-0 lg:w-80 lg:shrink-0\n        ${(!isStatusOpen || is0xSWMode) ? 'lg:hidden' : 'lg:flex'}"
);

file = file.replace(
  "fixed inset-y-0 right-0 z-30 w-[85%] sm:w-80 border-l flex flex-col p-4 font-mono overflow-y-auto max-h-full transition-all duration-300\n        ${isConfigOpen ? 'translate-x-0' : 'translate-x-full'}\n        lg:static lg:translate-x-0 lg:w-80 lg:shrink-0\n        ${!isConfigOpen ? 'lg:hidden' : 'lg:flex'}",
  "fixed inset-y-0 right-0 z-30 w-[85%] sm:w-80 border-l flex flex-col p-4 font-mono overflow-y-auto max-h-full transition-all duration-300\n        ${isConfigOpen && !is0xSWMode ? 'translate-x-0' : 'translate-x-full'}\n        lg:static lg:translate-x-0 lg:w-80 lg:shrink-0\n        ${(!isConfigOpen || is0xSWMode) ? 'lg:hidden' : 'lg:flex'}"
);

// 2. Add 0xSW mode button to top bar
file = file.replace(
  "{/* Top bar indicators */}",
  "{/* Top bar indicators */}"
);

const topBarReplacement = `{/* Top bar indicators */}
        <div className={\`absolute top-0 inset-x-0 bg-[#23272C]/85 backdrop-blur border-b border-[#3C424A] p-2 flex justify-between items-center z-10 font-mono \${is0xSWMode ? 'hidden' : ''}\`}>
`;
file = file.replace(
  `{/* Top bar indicators */}
        <div className="absolute top-0 inset-x-0 bg-[#23272C]/85 backdrop-blur border-b border-[#3C424A] p-2 flex justify-between items-center z-10 font-mono">`,
  topBarReplacement
);

// 3. Add coords HUD inside main
const mainContentMarker = `<div 
            ref={containerRef}
            className="relative w-full h-full min-h-0 flex-1 pb-36 md:pb-24 p-2 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"`;

const hudCode = `
          {/* Coordinates HUD and Continuous Rotation */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 font-mono text-[9px] pointer-events-auto">
            <div className="bg-[#141618]/90 border border-[#2A2D30] p-2 rounded-lg shadow-lg flex flex-col gap-2 w-48 backdrop-blur-md">
              <div className="flex justify-between items-center border-b border-[#3C424A] pb-1">
                <span className="text-[#00F0FF] font-bold uppercase tracking-wider">Telemetry & Nav</span>
                {is0xSWMode && (
                   <button 
                     onClick={() => { setIs0xSWMode(false); setAutoZenActive(false); }}
                     className="bg-red-500/20 text-red-400 px-1.5 rounded border border-red-500/40 hover:bg-red-500/40"
                   >
                     EXIT 0xSW
                   </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[#BBB]">
                <span>Scale:</span><span className="text-right">{(scale).toFixed(2)}x</span>
                <span>Pan X/Y:</span><span className="text-right">{panX.toFixed(1)}, {panY.toFixed(1)}</span>
                <span>Angle XY:</span><span className="text-right">{angleXY.toFixed(2)}</span>
                <span>Angle XZ:</span><span className="text-right">{angleXZ.toFixed(2)}</span>
              </div>
              
              <div className="border-t border-[#3C424A] pt-1 mt-1 flex flex-col gap-1">
                <span className="text-[#888] uppercase tracking-wider text-[7.5px]">Continuous Rotation (rad/s)</span>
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
                  ENTER 0xSW MODE
                </button>
              )}
            </div>
          </div>

          <div 
            ref={containerRef}
            className="relative w-full h-full min-h-0 flex-1 pb-36 md:pb-24 p-2 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"`;

file = file.replace(mainContentMarker, hudCode);

fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Updated main UI");
