import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThemeMode } from '../types/portfolio';

interface ContributionGridProps {
  theme: ThemeMode;
  username?: string;
}

interface DayCell {
  date: string;
  count: number;
  level: number;
}

const LEVELS_DARK = ['#132B1E', '#1E4D3B', '#2D745C', '#59B967', '#A7F432'];
const LEVELS_LIGHT = ['#D7E7D3', '#93CCA2', '#59AD7B', '#3B8F7B', '#A7F432'];

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const STORAGE_KEY = 'azis_gh_contributions_v2';
const CACHE_TTL_MS = 60 * 60 * 1000; // cek ulang tiap 1 jam supaya selalu terbaru

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const parseKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const InteractiveWaveCanvas: React.FC<ContributionGridProps> = ({
  theme,
  username = 'azissalfn03-png',
}) => {
  const [lang, setLang] = useState<'id' | 'en'>(() =>
    document.documentElement.lang === 'en' ? 'en' : 'id'
  );
  const [days, setDays] = useState<DayCell[] | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hover, setHover] = useState<{ cell: DayCell; x: number; y: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setLang(document.documentElement.lang === 'en' ? 'en' : 'id');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const apply = (list: DayCell[]) => {
      if (cancelled) return;
      const sorted = [...list].sort((a, b) => (a.date < b.date ? -1 : 1));
      const todayKey = toKey(new Date());
      setDays(sorted.filter((d) => d.date <= todayKey));
      setStatus('ready');
    };

    const fetchFresh = async () => {
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
          { headers: { Accept: 'application/json' } }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { contributions: DayCell[] };
        if (!json.contributions?.length) throw new Error('empty');
        apply(json.contributions);
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ savedAt: Date.now(), days: json.contributions })
          );
        } catch {
          // abaikan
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
          apply(cached.days);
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
  }, [username]);

  const dataMap = useMemo(() => {
    const m = new Map<string, DayCell>();
    days?.forEach((d) => m.set(d.date, d));
    return m;
  }, [days]);

  const total = useMemo(() => days?.reduce((s, d) => s + d.count, 0) ?? 0, [days]);

  // Susun grid kolom = minggu, baris = hari (Minggu..Sabtu), berakhir di hari ini.
  const weeks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - 364);
    start.setDate(start.getDate() - start.getDay()); // mundur ke hari Minggu

    const cols: { key: string; cells: (DayCell & { inFuture: boolean; empty: boolean })[] }[] = [];
    const cursor = new Date(start);
    while (cursor <= today) {
      const week: (DayCell & { inFuture: boolean; empty: boolean })[] = [];
      for (let i = 0; i < 7; i++) {
        const cellDate = new Date(cursor);
        const key = toKey(cellDate);
        const found = dataMap.get(key);
        const inFuture = cellDate.getTime() > today.getTime();
        week.push({
          date: key,
          count: found?.count ?? 0,
          level: found?.level ?? 0,
          inFuture,
          empty: false,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push({ key: `${week[0].date}-${week[6].date}`, cells: week });
    }
    return cols;
  }, [dataMap]);

  const monthLabels = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((w, col) => {
      const firstDay = parseKey(w.cells[0].date);
      if (firstDay.getMonth() !== lastMonth) {
        lastMonth = firstDay.getMonth();
        labels.push({ col, label: (lang === 'id' ? MONTHS_ID : MONTHS_EN)[lastMonth] });
      }
    });
    return labels;
  }, [weeks, lang]);

  const palette = theme === 'dark' ? LEVELS_DARK : LEVELS_LIGHT;
  const dayNames = lang === 'id' ? DAYS_ID : DAYS_EN;
  const months = lang === 'id' ? MONTHS_ID : MONTHS_EN;

  const formatTooltip = (cell: DayCell) => {
    const d = parseKey(cell.date);
    if (lang === 'id') {
      const n = cell.count;
      return `${n} kontribusi pada ${dayNames[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }
    return `${cell.count} contribution${cell.count === 1 ? '' : 's'} on ${dayNames[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  };

  const handleEnter = (cell: DayCell & { inFuture?: boolean }, e: React.PointerEvent<HTMLButtonElement>) => {
    if (cell.inFuture) return;
    const host = wrapperRef.current?.getBoundingClientRect();
    const el = e.currentTarget.getBoundingClientRect();
    if (!host) return;
    // Batasi posisi tooltip agar tidak keluar dari kartu
    const minX = 100;
    const maxX = host.width - 100;
    const x = Math.min(maxX, Math.max(minX, el.left - host.left + el.width / 2));
    setHover({ cell, x, y: el.top - host.top });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-[#EAF3E7]">
          {status === 'ready' ? total.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US') : '...'}{' '}
          <span className="font-normal text-[#EAF3E7]/70">
            {lang === 'id' ? 'kontribusi dalam setahun terakhir' : 'contributions in the last year'}
          </span>
        </p>
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-mono text-[#EAF3E7]/60 hover:text-[#A7F432]"
        >
          @{username}
        </a>
      </div>

      <div ref={wrapperRef} className="relative overflow-x-auto pb-1">
        <div className="min-w-[600px]">
          {/* Label bulan: span penuh, diposisikan di kolom minggu yang sesuai (13px per minggu) */}
          <div className="relative h-4 mb-1 ml-7 text-[10px] font-mono text-[#EAF3E7]/55" aria-hidden="true">
            {monthLabels.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                className="absolute top-0 whitespace-nowrap"
                style={{ left: m.col * 13 }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-[3px]">
            {/* Label hari */}
            <div
              className="flex flex-col gap-[3px] w-7 text-[10px] font-mono text-[#EAF3E7]/55 leading-[10px]"
              aria-hidden="true"
            >
              {dayNames.map((d, i) => (
                <span key={d} className="h-[10px]">
                  {i % 2 === 1 ? (lang === 'id' ? d.slice(0, 3) : d.slice(0, 3)) : ''}
                </span>
              ))}
            </div>

            {weeks.map((w) => (
              <div key={w.key} className="flex flex-col gap-[3px]">
                {w.cells.map((cell) => {
                  const isToday = cell.date === toKey(new Date());
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      tabIndex={cell.inFuture ? -1 : 0}
                      aria-label={cell.inFuture ? '' : formatTooltip(cell)}
                      disabled={cell.inFuture}
                      onPointerEnter={(e) => handleEnter(cell, e)}
                      onFocus={(e) => {
                        const el = e.currentTarget.getBoundingClientRect();
                        const host = wrapperRef.current?.getBoundingClientRect();
                        if (host) setHover({ cell, x: el.left - host.left + el.width / 2, y: el.top - host.top });
                      }}
                      onPointerLeave={() => setHover(null)}
                      onBlur={() => setHover(null)}
                      className={`w-[10px] h-[10px] rounded-[2px] shrink-0 transition-transform hover:scale-125 ${
                        isToday ? 'ring-1 ring-[#A7F432]/70' : ''
                      }`}
                      style={{
                        backgroundColor: cell.inFuture ? 'transparent' : palette[cell.level] ?? palette[0],
                        outlineColor: '#A7F432',
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {hover && (
            <div
              role="tooltip"
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full mb-1 px-2.5 py-1.5 rounded-[6px] bg-[#0B1811] border border-[#3B8F7B]/40 text-[11px] font-mono text-[#EAF3E7] whitespace-nowrap max-w-[280px] truncate"
              style={{ left: hover.x, top: hover.y }}
            >
              {formatTooltip(hover.cell)}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 text-[10px] font-mono text-[#EAF3E7]/55">
        <span>{lang === 'id' ? 'Kurang' : 'Less'}</span>
        {palette.map((c, i) => (
          <span
            key={c}
            className={`w-2.5 h-2.5 rounded-[2px] ${i === 0 ? 'border border-[#3B8F7B]/25' : ''}`}
            style={{ backgroundColor: c }}
            aria-hidden="true"
          />
        ))}
        <span>{lang === 'id' ? 'Banyak' : 'More'}</span>
      </div>

      {status === 'loading' && (
        <p className="text-[11px] font-mono text-[#EAF3E7]/55">
          {lang === 'id' ? 'Memuat kontribusi GitHub...' : 'Loading GitHub contributions...'}
        </p>
      )}
      {status === 'error' && (
        <p className="text-[11px] font-mono text-[#EAF3E7]/55">
          {lang === 'id' ? 'Gagal memuat data kontribusi.' : 'Failed to load contribution data.'}{' '}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-[#A7F432] underline underline-offset-2"
          >
            {lang === 'id' ? 'Muat ulang' : 'Reload'}
          </button>
        </p>
      )}
    </div>
  );
};
