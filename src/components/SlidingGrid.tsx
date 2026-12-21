import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Sparkles, X } from 'lucide-react';
import { type GridSlide, type ProjectItem } from '../data/portfolio';
import { GradeBadge, type GradeTier } from './GradeBadge';

const CATEGORIES = ['All', 'Systems', 'Platform', 'Backend', 'Hackathon', 'AI / Tooling'] as const;

const gradeForCategory = (cat: ProjectItem['category']): GradeTier => {
  if (cat === 'Systems') return 'S+';
  if (cat === 'Platform' || cat === 'Backend') return 'S';
  return 'A+';
};

interface SlidingGridProps {
  slides: GridSlide[];
}

export const SlidingGrid: React.FC<SlidingGridProps> = ({ slides }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const dragStartX = useRef<number | null>(null);

  const goTo = (index: number) => {
    const next = (index + slides.length) % slides.length;
    setActiveIndex(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goTo(activeIndex + 1);
      if (e.key === 'ArrowLeft') goTo(activeIndex - 1);
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, slides.length]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--mx', `${x}%`);
    e.currentTarget.style.setProperty('--my', `${y}%`);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    if (delta < -60) goTo(activeIndex + 1);
    if (delta > 60) goTo(activeIndex - 1);
    dragStartX.current = null;
  };

  return (
    <section className="sliding-section" id="work">
      <div className="sliding-header">
        <div>
          <div className="slide-tabs" role="tablist">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                role="tab"
                aria-selected={idx === activeIndex}
                className={`glass-pill ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => goTo(idx)}
              >
                {slide.label}
              </button>
            ))}
          </div>
          <p className="slide-tagline">{slides[activeIndex].tagline}</p>
          <div className="deck-filters" role="group" aria-label="Filter projects by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`glass-pill deck-filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="slide-controls">
          <button
            className="glass-icon-btn"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous grid"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            className="glass-icon-btn"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next grid"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Horizontal Sliding Viewport */}
      <div
        className="sliding-viewport"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          className="sliding-track"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {slides.map((slide, sIdx) => (
            <div
              key={slide.id}
              className={`bento-slide ${sIdx === activeIndex ? 'is-current' : 'is-away'}`}
            >
              {slide.projects
                .filter((item) => category === 'All' || item.category === category)
                .map((item, idx) => (
                <article
                  key={item.id}
                  className={`liquid-card span-${item.span}`}
                  style={{ animationDelay: `${idx * 75}ms` }}
                  onPointerMove={handleCardPointerMove}
                  onClick={() => setSelected(item)}
                >
                  <div className="card-sheen" aria-hidden="true" />
                  <div className="card-top">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="category-chip">{item.category}</span>
                      <GradeBadge grade={gradeForCategory(item.category)} />
                    </div>
                    <span className="metric-tag">{item.metrics}</span>
                  </div>

                  <div className="card-body">
                    <div className="card-title-row">
                      {item.icon && (
                        <img
                          src={item.icon}
                          alt={`${item.title} icon`}
                          className="project-icon"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                      <div>
                        <h3>{item.title}</h3>
                        <p className="card-subtitle">{item.subtitle}</p>
                      </div>
                    </div>
                    <p className="card-desc">{item.description}</p>
                  </div>

                  <div className="card-footer">
                    <div className="tech-row">
                      {item.tech.slice(0, 4).map((t) => (
                        <span key={t} className="tech-pill">
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="inspect-hint">
                      <Sparkles size={14} /> Inspect
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Pagination Dots & Slide Index */}
      <div className="sliding-dots" role="tablist" aria-label="Project deck slides">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            className={`sliding-dot ${idx === activeIndex ? 'active' : ''}`}
            onClick={() => goTo(idx)}
            title={slide.label}
          >
            <span className="sliding-dot-bar" />
            <span className="sliding-dot-text">0{idx + 1}</span>
          </button>
        ))}
      </div>

      {/* Slide-Over Detail Drawer */}
      <aside className={`glass-drawer ${selected ? 'open' : ''}`} aria-hidden={!selected}>
        {selected && (
          <div className="drawer-content">
            <div className="drawer-header">
              <span className="category-chip">{selected.category}</span>
              <button
                className="glass-icon-btn"
                onClick={() => setSelected(null)}
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="card-title-row">
              {selected.icon && (
                <img
                  src={selected.icon}
                  alt={`${selected.title} icon`}
                  className="project-icon lg"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <div>
                <h2>{selected.title}</h2>
                <p className="drawer-subtitle">{selected.subtitle}</p>
              </div>
            </div>
            <div className="drawer-metric">{selected.metrics}</div>
            <p className="drawer-desc">{selected.description}</p>

            <div className="drawer-stack">
              <h4>Architecture & Tools</h4>
              <div className="tech-row">
                {selected.tech.map((t) => (
                  <span key={t} className="tech-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {selected.link && (
              <a
                href={selected.link}
                target="_blank"
                rel="noreferrer"
                className="liquid-cta drawer-link"
              >
                Explore Project <ExternalLink size={16} />
              </a>
            )}
          </div>
        )}
      </aside>
    </section>
  );
};