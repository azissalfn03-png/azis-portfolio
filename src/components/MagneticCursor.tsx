import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../types/portfolio';

interface MagneticCursorProps {
  lang: Language;
}

export const MagneticCursor: React.FC<MagneticCursorProps> = ({ lang }) => {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!finePointer || reducedMotion) return;

    let targetX = -100;
    let targetY = -100;
    let currX = -100;
    let currY = -100;
    let frameId = 0;

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorZone = target?.closest('[data-cursor]')?.getAttribute('data-cursor');
      if (cursorZone === 'view') {
        setLabel(lang === 'id' ? 'LIHAT' : 'VIEW');
      } else if (cursorZone === 'orbit') {
        setLabel(lang === 'id' ? 'PUTAR' : 'ORBIT');
      } else {
        setLabel('');
      }
    };

    const handleLeave = () => {
      setVisible(false);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    const loop = () => {
      currX += (targetX - currX) * 0.22;
      currY += (targetY - currY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currX}px, ${currY}px, 0)`;
      }
      frameId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [lang]);

  if (!visible) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[60] -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
    >
      {label ? (
        <div className="px-3 py-1 rounded-full bg-[#A7F432] text-[#0F1F16] font-mono text-[10px] font-bold tracking-wider">
          {label}
        </div>
      ) : (
        <div className="w-3 h-3 rounded-full border border-[#A7F432] bg-[#A7F432]/25 transition-transform duration-150" />
      )}
    </div>
  );
};
