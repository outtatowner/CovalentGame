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
