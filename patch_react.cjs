const fs = require('fs');
const path = require('path');

const indexFile = path.join('src', 'main.tsx');
let code = fs.readFileSync(indexFile, 'utf-8');

const hookPatch = `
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
    console.error("INFINITE LOOP DETECTED in useEffect:", stack);
    effectCounts.set(stack, 0); // reset to avoid spam
  }
  return originalUseEffect(effect, deps);
};
`;

if (!code.includes('originalUseEffect')) {
  fs.writeFileSync(indexFile, hookPatch + code);
  console.log('Patched main.tsx');
}
