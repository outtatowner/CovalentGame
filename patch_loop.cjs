const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetLoop = `            if (is0xSWModeRef.current) {
               onAddLog(\`[0xSW] Generating next puzzle configuration...\`, "system");
               setTimeout(() => {
                 if (!isCancelled) generate_next_puzzle_via_gemini_request_to_covalent();
               }, 2000);
            } else {`;

const replaceLoop = `            if (is0xSWModeRef.current) {
               onAddLog(\`[0xSW] Generating next puzzle configuration...\`, "system");
               setTimeout(() => {
                 // Ignore isCancelled here, as nodes updating might have cancelled the effect
                 generate_next_puzzle_via_gemini_request_to_covalent();
               }, 2000);
            } else {`;

file = file.replace(targetLoop, replaceLoop);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Fixed infinite loop cancellation");
