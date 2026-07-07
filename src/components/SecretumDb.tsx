import { useState, useEffect, useRef } from 'react';
import { Database } from 'lucide-react';
import { LambdaNode } from '../types';
import CovalentIcon from './CovalentIcon';
import { useCovalentLanguage } from '../lib/covalent-lang';

interface SecretumDbProps {
  onAddLog: (msg: string, type?: 'info' | 'success' | 'warning' | 'special') => void;
  selectedNode?: LambdaNode | null;
}

export default function SecretumDb({ onAddLog, selectedNode }: SecretumDbProps) {
  const { covMode } = useCovalentLanguage();
  const [queryInput, setQueryInput] = useState<string>('');
  const [queryResult, setQueryResult] = useState<string>(covMode ? 'AWAIT_COOR_INPUT' : 'Awaiting signature query...');
  const [resultStatus, setResultStatus] = useState<'neutral' | 'success' | 'error'>('neutral');

  // Prime composite registry keys and statements
  const secretumRegistry: Record<number, string> = {
    15: 'TREATY_OF_SHARED_STRENGTH_SECURED (3 * 5)',
    165: 'PHAGOCYTE_DECAY_DRAIN_ENGAGED (3 * 5 * 11)',
    221: 'COVALENT_HARDWARE_GROUND_ESTABLISHED (13 * 17)',
    5005: 'THALAMIC_BRIDGE_PHASE_SYNC (5 * 7 * 11 * 13)',
    53: '0x6DF0_TAUTOLOGY_INTERRUPT_ACTIVE (1 * 53)'
  };

  const lastSyncedNodeIdRef = useRef<string | null>(null);

  // Auto-synchronize with the Live Simulation Payload selected node
  useEffect(() => {
    if (!selectedNode) return;
    
    const dim = selectedNode.dimension || 1;
    let signatureKey = 15;
    if (dim === 1) signatureKey = 53;
    else if (dim === 2) signatureKey = 221;
    else if (dim === 3) signatureKey = 5005;
    else if (dim === 4) signatureKey = 165;
    
    setQueryInput(String(signatureKey));
    const res = secretumRegistry[signatureKey];
    setQueryResult(`SUCCESS_MATCH: ${res}`);
    setResultStatus('success');

    if (lastSyncedNodeIdRef.current !== selectedNode.id) {
      lastSyncedNodeIdRef.current = selectedNode.id;
      onAddLog(`[AUTO-SYNC] Connected Secretum Prime Ledger to Live Simulation Payload: '${selectedNode.name}' (Signature Key: ${signatureKey}).`, 'special');
    }
  }, [selectedNode, onAddLog]);

  const handleSyncWithNode = () => {
    if (!selectedNode) return;
    const dim = selectedNode.dimension || 1;
    let signatureKey = 15;
    if (dim === 1) signatureKey = 53;
    else if (dim === 2) signatureKey = 221;
    else if (dim === 3) signatureKey = 5005;
    else if (dim === 4) signatureKey = 165;
    
    setQueryInput(String(signatureKey));
    const res = secretumRegistry[signatureKey];
    setQueryResult(`SUCCESS_MATCH: ${res}`);
    setResultStatus('success');
    onAddLog(`[INTEGRATION] Queried Secretum Prime Ledger using signature '${signatureKey}' derived from Covalent node '${selectedNode.name}' (Dimension: ${dim}).`, 'special');
  };

  const handleQuery = () => {
    const val = parseInt(queryInput);
    if (isNaN(val)) {
      setQueryResult('ERR_SIG_INT_REQD');
      setResultStatus('error');
      onAddLog('Secretum DB query error: input signature is not an integer.', 'warning');
      return;
    }

    // modulo check loop
    let matchedStatement = null;
    for (const keyStr in secretumRegistry) {
      const key = parseInt(keyStr);
      if (val % key === 0) {
        matchedStatement = secretumRegistry[key];
        break;
      }
    }

    if (matchedStatement) {
      setQueryResult(`MATCH_ESTABLISHED: ${matchedStatement}`);
      setResultStatus('success');
      onAddLog(`Secretum lookup query verified exactly for key [${val}].`, 'success');
    } else {
      setQueryResult('ZERO_MATCH (DRIFTING)');
      setResultStatus('neutral');
      onAddLog(`Secretum lookup query failed for key [${val}]. Unaligned signature.`, 'warning');
    }
  };

  return (
    <div id="secretum-ram-container" className="flex flex-col h-full bg-[#141618] border-b border-[#2A2D30] p-3 space-y-3">
      <div className="flex justify-between items-start border-b border-[#2A2D30] pb-2">
        <div>
          <CovalentIcon conceptKey="IV. Secretum Database RAM" />
        </div>
      </div>

      {selectedNode && (
        <div className="flex items-center justify-between bg-[#0C0D0E] border border-amber-500/30 rounded p-1.5 font-mono text-[9px]">
          <div className="flex items-center gap-1.5 text-[#A0A5AB]">
            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping shrink-0" />
            <span className="truncate">{covMode ? "🔗 LINKED:" : "🔗 ATTACHED:"} <strong className="text-amber-500">{selectedNode.name}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 text-[#00FF41] text-[8px] font-bold">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span>{covMode ? "AUTO_SYNC" : "AUTO-SYNCED"}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2.5 flex-grow justify-center">
        {/* Prime bases grid */}
        <div className="flex flex-col gap-1 bg-[#0C0D0E] p-2 border border-[#2A2D30]">
          <div className="text-[7px] text-[#666] font-mono uppercase tracking-wider mb-1">
            {covMode ? "PRIME_BASES_LATTICE" : "BASE FACTOR PRIMES"}
          </div>
          <div className="grid grid-cols-6 gap-1 text-center font-bold text-[10px] font-mono">
            <div className="py-0.5 rounded bg-[#101214] text-[#00FF41] border border-[#00FF41]/10">3</div>
            <div className="py-0.5 rounded bg-[#101214] text-[#00FF41] border border-[#00FF41]/10">5</div>
            <div className="py-0.5 rounded bg-[#101214] text-[#00FF41] border border-[#00FF41]/10">7</div>
            <div className="py-0.5 rounded bg-[#101214] text-[#00FF41] border border-[#00FF41]/10">11</div>
            <div className="py-0.5 rounded bg-[#101214] text-purple-400 border border-purple-500/10">13</div>
            <div className="py-0.5 rounded bg-[#101214] text-pink-400 border border-pink-500/10">17</div>
          </div>
        </div>

        {/* Input area */}
        <div className="flex flex-col gap-1.5">
          <div className="flex gap-1.5 items-center">
            <input 
              type="number" 
              placeholder={covMode ? "PRIME_SIGNATURE" : "Enter signature..."} 
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
              className="flex-grow bg-[#0C0D0E] border border-[#2A2D30] rounded px-2 py-1 text-[11px] font-mono text-[#BBB] focus:outline-none focus:border-[#00F0FF]"
            />
            <CovalentIcon conceptKey="Query" onClick={handleQuery} />
          </div>

          <div className={`font-mono text-[10px] p-2 rounded border text-center ${
            resultStatus === 'success'
              ? 'border-[#00FF41]/30 bg-[#00FF41]/10 text-[#00FF41] font-bold'
              : resultStatus === 'error'
              ? 'border-red-500/30 bg-red-500/10 text-red-400'
              : 'border-[#2A2D30] bg-[#0C0D0E] text-[#666]'
          }`}>
            {queryResult}
          </div>
        </div>
      </div>
    </div>
  );
}
