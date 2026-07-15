const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentMpegStreamer.tsx', 'utf-8');

const regex = /import \{ Film, Download, Cpu/m;
code = code.replace(regex, "import * as htmlToImage from 'html-to-image';\nimport { Film, Download, Cpu");

fs.writeFileSync('src/components/CovalentMpegStreamer.tsx', code);
