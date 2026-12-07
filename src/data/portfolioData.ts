import {
  EducationItem,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  ServiceItem,
  SkillCategory,
  TestimonialItem,
} from '../types/portfolio';
import zissStoreMockup from '../assets/images/ziss_store_mockup_1796509974152.jpg';
import companyProfileMockup from '../assets/images/rotiub_company_mockup_1796510314563.jpg';

export const DEFAULT_PORTRAIT_URL =
  '/src/assets/images/portrait_auditorium_final.png';

export const DEFAULT_PROFILE: ProfileData = {
  name: 'Alfan Aziss',
  role: {
    id: 'Web Developer & Founder Jizss Cpny',
    en: 'Web Developer & Founder of Jizss Cpny',
  },
  location: 'Ponorogo, Jawa Timur, Indonesia',
  availability: {
    id: 'Terbuka untuk proyek web & kolaborasi',
    en: 'Open for web projects & collaboration',
  },
  headline: {
    id: 'Membangun website dan aplikasi untuk bisnis, dari nol.',
    en: 'Building websites and business applications from scratch.',
  },
  summary: {
    id: 'Mahasiswa Teknik Informatika yang menjalankan Ziss Dev (jasa website & aplikasi) dan Ziss Store (aplikasi premium), dengan HTML, CSS, JavaScript, Python, PHP, dan Laravel serta bantuan AI tools.',
    en: 'Informatics Engineering student running Ziss Dev (web & app development) and Ziss Store (premium apps), building with HTML, CSS, JavaScript, Python, PHP, and Laravel assisted by AI tools.',
  },
  aboutStory: {
    id: 'Mahasiswa Teknik Informatika semester 3 di Universitas Muhammadiyah Ponorogo yang suka membangun produk digital dari nol. Sejak 2026 mendirikan Jizss Cpny dengan dua lini usaha: Ziss Store (penjualan aplikasi premium) dan Ziss Dev (pembuatan website dan aplikasi).',
    en: '3rd-semester Informatics Engineering student at Universitas Muhammadiyah Ponorogo who enjoys building digital products from scratch. Since 2026, I founded Jizss Cpny with two business lines: Ziss Store (premium app sales) and Ziss Dev (website and application development).',
  },
  philosophy: {
    id: 'Memanfaatkan AI tools untuk membangun lebih cepat sambil terus memperdalam pemahaman kode. Bekerja malam di angkringan dan menjalankan usaha sendiri mengajarkan disiplin, manajemen waktu, dan memahami kebutuhan pelanggan langsung.',
    en: 'Leveraging AI tools to build faster while steadily deepening core coding fundamentals. Working night shifts at a local angkringan and running my own ventures taught me discipline, time management, and understanding real customer needs firsthand.',
  },
  email: 'azissalfn03@gmail.com',
  phone: '+62 812-9040-3108',
  githubUrl: '',
  linkedinUrl: 'https://www.linkedin.com/in/alfan-aziss-466229403',
  websiteUrl: 'https://appprem.zisdev.my.id',
  portraitUrl: DEFAULT_PORTRAIT_URL,
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ziss-store',
    slug: 'ziss-store-toko-online-aplikasi-premium',
    title: {
      id: 'Ziss Store: Toko Online Aplikasi Premium',
      en: 'Ziss Store: Premium App Online Store',
    },
    category: 'website',
    categoryLabel: { id: 'Website & E-Commerce', en: 'Website & E-Commerce' },
    year: '2026',
    client: 'Ziss Store (Usaha Sendiri)',
    featured: true,
    mockupStyle: 'studio-display',
    image: zissStoreMockup,
    imageAlt: {
      id: 'Mockup studio monitor desktop dan ponsel menampilkan toko online Ziss Store di atas meja kerja',
      en: 'Studio desktop monitor and smartphone mockup displaying the Ziss Store online shop on a desk',
    },
    excerpt: {
      id: 'Website e-commerce untuk menjual aplikasi premium, dilengkapi katalog produk dan alur pemesanan.',
      en: 'E-commerce website for selling premium apps, complete with a product catalog and ordering flow.',
    },
    challenge: {
      id: 'Menyediakan etalase online mandiri agar calon pelanggan dapat melihat daftar aplikasi premium yang tersedia dan memesan dengan alur yang jelas.',
      en: 'Providing a dedicated online storefront so prospective buyers can browse available premium apps and place orders through a clear flow.',
    },
    solution: {
      id: 'Membangun website toko online dengan katalog produk terstruktur, informasi layanan, dan alur pemesanan langsung untuk pelanggan.',
      en: 'Built an online store website featuring a structured product catalog, service details, and a direct ordering flow for customers.',
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    metrics: [
      { label: { id: 'Katalog Produk', en: 'Catalog Products' }, value: '3' },
      { label: { id: 'Beroperasi Sejak', en: 'Operating Since' }, value: 'Jan 2026' },
      { label: { id: 'Jenis', en: 'Type' }, value: 'E-Commerce' },
    ],
    liveUrl: 'https://appprem.zisdev.my.id',
    repoUrl: '',
  },
  {
    id: 'company-profile',
    slug: 'website-company-profile',
    title: {
      id: 'Website Company Profile',
      en: 'Company Profile Website',
    },
    category: 'website',
    categoryLabel: { id: 'Website & E-Commerce', en: 'Website & E-Commerce' },
    year: '2026',
    client: 'Ziss Dev',
    featured: false,
    mockupStyle: 'pro-tablet',
    image: companyProfileMockup,
    imageAlt: {
      id: 'Mockup tablet di atas meja batu menampilkan tampilan Website Company Profile Roti Ub',
      en: 'Stone desk tablet mockup displaying the Roti Ub Company Profile website',
    },
    excerpt: {
      id: 'Website profil usaha untuk menampilkan identitas bisnis, daftar layanan, dan informasi kontak secara rapi dan mudah diakses.',
      en: 'Business profile website built to showcase company identity, service offerings, and contact information cleanly.',
    },
    challenge: {
      id: 'Menyajikan profil usaha dan penawaran layanan dalam tampilan web yang tertata agar mudah dipahami pengunjung dari perangkat apa saja.',
      en: 'Presenting a business profile and service offerings in an organized web layout that visitors can easily navigate on any device.',
    },
    solution: {
      id: 'Menyusun halaman profil responsif dengan bagian layanan terstruktur, navigasi ringkas, dan tautan kontak langsung.',
      en: 'Structured a responsive profile layout with organized service sections, concise navigation, and direct contact links.',
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    metrics: [
      { label: { id: 'Tahun', en: 'Year' }, value: '2026' },
      { label: { id: 'Jenis', en: 'Type' }, value: 'Company Profile' },
      { label: { id: 'Dikerjakan oleh', en: 'Built by' }, value: 'Ziss Dev' },
    ],
    liveUrl: '',
    repoUrl: '',
  },
  {
    id: 'platform-belajar-online',
    slug: 'platform-belajar-online',
    title: {
      id: 'Platform Belajar Online',
      en: 'Online Learning Platform',
    },
    category: 'website',
    categoryLabel: { id: 'Website & E-Commerce', en: 'Website & E-Commerce' },
    year: '2026',
    client: 'Ziss Dev',
    featured: false,
    mockupStyle: 'editorial-browser',
    image: '/assets/aistudio/Gemini_Generated_Image_igdomyigdomyigdo_07a25e7b.jpg',
    imageAlt: {
      id: 'Mockup laptop dan ponsel di meja kayu menampilkan Platform Belajar Online Solution Lab',
      en: 'Wooden desk laptop and smartphone mockup displaying the Solution Lab online learning platform',
    },
    excerpt: {
      id: 'Media belajar online berbasis web untuk mengakses materi pembelajaran secara terstruktur dan nyaman.',
      en: 'Web-based online learning medium designed for structured and accessible delivery of study materials.',
    },
    challenge: {
      id: 'Menyediakan wadah belajar berbasis web yang memudahkan penyusunan serta pembacaan materi pembelajaran secara teratur.',
      en: 'Providing a web-based learning environment that makes organizing and reading study materials straightforward.',
    },
    solution: {
      id: 'Membangun antarmuka media belajar online dengan pengelompokan materi yang jelas dan alur akses belajar yang praktis.',
      en: 'Built an online learning interface featuring clear topic grouping and an intuitive study access flow.',
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel'],
    metrics: [
      { label: { id: 'Tahun', en: 'Year' }, value: '2026' },
      { label: { id: 'Jenis', en: 'Type' }, value: 'Media Belajar' },
      { label: { id: 'Dikerjakan oleh', en: 'Built by' }, value: 'Ziss Dev' },
    ],
    liveUrl: '',
    repoUrl: '',
  },
  {
    id: 'keuangan-harian',
    slug: 'aplikasi-pencatatan-keuangan-harian',
    title: {
      id: 'Aplikasi Pencatatan Keuangan Harian',
      en: 'Daily Financial Tracking App',
    },
    category: 'business-app',
    categoryLabel: { id: 'Aplikasi Bisnis', en: 'Business Apps' },
    year: '2026',
    client: 'Ziss Dev',
    featured: false,
    mockupStyle: 'angled-workstation',
    image: '/assets/aistudio/Gemini_Generated_Image_igdomyigdomyigdo__1__fef7a673.jpg',
    imageAlt: {
      id: 'Mockup laptop di meja kerja minimalis menampilkan dasbor pencatatan keuangan harian Roti Ub',
      en: 'Minimalist desk laptop mockup displaying the Roti Ub daily financial tracking dashboard',
    },
    excerpt: {
      id: 'Aplikasi pencatatan pemasukan dan pengeluaran harian untuk membantu memantau kondisi kas secara tertib.',
      en: 'Daily income and expense recording application built to keep business cash flow organized and easy to track.',
    },
    challenge: {
      id: 'Menggantikan catatan manual dengan pencatatan transaksi harian yang lebih rapi agar rekap pemasukan dan pengeluaran mudah dipantau.',
      en: 'Replacing manual notes with organized daily transaction logging so income and expense summaries are easy to review.',
    },
    solution: {
      id: 'Mengembangkan aplikasi web pencatatan keuangan harian dengan input transaksi cepat dan ringkasan catatan kas.',
      en: 'Developed a daily financial recording web app featuring straightforward transaction input and clear cash summaries.',
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel'],
    metrics: [
      { label: { id: 'Tahun', en: 'Year' }, value: '2026' },
      { label: { id: 'Jenis', en: 'Type' }, value: 'Keuangan Harian' },
      { label: { id: 'Dikerjakan oleh', en: 'Built by' }, value: 'Ziss Dev' },
    ],
    liveUrl: '',
    repoUrl: '',
  },
  {
    id: 'aplikasi-payroll',
    slug: 'aplikasi-payroll',
    title: {
      id: 'Aplikasi Payroll',
      en: 'Payroll Application',
    },
    category: 'business-app',
    categoryLabel: { id: 'Aplikasi Bisnis', en: 'Business Apps' },
    year: '2026',
    client: 'Ziss Dev',
    featured: false,
    mockupStyle: 'saas-dual-device',
    image: '/assets/aistudio/Gemini_Generated_Image_igdomyigdomyigdo__2__44583952.jpg',
    imageAlt: {
      id: 'Mockup flat-lay tablet dan ponsel menampilkan aplikasi payroll serta absensi karyawan',
      en: 'Flat-lay tablet and smartphone mockup displaying the employee payroll and attendance application',
    },
    excerpt: {
      id: 'Aplikasi bisnis untuk mengelola data karyawan, komponen gaji, serta rekapitulasi payroll secara terstruktur.',
      en: 'Business application for managing employee records, salary components, and payroll summaries in a structured workflow.',
    },
    challenge: {
      id: 'Mempermudah pengelolaan data penggajian karyawan agar perhitungan dan rekap bulanan lebih rapi dan minim kesalahan.',
      en: 'Simplifying employee payroll management so salary calculations and monthly summaries stay organized and accurate.',
    },
    solution: {
      id: 'Membangun aplikasi payroll dengan pengelolaan data karyawan, perhitungan gaji, dan tampilan rekapitulasi yang jelas.',
      en: 'Built a payroll application with employee data management, salary calculation, and clear summary views.',
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Laravel'],
    metrics: [
      { label: { id: 'Tahun', en: 'Year' }, value: '2026' },
      { label: { id: 'Jenis', en: 'Type' }, value: 'Aplikasi Payroll' },
      { label: { id: 'Dikerjakan oleh', en: 'Built by' }, value: 'Ziss Dev' },
    ],
    liveUrl: '',
    repoUrl: '',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    label: { id: 'Web Frontend', en: 'Web Frontend' },
    skills: [
      {
        name: 'HTML & CSS',
        level: 80,
        years: '1 thn',
        note: {
          id: 'Penyusunan struktur semantik halaman web dan tata letak responsif',
          en: 'Semantic page markup and responsive web layout styling',
        },
      },
      {
        name: 'JavaScript',
        level: 75,
        years: '< 1 thn',
        note: {
          id: 'Interaktivitas halaman, manipulasi DOM, dan logika antarmuka pengguna',
          en: 'Page interactivity, DOM handling, and client-side UI logic',
        },
      },
      {
        name: 'Web Development',
        level: 78,
        years: '< 1 thn',
        note: {
          id: 'Pembuatan company profile, toko online, dan media belajar berbasis web',
          en: 'Building company profiles, online stores, and web-based learning platforms',
        },
      },
    ],
  },
  {
    id: 'backend',
    label: { id: 'Backend & Aplikasi', en: 'Backend & Apps' },
    skills: [
      {
        name: 'PHP & Laravel',
        level: 75,
        years: '< 1 thn',
        note: {
          id: 'Pengembangan logika server-side, pengolahan data, dan sistem web terstruktur',
          en: 'Server-side logic, data processing, and structured web system development',
        },
      },
      {
        name: 'Python',
        level: 70,
        years: '< 1 thn',
        note: {
          id: 'Pemrograman dasar, logika backend, dan skrip pendukung aplikasi',
          en: 'Core programming, backend logic, and application support scripting',
        },
      },
      {
        name: 'Pengembangan Aplikasi / App Development',
        level: 74,
        years: '< 1 thn',
        note: {
          id: 'Aplikasi bisnis kustom seperti pencatatan keuangan harian dan payroll',
          en: 'Custom business applications such as daily finance tracking and payroll systems',
        },
      },
    ],
  },
  {
    id: 'business',
    label: { id: 'Bisnis & Kerja Cerdas', en: 'Business & Smart Work' },
    skills: [
      {
        name: 'Prompt Engineering (AI Tools)',
        level: 82,
        years: '< 1 thn',
        note: {
          id: 'Memanfaatkan AI tools untuk mempercepat pengembangan kode sambil mendalami fundamentalnya',
          en: 'Using AI tools to accelerate coding workflows while deepening technical understanding',
        },
      },
      {
        name: 'E-Commerce & Customer Service',
        level: 80,
        years: '< 1 thn',
        note: {
          id: 'Mengelola operasional Ziss Store, penjualan, promosi, dan melayani 20+ pelanggan',
          en: 'Managing Ziss Store operations, sales, promotions, and serving 20+ customers',
        },
      },
      {
        name: 'Manajemen Waktu / Time Management',
        level: 85,
        years: '1 thn',
        note: {
          id: 'Mengatur jadwal kuliah Teknik Informatika, menjalankan usaha, dan bekerja shift malam',
          en: 'Balancing Informatics Engineering coursework, running ventures, and working night shifts',
        },
      },
    ],
  },
];

export const SERVICES: ServiceItem[] = [
  {
    index: '01.',
    title: {
      id: 'Pembuatan Website',
      en: 'Website Development',
    },
    description: {
      id: 'Pembuatan website company profile, toko online, dan platform belajar online yang rapi, responsif, serta mudah digunakan pelanggan Anda.',
      en: 'Building clean, responsive company profile websites, online stores, and online learning platforms tailored to your audience.',
    },
    deliverables: [
      { id: 'Company profile, toko online, atau media belajar', en: 'Company profile, online store, or learning platform' },
      { id: 'Tampilan responsif untuk desktop dan ponsel', en: 'Responsive layout for desktop and mobile' },
    ],
    timeline: { id: 'Disesuaikan kebutuhan', en: 'Tailored to requirements' },
  },
  {
    index: '02.',
    title: {
      id: 'Aplikasi Bisnis Kustom',
      en: 'Custom Business Applications',
    },
    description: {
      id: 'Pengembangan aplikasi operasional bisnis seperti pencatatan keuangan harian dan sistem payroll sesuai alur kerja usaha Anda.',
      en: 'Developing practical business applications such as daily financial tracking and payroll systems matched to your workflow.',
    },
    deliverables: [
      { id: 'Aplikasi pencatatan keuangan harian atau payroll', en: 'Daily financial tracking or payroll app' },
      { id: 'Alur input dan rekapitulasi data yang jelas', en: 'Clear data entry and summary reporting workflows' },
    ],
    timeline: { id: 'Disesuaikan kebutuhan', en: 'Tailored to requirements' },
  },
  {
    index: '03.',
    title: {
      id: 'Aplikasi Premium (Ziss Store)',
      en: 'Premium Apps (Ziss Store)',
    },
    description: {
      id: 'Layanan penyediaan aplikasi premium melalui toko online Ziss Store dengan katalog jelas, pemesanan praktis, dan pendampingan pelanggan langsung.',
      en: 'Providing premium apps via the Ziss Store online shop with a clear catalog, practical ordering, and direct customer support.',
    },
    deliverables: [
      { id: 'Akses katalog aplikasi premium di Ziss Store', en: 'Access to the Ziss Store premium app catalog' },
      { id: 'Layanan pelanggan dan bantuan pemesanan langsung', en: 'Direct ordering assistance and customer support' },
    ],
    timeline: { id: 'Disesuaikan kebutuhan', en: 'Tailored to requirements' },
  },
];

// Angka di hero dihitung dari jumlah objek nyata di data ini, jadi selalu sinkron dengan isi situs.
export const HERO_METRICS = [
  {
    value: String(PROJECTS.length),
    label: { id: 'Proyek Web & Aplikasi', en: 'Web & App Projects' },
  },
  {
    value: '2026',
    label: { id: 'Mulai Berwirausaha', en: 'Started Entrepreneurship' },
  },
  {
    value: String(SERVICES.length),
    label: { id: 'Lini Layanan Ziss Dev', en: 'Ziss Dev Service Lines' },
  },
  {
    value: '3',
    label: {
      id: 'Brand (Jizss Cpny, Ziss Store, Ziss Dev)',
      en: 'Brands (Jizss Cpny, Ziss Store, Ziss Dev)',
    },
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: 'Jan 2026 - Sekarang',
    periodEn: 'Jan 2026 - Present',
    role: {
      id: 'Founder',
      en: 'Founder',
    },
    company: 'Jizss Cpny',
    location: 'Ponorogo / Remote',
    summary: {
      id: 'Mendirikan dan mengelola perusahaan induk dengan dua lini usaha: Ziss Store dan Ziss Dev.',
      en: 'Founded and manage the parent venture overseeing two business lines: Ziss Store and Ziss Dev.',
    },
    highlights: [
      {
        id: 'Mengkoordinasikan lini penjualan digital (Ziss Store) dan jasa pengembangan web/aplikasi (Ziss Dev)',
        en: 'Coordinate the digital sales line (Ziss Store) and web/app development services (Ziss Dev)',
      },
    ],
  },
  {
    period: 'Jan 2026 - Sekarang',
    periodEn: 'Jan 2026 - Present',
    role: {
      id: 'Owner',
      en: 'Owner',
    },
    company: 'Ziss Store',
    location: 'appprem.zisdev.my.id',
    summary: {
      id: 'Menjual aplikasi premium online lewat toko sendiri (appprem.zisdev.my.id). Melayani 20+ pelanggan; menangani penjualan, layanan pelanggan, dan promosi.',
      en: 'Selling premium apps online through an independent storefront (appprem.zisdev.my.id). Served 20+ customers while handling sales, customer service, and promotion.',
    },
    highlights: [
      {
        id: 'Melayani 20+ pelanggan aplikasi premium sejak Januari 2026',
        en: 'Served 20+ premium app customers since January 2026',
      },
      {
        id: 'Menangani alur penjualan, dukungan pelanggan, serta materi promosi secara langsung',
        en: 'Managed sales workflows, customer support, and promotional activities firsthand',
      },
    ],
  },
  {
    period: 'Mar 2026 - Sekarang',
    periodEn: 'Mar 2026 - Present',
    role: {
      id: 'Web Developer',
      en: 'Web Developer',
    },
    company: 'Ziss Dev',
    location: 'Ponorogo / Remote',
    summary: {
      id: 'Membuat website dan aplikasi untuk klien dengan HTML, CSS, JavaScript, Python, PHP, Laravel, dibantu AI tools. Mengerjakan 5 proyek (company profile, e-commerce, platform belajar online, pencatatan keuangan, payroll).',
      en: 'Building websites and applications for clients using HTML, CSS, JavaScript, Python, PHP, and Laravel assisted by AI tools. Delivered 5 projects (company profile, e-commerce, online learning platform, financial tracking, payroll).',
    },
    highlights: [
      {
        id: 'Menyelesaikan 5 proyek web dan aplikasi bisnis untuk kebutuhan nyata',
        en: 'Built 5 web and business application projects across e-commerce, education, and finance',
      },
    ],
  },
  {
    period: 'Apr 2025 - Sekarang',
    periodEn: 'Apr 2025 - Present',
    role: {
      id: 'Waiter (Shift Malam)',
      en: 'Waiter (Night Shift)',
    },
    company: 'Angkringan Srawung',
    location: 'Ponorogo',
    summary: {
      id: 'Melayani pelanggan, menyiapkan pesanan, dan membantu operasional shift malam sambil menjalani kuliah.',
      en: 'Serving customers, preparing orders, and supporting night-shift operations alongside university studies.',
    },
    highlights: [
      {
        id: 'Melatih disiplin kerja, komunikasi pelanggan langsung, dan manajemen waktu antara kerja, kuliah, dan usaha',
        en: 'Built work discipline, direct customer communication, and time management balancing work, study, and ventures',
      },
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Universitas Muhammadiyah Ponorogo',
    degree: {
      id: 'S1 Teknik Informatika (Semester 3)',
      en: 'B.Sc. in Informatics Engineering (3rd Semester)',
    },
    period: '2025 – 2029',
    status: {
      id: '2025 – 2029 (Perkiraan lulus)',
      en: '2025 – 2029 (Expected graduation)',
    },
  },
];

export const TESTIMONIALS: TestimonialItem[] = [];
