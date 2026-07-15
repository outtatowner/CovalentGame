const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('src', function(filePath) {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
  const code = fs.readFileSync(filePath, 'utf-8');
  
  // Extract all useEffect blocks
  const effectRegex = /useEffect\(\(\) => \{([\s\S]*?)\},\s*\[([\s\S]*?)\]\);/g;
  let match;
  while ((match = effectRegex.exec(code)) !== null) {
    const body = match[1];
    const deps = match[2].split(',').map(s => s.trim()).filter(s => s);
    
    // Check if it sets state
    const setMatches = [...body.matchAll(/set([A-Z][a-zA-Z0-9_]*)\(/g)];
    for (const setMatch of setMatches) {
      const stateName = setMatch[1].charAt(0).toLowerCase() + setMatch[1].slice(1); // e.g. setNodes -> nodes
      if (deps.includes(stateName)) {
        console.log(`WARNING: Loop detected in ${filePath}! Sets ${stateName} which is a dependency.`);
      }
    }
  }
});
