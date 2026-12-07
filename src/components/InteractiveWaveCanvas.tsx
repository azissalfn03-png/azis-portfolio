import React, { useMemo, useRef, useState } from 'react';
import contributionsJson from '../data/contributions.json';

interface InteractiveWaveCanvasProps {
  theme?: 'dark' | 'light';
  username?: string;
}

interface DayCell {
  date: string;
  count: number;
}

const LEVELS_DARK = ['#132B1E', '#1E4D3B', '#2D745C', '#59B967', '#A7F432'];
const LEVELS_LIGHT = ['#D7E7D3', '#93CCA2', '#59AD7B', '#3B8F7B', '#A7F432'];

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const parseKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// level 0-4 ala GitHub dari jumlah commit harian
const countToLevel = (n: number): number => {
  if (n <= 0) return 0;
  if (n <= 2) return 1;
  if (n <= 6) return 2;
  if (n <= 12) return 3;
  return 4;
};

export const InteractiveWaveCanvas: React.FC<InteractiveWaveCanvasProps> = ({
  username = 'azissalfn03-png',
}) => {
  const [lang, setLang] = useState<'id' | 'en'>(() =>
    document.documentElement.lang === 'en' ? 'en' : 'id'
  );
  const [hover, setHover] = useState<{ cell: DayCell; x: number; y: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      setLang(document.documentElement.lang === 'en' ? 'en' : 'id');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => observer.disconnect();
  }, []);

  // Data asli dari GitHub Search API (dibangkitkan oleh repo-tooling lokal,
  // mencakup repo privat; lihat scripts/update-contributions).
  const days = contributionsJson as DayCell[];
  const dataMap = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);
  const total = useMemo(() => days.reduce((s, d) => s + d.count, 0), [days]);

  const weeks = useMemo(() => {
    const lastDate = days.length ? parseKey(days[days.length - 1].date) : new Date();
    const start = new Date(lastDate);
    start.setDate(start.getDate() - 364);
    start.setDate(start.getDate() - start.getDay()); // mundur ke Minggu

    const cols: { key: string; cells: (DayCell & { inFuture: boolean })[] }[] = [];
    const cursor = new Date(start);
    while (cursor <= lastDate) {
      const week: (DayCell & { inFuture: boolean })[] = [];
      for (let i = 0; i < 7; i++) {
        const cellDate = new Date(cursor);
        const y = cellDate.getFullYear();
        const key = `${y}-${String(cellDate.getMonth() + 1).padStart(2, '0')}-${String(cellDate.getDate()).padStart(2, '0')}`;
        const found = dataMap.get(key);
        week.push({
          date: key,
          count: found?.count ?? 0,
          inFuture: cellDate.getTime() > lastDate.getTime(),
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

  const colors = LEVELS_DARK;
  const dayNames = lang === 'id' ? DAYS_ID : DAYS_EN;
  const months = lang === 'id' ? MONTHS_ID : MONTHS_EN;

  const formatTooltip = (cell: DayCell) => {
    const d = parseKey(cell.date);
    if (lang === 'id') {
      return `${cell.count} kontribusi pada ${dayNames[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }
    return `${cell.count} contribution${cell.count === 1 ? '' : 's'} on ${dayNames[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  };

  const placeTooltip = (cell: DayCell, el: DOMRect) => {
    const host = wrapperRef.current?.getBoundingClientRect();
    if (!host) return null;
    const minX = 100;
    const maxX = host.width - 100;
    const x = Math.min(maxX, Math.max(minX, el.left - host.left + el.width / 2));
    return { cell, x, y: el.top - host.top };
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-[#EAF3E7]">
          {total.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}{' '}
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
          {/* Label bulan, 13px per kolom minggu */}
          <div className="relative h-4 mb-1 ml-7 text-[10px] font-mono text-[#EAF3E7]/55" aria-hidden="true">
            {monthLabels.map((m) => (
              <span key={`${m.col}-${m.label}`} className="absolute top-0 whitespace-nowrap" style={{ left: m.col * 13 }}>
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-[3px]">
            <div className="flex flex-col gap-[3px] w-7 text-[10px] font-mono text-[#EAF3E7]/55 leading-[10px]" aria-hidden="true">
              {dayNames.map((d, i) => (
                <span key={d} className="h-[10px]">
                  {i % 2 === 1 ? d.slice(0, 3) : ''}
                </span>
              ))}
            </div>

            {weeks.map((w) => (
              <div key={w.key} className="flex flex-col gap-[3px]">
                {w.cells.map((cell) => {
                  const isToday = cell.date === days[days.length - 1]?.date;
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      tabIndex={cell.inFuture ? -1 : 0}
                      aria-label={formatTooltip(cell)}
                      disabled={cell.inFuture}
                      onPointerEnter={(e) => {
                        if (cell.inFuture) return;
                        setHover(placeTooltip(cell, e.currentTarget.getBoundingClientRect()));
                      }}
                      onFocus={(e) => {
                        if (cell.inFuture) return;
                        setHover(placeTooltip(cell, e.currentTarget.getBoundingClientRect()));
                      }}
                      onPointerLeave={() => setHover(null)}
                      onBlur={() => setHover(null)}
                      className={`w-[10px] h-[10px] rounded-[2px] shrink-0 transition-transform hover:scale-125 ${
                        isToday ? 'ring-1 ring-[#A7F432]/70' : ''
                      }`}
                      style={{ backgroundColor: colors[countToLevel(cell.count)] }}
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
        {colors.map((c, i) => (
          <span
            key={c}
            className={`w-2.5 h-2.5 rounded-[2px] ${i === 0 ? 'border border-[#3B8F7B]/25' : ''}`}
            style={{ backgroundColor: c }}
            aria-hidden="true"
          />
        ))}
        <span>{lang === 'id' ? 'Banyak' : 'More'}</span>
      </div>
    </div>
  );
};
