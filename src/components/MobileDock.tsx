import React, { useEffect, useState } from 'react';
import { ArrowUp, Cpu, FolderKanban, Mail, Terminal } from 'lucide-react';

export const MobileDock: React.FC = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {showTop && (
        <button
          className="glass-icon-btn surface-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Return to surface"
          title="Back to top"
        >
          <ArrowUp size={18} />
        </button>
      )}

      <nav className="mobile-dock" aria-label="Mobile quick navigation">
        <a href="#work" aria-label="Projects">
          <FolderKanban size={18} />
        </a>
        <a href="#architecture" aria-label="Architecture">
          <Cpu size={18} />
        </a>
        <a href="#terminal" aria-label="Terminal">
          <Terminal size={18} />
        </a>
        <a href="#contact" aria-label="Contact">
          <Mail size={18} />
        </a>
      </nav>
    </>
  );
};