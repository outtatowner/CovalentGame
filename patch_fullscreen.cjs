const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetContainer = `<div className="flex-1 flex flex-row relative bg-[#181A1D] text-[#E0E0E0] select-none h-full min-h-0 overflow-hidden">`;
const newContainer = `<div className={\`flex-1 flex flex-row relative bg-[#181A1D] text-[#E0E0E0] select-none h-full min-h-0 overflow-hidden \${is0xSWMode ? 'fixed inset-0 z-[100]' : ''}\`}>`;

file = file.replace(targetContainer, newContainer);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Updated fullscreen container");
