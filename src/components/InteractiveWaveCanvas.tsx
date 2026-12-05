import React, { useEffect, useRef } from 'react';
import { ThemeMode } from '../types/portfolio';

interface InteractiveWaveCanvasProps {
  theme: ThemeMode;
}

const LEVELS_DARK = [
  { r: 19, g: 43, b: 30 },   // Level 0: dormant cell
  { r: 30, g: 77, b: 59 },   // Level 1: low
  { r: 45, g: 116, b: 92 },  // Level 2: medium
  { r: 89, g: 185, b: 103 }, // Level 3: high
  { r: 167, g: 244, b: 50 }, // Level 4: peak (#A7F432)
];

const LEVELS_LIGHT = [
  { r: 215, g: 231, b: 211 },
  { r: 147, g: 204, b: 162 },
  { r: 89, g: 173, b: 123 },
  { r: 59, g: 143, b: 123 },
  { r: 167, g: 244, b: 50 },
];

const drawRoundedSquare = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  radius: number
) => {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, size, size, radius);
  } else {
    const r = Math.min(radius, size / 2);
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + size, y, x + size, y + size, r);
    ctx.arcTo(x + size, y + size, x, y + size, r);
    ctx.arcTo(x, y + size, x, y, r);
    ctx.arcTo(x, y, x + size, y, r);
  }
  ctx.closePath();
};

export const InteractiveWaveCanvas: React.FC<InteractiveWaveCanvasProps> = ({
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{
    x: number;
    y: number;
    active: boolean;
    down: boolean;
  }>({
    x: -999,
    y: -999,
    active: false,
    down: false,
  });
  const themeRef = useRef<ThemeMode>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const rows = 7;
    let cols = 28;
    let width = 400;
    let height = 176;
    let cellSize = 14;
    let gap = 4;
    let offsetX = 12;
    let offsetY = 12;
    let frameId = 0;

    // Persistent energy grid + subtle base pattern + click ripple
    let energy = new Float32Array(rows * 60);
    let pinned = new Float32Array(rows * 60);
    let baseSeed = new Float32Array(rows * 60);

    const initGridSeeds = () => {
      for (let c = 0; c < 60; c++) {
        for (let r = 0; r < rows; r++) {
          const i = r * 60 + c;
          // Deterministic pleasant GitHub-like organic cluster pattern (0..0.48)
          const hash = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
          baseSeed[i] = hash < 0.34 ? 0 : hash < 0.62 ? 0.22 : hash < 0.84 ? 0.44 : 0.68;
        }
      }
    };
    initGridSeeds();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(220, Math.floor(rect.width));
      height = Math.max(120, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const padX = 14;
      const padY = 12;
      const availH = height - padY * 2;
      gap = width < 380 ? 3 : 4;
      cellSize = Math.max(8, Math.floor((availH - gap * (rows - 1)) / rows));
      const pitch = cellSize + gap;
      cols = Math.min(56, Math.max(14, Math.floor((width - padX * 2 + gap) / pitch)));
      const gridW = cols * cellSize + (cols - 1) * gap;
      const gridH = rows * cellSize + (rows - 1) * gap;
      offsetX = Math.floor((width - gridW) / 2);
      offsetY = Math.floor((height - gridH) / 2);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const stampAtPointer = (px: number, py: number, boost: number, radiusPx: number) => {
      const pitch = cellSize + gap;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const cx = offsetX + c * pitch + cellSize / 2;
          const cy = offsetY + r * pitch + cellSize / 2;
          const dist = Math.hypot(cx - px, cy - py);
          if (dist < radiusPx) {
            const falloff = 1 - dist / radiusPx;
            const i = r * 60 + c;
            pinned[i] = Math.min(1, Math.max(pinned[i], falloff * boost));
          }
        }
      }
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerRef.current.x = px;
      pointerRef.current.y = py;
      pointerRef.current.active = true;
      if (pointerRef.current.down) {
        stampAtPointer(px, py, 1, cellSize * 2.6);
      }
    };

    const handleDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointerRef.current.x = px;
      pointerRef.current.y = py;
      pointerRef.current.active = true;
      pointerRef.current.down = true;
      stampAtPointer(px, py, 1, cellSize * 3.1);
    };

    const handleUp = () => {
      pointerRef.current.down = false;
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.down = false;
    };

    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);
    canvas.addEventListener('pointerleave', handleLeave);

    let time = 0;
    const render = () => {
      time += reducedMotion ? 0 : 0.025;
      ctx.clearRect(0, 0, width, height);

      const palette = themeRef.current === 'dark' ? LEVELS_DARK : LEVELS_LIGHT;
      const pitch = cellSize + gap;
      const radius = Math.max(2, Math.round(cellSize * 0.22));
      const hoverRadius = cellSize * 3.8;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const i = r * 60 + c;
          const x = offsetX + c * pitch;
          const y = offsetY + r * pitch;
          const cx = x + cellSize / 2;
          const cy = y + cellSize / 2;

          // Subtle wave modulation on baseline GitHub contribution cells
          const wave = reducedMotion
            ? 0
            : (Math.sin(time * 1.4 - c * 0.28 + r * 0.35) * 0.5 + 0.5) * 0.16;

          let hoverBoost = 0;
          if (pointerRef.current.active) {
            const dist = Math.hypot(cx - pointerRef.current.x, cy - pointerRef.current.y);
            if (dist < hoverRadius) {
              hoverBoost = Math.pow(1 - dist / hoverRadius, 1.35) * 0.95;
            }
          }

          // Slowly fade stamped pins back toward baseline
          if (pinned[i] > 0) {
            pinned[i] = Math.max(0, pinned[i] - 0.0045);
          }

          const targetVal = Math.min(1, Math.max(baseSeed[i] + wave, hoverBoost, pinned[i]));
          energy[i] += (targetVal - energy[i]) * (reducedMotion ? 1 : 0.18);

          // Map continuous energy [0..1] smoothly across the 5 GitHub contribution levels
          const scaled = Math.max(0, Math.min(4, energy[i] * 4));
          const idxLow = Math.floor(scaled);
          const idxHigh = Math.min(4, idxLow + 1);
          const frac = scaled - idxLow;

          const c0 = palette[idxLow];
          const c1 = palette[idxHigh];
          const cr = Math.round(c0.r + (c1.r - c0.r) * frac);
          const cg = Math.round(c0.g + (c1.g - c0.g) * frac);
          const cb = Math.round(c0.b + (c1.b - c0.b) * frac);

          // Slight pop scale when hovered or clicked
          const extraScale = hoverBoost > 0.2 || pinned[i] > 0.25 ? Math.min(1.5, (hoverBoost + pinned[i]) * 0.9) : 0;
          const drawSize = cellSize + extraScale;
          const drawX = x - extraScale / 2;
          const drawY = y - extraScale / 2;

          ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
          drawRoundedSquare(ctx, drawX, drawY, drawSize, radius);
          ctx.fill();

          // Crisp highlight ring on actively hovered cell
          if (hoverBoost > 0.72) {
            ctx.strokeStyle = 'rgba(234, 243, 231, 0.55)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        frameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      canvas.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block cursor-pointer"
      aria-label="Interactive GitHub-style contribution grid canvas"
    />
  );
};
