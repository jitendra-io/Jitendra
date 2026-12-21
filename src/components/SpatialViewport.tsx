import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { CHAMBERS, type ChamberMeta, GRID_COLS, GRID_ROWS } from '../data/chambers';

interface SpatialViewportProps {
  activeChamber: ChamberMeta;
  onNavigate: (chamber: ChamberMeta) => void;
  renderChamber: (id: string) => React.ReactNode;
}

type PanDir = 'left' | 'right' | 'up' | 'down' | 'jump';

export const SpatialViewport: React.FC<SpatialViewportProps> = ({
  activeChamber,
  onNavigate,
  renderChamber,
}) => {
  const prevRef = useRef<ChamberMeta>(activeChamber);
  const [panDir, setPanDir] = useState<PanDir>('jump');
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const findAt = (col: number, row: number) =>
    CHAMBERS.find((c) => c.col === col && c.row === row);

  const moveBy = (dc: number, dr: number) => {
    const target = findAt(activeChamber.col + dc, activeChamber.row + dr);
    if (target) onNavigate(target);
  };

  useEffect(() => {
    const prev = prevRef.current;
    if (prev.id !== activeChamber.id) {
      const dc = activeChamber.col - prev.col;
      const dr = activeChamber.row - prev.row;
      if (Math.abs(dc) >= Math.abs(dr) && dc !== 0) {
        setPanDir(dc > 0 ? 'right' : 'left');
      } else if (dr !== 0) {
        setPanDir(dr > 0 ? 'down' : 'up');
      } else {
        setPanDir('jump');
      }
      prevRef.current = activeChamber;
    }
  }, [activeChamber]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.altKey || e.shiftKey) {
        if (e.key === 'ArrowRight') { e.preventDefault(); moveBy(1, 0); }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); moveBy(-1, 0); }
        if (e.key === 'ArrowDown')  { e.preventDefault(); moveBy(0, 1); }
        if (e.key === 'ArrowUp')    { e.preventDefault(); moveBy(0, -1); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeChamber]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    // Ignore drags started on interactive controls or inside the horizontal sliding deck
    if (
      target?.closest(
        'button, a, input, textarea, select, .sliding-viewport, .flip-scene'
      )
    ) {
      return;
    }
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const threshold = 76;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      moveBy(dx < 0 ? 1 : -1, 0);
    } else {
      moveBy(0, dy < 0 ? 1 : -1);
    }
  };

  const leftNeighbor = findAt(activeChamber.col - 1, activeChamber.row);
  const rightNeighbor = findAt(activeChamber.col + 1, activeChamber.row);
  const upNeighbor = findAt(activeChamber.col, activeChamber.row - 1);
  const downNeighbor = findAt(activeChamber.col, activeChamber.row + 1);

  return (
    <div
      className="spatial-viewport"
      onPointerDown={handleStagePointerDown}
      onPointerUp={handleStagePointerUp}
    >
      {/* 2D Camera Stage */}
      <div
        className="spatial-stage"
        style={{
          width: `${GRID_COLS * 100}vw`,
          height: `${GRID_ROWS * 100}vh`,
          transform: `translate3d(-${activeChamber.col * 100}vw, -${activeChamber.row * 100}vh, 0)`,
        }}
      >
        {CHAMBERS.map((chamber) => {
          const isActive = chamber.id === activeChamber.id;
          return (
            <section
              key={chamber.id}
              className={`spatial-chamber chamber-${chamber.id} ${isActive ? 'is-active' : 'is-distant'}`}
              data-dir={isActive ? panDir : undefined}
              style={{
                left: `${chamber.col * 100}vw`,
                top: `${chamber.row * 100}vh`,
              }}
              aria-hidden={!isActive} inert={!isActive}
            >
              <div className="chamber-scroll-inner">{renderChamber(chamber.id)}</div>
            </section>
          );
        })}
      </div>

      {/* Directional Edge Portals */}
      {leftNeighbor && (
        <button
          className="edge-portal portal-left"
          onClick={() => onNavigate(leftNeighbor)}
          aria-label={`Move left to ${leftNeighbor.title}`}
        >
          <ChevronLeft size={18} />
          <span>{leftNeighbor.title}</span>
        </button>
      )}
      {rightNeighbor && (
        <button
          className="edge-portal portal-right"
          onClick={() => onNavigate(rightNeighbor)}
          aria-label={`Move right to ${rightNeighbor.title}`}
        >
          <span>{rightNeighbor.title}</span>
          <ChevronRight size={18} />
        </button>
      )}
      {upNeighbor && (
        <button
          className="edge-portal portal-up"
          onClick={() => onNavigate(upNeighbor)}
          aria-label={`Ascend to ${upNeighbor.title}`}
        >
          <ChevronUp size={18} />
          <span>{upNeighbor.title}</span>
        </button>
      )}
      {downNeighbor && (
        <button
          className="edge-portal portal-down"
          onClick={() => onNavigate(downNeighbor)}
          aria-label={`Dive to ${downNeighbor.title}`}
        >
          <span>{downNeighbor.title}</span>
          <ChevronDown size={18} />
        </button>
      )}
    </div>
  );
};

