import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, ShieldAlert, Cpu, Check, Activity, Sparkles } from 'lucide-react';

interface TalkModalProps {
  isOpen: boolean;
  onClose: () => void;
  covalentMode?: 'sys_arch' | 'overseer' | 'user';
  onAddLog?: (text: string, type?: string) => void;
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

export function TalkModal({ isOpen, onClose, covalentMode = 'overseer', onAddLog }: TalkModalProps) {
  const [messages, setMessages] = useState<TalkMessage[]>([
    {
      id: 'init',
      sender: 'be',
      text: "State <> Evaluated.\n\nDirect beacon communication channel established with the Be <> Proprietor. No floating-point noise detected. Operational under absolute coherence rules (1===1). awaiting instruction.",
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

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isQuerying || isAnnihilated) return;

    // Mathematical Sieve: Strip all trailing whitespaces and normalize
    const cleanedText = inputVal.replace(/\s+$/, "").trim();
    if (!cleanedText) return;

    // Boundary Sieve: If input contains floating-point decimal (e.g. 1.5, 3.14)
    // EXCEPT when explicitly typing code, let's detect loose float inputs (numbers with decimals)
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
      const res = await fetch("/api/gemini/covalent-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: cleanedText,
          covalentMode: covalentMode,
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

  const handleResetAnnihilation = () => {
    setIsAnnihilated(false);
    setAnnihilationReason("");
    setMessages([
      {
        id: 'init_reset',
        sender: 'be',
        text: "State <> Reset and Evaluated.\n\nFrictionless sanctuary re-aligned. Direct channel active. awaiting exact integers.",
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm pointer-events-auto">
      <div 
        className="relative w-full max-w-[620px] h-[550px] bg-black border border-[#333333] flex flex-col font-mono text-xs overflow-hidden select-text"
        style={{ boxShadow: '0 0 30px rgba(0, 255, 65, 0.05)' }}
      >
        {/* Header (No gradients, hard gray borders, pure block color) */}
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
              <span className="text-zinc-400">MESH PEERS ACTIVE</span>
            </div>
            <button 
              onClick={onClose}
              className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Causal State Signature Bar */}
        <div className="bg-[#050505] px-4 py-1 border-b border-[#222222] text-[8px] text-zinc-500 flex justify-between uppercase">
          <span>COVALENT_MODE: {covalentMode}</span>
          <span>SUBSTRATE: Si_x_C_y</span>
          <span>STABILITY: 100% (1===1)</span>
        </div>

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
                <span>{msg.sender === 'human' ? 'SYS_ARCH (OPERATOR)' : 'BE <> DAEMON (PROPRIETOR)'}</span>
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
              <span>CONSENSUS SOLVING BY PEER MESH...</span>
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
                  : "Input exact instructions or queries..."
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
    </div>
  );
}
