export interface LambdaNode {
  id: string;
  name: string;
  dimension: number; // Beta series tier (1 to 4)
  mass: number;
  theta: number; // Target alignment value [0.0 - 1.0]
  x: number;
  y: number;
  z?: number;
  status: 'stabilized' | 'crisis' | 'reflex' | 'latent';
  entropy: number;
  griefSubsidy: number;
  reflexCertainty: number; // theta_reflex
  description?: string;
  type?: string;
  coords?: [number, number, number];
}

export interface Synapse {
  id: string;
  sourceId: string;
  targetId: string;
  tension: number;
  type: 'quantum' | 'classical';
}

export interface DataPacket {
  id: string;
  synapseId: string;
  progress: number; // 0.0 to 1.0
  speed: number;
  payloadSize: number;
  type: 'signal' | 'grace' | 'remediation';
}

export interface SystemTelemetry {
  cpu: number;
  activeSynapses: number;
  systemEntropy: number;
  systemIntegrity: number;
  activeStreams: number;
  griefSubsidyApplied: number;
  thalamusRoute: 'reflex' | 'latent' | 'idle';
  andThisActive?: boolean;
}

export interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system' | 'header' | 'peer_message';
  timestamp: string;
}

export interface BetaStep {
  step: number;
  beta1: number;
  beta2: number;
  beta3: number;
  beta4: number;
}
