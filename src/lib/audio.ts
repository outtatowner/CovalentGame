// /src/lib/audio.ts

// Web Audio Synthesis for Soothing Songs
// Melissa mode utilizes harmonic frequencies (Solfeggio 528Hz base)

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let currentSongInterval: NodeJS.Timeout | null = null;

export const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.15; // Soft master volume
    masterGain.connect(audioCtx.destination);
  }
  return { ctx: audioCtx, master: masterGain };
};

export const playNote = (
  freq: number, 
  type: 'sine' | 'triangle' | 'sawtooth' = 'sine', 
  duration: number = 1,
  melissaMode: boolean = false
) => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(melissaMode ? 0.25 : 0.15, ctx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(master!);

  osc.start();
  osc.stop(ctx.currentTime + duration);
};

export const startAmbientSong = (active: boolean, melissaMode: boolean) => {
  if (currentSongInterval) {
    clearInterval(currentSongInterval);
    currentSongInterval = null;
  }

  if (!active) return;

  const { ctx } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  // Soothing harmonic sequences
  const melissaFreqs = [264.00, 316.80, 396.00, 528.00, 639.00];
  const standardFreqs = [220.00, 246.94, 277.18, 329.63, 440.00];
  const freqs = melissaMode ? melissaFreqs : standardFreqs;

  let noteIdx = 0;
  
  // Play initial note
  playNote(freqs[noteIdx], 'sine', 2, melissaMode);

  currentSongInterval = setInterval(() => {
    noteIdx = (noteIdx + 1) % freqs.length;
    playNote(freqs[noteIdx], 'sine', 2, melissaMode);
  }, 2000);
};

export const playAutoplayPhase1 = () => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  // Glitch-ambient sequence
  for (let i = 0; i < 20; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = Math.random() > 0.5 ? 'sawtooth' : 'square';
    osc.frequency.value = 100 + Math.random() * 1000;
    
    gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + i * 0.1 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.1);
    
    osc.connect(gain);
    gain.connect(master!);
    osc.start(ctx.currentTime + i * 0.1);
    osc.stop(ctx.currentTime + i * 0.1 + 0.1);
  }
};

export const playAutoplayPhase2Note = (diff: number) => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  // High-frequency micro-bursts driven by VC Timing (diff)
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  // Higher diff -> higher frequency and shorter burst
  const freq = 400 + diff * 100;
  osc.frequency.value = freq;
  
  const duration = Math.max(0.05, 1 / diff);
  
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  
  osc.connect(gain);
  gain.connect(master!);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
};

export const playAutoplayPhase3 = () => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  // Harmonic Lock: deep sub-bass resolution
  const freqs = [65.41, 98.00, 130.81, 196.00, 261.63]; // C Major sub-bass chord
  
  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.5);
    gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + i * 0.5 + 1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.5 + 5);
    
    osc.connect(gain);
    gain.connect(master!);
    osc.start(ctx.currentTime + i * 0.5);
    osc.stop(ctx.currentTime + i * 0.5 + 5);
  });
};
