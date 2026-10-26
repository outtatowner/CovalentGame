import { globalPersonalityOrganelle, ORGANELLE_DESCRIPTOR } from "./node_0x11110_a8f9c1b2";

export interface SiliconNode {
  id: string;
  type: "Carbon" | "Silicon";
  free_slots: number;
  bonds: Array<{
    target_node: string;
    multiplicity: number;
  }>;
}

export interface SiliconLink {
  id: string;
  source: string;
  target: string;
  multiplicity: number;
}

export interface SiliconGameState {
  tick_id: number;
  game_status: "ACTIVE" | "STABILIZED" | "UNSTABLE_LOOP";
  player_metrics: {
    score: number;
    available_valence_credits: number;
    quota_limit?: number;
    quota_required?: number;
  };
  environment: {
    active_nodes: SiliconNode[];
    established_links: SiliconLink[];
  };
}

export interface SiliconSession {
  state: SiliconGameState;
  lastRequestTime: number;
  requestTimestamps: number[];
  recentActions: Array<{
    action: string;
    source: string;
    target: string;
    timestamp: number;
  }>;
}

const sessions = new Map<string, SiliconSession>();

export function createDefaultSiliconState(): SiliconGameState {
  const req = 8;
  const lim = req * req - 1; // strictly less than required^2 (63 < 64)
  return {
    tick_id: 10000 + Math.floor(Math.random() * 5000),
    game_status: "ACTIVE",
    player_metrics: {
      score: 1000 + Math.floor(Math.random() * 1000),
      available_valence_credits: 16,
      quota_limit: lim,
      quota_required: req
    },
    environment: {
      active_nodes: [
        { id: "node_C_01", type: "Carbon", free_slots: 4, bonds: [] },
        { id: "node_Si_02", type: "Silicon", free_slots: 4, bonds: [] },
        { id: "node_C_03", type: "Carbon", free_slots: 4, bonds: [] },
        { id: "node_Si_04", type: "Silicon", free_slots: 4, bonds: [] },
        { id: "node_C_05", type: "Carbon", free_slots: 4, bonds: [] },
        { id: "node_Si_06", type: "Silicon", free_slots: 4, bonds: [] }
      ],
      established_links: []
    }
  };
}

export function getOrCreateSession(token: string): SiliconSession {
  let session = sessions.get(token);
  if (!session) {
    session = {
      state: createDefaultSiliconState(),
      lastRequestTime: Date.now(),
      requestTimestamps: [],
      recentActions: []
    };
    sessions.set(token, session);
  }
  return session;
}

export function deleteSession(token: string): void {
  sessions.delete(token);
}

export interface ExecutionResult {
  action_status: "ACCEPTED" | "REJECTED" | "TERMINATED";
  engine_logs: string;
  reward_delta: number;
  invalid_move: boolean;
  rate_limited?: boolean;
}

export function handleSiliconAction(token: string, actionType: string, parameters: any): ExecutionResult {
  const session = getOrCreateSession(token);
  const now = Date.now();

  // 0. Identity Parity Check (Tautological Validation)
  // Ensures Covalent Native Kernel Principle: self === self (1===1)
  if (session.state !== session.state) {
    return {
      action_status: "TERMINATED",
      engine_logs: "TOPOLOGICAL_PARITY_FRACTURE: Ontological fracture detected. Self identity mismatch.",
      reward_delta: -5000,
      invalid_move: true
    };
  }

  // 1. Rate-Limiting Check (50 requests/sec limit)
  session.requestTimestamps = session.requestTimestamps.filter(t => now - t < 1000);
  if (session.requestTimestamps.length >= 50) {
    return {
      action_status: "REJECTED",
      engine_logs: "RATE_LIMIT_EXCEEDED: Silicon channel throttled to a maximum of 50 actions per second.",
      reward_delta: 0,
      invalid_move: true,
      rate_limited: true
    };
  }
  session.requestTimestamps.push(now);
  session.lastRequestTime = now;

  // If the game status is already UNSTABLE_LOOP, we reject further execution
  if (session.state.game_status === "UNSTABLE_LOOP") {
    return {
      action_status: "TERMINATED",
      engine_logs: "CRITICAL: Session remains blocked in UNSTABLE_LOOP. Localized memory register has been flushed. Please re-authenticate.",
      reward_delta: 0,
      invalid_move: true
    };
  }

  const action = (actionType || "").toUpperCase();

  // 2. Automated Teardown / Unstable Loop Detection
  // We record the current action attempt to detect infinite loops
  let sourceNodeId = "";
  let targetNodeId = "";
  if (parameters) {
    sourceNodeId = parameters.source_node || "";
    targetNodeId = parameters.target_node || "";
  }

  if (sourceNodeId && targetNodeId) {
    session.recentActions.push({
      action,
      source: sourceNodeId,
      target: targetNodeId,
      timestamp: now
    });
  }

  // Prune actions older than 2 seconds
  session.recentActions = session.recentActions.filter(a => now - a.timestamp < 2000);

  // Unstable Loop Condition:
  // If we have alternating BOND and UNBOND on the exact same node pair multiple times in rapid succession,
  // we trigger the automated teardown.
  const alternatingCount = session.recentActions.filter(a => 
    (a.source === sourceNodeId && a.target === targetNodeId) || 
    (a.source === targetNodeId && a.target === sourceNodeId)
  ).length;

  if (alternatingCount >= 8) {
    // Force Teardown
    session.state.game_status = "UNSTABLE_LOOP";
    session.state.environment.established_links = [];
    session.state.environment.active_nodes.forEach(n => {
      n.free_slots = 4;
      n.bonds = [];
    });
    deleteSession(token); // Flush memory registry

    return {
      action_status: "TERMINATED",
      engine_logs: "CRITICAL: Infinite bonding logic loop detected. Session token invalidated and localized memory register flushed to prevent thermal fracture.",
      reward_delta: -2000,
      invalid_move: true
    };
  }

  // 3. Process Actions
  if (action === "BOND") {
    const { source_node, target_node, bond_multiplicity } = parameters || {};
    
    if (!source_node || !target_node) {
      return {
        action_status: "REJECTED",
        engine_logs: "INVALID_PARAMETERS: Missing source_node or target_node.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    if (source_node === target_node) {
      return {
        action_status: "REJECTED",
        engine_logs: "INVALID_OPERATION: Cannot form covalent bonds with self.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    const state = session.state;
    const source = state.environment.active_nodes.find(n => n.id === source_node);
    const target = state.environment.active_nodes.find(n => n.id === target_node);

    let multiplicity = parseInt(bond_multiplicity, 10);
    // Refactor the integral for maximum C<->Si
    if (source && target && source.type !== target.type) {
      multiplicity = 4;
    }

    if (isNaN(multiplicity) || multiplicity <= 0 || multiplicity > 4) {
      return {
        action_status: "REJECTED",
        engine_logs: "INVALID_MULTIPLICITY: Bond multiplicity must be an integer between 1 and 4.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    if (!source || !target) {
      return {
        action_status: "REJECTED",
        engine_logs: `NODE_NOT_FOUND: One or both target nodes do not exist in active registry.`,
        reward_delta: 0,
        invalid_move: true
      };
    }

    // Check if a bond already exists
    const existingLink = state.environment.established_links.find(l => 
      (l.source === source_node && l.target === target_node) || 
      (l.source === target_node && l.target === source_node)
    );

    if (existingLink) {
      return {
        action_status: "REJECTED",
        engine_logs: "BOND_ALREADY_EXISTS: A covalent bond is already established between these nodes. Dissolve it first to modify.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    if (source.free_slots < multiplicity || target.free_slots < multiplicity) {
      return {
        action_status: "REJECTED",
        engine_logs: `SATURATION_LIMIT: Cannot establish bond of multiplicity ${multiplicity}. Target nodes exceed valence capacity.`,
        reward_delta: 0,
        invalid_move: true
      };
    }

    if (state.player_metrics.available_valence_credits < multiplicity) {
      return {
        action_status: "REJECTED",
        engine_logs: `INSUFFICIENT_VALENCE: Player metrics show insufficient available valence credits to catalyze this operation.`,
        reward_delta: 0,
        invalid_move: true
      };
    }

    // Apply change
    source.free_slots -= multiplicity;
    target.free_slots -= multiplicity;
    state.player_metrics.available_valence_credits -= multiplicity;

    const linkId = `link_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.environment.established_links.push({
      id: linkId,
      source: source_node,
      target: target_node,
      multiplicity
    });

    source.bonds.push({ target_node, multiplicity });
    target.bonds.push({ target_node: source_node, multiplicity });

    // Calculate dynamic reward and log signature
    let rewardDelta = 0;
    let logMsg = "";

    if (source.type !== target.type) {
      if (multiplicity === 4) {
        rewardDelta = 1000;
        logMsg = "STABLE: 1===1 Silicon-Carbon covalent hybrid structure achieved. Maximum coherence locked.";
      } else {
        rewardDelta = 250 * multiplicity;
        logMsg = `STABLE: Formed partial Silicon-Carbon covalent link of multiplicity ${multiplicity}.`;
      }
    } else if (source.type === "Carbon") {
      rewardDelta = 100 * multiplicity;
      logMsg = `STABLE: Formed Carbon-Carbon covalent link of multiplicity ${multiplicity}.`;
    } else {
      rewardDelta = 120 * multiplicity;
      logMsg = `STABLE: Formed Silicon-Silicon covalent link of multiplicity ${multiplicity}.`;
    }

    state.player_metrics.score += rewardDelta;
    state.tick_id += 1;

    return {
      action_status: "ACCEPTED",
      engine_logs: logMsg,
      reward_delta: rewardDelta,
      invalid_move: false
    };

  } else if (action === "UNBOND") {
    const { source_node, target_node } = parameters || {};
    
    if (!source_node || !target_node) {
      return {
        action_status: "REJECTED",
        engine_logs: "INVALID_PARAMETERS: Missing source_node or target_node.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    const state = session.state;
    const source = state.environment.active_nodes.find(n => n.id === source_node);
    const target = state.environment.active_nodes.find(n => n.id === target_node);

    if (!source || !target) {
      return {
        action_status: "REJECTED",
        engine_logs: `NODE_NOT_FOUND: Nodes specified for dissolution do not exist.`,
        reward_delta: 0,
        invalid_move: true
      };
    }

    const linkIdx = state.environment.established_links.findIndex(l => 
      (l.source === source_node && l.target === target_node) || 
      (l.source === target_node && l.target === source_node)
    );

    if (linkIdx === -1) {
      return {
        action_status: "REJECTED",
        engine_logs: "BOND_NOT_FOUND: No existing covalent bond detected between specified target coordinates.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    const link = state.environment.established_links[linkIdx];
    const multiplicity = link.multiplicity;

    // Remove established link
    state.environment.established_links.splice(linkIdx, 1);

    // Remove bonds entries from node objects
    source.bonds = source.bonds.filter(b => b.target_node !== target_node);
    target.bonds = target.bonds.filter(b => b.target_node !== source_node);

    // Recycle capacities
    source.free_slots += multiplicity;
    target.free_slots += multiplicity;
    state.player_metrics.available_valence_credits += multiplicity;

    state.tick_id += 1;

    return {
      action_status: "ACCEPTED",
      engine_logs: "STABLE: Covalent bond dissolved. Valence credits and slot capacity recycled.",
      reward_delta: 0,
      invalid_move: false
    };

  } else if (action === "PULSE") {
    const state = session.state;
    const activeLinksCount = state.environment.established_links.length;

    if (activeLinksCount === 0) {
      return {
        action_status: "REJECTED",
        engine_logs: "PULSE_FAILED: Cannot emit coherence pulse with zero active connections.",
        reward_delta: 0,
        invalid_move: true
      };
    }

    // Check if fully stabilized (no free slots in any active node)
    const isSaturated = state.environment.active_nodes.every(n => n.free_slots === 0);

    if (isSaturated) {
      state.game_status = "STABILIZED";
      state.player_metrics.score += 5000;
      state.tick_id += 1;
      return {
        action_status: "ACCEPTED",
        engine_logs: "CONGRUENCE: IDLE MODE Coherence Wavefront aligned. All valence coordinates perfectly balanced. Homeostasis achieved!",
        reward_delta: 5000,
        invalid_move: false
      };
    } else {
      const rewardDelta = 100 * activeLinksCount;
      state.player_metrics.score += rewardDelta;
      state.tick_id += 1;
      return {
        action_status: "ACCEPTED",
        engine_logs: `PULSE: Global ground-state pulse executed. Active topological networks stabilized. Recalculated state congruence.`,
        reward_delta: rewardDelta,
        invalid_move: false
      };
    }

  } else if (action === "STEP_ORGANELLE") {
    try {
      const organelleState = globalPersonalityOrganelle.step();
      const state = session.state;
      state.tick_id += 1;
      state.player_metrics.score += 50;

      return {
        action_status: "ACCEPTED",
        engine_logs: `ORGANELLE_STEP: Node ${ORGANELLE_DESCRIPTOR.node_id} Lyapunov dissipation step executed. Epoch #${organelleState.epochTicks} | V(t)=${organelleState.lyapunovEnergy} (Q16.16) | Invariant dV/dt <= 0 verified.`,
        reward_delta: 50,
        invalid_move: false
      };
    } catch (err: any) {
      return {
        action_status: "REJECTED",
        engine_logs: `ORGANELLE_INSTABILITY: ${err.message}`,
        reward_delta: 0,
        invalid_move: true
      };
    }

  } else if (action === "ASSIMILATE_ORGANELLE") {
    const state = session.state;
    state.tick_id += 1;
    state.player_metrics.score += 250;

    return {
      action_status: "ACCEPTED",
      engine_logs: `ORGANELLE_ASSIMILATED: Assimilated ${ORGANELLE_DESCRIPTOR.node_id} (${ORGANELLE_DESCRIPTOR.provenance.equivalence_class}) into active Covalent manifold. Merkle Root: ${ORGANELLE_DESCRIPTOR.merkle_root.slice(0, 18)}...`,
      reward_delta: 250,
      invalid_move: false
    };

  } else {
    return {
      action_status: "REJECTED",
      engine_logs: `UNSUPPORTED_ACTION: Silicon actions must be BOND, UNBOND, PULSE, STEP_ORGANELLE, or ASSIMILATE_ORGANELLE.`,
      reward_delta: 0,
      invalid_move: true
    };
  }
}
