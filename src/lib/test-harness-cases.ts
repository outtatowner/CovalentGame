export interface TestHarnessCase {
  id: string;
  name: string;
  description: string;
  targetUI?: string;
  parameters: {
    preset: 'lattice' | 'covalent' | 'heat_death' | 'crystallization' | 'custom';
    nodeSize: number;
    customMass: number;
    customD: number;
    customNoise: number;
  };
}

export const TEST_HARNESS_CASES: TestHarnessCase[] = [
  {
    id: "tc_lattice_display",
    name: "🧊 Lattice Display Baseline Test",
    description: "Verify real-time multi-dimensional lattice rendering and cell coloration parity.",
    targetUI: "lattice",
    parameters: {
      preset: 'lattice',
      nodeSize: 12,
      customMass: 1000,
      customD: 3,
      customNoise: 0.0
    }
  },
  {
    id: "tc_lattice_projection",
    name: "📐 Lattice Projection Alignment Test",
    description: "Test hyperperspective projection across six 4D planes (XY, XZ, YZ, XW, YW, ZW) under standard orbit.",
    targetUI: "projection",
    parameters: {
      preset: 'custom',
      nodeSize: 8,
      customMass: 500,
      customD: 5,
      customNoise: 0.1
    }
  },
  {
    id: "tc_carbon_hui",
    name: "🧬 Carbon HUI Connection Sync Test",
    description: "Validate deep cognitive reflection telemetry and node synchronization inside Carbon HUI Engine.",
    targetUI: "carbon",
    parameters: {
      preset: 'covalent',
      nodeSize: 6,
      customMass: 350,
      customD: 7,
      customNoise: 0.15
    }
  },
  {
    id: "tc_wasm_harness",
    name: "💻 WASM Real-Time Contraction Test",
    description: "Run real-time exact state node updates using compiled WASM under high clock rate.",
    targetUI: "wasm",
    parameters: {
      preset: 'covalent',
      nodeSize: 6,
      customMass: 500,
      customD: 3,
      customNoise: 0.25
    }
  },
  {
    id: "tc_command_shell",
    name: "🐚 Command Shell CLI Parser Test",
    description: "Execute interactive shell validation and command dispatch registers.",
    targetUI: "terminal",
    parameters: {
      preset: 'custom',
      nodeSize: 11,
      customMass: 450,
      customD: 11,
      customNoise: 0.2
    }
  },
  {
    id: "tc_benchmark_workloads",
    name: "📄 SMT Non-Linear Real Arithmetic Test",
    description: "Simulate SMT non-linear real arithmetic solver benchmarks with flat linear memory limits.",
    targetUI: "benchmark",
    parameters: {
      preset: 'crystallization',
      nodeSize: 18,
      customMass: 1500,
      customD: 2,
      customNoise: 0.0
    }
  },
  {
    id: "tc_identity_registry",
    name: "🛡️ Thalamus Identity Registry Test",
    description: "Perform identity verification check and metacognitive feedback loop authentication for OPERATOR OVERSEER.",
    targetUI: "IdentityRegistry",
    parameters: {
      preset: 'custom',
      nodeSize: 7,
      customMass: 400,
      customD: 13,
      customNoise: 0.05
    }
  },
  {
    id: "tc_snan_validator",
    name: "👾 sNaN Hardware Resonance Stress Test",
    description: "Stress test sNaN Core Hardware Warning registers using maximum prime dimension alignment.",
    targetUI: "SNaNValidator",
    parameters: {
      preset: 'custom',
      nodeSize: 13,
      customMass: 8888,
      customD: 13,
      customNoise: 0.88
    }
  },
  {
    id: "tc_secretum_db",
    name: "🔑 Secretum Vault Modulo Decryption Test",
    description: "Run prime factor modulo modular exponentiation decryption checks in Secretum Sacred Vault.",
    targetUI: "SecretumDb",
    parameters: {
      preset: 'crystallization',
      nodeSize: 4,
      customMass: 5000,
      customD: 2,
      customNoise: 0.0
    }
  },
  {
    id: "tc_user_seed_ledger",
    name: "💳 user<id> Seed Contract Settlement Test",
    description: "Execute dispatch signals, packet routing, and grief subsidy balance settlement on user ledger.",
    targetUI: "UserSeedLedger",
    parameters: {
      preset: 'covalent',
      nodeSize: 11,
      customMass: 250,
      customD: 7,
      customNoise: 0.1
    }
  },
  {
    id: "tc_siphon_cantilever",
    name: "⚓ Siphon Cantilever Stability Stress Test",
    description: "Verify structural cantilever stabilization loads under varying non-Euclidean entropy multipliers.",
    targetUI: "SiphonCantilever",
    parameters: {
      preset: 'heat_death',
      nodeSize: 24,
      customMass: 250,
      customD: 11,
      customNoise: 1.85
    }
  },
  {
    id: "tc_de_trigono",
    name: "🔄 De Trigono Phase Angle Resonance Test",
    description: "Measure trigonometric Euler errors and phase rotor angles in standard clock cycle units.",
    targetUI: "DeTrigono",
    parameters: {
      preset: 'covalent',
      nodeSize: 6,
      customMass: 600,
      customD: 5,
      customNoise: 0.3
    }
  },
  {
    id: "tc_fontana_engine",
    name: "🌊 Fontana Mesh Flow Velocity Turbulence Test",
    description: "Simulate dynamic packet mesh flow velocities and peer reflection resonance updates.",
    targetUI: "FontanaEngine",
    parameters: {
      preset: 'lattice',
      nodeSize: 24,
      customMass: 1000,
      customD: 3,
      customNoise: 0.0
    }
  },
  {
    id: "tc_covalent_tutor",
    name: "📚 Covalent Language Translation Parser Test",
    description: "Verify semantic English-to-Covalent-glyph translations across system logs.",
    targetUI: "CovalentTutor",
    parameters: {
      preset: 'covalent',
      nodeSize: 10,
      customMass: 500,
      customD: 7,
      customNoise: 0.1
    }
  }
];

