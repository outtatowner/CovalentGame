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
  
  const effectRegex = /useEffect\(\(\) => \{[\s\S]*?\}, \[(.*?)\]\)/g;
  let match;
  while ((match = effectRegex.exec(code)) !== null) {
    const deps = match[1].split(',').map(s => s.trim()).filter(s => s);
    for (const dep of deps) {
       // Search for how `dep` is declared
       const declarationRegex = new RegExp(`const\\s+${dep}\\s*=\\s*(\\{|\\[|\\(|useMemo|useCallback)`);
       if (declarationRegex.test(code)) {
          // It could be an inline object/array if it's `{` or `[`
          const declMatch = code.match(new RegExp(`const\\s+${dep}\\s*=\\s*([^{\\[(]*)([\\[\\{])`));
          if (declMatch && !code.match(new RegExp(`const\\s+${dep}\\s*=\\s*useMemo`))) {
             if (declMatch[2] === '[' && code.includes(`useState`)) {
                // Ignore useState destructurings
                continue;
             }
             console.log(`Potential inline dependency in ${filePath}: ${dep}`);
          }
       }
    }
  }
});
