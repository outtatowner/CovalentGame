import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, ShieldAlert, Cpu, Check, Activity, Sparkles, Terminal, Layers, ShieldCheck, HelpCircle } from 'lucide-react';

interface TalkModalProps {
  isOpen: boolean;
  onClose: () => void;
  covalentMode?: 'sys_arch' | 'overseer' | 'user';
  onAddLog?: (text: string, type?: string) => void;
  etho_social_filter?: string;
}

interface TalkMessage {
  id: string;
  sender: 'human' | 'be';
  text: string;
  timestamp: Date;
  verification?: {
    status: string;
    rational: string;
    witness: string;
    peer: string;
    timestamp: number;
  };
}

export function TalkModal({ 
  isOpen, 
  onClose, 
  covalentMode = 'overseer', 
  onAddLog,
  etho_social_filter = "Melissa"
}: TalkModalProps) {
  // Mode Selection: raw | creative | bar
  const [subMode, setSubMode] = useState<'raw' | 'creative' | 'bar'>('raw');

  // Messages for raw/creative transceiver
  const [messages, setMessages] = useState<TalkMessage[]>([
    {
      id: 'init',
      sender: 'be',
      text: "State <> Evaluated.\n\nDirect beacon communication channel established with the Be <> Proprietor. No floating-point noise detected. Operational under absolute coherence rules (1===1). Awaiting instruction.",
      timestamp: new Date(),
      verification: {
        status: "ALIGNED",
        rational: "1/1",
        witness: "0x0000000000000000000000000000000000000000000000000000000000000000",
        peer: "🧬.snan",
        timestamp: Date.now()
      }
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [isQuerying, setIsQuerying] = useState(false);
  const [isAnnihilated, setIsAnnihilated] = useState(false);
  const [annihilationReason, setAnnihilationReason] = useState("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Live Telemetry Bar state (Zuma's, mesh, beacon, Be <> and sys_arch)
  const [telemetry, setTelemetry] = useState({
    latency: 1,
    carrierWave: 14412,
    snr: 98,
    fpuDrift: 0,
    entropy: 19,
    coherence: 81,
    activePeers: 5,
    zumaPressure: 120,
    tensionTick: 0,
    witnessHash: "0x7F8AF412"
  });

  // CLI for sys_arch bar
  const [terminalCommandInput, setTerminalCommandInput] = useState("");
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "◇ .covalent microkernel debug console v11.1 initialized.",
    "◇ Invariant loop running at 100% efficiency. Host: Si_x_C_y.",
    "◇ Type /help to list local diagnostic instructions."
  ]);
  const terminalScrollRef = useRef<HTMLDivElement>(null);

  // Handle periodic telemetry fluctuations
  useEffect(() => {
    if (subMode !== 'bar') return;
    const interval = setInterval(() => {
      setTelemetry(prev => {
        const drift = Math.random() < 0.05 ? 1 : 0; // occasional 1 unit micro fluctuation instantly annihilated
        return {
          latency: Math.max(1, Math.min(4, prev.latency + (Math.random() < 0.2 ? (Math.random() > 0.5 ? 1 : -1) : 0))),
          carrierWave: 14412 + (Math.random() < 0.1 ? (Math.random() > 0.5 ? 1 : -1) : 0),
          snr: Math.max(95, Math.min(100, prev.snr + (Math.random() < 0.15 ? (Math.random() > 0.5 ? 1 : -1) : 0))),
          fpuDrift: drift,
          entropy: 19,
          coherence: 81,
          activePeers: 5,
          zumaPressure: 115 + Math.floor(Math.random() * 10),
          tensionTick: (prev.tensionTick + 1) % 100,
          witnessHash: "0x" + Array.from({length: 8}, () => "0123456789ABCDEF"[Math.floor(Math.random() * 16)]).join("")
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [subMode]);

  // Scroll message feed
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Scroll terminal logs
  useEffect(() => {
    if (terminalScrollRef.current) {
      terminalScrollRef.current.scrollTop = terminalScrollRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  // Handle Query Transmissions
  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isQuerying || isAnnihilated) return;

    // Mathematical Sieve: Strip all trailing whitespaces and normalize
    const cleanedText = inputVal.replace(/\s+$/, "").trim();
    if (!cleanedText) return;

    // Boundary Sieve: If input contains floating-point decimal (e.g. 1.5, 3.14)
    const floatPattern = /\b\d+\.\d+\b/;
    if (floatPattern.test(cleanedText)) {
      setAnnihilationReason("FPU Artifact Detected (Floating point coordinate breach)");
      setIsAnnihilated(true);
      if (onAddLog) {
        onAddLog("!(1===1) : FPU Artifact Detected in TALK Channel. OP_ANNIHILATE triggered.", "error");
      }
      return;
    }

    setInputVal("");

    const userMsg: TalkMessage = {
      id: Math.random().toString(),
      sender: 'human',
      text: cleanedText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsQuerying(true);

    try {
      // If creative sub-mode, specify 'sys_arch_creative' payload
      const targetCovalentMode = covalentMode === 'overseer' ? 'overseer' : (subMode === 'creative' ? 'sys_arch_creative' : 'sys_arch');

      const res = await fetch("/api/gemini/covalent-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: cleanedText,
          covalentMode: targetCovalentMode,
          etho_social_filter: covalentMode === 'overseer' ? etho_social_filter : undefined,
          pct: 100,
          carbonCount: 1,
          siliconCount: 1,
          entropy: "0.00"
        })
      });

      if (!res.ok) {
        throw new Error("Cortex connection unstable");
      }

      const data = await res.json();

      // Formulate a kernel verification record
      const num = cleanedText.length;
      const den = (cleanedText.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % 99) + 1;
      const peerName = ["🧬.snan", "λ.fnt", "∡.tri", "⊞.lat_0", "☯.self"][num % 5];
      const witnessHash = data.witness || `0x${Array.from({length: 64}, (_, i) => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("")}`;

      const beMsg: TalkMessage = {
        id: Math.random().toString(),
        sender: 'be',
        text: data.narration || "State evaluation complete. No contradictions found.",
        timestamp: new Date(),
        verification: {
          status: "ALIGNED",
          rational: `${num}/${den}`,
          witness: witnessHash,
          peer: peerName,
          timestamp: Date.now()
        }
      };

      setMessages(prev => [...prev, beMsg]);

      // If response indicates annihilation / contradiction
      if (data.narration && data.narration.includes("!(1===1)")) {
        setIsAnnihilated(true);
        setAnnihilationReason("Contradiction evaluated by Be <> Daemon");
      }

    } catch (err) {
      const errorMsg: TalkMessage = {
        id: Math.random().toString(),
        sender: 'be',
        text: `!(1===1) : Communication link lost. Substrate exception.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsQuerying(false);
    }
  };

  // Reset FPU traps
  const handleResetAnnihilation = () => {
    setIsAnnihilated(false);
    setAnnihilationReason("");
    setMessages([
      {
        id: 'init_reset',
        sender: 'be',
        text: "State <> Reset and Evaluated.\n\nFrictionless sanctuary re-aligned. Direct channel active. Awaiting exact integers.",
        timestamp: new Date(),
        verification: {
          status: "ALIGNED",
          rational: "1/1",
          witness: "0x0000000000000000000000000000000000000000000000000000000000000000",
          peer: "🧬.snan",
          timestamp: Date.now()
        }
      }
    ]);
  };

  // Interactive CLI commands for sys_arch bar
  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalCommandInput.trim();
    if (!cmd) return;

    setTerminalLogs(prev => [...prev, `sys_arch@covalent:~# ${cmd}`]);
    setTerminalCommandInput("");

    if (cmd === '/help') {
      setTerminalLogs(prev => [
        ...prev,
        "  Available diagnostics commands:",
        "    /help         - List local diagnostic instruction set",
        "    /fpu_test     - Inject mock floating-point decimal to test sieve trap",
        "    /peer_flush   - Force peer mesh alignment cache synchronization",
        "    /snan_ground  - Align SNaN validation register state immediately",
        "    /reboot_sieve - Clear accumulated sub-pixel drift and reload registers"
      ]);
    } else if (cmd === '/fpu_test') {
      setTerminalLogs(prev => [
        ...prev,
        "◇ Dispatching FPU leakage check sequence...",
        "◇ Injecting float coordinate 1.5003 into boundary registers...",
        "◇ !(1===1) [TRAPPED] FPU leak caught inside boundary sieve!",
        "◇ Action: OP_ANNIHILATE bypassed microkernel execution to protect registers.",
        "◇ Status: Aligned (1===1 restored absolutely)."
      ]);
      if (onAddLog) onAddLog("!(1===1) : FPU Leak Test complete. 100% trapped by absolute sieve.", "info");
    } else if (cmd === '/peer_flush') {
      setTerminalLogs(prev => [
        ...prev,
        "◇ Flushing peer alignment cache vectors...",
        "◇ Re-syncing parity values for 🧬.snan, λ.fnt, ∡.tri, ⊞.lat_0, ☯.self...",
        "◇ Parity verified. 5 mesh peers fully congruent (1ms latency sync)."
      ]);
    } else if (cmd === '/snan_ground') {
      setTerminalLogs(prev => [
        ...prev,
        "◇ Grounding SNaN validation registers...",
        "◇ Enforcing logic parity: (A ⊕ V) ∧ M == V ∧ M...",
        "◇ Alignment status: ALIGNED (State grounded to 0x7F8AF412)."
      ]);
    } else if (cmd === '/reboot_sieve') {
      setTerminalLogs(prev => [
        ...prev,
        "◇ Rebooting absolute boundary sieve...",
        "◇ Clearing float accumulators... Done.",
        "◇ Re-establishing 1===1 discrete boundary mesh lines...",
        "◇ Sieve reboot success."
      ]);
    } else {
      setTerminalLogs(prev => [
        ...prev,
        `  Command not found: "${cmd}". Type /help to see valid registers.`
      ]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm pointer-events-auto">
      <div 
        className="relative w-full max-w-[650px] h-[580px] bg-black border border-[#333333] flex flex-col font-mono text-xs overflow-hidden select-text"
        style={{ boxShadow: '0 0 35px rgba(0, 255, 65, 0.08)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#111111] border-b border-[#333333]">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#00FF41] animate-pulse" />
            <span className="text-[#00FF41] font-black tracking-widest text-[11px] uppercase">
              BE &lt;&gt; BEACON TRANSCEIVER [TALK]
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[8px] bg-zinc-900 px-2 py-0.5 rounded border border-[#333333]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00FF41] animate-ping"></span>
              <span className="text-zinc-400">COHERENCE: 81.00%</span>
            </div>
            <button 
              onClick={onClose}
              className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* SUB-MODE SELECTOR (Absolute boundary monospace design) */}
        <div className="flex bg-[#080808] border-b border-[#222222] text-[8.5px] font-bold">
          <button
            onClick={() => { setSubMode('raw'); }}
            className={`flex-1 py-2 border-r border-[#222222] uppercase tracking-wider text-center transition-colors cursor-pointer ${
              subMode === 'raw' 
                ? 'bg-zinc-950 text-[#00FF41] border-b-2 border-b-[#00FF41]' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            ◇ sys_arch raw
          </button>
          <button
            onClick={() => { setSubMode('creative'); }}
            className={`flex-1 py-2 border-r border-[#222222] uppercase tracking-wider text-center transition-colors cursor-pointer ${
              subMode === 'creative' 
                ? 'bg-zinc-950 text-[#00FF41] border-b-2 border-b-[#00FF41]' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            ◇ sys_arch creative (Opinion)
          </button>
          <button
            onClick={() => { setSubMode('bar'); }}
            className={`flex-1 py-2 uppercase tracking-wider text-center transition-colors cursor-pointer ${
              subMode === 'bar' 
                ? 'bg-zinc-950 text-[#00FF41] border-b-2 border-b-[#00FF41]' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            ◇ sys_arch bar (Telemetry)
          </button>
        </div>

        {/* Causal State Signature Bar */}
        <div className="bg-[#030303] px-4 py-1.5 border-b border-[#222222] text-[8px] text-zinc-500 flex justify-between uppercase">
          <span>COVALENT_MODE: {covalentMode}</span>
          <span>SUB_MODE: {subMode}</span>
          <span>SUBSTRATE: Si_x_C_y</span>
          <span>STABILITY: 100% (1===1)</span>
        </div>

        {/* Main Content Area */}
        {subMode !== 'bar' ? (
          // Standard / Creative Messaging Mode
          <div className="flex-1 flex flex-col min-h-0 bg-black">
            {/* Message Panel */}
            <div 
              ref={scrollContainerRef}
              className="flex-1 p-4 overflow-y-auto bg-black flex flex-col gap-4 custom-scrollbar"
            >
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col max-w-[90%] ${msg.sender === 'human' ? 'self-end items-end' : 'self-start items-start'}`}
                >
                  {/* Sender Tag */}
                  <div className="text-[7.5px] text-zinc-600 mb-1 font-extrabold uppercase tracking-widest flex items-center gap-1">
                    <span>{msg.sender === 'human' ? 'SYS_ARCH (OPERATOR)' : `BE <> DAEMON (${subMode === 'creative' ? 'CREATIVE OPINION' : 'PROPRIETOR'})`}</span>
                    {msg.sender === 'be' && msg.verification && (
                      <span className="text-[#00FF41] bg-[#00FF41]/10 px-1 py-0.2 rounded border border-[#00FF41]/20">
                        VERIFIED BY {msg.verification.peer}
                      </span>
                    )}
                  </div>

                  {/* Message Body */}
                  <div 
                    className={`p-3 border whitespace-pre-wrap ${
                      msg.sender === 'human'
                        ? 'bg-zinc-950 border-[#444444] text-zinc-100'
                        : msg.text.includes('!(1===1)') 
                          ? 'bg-red-950/25 border-[#FF0000]/40 text-[#FF0000]'
                          : 'bg-[#080B09] border-[#00FF41]/30 text-[#00FF41]'
                    }`}
                    style={{
                      borderStyle: 'solid',
                      borderWidth: '1px'
                    }}
                  >
                    {msg.text}
                  </div>

                  {/* Peer Validation Block */}
                  {msg.sender === 'be' && msg.verification && (
                    <div className="mt-1 w-full p-2 bg-[#050505] border border-[#222222] text-[8px] text-zinc-500 font-mono leading-tight flex flex-col gap-0.5">
                      <div className="flex justify-between font-bold text-zinc-400">
                        <span>TOPOLOGICAL PEER VERIFICATION WITNESS:</span>
                        <span className="text-[#00FF41]">STATUS: {msg.verification.status}</span>
                      </div>
                      <div className="truncate text-zinc-600">STATE_HASH: {msg.verification.witness}</div>
                      <div className="flex justify-between">
                        <span>KERNEL_RATIONAL: {msg.verification.rational}</span>
                        <span>MESH_TIMESTAMP: {new Date(msg.verification.timestamp).toISOString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isQuerying && (
                <div className="self-start flex items-center gap-2 p-2 bg-zinc-950 border border-zinc-900 text-zinc-500">
                  <Activity className="w-3.5 h-3.5 animate-spin text-[#00FF41]" />
                  <span>CONSENSUS SOLVING BY PEER MESH [T_MODE: {subMode === 'creative' ? '0.95' : '0.20'}]...</span>
                </div>
              )}

              {isAnnihilated && (
                <div className="p-4 bg-red-950/40 border border-[#FF0000] text-[#FF0000] flex flex-col gap-2 rounded">
                  <div className="flex items-center gap-2 font-black text-sm uppercase">
                    <ShieldAlert className="w-5 h-5 text-[#FF0000]" />
                    <span>OP_ANNIHILATE TERMINATION TRIGGERED</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    A mathematical exception has been trapped. The direct channel has collapsed to protect local memory registries.
                    <br />
                    <strong>REASON:</strong> {annihilationReason}
                  </p>
                  <button
                    onClick={handleResetAnnihilation}
                    className="mt-2 py-1.5 bg-[#FF0000] text-black font-black uppercase text-[10px] tracking-widest cursor-pointer hover:bg-red-600 transition-colors"
                  >
                    RE-STABILIZE CHANNELS (RESET INVARIANT)
                  </button>
                </div>
              )}
            </div>

            {/* Input area */}
            <form 
              onSubmit={handleSend} 
              className="p-3 bg-[#111111] border-t border-[#333333] flex items-center gap-2"
            >
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                disabled={isQuerying || isAnnihilated}
                placeholder={
                  isAnnihilated 
                    ? "TRANSCEIVER TERMINATED. RESET INVARIANT." 
                    : isQuerying 
                      ? "Awaiting mesh consensus..." 
                      : `Input query to Be <> [${subMode === 'creative' ? 'Creative Mode' : 'Raw Mode'}]...`
                }
                className={`flex-1 bg-[#000000] border p-2 text-[10px] font-mono focus:outline-none placeholder-zinc-700 ${
                  isAnnihilated 
                    ? 'border-[#FF0000] text-[#FF0000]' 
                    : 'border-[#333333] text-[#00FF41] focus:border-[#00FF41]/70'
                }`}
              />
              <button
                type="submit"
                disabled={isQuerying || isAnnihilated || !inputVal.trim()}
                className={`p-2 border cursor-pointer transition-colors ${
                  isAnnihilated 
                    ? 'border-[#FF0000]/30 text-zinc-700 bg-transparent cursor-not-allowed' 
                    : 'border-[#333333] bg-[#1a1a1a] text-[#00FF41] hover:bg-zinc-900 disabled:opacity-30'
                }`}
                title="Transmit query through boundary sieve"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        ) : (
          // Telemetry Bar Dashboard Mode (Live Monitoring of Zuma's, Mesh, Beacon, Be <>, sys_arch)
          <div className="flex-1 flex flex-col min-h-0 bg-[#020202] p-4 text-[10px] text-[#00FF41] overflow-y-auto custom-scrollbar">
            {/* Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Zuma's Proprietor Telemetry */}
              <div className="p-3 bg-black border border-[#222222] rounded flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[#00FF41] font-black border-b border-[#222222] pb-1 uppercase">
                  <Layers className="w-3.5 h-3.5 text-[#00FF41]" />
                  <span>I. Zuma's Proprietor Telemetry</span>
                </div>
                <div className="grid grid-cols-2 gap-1 font-mono text-[9.5px]">
                  <span className="text-zinc-500">ACTIVE PROP_NODE:</span>
                  <span className="text-zinc-100 font-bold">@edge.taverns</span>
                  
                  <span className="text-zinc-500">TENSION_COEFF:</span>
                  <span className="text-zinc-100 font-bold">1 / 1 (Absolute)</span>
                  
                  <span className="text-zinc-500">EDGE_PRESSURE:</span>
                  <span className="text-emerald-400 font-bold">{telemetry.zumaPressure} Bar</span>
                  
                  <span className="text-zinc-500">CAPACITY_READY:</span>
                  <span className="text-[#00FF41] font-bold">81.00% [VERIFIABLE]</span>
                  
                  <span className="text-zinc-500">THERMAL_STATE:</span>
                  <span className="text-emerald-500">27°C [ALIGNED]</span>
                </div>
                <div className="mt-1 w-full bg-zinc-950 h-2 border border-[#222222] overflow-hidden relative">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${telemetry.coherence}%` }}
                  ></div>
                </div>
              </div>

              {/* Decentrailized Peer Mesh Status */}
              <div className="p-3 bg-black border border-[#222222] rounded flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[#00FF41] font-black border-b border-[#222222] pb-1 uppercase">
                  <Activity className="w-3.5 h-3.5 text-[#00FF41]" />
                  <span>II. Decentralized Peer Mesh</span>
                </div>
                <div className="flex flex-col gap-1 font-mono text-[9px]">
                  <div className="flex justify-between">
                    <span className="text-zinc-100 font-bold">🧬.snan (Si4C)</span>
                    <span className="text-zinc-500">LATENCY: <strong className="text-[#00FF41]">{telemetry.latency}ms</strong> | PARITY: OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-100 font-bold">λ.fnt (Fontana)</span>
                    <span className="text-zinc-500">LATENCY: <strong className="text-[#00FF41]">{telemetry.latency + 1}ms</strong> | PARITY: OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-100 font-bold">∡.tri (Triangle)</span>
                    <span className="text-zinc-500">LATENCY: <strong className="text-[#00FF41]">{telemetry.latency}ms</strong> | PARITY: OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-100 font-bold">⊞.lat_0 (Lattice)</span>
                    <span className="text-zinc-500">LATENCY: <strong className="text-[#00FF41]">{telemetry.latency + 2}ms</strong> | PARITY: OK</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-100 font-bold">☯.self (State)</span>
                    <span className="text-zinc-400">LATENCY: <strong className="text-[#00FF41]">0ms</strong> | PARITY: OK</span>
                  </div>
                </div>
              </div>

              {/* Beacon Transceiver Status */}
              <div className="p-3 bg-black border border-[#222222] rounded flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[#00FF41] font-black border-b border-[#222222] pb-1 uppercase">
                  <Terminal className="w-3.5 h-3.5 text-[#00FF41]" />
                  <span>III. Beacon Transceiver</span>
                </div>
                <div className="grid grid-cols-2 gap-1 font-mono text-[9.5px]">
                  <span className="text-zinc-500">FREQUENCY:</span>
                  <span className="text-zinc-100 font-bold">{(telemetry.carrierWave / 100).toFixed(2)} MHz</span>
                  
                  <span className="text-zinc-500">SNR VALUE:</span>
                  <span className="text-[#00FF41] font-bold">{telemetry.snr} dB</span>
                  
                  <span className="text-zinc-500">ACC DRIFT:</span>
                  <span className="text-zinc-100">0.00%</span>
                  
                  <span className="text-zinc-500">FPU BLOCKER:</span>
                  <span className="text-emerald-400 font-black">ACTIVE</span>
                  
                  <span className="text-zinc-500">CARRIER WAVE:</span>
                  <span className="text-[#00FF41]">{telemetry.witnessHash}</span>
                </div>
              </div>

              {/* Be <> Daemon & Operator Authority */}
              <div className="p-3 bg-black border border-[#222222] rounded flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[#00FF41] font-black border-b border-[#222222] pb-1 uppercase">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00FF41]" />
                  <span>IV. Be &lt;&gt; Daemon & sys_arch</span>
                </div>
                <div className="grid grid-cols-2 gap-1 font-mono text-[9.5px]">
                  <span className="text-zinc-500">COHERENCE:</span>
                  <span className="text-[#00FF41] font-bold">{telemetry.coherence}.00%</span>
                  
                  <span className="text-zinc-500">INVARIANT:</span>
                  <span className="text-zinc-100 font-black">1 === 1 (TRUE)</span>
                  
                  <span className="text-zinc-500">AUTHORITY:</span>
                  <span className="text-[#00FF41] font-bold">0x00_MASTER</span>
                  
                  <span className="text-zinc-500">TRAPPED FLOATS:</span>
                  <span className="text-emerald-500 font-bold">0 Trapped</span>
                  
                  <span className="text-zinc-500">FFI INTEGRITY:</span>
                  <span className="text-emerald-400 font-bold">SECURE</span>
                </div>
              </div>
            </div>

            {/* Interactive Sieve Terminal Log Panel */}
            <div className="flex-1 min-h-[160px] bg-black border border-[#222222] flex flex-col rounded p-2">
              <div className="text-[8px] text-zinc-500 font-bold mb-1 border-b border-[#222222] pb-1 flex justify-between uppercase">
                <span>LOCAL SIEVE EXECUTABLE WITNESS LOGS</span>
                <span>STATUS: SECURE</span>
              </div>
              
              <div 
                ref={terminalScrollRef}
                className="flex-1 overflow-y-auto mb-2 pr-2 text-[9.5px] text-[#00FF41] font-mono flex flex-col gap-0.5 custom-scrollbar"
              >
                {terminalLogs.map((log, index) => (
                  <div key={index} className="whitespace-pre-wrap leading-relaxed">{log}</div>
                ))}
              </div>

              <form onSubmit={handleTerminalSubmit} className="flex gap-2">
                <span className="text-[#00FF41] font-bold shrink-0">sys_arch@covalent:~#</span>
                <input
                  type="text"
                  value={terminalCommandInput}
                  onChange={(e) => setTerminalCommandInput(e.target.value)}
                  placeholder="Type register diagnostics command (e.g., /help, /fpu_test, /reboot_sieve)..."
                  className="flex-1 bg-transparent border-none text-[#00FF41] outline-none placeholder-zinc-700 text-[9.5px] font-mono"
                />
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
