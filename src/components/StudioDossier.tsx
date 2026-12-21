import React, { useEffect, useState } from 'react';
import { BookMarked, Clock, Compass, Layers } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

const PRINCIPLES = [
  {
    title: 'Modular Monoliths First',
    desc: 'Split code by domain boundaries before taking on distributed deployment overhead.',
  },
  {
    title: 'Durable Async Flows',
    desc: 'Persist webhooks and multi-step jobs inside retryable queues with dead-letter visibility.',
  },
  {
    title: 'Deterministic Safety',
    desc: 'Wrap AI tools and device automations in explicit allow-lists and human approval gates.',
  },
  {
    title: 'Tactile Minimalism',
    desc: 'Prefer crisp typography, hairline hierarchy, and zero-lag CSS over heavy decorative blur.',
  },
];

const READING_SHELF = [
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    tag: 'Distributed',
  },
  {
    title: 'BullMQ Retry & Backoff Patterns',
    author: 'Task Queues Guide',
    tag: 'Messaging',
  },
  {
    title: 'Relational Indexing & ACID Deep-Dive',
    author: 'Database Internals',
    tag: 'Storage',
  },
  {
    title: 'OpenAPI 3.1 Contract-First APIs',
    author: 'Swagger Specification',
    tag: 'API Craft',
  },
];

export const StudioDossier: React.FC = () => {
  const [istTime, setIstTime] = useState('');

  useEffect(() => {
    const tick = () => {
      setIstTime(
        new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }).format(new Date())
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="studio-section" id="studio">
      <div className="section-heading">
        <span className="category-chip">Colophon &amp; Notes</span>
        <h2>Studio Dossier</h2>
      </div>

      <div className="studio-top-grid">
        <article className="liquid-card studio-card">
          <div className="card-top">
            <span className="gh-chart-eyebrow">
              <Compass size={13} /> Engineering Principles
            </span>
            <span className="metric-tag">4 Tenets</span>
          </div>
          <div className="studio-principles-grid">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="principle-item">
                <h4>{p.title}</h4>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="liquid-card studio-card">
          <div className="card-top">
            <span className="gh-chart-eyebrow">
              <Clock size={13} /> Local Time (IST)
            </span>
            <span className="metric-tag">{PROFILE.location}</span>
          </div>
          <div className="studio-clock-value">{istTime || '—'}</div>
          <p className="card-desc">
            Open to ambitious backend systems, workflow automation, and full-stack product builds.
          </p>
          <div className="tech-row">
            <span className="tech-pill">
              <Layers size={11} /> React 19
            </span>
            <span className="tech-pill">TypeScript 6</span>
            <span className="tech-pill">Vite 8</span>
            <span className="tech-pill">Paper Flow CSS</span>
          </div>
        </article>
      </div>

      <article className="liquid-card studio-card">
        <div className="card-top">
          <span className="gh-chart-eyebrow">
            <BookMarked size={13} /> Reference &amp; Reading Shelf
          </span>
          <span className="metric-tag">Currently Revisiting</span>
        </div>
        <div className="reading-list">
          {READING_SHELF.map((item) => (
            <div key={item.title} className="reading-item">
              <div className="reading-item-top">
                <strong>{item.title}</strong>
                <span className="category-chip">{item.tag}</span>
              </div>
              <span>{item.author}</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};
