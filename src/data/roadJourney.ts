export type RoadStage = 'village' | 'street' | 'highway';

export interface RoadMilestone {
  id: string;
  stage: RoadStage;
  progressAt: number; // 0 to 1 position along the road
  side: 'left' | 'right';
  period: string;
  title: string;
  institution: string;
  badge: string;
  description: string;
  highlights: string[];
}

export const ROAD_MILESTONES: RoadMilestone[] = [
  {
    id: 'roots',
    stage: 'village',
    progressAt: 0.08,
    side: 'left',
    period: 'Foundations',
    title: 'Early Schooling & Curiosity',
    institution: 'Odisha • Science & Mathematics',
    badge: 'Village Path',
    description:
      'Where the curiosity for how machines, logic, and the web work first took root—building discipline and problem-solving fundamentals.',
    highlights: ['Logic & Math', 'First Code', 'Self-Driven Learning'],
  },
  {
    id: 'giet',
    stage: 'village',
    progressAt: 0.28,
    side: 'right',
    period: '2023 — 2027',
    title: 'B.Tech in Computer Science & Engineering',
    institution: 'GIET, Bhubaneswar',
    badge: '8.4 CGPA',
    description:
      'Stepping onto the engineering track—diving deep into Data Structures & Algorithms, DBMS, Operating Systems, Microservices, and Docker.',
    highlights: ['8.4 CGPA', 'DSA', 'Containers & Docker', 'System Design'],
  },
  {
    id: 'cttc-mainflow',
    stage: 'street',
    progressAt: 0.48,
    side: 'left',
    period: '2025',
    title: 'Data Analytics & MERN Stack Internship',
    institution: 'CTTC Bhubaneswar • Main Flow Services',
    badge: 'City Street',
    description:
      'Completed hands-on Data Analytics training at CTTC and shipped full-stack MERN dashboards and REST APIs during an 8-week remote internship.',
    highlights: ['Data Analytics', 'MongoDB', 'Express', 'React', 'Node.js'],
  },
  {
    id: 'qlith',
    stage: 'street',
    progressAt: 0.68,
    side: 'right',
    period: 'Jun 2026 — Aug 2026',
    title: 'Python Full-Stack Developer Intern',
    institution: 'Qlith Innovation Pvt Ltd • Bhubaneswar',
    badge: 'On-Ramp',
    description:
      'Built production Python full-stack modules, integrated relational databases, and sharpened API engineering alongside hackathon finals.',
    highlights: ['Python', 'Full-Stack', 'REST APIs', 'CHAKRAVYUH Finalist'],
  },
  {
    id: 'highway-prod',
    stage: 'highway',
    progressAt: 0.88,
    side: 'left',
    period: 'Aug 2026 — Present',
    title: 'Full-Stack & Backend Systems Developer',
    institution: 'Industry Role • Production Infrastructure',
    badge: 'Expressway',
    description:
      'Full-time systems engineering—architecting backend workflows, managing Hetzner Linux servers, Redis/BullMQ queues, and shipping Upper Store & Autoflow.',
    highlights: ['TypeScript', 'Node.js', 'Redis + BullMQ', 'MySQL', 'Hetzner'],
  },
];