import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  FolderGit2,
  X,
} from 'lucide-react';
import { DeviceMockupFrame } from './DeviceMockupFrame';
import { Language, ProjectItem } from '../types/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  lang: Language;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  lang,
  onClose,
  onPrev,
  onNext,
}) => {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose, onPrev, onNext]);

  if (!project) return null;

  const t = (idText: string, enText: string) => (lang === 'id' ? idText : enText);
  const hasLinks = Boolean(project.repoUrl || project.liveUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#EAF3E7] dark:bg-[#13261C] border border-[#3B8F7B]/35 text-[#0F1F16] dark:text-[#EAF3E7]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-[#EAF3E7]/95 dark:bg-[#13261C]/95 border-b border-[#3B8F7B]/25">
          <div className="flex items-center gap-2 text-xs text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
            <span>{project.categoryLabel[lang]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.client}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              className="p-2 rounded-lg border border-[#3B8F7B]/30 hover:bg-[#DCEAD7] dark:hover:bg-[#1B3527] transition-colors cursor-pointer"
              aria-label={t('Proyek sebelumnya', 'Previous project')}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              className="p-2 rounded-lg border border-[#3B8F7B]/30 hover:bg-[#DCEAD7] dark:hover:bg-[#1B3527] transition-colors cursor-pointer"
              aria-label={t('Proyek berikutnya', 'Next project')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-[#3B8F7B]/30 hover:bg-[#DCEAD7] dark:hover:bg-[#1B3527] transition-colors cursor-pointer"
              aria-label={t('Tutup detail proyek', 'Close project detail')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Distinct Per-Project Mockup Presentation */}
        <DeviceMockupFrame
          src={project.image}
          alt={project.imageAlt[lang]}
          title={project.title[lang]}
          categoryLabel={project.categoryLabel[lang]}
          placeholderNote={t(
            'Placeholder Screenshot · Siap diganti tangkapan layar proyek',
            'Screenshot Placeholder · Ready for project screenshot'
          )}
          mockupStyle={project.mockupStyle}
          displayUrl={
            project.liveUrl
              ? project.liveUrl.replace(/^https?:\/\//, '')
              : undefined
          }
          variant="modal"
        />

        {/* Project Details Body */}
        <div className="p-6 md:p-8 space-y-8">
          <div className="space-y-3">
            <h2
              id="project-modal-title"
              className="font-display text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#0F1F16] dark:text-[#EAF3E7]"
            >
              {project.title[lang]}
            </h2>
            <p className="text-sm md:text-base leading-[1.65] text-[#0F1F16]/80 dark:text-[#EAF3E7]/80 max-w-3xl">
              {project.excerpt[lang]}
            </p>
          </div>

          {/* Factual Project Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-[#3B8F7B]/25">
            {project.metrics.map((m) => (
              <div key={m.label.id + m.value} className="space-y-1">
                <div className="text-xl md:text-2xl font-bold font-mono tabular-nums text-[#2A6E5E] dark:text-[#A7F432]">
                  {m.value}
                </div>
                <div className="text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/70">
                  {m.label[lang]}
                </div>
              </div>
            ))}
          </div>

          {/* Two-Column Requirements & Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#3B8F7B]/25 bg-white/60 dark:bg-[#0F1F16]/80 p-5 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#246A5A] dark:text-[#A7F432]">
                {t('Kebutuhan', 'Requirements')}
              </div>
              <p className="text-sm leading-[1.65] text-[#0F1F16]/80 dark:text-[#EAF3E7]/85">
                {project.challenge[lang]}
              </p>
            </div>

            <div className="rounded-2xl border border-[#3B8F7B]/25 bg-white/60 dark:bg-[#0F1F16]/80 p-5 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#246A5A] dark:text-[#A7F432]">
                {t('Solusi', 'Solution')}
              </div>
              <p className="text-sm leading-[1.65] text-[#0F1F16]/80 dark:text-[#EAF3E7]/85">
                {project.solution[lang]}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#3B8F7B]/25">
            <div className="text-xs text-[#0F1F16]/75 dark:text-[#EAF3E7]/75">
              <span className="font-semibold text-[#0F1F16] dark:text-[#EAF3E7] mr-2">
                {t('Teknologi:', 'Stack:')}
              </span>
              {project.stack.join(' · ')}
            </div>

            {hasLinks && (
              <div className="flex items-center gap-3 shrink-0">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-[#3B8F7B]/40 hover:bg-[#3B8F7B]/15 transition-colors whitespace-nowrap"
                  >
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>{t('Kode Sumber', 'Source Code')}</span>
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#95dc28] text-[#0F1F16] transition-colors whitespace-nowrap"
                  >
                    <span>{t('Kunjungi Situs', 'Visit Site')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
