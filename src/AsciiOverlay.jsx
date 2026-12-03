import React, { useEffect, useRef } from 'react';

// Adapted from the supplied AsciiEffect: sample the live ribbon instead of a static image.
export default function AsciiOverlay() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    const source = canvas.parentElement.querySelector('.ribbon-glow');
    const sample = document.createElement('canvas');
    const sampler = sample.getContext('2d', { willReadFrequently: true });
    if (!context || !sampler || !source) return;
    const chars = ' .:-=+*#%@';
    const cellWidth = 8, cellHeight = 11;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, last = 0;
    const draw = now => {
      raf = requestAnimationFrame(draw);
      if (now - last < (reducedMotion.matches ? 500 : 66)) return;
      last = now;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height || !source.width || !source.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.round(width * dpr), bh = Math.round(height * dpr);
      if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      const columns = Math.ceil(width / cellWidth), rows = Math.ceil(height / cellHeight);
      if (sample.width !== columns || sample.height !== rows) { sample.width = columns; sample.height = rows; }
      sampler.clearRect(0, 0, columns, rows);
      sampler.drawImage(source, 0, 0, columns, rows);
      const pixels = sampler.getImageData(0, 0, columns, rows).data;
      context.font = 'bold 10px monospace';
      context.textBaseline = 'top';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const i = (y * columns + x) * 4;
          const luminance = (pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722) / 255;
          if (luminance < .06) continue;
          const level = Math.min(1, luminance * 2.2);
          const char = chars[Math.min(chars.length - 1, Math.floor(level * (chars.length - 1)))];
          if (char === ' ') continue;
          context.fillStyle = `rgb(${Math.min(255, pixels[i] * 1.4 + 55)}, ${Math.min(255, pixels[i + 1] * 1.3 + 55)}, ${Math.min(255, pixels[i + 2] * 1.3 + 55)})`;
          context.fillText(char, x * cellWidth, y * cellHeight);
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="ascii-overlay" aria-hidden="true" />;
}
