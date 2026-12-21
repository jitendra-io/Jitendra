import React from 'react';

const ROW_ONE = [
  'TypeScript',
  'Node.js',
  'Express.js',
  'Python',
  'FastAPI',
  'React',
  'Vite',
  'Sequelize',
];

const ROW_TWO = [
  'MySQL',
  'MongoDB Atlas',
  'Redis',
  'BullMQ',
  'Docker',
  'Cloudflare',
  'Swagger / OpenAPI',
  'Linux (Hetzner)',
];

export const TechCurrent: React.FC = () => {
  return (
    <section className="current-section" aria-label="Technology stack marquee">
      <div className="marquee-mask">
        <div className="marquee-track">
          {[...ROW_ONE, ...ROW_ONE].map((item, idx) => (
            <span key={`r1-${idx}`} className="glass-pill marquee-pill">
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="marquee-mask">
        <div className="marquee-track reverse">
          {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
            <span key={`r2-${idx}`} className="glass-pill marquee-pill">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};