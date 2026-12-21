import React from 'react';

export const PaperBackdrop: React.FC = () => (
  <div className="paper-backdrop" aria-hidden="true">
    <div className="paper-grid" />
    <div className="paper-grain" />
    <div className="paper-vignette" />
    <span className="paper-crosshair ch-tl">+</span>
    <span className="paper-crosshair ch-tr">+</span>
    <span className="paper-crosshair ch-bl">+</span>
    <span className="paper-crosshair ch-br">+</span>
  </div>
);
