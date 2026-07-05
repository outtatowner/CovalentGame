const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const oldTelemetry = \`        {/* Coordinates HUD and Continuous Rotation */}
          <div className={\\\`absolute \${is0xSWMode ? 'top-4' : 'top-12'} left-4 z-10 flex flex-col gap-2 font-mono text-[9px] pointer-events-auto transition-all duration-300\\\`}>
            <div className={\\\`\${melissaModeActive ? 'bg-[#1C1215]/90 border border-pink-500/20 text-pink-100 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' : 'bg-[#222529]/90 border border-[#3C424A] text-[#E0E0E0]'} p-3 rounded-lg shadow-lg flex flex-col gap-2 w-56 backdrop-blur-md transition-colors duration-700\\\`}>
              <div className="flex justify-between items-center border-b border-[#3C424A] pb-1">
                <button 
                  onClick={() => setIsTelemetryOpen(!isTelemetryOpen)}
                  className="text-[#00F0FF] font-bold uppercase tracking-wider hover:text-white flex items-center gap-1"
                >
                  <span>{isTelemetryOpen ? '▼' : '▶'}</span> Telemetry & Nav
                </button>
                <div className="flex gap-1">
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
              </div>
              
              {isTelemetryOpen && (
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
                      ENTER 0xSW MODE
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>\`;

const newTelemetry = \`        {/* Coordinates HUD and Continuous Rotation */}
          <div className={\\\`absolute \${is0xSWMode ? 'top-4' : 'top-12 sm:top-14'} left-4 z-20 flex flex-col gap-2 font-mono text-[9px] pointer-events-auto transition-all duration-300\\\`}>
            {!isTelemetryOpen ? (
              <button
                onClick={() => setIsTelemetryOpen(true)}
                className={\\\`p-2.5 rounded-full border flex items-center justify-center font-mono backdrop-blur-md transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.55)] cursor-pointer \${
                  melissaModeActive 
                    ? 'bg-[#1C1215]/85 border-pink-500/25 text-pink-300 hover:border-pink-500/50'
                    : 'bg-[#1A1D20]/85 border-[#3C424A] text-[#00F0FF] hover:border-[#00F0FF]/40'
                }\\\`}
                title="Open Telemetry"
              >
                <Database className="w-4 h-4 animate-pulse" />
              </button>
            ) : (
              <div className={\\\`\${melissaModeActive ? 'bg-[#1C1215]/90 border border-pink-500/20 text-pink-100 shadow-[inset_0_0_60px_rgba(236,72,153,0.03)]' : 'bg-[#222529]/90 border border-[#3C424A] text-[#E0E0E0]'} p-3 rounded-lg shadow-lg flex flex-col gap-2 w-[calc(100vw-2rem)] sm:w-56 backdrop-blur-md transition-colors duration-700\\\`}>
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
                         EXIT 0xSW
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
                      ENTER 0xSW MODE
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>\`;

file = file.replace(oldTelemetry, newTelemetry);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Telemetry updated to min/max layout");
