import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';

interface SkillTier {
  id: string;
  domain: string;
  level: number;
  tier: string;
  summary: string;
  proof: string[];
}

const SKILL_TIERS: SkillTier[] = [
  {
    id: 'backend',
    domain: 'Backend & Queues',
    level: 92,
    tier: 'Tier IV • Core',
    summary: 'Async workers, REST APIs, auth flows, and rate-limited gateways.',
    proof: ['Node.js', 'TypeScript', 'Express', 'BullMQ', 'Redis / ioredis'],
  },
  {
    id: 'data',
    domain: 'Data & Schemas',
    level: 88,
    tier: 'Tier IV • Core',
    summary: 'Normalized relational modeling, migrations, and atomic ledgers.',
    proof: ['MySQL', 'Sequelize', 'MongoDB Atlas', 'Indexing', 'ACID'],
  },
  {
    id: 'frontend',
    domain: 'Frontend & 3D UI',
    level: 86,
    tier: 'Tier III • Craft',
    summary: 'Spatial interfaces, custom design systems, and GPU animations.',
    proof: ['React', 'Vite', 'TypeScript', 'CSS 3D', 'Canvas'],
  },
  {
    id: 'infra',
    domain: 'Containers & Edge',
    level: 82,
    tier: 'Tier III • Ops',
    summary: 'Dockerized stacks, Linux VPS ops, DNS routing, and OpenAPI docs.',
    proof: ['Docker', 'Hetzner Linux', 'Cloudflare', 'Swagger', 'Git'],
  },
];

interface SkillLevelsProps {
  onInspectSkill?: (id: string) => void;
}

export const SkillLevels: React.FC<SkillLevelsProps> = ({ onInspectSkill }) => {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const toggleFlip = (id: string) => {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
    onInspectSkill?.(id);
  };

  return (
    <section className="skills-3d-section">
      <div className="section-heading">
        <span className="category-chip">Mastery Levels</span>
        <h2>Engineering Depth — Click to Flip 3D</h2>
      </div>

      <div className="skills-3d-grid">
        {SKILL_TIERS.map((skill) => {
          const isFlipped = Boolean(flipped[skill.id]);
          return (
            <div
              key={skill.id}
              className={`flip-scene ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => toggleFlip(skill.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleFlip(skill.id);
                }
              }}
            >
              <div className="flip-card">
                {/* Front Face */}
                <div className="flip-face flip-front liquid-card depth-3d">
                  <div className="card-top layer-mid">
                    <span className="category-chip">{skill.tier}</span>
                    <span className="level-num">LV.{skill.level}</span>
                  </div>

                  <div className="layer-high">
                    <h3>{skill.domain}</h3>
                    <p className="card-desc">{skill.summary}</p>
                  </div>

                  <div className="layer-mid">
                    <div className="skill-meter-track">
                      <div
                        className="skill-meter-fill"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                    <span className="flip-hint">
                      <RotateCw size={12} /> Flip for stack
                    </span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="flip-face flip-back liquid-card">
                  <div className="card-top">
                    <span className="category-chip">{skill.domain}</span>
                    <span className="metric-tag">Verified Stack</span>
                  </div>
                  <div className="tech-row">
                    {skill.proof.map((item) => (
                      <span key={item} className="tech-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                  <span className="flip-hint">
                    <RotateCw size={12} /> Flip back
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};