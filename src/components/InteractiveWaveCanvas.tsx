import React, { useEffect, useRef, useState } from 'react';
import { ThemeMode } from '../types/portfolio';

interface InteractiveWaveCanvasProps {
  theme: ThemeMode;
}

const LEVELS_DARK = [
  { r: 19, g: 43, b: 30 },   // Level 0: tidak ada kontribusi
  { r: 30, g: 77, b: 59 },   // Level 1
  { r: 45, g: 116, b: 92 },  // Level 2
  { r: 89, g: 185, b: 103 }, // Level 3
  { r: 167, g: 244, b: 50 }, // Level 4 (#A7F432)
];

const LEVELS_LIGHT = [
  { r: 215, g: 231, b: 211 },
  { r: 147, g: 204, b: 162 },
  { r: 89, g: 173, b: 123 },
  { r: 59, g: 143, b: 123 },
  { r: 167, g: 244, b: 50 },
];

interface DayCell {
  date: string;
  count: number;
  intensity: string;
}

const STORAGE_KEY = 'azis_gh_contributions_v1';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // segarkan maksimal tiap 6 jam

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
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });
  const themeRef = useRef<ThemeMode>(theme);
  const dataRef = useRef<Map<string, number> | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Muat data kontribusi asli dari GitHub (cache di localStorage agar hemat).
  useEffect(() => {
    let cancelled = false;

    const applyData = (days: DayCell[]) => {
      const map = new Map<string, number>();
      for (const d of days) map.set(d.date, d.count);
      dataRef.current = map;
      if (!cancelled) setStatus('ready');
    };

    const fetchFresh = async () => {
      try {
        const res = await fetch(
          'https://gh-calendar.rschristian.dev/user/azissalfn03-png',
          { headers: { Accept: 'application/json' } }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { contributions: DayCell[][] };
        const days = json.contributions.flat();
        if (!days.length) throw new Error('empty data');
        applyData(days);
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ savedAt: Date.now(), days })
          );
        } catch {
          // penyimpanan penuh / privat: abaikan, sesi ini tetap pakai data baru
        }
      } catch {
        if (!cancelled) setStatus((s) => (s === 'ready' ? 'ready' : 'error'));
      }
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as { savedAt: number; days: DayCell[] };
        if (cached.days?.length) {
          applyData(cached.days);
          if (Date.now() - cached.savedAt > CACHE_TTL_MS) void fetchFresh();
        } else {
          void fetchFresh();
        }
      } else {
        void fetchFresh();
      }
    } catch {
      void fetchFresh();
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rows = 7;
    let cols = 28;
    let width = 400;
    let height = 176;
    let cellSize = 14;
    let gap = 4;
    let offsetX = 12;
    let offsetY = 12;
    let frameId = 0;

    // Grid energi + riak klik interaktif (baseline dari data GitHub asli)
    let energy = new Float32Array(rows * 60);
    let pinned = new Float32Array(rows * 60);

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

    const stampAtPointer = (px: number, py: number, radiusPx: number) => {
      const pitch = cellSize + gap;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const cx = offsetX + c * pitch + cellSize / 2;
          const cy = offsetY + r * pitch + cellSize / 2;
          const dist = Math.hypot(cx - px, cy - py);
          if (dist < radiusPx) {
            const i = r * 60 + c;
            pinned[i] = Math.min(1, Math.max(pinned[i], (1 - dist / radiusPx) * 0.9));
          }
        }
      }
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
      if (e.buttons > 0) {
        stampAtPointer(pointerRef.current.x, pointerRef.current.y, cellSize * 2.6);
      }
    };

    const handleDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
      stampAtPointer(pointerRef.current.x, pointerRef.current.y, cellSize * 3.1);
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    const handleUp = () => window.removeEventListener('pointerup', handleUp);
    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerdown', handleDown);
    canvas.addEventListener('pointerleave', handleLeave);
    window.addEventListener('pointerup', handleUp);

    let time = 0;
    const render = () => {
      time += reducedMotion ? 0 : 0.025;
      ctx.clearRect(0, 0, width, height);

      const palette = themeRef.current === 'dark' ? LEVELS_DARK : LEVELS_LIGHT;
      const pitch = cellSize + gap;
      const radius = Math.max(2, Math.round(cellSize * 0.22));
      const hoverRadius = cellSize * 3.8;
      const data = dataRef.current;

      // Kolom paling kanan = hari ini; mundur ke belakang per kolom.
      const today = new Date();
      const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
      const msDay = 86400000;

      for (let c = 0; c < cols; c++) {
        // Baris 0 = Minggu (sama seperti kalender GitHub)
        const colStartDate = todayUtc - (cols - 1 - c) * 7 * msDay;
        // Geser agar baris terakhir kolom terakhir = hari ini
        const dayOfWeekToday = new Date(todayUtc).getUTCDay();
        const colBase = colStartDate - dayOfWeekToday * msDay;

        for (let r = 0; r < rows; r++) {
          const i = r * 60 + c;
          const x = offsetX + c * pitch;
          const y = offsetY + r * pitch;
          const cx = x + cellSize / 2;
          const cy = y + cellSize / 2;

          const cellDate = new Date(colBase + r * msDay);
          const dateKey = cellDate.toISOString().slice(0, 10);
          const isFuture = cellDate.getTime() > todayUtc;

          const count = isFuture ? -1 : data?.get(dateKey) ?? -1;
          const base = count < 0 ? 0 : Math.min(1, count / 12);

          const wave = reducedMotion ? 0 : (Math.sin(time * 1.4 - c * 0.28 + r * 0.35) * 0.5 + 0.5) * 0.14;

          let hoverBoost = 0;
          if (pointerRef.current.active) {
            const dist = Math.hypot(cx - pointerRef.current.x, cy - pointerRef.current.y);
            if (dist < hoverRadius) hoverBoost = Math.pow(1 - dist / hoverRadius, 1.35) * 0.9;
          }

          if (pinned[i] > 0) pinned[i] = Math.max(0, pinned[i] - 0.0045);

          const targetVal = Math.min(1, Math.max(base + wave * (base > 0 ? 1 : 0.25), hoverBoost, pinned[i]));
          energy[i] += (targetVal - energy[i]) * (reducedMotion ? 1 : 0.18);

          const scaled = Math.max(0, Math.min(4, energy[i] * 4));
          const idxLow = Math.floor(scaled);
          const idxHigh = Math.min(4, idxLow + 1);
          const frac = scaled - idxLow;
          const c0 = palette[idxLow];
          const c1 = palette[idxHigh];
          const cr = Math.round(c0.r + (c1.r - c0.r) * frac);
          const cg = Math.round(c0.g + (c1.g - c0.g) * frac);
          const cb = Math.round(c0.b + (c1.b - c0.b) * frac);

          const extraScale = hoverBoost > 0.2 || pinned[i] > 0.25 ? Math.min(1.5, (hoverBoost + pinned[i]) * 0.9) : 0;
          const drawSize = cellSize + extraScale;

          ctx.globalAlpha = isFuture ? 0.15 : 1;
          ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
          drawRoundedSquare(ctx, x - extraScale / 2, y - extraScale / 2, drawSize, radius);
          ctx.fill();
          ctx.globalAlpha = 1;

          if (hoverBoost > 0.72) {
            ctx.strokeStyle = 'rgba(234, 243, 231, 0.55)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) frameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerdown', handleDown);
      canvas.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [status]);

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-pointer"
        role="img"
        aria-label="Kalender kontribusi GitHub azissalfn03-png satu tahun terakhir"
      />
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center text-[11px] font-mono text-[#EAF3E7]/60">
          Memuat kontribusi GitHub...
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[11px] font-mono text-[#EAF3E7]/60 text-center px-4">
          <span>Gagal memuat data kontribusi GitHub.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-[#A7F432] underline underline-offset-2"
          >
            Coba muat ulang
          </button>
        </div>
      )}
    </div>
  );
};
