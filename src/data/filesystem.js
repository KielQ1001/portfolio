export const filesystemFolders = [
  {
    id: 'about',
    name: 'About',
    icon: 'User',
    description: 'Background, engineering approach, and current focus.',
    files: [
      {
        id: 'about-bio',
        title: 'Welcome & Bio',
        date: 'Updated 2026',
        role: 'Junior Frontend / React Developer',
        tags: ['Frontend', 'Sydney · Feb 2027', 'Full Working Rights'],
        summary:
          'Frontend-focused JavaScript and React developer turning messy manual workflows into clean, reliable browser interfaces.',
        body: [
          "Hi — I’m Kiel Quinn, a self-taught Junior Frontend / React Developer boldly breaking into software engineering with a live multi-tenant SaaS product and production internal fintech tools shipped.",
          "Over the past 2 years I’ve spent every spare moment learning to program through self-led online courses and real-world projects. During my learning I've used lots of AI (obviously). To ensure I'm learning more than CTRL + C -> CTRL + V, however, I've always started an LLM chat with something to the effect of 'Act as a Socratic mentor, don't give me any answers, ask me leading questions, point me to the docs.'",
        ],
        highlights: [
          'Curious and accustomed to spiralling down rabbit holes of MDN documentation',
          'Built and deployed WiseTickets (React, Tailwind CSS, TanStack Query, Node.js, MongoDB, Docker, AWS EC2 & S3)',
          'Shipped production internal fintech tooling and Python/OCR automations inside Funding Circle UK',
        ],
        links: [
          { label: 'GitHub Profile', url: 'https://github.com/KielQ1001' },
          {
            label: 'LinkedIn',
            url: 'https://www.linkedin.com/in/kiel-quinn-16a813310',
          },
          { label: 'WiseTickets Live', url: 'https://wisetickets.co.uk' },
          { label: 'Email Kiel', url: 'mailto:klquinn12@gmail.com' },
        ],
      },
      {
        id: 'about-philosophy',
        title: 'Craft & Engineering Principles',
        date: '2026',
        role: 'Working Notes',
        tags: ['React', 'TanStack Query', 'Clean Interfaces'],
        summary:
          'How I approach building frontend interfaces, handling server state, and turning messy operational workflows into reliable software.',
        body: [
          'Working directly inside fintech operations taught me that the best engineering solves real friction. Whether replacing a 30-minute manual CSV workflow with an instant browser tool or modelling custom departmental ticket schemas, clarity beats cleverness every time.',
          'Under the hood, I favour predictable server-state management with TanStack Query over brittle custom boilerplate, clear RBAC and tenant isolation mirrored across both client and API, and documentation that teammates can actually follow.',
        ],
        highlights: [
          'Pragmatic UI craft: clean responsive interfaces built with React, JavaScript (ES6+), and Tailwind CSS',
          'Predictable data flow: TanStack Query caching/mutations and strict multi-tenant Mongoose query isolation',
          'Clear communication: honed across years of regulated financial services and internal process documentation',
        ],
        links: [],
      },
      {
        id: 'about-now',
        title: 'Now & Availability',
        date: '2026',
        role: 'Current Focus',
        tags: ['Sydney · Feb 2027', 'Australian Citizen', 'Junior Frontend'],
        summary:
          'Relocating home from London to Sydney on 4 February 2027 with full Australian working rights (no sponsorship required).',
        body: [
          'I’m actively seeking Junior Frontend / React Developer roles in Sydney (hybrid or remote) where I can contribute immediately to modern React interfaces while continuing to grow across full-stack engineering.',
          "Outside of coding I do self-led study and I'm looking to begin a Computer Science bachelor's degree next year. Otherwise I like to read and I enjoy the gym.",
        ],
        highlights: [
          'Arriving in Sydney, NSW on 4 February 2027 — Australian Citizen with full working rights',
          'Currently working at Funding Circle in London while shipping WiseTickets and Portfolio OS',
          'Happy to jump on a call for technical chats, code walkthroughs, or portfolio reviews',
        ],
        links: [{ label: 'Send an Email', url: 'mailto:klquinn12@gmail.com' }],
      },
      {
        id: 'about-resume-pdf',
        kind: 'preview',
        title: 'Kiel_Quinn_Resume.pdf',
        date: 'PDF · Printable',
        role: 'Curriculum Vitae · Opens in PDF Viewer',
        tags: ['Resume', 'PDF', 'Printable'],
        summary:
          'Full engineering resume rendered from /src/data/resumeData.js. Click to open directly in the Windows 11 PDF Viewer.',
        body: [],
        highlights: [],
        links: [],
      },
    ],
  },
  {
    id: 'career',
    name: 'Career',
    icon: 'Briefcase',
    description: 'Fintech operations, internal tooling, commercial experience, and certifications.',
    files: [
      {
        id: 'career-fundingcircle',
        title: 'Funding Circle UK',
        date: 'Mar 2025 — Present',
        role: 'Customer Operations Executive (Internal Tooling & Automation) · London, UK',
        tags: ['JavaScript (ES6+)', 'Python & OCR', 'Zendesk API', 'Jira'],
        summary:
          'Leveraged engineering skills during the peer-to-peer lending wind-down to build production internal browser tooling and Python data-extraction pipelines.',
        body: [
          "I joined Funding Circle to assist with the wind-down of the retail peer-to-peer investment platform and servicing of client accounts.",
          'Spotting repetitive manual bottlenecks across Investor Relations and estate administration, I built and deployed an in-browser Bad Debt Report tool and a Python + OCR + Zendesk API extraction pipeline while consistently resolving ~65 Zendesk tickets per week.',
        ],
        highlights: [
          'Built BadDebtReportTool (JS/HTML/CSS), cutting report generation from 30+ minutes manually to seconds across 10+ daily Investor Relations responses (5+ hours/day saved)',
          'Automated data extraction across ~1,200 deceased estate accounts via Python, OCR scanning, and the Zendesk API (100+ hours of manual research eliminated)',
          'Resolved ~65 Zendesk tickets/week, created macros/views, logged payment discrepancies in Jira for Payments Operations, authored 5 process guides, and trained 2 team members',
        ],
        links: [
          { label: 'Funding Circle UK', url: 'https://www.fundingcircle.com/uk/' },
          {
            label: 'BadDebtReportTool Repo',
            url: 'https://github.com/KielQ1001/BadDebtReportTool',
          },
        ],
      },
      {
        id: 'career-commercial',
        title: 'Prior Commercial Experience',
        date: 'Aug 2022 — Mar 2025',
        role: 'Regulated Financial Services Sales · UK & Australia',
        tags: ['Stakeholder Comms', 'Requirements Discovery', 'UK & Australia'],
        summary:
          'Two and a half years in regulated insurance sales across Brisbane, Windsor, and London before transitioning into fintech operations and software engineering.',
        body: [
          'Before moving into fintech operations and building software, I worked across regulated life and health insurance teams in both Australia and the UK.',
          'Explaining complex financial products clearly over phone and face-to-face channels built durable habits around active listening, uncovering real user requirements, and communicating trade-offs cleanly to non-technical stakeholders.',
        ],
        highlights: [
          'Life Insurance Sales Executive — Protect Line, London, UK (Aug 2024 – Mar 2025)',
          'Life Insurance Sales Agent — Neilson Financial Services, Windsor, UK (Mar 2024 – Aug 2024)',
          'Health Insurance Sales Agent — Compare the Market, Brisbane, Australia (Aug 2022 – Feb 2024)',
        ],
        links: [
          {
            label: 'LinkedIn Profile',
            url: 'https://www.linkedin.com/in/kiel-quinn-16a813310',
          },
        ],
      },
      {
        id: 'career-certifications',
        title: 'Certifications & Technical Training',
        date: '2025 — 2026',
        role: 'IBM & Google Professional Certificates',
        tags: ['React', 'Node.js', 'Docker', 'IT Support'],
        summary:
          'Structured full-stack JavaScript and systems fundamentals training alongside two years of project-driven self-study.',
        body: [
          'Paired self-led project builds with structured industry certifications covering modern React frontends, Node.js/Express APIs, containerisation, networking, and operating system fundamentals.',
        ],
        highlights: [
          'IBM Full-Stack JavaScript Developer Professional Certificate (Coursera · 2026): React frontend engineering, Node.js & Express APIs, Docker containerisation, and cloud-native architecture',
          'Google IT Support Professional Certificate (Google · 2025): structured technical troubleshooting, networking fundamentals, operating systems, and core system administration',
        ],
        links: [],
      },
    ],
  },
  {
    id: 'work-projects',
    name: 'Work projects',
    icon: 'FolderKanban',
    description: 'Internal fintech tools, automations, and operational systems shipped at Funding Circle.',
    files: [
      {
        id: 'work-bad-debt-tool',
        title: 'Bad Debt Report Web Application',
        date: '2025',
        role: 'Developer · Funding Circle UK',
        tags: ['JavaScript (ES6+)', 'HTML5', 'CSS3', 'CSV Processing'],
        summary:
          'Browser-native financial reporting tool that ingests, maps, filters, and calculates accurate bad debt figures across three CSV exports in seconds.',
        body: [
          'Previously, producing accurate bad debt breakdowns for investor account closure requests required 30+ minutes of manual cross-referencing across three separate CSV exports—leading teams to quote misleading total unrecovered balances instead.',
          'I built and deployed a zero-backend browser tool in vanilla JavaScript (ES6+), HTML5, and CSS3 so the 3-person Investor Relations team could drag in exports and generate accurate breakdowns instantaneously with all data staying local in the browser.',
        ],
        highlights: [
          'Cut report generation time from 30+ minutes manually down to seconds',
          'Enabled the 3-person Investor Relations team to include accurate breakdowns in 10+ daily account closure responses (5+ hours/day of manual work saved)',
          'Runs 100% client-side with zero server dependencies or data leaving the browser',
        ],
        links: [
          {
            label: 'View on GitHub',
            url: 'https://github.com/KielQ1001/BadDebtReportTool',
          },
        ],
      },
      {
        id: 'work-estate-automation',
        title: 'Deceased Estate Data Extraction Pipeline',
        date: '2025',
        role: 'Automation Developer · Funding Circle UK',
        tags: ['Python', 'OCR', 'Zendesk API', 'Excel'],
        summary:
          'Automated Python + OCR + Zendesk API pipeline extracting solicitor and executor banking and contact details across ~1,200 deceased estate accounts.',
        body: [
          'Preparing structured outreach data across roughly 1,200 deceased estate accounts would have taken 5–20 minutes of manual document review per record.',
          'I wrote a Python automation script combining OCR document scanning with the Zendesk API to pull, parse, and compile solicitor and executor contact and banking details into a single structured Excel workbook ready for outreach campaigns.',
        ],
        highlights: [
          'Processed ~1,200 deceased estate accounts automatically into one clean Excel workbook',
          'Replaced 5–20 minutes of manual research per record—saving 100+ hours of operational effort',
          'Combined Python scripting, OCR document parsing, and authenticated Zendesk API queries',
        ],
        links: [],
      },
      {
        id: 'work-zendesk-ops',
        title: 'P2P Wind-Down Ops & Documentation',
        date: '2025 — Present',
        role: 'Customer Operations Executive · Funding Circle UK',
        tags: ['Zendesk', 'Jira', 'Documentation', 'Training'],
        summary:
          'High-volume ticket resolution, Zendesk workflow automation, Jira escalation triage, and internal process documentation.',
        body: [
          'Supported the operational wind-down of Funding Circle’s peer-to-peer lending platform by pairing high-throughput case handling with reusable Zendesk tooling and clear written documentation.',
        ],
        highlights: [
          'Resolved ~65 Zendesk tickets per week using custom Zendesk macros and filtered views',
          'Logged technical and payment discrepancies cleanly via Jira for Payments Operations',
          'Authored and updated 5 internal process guides and assisted with training 2 team members',
        ],
        links: [],
      },
    ],
  },
  {
    id: 'side-projects',
    name: 'Side projects',
    icon: 'Sparkles',
    description: 'Live full-stack SaaS products and interactive frontend builds.',
    files: [
      {
        id: 'side-wisetickets',
        title: 'WiseTickets — Multi-Tenant SaaS',
        date: '2025 — 2026',
        role: 'Creator & Full-Stack Developer',
        tags: ['React', 'Tailwind CSS', 'TanStack Query', 'Node.js', 'MongoDB', 'AWS', 'Docker'],
        summary:
          'Live multi-tenant departmental issue & ticketing SaaS featuring customisable ticket schemas, 3-tier RBAC, direct AWS S3 uploads, and automated Docker/EC2 CI/CD.',
        body: [
          'WiseTickets is a production multi-tenant issue tracking platform similar to Jira and Zendesk, designed so each tenant organisation can define its own departmental ticket schemas, cross-team routing rules, and collaborative rich-text comment threads.',
          'Built end-to-end with React, Tailwind CSS, and TanStack Query on the frontend, backed by a Node.js, Express, and MongoDB/Mongoose API enforcing strict companyId tenant isolation via pre-query middleware and scoped indexes.',
        ],
        highlights: [
          'Adopted TanStack Query for API data fetching, caching, mutations, and UI synchronisation without brittle custom state boilerplate',
          'Implemented 3-tier Role-Based Access Control (User, Manager, Admin) across dynamic React UI controls and Express API authorisation checks',
          'Engineered direct browser-to-cloud file attachments via AWS S3 presigned URLs to keep uploads fast on minimal cloud infrastructure',
          'Enforced strict multi-tenant data isolation in MongoDB/Mongoose with companyId pre-query middleware and scoped indexes',
          'Automated production deployments via Docker, GitHub Container Registry, and GitHub Actions CI/CD to AWS EC2 with NodeMailer SMTP & Resend email alerts',
        ],
        links: [
          { label: 'Live App', url: 'https://wisetickets.co.uk' },
          { label: 'Recruiter Demo', url: 'https://wisetickets.co.uk/demo-login' },
          { label: 'GitHub Profile', url: 'https://github.com/KielQ1001' },
        ],
      },
      {
        id: 'side-portfolio-os',
        title: 'Portfolio OS',
        date: '2026',
        role: 'Creator · Independent Build',
        tags: ['React', 'React Three Fiber', 'Framer Motion', 'Tailwind CSS', 'Vite'],
        summary:
          'An interactive 3D studio desk that zooms seamlessly into a browser-native Windows 11 portfolio shell — 100% static with localStorage persistence.',
        body: [
          'Built as an alternative to standard scrolling portfolio templates. Visitors start at a sunlit 3D studio desk with interactive props (a hinged 3D laptop with an MSI Windows 11 boot sequence, pick-up cotton resume paper, framed Coursera certificates, an executive pen contact card, a live Sydney time-of-day wall clock, and a panoramic window view) and dolly straight into a working desktop environment.',
          'All portfolio data lives cleanly in /src/data/, while Notepad scratchpads and stock Windows 11 wallpapers persist locally in the browser with zero backend infrastructure.',
        ],
        highlights: [
          'React Three Fiber studio scene with GLTF/PBR materials, live Sydney day/night lighting, and damped camera transitions',
          'Browser-native Windows 11 shell with Mica Taskbar, Start Menu, File Explorer, Chrome, Notepad, PowerShell, Media Player, Settings, and Recycle Bin',
          'Single-source-of-truth resume rendered simultaneously onto the 3D cotton sheet, Windows 11 PDF Viewer, and @media print layout',
        ],
        links: [
          {
            label: 'View Repository',
            url: 'https://github.com/KielQ1001/portfolio',
          },
        ],
      },
    ],
  },
]

export function getFolderById(folderId) {
  return (
    filesystemFolders.find((folder) => folder.id === folderId) ||
    filesystemFolders[0]
  )
}
