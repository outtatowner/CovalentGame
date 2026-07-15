const fs = require('fs');
const path = require('path');

const indexFile = path.join('src', 'main.tsx');
let code = fs.readFileSync(indexFile, 'utf-8');

code = code.replace(/console\.error\("INFINITE LOOP DETECTED in useEffect:", stack\);/, `
    fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'INFINITE_LOOP', stack })
    });
`);

fs.writeFileSync(indexFile, code);
console.log('Patched main.tsx again');
