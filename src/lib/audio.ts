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

export const playAutoplayPhase3 = (customHarmonics?: number[]) => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  // Harmonic Lock: deep sub-bass resolution and majestic ambient chord expansion
  let baseFreqs = customHarmonics && customHarmonics.length > 0 
    ? customHarmonics 
    : [264.00, 316.80, 396.00, 528.00, 639.00];

  // We construct a massive, multi-dimensional holographic harmonic field!
  const soundEvents: { freq: number; type: 'sine' | 'triangle'; delay: number; duration: number; volume: number }[] = [];

  // 1. Root/Sub-bass anchor layer (Deep ground support)
  baseFreqs.forEach((freq, idx) => {
    const subFreq = freq / 4; // Bring to sub-bass range (e.g. 264 / 4 = 66Hz)
    if (subFreq >= 20 && subFreq <= 180) {
      soundEvents.push({
        freq: subFreq,
        type: 'sine',
        delay: idx * 0.3,
        duration: 6.0,
        volume: 0.25
      });
    }
  });

  // 2. Resonant mid-harmony layer (The heart of the gameboard)
  baseFreqs.forEach((freq, idx) => {
    soundEvents.push({
      freq: freq,
      type: 'triangle',
      delay: idx * 0.15 + 0.4,
      duration: 5.0,
      volume: 0.12
    });
  });

  // 3. Shimmering high-overtone layer (Celestial sparkles, signaling homeostasis)
  baseFreqs.forEach((freq, idx) => {
    soundEvents.push({
      freq: freq * 2, // First overtone (Octave above)
      type: 'sine',
      delay: idx * 0.12 + 0.8,
      duration: 4.5,
      volume: 0.08
    });
    soundEvents.push({
      freq: freq * 3, // Perfect fifth / third overtone
      type: 'sine',
      delay: idx * 0.1 + 1.2,
      duration: 3.5,
      volume: 0.04
    });
  });

  // Play all constructed synthesizer voices with nice smooth envelope fades!
  soundEvents.forEach((ev) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = ev.type;
    osc.frequency.setValueAtTime(ev.freq, ctx.currentTime);
    
    // Smooth Attack-Decay-Sustain-Release envelope
    gain.gain.setValueAtTime(0, ctx.currentTime + ev.delay);
    gain.gain.linearRampToValueAtTime(ev.volume, ctx.currentTime + ev.delay + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ev.delay + ev.duration);
    
    osc.connect(gain);
    gain.connect(master!);
    
    osc.start(ctx.currentTime + ev.delay);
    osc.stop(ctx.currentTime + ev.delay + ev.duration);
  });
};
