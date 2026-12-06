import type { EducationEntry, ExperienceEntry, SkillGroup } from './types';

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    category: 'Programming Languages',
    items: ['Python', 'C++', 'Java', 'SQL', 'TypeScript'],
  },
  {
    category: 'Cybersecurity & Forensics',
    items: [
      'Digital Forensics & Metadata Analysis',
      'File Integrity Monitoring',
      'Applied Cryptography',
      'Threat Modeling (STRIDE)',
      'Vulnerability Assessment & Penetration Testing (VAPT)',
      'Offensive Security',
      'Network Security',
      'Application & Software Security',
    ],
  },
  {
    category: 'Libraries & Frameworks',
    items: [
      'Tkinter',
      'Pillow',
      'OpenSSL',
      'Pandas & NumPy',
      'OpenCV',
      'FastAPI',
      'React',
      'Astro & Tailwind CSS',
    ],
  },
  {
    category: 'Tools & Packaging',
    items: ['Git & GitHub', 'Docker', 'Linux', 'CMake', 'Maven'],
  },
  {
    category: 'Testing & QA',
    items: ['pytest', 'JUnit', 'CTest', 'Vitest', 'Playwright'],
  },
] as const;

export const EXPERIENCES: readonly ExperienceEntry[] = [
  {
    organization: 'ServiceNow (via ServiceNow University / AICTE / SmartBridge)',
    role: 'ServiceNow Virtual Intern',
    classification: 'Virtual Internship / Training Program',
    dateRange: 'May 2026',
    responsibilities: [
      'Learned ServiceNow Administration, Flow Designer, and Automated Test Framework (ATF) fundamentals.',
      'Worked on workflow automation and explored Agentic AI capabilities and application development.',
    ],
  },
] as const;

export const EDUCATION: readonly EducationEntry[] = [
  {
    institution: 'Vellore Institute of Technology, Bhopal (Madhya Pradesh)',
    degree: 'B.Tech in Computer Science Engineering',
    specialization: 'Cybersecurity and Digital Forensics',
    startDate: 'September 2024',
    expectedEndDate: '2028',
  },
] as const;
