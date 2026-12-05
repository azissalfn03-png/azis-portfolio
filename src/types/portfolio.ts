export type Language = 'id' | 'en';
export type ThemeMode = 'dark' | 'light';

export interface BilingualText {
  id: string;
  en: string;
}

export interface ProfileData {
  name: string;
  role: BilingualText;
  location: string;
  availability: BilingualText;
  headline: BilingualText;
  summary: BilingualText;
  aboutStory: BilingualText;
  philosophy: BilingualText;
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  portraitUrl: string;
}

export type ProjectCategory = 'all' | 'website' | 'business-app';

export type MockupStyle =
  | 'studio-display'
  | 'pro-tablet'
  | 'editorial-browser'
  | 'angled-workstation'
  | 'saas-dual-device';

export interface ProjectMetric {
  label: BilingualText;
  value: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: BilingualText;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: BilingualText;
  year: string;
  client: string;
  featured: boolean;
  mockupStyle?: MockupStyle;
  image: string;
  imageAlt: BilingualText;
  excerpt: BilingualText;
  challenge: BilingualText;
  solution: BilingualText;
  stack: string[];
  metrics: ProjectMetric[];
  liveUrl: string;
  repoUrl: string;
}

export interface SkillItem {
  name: string;
  level: number;
  years: string;
  note: BilingualText;
}

export interface SkillCategory {
  id: 'frontend' | 'backend' | 'business';
  label: BilingualText;
  skills: SkillItem[];
}

export interface ServiceItem {
  index: string;
  title: BilingualText;
  description: BilingualText;
  deliverables: BilingualText[];
  timeline: BilingualText;
}

export interface ExperienceItem {
  period: string;
  periodEn?: string;
  role: BilingualText;
  company: string;
  location: string;
  summary: BilingualText;
  highlights: BilingualText[];
}

export interface EducationItem {
  institution: string;
  degree: BilingualText;
  period: string;
  status: BilingualText;
}

export interface TestimonialItem {
  quote: BilingualText;
  name: string;
  role: BilingualText;
  organization: string;
  outcome: BilingualText;
}

export interface InquiryMessage {
  id: string;
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  createdAt: string;
}
