import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, Printer } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface EngineeringSpecsProps {
  onPrint?: () => void;
}

const SPEC_SECTIONS = [
  {
    title: 'Core Languages',
    detail: 'TypeScript, JavaScript (ES2024), Python, SQL, HTML5, CSS3',
  },
  {
    title: 'Backend & Messaging',
    detail: 'Node.js, Express.js, FastAPI, BullMQ, Redis / ioredis, REST APIs, Webhooks, OAuth 2.0',
  },
  {
    title: 'Data & Persistence',
    detail: 'MySQL, Sequelize ORM, MongoDB Atlas, Indexing, ACID Double-Entry Ledgers',
  },
  {
    title: 'Infrastructure & Edge',
    detail: 'Docker, Linux VPS (Hetzner), Cloudflare DNS & TLS, Render, Swagger / OpenAPI, Git',
  },
  {
    title: 'Frontend Architecture',
    detail: 'React 19, Vite, Spatial CSS Grid & 3D Transforms, Accessible Keyboard Workflows',
  },
  {
    title: 'Education & Honors',
    detail: 'B.Tech CSE — GIET Bhubaneswar (2023–2027, 8.4 CGPA) • SIH 2025 Lead • CHAKRAVYUH 1.0 Finalist',
  },
];

const CHECKLIST = [
  'Atomic ACID ledger transaction flows',
  'Persistent retry queues & dead-letter inspection',
  'OpenAPI / Swagger documented contracts',
  'Containerized Docker + Linux VPS deployments',
  'Deterministic guardrails on AI tool bridges',
  'Zero-bloat, lag-free editorial UI engineering',
];

export const EngineeringSpecs: React.FC<EngineeringSpecsProps> = ({ onPrint }) => {
  const [copied, setCopied] = useState(false);

  const summaryText = [
    `${PROFILE.name} (@${PROFILE.handle})`,
    `${PROFILE.role} • ${PROFILE.location}`,
    `GitHub: ${PROFILE.github}`,
    `Portfolio: ${PROFILE.portfolio}`,
    '',
    ...SPEC_SECTIONS.map((s) => `${s.title}: ${s.detail}`),
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handlePrint = () => {
    onPrint?.();
    window.print();
  };

  return (
    <section className="specs-section" id="specs">
      <div className="specs-header-row">
        <div className="section-heading">
          <span className="category-chip">Printable Dossier</span>
          <h2>Engineering Spec Sheet</h2>
        </div>

        <div className="specs-actions">
          <button type="button" className="glass-pill" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Summary Copied' : 'Copy Plain-Text'}
          </button>
          <button type="button" className="liquid-cta" onClick={handlePrint}>
            <Printer size={14} /> Print / Save PDF
          </button>
        </div>
      </div>

      <article className="liquid-card specs-sheet">
        <div className="specs-grid">
          {SPEC_SECTIONS.map((sec) => (
            <div key={sec.title} className="spec-block">
              <span className="spec-block-title">{sec.title}</span>
              <p>{sec.detail}</p>
            </div>
          ))}
        </div>

        <div className="specs-checklist">
          {CHECKLIST.map((item) => (
            <div key={item} className="spec-check-item">
              <CheckCircle2 size={15} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};
