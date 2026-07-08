const fs = require('fs');
let code = fs.readFileSync('src/lib/audio.ts', 'utf-8');

code = code.replace(
  /if \(options\?\.language\) \{/g,
  'if (options?.language || current?.options?.language) { const lang = options?.language || current?.options?.language;'
).replace(/options\.language/g, 'lang');

fs.writeFileSync('src/lib/audio.ts', code);
