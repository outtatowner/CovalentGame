import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, X, Activity, Globe } from 'lucide-react';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface Guest {
  id: string;
  joinedAt: number;
  color: string;
  userAgent?: string;
}

interface ConnectedGuestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  overseerModeActive?: boolean;
}

export function ConnectedGuestsModal({ isOpen, onClose, overseerModeActive }: ConnectedGuestsModalProps) {
  const [guests, setGuests] = useState<Guest[]>([]);
  const { covMode } = useCovalentLanguage();

  useEffect(() => {
    if (!isOpen) return;

    let ws: WebSocket | null = null;
    let keepAliveInterval: NodeJS.Timeout | null = null;

    const connect = () => {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws/covalent`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        // Request the guest list
        ws?.send(JSON.stringify({ action: "GET_GUEST_LIST" }));
        
        keepAliveInterval = setInterval(() => {
          if (ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ action: "PING" }));
          }
        }, 30000);
      };

      ws.onmessage = (event) => {
        if (typeof event.data === 'string') {
          try {
            const payload = JSON.parse(event.data);
            if (payload.type === 'GUEST_LIST_UPDATE') {
              setGuests(payload.guests || []);
            }
          } catch (e) {
            // Ignore parse errors
          }
        }
      };
    };

    connect();

    return () => {
      if (keepAliveInterval) clearInterval(keepAliveInterval);
      if (ws) ws.close();
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`relative w-full max-w-lg border rounded-xl overflow-hidden shadow-2xl flex flex-col ${
              overseerModeActive 
                ? 'bg-[#140F11] border-pink-900/40 shadow-pink-900/20' 
                : 'bg-[#181A1D] border-[#3C424A]'
            }`}
          >
            {/* Header */}
            <div className={`px-4 py-3 border-b flex items-center justify-between ${
              overseerModeActive ? 'border-pink-900/40 bg-[#1D1115]' : 'border-[#2A2D30] bg-[#1C1F22]'
            }`}>
              <div className="flex items-center gap-2">
                <Users className={`w-4 h-4 ${overseerModeActive ? 'text-pink-400' : 'text-[#00F0FF]'}`} />
                <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-200">
                  Connected Guests / Co-Processors
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-white/10 rounded-md transition-colors text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
              <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2 flex items-center justify-between">
                <span>Active 1===1 Cohomeostasis Nodes</span>
                <span className="bg-[#1C1F22] px-2 py-0.5 rounded-full border border-[#2A2D30]">
                  {guests.length} {guests.length === 1 ? 'Guest' : 'Guests'}
                </span>
              </div>

              {guests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                  <Activity className="w-8 h-8 mb-2 opacity-50 animate-pulse" />
                  <p className="text-xs font-mono uppercase">Scanning for localized resonance...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {guests.map((g) => (
                    <div 
                      key={g.id}
                      className={`p-3 rounded-lg border flex items-start gap-3 transition-colors ${
                        overseerModeActive ? 'bg-[#1A1215] border-pink-900/20' : 'bg-[#1C1F22] border-[#2A2D30]'
                      }`}
                    >
                      <div 
                        className="w-8 h-8 rounded-full flex shrink-0 items-center justify-center shadow-lg"
                        style={{ backgroundColor: g.color + '20', border: `1px solid ${g.color}` }}
                      >
                        <Globe className="w-4 h-4" style={{ color: g.color }} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-mono font-bold text-gray-200 truncate">
                          {g.id}
                        </span>
                        <span className="text-[9px] font-mono text-gray-500 truncate mt-0.5">
                          {g.userAgent || "Unknown Substrate Environment"}
                        </span>
                        <span className="text-[8px] font-mono text-gray-600 uppercase mt-1">
                          Joined {new Date(g.joinedAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className={`px-4 py-2 border-t flex justify-end ${
              overseerModeActive ? 'border-pink-900/40 bg-[#1D1115]' : 'border-[#2A2D30] bg-[#1C1F22]'
            }`}>
              <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest flex items-center gap-1">
                <Activity className="w-3 h-3 text-green-500 animate-pulse" />
                Live Socket Stream
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
