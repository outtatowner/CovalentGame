// /src/lib/audio.ts

// Web Audio Synthesis for Soothing Songs
// Melissa mode utilizes harmonic frequencies (Solfeggio 528Hz base)

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let currentSongInterval: NodeJS.Timeout | null = null;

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
  }
  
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

