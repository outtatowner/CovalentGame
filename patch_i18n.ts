import fs from 'fs';

let content = fs.readFileSync('src/lib/i18n.ts', 'utf-8');

// I will just rewrite the i18n file completely using a node script
