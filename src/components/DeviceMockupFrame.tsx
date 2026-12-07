import React, { useEffect, useState } from 'react';
import { LayoutTemplate } from 'lucide-react';
import { MockupStyle } from '../types/portfolio';

interface DeviceMockupFrameProps {
  src: string;
  alt: string;
  title: string;
  categoryLabel: string;
  placeholderNote: string;
  mockupStyle?: MockupStyle;
  displayUrl?: string;
  variant?: 'card' | 'modal';
  onDarkCard?: boolean;
}

export const DeviceMockupFrame: React.FC<DeviceMockupFrameProps> = ({
  src,
  alt,
  title,
  categoryLabel,
  placeholderNote,
  variant = 'card',
  onDarkCard = false,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !failed;
  const isModal = variant === 'modal';

  const containerClass = isModal
    ? 'relative w-full aspect-[16/9] max-h-[480px] overflow-hidden bg-[#0E1D15] border-b border-[#3B8F7B]/25'
    : `relative w-full aspect-[16/9] overflow-hidden rounded-[20px] ${
        onDarkCard
          ? 'bg-[#0C1912] border border-[#EAF3E7]/20'
          : 'bg-[#DCEAD7] dark:bg-[#0D1A13] border border-[#3B8F7B]/25'
      }`;

  return (
    <div className={containerClass}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          width={1376}
          height={768}
          loading={isModal ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover object-center block ${
            isModal
              ? ''
              : 'transition-transform duration-500 ease-out group-hover:scale-[1.03]'
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-5 sm:p-8 bg-gradient-to-br from-[#0F1F16] via-[#142A1E] to-[#1D3B2B] text-center gap-3">
          <div className="w-10 h-10 rounded-xl border border-[#3B8F7B]/40 bg-[#A7F432]/15 flex items-center justify-center text-[#A7F432]">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-xs">
            <div className="text-[11px] font-mono font-semibold text-[#A7F432]">
              {categoryLabel}
            </div>
            <div className="font-display text-sm font-bold text-[#EAF3E7] leading-snug">
              {title}
            </div>
            <div className="text-[11px] font-mono text-[#EAF3E7]/65">
              {placeholderNote}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
