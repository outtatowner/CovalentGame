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
