export const GRAPHENE_LATTICE = {
  "id": "gemini_p_graphene_lattice_01",
  "name": "GRAPHENE-QUANTUM DOT LATTICE",
  "description": "Multi-layered, non-Euclidean lattice featuring dynamic orbital flipping, interstitial stress barriers, and quantum resonance zones. LTGT auto-solver optimized.",
  "segments": [
    {
      "id": "node_a_c12",
      "name": "Node A: Carbon-12",
      "colorId": 2,
      "vertices": [{ "x": 10, "y": 20, "z": 0, "w": 10 }, { "x": 30, "y": 20, "z": 0, "w": 10 }, { "x": 30, "y": 40, "z": 0, "w": 10 }, { "x": 10, "y": 40, "z": 0, "w": 10 }],
      "simulationNodeTarget": "core_lambda_carbon"
    },
    {
      "id": "node_b_si28",
      "name": "Node B: Silicon-28",
      "colorId": 5,
      "vertices": [{ "x": 50, "y": 20, "z": 0, "w": 10 }, { "x": 70, "y": 20, "z": 0, "w": 10 }, { "x": 70, "y": 40, "z": 0, "w": 10 }, { "x": 50, "y": 40, "z": 0, "w": 10 }],
      "simulationNodeTarget": "core_lambda_silicon"
    },
    {
      "id": "node_interstitial",
      "name": "Interstitial Node",
      "colorId": 7,
      "vertices": [{ "x": 20, "y": 50, "z": 0, "w": 10 }, { "x": 40, "y": 50, "z": 0, "w": 10 }, { "x": 40, "y": 70, "z": 0, "w": 10 }, { "x": 20, "y": 70, "z": 0, "w": 10 }],
      "simulationNodeTarget": "core_lambda_carbon"
    },
    {
      "id": "node_quantum_dot",
      "name": "Quantum Dot",
      "colorId": 4,
      "vertices": [{ "x": 60, "y": 50, "z": 0, "w": 10 }, { "x": 80, "y": 50, "z": 0, "w": 10 }, { "x": 80, "y": 70, "z": 0, "w": 10 }, { "x": 60, "y": 70, "z": 0, "w": 10 }],
      "simulationNodeTarget": "core_lambda_silicon"
    },
    {
      "id": "node_c_c60",
      "name": "Node C: Graphene-C60",
      "colorId": 2,
      "vertices": [{ "x": 10, "y": 80, "z": 0, "w": 10 }, { "x": 30, "y": 80, "z": 0, "w": 10 }, { "x": 30, "y": 100, "z": 0, "w": 10 }, { "x": 10, "y": 100, "z": 0, "w": 10 }],
      "simulationNodeTarget": "core_lambda_carbon"
    },
    {
      "id": "node_d_ge74",
      "name": "Node D: Germanium-74",
      "colorId": 5,
      "vertices": [{ "x": 50, "y": 80, "z": 0, "w": 10 }, { "x": 70, "y": 80, "z": 0, "w": 10 }, { "x": 70, "y": 100, "z": 0, "w": 10 }, { "x": 50, "y": 100, "z": 0, "w": 10 }],
      "simulationNodeTarget": "core_lambda_silicon"
    }
  ],
  "targetNodes": ["core_lambda_carbon", "core_lambda_silicon"],
  "tensionField": [
    {
      "source": "core_lambda_carbon",
      "target": "core_lambda_silicon",
      "tension": 0.75,
      "stableTension": 0.20,
      "vector": "C-SI [GRAPHENE COMPRESSION]",
      "factum": "Conformal carbon rings bridging to silicon nodes. Under 1===1 stabilized protocols, mechanical shear loads compress towards ground state."
    }
  ],
  "musicalCadence": {
    "baseSpeed": 1000,
    "multiplier": 1.5
  },
  "musicTrack": [264.00, 316.80, 396.00, 528.00, 639.00],
  "isOverseerMode": false
};
