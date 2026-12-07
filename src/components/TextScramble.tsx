import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TextScrambleProps {
  text: string;
  className?: string;
  scrambleOnHover?: boolean;
  durationMs?: number;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-*#';

export const TextScramble: React.FC<TextScrambleProps> = ({
  text,
  className = '',
  scrambleOnHover = true,
  durationMs = 620,
}) => {
  const [display, setDisplay] = useState<string>(text);
  const [inView, setInView] = useState<boolean>(false);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<number>(0);

  const runScramble = useCallback(
    (direction: 'in' | 'out') => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setDisplay(text);
        return;
      }

      cancelAnimationFrame(frameRef.current);
      const start = performance.now();
      const chars = text.split('');
      const duration = direction === 'in' ? durationMs : Math.min(360, durationMs * 0.65);

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const settledCount =
          direction === 'in'
            ? Math.floor(progress * chars.length)
            : Math.floor((1 - progress) * chars.length);

        const next = chars
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < settledCount) return ch;
            return GLYPHS[(idx + Math.floor(now / 36)) % GLYPHS.length];
          })
          .join('');

        setDisplay(next);

        if (progress < 1) {
          frameRef.current = requestAnimationFrame(step);
        } else if (direction === 'in') {
          setDisplay(text);
        }
      };

      frameRef.current = requestAnimationFrame(step);
    },
    [text, durationMs]
  );

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            runScramble('in');
          } else {
            setInView(false);
            runScramble('out');
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, [runScramble]);

  return (
    <span
      ref={elRef}
      className={`inline-block transition-all duration-300 ${
        inView ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-1.5'
      } ${className}`}
      onMouseEnter={scrambleOnHover ? () => runScramble('in') : undefined}
    >
      {display}
    </span>
  );
};
