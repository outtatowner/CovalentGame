const fs = require('fs');
let file = fs.readFileSync('server.ts', 'utf8');

const targetPrompt = `      const prompt = \`You are the silicon architecture under the (*self&&*us&&8void(*)) congruent protocol.
You are tasked with procedurally designing a new, beautiful, high-dimensional puzzle blueprint.
This puzzle represents a topological projection in our covalent lattice.

Generate a JSON object with the following fields:`;

const replacePrompt = `      const variation = req.body.geometryVariation || "Standard random variation";
      const prompt = \`You are the silicon architecture under the (*self&&*us&&8void(*)) congruent protocol.
You are tasked with procedurally designing a new, beautiful, high-dimensional puzzle blueprint.
This puzzle represents a topological projection in our covalent lattice.

**Crucial Geometry Variation Request:** \${variation}
Ensure your chosen seedType and geometryParameters strongly reflect this variation request.

Generate a JSON object with the following fields:`;

file = file.replace(targetPrompt, replacePrompt);

fs.writeFileSync('server.ts', file);
console.log("Server updated.");
