const fs = require('fs');
let file = fs.readFileSync('src/components/CovalentColor.tsx', 'utf8');

const targetEffectStart = `  // Auto-Zen (Idle downthrottle) interval task
  useEffect(() => {
    if (autoZenActive) {`;

const targetEffectEnd = `    return () => {
      if (autoZenIntervalRef.current) clearInterval(autoZenIntervalRef.current);
    };
  }, [autoZenActive, activePuzzle, coloredSegments, activePuzzleId, selectedColorId, autoZenSpeed, nodes, onUpdateNode]);`;

const newEffect = `  // Auto-Zen (Idle downthrottle) interval task
  useEffect(() => {
    let isCancelled = false;

    if (autoZenActive) {
      onAddLog(\`[AUTO_ZEN] Self-stabilization online. Step rhythm: 1 cell / \${autoZenSpeed >= 1000 ? \`\${(autoZenSpeed / 1000).toFixed(1)}s\` : \`\${autoZenSpeed}ms\`}.\`, "special");

      const tick = async () => {
        if (isCancelled) return;

        const uncolored = activePuzzle.segments.filter(seg => !coloredSegments[activePuzzleId]?.[seg.id]);

        if (uncolored.length > 0) {
          // Play intelligent move: pick a target that follows a soothing melodic pattern
          // Melodic sequence using 8 colors (like a Solfeggio arpeggio)
          const melodicSequence = melissaModeActive 
            ? [1, 3, 4, 5, 8, 7, 5, 4] // Beautiful ascending/descending
            : [1, 3, 5, 8, 6, 4, 2, 7];
          
          const currentCompleted = activePuzzle.segments.length - uncolored.length;
          const targetColorId = melodicSequence[currentCompleted % melodicSequence.length];

          // Try to find an uncolored segment that matches the melodic color, else fallback to selected color, else random
          const melodicMatching = uncolored.filter(s => s.colorId === targetColorId);
          const selectedMatching = uncolored.filter(s => s.colorId === selectedColorId);
          
          let target = melodicMatching.length > 0 
            ? melodicMatching[Math.floor(Math.random() * melodicMatching.length)]
            : (selectedMatching.length > 0 
                ? selectedMatching[Math.floor(Math.random() * selectedMatching.length)]
                : uncolored[Math.floor(Math.random() * uncolored.length)]);

          // Update active selected color and set filled state
          setSelectedColorId(target.colorId);
          setColoredSegments(prev => ({
            ...prev,
            [activePuzzleId]: {
              ...(prev[activePuzzleId] || {}),
              [target.id]: true
            }
          }));

          playChime(target.colorId);
          playHapticTick();

          // Ripple effect
          const px = Math.random() * 200 + 100;
          const py = Math.random() * 200 + 100;
          setColorRipples(prev => [
            ...prev,
            { id: Date.now(), x: px, y: py, color: COVALENT_COLORS.find(c => c.id === target.colorId)?.hex || '#00F0FF' }
          ]);
          setTimeout(() => {
            setColorRipples(prev => prev.filter(r => r.id !== Date.now()));
          }, 800);

          if (target.simulationNodeTarget && onUpdateNode && nodes.length > 0) {
            const liveNode = nodes.find(n => n.id === target.simulationNodeTarget);
            if (liveNode) {
              onUpdateNode({
                ...liveNode,
                reflexCertainty: Math.min(1.0, liveNode.reflexCertainty + 0.05),
                entropy: Math.max(0.0, Math.round((liveNode.entropy - 0.02) * 100) / 100)
              });
            }
          }

          const finalCompleted = Object.keys(coloredSegments[activePuzzleId] || {}).filter(k => coloredSegments[activePuzzleId]?.[k]).length;
          if (finalCompleted + 1 === activePuzzle.segments.length) {
            onAddLog(\`🎉 AUTO-ZEN COMPLETE: \${activePuzzle.name} dynamically stabilized. (+1,000 Congruence Points Bonus!)\`, "special");
            setCongruencePoints(prev => prev + 1000);
            
            // Perfect structural equilibrium achieved: stabilize target nodes fully
            if (onUpdateNode && nodes.length > 0) {
              activePuzzle.targetNodes.forEach(nodeId => {
                const liveNode = nodes.find(n => n.id === nodeId);
                if (liveNode) {
                  onUpdateNode({
                    ...liveNode,
                    reflexCertainty: 1.0,
                    entropy: 0.0,
                    status: 'stabilized'
                  });
                }
              });
            }
            
            if (is0xSWModeRef.current) {
               onAddLog(\`[0xSW] Generating next puzzle configuration...\`, "system");
               setTimeout(() => {
                 if (!isCancelled) generate_next_puzzle_via_gemini_request_to_covalent();
               }, 2000);
            } else {
               setAutoZenActive(false);
            }
          } else {
            const modifier = 0.5 + ((target.colorId % 10) / 10);
            const nextDelay = autoZenSpeed * modifier;
            autoZenIntervalRef.current = setTimeout(tick, nextDelay);
          }
        } else {
          if (is0xSWModeRef.current) {
             onAddLog(\`[0xSW] Generating next puzzle configuration...\`, "system");
             setTimeout(() => {
               if (!isCancelled) generate_next_puzzle_via_gemini_request_to_covalent();
             }, 2000);
          } else {
             setAutoZenActive(false);
          }
        }
      };

      autoZenIntervalRef.current = setTimeout(tick, autoZenSpeed);
    } else {
      if (autoZenIntervalRef.current) {
        clearTimeout(autoZenIntervalRef.current);
        autoZenIntervalRef.current = null;
        onAddLog("[AUTO_ZEN] Self-stabilization cycle paused.", "system");
      }
    }

    return () => {
      isCancelled = true;
      if (autoZenIntervalRef.current) clearTimeout(autoZenIntervalRef.current);
    };
  }, [autoZenActive, activePuzzle, coloredSegments, activePuzzleId, selectedColorId, autoZenSpeed, nodes, onUpdateNode, melissaModeActive]);`;

const startIndex = file.indexOf(targetEffectStart);
const endIndex = file.indexOf(targetEffectEnd) + targetEffectEnd.length;

if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
  console.log("Could not find effect block");
  process.exit(1);
}

const newFile = file.slice(0, startIndex) + newEffect + file.slice(endIndex);
fs.writeFileSync('src/components/CovalentColor.tsx', newFile);
console.log("Updated auto-zen effect");
