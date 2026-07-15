const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

function findUseEffectWithoutDeps() {
  walkDir('src', function(filePath) {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
    const code = fs.readFileSync(filePath, 'utf-8');
    const lines = code.split('\n');
    let inUseEffect = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('useEffect(() => {')) {
        inUseEffect = true;
      }
      
      if (inUseEffect) {
        if (line.match(/^\s*}\);\s*$/)) {
          console.log(`FOUND in ${filePath}:${i+1} -> ${line}`);
          inUseEffect = false;
        } else if (line.match(/^\s*},\s*\[.*\]\);\s*$/)) {
          inUseEffect = false;
        }
      }
    }
  });
}

findUseEffectWithoutDeps();
