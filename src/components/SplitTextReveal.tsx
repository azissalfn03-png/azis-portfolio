import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SplitTextRevealProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  delay?: number;
  stagger?: number;
}

export const SplitTextReveal: React.FC<SplitTextRevealProps> = ({
  text,
  className = '',
  style,
  as = 'h1',
  delay = 0,
  stagger = 0.045,
}) => {
  const prefersReduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const words = text.split(' ');
  const Tag = as;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReduced) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReduced]);

  if (prefersReduced) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  return (
    <div ref={containerRef}>
      <Tag className={className} style={style} aria-label={text}>
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} aria-hidden="true">
            <span className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
              <motion.span
                className="inline-block"
                initial={{ y: '115%', opacity: 0 }}
                animate={
                  inView
                    ? { y: '0%', opacity: 1 }
                    : { y: '115%', opacity: 0 }
                }
                transition={{
                  duration: inView ? 0.55 : 0.35,
                  delay: inView ? delay + idx * stagger : idx * 0.015,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </Tag>
    </div>
  );
};
