const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetMethodEnd = `      setColoredSegments(prev => ({
        ...prev,
        [newPuzzle.id]: {}
      }));
      onAddLog(\`[AI-CORTEX] Successfully synthesized \${newPuzzle.name}. Integrating into local matrix.\`, "success");
    } catch (err) {
      onAddLog(\`[AI-CORTEX ERROR] \${err instanceof Error ? err.message : 'Unknown anomaly'}.\`, "error");
    } finally {
      setIsGeneratingPuzzle(false);
    }
  }, [isGeneratingPuzzle, onAddLog]);`;

const targetMethodNewEnd = `      setColoredSegments(prev => ({
        ...prev,
        [newPuzzle.id]: {}
      }));
      onAddLog(\`[AI-CORTEX] Successfully synthesized \${newPuzzle.name}. Integrating into local matrix.\`, "success");
    } catch (err) {
      onAddLog(\`[AI-CORTEX ERROR] \${err instanceof Error ? err.message : 'Unknown anomaly'}. Falling back to default puzzle loop.\`, "error");
      
      // Fallback: pick a random puzzle from PRESET_PUZZLES to keep the infinite loop going
      const randomPreset = PRESET_PUZZLES[Math.floor(Math.random() * PRESET_PUZZLES.length)];
      setActivePuzzleId(randomPreset.id);
      setColoredSegments(prev => ({
        ...prev,
        [randomPreset.id]: {} // reset it so it solves again
      }));
    } finally {
      setIsGeneratingPuzzle(false);
    }
  }, [isGeneratingPuzzle, onAddLog]);`;

file = file.replace(targetMethodEnd, targetMethodNewEnd);
fs.writeFileSync('src/components/CovalentColor.tsx', file);
console.log("Updated generation fallback");
