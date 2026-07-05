const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetMainHUD = `          {/* Coordinates HUD and Continuous Rotation */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 font-mono text-[9px] pointer-events-auto">
            <div className="bg-[#141618]/90 border border-[#2A2D30] p-2 rounded-lg shadow-lg flex flex-col gap-2 w-48 backdrop-blur-md">`;

const replaceMainHUD = `          {/* Coordinates HUD and Continuous Rotation */}
          <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 font-mono text-[9px] pointer-events-auto">
            <div className={\`\${melissaModeActive ? 'bg-[#1C1215]/90 border border-pink-500/20 text-pink-100 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' : 'bg-[#222529]/90 border border-[#3C424A] text-[#E0E0E0]'} p-3 rounded-lg shadow-lg flex flex-col gap-2 w-56 backdrop-blur-md transition-colors duration-700\`}>`;

file = file.replace(targetMainHUD, replaceMainHUD);

const targetButtons = `                {is0xSWMode && (
                   <button 
                     onClick={() => { setIs0xSWMode(false); setAutoZenActive(false); }}
                     className="bg-red-500/20 text-red-400 px-1.5 rounded border border-red-500/40 hover:bg-red-500/40"
                   >
                     EXIT 0xSW
                   </button>
                )}
              </div>`;

const replaceButtons = `                <div className="flex gap-1">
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
                       EXIT 0xSW
                     </button>
                  )}
                </div>
              </div>`;

file = file.replace(targetButtons, replaceButtons);

const targetPauseRot = `              <div className="border-t border-[#3C424A] pt-1 mt-1 flex flex-col gap-1">
                <span className="text-[#888] uppercase tracking-wider text-[7.5px]">Continuous Rotation (rad/s)</span>`;

const replacePauseRot = `              <div className="border-t border-[#3C424A] pt-2 mt-1 flex flex-col gap-1.5">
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
                </div>`;

file = file.replace(targetPauseRot, replacePauseRot);

fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Telemetry updated.");
