const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentMpegStreamer.tsx', 'utf-8');

const regexCapture = /const captureFrame = async \(\) => \{[\s\S]*?(?=\s*setTimeout\(\(\) => \{[\s\S]*?requestAnimationFrame\(captureFrame\);\s*\}, 33\);\s*\};\s*requestAnimationFrame\(captureFrame\);)/;

const newCapture = `const captureFrame = async () => {
        if (!isStudioRecordingActiveRef.current) return;

        const stageNode = document.getElementById('covalent-lattice-stage');
        if (stageNode && canvasCtx) {
          try {
            // Use html-to-image to perfectly rasterize the DOM (background, SVG, HUD)
            const domCanvas = await htmlToImage.toCanvas(stageNode, { 
              backgroundColor: '#0a080d',
              pixelRatio: 1 // Keep it 1 for performance
            });
            
            // Draw it to our recording stream canvas
            canvasCtx.drawImage(domCanvas, 0, 0, width, height);

            // Draw recording studio watermark text
            canvasCtx.font = 'bold 12px monospace';
            canvasCtx.fillStyle = 'rgba(236, 72, 153, 0.7)';
            canvasCtx.fillText('● REC', 20, 30);
            
            canvasCtx.font = '10px monospace';
            canvasCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            canvasCtx.fillText(\`TAPE: \${demoTapeTitle.toUpperCase()}\`, 20, 50);
            canvasCtx.fillText(\`ARTIST: \${demoTapeArtist.toUpperCase()}\`, 20, 65);
            canvasCtx.fillText(\`DATE: \${new Date().toISOString().slice(0,19).replace('T',' ')} UTC\`, 20, 80);
            canvasCtx.fillText(\`.covalent mpeg stream encoder v6.0 (Full DOM Raster)\`, 20, height - 20);
          } catch (err) {
            console.error("[STUDIO RECORD] html-to-image capture error", err);
          }
        }`;

code = code.replace(regexCapture, newCapture + '\n');
fs.writeFileSync('src/components/CovalentMpegStreamer.tsx', code);
