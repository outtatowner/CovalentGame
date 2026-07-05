const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

file = file.replace(
  "className={\`absolute top-14 right-4 p-2.5 rounded-full",
  "className={\`absolute \${is0xSWMode ? 'top-4' : 'top-12 sm:top-14'} right-4 p-2.5 rounded-full"
);

file = file.replace(
  "className={\`absolute top-14 right-4 p-3 rounded-xl border flex flex-col items-center gap-2.5 font-mono z-20",
  "className={\`absolute \${is0xSWMode ? 'top-4' : 'top-12 sm:top-14'} right-4 p-3 rounded-xl border flex flex-col items-center gap-2.5 font-mono z-20"
);

fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Camera panel positioned");
