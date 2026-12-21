import React, { useEffect, useRef, useState } from 'react';
import { Compass, GraduationCap, MapPin } from 'lucide-react';

interface JourneyScene {
  id: string;
  chapter: string;
  stageLabel: string;
  period: string;
  title: string;
  institution: string;
  badge: string;
  description: string;
  highlights: string[];
  range: [number, number];
}

const SCENES: JourneyScene[] = [
  {
    id: 'class-10',
    chapter: '01',
    stageLabel: 'Village Path',
    period: '2021',
    title: 'Secondary School (Class X)',
    institution: 'Odisha • Board Foundation',
    badge: 'Schooling',
    description:
      'Where curiosity for logic, mathematics, and how systems work first took root—building discipline on quiet mornings.',
    highlights: ['Mathematics & Science', 'Problem Solving', 'Class X Foundation'],
    range: [0, 0.22],
  },
  {
    id: 'class-12',
    chapter: '02',
    stageLabel: 'Countryside Road',
    period: '2021 — 2023',
    title: 'Higher Secondary (Class XII • PCM)',
    institution: 'Higher Secondary • Science Stream',
    badge: 'Transition',
    description:
      'Stepping onto the open road—strengthening Physics, Mathematics, and computer fundamentals on the way to engineering.',
    highlights: ['PCM Stream', 'Computer Fundamentals', 'Analytical Reasoning'],
    range: [0.22, 0.44],
  },
  {
    id: 'btech',
    chapter: '03',
    stageLabel: 'Campus Avenue',
    period: '2023 — 2027',
    title: 'B.Tech in Computer Science & Engineering',
    institution: 'GIET, Bhubaneswar • 8.4 CGPA',
    badge: 'College',
    description:
      'Deepening core systems knowledge in DSA, DBMS, Microservices, Docker, and leading hackathon teams at national finals.',
    highlights: ['8.4 CGPA', 'DSA & DBMS', 'Docker', 'SIH & CHAKRAVYUH'],
    range: [0.44, 0.68],
  },
  {
    id: 'internships',
    chapter: '04',
    stageLabel: 'Tech Boulevard',
    period: '2025 — Aug 2026',
    title: 'MERN & Python Full-Stack Internships',
    institution: 'Main Flow Services • Qlith Innovation Pvt Ltd',
    badge: 'Internships',
    description:
      'Two intensive engineering internships—shipping full-stack dashboards, Python REST APIs, and relational database integrations.',
    highlights: ['MERN Stack', 'Python Full-Stack', 'REST APIs', 'SQL'],
    range: [0.68, 0.85],
  },
  {
    id: 'graduation-job',
    chapter: '05',
    stageLabel: 'Production City',
    period: 'Aug 2026 — Present',
    title: 'Full-Stack & Backend Systems Developer',
    institution: 'First Role • Production Engineering',
    badge: 'First Job',
    description:
      'Architecting resilient backend services, Redis/BullMQ workflow engines, and Linux/Hetzner deployments alongside Upper Store & Autoflow.',
    highlights: ['Node.js & TS', 'Redis + BullMQ', 'MySQL', 'Hetzner & Docker'],
    range: [0.85, 1.01],
  },
];

const SCENE_IMAGES = [
  { src: '/journey/01-village.jpg', center: 0.1 },
  { src: '/journey/02-hills-road.jpg', center: 0.34 },
  { src: '/journey/03-campus-street.jpg', center: 0.58 },
  { src: '/journey/04-city-avenue.jpg', center: 0.86 },
];

export const JourneyRoad: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const scrollHost =
      (section.closest('.chamber-scroll-inner') as HTMLElement | null) ?? window;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const viewH =
        scrollHost === window
          ? window.innerHeight
          : (scrollHost as HTMLElement).clientHeight;
      const hostTop =
        scrollHost === window
          ? 0
          : (scrollHost as HTMLElement).getBoundingClientRect().top;

      const relativeTop = rect.top - hostTop;
      const travel = Math.max(1, rect.height - viewH);
      const raw = -relativeTop / travel;
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    scrollHost.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scrollHost.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeIdx = Math.max(
    0,
    SCENES.findIndex((s) => progress >= s.range[0] && progress < s.range[1])
  );
  const active = SCENES[activeIdx] ?? SCENES[SCENES.length - 1];

  const jumpToScene = (idx: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const scrollHost =
      (section.closest('.chamber-scroll-inner') as HTMLElement | null) ?? window;
    const targetProgress = SCENES[idx].range[0] + 0.04;
    const viewH =
      scrollHost === window
        ? window.innerHeight
        : (scrollHost as HTMLElement).clientHeight;
    const travel = Math.max(1, section.offsetHeight - viewH);
    const targetTop = section.offsetTop + targetProgress * travel;

    if (scrollHost === window) {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    } else {
      (scrollHost as HTMLElement).scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  };

  const getPlateStyle = (center: number, idx: number): React.CSSProperties => {
    const dist = Math.abs(progress - center);
    const opacity =
      idx === 0 && progress < center
        ? 1
        : idx === SCENE_IMAGES.length - 1 && progress > center
          ? 1
          : Math.max(0, 1 - dist / 0.24);
    const scale = 1.0 + Math.min(0.1, dist * 0.22);
    return {
      opacity,
      transform: `scale(${scale.toFixed(3)}) translateZ(0)`,
    };
  };

  return (
    <section
      ref={sectionRef}
      className="scenic-road-fullscreen"
      aria-label="Full-screen scrollable illustrated journey road"
    >
      <div className="scenic-fs-sticky">
        {/* Full-Screen Scenic Cross-Fade Plates */}
        {SCENE_IMAGES.map((img, idx) => (
          <img
            key={img.src}
            src={img.src}
            alt=""
            className="scenic-plate"
            style={getPlateStyle(img.center, idx)}
            aria-hidden="true"
          />
        ))}

        {/* Readability Vignette */}
        <div className="scenic-overlay" aria-hidden="true" />

        {/* Floating Top Stage HUD */}
        <div className="scenic-fs-hud">
          <div className="scenic-hud-left">
            <Compass size={15} className="brand-drop" />
            <span>
              {active.chapter} • {active.stageLabel}
            </span>
          </div>

          <div className="scenic-step-pills">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`scenic-pill ${idx === activeIdx ? 'active' : ''}`}
                onClick={() => jumpToScene(idx)}
              >
                {s.badge}
              </button>
            ))}
          </div>

          <span className="scenic-pct">{Math.round(progress * 100)}%</span>
        </div>

        {/* Floating Active Milestone Card */}
        <article key={active.id} className="scenic-fs-card">
          <div className="scenic-card-top">
            <span className="category-chip">
              <GraduationCap size={12} /> {active.badge}
            </span>
            <span className="scenic-period">{active.period}</span>
          </div>

          <h3>{active.title}</h3>
          <p className="scenic-inst">
            <MapPin size={13} /> {active.institution}
          </p>
          <p className="scenic-desc">{active.description}</p>

          <div className="tech-row">
            {active.highlights.map((h) => (
              <span key={h} className="tech-pill">
                {h}
              </span>
            ))}
          </div>
        </article>

        {/* Bottom Progress Track */}
        <div className="scenic-fs-track">
          <div className="scenic-track-line">
            <div
              className="scenic-track-fill"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
            <span
              className="scenic-marker"
              style={{ left: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="scenic-track-labels">
            <span>Village • 10th</span>
            <span>Hills • 12th</span>
            <span>Campus • B.Tech</span>
            <span>City • First Job</span>
          </div>
        </div>
      </div>
    </section>
  );
};
