const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetIOStart = `  // I/O: Export puzzle to JSON
  const exportPuzzle = () => {`;

const targetIOEnd = `    // reset input
    if (event.target) event.target.value = '';
  };`;

const newIO = `  // I/O: Export puzzle to JSON
  const exportPuzzle = () => {
    const puzzleToExport = {
      ...activePuzzle,
      musicalBaseSpeed: autoZenSpeed,
      isMelissaMode: melissaModeActive
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(puzzleToExport, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", \`\${activePuzzle.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json\`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    onAddLog(\`[I/O] Puzzle '\${activePuzzle.name}' exported to local filesystem with musical cadence data.\`, "info");
  };

  // I/O: Import puzzle from JSON
  const importPuzzle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = e => {
        try {
          const content = e.target?.result as string;
          const importedData = JSON.parse(content) as HighComplexityPuzzle & { musicalBaseSpeed?: number; isMelissaMode?: boolean };
          
          if (!importedData.id || !importedData.segments) {
            throw new Error("Invalid puzzle schema.");
          }
          
          importedData.id = \`imported_p_\${Date.now()}\`;
          
          setGeminiPuzzles(prev => [...prev, importedData]);
          setActivePuzzleId(importedData.id);
          setColoredSegments(prev => ({
            ...prev,
            [importedData.id]: {}
          }));

          if (importedData.musicalBaseSpeed) {
            setAutoZenSpeed(importedData.musicalBaseSpeed);
          }
          if (importedData.isMelissaMode !== undefined) {
             setMelissaModeActive(importedData.isMelissaMode);
          }

          onAddLog(\`[I/O] Puzzle '\${importedData.name}' successfully imported and loaded.\`, "success");
        } catch (error: any) {
          onAddLog(\`[I/O ERROR] Failed to parse imported puzzle: \${error.message}\`, "error");
        }
      };
    }
    if (event.target) event.target.value = '';
  };`;

const startIndex = file.indexOf(targetIOStart);
const endIndex = file.indexOf(targetIOEnd) + targetIOEnd.length;

if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
  console.log("Could not find IO block");
  process.exit(1);
}

const newFile = file.slice(0, startIndex) + newIO + file.slice(endIndex);
fs.writeFileSync('src/components/CovalentColor.tsx', newFile);
console.log("Updated IO");
