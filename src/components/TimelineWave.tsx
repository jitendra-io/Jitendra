import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, FoldVertical, UnfoldVertical } from 'lucide-react';
import { TIMELINE } from '../data/portfolio';

interface TimelineWaveProps {
  onInspectChapter?: (id: string, stage: string) => void;
}

export const TimelineWave: React.FC<TimelineWaveProps> = ({ onInspectChapter }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [TIMELINE[0].id]: true,
  });
  const [allExpanded, setAllExpanded] = useState(false);

  const selectChapter = (idx: number) => {
    const wrapped = (idx + TIMELINE.length) % TIMELINE.length;
    const entry = TIMELINE[wrapped];
    setActiveIndex(wrapped);
    setAllExpanded(false);
    setOpenIds({ [entry.id]: true });
    onInspectChapter?.(entry.id, entry.stage);
  };

  const toggleLeaf = (idx: number) => {
    const entry = TIMELINE[idx];
    const isCurrentlyOpen = Boolean(openIds[entry.id]);
    setActiveIndex(idx);
    setOpenIds((prev) => ({ ...prev, [entry.id]: !isCurrentlyOpen }));
    if (!isCurrentlyOpen) {
      onInspectChapter?.(entry.id, entry.stage);
    }
  };

  const toggleAll = () => {
    if (allExpanded) {
      const current = TIMELINE[activeIndex];
      setOpenIds({ [current.id]: true });
      setAllExpanded(false);
    } else {
      const all: Record<string, boolean> = {};
      TIMELINE.forEach((e) => {
        all[e.id] = true;
      });
      setOpenIds(all);
      setAllExpanded(true);
    }
  };

  return (
    <section className="journey-section" id="journey">
      <div className="journey-header-row">
        <div className="section-heading">
          <span className="category-chip">Chronicle • 10th → First Job</span>
          <h2>Folded Journey Folio</h2>
        </div>

        <div className="journey-controls">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => selectChapter(activeIndex - 1)}
            aria-label="Previous chapter"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => selectChapter(activeIndex + 1)}
            aria-label="Next chapter"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="glass-pill"
            onClick={toggleAll}
          >
            {allExpanded ? <FoldVertical size={14} /> : <UnfoldVertical size={14} />}
            {allExpanded ? 'Fold All' : 'Unfold All'}
          </button>
        </div>
      </div>

      {/* Gliding Horizontal Stepper Rail */}
      <div className="journey-stepper" role="tablist" aria-label="Journey chapters">
        <div
          className="journey-stepper-glide"
          style={{ transform: `translate3d(${activeIndex * 100}%, 0, 0)` }}
          aria-hidden="true"
        />
        {TIMELINE.map((entry, idx) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            className={`journey-step-btn ${idx === activeIndex ? 'active' : ''}`}
            onClick={() => selectChapter(idx)}
          >
            <span className="journey-step-num">0{idx + 1}</span>
            <span className="journey-step-label">{entry.stage}</span>
          </button>
        ))}
      </div>

      {/* 3D Folded Paper Spine */}
      <div className="fold-spine">
        {TIMELINE.map((entry, idx) => {
          const isOpen = Boolean(openIds[entry.id]);
          return (
            <div key={entry.id} className={`fold-item ${isOpen ? 'is-open' : ''}`}>
              <span className="fold-node" aria-hidden="true" />

              <article className="fold-sheet">
                <button
                  type="button"
                  className="fold-header"
                  onClick={() => toggleLeaf(idx)}
                  aria-expanded={isOpen}
                >
                  <div className="fold-header-left">
                    <span className="fold-stage-tag">{entry.stage}</span>
                    <div className="fold-title-group">
                      <span className="fold-role">{entry.role}</span>
                      <span className="fold-org">{entry.org}</span>
                    </div>
                  </div>

                  <div className="fold-header-right">
                    <span className="fold-period">{entry.period}</span>
                    <ChevronDown size={16} className="fold-chevron" />
                  </div>
                </button>

                <div className="fold-body-wrap">
                  <div className="fold-body-clip">
                    <div className="fold-body-leaf">
                      <div className="slice-grid">
                        <div className="slice-left">
                          <p className="slice-summary">{entry.summary}</p>
                          <div className="tech-row">
                            {entry.tags.map((tag) => (
                              <span key={tag} className="tech-pill">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="slice-right">
                          <span className="slice-highlights-title">Key Milestones</span>
                          <ul className="slice-highlights">
                            {entry.highlights.map((h) => (
                              <li key={h}>{h}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
};
