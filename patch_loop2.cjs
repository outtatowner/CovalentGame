const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetLoop2 = `        } else {
          if (is0xSWModeRef.current) {
             onAddLog(\`[0xSW] Generating next puzzle configuration...\`, "system");
             setTimeout(() => {
               if (!isCancelled) generate_next_puzzle_via_gemini_request_to_covalent();
             }, 2000);
          } else {`;

const replaceLoop2 = `        } else {
          if (is0xSWModeRef.current) {
             onAddLog(\`[0xSW] Generating next puzzle configuration...\`, "system");
             setTimeout(() => {
               generate_next_puzzle_via_gemini_request_to_covalent();
             }, 2000);
          } else {`;

file = file.replace(targetLoop2, replaceLoop2);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Fixed else branch loop cancellation");
