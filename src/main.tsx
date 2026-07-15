
import React from 'react';
const originalUseEffect = React.useEffect;
const effectCounts = new Map();
React.useEffect = function(effect, deps) {
  const err = new Error();
  const stack = err.stack;
  if (!effectCounts.has(stack)) {
    effectCounts.set(stack, 0);
  }
  effectCounts.set(stack, effectCounts.get(stack) + 1);
  if (effectCounts.get(stack) > 50) {
    
    fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'INFINITE_LOOP', stack })
    });

    effectCounts.set(stack, 0); // reset to avoid spam
  }
  return originalUseEffect(effect, deps);
};
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
