const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentColor.tsx', 'utf-8');

const regexCapture = /const captureFrame = async \(\) => \{[\s\S]*?(?=\s*setTimeout\(\(\) => \{[\s\S]*?requestAnimationFrame\(captureFrame\);\s*\}, 33\);\s*\};\s*requestAnimationFrame\(captureFrame\);)/;

const newCapture = `const captureFrame = async () => {
        if (!isRecordingVideoActiveRef.current) return;

        // Use the entire game board instead of just the SVG to capture background, puzzle, torches, etc
        const stageNode = document.getElementById('covalent-lattice-stage');
        if (stageNode && canvasCtx) {
          try {
            // Use html-to-image to perfect rasterize the DOM at 1x resolution to maintain performance
            const domCanvas = await htmlToImage.toCanvas(stageNode, {
              backgroundColor: isDiscoActive ? '#090a0c' : '#1e2125',
              pixelRatio: 1
            });
            canvasCtx.drawImage(domCanvas, 0, 0, width, height);
          } catch (err) {
            console.error("[VIDEO RECORD] html-to-image capture error", err);
          }
        }`;

code = code.replace(regexCapture, newCapture + '\n');
fs.writeFileSync('src/components/CovalentColor.tsx', code);
