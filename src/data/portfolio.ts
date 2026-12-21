export type ThemeMode = 'abyss' | 'glacial';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Systems' | 'Platform' | 'Backend' | 'Hackathon' | 'AI / Tooling';
  description: string;
  metrics: string;
  tech: string[];
  span: 'wide' | 'tall' | 'standard';
  link?: string;
  icon?: string;
}

export interface GridSlide {
  id: string;
  label: string;
  tagline: string;
  projects: ProjectItem[];
}

export interface TimelineEntry {
  id: string;
  stage: string;
  period: string;
  role: string;
  org: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export const PROFILE = {
  name: 'Jitendra Kumar Mishra',
  handle: 'jitendra-io',
  role: 'Full-Stack & Backend Systems Developer',
  location: 'Bhubaneswar, India',
  bio: 'Building resilient backend engines, workflow automation systems, and fluid web platforms from scratch.',
  github: 'https://github.com/jitendra-io',
  portfolio: 'https://portfolio-jkm.onrender.com/',
  email: 'jitendra@example.com',
};

export const TIMELINE: TimelineEntry[] = [
  {
    id: 'tenth',
    stage: '10th',
    period: '2021',
    role: 'Secondary School (Class X)',
    org: 'Secondary School • Board Examination',
    summary:
      'Built strong analytical fundamentals in mathematics and science while discovering an early interest in logic and computers.',
    highlights: [
      'Completed Class X board foundation',
      'Core focus on mathematics & problem solving',
      'First spark for software and systems thinking',
    ],
    tags: ['Mathematics', 'Science', 'Logic', 'Class X'],
  },
  {
    id: 'twelfth',
    stage: '12th',
    period: '2021 — 2023',
    role: 'Higher Secondary (Class XII • Science)',
    org: 'Higher Secondary School • PCM Stream',
    summary:
      'Deepened quantitative foundations across Physics, Chemistry, and Mathematics alongside computer fundamentals before entering engineering.',
    highlights: [
      'Science stream (PCM) with computer fundamentals',
      'Strengthened structured analytical reasoning',
      'Prepared for undergraduate Computer Science & Engineering',
    ],
    tags: ['PCM', 'Physics', 'Math', 'Class XII'],
  },
  {
    id: 'giet',
    stage: 'B.Tech',
    period: '2023 — 2027',
    role: 'B.Tech in Computer Science & Engineering',
    org: 'GIET, Bhubaneswar • 8.4 CGPA',
    summary:
      'Focused on distributed systems, containers & Kubernetes, software project management, DBMS, and data structures & algorithms.',
    highlights: [
      'Maintaining 8.4 CGPA in Computer Science',
      'Led Team SIREX (CHAKRAVYUH 1.0 Finalist) & SIH 2025',
      'Core coursework in DSA, DBMS, OS & Microservices',
    ],
    tags: ['DSA', 'Docker', 'Microservices', 'DBMS'],
  },
  {
    id: 'mainflow',
    stage: 'Intern I',
    period: '2025',
    role: 'MERN Stack Developer Intern',
    org: 'Main Flow Services & Technologies',
    summary:
      'Delivered interactive dashboards and MongoDB/Express REST APIs across an 8-week remote engineering sprint.',
    highlights: [
      'Built full-stack CRUD modules with React & Express',
      'Integrated MongoDB schemas and responsive UI states',
      'Collaborated in fast weekly sprint reviews',
    ],
    tags: ['MongoDB', 'Express', 'React', 'Node.js'],
  },
  {
    id: 'qlith',
    stage: 'Intern II',
    period: 'Jun 2026 — Aug 2026',
    role: 'Python Full-Stack Developer Intern',
    org: 'Qlith Innovation Pvt Ltd • Bhubaneswar',
    summary:
      'Built end-to-end Python web modules, REST endpoints, and relational database integrations in a fast-paced product cycle.',
    highlights: [
      'Engineered Python backend endpoints & SQL queries',
      'Connected backend services cleanly to frontend workflows',
      'Shipped production-ready features on tight deadlines',
    ],
    tags: ['Python', 'REST APIs', 'SQL', 'Full-Stack'],
  },
  {
    id: 'fulltime',
    stage: 'First Job',
    period: 'Aug 2026 — Present',
    role: 'Full-Stack & Backend Systems Developer',
    org: 'Production Engineering • First Role',
    summary:
      'Architecting backend services, workflow queues, and Linux/Hetzner deployments while shipping reliable full-stack web applications.',
    highlights: [
      'Designing resilient Node.js, TypeScript & Redis services',
      'Managing containerized Docker & Linux/Hetzner infra',
      'Owning end-to-end API contracts and production stability',
    ],
    tags: ['Node.js', 'TypeScript', 'Redis', 'Docker'],
  },
];

export const SLIDING_GRID_DECK: GridSlide[] = [
  {
    id: 'featured',
    label: '01 / Core Systems',
    tagline: 'Distributed queues, workflow engines, and production web platforms',
    projects: [
      {
        id: 'autoflow',
        title: 'Autoflow Engine',
        subtitle: 'Scratch-Built Workflow Automation',
        category: 'Systems',
        description:
          'Modular monolith automation engine inspired by n8n and Zapier. Orchestrates multi-step DAG executions, retries, and webhook triggers using persistent queues.',
        metrics: 'Redis + BullMQ • MySQL',
        tech: ['Node.js', 'Express', 'Sequelize', 'MySQL', 'Redis', 'BullMQ'],
        span: 'wide',
        link: 'https://github.com/jitendra-io',
      },
      {
        id: 'upper-store',
        title: 'Upper Store',
        subtitle: 'Software & App Distribution Platform',
        category: 'Platform',
        description:
          'Custom app storefront with a Developer Studio, VIP Club, Google OAuth, Cloudflare DNS routing, and a 400px slide-over live detail drawer.',
        metrics: 'upperstore.pages.dev',
        tech: ['React', 'TypeScript', 'Node.js', 'Google OAuth', 'Cloudflare'],
        span: 'tall',
        link: 'https://upperstore.pages.dev',
        icon: 'https://upperstore.pages.dev/logo.jpg',
      },
      {
        id: 'ledger',
        title: 'Backend Ledger',
        subtitle: 'Double-Entry Transaction Core',
        category: 'Backend',
        description:
          'Transactional ledger and banking API architecture designed for atomic balance updates, audit trails, and high-integrity MongoDB Atlas clusters.',
        metrics: 'Atomic ACID Flows',
        tech: ['Node.js', 'MongoDB Atlas', 'Express', 'Swagger'],
        span: 'standard',
        link: 'https://github.com/jitendra-io',
      },
      {
        id: 'chakravyuh',
        title: 'OSINT Spatial Mapper',
        subtitle: 'CHAKRAVYUH 1.0 Grand Finalist',
        category: 'Hackathon',
        description:
          'Built in 36 hours leading Team SIREX—correlates open-source intelligence feeds onto an interactive geospatial dashboard.',
        metrics: 'National Hackathon Finalist',
        tech: ['Python', 'JavaScript', 'REST APIs', 'Mapping'],
        span: 'standard',
      },
    ],
  },
  {
    id: 'architecture',
    label: '02 / Engineering Stack',
    tagline: 'Tools and infrastructure powering every deployment',
    projects: [
      {
        id: 'backend-core',
        title: 'Backend & Queues',
        subtitle: 'High-Throughput APIs',
        category: 'Backend',
        description:
          'Designing schemas from scratch, rate-limited Express APIs, asynchronous BullMQ workers, and Upstash/ioredis caching layers.',
        metrics: 'Node.js • Python • Redis',
        tech: ['TypeScript', 'Node.js', 'Python', 'Express', 'BullMQ', 'ioredis'],
        span: 'wide',
      },
      {
        id: 'data-layer',
        title: 'Data Persistence',
        subtitle: 'Relational & Document Stores',
        category: 'Systems',
        description:
          'Normalized MySQL schemas with Sequelize migrations alongside flexible MongoDB Atlas aggregations and indexing.',
        metrics: 'MySQL • MongoDB',
        tech: ['MySQL', 'Sequelize', 'MongoDB', 'SQL'],
        span: 'standard',
      },
      {
        id: 'frontend-ui',
        title: 'Interface Craft',
        subtitle: 'Minimalist & Tactile Web UI',
        category: 'Platform',
        description:
          'Custom design systems with hardware-accelerated CSS animations, fluid layouts, and zero generic template bloat.',
        metrics: 'React • Vite • TS',
        tech: ['React', 'TypeScript', 'Vite', 'CSS3'],
        span: 'standard',
      },
      {
        id: 'devops',
        title: 'Containers & Edge',
        subtitle: 'Deployment & Observability',
        category: 'Systems',
        description:
          'Dockerized workloads, Linux server administration on Hetzner, Cloudflare DNS/tunnels, and OpenAPI/Swagger documentation.',
        metrics: 'Docker • Linux • Swagger',
        tech: ['Docker', 'Hetzner', 'Cloudflare', 'Postman', 'Git'],
        span: 'wide',
      },
    ],
  },
  {
    id: 'labs',
    label: '03 / Labs & Experiments',
    tagline: 'Side builds, AI automation bridges, and competitive milestones',
    projects: [
      {
        id: 'personal-os',
        title: 'PersonalOS Bridge',
        subtitle: 'Self-Hosted AI Task Orchestrator',
        category: 'AI / Tooling',
        description:
          'Local Dockerized agent stack combining Gemini API, WhatsApp approval bridges, and ADB device automation with strict code-enforced safety guards.',
        metrics: 'Docker • FastAPI • n8n',
        tech: ['Docker', 'FastAPI', 'Node.js', 'Gemini API', 'Tailscale'],
        span: 'wide',
      },
      {
        id: 'upper-player',
        title: 'Upper Player',
        subtitle: 'Lightweight Media Experience',
        category: 'Platform',
        description:
          'Companion media player designed under the Upper ecosystem with clean playback controls and minimal resource overhead.',
        metrics: 'Upper Ecosystem',
        tech: ['TypeScript', 'React', 'Media APIs'],
        span: 'standard',
      },
      {
        id: 'sih-2025',
        title: 'Team FIRMIFIERS',
        subtitle: 'Smart India Hackathon Lead',
        category: 'Hackathon',
        description:
          'Led architecture and problem-statement prototyping for SIH 2025 (PS SIH25075), coordinating backend and UI delivery.',
        metrics: 'Team Lead • SIH 2025',
        tech: ['System Design', 'Full-Stack', 'Prototyping'],
        span: 'standard',
      },
    ],
  },
];