const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentColor.tsx', 'utf-8');

code = code.replace(/className="hidden sm:flex items-center/g, 'className="flex items-center');

fs.writeFileSync('src/components/CovalentColor.tsx', code);
