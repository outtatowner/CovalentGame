const fs = require('fs');
let code = fs.readFileSync('src/lib/audio.ts', 'utf-8');

// Update speakWithTomVoice signature
code = code.replace(
  /isMelissaMode\?: boolean;\n  \}\) => \{/,
  'isMelissaMode?: boolean;\n    language?: string;\n  }) => {'
);

// Find utterance creation and set language
const utteranceSetup = `    const utterance = new SpeechSynthesisUtterance(processedText);`;
const newUtteranceSetup = `    const utterance = new SpeechSynthesisUtterance(processedText);
    if (options?.language) {
      if (options.language === 'pl') utterance.lang = 'pl-PL';
      else if (options.language === 'fr') utterance.lang = 'fr-FR';
      else if (options.language === 'ne') utterance.lang = 'ne-NP';
      else utterance.lang = 'en-US';
    } else {
      utterance.lang = 'en-US';
    }`;
code = code.replace(utteranceSetup, newUtteranceSetup);

// Update voice selection logic to respect language
const voiceSelection = `    let chosenVoice = voices.find(v => 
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

    if (!chosenVoice) {
      chosenVoice = voices.find(v => v.lang.startsWith('en'));
    }`;

const newVoiceSelection = `    const targetLang = utterance.lang.split('-')[0];
    let chosenVoice = voices.find(v => 
      v.lang.startsWith(targetLang) && 
      (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft'))
    );
    
    if (!chosenVoice) {
      chosenVoice = voices.find(v => v.lang.startsWith(targetLang));
    }

    if (!chosenVoice) {
      chosenVoice = voices.find(v => v.lang.startsWith('en'));
    }`;
code = code.replace(voiceSelection, newVoiceSelection);

fs.writeFileSync('src/lib/audio.ts', code);
