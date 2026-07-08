const fs = require('fs');
let code = fs.readFileSync('src/lib/audio.ts', 'utf-8');

const oldFunc = `const processNextInSpeechQueue = () => {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    isProcessingQueue = false;
    return;
  }

  if (speechQueue.length === 0) {
    isProcessingQueue = false;
    return;
  }

  isProcessingQueue = true;
  const current = speechQueue.shift()!;
  
  try {
    const spokenText = current.text.replace(/\\[[^\\]]+\\]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    
        if (options?.language || current?.options?.language) { const lang = options?.language || current?.options?.language;
          if (lang === 'pl') utterance.lang = 'pl-PL';
          else if (lang === 'fr') utterance.lang = 'fr-FR';
          else if (lang === 'ne') utterance.lang = 'ne-NP';
          else utterance.lang = 'en-US';
        } else {
          utterance.lang = 'en-US';
        }`;

const newFunc = `const processNextInSpeechQueue = () => {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    isProcessingQueue = false;
    return;
  }

  if (speechQueue.length === 0) {
    isProcessingQueue = false;
    return;
  }

  isProcessingQueue = true;
  const current = speechQueue.shift()!;
  
  try {
    const spokenText = current.text.replace(/\\[[^\\]]+\\]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    
    if (current.options?.language) {
      if (current.options.language === 'pl') utterance.lang = 'pl-PL';
      else if (current.options.language === 'fr') utterance.lang = 'fr-FR';
      else if (current.options.language === 'ne') utterance.lang = 'ne-NP';
      else utterance.lang = 'en-US';
    } else {
      utterance.lang = 'en-US';
    }`;

code = code.replace(oldFunc, newFunc);

const oldBlock = `        if (options?.language || current?.options?.language) { const lang = options?.language || current?.options?.language;
          if (lang === 'pl') utterance.lang = 'pl-PL';
          else if (lang === 'fr') utterance.lang = 'fr-FR';
          else if (lang === 'ne') utterance.lang = 'ne-NP';
          else utterance.lang = 'en-US';
        } else {
          utterance.lang = 'en-US';
        }`;

const newBlock = `        if (options?.language) {
          if (options.language === 'pl') utterance.lang = 'pl-PL';
          else if (options.language === 'fr') utterance.lang = 'fr-FR';
          else if (options.language === 'ne') utterance.lang = 'ne-NP';
          else utterance.lang = 'en-US';
        } else {
          utterance.lang = 'en-US';
        }`;

code = code.replace(oldBlock, newBlock);

fs.writeFileSync('src/lib/audio.ts', code);
