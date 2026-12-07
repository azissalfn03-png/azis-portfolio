import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Menu,
  Moon,
  Search,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CommandMenu } from './components/CommandMenu';
import { DeviceMockupFrame } from './components/DeviceMockupFrame';
import { ProfileCustomizerDrawer } from './components/ProfileCustomizerDrawer';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import {
  DEFAULT_PROFILE,
  EDUCATION,
  EXPERIENCES,
  HERO_METRICS,
  PROJECTS,
  SERVICES,
  SKILL_CATEGORIES,
} from './data/portfolioData';
import {
  InquiryMessage,
  Language,
  ProfileData,
  ProjectCategory,
  ProjectItem,
  SkillCategory,
  ThemeMode,
} from './types/portfolio';
import { playTactileClick } from './utils/uiSound';

const PROFILE_STORAGE_KEY = 'alfan_portfolio_profile_v3';
const INQUIRIES_STORAGE_KEY = 'alfan_portfolio_inquiries_v2';
const THEME_STORAGE_KEY = 'azis_portfolio_theme_v4';
const LANG_STORAGE_KEY = 'azis_portfolio_lang_v1';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [profile, setProfile] = useState<ProfileData>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProfileData>;
        const shouldResetDefaultPortrait =
          !parsed.portraitUrl ||
          parsed.portraitUrl.includes('portrait_soft3d_creator_') ||
          parsed.portraitUrl.includes('portrait_3d_creator_') ||
          parsed.portraitUrl.includes('portrait_cutout.png') ||
          parsed.portraitUrl.includes('portrait_formal_cutout.png') ||
          parsed.portraitUrl.includes('portrait_executive_cutout.png') ||
          parsed.portraitUrl.includes('portrait_left_cutout.png');
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          portraitUrl: shouldResetDefaultPortrait
            ? DEFAULT_PROFILE.portraitUrl
            : parsed.portraitUrl!,
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  const [inquiries, setInquiries] = useState<InquiryMessage[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeSkillTab, setActiveSkillTab] = useState<SkillCategory['id']>('frontend');
  const [expandedServiceIndex, setExpandedServiceIndex] = useState<string>('01.');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('works');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [jakartaTime, setJakartaTime] = useState<string>('');

  // Form kontak
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formProjectType, setFormProjectType] = useState('Pembuatan Website');
  const [formBudget, setFormBudget] = useState('Diskusikan dulu');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  const showToast = (msg: string) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setJakartaTime(formatted);
      } catch {
        setJakartaTime('--:--:--');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    const sectionIds = ['works', 'about', 'experience', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const t = (idText: string, enText: string) => (lang === 'id' ? idText : enText);

  const handleSaveProfile = (updated: ProfileData) => {
    setProfile(updated);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    playTactileClick(soundEnabled, 660);
    showToast(t('Profil & foto berhasil diperbarui.', 'Profile & photo updated.'));
  };

  const handleResetProfile = () => {
    setProfile(DEFAULT_PROFILE);
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // ignore
    }
    playTactileClick(soundEnabled, 420);
    showToast(t('Profil dikembalikan ke pengaturan awal.', 'Profile restored to defaults.'));
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      const textMatch =
        !q ||
        p.title[lang].toLowerCase().includes(q) ||
        p.excerpt[lang].toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [activeCategory, searchQuery, lang]);

  const activeSkillGroup = useMemo(
    () => SKILL_CATEGORIES.find((c) => c.id === activeSkillTab) ?? SKILL_CATEGORIES[0],
    [activeSkillTab]
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // ignore
    }
    playTactileClick(soundEnabled, 640);
    setCopiedEmail(true);
    showToast(t('Alamat email disalin ke papan klip.', 'Email address copied to clipboard.'));
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleDiscussService = (serviceIdx: string) => {
    playTactileClick(soundEnabled, 560);
    const scopeMap: Record<string, string> = {
      '01.': 'Pembuatan Website',
      '02.': 'Aplikasi Bisnis Kustom',
      '03.': 'Aplikasi Premium (Ziss Store)',
    };
    setFormProjectType(scopeMap[serviceIdx] ?? 'Pembuatan Website');
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formMessage.trim()) {
      setFormError(
        t(
          'Mohon lengkapi nama, email, dan deskripsi pesan Anda.',
          'Please fill in your name, email, and message.'
        )
      );
      return;
    }
    setFormError('');

    const newItem: InquiryMessage = {
      id: `${Date.now()}`,
      name: formName.trim(),
      email: formEmail.trim(),
      projectType: formProjectType,
      budget: formBudget,
      message: formMessage.trim(),
      createdAt: new Date().toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    const next = [newItem, ...inquiries];
    setInquiries(next);
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    playTactileClick(soundEnabled, 700);
    setFormName('');
    setFormEmail('');
    setFormMessage('');
    showToast(
      t('Pesan proyek Anda berhasil dikirim dan tersimpan.', 'Your project inquiry has been saved.')
    );
  };

  const handleDeleteInquiry = (id: string) => {
    playTactileClick(soundEnabled, 380);
    const next = inquiries.filter((item) => item.id !== id);
    setInquiries(next);
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const cycleSelectedProject = (dir: -1 | 1) => {
    if (!selectedProject) return;
    playTactileClick(soundEnabled, 540);
    const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
    const nextIdx = (idx + dir + PROJECTS.length) % PROJECTS.length;
    setSelectedProject(PROJECTS[nextIdx]);
  };

  const navLinks = [
    { id: 'works', href: '#works', label: t('Karya', 'Works') },
    { id: 'about', href: '#about', label: t('Tentang', 'About') },
    { id: 'experience', href: '#experience', label: t('Pengalaman', 'Experience') },
    { id: 'contact', href: '#contact', label: t('Kontak', 'Contact') },
  ];

  const categoryFilters: { id: ProjectCategory; label: string }[] = [
    { id: 'all', label: t('Semua', 'All Works') },
    { id: 'website', label: t('Website & E-Commerce', 'Website & E-Commerce') },
    { id: 'business-app', label: t('Aplikasi Bisnis', 'Business Apps') },
  ];

  const featuredWork = filteredProjects[0];
  const restWorks = filteredProjects.slice(1);

  return (
    <div id="top" className="min-h-screen overflow-x-clip">
      {/* Header rata, solid tanpa glassmorphism (R-10) */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--paper)]">
        <div className="max-w-[1180px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              playTactileClick(soundEnabled, 520);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-base font-extrabold tracking-tight whitespace-nowrap shrink-0"
          >
            {profile.name}
          </a>

          <nav aria-label={t('Navigasi utama', 'Primary navigation')} className="hidden md:flex items-center gap-7">
            {navLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => playTactileClick(soundEnabled, 500)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[var(--accent)] underline underline-offset-8 decoration-2'
                      : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? t('Matikan suara klik', 'Mute click audio') : t('Nyalakan suara klik', 'Enable click audio')}
              title={soundEnabled ? t('Matikan suara', 'Mute') : t('Suara aktif', 'Sound on')}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" aria-hidden="true" /> : <VolumeX className="w-4 h-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled, 540);
                setLang((l) => (l === 'id' ? 'en' : 'id'));
              }}
              aria-label={t('Ganti bahasa', 'Switch language')}
              className="px-2.5 h-9 rounded-[6px] border border-[var(--line)] text-xs font-mono font-semibold text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled, 520);
                setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
              }}
              aria-label={theme === 'dark' ? t('Ganti ke mode terang', 'Switch to light mode') : t('Ganti ke mode gelap', 'Switch to dark mode')}
              title={theme === 'dark' ? t('Mode Terang', 'Light Mode') : t('Mode Gelap', 'Dark Mode')}
              className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled, 600);
                setCommandOpen(true);
              }}
              aria-label={t('Buka menu perintah cepat', 'Open quick command menu')}
              className="hidden sm:inline-flex items-center px-2.5 h-9 rounded-[6px] border border-[var(--line)] text-xs font-mono text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              ⌘K
            </button>

            <a
              href="#contact"
              onClick={() => playTactileClick(soundEnabled, 620)}
              className="hidden sm:inline-flex items-center px-4 h-9 rounded-[6px] text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] whitespace-nowrap"
            >
              {t('Mulai Proyek', 'Start a Project')}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t('Tutup menu navigasi', 'Close navigation menu') : t('Buka menu navigasi', 'Open navigation menu')}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[6px] border border-[var(--line)]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--line)] bg-[var(--paper)] px-6 py-4 space-y-2">
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 text-sm font-medium border-b border-[var(--line)] last:border-b-0"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-solid w-full justify-center mt-2"
            >
              {t('Mulai Proyek', 'Start a Project')}
            </a>
          </div>
        )}
      </header>

      <main>
        {/* 1. HERO: Editorial bersih, tanpa badge di atas H1, tanpa glow/orbit/bento */}
        <section className="max-w-[1180px] mx-auto px-6 pt-12 pb-16 md:pt-20 md:pb-24 overflow-x-clip">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-7">
              <p className="text-sm font-medium text-[var(--ink-soft)]">
                {profile.role[lang]} · {profile.location}
              </p>

              <h1 className="font-display text-[clamp(2.35rem,5.4vw,4.35rem)] leading-[1.03] font-extrabold">
                {profile.headline[lang]}
              </h1>

              <p className="text-base md:text-lg leading-relaxed text-[var(--ink-soft)] max-w-xl">
                {profile.summary[lang]}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#works"
                  onClick={() => playTactileClick(soundEnabled, 600)}
                  className="btn-solid"
                >
                  {t('Lihat Proyek Pilihan', 'View Selected Works')}
                </a>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 540);
                    setResumeOpen(true);
                  }}
                  className="btn-ghost"
                >
                  {t('Pratinjau CV', 'Preview Resume')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 580);
                    setCustomizerOpen(true);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-[var(--ink-soft)] hover:text-[var(--accent)] underline underline-offset-4"
                >
                  {t('Sesuaikan Foto & Profil', 'Edit Photo & Bio')}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="border border-[var(--line)] pt-6 px-6 bg-[color-mix(in_srgb,var(--ink)_3%,transparent)]">
                <img
                  src={profile.portraitUrl}
                  alt={profile.name}
                  width={479}
                  height={727}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[360px] mx-auto h-auto object-contain object-bottom block"
                />
                <figcaption className="border-t border-[var(--line)] py-3 mt-4 flex items-center justify-between gap-4 text-xs text-[var(--ink-soft)]">
                  <span>{profile.availability[lang]}</span>
                  <span className="font-mono tabular-nums">{jakartaTime || '--:--:--'} WIB</span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Baris fakta bergaris tipis, tanpa card mengambang */}
          <dl className="mt-14 pt-8 border-t border-[var(--line)] grid grid-cols-2 md:grid-cols-4 gap-8">
            {HERO_METRICS.map((m) => (
              <div key={m.label.id} className="space-y-1">
                <dt className="text-xs text-[var(--ink-soft)]">{m.label[lang]}</dt>
                <dd className="font-display text-3xl md:text-4xl font-extrabold font-mono tabular-nums">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 2. KARYA: Sorotan proyek utama + daftar bergaris (RHYTHM 3) */}
        <section id="works" className="border-t border-[var(--line)]">
          <div className="max-w-[1180px] mx-auto px-6 py-20 md:py-28 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <p className="section-label">{t('Arsip Proyek', 'Selected Works')}</p>
                <h2 className="font-display text-3xl md:text-[2.6rem] leading-[1.1] font-bold">
                  {t('Produk yang Dibangun dari Nol', 'Products Built from Scratch')}
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex items-center gap-1 border border-[var(--line)] p-1 rounded-[6px] flex-wrap">
                  {categoryFilters.map((tab) => {
                    const active = activeCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          playTactileClick(soundEnabled, 520);
                          setActiveCategory(tab.id);
                        }}
                        className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[var(--ink)] text-[var(--paper)]'
                            : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <label htmlFor="works-search" className="sr-only">
                    {t('Cari proyek', 'Search projects')}
                  </label>
                  <Search
                    className="w-3.5 h-3.5 text-[var(--ink-soft)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="works-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('Cari proyek atau stack...', 'Search project or stack...')}
                    className="w-full sm:w-52 pl-9 pr-3 py-2 rounded-[6px] text-xs bg-transparent border border-[var(--line)] placeholder:text-[var(--ink-soft)]"
                  />
                </div>
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="border border-[var(--line)] p-12 text-center space-y-3">
                <p className="text-sm text-[var(--ink-soft)]">
                  {t(
                    'Tidak ada proyek yang cocok dengan pencarian Anda.',
                    'No projects matched your current search or filter.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  {t('Reset filter pencarian', 'Reset search filter')}
                </button>
              </div>
            ) : (
              <div className="space-y-12">
                {/* Sorotan utama (featuredWork): komposisi 2 kolom besar */}
                {featuredWork && (
                  <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[var(--line)] p-6 md:p-8">
                    <div className="lg:col-span-7">
                      <DeviceMockupFrame
                        src={featuredWork.image}
                        alt={featuredWork.imageAlt[lang]}
                        title={featuredWork.title[lang]}
                        categoryLabel={featuredWork.categoryLabel[lang]}
                        placeholderNote={t('Pratinjau belum tersedia', 'Preview unavailable')}
                        mockupStyle={featuredWork.mockupStyle}
                        displayUrl={
                          featuredWork.liveUrl && featuredWork.liveUrl !== '#contact'
                            ? featuredWork.liveUrl
                            : undefined
                        }
                      />
                    </div>

                    <div className="lg:col-span-5 space-y-5">
                      <div className="flex items-center justify-between text-xs text-[var(--ink-soft)]">
                        <span>{featuredWork.categoryLabel[lang]}</span>
                        <span className="font-mono tabular-nums">{featuredWork.year}</span>
                      </div>

                      <h3 className="font-display text-2xl md:text-3xl font-bold leading-tight">
                        {featuredWork.title[lang]}
                      </h3>

                      <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
                        {featuredWork.excerpt[lang]}
                      </p>

                      <dl className="grid grid-cols-3 gap-3 py-4 border-y border-[var(--line)]">
                        {featuredWork.metrics.map((m) => (
                          <div key={m.label.id}>
                            <dt className="text-[11px] text-[var(--ink-soft)]">{m.label[lang]}</dt>
                            <dd className="text-sm font-bold font-mono tabular-nums mt-0.5">{m.value}</dd>
                          </div>
                        ))}
                      </dl>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="text-xs font-mono text-[var(--ink-soft)]">
                          {featuredWork.stack.join(' · ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            playTactileClick(soundEnabled, 580);
                            setSelectedProject(featuredWork);
                          }}
                          className="btn-solid"
                        >
                          {t('Buka Studi Kasus', 'Read Case Study')}
                        </button>
                      </div>
                    </div>
                  </article>
                )}

                {/* Proyek lainnya: motif daftar bergaris (bukan grid kartu kembar) */}
                {restWorks.length > 0 && (
                  <div className="rule-list">
                    {restWorks.map((project, idx) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => {
                          playTactileClick(soundEnabled, 580);
                          setSelectedProject(project);
                        }}
                        className="rule-row w-full text-left"
                      >
                        <span className="rule-index">
                          {String(idx + 2).padStart(2, '0')}
                        </span>

                        <div className="min-w-0 space-y-1 pr-4">
                          <div className="font-display text-lg md:text-xl font-bold truncate">
                            {project.title[lang]}
                          </div>
                          <p className="text-xs md:text-sm text-[var(--ink-soft)] line-clamp-1">
                            {project.excerpt[lang]}
                          </p>
                        </div>

                        <div className="flex items-center gap-6 shrink-0">
                          <span className="hidden md:inline text-xs font-mono text-[var(--ink-soft)]">
                            {project.stack.slice(0, 3).join(' · ')}
                          </span>
                          <span className="text-xs font-semibold text-[var(--accent)]">
                            {t('Detail', 'Details')}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 3. TENTANG, KEAHLIAN & LAYANAN */}
        <section id="about" className="border-t border-[var(--line)]">
          <div className="max-w-[1180px] mx-auto px-6 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Kiri: Ringkas diri & pendidikan */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <p className="section-label">{t('Tentang Saya', 'About')}</p>
                <h2 className="font-display text-3xl font-bold leading-tight">
                  {profile.name}
                </h2>
              </div>

              <p className="text-sm md:text-base leading-relaxed text-[var(--ink-soft)]">
                {profile.aboutStory[lang]}
              </p>

              <div className="border-t border-[var(--line)] pt-5 space-y-4">
                <p className="section-label">{t('Pendidikan', 'Education')}</p>
                {EDUCATION.map((edu) => (
                  <div key={edu.institution} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-bold">{edu.institution}</h3>
                      <span className="text-xs font-mono text-[var(--ink-soft)]">{edu.period}</span>
                    </div>
                    <p className="text-xs text-[var(--ink-soft)]">{edu.degree[lang]}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 540);
                    setResumeOpen(true);
                  }}
                  className="btn-ghost"
                >
                  {t('Buka CV Lengkap', 'View Full CV')}
                </button>
              </div>
            </div>

            {/* Kanan: Tab keahlian + akordeon layanan bergaris */}
            <div className="lg:col-span-7 space-y-12">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="section-label">{t('Keahlian Teknis', 'Technical Stack')}</p>
                  <div className="flex items-center gap-1 border border-[var(--line)] p-1 rounded-[6px]">
                    {SKILL_CATEGORIES.map((cat) => {
                      const active = cat.id === activeSkillTab;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            playTactileClick(soundEnabled, 500);
                            setActiveSkillTab(cat.id);
                          }}
                          className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[var(--ink)] text-[var(--paper)]'
                              : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {cat.label[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rule-list">
                  {activeSkillGroup.skills.map((skill, idx) => (
                    <div key={skill.name} className="rule-row">
                      <span className="rule-index">{String(idx + 1).padStart(2, '0')}</span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-display text-base font-bold">{skill.name}</div>
                        <p className="text-xs text-[var(--ink-soft)]">{skill.note[lang]}</p>
                      </div>
                      <span className="text-xs font-mono text-[var(--ink-soft)] shrink-0">
                        {skill.years}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <p className="section-label">{t('Layanan', 'Services')}</p>
                <div className="rule-list">
                  {SERVICES.map((srv) => {
                    const isOpen = expandedServiceIndex === srv.index;
                    return (
                      <div key={srv.index} className="border-b border-[var(--line)]">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => {
                            playTactileClick(soundEnabled, 520);
                            setExpandedServiceIndex(isOpen ? '' : srv.index);
                          }}
                          className="w-full py-4 flex items-baseline justify-between gap-4 text-left"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="rule-index">{srv.index}</span>
                            <span className="font-display text-lg font-bold">{srv.title[lang]}</span>
                          </span>
                          <span className="text-xs font-mono text-[var(--ink-soft)]">
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="pb-5 pl-0 sm:pl-14 space-y-3">
                            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                              {srv.description[lang]}
                            </p>
                            <ul className="space-y-1 text-xs text-[var(--ink-soft)]">
                              {srv.deliverables.map((d) => (
                                <li key={d.id}>• {d[lang]}</li>
                              ))}
                            </ul>
                            <button
                              type="button"
                              onClick={() => handleDiscussService(srv.index)}
                              className="text-xs font-bold text-[var(--accent)] underline underline-offset-4"
                            >
                              {t('Diskusikan layanan ini', 'Discuss this service')}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. PENGALAMAN: Blok gelap terpisah sebagai pemutus ritme visual */}
        <section id="experience" className="deep-block border-t border-[var(--line)]">
          <div className="max-w-[1180px] mx-auto px-6 py-20 md:py-28 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#eaf3e7]/60">
                  {t('Riwayat Kerja & Usaha', 'Work & Ventures')}
                </p>
                <h2 className="font-display text-3xl md:text-[2.6rem] leading-[1.1] font-bold text-[#eaf3e7]">
                  {t('Pengalaman Lapangan & Proyek', 'Field & Project Experience')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled, 540);
                  setResumeOpen(true);
                }}
                className="px-4 py-2.5 rounded-[6px] border border-[#eaf3e7]/25 text-xs font-semibold text-[#eaf3e7] hover:border-[#eaf3e7]"
              >
                {t('Lihat Format CV', 'Open CV View')}
              </button>
            </div>

            <div className="border-t border-[#eaf3e7]/15">
              {EXPERIENCES.map((exp) => (
                <div
                  key={`${exp.company}-${exp.period}`}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-8 border-b border-[#eaf3e7]/15"
                >
                  <div className="lg:col-span-4 space-y-1">
                    <div className="text-xs font-mono text-[var(--accent)]">{exp.period}</div>
                    <h3 className="font-display text-xl font-bold text-[#eaf3e7]">
                      {exp.role[lang]}
                    </h3>
                    <div className="text-sm text-[#eaf3e7]/70">
                      {exp.company} · {exp.location}
                    </div>
                  </div>

                  <div className="lg:col-span-8 space-y-4">
                    <p className="text-sm leading-relaxed text-[#eaf3e7]/80">
                      {exp.summary[lang]}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-[#eaf3e7]/75">
                      {exp.highlights.map((h) => (
                        <li key={h.id}>• {h[lang]}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. KONTAK & FORMULIR */}
        <section id="contact" className="border-t border-[var(--line)]">
          <div className="max-w-[1180px] mx-auto px-6 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-7">
              <div className="space-y-3">
                <p className="section-label">{t('Kontak Langsung', 'Direct Contact')}</p>
                <h2 className="font-display text-3xl md:text-4xl font-bold leading-tight">
                  {t(
                    'Butuh website atau aplikasi untuk usaha Anda?',
                    'Need a website or business app?'
                  )}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
                  {t(
                    'Tulis kebutuhan Anda di formulir, atau hubungi langsung melalui email dan WhatsApp.',
                    'Describe your requirements in the form, or reach out directly via email and WhatsApp.'
                  )}
                </p>
              </div>

              <div className="rule-list">
                <div className="rule-row">
                  <span className="rule-index">01</span>
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--ink-soft)]">Email</div>
                    <div className="text-sm font-mono truncate">{profile.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="text-xs font-bold text-[var(--accent)]"
                  >
                    {copiedEmail ? t('Disalin', 'Copied') : t('Salin', 'Copy')}
                  </button>
                </div>

                <a
                  href={`https://wa.me/${profile.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rule-row"
                >
                  <span className="rule-index">02</span>
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--ink-soft)]">WhatsApp</div>
                    <div className="text-sm font-mono">{profile.phone}</div>
                  </div>
                  <span className="text-xs font-bold text-[var(--accent)]">
                    {t('Chat', 'Open')}
                  </span>
                </a>

                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rule-row"
                  >
                    <span className="rule-index">03</span>
                    <div className="min-w-0">
                      <div className="text-xs text-[var(--ink-soft)]">LinkedIn</div>
                      <div className="text-sm font-medium truncate">Alfan Aziss</div>
                    </div>
                    <span className="text-xs font-bold text-[var(--accent)]">
                      {t('Buka', 'Open')}
                    </span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <form
                onSubmit={handleInquirySubmit}
                className="border border-[var(--line)] p-6 md:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-name" className="block text-xs font-semibold">
                      {t('Nama', 'Name')}
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder={t('Nama lengkap Anda', 'Your name')}
                      className="w-full px-3.5 py-2.5 rounded-[6px] text-sm bg-transparent border border-[var(--line)] placeholder:text-[var(--ink-soft)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="inq-email" className="block text-xs font-semibold">
                      {t('Email atau WhatsApp', 'Email or WhatsApp')}
                    </label>
                    <input
                      id="inq-email"
                      type="text"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder={t('email@domain.com / 08xx', 'email@example.com')}
                      className="w-full px-3.5 py-2.5 rounded-[6px] text-sm bg-transparent border border-[var(--line)] placeholder:text-[var(--ink-soft)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-type" className="block text-xs font-semibold">
                      {t('Jenis Kebutuhan', 'Project Type')}
                    </label>
                    <select
                      id="inq-type"
                      value={formProjectType}
                      onChange={(e) => setFormProjectType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-[6px] text-sm bg-[var(--paper)] border border-[var(--line)]"
                    >
                      <option value="Pembuatan Website">{t('Pembuatan Website', 'Website Development')}</option>
                      <option value="Aplikasi Bisnis Kustom">{t('Aplikasi Bisnis Kustom', 'Custom Business App')}</option>
                      <option value="Aplikasi Premium (Ziss Store)">{t('Aplikasi Premium (Ziss Store)', 'Premium Apps (Ziss Store)')}</option>
                      <option value="Lainnya">{t('Lainnya', 'Other')}</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="inq-budget" className="block text-xs font-semibold">
                      {t('Estimasi Anggaran', 'Budget Estimate')}
                    </label>
                    <select
                      id="inq-budget"
                      value={formBudget}
                      onChange={(e) => setFormBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-[6px] text-sm bg-[var(--paper)] border border-[var(--line)]"
                    >
                      <option value="Diskusikan dulu">{t('Diskusikan dulu', 'Let us discuss')}</option>
                      <option value="< Rp 2 Juta">&lt; Rp 2 Juta</option>
                      <option value="Rp 2 Juta - Rp 5 Juta">Rp 2 Juta - Rp 5 Juta</option>
                      <option value="> Rp 5 Juta">&gt; Rp 5 Juta</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="inq-msg" className="block text-xs font-semibold">
                    {t('Ceritakan Kebutuhan Proyek', 'Project Brief')}
                  </label>
                  <textarea
                    id="inq-msg"
                    rows={4}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder={t('Jelaskan fitur, target selesai, atau tautan referensi bila ada...', 'Describe features, target timeline, or references...')}
                    className="w-full px-3.5 py-2.5 rounded-[6px] text-sm bg-transparent border border-[var(--line)] placeholder:text-[var(--ink-soft)]"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-semibold text-[var(--accent)]">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-[var(--ink-soft)]">
                    {t('Tersimpan lokal di browser ini.', 'Saved locally in this browser.')}
                  </span>
                  <button type="submit" className="btn-solid">
                    {t('Kirim Pesan', 'Send Message')}
                  </button>
                </div>
              </form>

              {inquiries.length > 0 && (
                <div className="space-y-3">
                  <p className="section-label">
                    {t('Riwayat Pesan Tersimpan', 'Saved Inquiries')} ({inquiries.length})
                  </p>
                  <div className="rule-list">
                    {inquiries.map((item) => (
                      <div key={item.id} className="rule-row items-start">
                        <span className="rule-index">{item.createdAt}</span>
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-bold">
                            {item.name} · <span className="font-normal text-[var(--ink-soft)]">{item.projectType}</span>
                          </div>
                          <p className="text-xs text-[var(--ink-soft)]">{item.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(item.id)}
                          aria-label={t('Hapus pesan', 'Delete inquiry')}
                          className="p-1.5 text-[var(--ink-soft)] hover:text-[var(--accent)]"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--line)] py-8">
        <div className="max-w-[1180px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-soft)]">
          <div>
            © {new Date().getFullYear()} {profile.name}
          </div>
          <div className="flex items-center gap-6">
            <a href="#works" className="hover:text-[var(--ink)]">{t('Karya', 'Works')}</a>
            <a href="#about" className="hover:text-[var(--ink)]">{t('Tentang', 'About')}</a>
            <a href="#contact" className="hover:text-[var(--ink)]">{t('Kontak', 'Contact')}</a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[var(--ink)]"
            >
              {t('Kembali ke Atas', 'Back to Top')}
            </a>
          </div>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-[6px] bg-[var(--deep)] text-[#eaf3e7] border border-[#eaf3e7]/20 text-xs font-medium"
        >
          <Check className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <ProjectModal
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
        onPrev={() => cycleSelectedProject(-1)}
        onNext={() => cycleSelectedProject(1)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        profile={profile}
        experiences={EXPERIENCES}
        education={EDUCATION}
        skillCategories={SKILL_CATEGORIES}
        lang={lang}
      />

      <ProfileCustomizerDrawer
        open={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        profile={profile}
        onSaveProfile={handleSaveProfile}
        onResetProfile={handleResetProfile}
        lang={lang}
      />

      <CommandMenu
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        lang={lang}
        theme={theme}
        projects={PROJECTS}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onToggleLang={() => setLang((prev) => (prev === 'id' ? 'en' : 'id'))}
        onOpenResume={() => setResumeOpen(true)}
        onOpenCustomizer={() => setCustomizerOpen(true)}
        onSelectProject={(p) => setSelectedProject(p)}
      />
    </div>
  );
}
