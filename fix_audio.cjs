const fs = require('fs');
let code = fs.readFileSync('src/lib/audio.ts', 'utf-8');

// Replace the inner utterance creation
const oldUtterance = 'const utterance = new SpeechSynthesisUtterance(spokenText);';
const newUtterance = `const utterance = new SpeechSynthesisUtterance(spokenText);
        if (options?.language) {
          if (options.language === 'pl') utterance.lang = 'pl-PL';
          else if (options.language === 'fr') utterance.lang = 'fr-FR';
          else if (options.language === 'ne') utterance.lang = 'ne-NP';
          else utterance.lang = 'en-US';
        } else {
          utterance.lang = 'en-US';
        }`;
code = code.replace(oldUtterance, newUtterance);

// Now update the voice selection. Let's just update both Melissa and Tom to prefer utterance.lang.
// We will replace the block from "let chosenVoice;" up to "if (!chosenVoice) {"
const oldVoiceBlock = `        let chosenVoice;
        if (options?.isMelissaMode) {
          // Look for a female voice first
          chosenVoice = voices.find(v => 
            (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
            (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha')) &&
            v.lang.startsWith('en')
          );
          if (!chosenVoice) {
            chosenVoice = voices.find(v => 
              (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('hazel')) &&
              v.lang.startsWith('en')
            );
          }
        } else {
          chosenVoice = voices.find(v => 
            (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
            v.name.toLowerCase().includes('male') && 
            v.lang.startsWith('en')
          );
          
          if (!chosenVoice) {
            chosenVoice = voices.find(v => 
              v.name.toLowerCase().includes('david') || 
              v.name.toLowerCase().includes('male') ||
              v.name.toLowerCase().includes('zira')
            );
          }
        }

        if (!chosenVoice) {
          chosenVoice = voices.find(v => v.lang.startsWith('en'));
        }`;

const newVoiceBlock = `        let chosenVoice;
        const targetLang = utterance.lang.split('-')[0];
        
        if (options?.isMelissaMode) {
          // Look for a female voice first
          chosenVoice = voices.find(v => 
            v.lang.startsWith(targetLang) && 
            (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
            (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha'))
          );
          if (!chosenVoice) {
            chosenVoice = voices.find(v => 
              v.lang.startsWith(targetLang) && 
              (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha') || v.name.toLowerCase().includes('hazel'))
            );
          }
        } else {
          chosenVoice = voices.find(v => 
            v.lang.startsWith(targetLang) && 
            (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
            v.name.toLowerCase().includes('male')
          );
          
          if (!chosenVoice) {
            chosenVoice = voices.find(v => 
              v.lang.startsWith(targetLang) && 
              (v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('zira'))
            );
          }
        }

        if (!chosenVoice) {
          chosenVoice = voices.find(v => v.lang.startsWith(targetLang));
        }
        if (!chosenVoice) {
          chosenVoice = voices.find(v => v.lang.startsWith('en'));
        }`;
code = code.replace(oldVoiceBlock, newVoiceBlock);

fs.writeFileSync('src/lib/audio.ts', code);
