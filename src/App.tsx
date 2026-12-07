import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Command,
  Copy,
  FileText,
  Mail,
  Menu,
  Moon,
  Search,
  Send,
  SlidersHorizontal,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CommandMenu } from './components/CommandMenu';
import { CountUpNumber } from './components/CountUpNumber';
import { DeviceMockupFrame } from './components/DeviceMockupFrame';
import { InteractiveWaveCanvas } from './components/InteractiveWaveCanvas';
import { MagneticCursor } from './components/MagneticCursor';
import { ProfileCustomizerDrawer } from './components/ProfileCustomizerDrawer';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { SplitTextReveal } from './components/SplitTextReveal';
import { TextScramble } from './components/TextScramble';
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
      return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch {
      return 'dark';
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
  const [activeSkillTab, setActiveSkillTab] =
    useState<SkillCategory['id']>('frontend');
  const [expandedServiceIndex, setExpandedServiceIndex] = useState<string>('01.');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('works');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [jakartaTime, setJakartaTime] = useState<string>('');
  const [heroParallax, setHeroParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formProjectType, setFormProjectType] = useState('Pembuatan Website');
  const [formBudget, setFormBudget] = useState('Diskusikan dulu');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Live Jakarta Studio Clock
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
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(ratio);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const sectionIds = ['works', 'about', 'experience', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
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
    () =>
      SKILL_CATEGORIES.find((c) => c.id === activeSkillTab) ?? SKILL_CATEGORIES[0],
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
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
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
      t(
        'Pesan proyek Anda berhasil dikirim dan tersimpan.',
        'Your project inquiry has been saved.'
      )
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

  return (
    <div id="top" className="min-h-screen bg-palette-canvas text-[#0F1F16] dark:text-[#EAF3E7] transition-colors duration-200 overflow-x-clip">
      <MagneticCursor lang={lang} />

      {/* Strict 3-Zone Top Bar Contract + Scroll Progress */}
      <header className="sticky top-0 z-40 border-b border-[#3B8F7B]/20 bg-[#EAF3E7]/90 dark:bg-[#0F1F16]/90">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              playTactileClick(soundEnabled, 520);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-extrabold tracking-tight text-[#0F1F16] dark:text-[#EAF3E7] whitespace-nowrap shrink-0"
          >
            {profile.name}
          </a>

          <nav
            className="hidden md:flex items-center gap-8 text-sm font-medium"
            aria-label={t('Navigasi utama', 'Primary navigation')}
          >
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => playTactileClick(soundEnabled, 480)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#3B8F7B] dark:border-[#A7F432] text-[#0F1F16] dark:text-[#EAF3E7]'
                      : 'border-transparent text-[#0F1F16]/65 dark:text-[#EAF3E7]/65 hover:text-[#0F1F16] dark:hover:text-[#EAF3E7]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              onClick={() => playTactileClick(soundEnabled, 600)}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#96df28] text-[#0F1F16] transition-colors whitespace-nowrap shrink-0"
            >
              {t('Mulai Proyek', 'Start Project')}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl border border-[#3B8F7B]/35 text-[#0F1F16] dark:text-[#EAF3E7] cursor-pointer"
              aria-label={t('Buka menu navigasi', 'Toggle navigation menu')}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div
          className="h-[2.5px] bg-[#A7F432] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#3B8F7B]/25 bg-[#EAF3E7] dark:bg-[#0F1F16] px-6 py-4 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-[#0F1F16] dark:text-[#EAF3E7]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex w-full items-center justify-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#A7F432] text-[#0F1F16] mt-2"
            >
              {t('Mulai Proyek', 'Start Project')}
            </a>
          </div>
        )}
      </header>

      <main>
        {/* Hero: Open Editorial Typography + Layered Cutout Portrait + Asymmetric Bento Row */}
        <section
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            setHeroParallax({ x: nx, y: ny });
          }}
          onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
          className="max-w-7xl mx-auto px-6 pt-8 pb-14 md:pt-12 md:pb-20 overflow-x-clip"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            {/* Unboxed Left Editorial Column */}
            <div className="lg:col-span-7 space-y-7 pb-4 lg:pb-10">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                <TextScramble
                  text={profile.role[lang]}
                  className="font-semibold text-[#246A5A] dark:text-[#A7F432]"
                />
                <span aria-hidden="true" className="text-[#3B8F7B]">·</span>
                <span className="text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
                  {profile.location}
                </span>
              </div>

              <SplitTextReveal
                as="h1"
                text={profile.headline[lang]}
                className="font-display font-extrabold tracking-[-0.035em] text-[#0F1F16] dark:text-[#EAF3E7] leading-[1.01] max-w-2xl"
                style={{
                  fontSize: 'clamp(2.65rem, 4.7vw, 4.35rem)',
                  textWrap: 'balance',
                }}
              />

              <p className="text-base md:text-lg leading-relaxed text-[#0F1F16]/75 dark:text-[#EAF3E7]/80 max-w-xl">
                {profile.summary[lang]}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#works"
                  onClick={() => playTactileClick(soundEnabled, 600)}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-br from-[#B8F850] via-[#A7F432] to-[#59B372] text-[#0F1F16] hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0"
                >
                  <span>{t('Lihat Proyek Pilihan', 'View Selected Works')}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 540);
                    setResumeOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold border border-[#3B8F7B]/35 hover:border-[#3B8F7B] text-[#0F1F16] dark:text-[#EAF3E7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#3B8F7B]" />
                  <span>{t('Pratinjau CV', 'View Resume')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 540);
                    setCustomizerOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#246A5A] dark:text-[#A7F432] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{t('Sesuaikan Foto & Profil', 'Customize Photo & Bio')}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Layered Cutout Portrait + Palette Aura & Orbital Geometry (Zero Box, Zero Shadow) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 relative flex items-end justify-center pt-6 lg:pt-0 overflow-visible"
            >
              {/* Soft Palette Backlight Aura (Separates Dark Suit Cleanly From Background) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-4 top-0 flex items-center justify-center transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${heroParallax.x * -14}px, ${heroParallax.y * -10}px, 0)`,
                }}
              >
                <div className="w-[340px] h-[340px] md:w-[430px] md:h-[430px] rounded-full bg-[radial-gradient(circle_at_50%_46%,rgba(167,244,50,0.42)_0%,rgba(59,143,123,0.34)_44%,transparent_72%)] dark:bg-[radial-gradient(circle_at_50%_46%,rgba(59,143,123,0.56)_0%,rgba(167,244,50,0.22)_46%,transparent_74%)]" />
              </div>

              {/* Whisper-Thin Concentric Orbital Studio Lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${heroParallax.x * -8}px, ${heroParallax.y * -6}px, 0)`,
                }}
              >
                <svg
                  viewBox="0 0 480 480"
                  className="w-[360px] h-[360px] md:w-[460px] md:h-[460px] animate-orbit-slow"
                  fill="none"
                >
                  <circle
                    cx="240"
                    cy="240"
                    r="212"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="6 10"
                    className="text-[#3B8F7B]/35 dark:text-[#3B8F7B]/45"
                  />
                  <circle cx="240" cy="28" r="5" className="fill-[#A7F432]" />
                  <circle cx="445" cy="292" r="3.5" className="fill-[#3B8F7B]" />
                </svg>
                <svg
                  viewBox="0 0 480 480"
                  className="absolute w-[290px] h-[290px] md:w-[370px] md:h-[370px] animate-orbit-reverse"
                  fill="none"
                >
                  <circle
                    cx="240"
                    cy="240"
                    r="175"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="90 36 18 36"
                    className="text-[#246A5A]/30 dark:text-[#A7F432]/30"
                  />
                </svg>
              </div>

              {/* Subtle Editorial Coordinate Callouts (Unboxed) */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:flex absolute top-6 right-2 flex-col items-end gap-0.5 text-xs font-mono text-[#0F1F16]/55 dark:text-[#EAF3E7]/55"
              >
                <span>07°52′S · 111°28′E</span>
                <span className="text-[#246A5A] dark:text-[#A7F432] font-semibold">
                  {profile.name.toUpperCase()}
                </span>
              </div>

              {/* Half-Body Background-Removed Portrait Grounded Cleanly Into Bento Strip */}
              <div
                className="relative z-10 flex items-end justify-center w-full transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${heroParallax.x * 8}px, ${heroParallax.y * 5}px, 0)`,
                }}
              >
                <img
                  src={profile.portraitUrl}
                  alt={profile.name}
                  width={479}
                  height={727}
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[430px] lg:max-w-[480px] max-h-[540px] lg:max-h-[600px] object-contain object-bottom select-none [mask-image:linear-gradient(to_bottom,black_86%,transparent_100%)]"
                />
              </div>
            </motion.div>
          </div>

          {/* Asymmetric 3-Weight Soft 3D Bento Strip Grounding the Hero */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.12 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 mt-2 lg:-mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Tile 1: Deep Studio Control & Availability Monolith (5 cols) */}
            <div className="lg:col-span-5 soft3d-deep p-6 md:p-7 flex flex-col justify-between gap-6 text-[#EAF3E7]">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono font-semibold text-[#A7F432]">
                    {profile.availability[lang]}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#EAF3E7]/80">
                    <Clock className="w-3.5 h-3.5 text-[#3B8F7B]" />
                    <span>{jakartaTime || '00:00:00'} WIB</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !soundEnabled;
                      setSoundEnabled(next);
                      playTactileClick(next, 620);
                    }}
                    className="p-2 rounded-xl bg-[#162F22] hover:bg-[#1F4230] text-[#EAF3E7] transition-colors cursor-pointer"
                    aria-label={t('Toggle suara klik UI', 'Toggle UI click audio')}
                    title={soundEnabled ? t('Suara Aktif', 'Sound On') : t('Suara Mati', 'Muted')}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 text-[#A7F432]" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-[#EAF3E7]/50" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled, 520);
                      setLang((prev) => (prev === 'id' ? 'en' : 'id'));
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-[#162F22] hover:bg-[#1F4230] text-xs font-mono font-semibold text-[#EAF3E7] transition-colors cursor-pointer"
                    title={t('Ganti Bahasa', 'Switch Language')}
                  >
                    {lang.toUpperCase()}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled, 520);
                      setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
                    }}
                    className="p-2 rounded-xl bg-[#162F22] hover:bg-[#1F4230] text-[#EAF3E7] transition-colors cursor-pointer"
                    aria-label={t('Ubah tema', 'Toggle theme')}
                    title={theme === 'dark' ? t('Mode Terang', 'Light Mode') : t('Mode Gelap', 'Dark Mode')}
                  >
                    {theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5 text-[#A7F432]" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-[#EAF3E7]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled, 560);
                      setCommandOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#162F22] hover:bg-[#1F4230] text-xs font-mono text-[#EAF3E7] transition-colors cursor-pointer"
                    title={t('Navigasi Cepat (Ctrl+K)', 'Quick Command (Ctrl+K)')}
                  >
                    <Command className="w-3 h-3" />
                    <span>K</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#3B8F7B]/25 text-xs text-[#EAF3E7]/75">
                <span>
                  HTML · CSS · JS · PHP · Laravel · Python
                </span>
                <button
                  type="button"
                  onClick={() => setCustomizerOpen(true)}
                  className="font-semibold text-[#A7F432] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t('Edit Profil →', 'Edit Profile →')}
                </button>
              </div>
            </div>

            {/* Tile 2: Vibrant Soft 3D Lime-to-Sage Metric Bento (4 cols) */}
            <div className="lg:col-span-4 soft3d-lime p-6 md:p-7 flex flex-col justify-between gap-6 text-[#0F1F16]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-display text-3xl font-extrabold font-mono tabular-nums leading-none">
                    <CountUpNumber value={HERO_METRICS[0].value} />
                  </div>
                  <div className="text-xs font-semibold text-[#0F1F16]/80 mt-2">
                    {HERO_METRICS[0].label[lang]}
                  </div>
                </div>

                <div>
                  <div className="font-display text-3xl font-extrabold font-mono tabular-nums leading-none">
                    <CountUpNumber value={HERO_METRICS[2].value} />
                  </div>
                  <div className="text-xs font-semibold text-[#0F1F16]/80 mt-2">
                    {HERO_METRICS[2].label[lang]}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#0F1F16]/15 flex items-center justify-between text-xs font-semibold text-[#0F1F16]/85">
                <span>Jizss Cpny · Ziss Store · Ziss Dev</span>
                <span className="font-mono">2026</span>
              </div>
            </div>

            {/* Tile 3: Soft Mint Clay Experience Bento (3 cols) */}
            <div className="lg:col-span-3 soft3d-tile p-6 md:p-7 flex flex-col justify-between gap-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="font-display text-3xl font-extrabold font-mono tabular-nums leading-none text-[#0F1F16] dark:text-[#EAF3E7]">
                    <CountUpNumber value={HERO_METRICS[1].value} />
                  </div>
                  <div className="text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/70 mt-2">
                    {HERO_METRICS[1].label[lang]}
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl font-extrabold font-mono tabular-nums leading-none text-[#246A5A] dark:text-[#A7F432]">
                    <CountUpNumber value={HERO_METRICS[3].value} />
                  </div>
                  <div className="text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/70 mt-2">
                    {HERO_METRICS[3].label[lang]}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled, 540);
                  setResumeOpen(true);
                }}
                className="w-full flex items-center justify-between pt-4 border-t border-[#3B8F7B]/20 text-xs font-semibold text-[#246A5A] dark:text-[#A7F432] hover:underline cursor-pointer"
              >
                <span>{t('Lihat Riwayat & CV', 'View Full Resume')}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </section>

        {/* Infinite Marquee Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="marquee-wrapper relative overflow-hidden border-y border-[#3B8F7B]/30 bg-gradient-to-r from-[#DCEAD7] via-[#EAF3E7] to-[#3B8F7B]/25 dark:from-[#0F1F16] dark:via-[#183526] dark:to-[#3B8F7B]/35 py-3.5 select-none"
          aria-hidden="true"
        >
          <div className="animate-marquee text-xs font-mono font-semibold tracking-wide text-[#0F1F16]/85 dark:text-[#EAF3E7]/90 whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 pr-8">
                <span>HTML · CSS · JAVASCRIPT</span>
                <span className="text-[#246A5A] dark:text-[#A7F432]">◆</span>
                <span>PHP · LARAVEL · PYTHON</span>
                <span className="text-[#246A5A] dark:text-[#A7F432]">◆</span>
                <span>{t('PONOROGO, JAWA TIMUR', 'PONOROGO, EAST JAVA')}</span>
                <span className="text-[#246A5A] dark:text-[#A7F432]">◆</span>
                <span>{t('TERBUKA UNTUK PROYEK WEB & KOLABORASI', 'OPEN FOR WEB PROJECTS & COLLABORATION')}</span>
                <span className="text-[#246A5A] dark:text-[#A7F432]">◆</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Section 1: Selected Works: Asymmetric Bento Grid */}
        <section id="works" className="border-t border-[#3B8F7B]/20">
          <div className="max-w-7xl mx-auto px-6 py-20 md:py-24 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="text-xs font-mono font-semibold tracking-wide text-[#246A5A] dark:text-[#A7F432]">
                  <TextScramble text={t('Portofolio 2026', '2026 Portfolio')} />
                </div>
                <SplitTextReveal
                  as="h2"
                  text={t('Proyek Website & Aplikasi', 'Web & Application Projects')}
                  className="font-display text-3xl md:text-[2.5rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#0F1F16] dark:text-[#EAF3E7]"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#DCEAD7]/85 dark:bg-[#13261C] border border-[#3B8F7B]/25 overflow-x-auto">
                  {categoryFilters.map((cat) => {
                    const isActive = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          playTactileClick(soundEnabled, 520);
                          setActiveCategory(cat.id);
                        }}
                        className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'text-[#0F1F16]'
                            : 'text-[#0F1F16]/70 dark:text-[#EAF3E7]/75 hover:text-[#0F1F16] dark:hover:text-[#EAF3E7]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="projectFilterActive"
                            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute inset-0 rounded-xl bg-[#A7F432]"
                          />
                        )}
                        <span className="relative z-10">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#3B8F7B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('Cari proyek atau teknologi...', 'Search project or stack...')}
                    className="w-full sm:w-52 pl-9 pr-3.5 py-2 rounded-2xl text-xs bg-white/85 dark:bg-[#13261C] border border-[#3B8F7B]/30 text-[#0F1F16] dark:text-[#EAF3E7] placeholder:text-[#0F1F16]/45 dark:placeholder:text-[#EAF3E7]/45 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                  />
                </div>
              </div>
            </div>

            {filteredProjects.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {filteredProjects.map((project, index) => {
                  const isUnfiltered = activeCategory === 'all' && !searchQuery;
                  const isFirst = index === 0 && isUnfiltered;
                  const isSecond = index === 1 && isUnfiltered;
                  const isThird = index === 2 && isUnfiltered;

                  const spanClass = isFirst
                    ? 'lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center'
                    : isSecond
                      ? 'lg:col-span-7 flex flex-col justify-between gap-5'
                      : isThird
                        ? 'lg:col-span-5 flex flex-col justify-between gap-5'
                        : 'lg:col-span-6 flex flex-col justify-between gap-5';

                  const surfaceClass = isSecond
                    ? 'soft3d-deep text-[#EAF3E7]'
                    : isThird
                      ? 'soft3d-sage text-[#EAF3E7]'
                      : 'soft3d-tile text-[#0F1F16] dark:text-[#EAF3E7]';

                  const accentTextClass = isSecond || isThird
                    ? 'text-[#A7F432]'
                    : 'text-[#246A5A] dark:text-[#A7F432]';

                  const mutedTextClass = isSecond || isThird
                    ? 'text-[#EAF3E7]/75'
                    : 'text-[#0F1F16]/70 dark:text-[#EAF3E7]/75';

                  const dividerClass = isSecond || isThird
                    ? 'border-[#EAF3E7]/15'
                    : 'border-[#3B8F7B]/20';

                  const primaryMetricVal = project.metrics[0]?.value ?? '';

                  return (
                    <article
                      key={project.id}
                      data-cursor="view"
                      onClick={() => {
                        playTactileClick(soundEnabled, 580);
                        setSelectedProject(project);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedProject(project);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      className={`group p-6 md:p-7 cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7F432] ${surfaceClass} ${spanClass}`}
                    >
                      <div className={isFirst ? 'lg:col-span-7' : ''}>
                        <DeviceMockupFrame
                          src={project.image}
                          alt={project.imageAlt[lang]}
                          title={project.title[lang]}
                          categoryLabel={project.categoryLabel[lang]}
                          placeholderNote={t(
                            'Placeholder Screenshot · Segera Diperbarui',
                            'Screenshot Placeholder · Coming Soon'
                          )}
                          mockupStyle={project.mockupStyle}
                          displayUrl={
                            project.liveUrl
                              ? project.liveUrl.replace(/^https?:\/\//, '')
                              : undefined
                          }
                          variant="card"
                          onDarkCard={isSecond || isThird}
                        />
                      </div>

                      <div
                        className={
                          isFirst
                            ? 'lg:col-span-5 flex flex-col justify-between h-full py-1 space-y-5'
                            : 'flex-1 flex flex-col justify-between gap-4'
                        }
                      >
                        <div className="space-y-3">
                          <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${mutedTextClass}`}>
                            <div className="flex items-center gap-2">
                              <span className={`font-semibold ${accentTextClass}`}>
                                {project.categoryLabel[lang]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{project.year}</span>
                              <span aria-hidden="true">·</span>
                              <span>{project.client}</span>
                            </div>
                            {!isFirst && (
                              <span className={`inline-flex items-center gap-1 font-semibold ${accentTextClass}`}>
                                <span>{t('Detail', 'Details')}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-xl font-bold tracking-[-0.01em] leading-snug">
                            {project.title[lang]}
                          </h3>

                          <p className={`text-sm leading-[1.65] ${mutedTextClass}`}>
                            {project.excerpt[lang]}
                          </p>
                        </div>

                        {isFirst && (
                          <div className={`grid grid-cols-3 gap-4 py-4 border-y ${dividerClass}`}>
                            {project.metrics.map((m) => (
                              <div key={m.label.id + m.value}>
                                <div className={`text-lg font-bold font-mono tabular-nums ${accentTextClass}`}>
                                  {/\d/.test(m.value) && !/[a-zA-Z]/.test(m.value) ? (
                                    <CountUpNumber value={m.value} />
                                  ) : (
                                    m.value
                                  )}
                                </div>
                                <div className={`text-xs ${mutedTextClass}`}>
                                  {m.label[lang]}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className={`pt-4 border-t ${dividerClass} flex flex-wrap items-center justify-between gap-3 text-xs ${mutedTextClass}`}>
                          <span>{project.stack.join(' · ')}</span>
                          {isFirst ? (
                            <span className={`inline-flex items-center gap-1 font-semibold ${accentTextClass}`}>
                              <span>{t('Lihat Detail Proyek', 'View Project Details')}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </span>
                          ) : (
                            <span className={`font-mono tabular-nums font-bold ${accentTextClass}`}>
                              {project.metrics[1]?.value ?? primaryMetricVal}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="soft3d-tile p-12 text-center space-y-4">
                <p className="text-sm text-[#0F1F16]/75 dark:text-[#EAF3E7]/75">
                  {t(
                    'Tidak ada proyek yang sesuai dengan filter atau kata kunci Anda.',
                    'No projects match your current filter or search query.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#96df28] text-[#0F1F16] transition-colors cursor-pointer"
                >
                  {t('Tampilkan Semua Karya', 'Reset Filters')}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Interactive Soft 3D Bento Matrix */}
        <section
          id="about"
          className="border-t border-[#3B8F7B]/20"
        >
          <div className="max-w-7xl mx-auto px-6 py-20 md:py-24 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-mono font-semibold tracking-wide text-[#246A5A] dark:text-[#A7F432]">
                  <TextScramble
                    text={t('Tentang & Keahlian', 'About & Capabilities')}
                  />
                </div>
                <SplitTextReveal
                  as="h2"
                  text={t('Profil, Pendidikan & Teknologi', 'Profile, Education & Tech Stack')}
                  className="font-display text-3xl md:text-[2.5rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#0F1F16] dark:text-[#EAF3E7]"
                />
              </div>

              <div className="text-xs font-mono tabular-nums text-[#0F1F16]/70 dark:text-[#EAF3E7]/75">
                {profile.location} · {jakartaTime || '00:00:00'} WIB
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bento Cell 1: Creator Identity & Narrative (col-span-5) */}
              <div className="lg:col-span-5 soft3d-tile p-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-4">
                    <img
                      src={profile.portraitUrl}
                      alt={profile.name}
                      width={479}
                      height={727}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-24 h-28 object-contain object-top shrink-0"
                    />
                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-bold text-[#0F1F16] dark:text-[#EAF3E7]">
                        {profile.name}
                      </h3>
                      <p className="text-xs text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
                        {profile.role[lang]}
                      </p>
                      <p className="text-xs font-semibold text-[#246A5A] dark:text-[#A7F432] pt-1">
                        {profile.availability[lang]}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-[1.65] text-[#0F1F16]/80 dark:text-[#EAF3E7]/85">
                    {profile.aboutStory[lang]}
                  </p>

                  <p className="text-sm leading-[1.65] text-[#0F1F16]/65 dark:text-[#EAF3E7]/70 pt-3 border-t border-[#3B8F7B]/20">
                    {profile.philosophy[lang]}
                  </p>

                  {EDUCATION[0] && (
                    <div className="pt-3 border-t border-[#3B8F7B]/20 space-y-0.5 text-xs">
                      <div className="font-mono font-semibold text-[#246A5A] dark:text-[#A7F432]">
                        {t('Pendidikan', 'Education')}
                      </div>
                      <div className="font-semibold text-[#0F1F16] dark:text-[#EAF3E7]">
                        {EDUCATION[0].institution}
                      </div>
                      <div className="text-[#0F1F16]/70 dark:text-[#EAF3E7]/75">
                        {EDUCATION[0].degree[lang]} · {EDUCATION[0].status[lang]}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled, 540);
                      setResumeOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#96df28] text-[#0F1F16] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t('Buka & Cetak CV', 'Open Resume')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled, 540);
                      setCustomizerOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#3B8F7B]/35 hover:bg-[#EAF3E7] dark:hover:bg-[#1A3326] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#3B8F7B]" />
                    <span>{t('Ganti Foto', 'Change Photo')}</span>
                  </button>
                </div>
              </div>

              {/* Bento Cell 2: Clean Capability & Stack Ledger (col-span-7) */}
              <div className="lg:col-span-7 soft3d-tile p-6 md:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-bold tracking-[-0.01em] text-[#0F1F16] dark:text-[#EAF3E7]">
                    {t('Keahlian & Teknologi', 'Skills & Tech Stack')}
                  </h3>

                  <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#DCEAD7]/80 dark:bg-[#0F1F16] border border-[#3B8F7B]/25 overflow-x-auto">
                    {SKILL_CATEGORIES.map((cat) => {
                      const isActive = activeSkillTab === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            playTactileClick(soundEnabled, 520);
                            setActiveSkillTab(cat.id);
                          }}
                          className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'text-[#0F1F16]'
                              : 'text-[#0F1F16]/70 dark:text-[#EAF3E7]/75 hover:text-[#0F1F16] dark:hover:text-[#EAF3E7]'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="skillTabActive"
                              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute inset-0 rounded-xl bg-[#A7F432]"
                            />
                          )}
                          <span className="relative z-10">{cat.label[lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="divide-y divide-[#3B8F7B]/20 border-t border-[#3B8F7B]/20">
                  {activeSkillGroup.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-6"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[#0F1F16] dark:text-[#EAF3E7]">
                          {skill.name}
                        </div>
                        <p className="text-xs text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
                          {skill.note[lang]}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs tabular-nums shrink-0">
                        <span className="font-bold text-[#246A5A] dark:text-[#A7F432]">
                          <CountUpNumber
                            key={`${skill.name}-${activeSkillTab}`}
                            value={skill.years}
                            durationMs={750}
                          />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bento Cell 3: Interactive GitHub-Style Contribution Grid (col-span-7) */}
              <div className="lg:col-span-7 soft3d-deep p-6 md:p-7 flex flex-col justify-between gap-4 text-[#EAF3E7]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-display text-xl font-bold tracking-[-0.01em]">
                      {t('Kanvas Kontribusi Interaktif', 'Interactive Contribution Grid')}
                    </h3>
                    <p className="text-xs text-[#EAF3E7]/70">
                      {t(
                        'Arahkan kursor atau klik kotak untuk menyalakan pola titik ala grafik kontribusi GitHub.',
                        'Hover or click squares to illuminate the GitHub-style contribution grid.'
                      )}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-1.5 text-[11px] font-mono text-[#EAF3E7]/70 shrink-0"
                    aria-hidden="true"
                  >
                    <span>{t('Kurang', 'Less')}</span>
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#132B1E] border border-[#3B8F7B]/20" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#1E4D3B]" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#2D745C]" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#59B967]" />
                    <span className="w-2.5 h-2.5 rounded-[2px] bg-[#A7F432]" />
                    <span>{t('Banyak', 'More')}</span>
                  </div>
                </div>

                <div className="h-44 rounded-2xl bg-[#09140E] overflow-hidden border border-[#3B8F7B]/25">
                  <InteractiveWaveCanvas theme="dark" />
                </div>
              </div>

              {/* Bento Cell 4: Direct Connect & Utility Hub (col-span-5, mirrors Row 1) */}
              <div className="lg:col-span-5 soft3d-lime p-6 md:p-7 flex flex-col justify-between gap-6 text-[#0F1F16]">
                <div className="space-y-2">
                  <div className="text-xs font-mono font-semibold tracking-wide text-[#0F1F16]/75">
                    <TextScramble text={t('Akses Langsung', 'Direct Line')} />
                  </div>
                  <h3 className="font-display text-xl font-bold tracking-[-0.01em] leading-snug">
                    {t('Diskusikan kebutuhan website atau aplikasi bisnis Anda.', 'Ready to discuss your website or business app project.')}
                  </h3>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#0F1F16] text-[#EAF3E7] hover:bg-[#193325] transition-colors cursor-pointer"
                  >
                    <span className="text-xs font-mono truncate">{profile.email}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A7F432] shrink-0">
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{t('Tersalin', 'Copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t('Salin', 'Copy')}</span>
                        </>
                      )}
                    </span>
                  </button>

                  {(profile.githubUrl || profile.linkedinUrl || profile.websiteUrl) && (
                    <div className="flex items-center gap-2">
                      {profile.githubUrl && (
                        <a
                          href={profile.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-[#0F1F16]/10 hover:bg-[#0F1F16]/20 text-xs font-bold transition-colors"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {profile.linkedinUrl && (
                        <a
                          href={profile.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-[#0F1F16]/10 hover:bg-[#0F1F16]/20 text-xs font-bold transition-colors"
                        >
                          <span>LinkedIn</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {profile.websiteUrl && (
                        <a
                          href={profile.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-[#0F1F16]/10 hover:bg-[#0F1F16]/20 text-xs font-bold transition-colors"
                        >
                          <span>Ziss Store</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Career & Education Ledger + Services */}
        <section
          id="experience"
          className="border-t border-[#3B8F7B]/20"
        >
          <div className="max-w-7xl mx-auto px-6 py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Career & Education Ledger */}
            <div className="lg:col-span-7 space-y-10">
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="text-xs font-mono font-semibold tracking-wide text-[#246A5A] dark:text-[#A7F432]">
                    <TextScramble text={t('Rekam Jejak', 'Experience Track')} />
                  </div>
                  <SplitTextReveal
                    as="h2"
                    text={t('Pengalaman & Usaha', 'Experience & Ventures')}
                    className="font-display text-3xl md:text-[2.5rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#0F1F16] dark:text-[#EAF3E7]"
                  />
                </div>

                <div className="divide-y divide-[#3B8F7B]/20 border-y border-[#3B8F7B]/20">
                  {EXPERIENCES.map((exp) => (
                    <div key={exp.period + exp.company} className="py-6 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <div>
                          <h3 className="font-display text-xl font-bold tracking-[-0.01em] text-[#0F1F16] dark:text-[#EAF3E7]">
                            {exp.role[lang]}
                          </h3>
                          <div className="text-xs text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
                            {exp.company} · {exp.location}
                          </div>
                        </div>
                        <span className="text-xs font-mono tabular-nums font-semibold text-[#246A5A] dark:text-[#A7F432] shrink-0">
                          {lang === 'en' && exp.periodEn ? exp.periodEn : exp.period}
                        </span>
                      </div>

                      <p className="text-sm leading-[1.65] text-[#0F1F16]/75 dark:text-[#EAF3E7]/80">
                        {exp.summary[lang]}
                      </p>

                      {exp.highlights.length > 0 && (
                        <ul className="space-y-1 text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/75">
                          {exp.highlights.map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#3B8F7B] dark:text-[#A7F432]">·</span>
                              <span>{h[lang]}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Education Subsection */}
              <div className="space-y-4">
                <div className="text-xs font-mono font-semibold tracking-wide text-[#246A5A] dark:text-[#A7F432]">
                  {t('Pendidikan', 'Education')}
                </div>
                <div className="divide-y divide-[#3B8F7B]/20 border-y border-[#3B8F7B]/20">
                  {EDUCATION.map((edu) => (
                    <div key={edu.institution} className="py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#EAF3E7]">
                          {edu.institution}
                        </h3>
                        <div className="text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/75">
                          {edu.degree[lang]}
                        </div>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#246A5A] dark:text-[#A7F432] shrink-0">
                        {edu.status[lang]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Services Accordion */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-2">
                <div className="text-xs font-mono font-semibold tracking-wide text-[#246A5A] dark:text-[#A7F432]">
                  <TextScramble text={t('Layanan', 'Services')} />
                </div>
                <SplitTextReveal
                  as="h2"
                  text={t('Layanan & Kolaborasi', 'Services & Collaboration')}
                  className="font-display text-3xl md:text-[2.5rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#0F1F16] dark:text-[#EAF3E7]"
                />
              </div>

              <div className="divide-y divide-[#3B8F7B]/20 border-y border-[#3B8F7B]/20">
                {SERVICES.map((srv) => {
                  const isOpen = expandedServiceIndex === srv.index;
                  return (
                    <div key={srv.index} className="py-4">
                      <button
                        type="button"
                        onClick={() => {
                          playTactileClick(soundEnabled, 520);
                          setExpandedServiceIndex(isOpen ? '' : srv.index);
                        }}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs font-bold text-[#246A5A] dark:text-[#A7F432]">
                            {srv.index}
                          </span>
                          <span className="font-display text-lg font-bold tracking-[-0.01em] text-[#0F1F16] dark:text-[#EAF3E7] group-hover:text-[#246A5A] dark:group-hover:text-[#A7F432] transition-colors">
                            {srv.title[lang]}
                          </span>
                        </div>

                        <ChevronDown
                          className={`w-4 h-4 text-[#3B8F7B] transition-transform duration-200 shrink-0 ${
                            isOpen ? 'rotate-180 text-[#0F1F16] dark:text-[#A7F432]' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="pt-3 pl-7 space-y-3">
                          <p className="text-sm leading-[1.65] text-[#0F1F16]/75 dark:text-[#EAF3E7]/80">
                            {srv.description[lang]}
                          </p>
                          <div className="flex items-center justify-between gap-3 pt-1">
                            <span className="text-xs font-mono text-[#3B8F7B] dark:text-[#A7F432]">
                              {srv.timeline[lang]}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDiscussService(srv.index)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#246A5A] dark:text-[#A7F432] hover:underline cursor-pointer"
                            >
                              <span>{t('Pilih Layanan →', 'Select Service →')}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Unboxed Contact Left + Sculpted Soft 3D Inquiry Form Right */}
        <section
          id="contact"
          className="border-t border-[#3B8F7B]/20"
        >
          <div className="max-w-7xl mx-auto px-6 py-20 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <div className="text-xs font-mono font-semibold tracking-wide text-[#246A5A] dark:text-[#A7F432]">
                  <TextScramble text={profile.availability[lang]} />
                </div>
                <SplitTextReveal
                  as="h2"
                  text={t('Mari Diskusikan Proyek Anda', "Let's Build Together")}
                  className="font-display text-3xl md:text-[2.5rem] leading-[1.12] font-bold tracking-[-0.02em] text-[#0F1F16] dark:text-[#EAF3E7]"
                />
                <p className="text-sm leading-[1.65] text-[#0F1F16]/75 dark:text-[#EAF3E7]/80">
                  {t(
                    'Kirim kebutuhan website atau aplikasi bisnis Anda melalui formulir di samping, atau hubungi langsung lewat email, WhatsApp, dan tautan di bawah.',
                    'Share your website or business application needs using the form, or reach out directly via email, WhatsApp, or the links below.'
                  )}
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#3B8F7B]/20">
                <div className="flex items-center justify-between gap-3 py-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Mail className="w-4 h-4 text-[#246A5A] dark:text-[#A7F432] shrink-0" />
                    <span className="text-sm font-mono font-medium truncate">{profile.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#3B8F7B]/35 hover:bg-[#DCEAD7] dark:hover:bg-[#1A3326] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3B8F7B] dark:text-[#A7F432]" />
                        <span>{t('Tersalin', 'Copied')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t('Salin', 'Copy')}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#0F1F16]/75 dark:text-[#EAF3E7]/75">
                  {profile.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#0F1F16] dark:hover:text-[#A7F432] transition-colors"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#0F1F16] dark:hover:text-[#A7F432] transition-colors"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {profile.websiteUrl && (
                    <a
                      href={profile.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#0F1F16] dark:hover:text-[#A7F432] transition-colors"
                    >
                      <span>Ziss Store</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {profile.phone && <span className="font-mono">{profile.phone}</span>}
                </div>
              </div>

              {inquiries.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#3B8F7B]/20">
                  <div className="text-xs font-semibold text-[#0F1F16] dark:text-[#EAF3E7]">
                    {t(
                      `Riwayat Pesan Terkirim (${inquiries.length})`,
                      `Sent Inquiry History (${inquiries.length})`
                    )}
                  </div>
                  <div className="divide-y divide-[#3B8F7B]/20 max-h-52 overflow-y-auto pr-1">
                    {inquiries.map((inq) => (
                      <div key={inq.id} className="py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0F1F16] dark:text-[#EAF3E7]">
                            {inq.projectType}
                          </span>
                          <div className="flex items-center gap-2 text-[#0F1F16]/55 dark:text-[#EAF3E7]/60">
                            <span className="font-mono">{inq.createdAt}</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              className="hover:text-red-500 transition-colors cursor-pointer"
                              aria-label={t('Hapus riwayat pesan', 'Delete message')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#0F1F16]/70 dark:text-[#EAF3E7]/70 line-clamp-2">
                          {inq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleInquirySubmit}
                className="soft3d-tile p-6 md:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-name"
                      className="text-xs font-semibold text-[#0F1F16]/80 dark:text-[#EAF3E7]/85"
                    >
                      {t('Nama Lengkap', 'Full Name')}
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder={t('Contoh: Budi Santoso', 'e.g. Alex Morgan')}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#EAF3E7]/80 dark:bg-[#0F1F16] border border-[#3B8F7B]/30 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-email"
                      className="text-xs font-semibold text-[#0F1F16]/80 dark:text-[#EAF3E7]/85"
                    >
                      Email
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="nama@perusahaan.com"
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#EAF3E7]/80 dark:bg-[#0F1F16] border border-[#3B8F7B]/30 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-type"
                      className="text-xs font-semibold text-[#0F1F16]/80 dark:text-[#EAF3E7]/85"
                    >
                      {t('Fokus Proyek', 'Project Scope')}
                    </label>
                    <select
                      id="inq-type"
                      value={formProjectType}
                      onChange={(e) => setFormProjectType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#EAF3E7]/80 dark:bg-[#0F1F16] border border-[#3B8F7B]/30 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                    >
                      <option value="Pembuatan Website">
                        {t(
                          'Pembuatan Website (Company Profile, Toko Online, Belajar Online)',
                          'Website Development (Company Profile, Online Store, Learning)'
                        )}
                      </option>
                      <option value="Aplikasi Bisnis Kustom">
                        {t(
                          'Aplikasi Bisnis Kustom (Keuangan, Payroll)',
                          'Custom Business Applications (Finance, Payroll)'
                        )}
                      </option>
                      <option value="Aplikasi Premium (Ziss Store)">
                        {t('Aplikasi Premium (Ziss Store)', 'Premium Apps (Ziss Store)')}
                      </option>
                      <option value="Lainnya / Konsultasi">
                        {t('Lainnya / Konsultasi', 'Other / Consultation')}
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inq-budget"
                      className="text-xs font-semibold text-[#0F1F16]/80 dark:text-[#EAF3E7]/85"
                    >
                      {t('Estimasi Anggaran', 'Estimated Budget')}
                    </label>
                    <select
                      id="inq-budget"
                      value={formBudget}
                      onChange={(e) => setFormBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#EAF3E7]/80 dark:bg-[#0F1F16] border border-[#3B8F7B]/30 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                    >
                      <option value="Diskusikan dulu">
                        {t('Diskusikan dulu', 'Discuss first')}
                      </option>
                      <option value="< Rp 1jt">
                        {t('< Rp 1jt', '< Rp 1M')}
                      </option>
                      <option value="Rp 1jt-5jt">
                        {t('Rp 1jt – 5jt', 'Rp 1M – 5M')}
                      </option>
                      <option value="> Rp 5jt">
                        {t('> Rp 5jt', '> Rp 5M')}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="inq-msg"
                    className="text-xs font-semibold text-[#0F1F16]/80 dark:text-[#EAF3E7]/85"
                  >
                    {t('Ringkasan Proyek & Target Rilis', 'Project Brief & Timeline')}
                  </label>
                  <textarea
                    id="inq-msg"
                    rows={4}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder={t(
                      'Ceritakan tujuan produk, fitur yang diinginkan, dan target waktu rilis...',
                      'Tell me about your product goals, desired features, and target launch window...'
                    )}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#EAF3E7]/80 dark:bg-[#0F1F16] border border-[#3B8F7B]/30 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
                    {t(
                      'Atau kirim langsung ke email di samping.',
                      'Or reach out directly via email.'
                    )}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-br from-[#B8F850] via-[#A7F432] to-[#59B372] text-[#0F1F16] hover:-translate-y-0.5 transition-transform cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t('Kirim Pesan', 'Send Inquiry')}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-[#3B8F7B]/20 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#0F1F16]/65 dark:text-[#EAF3E7]/70">
          <div>
            © {new Date().getFullYear()} {profile.name}. {t('Seluruh hak cipta dilindungi.', 'All rights reserved.')}
          </div>
          <div className="flex items-center gap-6">
            <a href="#works" className="hover:text-[#0F1F16] dark:hover:text-[#A7F432]">
              {t('Karya', 'Works')}
            </a>
            <a href="#about" className="hover:text-[#0F1F16] dark:hover:text-[#A7F432]">
              {t('Tentang', 'About')}
            </a>
            <a href="#contact" className="hover:text-[#0F1F16] dark:hover:text-[#A7F432]">
              {t('Kontak', 'Contact')}
            </a>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#0F1F16] dark:hover:text-[#A7F432]"
            >
              {t('Kembali ke Atas', 'Back to Top')}
            </a>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#0F1F16] text-[#EAF3E7] border border-[#3B8F7B]/40 text-xs font-medium"
        >
          <Check className="w-4 h-4 text-[#A7F432] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Interactive Modals & Drawers */}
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
