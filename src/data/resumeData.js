export const resumeData = {
  name: 'Kiel Quinn',
  role: 'Junior Frontend / React Developer',
  location: 'Sydney, NSW (Arriving 4 Feb 2027) · Australian Citizen',
  contact: {
    email: 'klquinn12@gmail.com',
    website: 'wisetickets.co.uk',
    github: 'github.com/KielQ1001',
    linkedin: 'linkedin.com/in/kiel-quinn-16a813310',
  },
  summary:
    'Frontend-focused JavaScript and React developer with hands-on experience building and deploying a live, multi-tenant SaaS application alongside production internal web tools inside a UK fintech. Proficient in React, modern JavaScript (ES6+), Tailwind CSS, TanStack Query, and REST API integration, backed by Node.js, Express, MongoDB, Docker, and AWS deployment skills. Relocating home to Sydney in February 2027 with full Australian working rights and a track record of turning messy manual workflows into clean, reliable browser interfaces.',
  experience: [
    {
      company: 'Funding Circle',
      role: 'Customer Operations Executive (Internal Tooling)',
      period: 'Mar 2025 — Present',
      location: 'London, UK',
      highlights: [
        'Developed and deployed an internal Bad Debt Report web app (BadDebtReportTool) using JavaScript (ES6+), HTML5, and CSS3 to ingest, map, filter, and calculate financial figures across three CSV exports directly in the browser.',
        'Cut report generation time from 30+ minutes manually to seconds, enabling the 3-person Investor Relations team to include accurate bad debt breakdowns in 10+ daily account closure responses (5+ hours/day saved).',
        'Automated data extraction across ~1,200 deceased estate accounts using Python, OCR document scanning, and the Zendesk API into a structured Excel workbook—eliminating 100+ hours of manual research.',
        'Resolved ~65 Zendesk tickets/week during the P2P lending wind-down, built Zendesk macros/views, logged payment discrepancies via Jira, authored 5 internal process guides, and helped train 2 team members.',
      ],
    },
    {
      company: 'Regulated Financial Services',
      role: 'Prior Commercial Experience',
      period: 'Aug 2022 — Mar 2025',
      location: 'UK & Australia',
      highlights: [
        'Life Insurance Sales Executive at Protect Line (London, Aug 2024 – Mar 2025) and Sales Agent at Neilson Financial Services (Windsor, Mar 2024 – Aug 2024).',
        'Health Insurance Sales Agent at Compare the Market (Brisbane, Aug 2022 – Feb 2024); built strong stakeholder communication and requirements-discovery skills across regulated financial products.',
      ],
    },
  ],
  projects: [
    {
      name: 'WiseTickets — Multi-Tenant SaaS',
      stack: 'React, Tailwind, TanStack Query, Node.js, MongoDB, AWS, Docker',
      period: '2025 — 2026',
      description:
        'Live multi-tenant departmental issue & ticketing SaaS (wisetickets.co.uk) featuring customisable department schemas, 3-tier RBAC (User, Manager, Admin), direct browser-to-S3 presigned uploads, Mongoose companyId pre-query tenant isolation, and Docker + GitHub Actions CI/CD to AWS EC2.',
    },
    {
      name: 'Bad Debt Report Tool',
      stack: 'JavaScript (ES6+), HTML5, CSS3',
      period: '2025',
      description:
        'Production internal fintech web tool (github.com/KielQ1001/BadDebtReportTool) ingesting and calculating figures across three CSV exports in the browser, reducing reporting from 30+ minutes to seconds.',
    },
    {
      name: 'Portfolio OS',
      stack: 'React, Vite, Tailwind CSS, Three.js / R3F, Framer Motion',
      period: '2026',
      description:
        'Interactive 3D studio desk transitioning seamlessly into a browser-native Windows 11 desktop shell with physical 3D paper pickup, local-first apps, fuzzy-search PowerShell, and live Sydney time-of-day lighting.',
    },
  ],
  education: [
    {
      school: 'IBM · Coursera',
      degree: 'IBM Full-Stack JavaScript Developer Professional Certificate',
      period: '2026',
      details:
        'React frontend engineering, Node.js and Express backend APIs, Docker containerisation, and cloud-native architecture.',
    },
    {
      school: 'Google',
      degree: 'Google IT Support Professional Certificate',
      period: '2025',
      details:
        'Structured technical troubleshooting, networking fundamentals, operating systems, and core system administration.',
    },
  ],
  skills: [
    {
      category: 'Frontend',
      items: [
        'React',
        'JavaScript (ES6+)',
        'HTML5',
        'CSS3',
        'Tailwind CSS',
        'TanStack Query',
        'Responsive Design',
        'Chrome DevTools',
      ],
    },
    {
      category: 'Backend & DB',
      items: [
        'Node.js',
        'Express.js',
        'REST APIs',
        'MongoDB',
        'Mongoose',
        'SQL (Foundational)',
        'Postman',
      ],
    },
    {
      category: 'Cloud & DevOps',
      items: [
        'AWS (EC2, S3)',
        'Docker',
        'Git',
        'GitHub Actions (CI/CD)',
        'GHCR',
        'NodeMailer SMTP',
        'Resend',
      ],
    },
    {
      category: 'Scripting & Ops',
      items: ['Python (Automation)', 'Zendesk', 'Jira', 'Technical Documentation'],
    },
  ],
}
