import type { PersonalProfile, ResumeMetadata } from './types';

export const PROFILE: PersonalProfile = {
  name: 'Tanmay Bhatnagar',
  terminalHandle: 'tanmay',
  eyebrow: 'B.Tech CSE · Cybersecurity & Digital Forensics',
  heroHeadline: 'I build tools for security, privacy and digital investigations.',
  heroSupportingCopy:
    'Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics.',
  terminalTagline: 'secure software dev · digital forensics',
  aboutParagraphs: [
    "I'm a Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics, with interests in security research and software development.",
    'My projects explore different aspects of security engineering — from metadata analysis and digital investigations to file integrity monitoring, applied cryptography and secure web applications.',
    'I enjoy understanding how systems work, identifying their limitations and building practical tools around those observations. My work emphasizes security, transparent documentation and continuous improvement.',
  ],
  contact: {
    email: 'tanmaybhatnagar760@gmail.com',
    githubUrl: 'https://github.com/Tanmay-Bhatnagar22',
    linkedinUrl: 'https://www.linkedin.com/in/tanmay-bhatnagar-vit',
  },
} as const;

export const RESUME_METADATA: ResumeMetadata = {
  filename: 'Tanmay_Bhatnagar_Resume.pdf',
  publicPath: '/Tanmay_Bhatnagar_Resume.pdf',
  // Owner-confirmed last-updated date and publication approval recorded (2026-12-05).
  lastUpdated: 'December 5, 2026',
  sanitizedVerified: true,
  publicationApproved: true,
} as const;


export const ABOUT_CONTENT = {
  headline: 'Cybersecurity & Digital Forensics undergraduate building practical, transparent security tools.',
  expandedParagraphs: [
    "I'm a Computer Science and Engineering undergraduate at Vellore Institute of Technology, Bhopal (2024–2028), specializing in Cybersecurity and Digital Forensics.",
    'My work focuses on understanding how host systems, file formats, cryptographic primitives, and web applications behave under real constraints—and building clean, inspectable tools around those observations.',
    'Rather than treating security as an abstract checklist, I prefer implementing concrete utilities—from metadata risk engines and file integrity monitors to authenticated encryption CLIs and fail-closed research prototypes—with honest documentation of their threat boundaries and limitations.',
  ],
  interestGroups: [
    {
      title: 'Security & Ethical Hacking',
      items: [
        'Ethical hacking',
        'Offensive security',
        'Vulnerability assessment',
        'Penetration testing',
        'Security analysis and understanding attack surfaces',
      ],
    },
    {
      title: 'Digital Forensics & Privacy',
      items: [
        'Metadata analysis',
        'Digital evidence inspection',
        'File integrity monitoring',
        'Privacy-focused software',
      ],
    },
    {
      title: 'Software Engineering',
      items: [
        'Desktop applications',
        'Command-line utilities',
        'Secure software development',
        'Web application development',
      ],
    },
    {
      title: 'Research & Exploration',
      items: [
        'Security research',
        'Applied cryptography',
        'Explainable AI research',
        'Continuous technical learning',
      ],
    },
  ],
  whatIBuild: [
    {
      slug: 'tracelens',
      name: 'TraceLens',
      focus: 'Local metadata analysis, YAML privacy risk scoring, and forensic-support inspection (Python / Tkinter & Rich CLI).',
    },
    {
      slug: 'nexis',
      name: 'Nexis',
      focus: 'SHA-256 baseline generation, filesystem drift detection, and WatchService security reporting (Java 26+ CLI).',
    },
    {
      slug: 'aesora',
      name: 'Aesora',
      focus: 'Interactive file encryption and decryption using PBKDF2-HMAC-SHA256 and AES-256-GCM via OpenSSL EVP (C++17 CLI).',
    },
    {
      slug: 'explainable-autism-detection',
      name: 'Explainable Autism Detection',
      focus: 'Mock-first explainable multimodal research web prototype with fail-closed hosted upload controls (React 19 + FastAPI).',
    },
  ],
  philosophyNote:
    'Every tool and prototype is documented with explicit assumptions, testing evidence, and known limitations.',
} as const;
