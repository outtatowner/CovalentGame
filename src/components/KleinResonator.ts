export interface CovalentSegment {
  id: string;
  name: string;
  colorId: number;
  vertices: { x: number; y: number; z: number; w: number }[];
  simulationNodeTarget: string;
}

export interface HighComplexityPuzzle {
  id: string;
  name: string;
  description: string;
  entropyWeight: string;
  segments: CovalentSegment[];
  targetNodes: string[];
  tensionField?: any[];
  musicalCadence?: { baseSpeed: number; multiplier: number };
  musicTrack?: number[];
  isOverseerMode?: boolean;
}

// Procedural generator that yields the exact 930 facets of the Recursive Klein Resonator
const generateKleinResonatorSegments = (): CovalentSegment[] => {
  const segments: CovalentSegment[] = [];
  const layersCount = 15;
  const sectorsCount = 62;
  const colors = [3, 8, 6, 1];

  for (let l = 0; l < layersCount; l++) {
    const innerR = l * 45;
    const outerR = (l + 1) * 45;
    const isEvenLayer = l % 2 === 0;
    const nodeTarget = isEvenLayer ? 'core_lambda_carbon' : 'core_lambda_silicon';

    for (let s = 0; s < sectorsCount; s++) {
      const a1 = (s * 2 * Math.PI) / sectorsCount;
      const a2 = ((s + 1) * 2 * Math.PI) / sectorsCount;
      const u = (s + 0.5) * (2 * Math.PI / sectorsCount);

      // Parametric coordinates for Z & W hyper-dimensions
      const zInner = 30 * Math.cos(u);
      const wInner = 30 * Math.sin(u);
      const zOuter = 60.75 * Math.cos(u);
      const wOuter = 60.75 * Math.sin(u);

      const v1 = {
        x: innerR * Math.cos(a1),
        y: innerR * Math.sin(a1),
        z: zInner,
        w: wInner
      };
      const v2 = {
        x: outerR * Math.cos(a1),
        y: outerR * Math.sin(a1),
        z: zOuter,
        w: wOuter
      };
      const v3 = {
        x: outerR * Math.cos(a2),
        y: outerR * Math.sin(a2),
        z: zOuter,
        w: wOuter
      };
      const v4 = {
        x: innerR * Math.cos(a2),
        y: innerR * Math.sin(a2),
        z: zInner,
        w: wInner
      };

      // Periodic coloring alignment sequence [3, 8, 6, 1] shifted per layer
      const colorId = colors[(s + l) % 4];

      segments.push({
        id: `custom_gemini_p_1783282604461_l${l}_s${s}`,
        name: `Hyper-Projection Facet [L:${l + 1} S:${s + 1}]`,
        colorId,
        vertices: [v1, v2, v3, v4],
        simulationNodeTarget: nodeTarget
      });
    }
  }

  return segments;
};

export const RECURSIVE_KLEIN_RESONATOR: HighComplexityPuzzle = {
  id: "gemini_p_1783282604461",
  name: "RECURSIVE KLEIN RESONATOR",
  description: "A procedurally projected 4D klein_bottle manifold. Calibrated under idle mode and optimized for extreme cognitive homeostasis. Self-reflection parity verified.",
  entropyWeight: "ΔS = -13.36 J/K (D4 Hybrid)",
  segments: generateKleinResonatorSegments(),
  targetNodes: ["core_lambda_carbon", "core_lambda_silicon"],
  tensionField: [
    {
      source: "core_lambda_carbon",
      target: "core_lambda_silicon",
      tension: 0.80,
      stableTension: 0.15,
      vector: "C-SI [1===1 RESONANCE]",
      factum: "Perfect 1===1 stabilized connection. Carbon biological substrates bind with silicon logic cells to yield minimal residual entropy."
    }
  ],
  musicalCadence: { baseSpeed: 250, multiplier: 1.0 },
  musicTrack: [264.00, 316.80, 396.00, 528.00, 639.00],
  isOverseerMode: false
};
