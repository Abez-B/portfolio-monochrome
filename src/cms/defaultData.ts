import { CMSData } from './types';
import cmsOverridesRaw from './cmsOverrides.json';
import linuxHealthMonitorThumbnail from '../assets/images/linux-health-monitor-thumbnail.png';
import fossgceeThumbnail from '../assets/images/projects/fossgcee-preview.png';
import sixhumaLogo from '../assets/images/projects/sixhuma-icon.png';
import sixhumaThumbnail from '../assets/images/projects/sixhuma-preview.jpg';
import bureprintLogo from '../assets/images/projects/bureprint-icon.png';
import ezhuthurukalLogo from '../assets/images/projects/ezhuthurukal-icon.png';
import ezhuthurukalThumbnail from '../assets/images/projects/ezhuthurukal-preview.jpg';
import thirukkuralLogo from '../assets/images/projects/thirukkural/thirukkural-icon.png';
import thirukkuralThumbnail from '../assets/images/projects/thirukkural/featureGraphic.png';
import fossgceeLogo from '../assets/images/projects/fossgcee-logo.png';
import gceeLogo from '../assets/images/projects/gcee-favicon.png';
import gceeThumbnail from '../assets/images/projects/gcee-preview.jpg';

const BUNDLED_ASSET_TOKENS: Record<string, string> = {
  '@asset:linux-health-monitor-thumb': linuxHealthMonitorThumbnail,
  '@asset:fossgcee-thumb': fossgceeThumbnail,
  '@asset:sixhuma-logo': sixhumaLogo,
  '@asset:sixhuma-thumb': sixhumaThumbnail,
  '@asset:bureprint-logo': bureprintLogo,
  '@asset:ezhuthurukal-logo': ezhuthurukalLogo,
  '@asset:ezhuthurukal-thumb': ezhuthurukalThumbnail,
  '@asset:thirukkural-logo': thirukkuralLogo,
  '@asset:thirukkural-thumb': thirukkuralThumbnail,
  '@asset:fossgcee-logo': fossgceeLogo,
  '@asset:gcee-logo': gceeLogo,
  '@asset:gcee-thumb': gceeThumbnail,
};

const ASSET_VALUE_TO_TOKEN: Record<string, string> = Object.entries(BUNDLED_ASSET_TOKENS).reduce<
  Record<string, string>
>((acc, [token, value]) => {
  acc[value] = token;
  return acc;
}, {});

export interface CMSOverridesFile {
  publishedAt: number;
  data: Partial<CMSData> | null;
}

export const mergeCMSData = (base: CMSData, patch: Partial<CMSData>): CMSData => ({
  ...base,
  ...patch,
  siteShell: { ...base.siteShell, ...(patch.siteShell || {}) },
  hero: { ...base.hero, ...(patch.hero || {}) },
  about: { ...base.about, ...(patch.about || {}) },
  pages: { ...base.pages, ...(patch.pages || {}) },
  widgets: { ...base.widgets, ...(patch.widgets || {}) },
  contact: { ...base.contact, ...(patch.contact || {}) },
  footer: { ...base.footer, ...(patch.footer || {}) },
  meta: { ...base.meta, ...(patch.meta || {}) },
});

const resolveAssetToken = (value?: string): string => {
  if (!value) return '';
  return BUNDLED_ASSET_TOKENS[value] || value;
};

const tokenizeAssetValue = (value?: string): string => {
  if (!value) return '';
  return ASSET_VALUE_TO_TOKEN[value] || value;
};

export const resolveBundledProjectAssets = (data: CMSData): CMSData => ({
  ...data,
  projects: (data.projects || []).map((proj) => ({
    ...proj,
    thumbnail: resolveAssetToken(proj.thumbnail),
    ...(proj.logo !== undefined ? { logo: resolveAssetToken(proj.logo) } : {}),
  })),
});

export const serializeCMSForPublish = (data: CMSData): CMSData => ({
  ...data,
  projects: (data.projects || []).map((proj) => ({
    ...proj,
    thumbnail: tokenizeAssetValue(proj.thumbnail),
    ...(proj.logo !== undefined ? { logo: tokenizeAssetValue(proj.logo) } : {}),
  })),
});

const baseCMSData: CMSData = {
  siteShell: {
    brandHandle: 'bharath.is-cool.dev',
    brandTagline: "Yes I'm cool lol 😉",
    sidebarBio: "Wanna play a game of Fortnite and chat about Linux, AI, or literally any tech topic? Always down — let's connect.",
    quickJumpLabel: 'Quick jump',
    resumeLinkLabel: 'Résumé ↗',
  },
  hero: {
    name: 'Bharath Kumar P',
    greetingHeading: "Hey, I'm Bharath!",
    tagline: 'I love Linux and AI.',
    introBeforeLink: 'Final-year IT student at GCE Erode & incoming AI Engineering Intern at ',
    introLinkLabel: 'Finequs',
    introLinkUrl: 'https://www.finequs.com',
    introAfterLink: '. Building AI pipelines and open-source Linux tools.',
    title: 'AI/ML Engineer · Systems & Full-Stack Builder',
    subtitle: 'Incoming AI Engineering Intern (Flocamo) at Finequs and former Junior AI Engineer Intern at Techedusy. Building AI pipelines, voice/LLM workflows, and Linux infrastructure.',
    statusBadge: 'Incoming AI Engineering Intern @ Finequs',
    ctaText: 'Explore projects',
    ctaTarget: 'featured-work',
    secondaryCtaLabel: 'Contact',
    resumeLabel: 'Résumé',
    resumeUrl: 'https://drive.google.com/file/d/1MwlG95bm4T963YPAS6rVrX8gYdeTDHah/view?usp=sharing',
    timelineHeading: 'A brief timeline',
    timelineItems: [
      {
        id: 'tl-1',
        period: 'Dec 2026–Mar 2027',
        titlePrefix: 'AI Engineering Intern',
        linkLabel: 'Finequs',
        linkUrl: 'https://www.finequs.com',
        linkInternal: false,
        details: 'at {link} (Flocamo, Chennai).',
      },
      {
        id: 'tl-2',
        period: 'Jun–Jul 2026',
        titlePrefix: 'Junior AI Engineer Intern',
        details: 'at Techedusy (SIGMA offline voice AI).',
      },
      {
        id: 'tl-3',
        period: '2024–now',
        titlePrefix: 'FOSS Club Lead',
        linkLabel: 'more experience',
        linkUrl: '/experience',
        linkInternal: true,
        details: 'at GCE Erode — {link}.',
      },
    ],
    homeCtaHeading: 'Want to chat about Linux or AI?',
    homeCtaSubtitle: 'Reach out via email, handles, or QR codes.',
    homeCtaButtonText: 'Get in touch',
  },
  pages: {
    skillsHeading: 'Technical Toolkit',
    skillsSubheading: 'Core capabilities spanning Linux systems administration, virtualization, DevOps pipelines, and full-stack software engineering.',
    projectsHeading: 'Projects',
    projectsSubheading: "Open-source utilities, Linux tooling, OCR data pipelines, and web software I've built. Select any project to inspect its architecture and implementation notes.",
    projectsViewAllLabel: 'View all',
    experienceHeading: 'Experience & Education',
    experienceSubheading: 'Engineering leadership, open-source community building, and undergraduate computer science foundations.',
    experienceSectionTitle: 'Experience & Leadership',
    educationSectionTitle: 'Education',
    contactHeading: 'Get in Touch',
    contactSubheading: 'Connect directly across any of the channels below, inspect a QR code, or send a message.',
    contactChannelsHeading: 'Connect & QR Inspector',
    contactFormHeading: 'Direct Message',
    contactFormSubheading: "Prefer email? Send a note directly and I'll reply as soon as possible.",
    contactSubmitLabel: 'Send Message',
    contactPrivacyNote: 'Delivered directly via EmailJS / FormSubmit. Zero third-party analytics or tracking cookies.',
  },
  widgets: {
    enableTux: true,
    tuxGreetings: [
      'Hi!',
      'வணக்கம்!',
      'నమస్తే!',
      'ನಮಸ್ಕಾರ!',
      'നമസ്കാരം!',
      'नमस्ते!',
      'Moi!',
      '¡Hola!',
      'Salut!',
      'Hallo!',
      'こんにちは!',
      '안녕!',
      'Ciao!',
      'Olá!',
    ],
    enableSunflower: true,
    sunflowerStage4Prompt: 'thirsty · tap for rain',
    enableMemePopups: true,
  },
  about: {
    heading: 'About Me',
    bio1: "i'm bharath — a chill linux and foss guy who likes playing games (mostly fortnite when i'm off the keyboard) and messing around with self-hosted servers until they break and teach me something new. i'm in my final year of b.tech it at gce erode and joining finequs on the flocamo team in chennai as an ai engineering intern. earlier i interned at techedusy building sigma bot, an offline voice-to-voice ai pipeline with livekit, silero vad, fasterwhisper, piper tts, and ollama inside cuda docker containers.",
    bio2: "most of my side projects are gpu-accelerated ocr and hybrid search pipelines (pytorch, cuda, faiss, chromadb, fastapi), mentoring 100+ folks through the gce erode foss club, and spinning up kvm/qemu, docker, and nginx setups on ubuntu, debian, and rhel. if you want to talk linux, ai pipelines, open source, or run a game, i'm always around.",
    fossgceeTitle: "Founder & Infrastructure Lead — FOSS Club, GCE Erode",
    fossgceeDescription: "Started the Free and Open Source Software Club at GCE Erode, mentoring 100+ students in Git, web dev, and Linux. Deployed club services (Next.js) on cloud Linux VMs with Docker, Nginx (SSL), systemd, automated backups, and GitHub Actions CI/CD.",
    fossgceeLink: "https://fossgcee.is-local.org/",
    systemsFocusTitle: "AI/ML & Systems Stack",
    systemsFocusDescription: "PyTorch, Hugging Face, FAISS, ChromaDB, CUDA, FastAPI, Parquet/JSONL pipelines, LiveKit/Whisper/Ollama voice pipelines, Linux (Ubuntu, Debian, RHEL), KVM/QEMU/libvirt, and Docker Compose.",
    goal: "Build reliable AI pipelines, evaluated agent workflows, and dependable Linux/backend systems with reproducible deployments."
  },
  skillCategories: [
    {
      id: "cat-1",
      title: "AI & Data",
      skills: [
        { name: "PyTorch" },
        { name: "Hugging Face" },
        { name: "FAISS & ChromaDB" },
        { name: "CUDA & Docker" },
        { name: "Pandas & NumPy" },
        { name: "Scikit-learn" },
        { name: "Parquet & JSONL" },
        { name: "AI Workflow Evaluation" }
      ]
    },
    {
      id: "cat-2",
      title: "Backend & Web",
      skills: [
        { name: "FastAPI" },
        { name: "Node.js & Express" },
        { name: "React & Next.js" },
        { name: "SvelteKit" },
        { name: "REST APIs & Socket.IO" },
        { name: "SQLite & MongoDB" },
        { name: "PostgreSQL & MySQL" }
      ]
    },
    {
      id: "cat-3",
      title: "Systems & DevOps",
      skills: [
        { name: "Linux (Ubuntu, Debian, RHEL)" },
        { name: "KVM / QEMU / libvirt" },
        { name: "Docker & Compose" },
        { name: "GitHub Actions CI/CD" },
        { name: "Nginx & systemd" },
        { name: "AWS EC2 / S3" },
        { name: "Pytest & POSIX C" }
      ]
    },
    {
      id: "cat-4",
      title: "Languages",
      skills: [
        { name: "Python" },
        { name: "TypeScript & JavaScript" },
        { name: "C / C++" },
        { name: "Java" },
        { name: "Dart & Kotlin" },
        { name: "SQL & Bash" }
      ]
    }
  ],
  projects: [
    {
      id: "proj-2",
      slug: "tamil-technical-lexicon-ocr",
      title: 'Kalaichol AI — Tamil Lexicon OCR & Search API',
      description: 'GPU-accelerated OCR pipeline converting 14 Tamil technical dictionary volumes (~5,600 pages) into normalized bilingual datasets (Parquet, JSONL), exposed via FastAPI hybrid search (FAISS, ChromaDB, fuzzy matching, RRF).',
      technologies: ['Python', 'FastAPI', 'PyTorch', 'CUDA', 'FAISS', 'ChromaDB'],
      thumbnail: '',
      liveDemo: '#',
      githubRepo: 'https://codeberg.org/Abhrams/kalaichol_ai_assistant',
      category: 'AI/ML',
      role: 'Author',
      context: 'Open-source bilingual terminology extraction & hybrid retrieval pipeline hosted on Codeberg.',
      problem: 'Scanned Tamil technical dictionaries span ~5,600 multi-column bilingual pages that degrade under naive OCR and lack structured semantic lookup.',
      decisions: 'Built a GPU-accelerated PyTorch + PyMuPDF pipeline producing normalized Parquet and JSONL datasets, paired with FastAPI hybrid retrieval combining FAISS, ChromaDB, fuzzy matching, and Reciprocal Rank Fusion (RRF) with NFC text cleaning.',
      outcome: 'Converted 14 volumes (~5,600 pages) into clean bilingual Parquet/JSONL datasets served through a FastAPI hybrid search API.'
    },
    {
      id: "proj-4",
      slug: "smart-linux-system-health-monitor",
      title: 'Linux System Health Monitor — Kernel Metrics Utility',
      description: 'POSIX C & Qt6 desktop monitor parsing /proc/stat, /proc/meminfo, and sys/statvfs for real-time CPU, memory, and disk health, with asynchronous dirent.h process scanning and KDE Connect integration.',
      technologies: ['C', 'POSIX APIs', 'Qt6', 'CMake', 'Linux', 'KDE Connect'],
      thumbnail: linuxHealthMonitorThumbnail,
      liveDemo: '#',
      githubRepo: 'https://github.com/Abez-B/Smart_Linux_System_Health_Monitor',
      category: 'Systems',
      role: 'Systems & C/Qt6 Developer',
      context: 'Native Linux kernel metrics utility built with POSIX C, Qt6, and CMake.',
      problem: 'Collecting real-time per-core CPU, memory, disk, and active process metrics without blocking the GUI thread under heavy system load.',
      decisions: 'Parsed /proc/stat, /proc/meminfo, and sys/statvfs directly in POSIX C, offloaded active process scanning (dirent.h) onto asynchronous worker threads, and integrated KDE Connect.',
      outcome: 'Responsive native Linux monitor with real-time kernel telemetry and non-blocking process inspection.'
    },
    {
      id: "proj-6",
      slug: "sixhuma-realtime-event-chat",
      title: 'Sixhuma — Real-Time Spatial Event Directory & Chat',
      description: 'Live event rooms and spatial attendee mesh with QR and 4-letter join flows, host moderation, and vCard contact export, built with Svelte 5, TypeScript, Socket.IO, Node.js, and Docker.',
      technologies: ['Svelte 5', 'TypeScript', 'Node.js', 'Socket.IO', 'Docker'],
      thumbnail: sixhumaThumbnail,
      logo: sixhumaLogo,
      logoSurface: 'flush',
      liveDemo: 'https://abez-b.github.io/Sixhuma/',
      githubRepo: 'https://github.com/Abez-B/Sixhuma',
      category: 'Web',
      role: 'Full-Stack Developer',
      context: 'Real-time spatial event directory and communication web app live at abez-b.github.io/Sixhuma.',
      problem: 'Enabling instant ephemeral event rooms and attendee discovery without account friction while keeping host moderation and contact exchange simple.',
      decisions: 'Built on Svelte 5, TypeScript, and Node.js with 4-letter and QR room join flows over Socket.IO, added vCard export, containerized services with Docker Compose, and configured GitHub Actions CI.',
      outcome: 'Live web deployment at abez-b.github.io/Sixhuma backed by Docker packaging and 27 automated CI unit tests.'
    },
    {
      id: "proj-7",
      slug: "bureprint-local-printing-app",
      title: 'BurePrint — Local-First Mobile Printing App',
      description: 'Modular local printing app supporting IPP/IPPS and 7 printer drivers, featuring a persistent Kotlin USB Host bridge across 256 KB chunks to prevent buffer resets, plus PDF merge.',
      technologies: ['Flutter', 'Dart (Riverpod)', 'Kotlin', 'IPP/IPPS', 'USB OTG'],
      thumbnail: '',
      logo: bureprintLogo,
      logoSurface: 'dark',
      liveDemo: 'https://github.com/Abez-B/bureprint/releases/download/v0.2.1/BurePrint-v0.2.1-full.apk',
      githubRepo: 'https://github.com/Abez-B/bureprint',
      category: 'Systems',
      role: 'Mobile & Platform Developer',
      context: 'Offline-first Android printing utility bridging Dart/Flutter UI with native Kotlin USB Host APIs.',
      problem: 'Reliable local printing over USB OTG and IPP/IPPS without cloud print relays or mid-stream USB buffer resets on large documents.',
      decisions: 'Structured cleanly across domain, data, platform, and UI layers with Riverpod; implemented a persistent Kotlin USB Host bridge transferring 256 KB chunks and built-in PDF merge.',
      outcome: 'Supports IPP/IPPS and 7 printer drivers with stable chunked USB OTG printing and local PDF merge.'
    },
    {
      id: "proj-1",
      slug: "thirukkural-daily-widget",
      title: 'Thirukkural Daily Widget — Offline Cross-Platform App',
      description: 'Offline-first widget for Android (Kotlin), Linux (Eww/Conky), and Windows (Rainmeter) serving 1,330 Kurals locally. Published on F-Droid under reproducible-build standards with Jetpack DataStore.',
      technologies: ['Kotlin', 'Android', 'Linux (Eww/Conky)', 'Rainmeter', 'Jetpack DataStore'],
      thumbnail: thirukkuralThumbnail,
      logo: thirukkuralLogo,
      logoSurface: 'dark',
      liveDemo: 'https://f-droid.org/en/packages/com.abezb.thirukuraldaily/',
      githubRepo: 'https://github.com/Abez-B/thirukkural-daily-widget-',
      category: 'Open Source',
      role: 'Creator & Maintainer',
      context: 'Open-source cross-platform widget published on F-Droid and GitHub.',
      problem: 'Delivering daily classical Tamil couplets reliably across mobile and desktop environments without network access or background battery drain.',
      decisions: 'Bundled all 1,330 Kurals locally using Jetpack DataStore on Android (zero wake-locks) alongside native Eww/Conky and Rainmeter desktop configurations.',
      outcome: 'Published on F-Droid under reproducible-build and sandbox standards with zero wake-locks.'
    },
    {
      id: "proj-3",
      slug: "ezhuthurukal-font-platform",
      title: 'Ezhuthurukal — Tamil Font Discovery Platform',
      description: 'React platform to browse, search, filter, and live-preview Tamil fonts with clean metadata indexing and automated static builds via GitHub Pages.',
      technologies: ['React', 'Vite', 'Tailwind CSS', 'GitHub Pages'],
      thumbnail: ezhuthurukalThumbnail,
      logo: ezhuthurukalLogo,
      liveDemo: 'https://ezhuthurukal.pages.dev/',
      githubRepo: 'https://github.com/Abez-B/Ezhuthurukal',
      category: 'Web',
      role: 'Frontend & Architecture',
      context: 'Open web directory for Tamil typography discovery and educational use.',
      problem: 'Finding, previewing custom Tamil text, and verifying font metadata across scattered archives is slow for designers and researchers.',
      decisions: 'Built a fast React + Vite client with live specimen rendering, clean metadata indexing, and a structured community contribution workflow.',
      outcome: 'Live directory with automated static builds and community contribution workflow.'
    },
    {
      id: "proj-5",
      slug: "foss-gcee-website",
      title: 'FOSS GCEE Website & Club Infrastructure',
      description: 'Official Next.js platform and cloud Linux VM infrastructure for GCE Erode FOSS Club, running Docker, Nginx (SSL), systemd, automated backups, and GitHub Actions CI/CD.',
      technologies: ['Next.js', 'Tailwind CSS', 'MongoDB', 'Docker', 'Nginx', 'systemd'],
      thumbnail: fossgceeThumbnail,
      logo: fossgceeLogo,
      logoSurface: 'light',
      liveDemo: 'https://fossgcee.is-local.org/',
      githubRepo: 'https://github.com/fossgcee/foss-gcee-site',
      category: 'Community',
      timeframe: '2024 - Present',
      role: 'Founder & Infrastructure Lead',
      context: 'Official web platform and club infrastructure for FOSS Club, GCE Erode.',
      problem: 'Centralizing event announcements, workshop materials, and reliable hosting while onboarding 100+ students to Git, Linux, and open source.',
      decisions: 'Built with Next.js and MongoDB; deployed on cloud Linux VMs behind Docker, Nginx (SSL), systemd services, automated backups, and GitHub Actions CI/CD.',
      outcome: 'Live platform supporting club operations and mentoring 100+ students in Git, web dev, and Linux.'
    },
    {
      id: "proj-8",
      slug: "gcee-college-website",
      title: 'GCE Erode — Official College Website',
      description: 'Modernized institutional portal for Government College of Engineering, Erode built with Astro 5, TypeScript, Tailwind CSS, Keystatic CMS, and Leaflet — aligned with WCAG 2.2 AA and GIGW 3.0 compliance.',
      technologies: ['Astro 5', 'TypeScript', 'Tailwind CSS', 'Keystatic CMS', 'Leaflet'],
      thumbnail: gceeThumbnail,
      logo: gceeLogo,
      logoSurface: 'light',
      liveDemo: 'https://gceerode.vercel.app/',
      githubRepo: 'https://github.com/Abez-B/gceesite',
      category: 'Web',
      timeframe: '2025',
      role: 'Web Developer',
      context: 'Institutional web platform overhaul for Government College of Engineering, Erode, staged at gceerode.vercel.app.',
      problem: 'Legacy academic sites often fail government accessibility standards (GIGW 3.0 / WCAG 2.2 AA), suffer sluggish static delivery, and lack structured content workflows for faculty updates.',
      decisions: 'Engineered with Astro 5 static generation, TypeScript, Tailwind CSS, Keystatic CMS collections validated with Zod, and interactive Leaflet campus maps.',
      outcome: 'Delivered a WCAG 2.2 AA and GIGW 3.0 compliant institutional portal currently staged on Vercel (gceerode.vercel.app) for official deployment.'
    }
  ],
  experience: [
    {
      id: "exp-finequs",
      date: 'Dec 2026 - Mar 2027',
      title: 'AI Engineering Intern — Flocamo (Incoming)',
      company: 'Finconvenio Services Private Limited (Finequs) · Chennai, On-site',
      description: 'Prototyping AI-assisted Flocamo workflows, building and evaluating test cases with synthetic data, documenting results and limitations, and delivering mentored engineering demos.'
    },
    {
      id: "exp-techedusy",
      date: 'Jun 2026 - Jul 2026',
      title: 'Junior AI Engineer Intern',
      company: 'Techedusy Private Limited · Coimbatore',
      description: 'Built SIGMA Bot, an offline speech-to-speech AI pipeline using LiveKit, Silero VAD, FasterWhisper, Piper TTS, and Ollama; containerized GPU-accelerated (CUDA) speech and LLM inference with Docker for reproducible local execution.'
    },
    {
      id: "exp-1",
      date: '2024 - Present',
      title: 'Founder & Infrastructure Lead — FOSS Club',
      company: 'Government College of Engineering, Erode (fossgcee.is-local.org)',
      description: 'Deployed club web services (Next.js) on cloud Linux VMs with Docker, Nginx (SSL), systemd, and GitHub Actions CI/CD; configured automated database backups while mentoring 100+ students in Git, web dev, and Linux.'
    },
    {
      id: "exp-2",
      date: '2024 - Present',
      title: 'Home Lab & Linux Systems Practice',
      company: 'Independent Infrastructure & Open Source',
      description: 'Built reproducible multi-VM testbeds using KVM/QEMU, libvirt, and Vagrant for systemd automation and SELinux testing; self-hosted services on Linux and AWS EC2/S3 with SSH hardening, Nginx reverse proxy, and iptables/UFW firewalls.'
    }
  ],
  education: [
    {
      id: "edu-1",
      date: '2023 - Mar 2027',
      title: 'B.Tech in Information Technology',
      institution: 'Government College of Engineering, Erode (Anna University)',
      description: 'CGPA: 7.67 (Current; coursework complete, final-semester project remaining). Coursework: Data Structures & Algorithms, Linear Algebra, Probability & Statistics, Operating Systems, DBMS.'
    }
  ],
  contact: {
    email: 'bharathjp02@gmail.com',
    discordHandle: '.abhrams',
    discordUrl: 'https://discord.com/users/850035433030680576',
    whatsappNumber: '916379478168',
    whatsappDisplay: '+91 6379478168',
    linkedinUrl: 'https://www.linkedin.com/in/bharath-kumarjp02/',
    linkedinHandle: 'bharath-kumarjp02',
    enableEmailJs: true,
    emailjsServiceId: 'service_579q0ra',
    emailjsTemplateId: 'template_d730aiw',
    emailjsAutoReplyTemplateId: 'template_9g4ta1a',
    emailjsPublicKey: 'WMOKkeQhT9qJCrKNy',
    emailjsTimeoutMs: 3000,
    formsubmitAutoresponse: true,
    customContacts: [
      {
        id: 'contact-mastodon',
        title: 'Mastodon',
        value: '@abhrams@mastodon.social',
        url: 'https://mastodon.social/@abhrams'
      },
      {
        id: 'contact-matrix',
        title: 'Matrix',
        value: '@bharathjp02:matrix.org',
        url: 'https://matrix.to/#/@bharathjp02:matrix.org'
      },
      {
        id: 'contact-telegram',
        title: 'Telegram',
        value: '@bharathjp02',
        url: 'https://t.me/bharathjp02'
      }
    ]
  },
  footer: {
    ownerName: 'Bharath Kumar P',
    socialLinks: [
      { label: 'GitHub', url: 'https://github.com/Abez-B' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/bharath-kumarjp02/' },
      { label: 'Website', url: 'https://bharath.is-cool.dev' },
      { label: 'Mastodon', url: 'https://mastodon.social/@abhrams' },
      { label: 'Matrix', url: 'https://matrix.to/#/@bharathjp02:matrix.org' },
      { label: 'Telegram', url: 'https://t.me/bharathjp02' }
    ]
  },
  meta: {
    siteTitle: 'Bharath Kumar P | AI/ML Engineer · Systems & Full-Stack Builder',
    metaDescription: 'Portfolio of Bharath Kumar P — AI/ML Engineer (Incoming AI Engineering Intern at Finequs, former Junior AI Engineer Intern at Techedusy), building voice/LLM pipelines, PyTorch OCR & FAISS search APIs, and Linux infrastructure.',
    keywords: 'Bharath Kumar, Bharath Kumar P, AI/ML Engineer, Finequs, Flocamo, Techedusy, SIGMA Bot, Kalaichol AI, PyTorch, CUDA, FAISS, ChromaDB, FastAPI, Linux, KVM, GCE Erode, FOSS',
    siteUrl: 'https://bharath.is-cool.dev',
    siteName: 'Bharath Kumar P Portfolio',
  },
  navLinks: [
    { name: 'About', to: 'about' },
    { name: 'Skills', to: 'skills' },
    { name: 'Projects', to: 'projects' },
    { name: 'Experience', to: 'experience' },
    { name: 'Contact', to: 'contact' }
  ]
};

const cmsOverrides = cmsOverridesRaw as unknown as CMSOverridesFile;

export const BUNDLED_PUBLISHED_AT: number =
  typeof cmsOverrides?.publishedAt === 'number' ? cmsOverrides.publishedAt : 0;

export const hydratePublishedCMS = (
  base: CMSData,
  overrides: Partial<CMSData> | null
): CMSData => {
  if (!overrides) return base;
  return resolveBundledProjectAssets(mergeCMSData(base, overrides));
};

export const defaultCMSData: CMSData = hydratePublishedCMS(
  baseCMSData,
  cmsOverrides?.data || null
);
