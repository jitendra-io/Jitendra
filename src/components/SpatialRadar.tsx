import React from 'react';
import { Compass } from 'lucide-react';
import { CHAMBERS, type ChamberMeta } from '../data/chambers';

interface SpatialRadarProps {
  activeChamber: ChamberMeta;
  visitedIds?: string[];
  onSelect: (chamber: ChamberMeta) => void;
}

export const SpatialRadar: React.FC<SpatialRadarProps> = ({
  activeChamber,
  visitedIds = [],
  onSelect,
}) => {
  const [expanded,setExpanded] = React.useState(false);
  const visitedCount = new Set([...visitedIds, activeChamber.id]).size;

  return (
    <aside className="spatial-radar" aria-label="Spatial navigation mini-map">
      <button className="radar-header" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        <Compass size={13} className="brand-drop" />
        <span>Map · {activeChamber.depthTag} {expanded ? "−" : "+"}</span>
      </button><div hidden={!expanded}><div className="radar-grid">
        {CHAMBERS.map((chamber) => {
          const isActive = chamber.id === activeChamber.id;
          const isVisited = visitedIds.includes(chamber.id);
          return (
            <button
              key={chamber.id}
              type="button"
              onClick={() => {onSelect(chamber);setExpanded(false)}}
              className={`radar-cell ${isActive ? 'active' : ''} ${
                isVisited && !isActive ? 'visited' : ''
              }`}
              title={`${chamber.title} [${chamber.col},${chamber.row}]`}
            >
              <span className="radar-dot" />
              <span className="radar-label">{chamber.title}</span>
            </button>
          );
        })}
      </div>

      <div className="radar-footer">
        <span className="radar-coords">
          [{activeChamber.col},{activeChamber.row}]
        </span>
        <span className="radar-hint">
          {visitedCount}/{CHAMBERS.length} mapped • Swipe / Shift+Arrows
        </span>
      </div>
    </div></aside>
  );
};

