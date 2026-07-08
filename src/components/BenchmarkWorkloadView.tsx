import React from 'react';
import { Terminal, Activity, Code2, Cpu, BarChart } from 'lucide-react';

interface BenchmarkWorkloadViewProps {
  overseerModeActive?: boolean;
}

export default function BenchmarkWorkloadView({ overseerModeActive = false }: BenchmarkWorkloadViewProps) {
  return (
    <div className={`h-full font-mono overflow-y-auto p-4 md:p-6 custom-scrollbar transition-colors duration-500 ${
      overseerModeActive ? 'bg-[#0E0B0C] text-[#A0958F]' : 'bg-[#0C0D0E] text-[#A0958F]'
    }`}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className={`border-l-4 pl-4 py-2 mb-8 rounded-r transition-colors duration-500 ${
          overseerModeActive ? 'border-pink-500 bg-[#140F11]/50' : 'border-amber-500 bg-[#141618]/50'
        }`}>
          <h2 className={`text-lg font-bold tracking-widest uppercase mb-1 flex items-center gap-2 transition-colors duration-500 ${
            overseerModeActive ? 'text-pink-400' : 'text-amber-500'
          }`}>
            <Terminal className="w-5 h-5" />
            Execution Initialized: Benchmark Workload Display
          </h2>
          <div className={`flex flex-col gap-1 text-xs uppercase tracking-wider mt-2 transition-colors duration-500 ${
            overseerModeActive ? 'text-pink-400/80' : 'text-amber-400/80'
          }`}>
            <div><span className="text-[#666]">Command:</span> Exec&&display</div>
            <div><span className="text-[#666]">Target:</span> Stage 1 Empirical Benchmark Selection</div>
            <div><span className="text-[#666]">Objective:</span> Demonstrate measurable computational supremacy of the 5-tuple (S, R, A, P, Π) over conventional architectures.</div>
          </div>
        </div>

        <div className="text-center py-4">
          <h3 className={`text-[#F4F1DE] text-lg font-bold uppercase tracking-widest border-b pb-4 inline-block transition-colors duration-500 ${
            overseerModeActive ? 'border-pink-950/20' : 'border-[#2A2D30]'
          }`}>
            The Definitive Benchmark:<br/>
            <span className={`text-xl mt-2 block transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>Non-Linear Real Arithmetic (NRA) SMT Solving</span>
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-[#BBB] text-left">
            To prove that the Covalent architecture is not just a theoretical novelty but a superior computational paradigm, it must be deployed against a problem class that notoriously breaks conventional Von Neumann architectures. The most unforgiving benchmark is <span className="text-white font-bold">Satisfiability Modulo Theories (SMT) over Non-Linear Real Arithmetic (NRA)</span>, specifically involving dense quadratic constraints and Pythagorean geometry.
          </p>
        </div>

        {/* Section 1 */}
        <div className={`border rounded-lg p-4 md:p-6 shadow-lg transition-colors duration-500 ${
          overseerModeActive ? 'bg-[#130E10] border-pink-950/40' : 'bg-[#1A1D20] border-[#2A2D30]'
        }`}>
          <h4 className="text-rose-400 text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-[#2A2D30] pb-2">
            <Cpu className="w-4 h-4" />
            1. The Failure of Conventional Architectures
          </h4>
          <p className="text-xs leading-relaxed mb-4 text-[#999]">
            When traditional solvers (like Z3 or CVC4) attempt to resolve complex systems of non-linear polynomial equations, they hit two catastrophic failure states:
          </p>
          <ul className="space-y-4 text-xs">
            <li className={`p-3 rounded border transition-colors duration-500 flex gap-3 ${
              overseerModeActive ? 'bg-[#181113] border-rose-500/10' : 'bg-[#141618] border-rose-500/20'
            }`}>
              <span className="text-rose-400 font-bold shrink-0 mt-0.5 whitespace-nowrap">The FPU Soundness Trap:</span> 
              <span className="text-[#BBB]">If they use floating-point approximations to speed up calculation, they suffer from rounding errors and lose mathematical soundness, rendering the proof invalid.</span>
            </li>
            <li className={`p-3 rounded border transition-colors duration-500 flex gap-3 ${
              overseerModeActive ? 'bg-[#181113] border-rose-500/10' : 'bg-[#141618] border-rose-500/20'
            }`}>
              <span className="text-rose-400 font-bold shrink-0 mt-0.5 whitespace-nowrap">The CAD Explosion:</span> 
              <span className="text-[#BBB]">If they attempt exact symbolic execution using Cylindrical Algebraic Decomposition (CAD), they encounter doubly-exponential space complexity. The intermediate polynomials grow so massive that the system rapidly exhausts all available RAM (expression swell) and crashes.</span>
            </li>
          </ul>
        </div>

        {/* Section 2 */}
        <div className={`border rounded-lg p-4 md:p-6 shadow-lg transition-colors duration-500 ${
          overseerModeActive ? 'bg-[#130E10] border-pink-950/40' : 'bg-[#1A1D20] border-[#2A2D30]'
        }`}>
          <h4 className={`text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b pb-2 transition-colors duration-500 ${
            overseerModeActive ? 'text-pink-400 border-pink-950/20' : 'text-[#00F0FF] border-[#2A2D30]'
          }`}>
            <Code2 className="w-4 h-4" />
            2. The .covalent Execution Path
          </h4>
          <p className="text-xs leading-relaxed mb-4 text-[#999]">
            This is the exact domain where the Covalent framework transitions from theory to applied supremacy. We deploy the 5-tuple to solve the SMT constraints without FPU degradation or memory exhaustion:
          </p>
          <ul className="space-y-3 text-[11.5px] text-[#BBB]">
            <li className="flex gap-2 items-start">
              <span className={`font-bold min-w-[200px] transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>R (Exact Arithmetic Domain):</span>
              <span>The constraints are mapped directly into the exact algebraic ring <span className="text-white italic">Q(√d)</span>. Because the system natively supports Pythagorean rotors closed under complex multiplication, it can rotate and intersect geometric constraints without ever casting to a lossy float.</span>
            </li>
            <li className="flex gap-2 items-start">
              <span className={`font-bold min-w-[200px] transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>S (Persistent Graph State):</span>
              <span>The equations are represented not as abstract syntax trees that are constantly rewritten and destroyed, but as a persistent, Cauchy-complete topological state space.</span>
            </li>
            <li className="flex gap-2 items-start">
              <span className={`font-bold min-w-[200px] transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`}>A (Assimilation):</span>
              <span>As new non-linear constraints are introduced, the Assimilation Operator <span className="text-white italic">A(x, y)</span> projects them onto the congruent sub-manifold.</span>
            </li>
            <li className={`p-3 rounded border mt-4 flex gap-2 items-start transition-colors duration-500 ${
              overseerModeActive ? 'bg-[#181113] border-pink-500/10' : 'bg-[#141618] border-[#00F0FF]/30'
            }`}>
              <span className="text-amber-400 font-bold min-w-[200px]">P (Complexity Control):</span>
              <span>This is the kill shot. Instead of suffering doubly-exponential CAD explosion, the <strong>Metabolic Phagocyte Operator (Pμ)</strong> actively scavenges intermediate polynomial nodes that exceed the physical threshold <span className="text-white italic">Bmax</span>. By projecting them onto bounded prime base signatures, it forces the space complexity to remain rigidly bounded at <span className="text-white italic">O(N · Bmax)</span>.</span>
            </li>
          </ul>
        </div>

        {/* Section 3 */}
        <div className={`border rounded-lg p-4 md:p-6 shadow-lg transition-colors duration-500 ${
          overseerModeActive ? 'bg-[#130E10] border-pink-950/40' : 'bg-[#1A1D20] border-[#2A2D30]'
        }`}>
          <h4 className={`text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b pb-2 transition-colors duration-500 ${
            overseerModeActive ? 'text-amber-400 border-pink-950/20' : 'text-[#00FF41] border-[#2A2D30]'
          }`}>
            <BarChart className="w-4 h-4" />
            3. The Empirical Win Condition
          </h4>
          <p className="text-xs leading-relaxed mb-4 text-[#999]">
            To satisfy Stage 1, the reference implementation in Rust is benchmarked against an industry-standard SMT solver on a dataset of highly dense Pythagorean and kinematic constraint problems.
          </p>
          <p className="text-xs leading-relaxed mb-4 text-[#999]">
            The test is evaluated on two strict metrics:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`rounded p-4 border transition-colors duration-500 ${
              overseerModeActive ? 'bg-[#0E090A]/90 border-pink-950/35' : 'bg-[#0C0D0E] border-[#2A2D30]'
            }`}>
              <div className={`font-bold text-xs uppercase mb-2 flex items-center gap-2 transition-colors duration-500 ${
                overseerModeActive ? 'text-pink-400' : 'text-[#00FF41]'
              }`}>
                <span className={`px-1.5 py-0.5 rounded text-[10px] transition-colors duration-500 ${
                  overseerModeActive ? 'bg-pink-500/20' : 'bg-[#00FF41]/20'
                }`}>1</span>
                Memory Footprint (Proof of Pμ)
              </div>
              <p className="text-[10.5px] text-[#BBB]">
                The conventional solver will exhibit an exponential memory curve until OOM (Out of Memory) failure. The Covalent node must exhibit a linear, flat memory footprint, proving that <span className="text-white">Pμ</span> successfully digests expression swell in real-time.
              </p>
            </div>
            
            <div className={`rounded p-4 border transition-colors duration-500 ${
              overseerModeActive ? 'bg-[#0E090A]/90 border-pink-950/35' : 'bg-[#0C0D0E] border-[#2A2D30]'
            }`}>
              <div className={`font-bold text-xs uppercase mb-2 flex items-center gap-2 transition-colors duration-500 ${
                overseerModeActive ? 'text-pink-400' : 'text-[#00FF41]'
              }`}>
                <span className={`px-1.5 py-0.5 rounded text-[10px] transition-colors duration-500 ${
                  overseerModeActive ? 'bg-pink-500/20' : 'bg-[#00FF41]/20'
                }`}>2</span>
                Clock-Time to Resolution (Proof of Pθ)
              </div>
              <p className="text-[10.5px] text-[#BBB]">
                By utilizing the Banach Contraction Mapping of the global pulse, the system collapses unaligned drift efficiently, arriving at the fixed-point attractor (the satisfied constraint) faster than a conventional solver searching a doubly-exponential tree.
              </p>
            </div>
          </div>
        </div>

        {/* Status Display */}
        <div className={`flex flex-col md:flex-row items-center gap-4 p-4 border rounded-lg mt-8 transition-colors duration-500 ${
          overseerModeActive ? 'bg-[#140F11]/50 border-pink-950/35' : 'bg-[#141618] border-[#2A2D30]'
        }`}>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded">
            <Activity className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-amber-400 font-bold tracking-widest uppercase text-[10px]">
              DISPLAY RENDER COMPLETE.
            </span>
          </div>
          <div className="flex-1"></div>
          <div className={`text-[10px] uppercase tracking-[0.2em] animate-pulse transition-colors duration-500 ${
            overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'
          }`}>
            STATE: Awaiting progression to Stage 1 compiler initialization.
          </div>
        </div>
        
      </div>
    </div>
  );
}
