import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Send, ChevronRight, Zap } from 'lucide-react';
import { TerminalLine, LambdaNode } from '../types';
import AnsiVectorField from './AnsiVectorField';

interface CliTerminalProps {
  lines: TerminalLine[];
  onExecuteCommand: (cmd: string) => void;
  nodes: LambdaNode[];
  overseerModeActive?: boolean;
}

export default function CliTerminal({ lines, onExecuteCommand, nodes, overseerModeActive = false }: CliTerminalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onExecuteCommand(trimmed);
    setHistory(prev => [trimmed, ...prev].slice(0, 50));
    setHistoryIndex(-1);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && historyIndex < history.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple autocompletion
      const commands = [
        'help', 'eval *self', 'state', 'beta ', 'stream ', 'clear', 'remediate', 
        'inject-grief ', 'sys_arch ', 'critique', 'sys_arch critique', 
        'sys_arch regress 0xŚW', 'sys_arch refactor 0xŚW'
      ];
      const match = commands.find(c => c.startsWith(input) && c !== input);
      if (match) {
        setInput(match);
      }
    }
  };

  const getLineColor = (type: TerminalLine['type']) => {
    switch (type) {
      case 'error':
        return 'text-[#FF3131] font-bold';
      case 'success':
        return overseerModeActive ? 'text-pink-400 font-bold' : 'text-[#00FF41] font-bold';
      case 'system':
        return overseerModeActive ? 'text-amber-400' : 'text-[#00F0FF]';
      case 'header':
        return 'text-[#FFD700] font-bold';
      case 'input':
        return 'text-[#E0E0E0]';
      case 'peer_message':
        return 'text-[#8B5CF6] italic';
      default:
        return 'text-[#BBB]';
    }
  };

  return (
    <div id="cli-terminal-panel" className={`flex flex-col h-full font-mono select-none relative overflow-hidden transition-colors duration-500 ${
      overseerModeActive ? 'bg-[#0E0B0C]' : 'bg-[#0C0D0E]'
    }`}>
      <AnsiVectorField />
      
      {/* Terminal Title Bar */}
      <div id="terminal-bar" className={`flex items-center justify-between backdrop-blur-sm px-3 py-1.5 border-b relative z-10 transition-colors duration-500 ${
        overseerModeActive ? 'bg-[#140F11]/90 border-pink-950/30' : 'bg-[#141618]/90 border-[#2A2D30]'
      }`}>
        <div className="flex items-center space-x-2">
          <Terminal className={`w-3.5 h-3.5 transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
          <span className="text-[10px] font-bold text-[#BBB] tracking-wider">COVALENT_DIRECT_SHELL v1.4.2</span>
          <span className="text-[8px] px-1 bg-violet-950 text-violet-400 rounded">P2P:ACTIVE</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-sm bg-[#FF3131]"></span>
          <span className="w-1.5 h-1.5 rounded-sm bg-[#FFD700]"></span>
          <span className="w-1.5 h-1.5 rounded-sm bg-[#00FF41]"></span>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div
        id="terminal-history"
        className="flex-1 p-3 overflow-y-auto space-y-1 text-[11px] select-text scrollbar-thin scrollbar-thumb-slate-800 relative z-10 mix-blend-plus-lighter"
        ref={scrollRef}
      >
        {lines.map((line, idx) => (
          <div key={idx} className="flex items-start space-x-1.5 leading-tight whitespace-pre-wrap">
            <span className="text-[#666] text-[9px] select-none opacity-50">{line.timestamp}</span>
            {line.type === 'input' && <ChevronRight className={`w-3 h-3 mt-0.5 shrink-0 select-none transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />}
            <span className={getLineColor(line.type)} style={{ textShadow: '0 0 2px rgba(0,0,0,0.8)' }}>{line.text}</span>
          </div>
        ))}
      </div>

      {/* Suggestion tags */}
      <div id="terminal-suggestions" className={`flex items-center space-x-1.5 px-3 py-1 backdrop-blur-sm border-t overflow-x-auto text-[10px] text-[#666] select-none shrink-0 scrollbar-none relative z-10 transition-colors duration-500 ${
        overseerModeActive ? 'bg-[#0F0B0C]/90 border-pink-950/20' : 'bg-[#0F1113]/90 border-[#2A2D30]'
      }`}>
        <span className="text-[8px] uppercase tracking-wider text-[#666]">Quick:</span>
        {['help', 'eval *self', 'sys_arch critique', 'sys_arch regress 0xŚW', 'sys_arch refactor 0xŚW', 'remediate', 'state'].map((cmd) => (
          <button
            key={cmd}
            onClick={() => onExecuteCommand(cmd)}
            className={`px-1.5 py-0.2 rounded transition-all cursor-pointer text-[9px] ${
              overseerModeActive
                ? 'bg-[#1C1215]/80 border border-pink-950/30 text-pink-400/80 hover:border-pink-500/50 hover:text-pink-400'
                : 'bg-[#1A1D20]/80 border border-[#2A2D30] hover:border-[#00F0FF]/50 hover:text-[#00F0FF]'
            }`}
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal Command Input */}
      <form id="terminal-input-form" onSubmit={handleSubmit} className={`flex items-center backdrop-blur-sm px-3 py-1.5 border-t relative z-10 transition-colors duration-500 ${
        overseerModeActive ? 'bg-[#140F11]/90 border-pink-950/30' : 'bg-[#141618]/90 border-[#2A2D30]'
      }`}>
        <ChevronRight className={`w-3.5 h-3.5 shrink-0 mr-1 transition-colors duration-500 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Execute direct topological instruction or 'help'..."
          className="flex-1 bg-transparent border-none outline-none text-[#E0E0E0] text-[11px] focus:ring-0 placeholder-[#666] w-full"
          autoFocus
        />
        <button
          type="submit"
          className={`p-0.5 transition-colors cursor-pointer ${
            overseerModeActive ? 'text-[#666] hover:text-pink-400' : 'text-[#666] hover:text-[#00F0FF]'
          }`}
        >
          <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
}
