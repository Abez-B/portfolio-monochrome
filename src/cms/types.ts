export interface TimelineEntry {
  id: string;
  period: string;
  titlePrefix: string;
  linkLabel?: string;
  linkUrl?: string;
  linkInternal?: boolean;
  details: string;
}

export interface HeroData {
  name: string;
  greetingHeading: string;
  tagline: string;
  introBeforeLink: string;
  introLinkLabel: string;
  introLinkUrl: string;
  introAfterLink: string;
  title: string;
  subtitle: string;
  statusBadge?: string;
  ctaText: string;
  ctaTarget: string;
  secondaryCtaLabel: string;
  resumeLabel: string;
  resumeUrl?: string;
  avatarUrl?: string;
  timelineHeading: string;
  timelineItems: TimelineEntry[];
  homeCtaHeading: string;
  homeCtaSubtitle: string;
  homeCtaButtonText: string;
}

export interface AboutSectionItem {
  id: string;
  title: string;
  description: string;
  link?: string;
}

export interface AboutData {
  heading: string;
  bio1: string;
  bio2: string;
  fossgceeTitle: string;
  fossgceeDescription: string;
  fossgceeLink: string;
  systemsFocusTitle: string;
  systemsFocusDescription: string;
  goal: string;
  customSections?: AboutSectionItem[];
}

export interface Skill {
  name: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  skills: Skill[];
}

export interface Project {
  id: string;
  slug?: string;
  title: string;
  description: string;
  technologies: string[];
  thumbnail: string;
  logo?: string;
  logoSurface?: 'light' | 'dark' | 'flush';
  liveDemo: string;
  githubRepo: string;
  category: string;
  timeframe?: string;
  role?: string;
  context?: string;
  problem?: string;
  decisions?: string;
  outcome?: string;
}

export interface ExperienceItem {
  id: string;
  date: string;
  title: string;
  company: string;
  description: string;
}

export interface EducationItem {
  id: string;
  date: string;
  title: string;
  institution: string;
  description: string;
}

export interface ContactItem {
  id: string;
  title: string;
  value: string;
  url?: string;
  qrCodeUrl?: string;
}

export interface ContactData {
  email: string;
  discordHandle: string;
  discordUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  linkedinUrl: string;
  linkedinHandle: string;
  emailQrCode?: string;
  discordQrCode?: string;
  whatsappQrCode?: string;
  linkedinQrCode?: string;
  customContacts?: ContactItem[];
  enableEmailJs?: boolean;
  emailjsServiceId?: string;
  emailjsTemplateId?: string;
  emailjsAutoReplyTemplateId?: string;
  emailjsPublicKey?: string;
  emailjsTimeoutMs?: number;
  formsubmitAutoresponse?: boolean;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface FooterData {
  ownerName: string;
  socialLinks: SocialLink[];
}

export interface MetaData {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  siteUrl?: string;
  siteName?: string;
}

export interface NavLink {
  name: string;
  to: string;
}

export interface SiteShellData {
  brandHandle: string;
  brandTagline: string;
  sidebarBio: string;
  quickJumpLabel: string;
  resumeLinkLabel: string;
}

export interface PagesCopyData {
  skillsHeading: string;
  skillsSubheading: string;
  projectsHeading: string;
  projectsSubheading: string;
  projectsViewAllLabel: string;
  experienceHeading: string;
  experienceSubheading: string;
  experienceSectionTitle: string;
  educationSectionTitle: string;
  contactHeading: string;
  contactSubheading: string;
  contactChannelsHeading: string;
  contactFormHeading: string;
  contactFormSubheading: string;
  contactSubmitLabel: string;
  contactPrivacyNote: string;
}

export interface WidgetsData {
  enableTux: boolean;
  tuxGreetings: string[];
  enableSunflower: boolean;
  sunflowerStage4Prompt: string;
  enableMemePopups: boolean;
}

export interface CMSData {
  siteShell: SiteShellData;
  hero: HeroData;
  about: AboutData;
  pages: PagesCopyData;
  widgets: WidgetsData;
  skillCategories: SkillCategory[];
  projects: Project[];
  experience: ExperienceItem[];
  education: EducationItem[];
  contact: ContactData;
  footer: FooterData;
  meta: MetaData;
  navLinks: NavLink[];
}
