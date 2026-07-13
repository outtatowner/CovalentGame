// /src/lib/audio.ts

// Web Audio Synthesis for Soothing Songs
// Overseer mode utilizes harmonic frequencies (Solfeggio 528Hz base)

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let analyserNode: AnalyserNode | null = null;
let currentSongInterval: NodeJS.Timeout | null = null;
let metalInterval: NodeJS.Timeout | null = null;

// Initialize globalMuted from localStorage if available
let globalMuted = typeof window !== 'undefined' ? (localStorage.getItem('covalent_mute_all') === 'true') : false;
let tomNarratorMuted = typeof window !== 'undefined' ? (localStorage.getItem('covalent_mute_tom') === 'true') : false;
let beNarratorMuted = typeof window !== 'undefined' ? (localStorage.getItem('covalent_mute_be') === 'true') : false;

export const setGlobalMuted = (muted: boolean) => {
  globalMuted = muted;
  if (typeof window !== 'undefined') {
    localStorage.setItem('covalent_mute_all', muted ? 'true' : 'false');
  }
  if (masterGain && audioCtx) {
    masterGain.gain.setValueAtTime(muted ? 0 : 0.15, audioCtx.currentTime);
  }
};

export const isGlobalMuted = () => {
  return globalMuted;
};

export const setTomNarratorMuted = (muted: boolean) => {
  tomNarratorMuted = muted;
  if (typeof window !== 'undefined') {
    localStorage.setItem('covalent_mute_tom', muted ? 'true' : 'false');
  }
};

export const isTomNarratorMuted = () => {
  return tomNarratorMuted;
};

export const setBeNarratorMuted = (muted: boolean) => {
  beNarratorMuted = muted;
  if (typeof window !== 'undefined') {
    localStorage.setItem('covalent_mute_be', muted ? 'true' : 'false');
  }
};

export const isBeNarratorMuted = () => {
  return beNarratorMuted;
};

export interface OrchestralSettings {
  stringsVolume: number;
  celestaVolume: number;
  woodwindVolume: number;
  brassVolume: number;
  timpaniVolume: number;
  style: 'symphony' | 'chamber' | 'brass' | 'choir';
}

export const getAudioContext = () => {
  // If the context exists but has been closed, reset it so we can create a fresh one.
  if (audioCtx && audioCtx.state === 'closed') {
    audioCtx = null;
    masterGain = null;
    analyserNode = null;
  }
  
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = globalMuted ? 0 : 0.15; // Soft master volume or silent if muted
    
    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 128; // compact size for fast synchronization
    
    masterGain.connect(analyserNode);
    analyserNode.connect(audioCtx.destination);
  }
  return { ctx: audioCtx, master: masterGain, analyser: analyserNode };
};

export const playNote = (
  freq: number, 
  type: 'sine' | 'triangle' | 'sawtooth' = 'sine', 
  duration: number = 1,
  overseerMode: boolean = false
) => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(overseerMode ? 0.25 : 0.15, ctx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(master!);

  osc.start();
  osc.stop(ctx.currentTime + duration);
};

/**
 * Play a rich, multi-instrument orchestral chord or motif matching a lattice node or interaction event.
 * Combines up to 5 synthetic instrument sections:
 * 1. Strings (Sustain Pad / Warm Sawtooths with sweeping Lowpass Filter)
 * 2. Celesta/Chime (High crystalline sines with octaves and bells)
 * 3. Woodwinds (Pure triangle with gentle vibrato and soft air envelope)
 * 4. Brass Section (Warm mid-frequency horn swell using filtered saws)
 * 5. Timpani Section (A deep resonant drum strike with dynamic pitch-sweep)
 */
export const playOrchestratedChime = (
  baseFreq: number,
  settings: OrchestralSettings,
  onVisualTrigger?: (section: string, value: number) => void
) => {
  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  const now = ctx.currentTime;
  const destination = master || ctx.destination;

  // Helper to schedule a generic visual spike for UI-bound visualizers
  const triggerVisual = (section: string, delayMs: number, value: number) => {
    if (onVisualTrigger) {
      setTimeout(() => onVisualTrigger(section, value), delayMs);
    }
  };

  // ==========================================
  // 1. STRINGS SECTION (Warm Pad Foundation)
  // ==========================================
  if (settings.stringsVolume > 0.01) {
    triggerVisual('strings', 0, settings.stringsVolume);
    // Two detuned voices playing a rich warm pad chord (Root & Fifth)
    const voice1 = ctx.createOscillator();
    const voice2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gainNode = ctx.createGain();

    voice1.type = 'sawtooth';
    voice2.type = 'sawtooth';

    // Slighly detuned unison or rich harmony (root & sub-octave fifth)
    voice1.frequency.setValueAtTime(baseFreq * 0.5, now);
    voice2.frequency.setValueAtTime(baseFreq * 0.75, now); // a perfect fifth below

    // Sweeping high-cut filter for organic, non-harsh string timbres
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(150, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 0.6); // slow filter open
    filter.frequency.exponentialRampToValueAtTime(300, now + 3.0);  // gentle closing sweep
    filter.Q.value = 1.0;

    // Slow string swell attack and long majestic decay
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(settings.stringsVolume * 0.16, now + 0.4);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 4.0);

    voice1.connect(filter);
    voice2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(destination);

    voice1.start(now);
    voice2.start(now);
    voice1.stop(now + 4.1);
    voice2.stop(now + 4.1);
  }

  // ==========================================
  // 2. CELESTA / CHIME SECTION (Crystalline Sparkles)
  // ==========================================
  if (settings.celestaVolume > 0.01) {
    triggerVisual('celesta', 50, settings.celestaVolume);
    // Crystalline pure sines at base, octave, and 2nd octave + 5th (sparkling overtone blend)
    const pitches = [baseFreq, baseFreq * 2, baseFreq * 3];
    pitches.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Instant strike, rapid decay (classic celesta/bell physics)
      const delay = idx * 0.06; // slight arpeggiation for natural orchestration
      gainNode.gain.setValueAtTime(0, now + delay);
      gainNode.gain.linearRampToValueAtTime(settings.celestaVolume * (0.18 / (idx + 1)), now + delay + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 1.8 + idx * 0.3);

      osc.connect(gainNode);
      gainNode.connect(destination);

      osc.start(now + delay);
      osc.stop(now + delay + 2.5);
    });
  }

  // ==========================================
  // 3. WOODWIND SECTION (Pure Airy Vibrato)
  // ==========================================
  if (settings.woodwindVolume > 0.01) {
    triggerVisual('woodwind', 100, settings.woodwindVolume);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    // Smooth woodwind tone (triangle or sine-like square)
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * 1.5, now); // flute plays the perfect fifth above

    // Gentle woodwind vibrato (5.5Hz pitch LFO)
    const vibratoOsc = ctx.createOscillator();
    const vibratoGain = ctx.createGain();
    vibratoOsc.frequency.value = 5.5; 
    vibratoGain.gain.value = 6.0; // depth of vibrato

    vibratoOsc.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);
    vibratoOsc.start(now);

    // Air swell envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(settings.woodwindVolume * 0.15, now + 0.15);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(gainNode);
    gainNode.connect(destination);

    osc.start(now);
    osc.stop(now + 2.3);
    vibratoOsc.stop(now + 2.3);
  }

  // ==========================================
  // 4. BRASS SECTION (French Horn Mid-frequency Swell)
  // ==========================================
  if (settings.brassVolume > 0.01) {
    triggerVisual('brass', 150, settings.brassVolume);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gainNode = ctx.createGain();

    // Sawtooths detuned for brass chorusing
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(baseFreq * 1.25 - 1.5, now); // major third
    osc2.frequency.setValueAtTime(baseFreq * 1.25 + 1.5, now);

    // Classic brass filter sweep (warm lowpass opens and closes)
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + 0.35); // brassy bite opens
    filter.frequency.linearRampToValueAtTime(200, now + 1.8);       // mellow closes

    // Brass volume envelope (swell)
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(settings.brassVolume * 0.13, now + 0.25);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.9);
    osc2.stop(now + 2.9);
  }

  // ==========================================
  // 5. TIMPANI / DRUM SECTION (Deep Ground Transient Strike)
  // ==========================================
  if (settings.timpaniVolume > 0.01) {
    triggerVisual('timpani', 0, settings.timpaniVolume);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    
    // Rapid pitch drop representing physical timpani skin rebound
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.15); // drops to deep bass sub-register

    // Dynamic, fast-attack timpani skin dampening envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(settings.timpaniVolume * 0.35, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(gainNode);
    gainNode.connect(destination);

    osc.start(now);
    osc.stop(now + 1.3);
  }
};

export const startAmbientSong = (active: boolean, overseerMode: boolean) => {
  if (currentSongInterval) {
    clearInterval(currentSongInterval);
    currentSongInterval = null;
  }
  if (metalInterval) {
    clearInterval(metalInterval);
    metalInterval = null;
  }

  if (!active) return;

  const { ctx, master } = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  if (overseerMode) {
    // Soothing Solfeggio 528Hz base harmonic sequence
    const overseerFreqs = [264.00, 316.80, 396.00, 528.00, 639.00];
    let noteIdx = 0;
    playNote(overseerFreqs[noteIdx], 'sine', 2.5, true);

    currentSongInterval = setInterval(() => {
      noteIdx = (noteIdx + 1) % overseerFreqs.length;
      playNote(overseerFreqs[noteIdx], 'sine', 2.5, true);
    }, 2000);
  } else {
    // 🎸 Tom Araya Thrash Metal & Progressive 7/8 Polyrhythmic Chaos Loop!
    // We create a high-speed distortion wave shaper for genuine guitar grit!
    const makeDistortionCurve = (amount = 120) => {
      const k = typeof amount === 'number' ? amount : 50;
      const n_samples = 44100;
      const curve = new Float32Array(n_samples);
      const deg = Math.PI / 180;
      for (let i = 0; i < n_samples; ++i) {
        const x = (i * 2) / n_samples - 1;
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
      return curve;
    };

    const distortion = ctx.createWaveShaper();
    distortion.curve = makeDistortionCurve(180);
    distortion.oversample = '4x';
    distortion.connect(master!);

    // Play a heavy guitar riff voice with stereo panning
    const playGuitarChug = (freq: number, startTime: number, duration: number, panValue: number) => {
      const osc = ctx.createOscillator();
      const oscSub = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();

      osc.type = 'sawtooth';
      oscSub.type = 'square';
      osc.frequency.setValueAtTime(freq, startTime);
      oscSub.frequency.setValueAtTime(freq * 0.5, startTime); // Sub-octave for heavy weight!

      panner.pan.setValueAtTime(panValue, startTime);

      // Tight, palm-muted style rapid decay
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.24, startTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      oscSub.connect(gain);
      gain.connect(panner);
      panner.connect(distortion);

      osc.start(startTime);
      oscSub.start(startTime);
      osc.stop(startTime + duration + 0.05);
      oscSub.stop(startTime + duration + 0.05);
    };

    const playMetalDrum = (type: 'kick' | 'snare' | 'ride', startTime: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'kick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, startTime);
        osc.frequency.exponentialRampToValueAtTime(32, startTime + 0.1);
        gain.gain.setValueAtTime(0.4, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(master!);
        osc.start(startTime);
        osc.stop(startTime + duration);
      } else if (type === 'snare') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, startTime);
        gain.gain.setValueAtTime(0.25, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(master!);
        osc.start(startTime);
        osc.stop(startTime + duration);
      } else {
        // High-frequency ride bell
        osc.type = 'sine';
        osc.frequency.setValueAtTime(3200, startTime);
        gain.gain.setValueAtTime(0.05, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(master!);
        osc.start(startTime);
        osc.stop(startTime + duration);
      }
    };

    // Slayer-style chromatic tritone progressive sequences
    const metalRiff = [
      82.41, 87.31, 82.41, 116.54, // E1, F1, E1, Bb1 (Diminished 5th Tritone!)
      82.41, 87.31, 92.50, 110.00, // E1, F1, F#1, A1
      82.41, 87.31, 82.41, 116.54, // E1, F1, E1, Bb1
      123.47, 116.54, 110.00, 103.83 // B1, Bb1, A1, Ab1 chromatic down-run
    ];

    let step = 0;
    // We run a fast sixteenth-note loop at 135ms per step (~111 BPM)
    metalInterval = setInterval(() => {
      const now = ctx.currentTime;
      const beatLen = 0.13;

      // 1. Double-Kick Roll (Machine gun rhythm!)
      if (step % 2 === 0) {
        playMetalDrum('kick', now, 0.08);
      }
      // 2. Snare hits on standard backbeats
      if (step % 8 === 4) {
        playMetalDrum('snare', now, 0.12);
      }
      // 3. Steady high cymbal / ride
      if (step % 4 === 0) {
        playMetalDrum('ride', now, 0.15);
      }

      // 4. Heavy dual tracked stereo guitar chugging
      const currentNote = metalRiff[step % metalRiff.length];
      playGuitarChug(currentNote, now, beatLen * 0.9, -0.7); // Left Guitar
      playGuitarChug(currentNote * 1.008, now, beatLen * 0.9, 0.7); // Right Guitar

      // 5. Tom Araya Pinch Harmonics & Slayer High Screams!
      if (step % 32 === 15) {
        // High pitched screaming lead note!
        const leadFreq = currentNote * 8 * 1.414; // Multiplier of octaves + tritone
        const leadOsc = ctx.createOscillator();
        const leadGain = ctx.createGain();
        
        leadOsc.type = 'square';
        leadOsc.frequency.setValueAtTime(leadFreq, now);
        // Add extreme pitch slide up
        leadOsc.frequency.exponentialRampToValueAtTime(leadFreq * 1.5, now + 0.5);

        leadGain.gain.setValueAtTime(0, now);
        leadGain.gain.linearRampToValueAtTime(0.12, now + 0.05);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        leadOsc.connect(leadGain);
        leadGain.connect(distortion);
        leadOsc.start(now);
        leadOsc.stop(now + 0.65);
      } else if (step % 32 === 31) {
        // Extreme sliding frequency scream (Tom Araya style "Angel of Death" high scream intro!)
        const screamOsc = ctx.createOscillator();
        const screamGain = ctx.createGain();
        screamOsc.type = 'sawtooth';
        screamOsc.frequency.setValueAtTime(880, now);
        // Slide screamingly high up to 3.5kHz!
        screamOsc.frequency.exponentialRampToValueAtTime(3520, now + 0.8);

        screamGain.gain.setValueAtTime(0, now);
        screamGain.gain.linearRampToValueAtTime(0.18, now + 0.1);
        screamGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        screamOsc.connect(screamGain);
        screamGain.connect(distortion);
        screamOsc.start(now);
        screamOsc.stop(now + 0.85);
      }

      step = (step + 1) % 64;
    }, 135);
  }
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

export let speechQueue: { text: string; options?: { pitch?: number; rate?: number; volume?: number; covalentFilter?: boolean; contiguous?: boolean; voiceMux?: boolean; voiceDistort?: boolean; isOverseerMode?: boolean; language?: string } }[] = [];
export let isProcessingQueue = false;

export const clearSpeechQueue = () => {
  speechQueue = [];
  isProcessingQueue = false;
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

const makeDistortionCurve = (amount = 120) => {
  const k = typeof amount === 'number' ? amount : 120;
  const n_samples = 44100;
  const curve = new Float32Array(n_samples);
  const deg = Math.PI / 180;
  for (let i = 0; i < n_samples; ++i) {
    const x = (i * 2) / n_samples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
};

const triggerCovalentVoiceDistort = (text: string) => {
  try {
    const { ctx, master } = getAudioContext();
    if (ctx && ctx.state !== 'suspended') {
      const osc = ctx.createOscillator();
      const dist = ctx.createWaveShaper();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95.0, ctx.currentTime); // Low guttural growl
      
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(14.0, ctx.currentTime); // High speed gutter tremolo
      lfoGain.gain.setValueAtTime(35.0, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      
      dist.curve = makeDistortionCurve(160);
      dist.oversample = '4x';
      
      const durationSec = Math.max(1.2, text.length * 0.08);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + durationSec - 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
      
      osc.connect(dist);
      dist.connect(gain);
      gain.connect(master || ctx.destination);
      
      osc.start();
      lfo.start();
      osc.stop(ctx.currentTime + durationSec);
      lfo.stop(ctx.currentTime + durationSec);
    }
  } catch (e) {
    console.error("Covalent voice distortion filter failed:", e);
  }
};

const triggerCovalentVoiceMuxFilter = (text: string) => {
  try {
    const { ctx, master } = getAudioContext();
    if (ctx && ctx.state !== 'suspended') {
      const oscCarrier = ctx.createOscillator();
      const oscModulator = ctx.createOscillator();
      const modulationGain = ctx.createGain();
      const mainGain = ctx.createGain();
      
      // Cybernetic low frequency grunt and ring modulation
      oscCarrier.type = 'sawtooth';
      oscCarrier.frequency.setValueAtTime(82.41, ctx.currentTime); // E2 low drone
      
      oscModulator.type = 'sine';
      oscModulator.frequency.setValueAtTime(45.0, ctx.currentTime); // Fast modulation rate
      
      modulationGain.gain.setValueAtTime(120.0, ctx.currentTime); // Deep FM depth
      
      oscModulator.connect(modulationGain);
      modulationGain.connect(oscCarrier.frequency);
      
      const durationSec = Math.max(1.1, text.length * 0.08);
      mainGain.gain.setValueAtTime(0, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.1);
      mainGain.gain.setValueAtTime(0.08, ctx.currentTime + durationSec - 0.2);
      mainGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
      
      oscCarrier.connect(mainGain);
      mainGain.connect(master || ctx.destination);
      
      oscCarrier.start();
      oscModulator.start();
      oscCarrier.stop(ctx.currentTime + durationSec);
      oscModulator.stop(ctx.currentTime + durationSec);
    }
  } catch (e) {
    console.error("Covalent voice mux filter failed:", e);
  }
};

const triggerCovalentSynthesisFilter = (text: string) => {
  try {
    const { ctx, master } = getAudioContext();
    if (ctx && ctx.state !== 'suspended') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filterNode = ctx.createBiquadFilter();
      const ampGate = ctx.createGain();
      
      // Low cybernetic fundamental and rich detuned harmonics
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(63.86, ctx.currentTime); // Covalent drone frequency
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(127.72, ctx.currentTime); // Octave
      
      // Dynamic bandpass filter sweep
      filterNode.type = 'bandpass';
      filterNode.Q.setValueAtTime(5.0, ctx.currentTime);
      filterNode.frequency.setValueAtTime(120, ctx.currentTime);
      filterNode.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + 0.2);
      filterNode.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 1.4);
      
      const durationSec = Math.max(1.0, text.length * 0.08);
      ampGate.gain.setValueAtTime(0, ctx.currentTime);
      ampGate.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.1);
      ampGate.gain.setValueAtTime(0.06, ctx.currentTime + durationSec - 0.2);
      ampGate.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
      
      osc1.connect(filterNode);
      osc2.connect(filterNode);
      filterNode.connect(ampGate);
      ampGate.connect(master || ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + durationSec);
      osc2.stop(ctx.currentTime + durationSec);
    }
  } catch (e) {
    console.error("Covalent filter audio generation failed:", e);
  }
};

const processNextInSpeechQueue = () => {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    isProcessingQueue = false;
    return;
  }

  if (speechQueue.length === 0) {
    isProcessingQueue = false;
    return;
  }

  isProcessingQueue = true;
  const current = speechQueue.shift()!;
  
  try {
    const spokenText = current.text.replace(/\[[^\]]+\]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(spokenText);
        if (current.options?.language) {
          if (current.options.language === 'pl') utterance.lang = 'pl-PL';
          else if (current.options.language === 'fr') utterance.lang = 'fr-FR';
          else if (current.options.language === 'ne') utterance.lang = 'ne-NP';
          else utterance.lang = 'en-US';
        } else {
          utterance.lang = 'en-US';
        }
    const voices = window.speechSynthesis.getVoices();
    
    const targetLang = utterance.lang.split('-')[0];
    let chosenVoice = voices.find(v => 
      v.lang.startsWith(targetLang) && 
      (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft'))
    );
    
    if (!chosenVoice) {
      chosenVoice = voices.find(v => v.lang.startsWith(targetLang));
    }

    if (!chosenVoice) {
      chosenVoice = voices.find(v => v.lang.startsWith('en'));
    }

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.pitch = current.options?.pitch !== undefined ? current.options.pitch : 0.65;
    utterance.rate = current.options?.rate !== undefined ? current.options.rate : 0.95;
    utterance.volume = (globalMuted || tomNarratorMuted) ? 0 : (current.options?.volume !== undefined ? current.options.volume : 1.0);

    utterance.onend = () => {
      setTimeout(() => {
        processNextInSpeechQueue();
      }, 100);
    };
    utterance.onerror = () => {
      processNextInSpeechQueue();
    };

    if (current.options?.covalentFilter) {
      triggerCovalentSynthesisFilter(current.text);
    }
    if (current.options?.voiceMux) {
      triggerCovalentVoiceMuxFilter(current.text);
    }
    if (current.options?.voiceDistort) {
      triggerCovalentVoiceDistort(current.text);
    }

    (window as any)._lastUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error("Queue speech error:", err);
    processNextInSpeechQueue();
  }
};

export const speakWithTomVoice = (
  text: string, 
  options?: { 
    pitch?: number; 
    rate?: number; 
    volume?: number; 
    covalentFilter?: boolean; 
    contiguous?: boolean; 
    voiceMux?: boolean;
    voiceDistort?: boolean;
    isOverseerMode?: boolean;
    language?: string;
  }
) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  let processedText = text;
  if (options?.isOverseerMode) {
    // Perform Overseer guidelines translation!
    processedText = processedText
      .replace(/&tom/g, 'Overseer')
      .replace(/\*tom/g, 'Overseer')
      .replace(/tomasz@sienkiewicz\.ca/g, 'overseer@sienkiewicz.ca')
      .replace(/Tom Araya/g, "Overseer's Gaze")
      .replace(/Slayer/g, "Solfeggio")
      .replace(/voice\.distort/g, "harmonic.reflection")
      .replace(/carbon/g, "congruence")
      .replace(/Carbon/g, "Congruence")
      .replace(/thrash/g, "calm")
      .replace(/Thrash/g, "Calm");
  }

  if (options?.covalentFilter) {
    processedText = `[COVALENT RESONANCE ACTIVE] ${processedText}`;
  }
  if (options?.voiceMux) {
    processedText = `[VOICE MUX ACTIVE] ${processedText}`;
  }
  if (options?.voiceDistort) {
    processedText = options?.isOverseerMode 
      ? `[HARMONIC.REFLECTION TO *SELF] ${processedText}`
      : `[VOICE.DISTORT TO *SELF] ${processedText}`;
  }

  if (options?.contiguous) {
    speechQueue.push({ text: processedText, options });
    if (!isProcessingQueue) {
      processNextInSpeechQueue();
    }
    return;
  }

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    window.speechSynthesis.cancel();

    setTimeout(() => {
      try {
        const spokenText = processedText.replace(/\[[^\]]+\]/g, '').trim();
        const utterance = new SpeechSynthesisUtterance(spokenText);
        const voices = window.speechSynthesis.getVoices();
        
        let chosenVoice;
        if (options?.isOverseerMode) {
          // Look for a female voice first
          chosenVoice = voices.find(v => 
            (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
            (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha')) &&
            v.lang.startsWith('en')
          );
          if (!chosenVoice) {
            chosenVoice = voices.find(v => 
              (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('hazel')) &&
              v.lang.startsWith('en')
            );
          }
        } else {
          chosenVoice = voices.find(v => 
            (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
            v.name.toLowerCase().includes('male') && 
            v.lang.startsWith('en')
          );
        }
        
        if (!chosenVoice) {
          chosenVoice = voices.find(v => 
            v.name.toLowerCase().includes('david') || 
            v.name.toLowerCase().includes('male') ||
            v.name.toLowerCase().includes('zira')
          );
        }

        if (!chosenVoice) {
          chosenVoice = voices.find(v => v.lang.startsWith('en'));
        }

        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        utterance.pitch = options?.pitch !== undefined ? options.pitch : (options?.isOverseerMode ? 1.15 : 0.65);
        utterance.rate = options?.rate !== undefined ? options.rate : (options?.isOverseerMode ? 0.85 : 0.95);
        utterance.volume = (globalMuted || tomNarratorMuted) ? 0 : (options?.volume !== undefined ? options.volume : 1.0);

        if (options?.covalentFilter) {
          triggerCovalentSynthesisFilter(processedText);
        }
        if (options?.voiceMux) {
          triggerCovalentVoiceMuxFilter(processedText);
        }
        if (options?.voiceDistort) {
          triggerCovalentVoiceDistort(processedText);
        }

        (window as any)._lastUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (innerErr) {
        console.error("Inner Tom voice synthesis error:", innerErr);
      }
    }, 80);

  } catch (err) {
    console.error("Tom Araya speech engine failure:", err);
  }
};

// ==========================================
// Be <> SOUND ENGINE & CALMING HARMONICS
// ==========================================

export const triggerBeHarmonicDrone = (text: string, frequency: number = 432) => {
  if (globalMuted || beNarratorMuted) return;
  try {
    const { ctx, master } = getAudioContext();
    if (ctx && ctx.state !== 'suspended') {
      const carrier = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const filterNode = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();

      carrier.type = 'triangle';
      carrier.frequency.setValueAtTime(frequency, ctx.currentTime);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(frequency * 1.5, ctx.currentTime); // Perfect fifth harmony

      // Low-pass filter to make it deeply warm and relaxing
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(120, ctx.currentTime);
      filterNode.frequency.linearRampToValueAtTime(320, ctx.currentTime + 1.5);
      filterNode.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + Math.max(1.5, text.length * 0.08));

      // Dynamic breathing envelope
      const durationSec = Math.max(2.0, text.length * 0.085);
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.5); // Smooth breathing attack
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);

      carrier.connect(filterNode);
      overtone.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(master || ctx.destination);

      carrier.start();
      overtone.start();
      carrier.stop(ctx.currentTime + durationSec + 0.1);
      overtone.stop(ctx.currentTime + durationSec + 0.1);
    }
  } catch (e) {
    console.error("Be <> sound engine drone failed:", e);
  }
};

export const speakWithBeVoice = (
  text: string,
  options?: {
    pitch?: number;
    rate?: number;
    volume?: number;
    language?: string;
    solfeggioFreq?: number;
  }
) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    // Cancel previous sound/speech to synchronize on new query wavefront
    window.speechSynthesis.cancel();

    setTimeout(() => {
      try {
        const spokenText = text.replace(/\[[^\]]+\]/g, '').trim();
        const utterance = new SpeechSynthesisUtterance(spokenText);

        if (options?.language) {
          if (options.language === 'pl') utterance.lang = 'pl-PL';
          else if (options.language === 'fr') utterance.lang = 'fr-FR';
          else if (options.language === 'ne') utterance.lang = 'ne-NP';
          else utterance.lang = 'en-US';
        } else {
          utterance.lang = 'en-US';
        }

        const voices = window.speechSynthesis.getVoices();
        const targetLang = utterance.lang.split('-')[0];

        // Be <> prefers a highly polished, calm, warm, organic voice
        let chosenVoice = voices.find(v =>
          v.lang.startsWith(targetLang) &&
          (v.name.toLowerCase().includes('natural') || 
           v.name.toLowerCase().includes('google') || 
           v.name.toLowerCase().includes('samantha') || 
           v.name.toLowerCase().includes('premium'))
        );

        if (!chosenVoice) {
          chosenVoice = voices.find(v => v.lang.startsWith(targetLang));
        }

        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        // Meditative human pace: default rate 0.8 (slower, deliberate ruminate style)
        utterance.pitch = options?.pitch !== undefined ? options.pitch : 0.95;
        utterance.rate = options?.rate !== undefined ? options.rate : 0.82;
        utterance.volume = (globalMuted || beNarratorMuted) ? 0 : (options?.volume !== undefined ? options.volume : 0.9);

        // Trigger the elegant Be <> telepathic carrier drone
        if (!globalMuted && !beNarratorMuted) {
          triggerBeHarmonicDrone(text, options?.solfeggioFreq || 432);
        }

        (window as any)._lastUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (innerErr) {
        console.error("Inner Be <> speech synthesis error:", innerErr);
      }
    }, 50);

  } catch (err) {
    console.error("Be <> speech engine failure:", err);
  }
};



