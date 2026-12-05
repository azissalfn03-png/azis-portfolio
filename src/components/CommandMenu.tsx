import React, { useEffect, useState } from 'react';
import {
  FileText,
  Globe,
  Layers,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { Language, ProjectItem, ThemeMode } from '../types/portfolio';

interface CommandMenuProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  theme: ThemeMode;
  projects: ProjectItem[];
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onOpenResume: () => void;
  onOpenCustomizer: () => void;
  onSelectProject: (p: ProjectItem) => void;
}

export const CommandMenu: React.FC<CommandMenuProps> = ({
  open,
  onClose,
  lang,
  theme,
  projects,
  onToggleTheme,
  onToggleLang,
  onOpenResume,
  onOpenCustomizer,
  onSelectProject,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const t = (idText: string, enText: string) => (lang === 'id' ? idText : enText);

  const navItems = [
    { label: t('Bagian Karya', 'Projects Section'), href: '#works' },
    { label: t('Tentang & Keahlian', 'About & Skills'), href: '#about' },
    { label: t('Pengalaman & Layanan', 'Experience & Services'), href: '#experience' },
    { label: t('Kontak & Formulir Proyek', 'Contact & Project Inquiry'), href: '#contact' },
  ];

  const q = query.trim().toLowerCase();
  const filteredNav = navItems.filter((n) => n.label.toLowerCase().includes(q));
  const filteredProjects = projects.filter(
    (p) =>
      p.title[lang].toLowerCase().includes(q) ||
      p.stack.some((s) => s.toLowerCase().includes(q))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label={t('Navigasi Cepat', 'Quick Command Menu')}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#EAF3E7] dark:bg-[#13261C] border border-[#3B8F7B]/35 text-[#0F1F16] dark:text-[#EAF3E7] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Cari karya, keahlian, atau aksi...', 'Search works, skills, or actions...')}
            className="w-full text-sm bg-transparent focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {/* Quick Actions */}
          <div>
            <div className="px-3 py-1 text-xs font-mono font-semibold text-[#246A5A] dark:text-[#A7F432]">
              {t('Aksi Cepat', 'Quick Actions')}
            </div>
            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-left cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#3B8F7B] dark:text-[#A7F432]" />
              )}
              <span>
                {theme === 'dark'
                  ? t('Ubah ke Mode Terang', 'Switch to Light Mode')
                  : t('Ubah ke Mode Gelap', 'Switch to Dark Mode')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleLang();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-left cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#3B8F7B] dark:text-[#A7F432]" />
              <span>
                {lang === 'id' ? 'Switch Language to English' : 'Ubah Bahasa ke Indonesia'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenResume();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-left cursor-pointer"
            >
              <FileText className="w-4 h-4 text-zinc-400" />
              <span>{t('Buka Pratinjau CV / PDF', 'Open Resume / PDF Preview')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCustomizer();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-left cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-zinc-400" />
              <span>{t('Unggah Foto & Edit Profil', 'Upload Photo & Edit Profile')}</span>
            </button>
          </div>

          {/* Navigation */}
          {filteredNav.length > 0 && (
            <div>
              <div className="px-3 py-1 text-xs font-mono font-semibold text-[#246A5A] dark:text-[#A7F432]">
                {t('Bagian Halaman', 'Sections')}
              </div>
              {filteredNav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="block px-3 py-2 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}

          {/* Projects */}
          {filteredProjects.length > 0 && (
            <div>
              <div className="px-3 py-1 text-xs font-mono font-semibold text-[#246A5A] dark:text-[#A7F432]">
                {t('Daftar Proyek', 'Projects')}
              </div>
              {filteredProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProject(p);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-left cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#3B8F7B] dark:text-[#A7F432] shrink-0" />
                  <span className="truncate">{p.title[lang]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
