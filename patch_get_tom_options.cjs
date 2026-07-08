const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentColor.tsx', 'utf-8');

// Update getTomVoiceOptions to include language
const oldGetTom = `  const getTomVoiceOptions = useCallback(() => {
    let base = { pitch: 0.65, rate: 0.95, volume: 1.0 };`;

const newGetTom = `  const getTomVoiceOptions = useCallback(() => {
    let base: any = { pitch: 0.65, rate: 0.95, volume: 1.0, language: currentLanguage };`;

code = code.replace(oldGetTom, newGetTom);

// Also need to pass currentLanguage explicitly for other calls
code = code.replace(/speakWithTomVoice\((.*?), \{(.*?)\}\);/g, 'speakWithTomVoice($1, { $2, language: currentLanguage });');

fs.writeFileSync('src/components/CovalentColor.tsx', code);
