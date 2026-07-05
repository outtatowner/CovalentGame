const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetContainer = `<div className={\`flex-1 flex flex-row relative bg-[#181A1D] text-[#E0E0E0] select-none h-full min-h-0 overflow-hidden \${is0xSWMode ? 'fixed inset-0 z-[100]' : ''}\`}>`;
const newContainer = `<div className={\`flex flex-row bg-[#181A1D] text-[#E0E0E0] select-none min-h-0 overflow-hidden \${is0xSWMode ? 'fixed inset-0 z-[100]' : 'relative flex-1 h-full'}\`}>`;

file = file.replace(targetContainer, newContainer);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Fixed relative/fixed conflict");
