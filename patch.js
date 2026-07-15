const fs = require('fs');
let code = fs.readFileSync('src/components/CovalentMpegStreamer.tsx', 'utf-8');

const regex = /\/\/ Export genuine high-fidelity binary MPEG container structure multiplexed into a standard MPEG Transport Stream \(\.ts\)\n\s*const exportMpegBinaryStream = \(\) => \{[\s\S]*?(?=^\s*\/\/ GOP type display)/m;

const replacement = `// Export genuine high-fidelity binary MPEG container structure multiplexed into a standard MPEG Transport Stream (.ts)
  const exportMpegBinaryStream = async () => {
    if (!studioVideoUrl) {
      onAddLog("[MPEG TS MULTIPLEXER] Please use the 'Studio Recorder' tab above to record your demo tape first.", "error");
      return;
    }

    try {
      onAddLog("[MPEG TS MULTIPLEXER] Transcoding recorded video to standard MPEG-TS (.ts) container for VLC compatibility...", "info");
      const res = await fetch(studioVideoUrl);
      const blob = await res.blob();
        
      const transcodeRes = await fetch('/api/transcode-ts', {
        method: 'POST',
        body: blob,
        headers: {
          'Content-Type': 'application/octet-stream'
        }
      });
        
      if (!transcodeRes.ok) throw new Error("Transcode failed");
        
      const tsBlob = await transcodeRes.blob();
      const tsUrl = URL.createObjectURL(tsBlob);
      const a = document.createElement('a');
      a.href = tsUrl;
      a.download = \`covalent_stream_\${activePuzzleName.toLowerCase().replace(/\\s+/g, '_')}.ts\`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(tsUrl);

      onAddLog(\`[MPEG TS ENCODER] Successfully encoded and exported raw MPEG-TS container: '\${a.download}'. Plays in VLC!\`, "success");
    } catch (err) {
      onAddLog(\`[MPEG TS ENCODER] Error exporting TS stream: \${err.message}\`, "error");
    }
  };

  `;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/CovalentMpegStreamer.tsx', code);
