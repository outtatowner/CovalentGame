import React, { useEffect, useState, useRef } from 'react';

export default function AnsiVectorField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let frameId: number;
    const chars = '01#*+=:;-.,\\/| ŚW';
    
    const resize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };
    
    window.addEventListener('resize', resize);
    resize();
    
    const render = (time: number) => {
      // @ts-ignore
      const diff = window.currentVCDiff || 0.1;
      
      const width = canvas.width;
      const height = canvas.height;
      
      // Clear with fade
      ctx.fillStyle = 'rgba(12, 13, 14, 0.15)'; 
      ctx.fillRect(0, 0, width, height);
      
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      
      const cols = Math.floor(width / 10);
      const rows = Math.floor(height / 12);
      
      // Calculate interference wave pattern
      const isEquilibrium = diff < 0.3;
      
      if (isEquilibrium) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
             // Breathing wave pattern
             const wave = Math.sin(x * 0.2 + time * 0.001) + Math.cos(y * 0.2 + time * 0.001);
             if (wave > 1.5) {
                const char = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(char, x * 10, y * 12);
             }
          }
        }
      } else {
        // High contrast turbulent ASCII swarm
        const numDrops = Math.floor(cols * rows * (diff * 0.2));
        ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
        
        for (let i = 0; i < numDrops; i++) {
          const x = Math.floor(Math.random() * cols) * 10;
          const y = Math.floor(Math.random() * rows) * 12;
          const char = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(char, x, y);
        }
      }
      
      frameId = requestAnimationFrame(render);
    };
    
    render(performance.now());
    
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frameId);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none mix-blend-screen"
    />
  );
}
