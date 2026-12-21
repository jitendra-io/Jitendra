import React, { useEffect, useState } from 'react';
import {
  Check,
  Command,
  Copy,
  Layers,
  Moon,
  Sun,
} from 'lucide-react';
import { PROFILE, SLIDING_GRID_DECK, type ThemeMode } from './data/portfolio';
import { CHAMBERS, type ChamberMeta } from './data/chambers';
import { PaperBackdrop } from './components/PaperBackdrop';
import { LiquidCursor } from './components/LiquidCursor';
import { SpatialViewport } from './components/SpatialViewport';
import { SpatialRadar } from './components/SpatialRadar';
import { SlidingGrid } from './components/SlidingGrid';
import { SystemBlueprint } from './components/SystemBlueprint';
import { ApiPlayground } from './components/ApiPlayground';
import { LiquidTerminal } from './components/LiquidTerminal';
import { GitHubPulse } from './components/GithubPulse';
import { ContactRipple } from './components/ContactRipple';
import { GitHubActivityCharts } from './components/GitHubActivityCharts';
import { LocationGlobe } from './components/LocationGlobe';
import { FolioMetricsStrip } from './components/FolioMetricsStrip';
import { TimelineWave } from './components/TimelineWave';
import { JourneyRoad } from './components/JourneyRoad';
import { ArchitectureVault } from './components/ArchitectureVault';
import { QueueSimulator } from './components/QueueSimulator';
import { EngineeringSpecs } from './components/EngineeringSpecs';
import { StudioDossier } from './components/StudioDossier';
import { AmbientOceanAudio } from './components/AmbientOceanAudio';
import { CommandPalette } from './components/CommandPalette';
import { useExplorerLevel } from './hooks/useExplorerLevel';
import { LevelHud } from './components/LevelHud';
import { SkillLevels } from './components/SkillLevels';
import { GradientMoodBar, type WaterGrading } from './components/GradientMoodBar';
import { MagneticButton } from './components/MagneticButton';
import { GradeBadge } from './components/GradeBadge';
import './styles/liquid.css';
import './styles/spatial.css';
import './styles/3d-levels.css';
import './styles/gradings-anim.css';
import './styles/paper-arch.css';
import './styles/expansions.css';
import './styles/journey-fold.css';
import './styles/journey-road.css';

const GithubIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>('abyss');
  const [grading, setGrading] = useState<WaterGrading>('vellum');
  const [activeChamber, setActiveChamber] = useState<ChamberMeta>(CHAMBERS[0]);
  const [visitedIds, setVisitedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('folio-visited-v1');
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore
    }
    return [CHAMBERS[0].id];
  });
  const [copied, setCopied] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const explorer = useExplorerLevel();

  const navigateTo = (chamber: ChamberMeta) => {
    setActiveChamber(chamber);
    setVisitedIds((prev) => {
      if (prev.includes(chamber.id)) return prev;
      const next = [...prev, chamber.id];
      try {
        localStorage.setItem('folio-visited-v1', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
    explorer.grantXp(`chamber-${chamber.id}`, 35, `Explored ${chamber.title}`);
  };

  const handleResetProgress = () => {
    explorer.resetProgress();
    setVisitedIds([activeChamber.id]);
    try {
      localStorage.removeItem('folio-visited-v1');
    } catch {
      // Ignore
    }
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'abyss' ? 'glacial' : 'abyss'));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const renderChamber = (id: string) => {
    switch (id) {
      case 'surface':
        return (
          <div className="chamber-stack">
            <section className="hero-panel liquid-surface">
              <div className="hero-orb" aria-hidden="true">
                <div className="hero-folio-photo">
                  {avatarError ? (
                    <span className="hero-folio-initials">JKM</span>
                  ) : (
                    <img
                      src={`https://github.com/${PROFILE.handle}.png?size=400`}
                      alt={`${PROFILE.name} GitHub avatar`}
                      onError={() => setAvatarError(true)}
                      loading="eager"
                    />
                  )}
                </div>
              </div>
              <div className="status-badge">
                <span className="pulse-dot" />
                Architectural Folio • @{PROFILE.handle}
                <GradeBadge grade="S+" label="Systems" />
              </div>
              <h1 className="hero-title">
                {PROFILE.name}
                <span className="gradient-water"> — {PROFILE.role}</span>
              </h1>
              <p className="hero-bio">{PROFILE.bio}</p>
              <div className="hero-actions">
                <MagneticButton onClick={() => navigateTo(CHAMBERS[1])}>
                  Enter Projects Chamber
                </MagneticButton>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-pill"
                >
                  <GithubIcon size={16} /> @{PROFILE.handle}
                </a>
                <button onClick={copyEmail} className="glass-pill">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? 'Copied' : 'Copy Email'}
                </button>
              </div>
            </section>
            <FolioMetricsStrip />
            <GitHubActivityCharts />
            <LocationGlobe theme={theme} grading={grading} />
          </div>
        );

      case 'projects':
        return <SlidingGrid slides={SLIDING_GRID_DECK} />;

      case 'blueprint':
        return <SystemBlueprint />;

      case 'journey':
        return (
          <div className="chamber-stack">
            <TimelineWave
              onInspectChapter={(id, stage) =>
                explorer.grantXp(`journey-${id}`, 20, `Unfolded ${stage}`)
              }
            />
            <JourneyRoad />
          </div>
        );

      case 'skills':
        return (
          <SkillLevels
            onInspectSkill={(id) =>
              explorer.grantXp(`skill-${id}`, 20, 'Inspected Skill Stack')
            }
          />
        );

      case 'vault':
        return (
          <ArchitectureVault
            onInspectDecision={(id, code) =>
              explorer.grantXp(`adr-${id}`, 25, `Read ${code}`)
            }
          />
        );

      case 'queue':
        return (
          <QueueSimulator
            onRunJob={() => explorer.grantXp('queue-run', 30, 'Dispatched Queue Job')}
          />
        );

      case 'specs':
        return (
          <EngineeringSpecs
            onPrint={() => explorer.grantXp('specs-print', 25, 'Opened Spec Dossier')}
          />
        );

      case 'studio':
        return <StudioDossier />;

      case 'terminal':
        return <LiquidTerminal />;

      case 'sandbox':
        return <ApiPlayground />;

      case 'pulse':
        return (
          <div className="chamber-stack">
            <GitHubPulse />
            <ContactRipple />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`app-shell spatial-mode theme-${theme} grading-${grading}`}
      style={{ '--chamber-glow': activeChamber.accentShift } as React.CSSProperties}
    >
      <PaperBackdrop />
      <LiquidCursor />

      {/* Floating Spatial HUD Navbar */}
      <header className="glass-nav spatial-nav">
        <button
          className="brand brand-btn"
          onClick={() => navigateTo(CHAMBERS[0])}
        >
          <Layers size={18} className="brand-drop" />
          <span>{PROFILE.handle}</span>
        </button>

        <nav className="nav-links">
          {CHAMBERS.filter((c) => c.inTopNav).map((c) => (
            <button
              key={c.id}
              onClick={() => navigateTo(c)}
              className={`spatial-nav-pill ${activeChamber.id === c.id ? 'active' : ''}`}
            >
              {c.shortLabel}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="glass-pill cmd-trigger"
            onClick={() => setCmdOpen(true)}
            aria-label="Open command palette"
          >
            <Command size={13} /> K
          </button>
          <GradientMoodBar grading={grading} onChange={setGrading} />
          <AmbientOceanAudio />
          <button
            className="glass-icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle water theme"
          >
            {theme === 'abyss' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      <SpatialViewport
        activeChamber={activeChamber}
        onNavigate={navigateTo}
        renderChamber={renderChamber}
      />

      <SpatialRadar
        activeChamber={activeChamber}
        visitedIds={visitedIds}
        onSelect={navigateTo}
      />
      <LevelHud explorer={explorer} />

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onCopyEmail={copyEmail}
        onNavigateChamber={navigateTo}
        onChangeGrading={setGrading}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
};

export default App;
