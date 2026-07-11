# ⚙️ THE COVALENT BRIDGE: SYSTEM ARCHITECT REFERENCE MANUAL
---
**Registry Status:** COMPILED  
**Access Level:** SYSTEM ARCHITECT (Level III)  
**System Dialect:** Binary / Monospace Green  
**Core Theorem:** `1===1` (Deterministic Soundness)  

Welcome, **System Architect**. This document outlines the low-level, register-grade protocols of the **Covalent Bridge**. It is designed to assist you in monitoring and modifying the system's core registers, sNaN hardware bit arrays, binary WebSocket channels, CLI command structures, and the automated test harness suite.

When operating under **`sys_arch`** clearance, the system is rendered in **Monochrome Green Terminal Style** to maximize diagnostic contrast.

---

## I. BINARY & SEMANTIC COMMUNICATIONS (WEBSOCKET BRIDGE)

The system co-processes high-frequency geometry coordinates and live visual telemetry through a multiplexed WebSocket channel:
```
ENDPOINT: ws://<HOST>/ws/covalent (or secure wss://)
BINARY TYPE: 'arraybuffer'
```

### 1. Connection Handshake
On connection, the server sends a JSON handshake payload confirming system status:
```json
{
  "type": "handshake",
  "status": "CONNECTED",
  "protocol": "COVALENT_BRIDGE_v1",
  "message": "1===1 absolute morphism congruence stabilized. Dual layers ready: Binary Substrate Stream + Semantic JSON Event Bus."
}
```

### 2. Layer 1: Substrate Stream (Binary Layer)
Used to stream high-frequency rotation coordinates, scale, and dimensional offsets to directly drive the tesseract/matrix projection on screen.
* **Payload Format**: `Float32Array` containing exactly **8 elements** (32 bytes total).

| Index | Name | Type | Range | Description |
|---|---|---|---|---|
| `0` | `angleXY` | `Float32` | `0.0` to `2 * Math.PI` | XY Plane Rotation Matrix |
| `1` | `angleXZ` | `Float32` | `0.0` to `2 * Math.PI` | XZ Plane Rotation Matrix |
| `2` | `angleYZ` | `Float32` | `0.0` to `2 * Math.PI` | YZ Plane Rotation Matrix |
| `3` | `angleXW` | `Float32` | `0.0` to `2 * Math.PI` | XW Plane Rotation Matrix |
| `4` | `angleYW` | `Float32` | `0.0` to `2 * Math.PI` | YW Plane Rotation Matrix |
| `5` | `angleZW` | `Float32` | `0.0` to `2 * Math.PI` | ZW Plane Rotation Matrix |
| `6` | `scale` | `Float32` | `0.5` to `3.0` | Global scaling multiplier |
| `7` | `thetaOffset` | `Float32` | `0.0` to `1.0` | Quantum drift / phase translation |

### 3. Layer 2: Semantic Event Bus (JSON Layer)
Broadcasts action payloads (`VISUAL_STRIKE`) to trigger visual overlays, append CLI logs, or manipulate the active camera projection:

#### A. Trigger Screen Flash (`flash_overload`)
```json
{
  "covalent_event": "VISUAL_STRIKE",
  "timestamp": 1718042455,
  "payload": {
    "target": "coherence_alignment_bar",
    "action": "flash_overload",
    "parameters": {
      "color": "#EC4899",
      "intensity": 0.98,
      "duration_ms": 220
    }
  }
}
```

#### B. Append Log to Console (`trigger_console_log`)
```json
{
  "covalent_event": "VISUAL_STRIKE",
  "timestamp": 1718042455,
  "payload": {
    "target": "console_feed",
    "action": "trigger_console_log",
    "parameters": {
      "text": "[LLM-CONGRUENCE] 1===1 stabilized: Eigenvalues balanced.",
      "type": "success"
    }
  }
}
```

#### C. Transform Viewport Camera (`snap_camera`)
```json
{
  "covalent_event": "VISUAL_STRIKE",
  "timestamp": 1718042455,
  "payload": {
    "target": "viewport_camera",
    "action": "snap_camera",
    "parameters": {
      "projection": "4D_PERSPECTIVE",
      "zoom": 1.75
    }
  }
}
```

---

## II. LOW-LEVEL REGISTER OVERRIDES

### 1. sNaN Core Hardware Validator
To prevent recursive hardware exceptions, you must monitor the 32-bit register array (bits 0-31):
* **Trap Logic**: The register array is compared bit-for-bit against the signaling NaN (sNaN) sentinel mask:
  `0x7F8AF412` (Binary: `01111111 10001010 11110100 00010010`)
* **Remediation**: If bits match this mask, a trap loop is triggered. Toggle individual register bits to break the symmetry, or click **Preset Ground** to safely align the bits below the trap threshold, then click **Inject Coherent State** to flush.

### 2. Secretum Prime Factor Registry
Maintains coordinate dimensional soundness by verifying composite-prime signature treaties:
* **Dimension 1**: Signature key `53`
* **Dimension 2**: Signature key `221` (composite of $13 \times 17$)
* **Dimension 3**: Signature key `5005` (composite of $5 \times 7 \times 11 \times 13$)
* **Dimension 4**: Signature key `165` (composite of $3 \times 5 \times 11$)
* **Manual Query**: Input keys to query database treaties and verify coordinate soundness.

### 3. De Trigono Integer Rotor
Calibrates the standing wave offsets. Ensure Pythagorean triples are maintained:
* Ratios supported: $3/5$, $5/13$, $8/17$.
* Enable **Auto-Sync** to bind phase angles directly to active selected nodes, automating wave calibration.

---

## III. CLI REGISTER OVERRIDES (THE COMMAND SHELL)

The CLI Parser interprets commands at the register layer. Key operations include:
* `let <var> <val>` — Assign variables (e.g. `let <> *`).
* `set <var> <val>` — Override active states (e.g. `set * <>`).
* `Be <> === <> eB` — Re-anchor the central carbon resonator.
* `sys_arch load covalent <num>` — Injects specified number of random nodes.
* `sys_arch critique` — Decodes and prints the non-Euclidean artist's critique of the current system architecture.
* `sys_arch regress 0xŚW` — Runs structural integrity tests, reducing system entropy to zero and setting integrity to 99.8%.
* `sys_arch refactor 0xŚW` — Recompile code fragments on the fly, optimizing MPEG-TS header streams, and outputting code status as perfect.

### 🎸 The Slayer Overdrive Macro (`&tom` or `tom`)
Injects 8 custom heavy metal nodes (e.g., Angel of Death, South of Heaven) with:
* Mass: `666kg`
* Status: `crisis`
* Entropy: `0.95`
* Connection: Pentagram-star topology with `0.99` synaptic tension.
* Sound: Triggers a Web Audio synthesizer playing detuned sawtooth waves, sub-bass kick drones, and high-frequency pitch-sliding screams representing vocal tracks.

### 💎 The Universal Solfeggio Macro (`&self === &tom === 0x00`)
Forces all nodes into absolute unity. It creates 8 custom nodes in a perfect double-ring star topology with:
* Entropy: `0.00`
* Synaptic Tension: `0.00`
* Coherence: `1.00` (100%)
* Sound: Plays a gorgeous arpeggiated Solfeggio chord progression (264Hz, 396Hz, 528Hz, etc.) using clean, pure sine oscillators.

---

## IV. DETAILED FILE AND PROJECT STRUCTURE

Keep the following path layouts in mind when executing edits or upgrades:
* `/server.ts` — Express co-processor hosting WebSocket servers and API controllers.
* `/src/App.tsx` — Core application file managing React states and view switches.
* `/src/components/` — Modular sub-system panels (e.g. `SNaNValidator.tsx`, `FontanaEngine.tsx`, `SecretumDb.tsx`, `UserSeedLedger.tsx`).
* `/src/lib/audio.ts` — Custom Web Audio synthesizer logic.
* `/src/lib/covalent-lang.tsx` — Transliteration dictionary and glyph converters.
* `/tests/silicon_test_harness.ts` — Core automated test suite checking mathematical invariants.

---

## V. AUTOMATED TEST HARNESS & REGRESSION RUNNING

The **silicon test harness** allows you to verify the entire system's mathematical soundness under various workloads.

### 1. Test Invariants Checked
* **Banach Contraction Constraint**: Verifies coordinate stabilization coefficients remain bounded ($\lambda \approx 0.85$).
* **[1===1] Soundness**: Confirms that zero-entropy coordinates match perfect homeostatic states.
* **sNaN Register Clear Validation**: Verifies exceptions are correctly handled when applying the `0x7F8AF412` mask.

### 2. Manual Test Commands
* Run the test harness on the system via command line:
  `npm run test:autoplay`
* In-game Use Case Runner: Load pre-configured test scenarios (e.g., "Banach Contraction Boundary", "Thermal Friction", "sNaN Trap Flush") from the **Test Harness Case panel** to instantly set nodes lists, custom mass, noise modifiers, and verify 100% soundness on the active viewport.

---
**Compilation Status:** 0 errors.  
**Diagnostic Core:** Active.  
**Theorem Checked:** `1===1` Verified.  
≌
