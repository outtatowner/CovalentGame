const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetFetch = `    try {
      const response = await fetch("/api/gemini/generate-puzzle", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });`;

const replaceFetch = `    try {
      const variations = [
        "High layers, low sectors, deep warp",
        "Minimalist, low layers, perfect symmetry",
        "Chaotic structural fragmentation (high entropy)",
        "Densely packed toroid with extreme warp",
        "Balanced silicon lattice, moderate layers",
        "Extreme high sector count, ultra thin layers",
        "Focus on chiral_star patterns with low warp"
      ];
      const randomVar = variations[Math.floor(Math.random() * variations.length)];
      
      const response = await fetch("/api/gemini/generate-puzzle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ geometryVariation: randomVar })
      });`;

file = file.replace(targetFetch, replaceFetch);

fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Covalent color updated.");
