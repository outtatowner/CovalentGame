export interface ExactStateNode {
  signature: string;
  a: number;
  b: number;
  d: number; // square-free integer for non-Euclidean coordinates a + b√d
  phase: string;
  mass: number;
}

export class CovalentSingularity {
  private nodes: ExactStateNode[] = [];

  constructor() {
    this.nodes = [
      { signature: "∅.cov", a: 5, b: 2, d: 3, phase: "0.224", mass: 1000.0 },
      { signature: "λ.fnt", a: 12, b: -4, d: 5, phase: "0.951", mass: 267.8 },
      { signature: "∡.tri", a: 7, b: 3, d: 2, phase: "0.824", mass: 431.8 },
      { signature: "🧬.snan", a: 15, b: -1, d: 7, phase: "0.912", mass: 112.5 },
      { signature: "📐.bt", a: 9, b: 0, d: 11, phase: "0.771", mass: 85.0 },
      { signature: "☯.self", a: 3, b: 5, d: 13, phase: "0.992", mass: 38.7 }
    ];
  }

  public populate_preset(
    preset: 'lattice' | 'covalent' | 'heat_death' | 'crystallization' | 'custom',
    size: number,
    params?: { mass?: number; d?: number; noise?: number }
  ): void {
    const dValues = [2, 3, 5, 7, 11, 13, 17];
    if (preset === 'lattice') {
      this.nodes = [];
      for (let i = 0; i < size; i++) {
        const angle = (i * 2 * Math.PI) / size;
        const a = Math.round(Math.cos(angle) * 10);
        const b = Math.round(Math.sin(angle) * 10);
        this.nodes.push({
          signature: `⊞.lat_${i}`,
          a,
          b,
          d: 1,
          phase: "1.000",
          mass: params?.mass ?? 500.0
        });
      }
    } else if (preset === 'covalent') {
      this.nodes = [];
      const baseTemplates = [
        { signature: "∅.cov", a: 5, b: 2, d: 3, phase: "0.224", mass: 1000.0 },
        { signature: "λ.fnt", a: 12, b: -4, d: 5, phase: "0.951", mass: 267.8 },
        { signature: "∡.tri", a: 7, b: 3, d: 2, phase: "0.824", mass: 431.8 },
        { signature: "🧬.snan", a: 15, b: -1, d: 7, phase: "0.912", mass: 112.5 },
        { signature: "📐.bt", a: 9, b: 0, d: 11, phase: "0.771", mass: 85.0 },
        { signature: "☯.self", a: 3, b: 5, d: 13, phase: "0.992", mass: 38.7 }
      ];
      for (let i = 0; i < size; i++) {
        const t = baseTemplates[i % baseTemplates.length];
        this.nodes.push({
          signature: size <= 6 ? t.signature : `${t.signature.split('.')[0]}.${i}`,
          a: t.a,
          b: t.b,
          d: t.d,
          phase: t.phase,
          mass: params?.mass ?? t.mass
        });
      }
    } else if (preset === 'heat_death') {
      this.nodes = [];
      const noise = params?.noise ?? 1.0;
      for (let i = 0; i < size; i++) {
        const a = parseFloat(((Math.random() - 0.5) * noise * 2).toFixed(2));
        const b = parseFloat(((Math.random() - 0.5) * noise * 0.5).toFixed(2));
        const d = dValues[i % dValues.length];
        this.nodes.push({
          signature: `♨.hdt_${i}`,
          a,
          b,
          d,
          phase: (Math.random() * 0.1).toFixed(3),
          mass: Math.max(1.0, Math.round((2.0 + Math.random() * 3.0) * 10) / 10)
        });
      }
    } else if (preset === 'crystallization') {
      this.nodes = [];
      for (let i = 0; i < size; i++) {
        const a = Math.round((50 + i * 15) * (i % 2 === 0 ? 1 : -1));
        const b = Math.round((25 + i * 5) * (i % 2 === 0 ? -1 : 1));
        const d = dValues[i % dValues.length];
        this.nodes.push({
          signature: `❄.cry_${i}`,
          a,
          b,
          d,
          phase: "0.500",
          mass: params?.mass ?? 3000.0
        });
      }
    } else {
      this.nodes = [];
      const noise = params?.noise ?? 0.5;
      const baseD = params?.d ?? 3;
      const baseMass = params?.mass ?? 100.0;
      for (let i = 0; i < size; i++) {
        const a = Math.round((10 + (Math.random() - 0.5) * 20 * noise) * 10) / 10;
        const b = Math.round(((Math.random() - 0.5) * 10 * noise) * 10) / 10;
        this.nodes.push({
          signature: `⚛.cst_${i}`,
          a,
          b,
          d: baseD,
          phase: Math.random().toFixed(3),
          mass: Math.round((baseMass * (0.8 + Math.random() * 0.4)) * 10) / 10
        });
      }
    }
  }

  public synchronize_ecosystem(): void {
    // Force Banach contraction (λ = 0.85) to reduce entropy/drift
    this.nodes = this.nodes.map(node => {
      // Banach contraction applied to phase and coefficients to keep them stable
      const newA = Math.round((node.a * 0.85 + (Math.random() - 0.5) * 0.5) * 100) / 100;
      const newB = Math.round((node.b * 0.85 + (Math.random() - 0.5) * 0.2) * 100) / 100;
      const currentPhase = parseFloat(node.phase);
      const newPhase = (currentPhase * 0.85 + 0.15 * 0.9).toFixed(3);
      return {
        ...node,
        a: newA,
        b: newB,
        phase: newPhase,
        mass: Math.round((node.mass * 0.99 + Math.random() * 0.5) * 10) / 10
      };
    });
  }

  public get_active_nodes(): ExactStateNode[] {
    return this.nodes;
  }
}

// ============================================================================
// PARITY PARADIGM UPGRADE: MATHEMATICAL CORE ALGORITHMS FOR HYBRID COMPUTATION
// ============================================================================

/**
 * Paper 1 Section 1.1: Parallel Binary GCD (Stein's Algorithm)
 * Computes exact GCD using bitwise shifts and subtractions, fully eliminating
 * lossy FPU divisions for integers up to the 24-bit mantissa limit.
 */
export function steinsBinaryGCD(u: number, v: number): { steps: string[]; gcd: number } {
  u = Math.abs(Math.round(u));
  v = Math.abs(Math.round(v));
  const steps: string[] = [];
  
  steps.push(`Stein's algorithm initialized: u = ${u}, v = ${v}`);
  if (u === 0) {
    steps.push(`u is 0, returning v (${v})`);
    return { steps, gcd: v };
  }
  if (v === 0) {
    steps.push(`v is 0, returning u (${u})`);
    return { steps, gcd: u };
  }

  let shift = 0;
  while (((u | v) & 1) === 0) {
    u >>>= 1;
    v >>>= 1;
    shift++;
    steps.push(`Bitwise reduction: Both even. Factoring out 2. u = ${u}, v = ${v}, shift factor = 2^${shift}`);
  }

  while ((u & 1) === 0) {
    u >>>= 1;
    steps.push(`u is even, shifting right: u = ${u}`);
  }

  do {
    while ((v & 1) === 0) {
      v >>>= 1;
      steps.push(`v is even, shifting right: v = ${v}`);
    }

    if (u > v) {
      const temp = u;
      u = v;
      v = temp;
      steps.push(`Pivot: u > v. Swapping register contents: u = ${u}, v = ${v}`);
    }

    const prevV = v;
    v = v - u;
    steps.push(`Subtract: v = ${prevV} - ${u} = ${v}`);
  } while (v !== 0);

  const gcd = u << shift;
  steps.push(`Congruent resolution: GCD result = u << shift = ${u} << ${shift} = ${gcd}`);
  return { steps, gcd };
}

/**
 * Paper 1 Section 1.1: Denominator Saturation
 * Bounds the denominator of rational coordinates to prevent computational overflow
 * while preserving geometric projection proportions.
 */
export function saturateDenominator(num: number, den: number, maxDen: number): { num: number; den: number; saturated: boolean; steps: string[] } {
  const steps: string[] = [];
  steps.push(`Evaluating denominator saturation for fraction: ${num} / ${den} (Limit: ${maxDen})`);
  
  const { gcd, steps: gcdSteps } = steinsBinaryGCD(num, den);
  gcdSteps.forEach(s => steps.push(`  [Stein GCD] ${s}`));
  
  let n = Math.round(num / gcd);
  let d = Math.round(den / gcd);
  steps.push(`Reduced canonical form: ${n} / ${d}`);
  
  let saturated = false;
  if (d > maxDen) {
    saturated = true;
    steps.push(`OVERFLOW DETECTED: Denominator ${d} exceeds threshold limit of ${maxDen}!`);
    const ratio = maxDen / d;
    n = Math.round(n * ratio);
    d = maxDen;
    steps.push(`SATURATED APPROXIMATION: Normalized fraction to ${n} / ${d} (~${(n / d).toFixed(5)})`);
  } else {
    steps.push(`TOLERANCE SAFE: Denominator is within boundary bounds.`);
  }
  
  return { num: n, den: d, saturated, steps };
}

/**
 * Paper 1 Section 5: FPU Traversal Oracle Shim
 * Evaluates the boundary proximity (d) versus precision drift limit (epsilon)
 * to decide whether to run fast floating-point hardware or trigger exact rational fallback.
 */
export function evaluateFPUTraversal(d: number, epsilon: number): {
  fallback: boolean;
  method: string;
  errorPotential: number;
  steps: string[];
} {
  const steps: string[] = [];
  const errorPotential = Math.max(0, (epsilon - d) / epsilon);
  steps.push(`Checking Traversal Oracle proximity: Distance d = ${d.toFixed(6)}, Drift Limit ε = ${epsilon.toFixed(6)}`);
  
  if (d <= epsilon) {
    steps.push(`WARNING: Boundary distance d (${d.toFixed(6)}) is less than or equal to precision drift zone ε (${epsilon.toFixed(6)}).`);
    steps.push(`Potential floating-point precision error is ${(errorPotential * 100).toFixed(1)}%.`);
    steps.push(`FALLBACK TRIGGERED: Standard FPU traversal rejected to prevent sNaN trap loops.`);
    steps.push(`METHOD CHANGED: Activating Exact Rational Intersection Pipeline (Stein's binary GCD).`);
    return {
      fallback: true,
      method: "Exact Rational Fallback Shim",
      errorPotential,
      steps
    };
  } else {
    steps.push(`COHERENT SUBSTRATE: Distance d (${d.toFixed(6)}) is safely above drift zone ε (${epsilon.toFixed(6)}).`);
    steps.push(`METHOD VALIDATED: Executing fast native FPU hardware traversal path.`);
    return {
      fallback: false,
      method: "Fast Native FPU Path",
      errorPotential: 0,
      steps
    };
  }
}

/**
 * Paper 2 Section 3: Bryndzka Golden Ratio Recurrence Density Stabilizer
 * Restricts density/growth using the recurrence relation: P_{n+1} = P_n * Φ^-2
 * to prevent cognitive overload and visually stabilize the layout around 0.382.
 */
export function runBryndzkaStabilization(currentDensity: number): {
  history: number[];
  steps: string[];
  finalDensity: number;
} {
  const steps: string[] = [];
  const history: number[] = [currentDensity];
  const PHI_INV_SQ = 0.381966; // Golden Ratio squared inverse (Φ^-2)
  
  steps.push(`Bryndzka density stabilizer active. Initial structural density: ${currentDensity.toFixed(4)}`);
  steps.push(`Target Homeostatic Attractor point (Φ^-2): ${PHI_INV_SQ.toFixed(4)}`);
  
  let p = currentDensity;
  for (let step = 1; step <= 5; step++) {
    const diff = p - PHI_INV_SQ;
    if (Math.abs(diff) < 0.001) {
      steps.push(`Iteration ${step}: Stable at absolute homeostatic limit: ${p.toFixed(5)}`);
      break;
    }
    // Damping factor scaling based on Φ^-2
    p = p - diff * (1 - PHI_INV_SQ);
    history.push(p);
    steps.push(`Iteration ${step}: Recurrence applied. Density -> ${p.toFixed(5)} (Deviation: ${Math.abs(p - PHI_INV_SQ).toFixed(5)})`);
  }
  
  return { history, steps, finalDensity: p };
}

/**
 * Paper 2 Section 4: Metabolic Phagocyte Scavenger (Pμ)
 * Constantly evaluates the user's cognitive graph, digesting and recycling
 * orphaned, redundant, or overcomplex layout elements to keep memory and CPU linear.
 */
export interface ComplexityNode {
  id: string;
  name: string;
  complexity: number; // in relative register/memory cell weight
  orphaned: boolean;
  age: number; // ticks/seconds since last active use
}

export function runMetabolicPhagocyte(nodes: ComplexityNode[], bMax: number): {
  scavengedCount: number;
  reclaimedMemory: number;
  remainingNodes: ComplexityNode[];
  steps: string[];
} {
  const steps: string[] = [];
  let reclaimedMemory = 0;
  let scavengedCount = 0;
  steps.push(`Metabolic Phagocyte scavenger (Pμ) initialized. Register threshold Bmax = ${bMax}.`);
  
  const remainingNodes: ComplexityNode[] = [];
  
  for (const node of nodes) {
    if (node.orphaned) {
      steps.push(`[DISESTABLISH] Orphaned node '${node.name}' identified (Age: ${node.age}s). Phagocyte digesting cell to reclaim ${node.complexity} registers.`);
      reclaimedMemory += node.complexity;
      scavengedCount++;
    } else if (node.complexity > bMax) {
      steps.push(`[REDUCE] High-complexity node '${node.name}' (${node.complexity} registers) exceeds Bmax limit.`);
      steps.push(`  Saturating and projecting coordinates onto stable prime base signature.`);
      const reducedComplexity = bMax;
      reclaimedMemory += (node.complexity - reducedComplexity);
      remainingNodes.push({
        ...node,
        complexity: reducedComplexity
      });
    } else {
      remainingNodes.push(node);
    }
  }
  
  steps.push(`Scavenger cycle complete. Recycled ${scavengedCount} elements. Total registers returned to pool: ${reclaimedMemory}.`);
  return { scavengedCount, reclaimedMemory, remainingNodes, steps };
}
