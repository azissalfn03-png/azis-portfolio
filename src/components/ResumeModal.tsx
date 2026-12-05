import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import {
  EducationItem,
  ExperienceItem,
  Language,
  ProfileData,
  SkillCategory,
} from '../types/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  profile: ProfileData;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skillCategories: SkillCategory[];
  lang: Language;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  open,
  onClose,
  profile,
  experiences,
  education,
  skillCategories,
  lang,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const t = (idText: string, enText: string) => (lang === 'id' ? idText : enText);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#EAF3E7] dark:bg-[#13261C] border border-[#3B8F7B]/35 text-[#0F1F16] dark:text-[#EAF3E7]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#EAF3E7]/95 dark:bg-[#13261C]/95 border-b border-[#3B8F7B]/25">
          <h2 id="resume-modal-title" className="text-sm font-semibold">
            {t('Pratinjau Curriculum Vitae', 'Curriculum Vitae Preview')}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#95dc28] text-[#0F1F16] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('Cetak / Simpan PDF', 'Print / Save PDF')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-[#3B8F7B]/30 hover:bg-[#DCEAD7] dark:hover:bg-[#1B3527] transition-colors cursor-pointer"
              aria-label={t('Tutup CV', 'Close Resume')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div id="printable-cv" className="p-8 md:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#3B8F7B]/25">
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                {profile.name}
              </h1>
              <p className="text-sm font-medium text-[#2A6E5E] dark:text-[#A7F432]">
                {profile.role[lang]}
              </p>
            </div>
            <div className="text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/75 space-y-1 sm:text-right">
              <div>{profile.location}</div>
              <div>{profile.email}</div>
              <div>{profile.phone}</div>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider text-[#0F1F16]/65 dark:text-[#EAF3E7]/65">
              {t('Ringkasan', 'Summary')}
            </h3>
            <p className="text-sm leading-relaxed text-[#0F1F16]/85 dark:text-[#EAF3E7]/85">
              {profile.summary[lang]} {profile.aboutStory[lang]}
            </p>
          </div>

          {/* Education */}
          {education.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold tracking-wider text-[#0F1F16]/65 dark:text-[#EAF3E7]/65">
                {t('Pendidikan', 'Education')}
              </h3>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div
                    key={edu.institution + edu.period}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                  >
                    <div>
                      <div className="font-semibold text-sm">{edu.institution}</div>
                      <div className="text-xs text-[#0F1F16]/75 dark:text-[#EAF3E7]/75">
                        {edu.degree[lang]}
                      </div>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#2A6E5E] dark:text-[#A7F432] shrink-0">
                      {edu.status[lang]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          <div className="space-y-5">
            <h3 className="text-xs font-semibold tracking-wider text-[#0F1F16]/65 dark:text-[#EAF3E7]/65">
              {t('Pengalaman', 'Experience')}
            </h3>
            <div className="space-y-6">
              {experiences.map((exp) => (
                <div key={exp.period + exp.company} className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <span className="font-semibold text-sm">{exp.role[lang]}</span>
                      <span className="text-[#0F1F16]/65 dark:text-[#EAF3E7]/70 text-sm">
                        {' '}
                        · {exp.company} ({exp.location})
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#0F1F16]/65 dark:text-[#EAF3E7]/70 shrink-0">
                      {lang === 'en' && exp.periodEn ? exp.periodEn : exp.period}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#0F1F16]/75 dark:text-[#EAF3E7]/75">
                    {exp.summary[lang]}
                  </p>
                  {exp.highlights.length > 0 && (
                    <ul className="space-y-1 text-xs text-[#0F1F16]/75 dark:text-[#EAF3E7]/80 list-disc pl-4">
                      {exp.highlights.map((h, i) => (
                        <li key={i}>{h[lang]}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Core Competencies */}
          <div className="space-y-3 pt-4 border-t border-[#3B8F7B]/25">
            <h3 className="text-xs font-semibold tracking-wider text-[#0F1F16]/65 dark:text-[#EAF3E7]/65">
              {t('Keahlian Utama', 'Core Skills')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {skillCategories.map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="text-xs font-semibold">{cat.label[lang]}</div>
                  <div className="text-xs leading-relaxed text-[#0F1F16]/75 dark:text-[#EAF3E7]/75">
                    {cat.skills.map((s) => s.name).join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
