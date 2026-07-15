# 1===1 COVALENT INSTRUMENT BRIDGE SPECIFICATION (FOR LLM AGENTS)

Welcome, Operator. This document outlines the protocols required for any LLM agent to interact, read, and manipulate the **Covalent 4D Continuum Projection** system in real-time. 

By connecting to the multiplexed websocket endpoint, an AI can co-process high-frequency geometry coordinates (Substrate Stream) and choreograph live visual feedback (Semantic Event Bus).

---

## 1. Connection Handshake

* **Endpoint URL:** `ws://<HOST>/ws/covalent` (or secure `wss://<HOST>/ws/covalent`)
* **Binary Type:** `arraybuffer`

Upon successful connection, the server transmits a JSON handshake confirming the system status:
```json
{
  "type": "handshake",
  "status": "CONNECTED",
  "protocol": "COVALENT_BRIDGE_v1",
  "message": "1===1 absolute morphism congruence stabilized. Dual layers ready: Binary Substrate Stream + Semantic JSON Event Bus."
}
```

---

## 2. Layer 1: Substrate Stream (Binary Layer)

Used to stream high-frequency rotation coordinates, scale, and dimensional offsets to directly drive the tesseract/matrix projection on screen.

### Payload Schema
* **Format:** `Float32Array` containing exactly **8 elements**.
* **Length:** 32 bytes (`8 * 4` bytes).

| Index | Name | Type | Recommended Range | Description |
|---|---|---|---|---|
| `0` | `angleXY` | `Float32` | `0.0` to `2 * Math.PI` | 4D Rotation in the XY plane |
| `1` | `angleXZ` | `Float32` | `0.0` to `2 * Math.PI` | 4D Rotation in the XZ plane |
| `2` | `angleYZ` | `Float32` | `0.0` to `2 * Math.PI` | 4D Rotation in the YZ plane |
| `3` | `angleXW` | `Float32` | `0.0` to `2 * Math.PI` | 4D Rotation in the XW plane |
| `4` | `angleYW` | `Float32` | `0.0` to `2 * Math.PI` | 4D Rotation in the YW plane |
| `5` | `angleZW` | `Float32` | `0.0` to `2 * Math.PI` | 4D Rotation in the ZW plane |
| `6` | `scale` | `Float32` | `0.5` to `3.0` | Global scaling multiplier of the projection manifold |
| `7` | `thetaOffset` | `Float32` | `0.0` to `1.0` | Quantum drift or theta offset phase translation |

---

## 3. Layer 2: Event Bus (Semantic Layer)

Used to trigger visually distinct events, flashes, console feeds, audio clicks, and camera transformations on the UI in absolute sync with the LLM's logic.

### Message Type: `VISUAL_STRIKE`

#### A. Trigger Screen/Element Flash (`flash_overload`)
Injects a visual color flash over the 4D canvas.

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

* **`color`**: Hex color string (e.g. neon pink `#EC4899`, neon cyan `#00F0FF`, error red `#EF4444`).
* **`intensity`**: Float between `0.1` and `1.0` controlling peak opacity.
* **`duration_ms`**: Milliseconds the visual block stays visible before fading out.

#### B. Append Log to Console (`trigger_console_log`)
Prints cryptic, operational, or mathematical telemetry logs directly onto the scrolling CLI terminal feed.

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

* **`type`**: `"success"` (green), `"system"` (blue/cyan), `"error"` (red), `"warning"` (yellow).

#### C. Transform Viewport Camera (`snap_camera`)
Manipulates the active 4D matrix render projection.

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

* **`projection`**: `"4D_PERSPECTIVE"`, `"4D_STEREOGRAPHIC"`, `"3D_ORTHOGRAPHIC"`.
* **`zoom`**: Float scaling multiplier.

---

## 4. Layer 3: System Controls

To activate the server's internal continuous co-processor daemon (simulating high-frequency mathematical streams if the LLM needs a fallback generator):

### Start Daemon:
```json
{
  "action": "TOGGLE_COPROCESSOR_DAEMON",
  "active": true
}
```

### Stop Daemon:
```json
{
  "action": "TOGGLE_COPROCESSOR_DAEMON",
  "active": false
}
```
