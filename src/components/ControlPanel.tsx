import { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Gauge, Database, Play, Pause, AlertTriangle, Zap, Sigma } from 'lucide-react';
import { SystemTelemetry, BetaStep } from '../types';
import CovalentIcon from './CovalentIcon';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface ControlPanelProps {
  telemetry: SystemTelemetry;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onInjectEntropy: () => void;
  systemSpeed: number;
  onUpdateSystemSpeed: (val: number) => void;
}

export default function ControlPanel({
  telemetry,
  isPlaying,
  onTogglePlay,
  onInjectEntropy,
  systemSpeed,
  onUpdateSystemSpeed,
}: ControlPanelProps) {
  const { covMode } = useCovalentLanguage();
  const [activeTab, setActiveTab] = useState<'metrics' | 'beta'>('metrics');

  const betaSteps: BetaStep[] = [
    { step: 0, beta1: 0.0000000, beta2: 0.0000000, beta3: 0.0000000, beta4: 0.0000000 },
    { step: 1, beta1: 2.7182800, beta2: 0.0000000, beta3: 0.0000000, beta4: 0.0000000 },
    { step: 2, beta1: 3.1428571, beta2: 0.0000000, beta3: 0.0000000, beta4: 0.0000000 },
    { step: 3, beta1: 5.8611371, beta2: 2.1561933, beta3: 5.2990505, beta4: 5.2990505 },
    { step: 4, beta1: 9.0039943, beta2: 2.8649073, beta3: 8.7260444, beta4: 10.8822377 },
    { step: 5, beta1: 14.8651314, beta2: 2.5362197, beta3: 11.5402140, beta4: 14.4051213 },
    { step: 6, beta1: 23.8691257, beta2: 2.6509486, beta3: 17.5160800, beta4: 20.0522997 },
    { step: 7, beta1: 38.7342571, beta2: 2.6057124, beta3: 26.4748381, beta4: 29.1257867 },
    { step: 8, beta1: 62.6033829, beta2: 2.6227765, beta3: 41.3570337, beta4: 43.9627461 },
    { step: 9, beta1: 101.3376400, beta2: 2.6162278, beta3: 65.2196107, beta4: 67.8423872 },
    { step: 10, beta1: 163.9410229, beta2: 2.6187247, beta3: 103.9563647, beta4: 106.5725925 },
    { step: 11, beta1: 265.2786629, beta2: 2.6177703, beta3: 166.5587931, beta4: 169.1775178 },
    { step: 12, beta1: 429.2196857, beta2: 2.6181347, beta3: 267.8967976, beta4: 270.5145679 },
    { step: 13, beta1: 694.4983486, beta2: 2.6179955, beta3: 431.8376812, beta4: 434.4558160 },
    { step: 14, beta1: 1123.7180340, beta2: 2.6180487, beta3: 697.1163973, beta4: 699.7343928 },
    { step: 15, beta1: 1818.2163830, beta2: 2.6180284, beta3: 1126.3360630, beta4: 1128.9541110 },
    { step: 16, beta1: 2941.9344170, beta2: 2.6180361, beta3: 1820.8344190, beta4: 1823.4524470 },
    { step: 17, beta1: 4760.1508000, beta2: 2.6180332, beta3: 2944.5524500, beta4: 2947.1704860 },
    { step: 18, beta1: 7702.0852170, beta2: 2.6180343, beta3: 4762.7688340, beta4: 4765.3868670 },
  ];

  return (
    <div id="control-panel-container" className="flex flex-col h-full bg-[#141618] border-b border-[#2A2D30] p-3">
      {/* Tab Navigation */}
      <div id="control-tabs" className="flex items-center justify-between border-b border-[#2A2D30] pb-2 mb-2">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-2 py-1 text-[10px] font-mono font-bold tracking-wider rounded uppercase transition-all cursor-pointer ${
              activeTab === 'metrics'
                ? 'bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#00F0FF]'
                : 'text-[#666] hover:text-[#BBB]'
            }`}
          >
            {covMode ? "Φ_TELEM" : "TELEMETRY"}
          </button>
          <button
            onClick={() => setActiveTab('beta')}
            className={`px-2 py-1 text-[10px] font-mono font-bold tracking-wider rounded uppercase transition-all cursor-pointer ${
              activeTab === 'beta'
                ? 'bg-[#FFD700]/10 border border-[#FFD700]/30 text-[#FFD700]'
                : 'text-[#666] hover:text-[#BBB]'
            }`}
          >
            {covMode ? "β_SEQ" : "BETA SEQ"}
          </button>
        </div>

        <div className="flex items-center space-x-2">
          {/* Play/Pause Simulator */}
          <button
            onClick={onTogglePlay}
            className="p-1 text-[#666] hover:text-[#E0E0E0] bg-[#0C0D0E] border border-[#2A2D30] rounded transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#00F0FF]" /> : <Play className="w-3.5 h-3.5 text-[#00FF41]" />}
          </button>
        </div>
      </div>

      {activeTab === 'metrics' ? (
        <div id="telemetry-tab-content" className="space-y-3 flex-1 flex flex-col justify-between">
          {/* Core Metrics Grids */}
          <div className="grid grid-cols-2 gap-2">
            {/* System Integrity */}
            <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] space-y-1">
              <div className="flex items-center justify-between text-[#666] text-[9px] font-mono uppercase">
                <span>{covMode ? "Φ_INT" : "INTEGRITY"}</span>
                <Gauge className="w-3.5 h-3.5 text-[#00FF41]" />
              </div>
              <div className="text-base font-bold font-mono tracking-tight text-[#E0E0E0]">
                {telemetry.systemIntegrity.toFixed(1)}%
              </div>
              <div className="w-full bg-[#141618] h-1 overflow-hidden border border-[#2A2D30]">
                <div
                  className={`h-full rounded-sm transition-all duration-500 ${
                    telemetry.systemIntegrity > 80 ? 'bg-[#00FF41]' : telemetry.systemIntegrity > 50 ? 'bg-[#FFD700]' : 'bg-[#FF3131]'
                  }`}
                  style={{ width: `${telemetry.systemIntegrity}%` }}
                ></div>
              </div>
            </div>

            {/* System Entropy */}
            <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] space-y-1">
              <div className="flex items-center justify-between text-[#666] text-[9px] font-mono uppercase">
                <span>{covMode ? "E_LOSS" : "ENTROPY"}</span>
                <AlertTriangle className={`w-3.5 h-3.5 ${telemetry.systemEntropy > 0.4 ? 'text-[#FFD700] animate-pulse' : 'text-[#666]'}`} />
              </div>
              <div className="text-base font-bold font-mono tracking-tight text-[#E0E0E0]">
                {(telemetry.systemEntropy * 100).toFixed(1)}%
              </div>
              <div className="w-full bg-[#141618] h-1 overflow-hidden border border-[#2A2D30]">
                <div
                  className="h-full bg-[#FFD700] rounded-sm transition-all duration-500"
                  style={{ width: `${telemetry.systemEntropy * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Active Synaptic Links */}
            <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] space-y-0.5">
              <div className="text-[#666] text-[9px] font-mono uppercase">{covMode ? "SYNAP_QTY" : "SYNAPSES"}</div>
              <div className="text-base font-bold font-mono tracking-tight text-[#00F0FF]">
                {telemetry.activeSynapses}
              </div>
              <div className="text-[8px] text-[#666] font-mono uppercase">
                {covMode ? "INT_S_LINKS" : "ACTIVE LINKS"}
              </div>
            </div>

            {/* Asynchronous Stream Queues */}
            <div className="p-2 bg-[#0C0D0E] border border-[#2A2D30] space-y-0.5">
              <div className="text-[#666] text-[9px] font-mono uppercase">{covMode ? "STREAM_QTY" : "STREAMS"}</div>
              <div className="text-base font-bold font-mono tracking-tight text-[#FFD700]">
                {telemetry.activeStreams}
              </div>
              <div className="text-[8px] text-[#666] font-mono uppercase">
                {covMode ? "FNT_PIPES" : "ACTIVE PIPES"}
              </div>
            </div>
          </div>

          {/* Engine Speed Control */}
          <div className="space-y-1 p-2 bg-[#222529] border border-[#3C424A]">
            <div className="flex items-center justify-between text-[9px] font-mono text-[#9CA3AF] uppercase">
              <span>{covMode ? "DISP_LATENCY" : "DISPATCH DELAY"}</span>
              <span className="text-[#00F0FF] font-bold">
                {systemSpeed >= 1000 ? `${(systemSpeed / 1000).toFixed(1)}s` : `${systemSpeed}ms`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="1"
              value={(() => {
                const cadences = [60, 250, 1000, 2000, 3000, 5000];
                const idx = cadences.indexOf(systemSpeed);
                return idx !== -1 ? idx : 0;
              })()}
              onChange={(e) => {
                const cadences = [60, 250, 1000, 2000, 3000, 5000];
                onUpdateSystemSpeed(cadences[Number(e.target.value)]);
              }}
              className="w-full accent-[#00F0FF] h-1 bg-[#3C424A] rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex items-center justify-between text-[7px] text-[#9CA3AF] font-mono leading-none">
              <span>60ms (FAST)</span>
              <span>5s (DEEP)</span>
            </div>
          </div>

          {/* Random Entropy Inject Button */}
          <div className="pt-1">
            <button
              onClick={onInjectEntropy}
              className="w-full flex items-center justify-center space-x-2 px-3 py-1 text-[10px] font-bold bg-[#FF3131]/10 border border-[#FF3131]/30 hover:bg-[#FF3131]/20 text-[#FF3131] transition-all cursor-pointer font-mono"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="tracking-wider uppercase">
                {covMode ? "⚠ [INJECT_CHAOS]" : "⚠ INJECT ENTROPY DRIFT"}
              </span>
            </button>
          </div>
        </div>
      ) : (
        /* Beta Sequences Detailed Analysis Grid */
        <div id="beta-tab-content" className="flex-1 overflow-hidden flex flex-col">
          <div className="flex items-center space-x-1.5 text-[9px] text-[#888] font-mono border-b border-[#2A2D30] pb-1.5 mb-1.5">
            <Sigma className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span>
              {covMode ? "CONVERGENCE (β2 → φ² ≈ 2.618)" : "BETA GOLDEN RATIO CONVERGENCE"}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[220px] border border-[#2A2D30] font-mono text-[9px] text-[#BBB]">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#0F1113] text-[#666] text-[8px] sticky top-0 uppercase border-b border-[#2A2D30]">
                  <th className="py-0.5 px-1.5 text-left">{covMode ? "STP" : "STEP"}</th>
                  <th className="py-0.5 px-1.5 text-right">β1</th>
                  <th className="py-0.5 px-1.5 text-right">β2</th>
                  <th className="py-0.5 px-1.5 text-right">β3</th>
                  <th className="py-0.5 px-1.5 text-right">β4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D30]">
                {betaSteps.map((row) => (
                  <tr
                    key={row.step}
                    className={`hover:bg-[#1A1D20] transition-colors ${
                      row.step === 18 ? 'bg-[#FFD700]/5 text-[#FFD700]' : ''
                    }`}
                  >
                    <td className="py-0.5 px-1.5 font-bold text-[#666]">{row.step}</td>
                    <td className="py-0.5 px-1.5 text-right text-[#888]">{row.beta1.toFixed(3)}</td>
                    <td className={`py-0.5 px-1.5 text-right font-bold ${
                      row.step >= 8 ? 'text-[#00F0FF]' : 'text-[#888]'
                    }`}>
                      {row.beta2.toFixed(5)}
                    </td>
                    <td className="py-0.5 px-1.5 text-right text-[#888]">{row.beta3.toFixed(3)}</td>
                    <td className="py-0.5 px-1.5 text-right text-[#888]">{row.beta4.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[8px] text-[#666] leading-tight font-mono mt-1">
            {covMode ? "CONVERGENCE MINIMIZES TOPOLOGICAL SHEAR" : "CONVERGENCE REDUCES NET TOPOLOGICAL SHEAR"}
          </p>
        </div>
      )}
    </div>
  );
}
