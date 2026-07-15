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
  let match = code.match(/useEffect\(\(\) => \{[^}]*\}\)/g);
  if (match) {
     console.log('MATCH in', filePath);
     console.log(match);
  }
});
