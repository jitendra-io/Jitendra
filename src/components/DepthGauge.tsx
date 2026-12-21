import React, { useEffect, useState } from 'react';

export const DepthGauge: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const depthMeters = Math.round(progress * 2400);
  const zone =
    depthMeters < 400
      ? 'SURFACE'
      : depthMeters < 1200
        ? 'TWILIGHT'
        : depthMeters < 1900
          ? 'MIDNIGHT'
          : 'ABYSS';

  return (
    <aside className="depth-gauge" aria-label={`Scroll depth ${depthMeters} meters`}>
      <span className="depth-zone">{zone}</span>
      <div className="depth-tube">
        <div
          className="depth-fill"
          style={{ height: `${Math.max(6, progress * 100)}%` }}
        />
      </div>
      <span className="depth-meters">{depthMeters}m</span>
    </aside>
  );
};