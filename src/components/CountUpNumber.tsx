import React, { useEffect, useRef, useState } from 'react';

interface CountUpNumberProps {
  value: string;
  className?: string;
  durationMs?: number;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  className = '',
  durationMs = 1100,
}) => {
  const match = value.match(/^([^\d.-]*)([\d.,]+)(.*)$/);
  const prefix = match?.[1] ?? '';
  const numRaw = match?.[2] ?? '0';
  const suffix = match?.[3] ?? '';
  const target = parseFloat(numRaw.replace(/,/g, '')) || 0;
  const decimals = numRaw.includes('.') ? numRaw.split('.')[1]?.length ?? 0 : 0;

  const [displayValue, setDisplayValue] = useState<string>(value);
  const [inView, setInView] = useState<boolean>(false);
  const elRef = useRef<HTMLSpanElement | null>(null);
  const currentNumRef = useRef<number>(0);
  const frameIdRef = useRef<number>(0);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !match) {
      setDisplayValue(value);
      setInView(true);
      return;
    }

    const animateTo = (goal: number, ms: number, snapExactOnEnd: boolean) => {
      cancelAnimationFrame(frameIdRef.current);
      const fromVal = currentNumRef.current;
      const startTime = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / ms);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        const current = fromVal + (goal - fromVal) * eased;
        currentNumRef.current = current;

        const formatted =
          decimals > 0
            ? current.toFixed(decimals)
            : Math.round(current).toString();
        setDisplayValue(`${prefix}${formatted}${suffix}`);

        if (t < 1) {
          frameIdRef.current = requestAnimationFrame(tick);
        } else {
          currentNumRef.current = goal;
          setDisplayValue(
            snapExactOnEnd ? value : `${prefix}${decimals > 0 ? goal.toFixed(decimals) : Math.round(goal)}${suffix}`
          );
        }
      };

      frameIdRef.current = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            animateTo(target, durationMs, true);
          } else {
            setInView(false);
            animateTo(0, Math.min(480, durationMs * 0.5), false);
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);

    return () => {
      cancelAnimationFrame(frameIdRef.current);
      observer.disconnect();
    };
  }, [value, target, decimals, prefix, suffix, durationMs, match]);

  return (
    <span
      ref={elRef}
      className={`inline-block tabular-nums transition-all duration-300 ${
        inView ? 'opacity-100 translate-y-0' : 'opacity-35 translate-y-1'
      } ${className}`}
    >
      {displayValue}
    </span>
  );
};
