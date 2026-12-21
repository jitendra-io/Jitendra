import React from 'react';
import { Award, Sparkles } from 'lucide-react';
import { type ExplorerState } from '../hooks/useExplorerLevel';

interface LevelHudProps {
  explorer: ExplorerState;
}

export const LevelHud: React.FC<LevelHudProps> = ({ explorer }) => {
  return (
    <>
      {explorer.toast && (
        <div className="xp-toast" role="status" aria-live="polite">
          <Sparkles size={15} className="brand-drop" />
          <span>{explorer.toast}</span>
        </div>
      )}

      <aside className="level-hud" aria-label="Explorer level progress">
        <div className="level-hud-top">
          <span className="level-badge">
            <Award size={13} /> LV.{explorer.level}
          </span>
          <span className="level-rank">{explorer.rank}</span>
          <span className="level-xp">{explorer.xp} XP</span>
        </div>

        <div className="level-bar-track">
          <div
            className="level-bar-fill"
            style={{ width: `${explorer.progressPct}%` }}
          />
        </div>
      </aside>
    </>
  );
};