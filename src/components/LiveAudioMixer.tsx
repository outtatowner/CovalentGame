import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Settings, Save, Volume2, Mic, Activity, Download } from 'lucide-react';
import { getAudioContext } from '../lib/audio';

interface LiveAudioMixerProps {
  overseerModeActive: boolean;
  onAddLog: (log: string) => void;
}

interface Channel {
  id: string;
  name: string;
  volume: number;
  pan: number;
  active: boolean;
  type: 'synth' | 'drone' | 'filter' | 'fx' | 'mic';
}

const DEFAULT_CHANNELS: Channel[] = [
  { id: 'ch1', name: 'MICROPHONE_IN', volume: 0.8, pan: 0, active: true, type: 'mic' },
  { id: 'ch2', name: 'BACKGROUND_TRACK', volume: 0.5, pan: 0, active: true, type: 'drone' },
  { id: 'ch3', name: 'USER_CLICKS', volume: 0.6, pan: 0, active: true, type: 'fx' },
  { id: 'ch4', name: 'AI_NARRATION', volume: 0.9, pan: 0, active: true, type: 'synth' },
  { id: 'ch5', name: 'BLANK_1', volume: 0.0, pan: 0, active: false, type: 'filter' },
  { id: 'ch6', name: 'BLANK_2', volume: 0.0, pan: 0, active: false, type: 'filter' },
  { id: 'ch7', name: 'BLANK_3', volume: 0.0, pan: 0, active: false, type: 'filter' }
];

export default function LiveAudioMixer({ overseerModeActive, onAddLog }: LiveAudioMixerProps) {
  const [channels, setChannels] = useState<Channel[]>(DEFAULT_CHANNELS);
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingChunks, setRecordingChunks] = useState<Blob[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  // Web Audio Nodes
  const [audioNodes, setAudioNodes] = useState<Record<string, {
    osc?: OscillatorNode,
    noise?: AudioBufferSourceNode,
    mic?: MediaStreamAudioSourceNode,
    stream?: MediaStream,
    gain: GainNode,
    panner: StereoPannerNode,
    filter?: BiquadFilterNode
  }>>({});
  
  const masterGainRef = useRef<GainNode | null>(null);
  const destNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const [analyzerData, setAnalyzerData] = useState<Uint8Array>(new Uint8Array(32));
  const [masterMute, setMasterMute] = useState(false);
  const [spectrumAdjust, setSpectrumAdjust] = useState(50);
  const masterFilterRef = useRef<BiquadFilterNode | null>(null);

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      setAnalyzerData(new Uint8Array(32));
      return;
    }
    let rafId: number;
    const updateSpectrum = () => {
      if (analyzerRef.current) {
        const dataArray = new Uint8Array(analyzerRef.current.frequencyBinCount);
        analyzerRef.current.getByteFrequencyData(dataArray);
        setAnalyzerData(dataArray);
      }
      rafId = requestAnimationFrame(updateSpectrum);
    };
    rafId = requestAnimationFrame(updateSpectrum);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const initAudio = () => {
    const { ctx } = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    
    if (!masterGainRef.current) {
      masterGainRef.current = ctx.createGain();
      
      masterFilterRef.current = ctx.createBiquadFilter();
      masterFilterRef.current.type = 'peaking';
      masterFilterRef.current.frequency.value = 1000;
      masterFilterRef.current.Q.value = 1;
      masterFilterRef.current.gain.value = 0; // mapped from spectrumAdjust
      
      analyzerRef.current = ctx.createAnalyser();
      analyzerRef.current.fftSize = 64;

      masterGainRef.current.connect(masterFilterRef.current);
      masterFilterRef.current.connect(analyzerRef.current);
      analyzerRef.current.connect(ctx.destination);
      
      destNodeRef.current = ctx.createMediaStreamDestination();
      analyzerRef.current.connect(destNodeRef.current);
    }
    
    masterGainRef.current.gain.value = masterMute ? 0 : masterVolume;
    if (masterFilterRef.current) {
      masterFilterRef.current.gain.value = (spectrumAdjust - 50) / 2; // -25 to +25 dB
    }
    return true;
  };

  const startChannel = async (channel: Channel, ctx: AudioContext) => {
    if (!masterGainRef.current) return null;
    
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    gain.connect(panner);
    panner.connect(masterGainRef.current);
    
    gain.gain.value = channel.active ? channel.volume : 0;
    panner.pan.value = channel.pan;
    
    let osc: OscillatorNode | undefined;
    let filter: BiquadFilterNode | undefined;
    let noise: AudioBufferSourceNode | undefined;
    let mic: MediaStreamAudioSourceNode | undefined;
    let stream: MediaStream | undefined;
    
    if (channel.type === 'mic') {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        mic = ctx.createMediaStreamSource(stream);
        mic.connect(gain);
        onAddLog("AUDIO_MIXER: Microphone stream acquired.");
      } catch (err) {
        console.error("Failed to acquire mic", err);
        onAddLog("AUDIO_MIXER: Failed to acquire microphone stream.");
      }
    } else if (channel.type === 'drone') {
      osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = overseerModeActive ? 528 / 4 : 63.86;
      
      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 200;
      
      osc.connect(filter);
      filter.connect(gain);
      osc.start();
    } else if (channel.type === 'synth') {
      osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = channel.name === 'SOLFEGGIO_528' ? 528 : 127.72;
      osc.connect(gain);
      osc.start();
    } else if (channel.type === 'filter') {
      osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 220;
      
      filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 5.0;
      filter.frequency.value = 440;
      
      // Sweep effect
      const sweep = () => {
        if (!filter) return;
        try {
          filter.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 2);
          filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 4);
        } catch (e) {}
      };
      sweep();
      const interval = setInterval(sweep, 4000);
      // Let it leak for now or store it if we wanted to be strict.
      
      osc.connect(filter);
      filter.connect(gain);
      osc.start();
    } else if (channel.type === 'fx') {
      if (channel.name === 'NOISE_FLOOR') {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        
        filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        
        noise.connect(filter);
        filter.connect(gain);
        noise.start();
      } else {
        // Pulse
        osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.value = 40;
        
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 8; // 8Hz pulse
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.5;
        
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        lfo.start();
        
        osc.connect(gain);
        osc.start();
      }
    }
    
    return { osc, noise, mic, stream, gain, panner, filter };
  };

  const togglePlayback = () => {
    if (isPlaying) {
      stopAll();
    } else {
      startAll();
    }
  };

  const startAll = async () => {
    if (!initAudio()) return;
    const { ctx } = getAudioContext();
    if (!ctx) return;
    
    const nodes: Record<string, any> = {};
    for (const ch of channels) {
      const node = await startChannel(ch, ctx);
      if (node) nodes[ch.id] = node;
    }
    setAudioNodes(nodes);
    setIsPlaying(true);
    onAddLog("AUDIO_MIXER: Transport started.");
  };

  const stopAll = () => {
    Object.values(audioNodes).forEach((node: any) => {
      if (node.osc) {
        try { node.osc.stop(); node.osc.disconnect(); } catch (e) {}
      }
      if (node.noise) {
        try { node.noise.stop(); node.noise.disconnect(); } catch (e) {}
      }
      if (node.mic) {
        try { node.mic.disconnect(); } catch (e) {}
      }
      if (node.stream) {
        node.stream.getTracks().forEach((t: any) => t.stop());
      }
      if (node.gain) node.gain.disconnect();
      if (node.panner) node.panner.disconnect();
      if (node.filter) node.filter.disconnect();
    });
    setAudioNodes({});
    setIsPlaying(false);
    onAddLog("AUDIO_MIXER: Transport stopped.");
  };

  const handleVolumeChange = (id: string, vol: number) => {
    setChannels(prev => prev.map(ch => ch.id === id ? { ...ch, volume: vol } : ch));
    if (audioNodes[id] && channels.find(c => c.id === id)?.active) {
      audioNodes[id].gain.gain.value = vol;
    }
  };

  const handlePanChange = (id: string, pan: number) => {
    setChannels(prev => prev.map(ch => ch.id === id ? { ...ch, pan } : ch));
    if (audioNodes[id]) {
      audioNodes[id].panner.pan.value = pan;
    }
  };

  const toggleChannel = (id: string) => {
    setChannels(prev => {
      const updated = prev.map(ch => ch.id === id ? { ...ch, active: !ch.active } : ch);
      const ch = updated.find(c => c.id === id);
      if (ch && audioNodes[id]) {
        audioNodes[id].gain.gain.setTargetAtTime(ch.active ? ch.volume : 0, getAudioContext().ctx!.currentTime, 0.05);
      }
      return updated;
    });
  };

  const handleMasterVolume = (vol: number) => {
    setMasterVolume(vol);
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = masterMute ? 0 : vol;
    }
  };

  const toggleMasterMute = () => {
    setMasterMute(prev => {
      const next = !prev;
      if (masterGainRef.current) {
        masterGainRef.current.gain.value = next ? 0 : masterVolume;
      }
      return next;
    });
  };

  const handleSpectrumAdjust = (val: number) => {
    setSpectrumAdjust(val);
    if (masterFilterRef.current) {
      masterFilterRef.current.gain.value = (val - 50) / 2;
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        onAddLog("AUDIO_MIXER: Recording stopped.");
      }
      setIsRecording(false);
    } else {
      if (!destNodeRef.current) {
        onAddLog("AUDIO_MIXER: Cannot record. Transport not initialized.");
        return;
      }
      
      const stream = destNodeRef.current.stream;
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        document.body.appendChild(a);
        a.style.display = 'none';
        a.href = url;
        a.download = `covalent_mix_${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        onAddLog(`AUDIO_MIXER: Mix exported to ${a.download}`);
      };
      
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      onAddLog("AUDIO_MIXER: Recording started...");
    }
  };
  
  const generatePreset = () => {
    onAddLog("AUDIO_MIXER: Generated default .covalent audio preset.");
    setChannels(DEFAULT_CHANNELS);
  };

  return (
    <div className={`h-full flex flex-col p-4 bg-[#0A0C0E] border-l ${overseerModeActive ? 'border-pink-900/30' : 'border-[#2A2D30]'} font-mono overflow-y-auto`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className={`text-xl font-bold uppercase tracking-widest flex items-center gap-2 ${overseerModeActive ? 'text-pink-400' : 'text-[#FF6B6B]'}`}>
            <Mic className="w-5 h-5" />
            Live Audio Mixer
          </h2>
          <p className="text-[#666] text-[10px] mt-1">Covalent Stage / Production Master Board</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={generatePreset}
            className="px-3 py-1.5 bg-[#1C1F22] hover:bg-[#2A2D30] text-[#888] hover:text-[#BBB] text-[10px] font-bold rounded border border-[#2A2D30] transition-colors"
          >
            LOAD .COVALENT PRESETS
          </button>
          
          <button
            onClick={toggleRecording}
            className={`px-3 py-1.5 flex items-center gap-1.5 text-[10px] font-bold rounded border transition-colors ${
              isRecording 
                ? 'bg-red-500/20 text-red-500 border-red-500 animate-pulse' 
                : 'bg-[#1C1F22] hover:bg-[#2A2D30] text-[#888] hover:text-white border-[#2A2D30]'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500' : 'bg-[#666]'}`} />
            {isRecording ? 'RECORDING...' : 'REC (MP3 EXPORT)'}
          </button>
        </div>
      </div>

      <div className="mb-6 p-4 bg-[#141618] border border-[#2A2D30] rounded flex flex-col gap-3">
        <div className="flex justify-between items-center text-[#888] font-bold text-[9px]">
          <span>SPECTRUM ANALYZER</span>
          <span className="text-[#00F0FF]">LIVE</span>
        </div>
        <div className="h-24 w-full flex items-end justify-between gap-0.5">
          {Array.from({ length: 32 }).map((_, i) => {
            const val = analyzerData[i] || 0;
            const heightPct = isPlaying ? Math.max(2, (val / 255) * 100) : 2;
            const color = i < 8 ? 'bg-red-500' : i < 24 ? 'bg-yellow-400' : 'bg-[#00F0FF]';
            return (
              <div key={i} className="flex-1 bg-[#1A1D20] h-full flex flex-col justify-end overflow-hidden rounded-t-sm">
                <div 
                  className={`w-full transition-all duration-75 ${color} ${val > 100 ? 'shadow-[0_0_10px_currentColor]' : ''}`} 
                  style={{ height: `${heightPct}%` }} 
                />
              </div>
            );
          })}
        </div>
        
        <div className="flex items-center gap-4 mt-2 pt-2 border-t border-[#2A2D30]">
          <div className="flex flex-col gap-1 flex-1">
            <span className="text-[9px] text-[#666]">SPECTRUM FILTER ADJUST</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={spectrumAdjust}
              onChange={(e) => handleSpectrumAdjust(parseInt(e.target.value))}
              className="w-full h-1 bg-[#2A2D30] rounded outline-none appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full cursor-pointer"
            />
          </div>
          <button
            onClick={toggleMasterMute}
            className={`px-4 py-2 text-[10px] font-bold rounded border transition-colors ${
              masterMute
                ? 'bg-red-500/20 text-red-500 border-red-500'
                : 'bg-[#1C1F22] text-[#888] border-[#2A2D30] hover:text-white'
            }`}
          >
            {masterMute ? 'UNMUTE MASTER' : 'MUTE MASTER'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        <div className="flex-1 overflow-y-auto pr-2 pb-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {channels.map((ch, idx) => (
              <div key={ch.id} className="flex flex-col bg-[#141618] border border-[#2A2D30] rounded overflow-hidden">
                <div className={`h-8 flex items-center justify-center text-[9px] font-bold border-b border-[#2A2D30] truncate px-1 ${
                  ch.active ? 'bg-[#1C1F22] text-white' : 'bg-[#0A0C0E] text-[#444]'
                }`}>
                  {ch.name}
                </div>
                
                <div className="flex-1 flex flex-col items-center p-3 gap-6 h-64">
                  {/* Pan Knob */}
                  <div className="flex flex-col items-center gap-1 w-full px-2">
                    <span className="text-[8px] text-[#666]">PAN</span>
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.01"
                      value={ch.pan}
                      onChange={(e) => handlePanChange(ch.id, parseFloat(e.target.value))}
                      className="w-full appearance-none bg-[#2A2D30] h-1 rounded outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#00F0FF] [&::-webkit-slider-thumb]:cursor-pointer"
                    />
                  </div>

                  {/* Volume Slider */}
                  <div className="flex-1 flex flex-col items-center gap-2 relative w-full">
                    <div className="absolute left-1/2 -translate-x-1/2 h-full w-8 flex justify-between pointer-events-none opacity-20">
                      {Array.from({ length: 11 }).map((_, i) => (
                        <div key={i} className="h-px w-2 bg-white" style={{ top: `${i * 10}%`, position: 'absolute', [i % 2 === 0 ? 'left' : 'right']: 0 }} />
                      ))}
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={ch.volume}
                      onChange={(e) => handleVolumeChange(ch.id, parseFloat(e.target.value))}
                      className="h-full w-full rounded outline-none bg-transparent cursor-pointer"
                      style={{
                        appearance: 'slider-vertical',
                        WebkitAppearance: 'slider-vertical'
                      }}
                    />
                  </div>

                  {/* Mute Button */}
                  <button
                    onClick={() => toggleChannel(ch.id)}
                    className={`w-full py-2 text-[10px] font-bold rounded transition-colors ${
                      ch.active
                        ? overseerModeActive ? 'bg-pink-500/20 text-pink-400 border border-pink-500/50' : 'bg-[#00FF41]/20 text-[#00FF41] border border-[#00FF41]/50'
                        : 'bg-[#1C1F22] text-[#444] border border-[#2A2D30]'
                    }`}
                  >
                    {ch.active ? 'ON' : 'MUTE'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Master Channel */}
        <div className="w-32 shrink-0 flex flex-col bg-[#1A1114] border border-[#FF6B6B]/30 rounded overflow-hidden">
          <div className="h-8 flex items-center justify-center text-[10px] font-black bg-[#2A161A] text-[#FF6B6B] border-b border-[#FF6B6B]/30">
            MASTER OUT
          </div>
          <div className="flex-1 flex flex-col items-center p-3 gap-6">
            <div className="flex-1 flex gap-4 w-full">
              {/* Master Volume */}
              <div className="flex-1 flex justify-center relative">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={masterVolume}
                  onChange={(e) => handleMasterVolume(parseFloat(e.target.value))}
                  className="h-full w-full rounded outline-none bg-transparent cursor-pointer"
                  style={{
                    appearance: 'slider-vertical',
                    WebkitAppearance: 'slider-vertical'
                  }}
                />
              </div>
              
              {/* VU Meter (Simulated) */}
              <div className="w-3 h-full bg-[#0A0C0E] rounded overflow-hidden flex flex-col justify-end p-0.5 border border-[#2A2D30]">
                {Array.from({ length: 20 }).map((_, i) => {
                  const isActive = isPlaying && (1 - i / 20) <= masterVolume * (0.8 + Math.random() * 0.4);
                  return (
                    <div
                      key={i}
                      className={`w-full h-1 mb-[1px] transition-all duration-75 ${
                        !isActive ? 'bg-[#1C1F22]' :
                        i < 4 ? 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]' :
                        i < 8 ? 'bg-yellow-400 shadow-[0_0_5px_rgba(250,204,21,0.8)]' :
                        'bg-[#00FF41] shadow-[0_0_5px_rgba(0,255,65,0.8)]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
            
            <button
              onClick={togglePlayback}
              className={`w-full py-3 text-[12px] font-black rounded flex items-center justify-center gap-2 transition-all ${
                isPlaying
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                  : 'bg-[#00FF41] hover:bg-green-500 text-black shadow-[0_0_15px_rgba(0,255,65,0.4)]'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'STOP' : 'PLAY'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
