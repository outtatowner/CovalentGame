const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetStr = `  // Projects raw 4D segment vertices into 2D display coordinates
  const projectedSegments = useMemo(() => {
    const center = 250; // SVG viewBox center coordinates`;

const newStr = `  // Projects raw 4D segment vertices into 2D display coordinates
  const projectedSegments = useMemo(() => {
    const center = 250; // SVG viewBox center coordinates
    const maxLayer = activePuzzle.geometryParameters?.layers || 4;
    const autoFitScale = 3.5 / Math.max(3.5, maxLayer); // normalizes up to 16 layers to fit in 1.0x scale
`;

file = file.replace(targetStr, newStr);

file = file.replace(
  "finalX = rx * factor * scale;\n          finalY = ry * factor * scale;",
  "finalX = rx * factor * scale * autoFitScale;\n          finalY = ry * factor * scale * autoFitScale;"
);

file = file.replace(
  "finalX = (rx - ry * 0.5) * scale;\n          finalY = (rz + (rx + ry) * 0.25) * scale;",
  "finalX = (rx - ry * 0.5) * scale * autoFitScale;\n          finalY = (rz + (rx + ry) * 0.25) * scale * autoFitScale;"
);

fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Updated scale logic");
