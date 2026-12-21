import React, { useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { PROFILE, SLIDING_GRID_DECK } from '../data/portfolio';

interface LogLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent';
  text: string;
}

const INITIAL_LOGS: LogLine[] = [
  { id: 1, kind: 'accent', text: `FolioOS v2.6 — connected to @${PROFILE.handle}` },
  { id: 2, kind: 'out', text: 'Type "help" to list available commands.' },
];

export const LiquidTerminal: React.FC = () => {
  const [logs, setLogs] = useState<LogLine[]>(INITIAL_LOGS);
  const [input, setInput] = useState('');
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const pushLines = (entries: Omit<LogLine, 'id'>[]) => {
    setLogs((prev) => {
      const base = prev.length ? prev[prev.length - 1].id : 0;
      return [...prev, ...entries.map((e, i) => ({ ...e, id: base + i + 1 }))];
    });
    setTimeout(() => {
      bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
    }, 20);
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setLogs([]);
      return;
    }

    const out: Omit<LogLine, 'id'>[] = [{ kind: 'cmd', text: `$ ${raw.trim()}` }];

    switch (cmd) {
      case 'help':
        out.push(
          { kind: 'accent', text: 'Available commands:' },
          { kind: 'out', text: '  whoami          — developer profile & location' },
          { kind: 'out', text: '  stack           — core backend & frontend tools' },
          { kind: 'out', text: '  projects        — list featured builds' },
          { kind: 'out', text: '  ping autoflow   — check simulated queue worker status' },
          { kind: 'out', text: '  github          — open github.com/jitendra-io' },
          { kind: 'out', text: '  clear           — clear terminal output' }
        );
        break;
      case 'whoami':
        out.push(
          { kind: 'accent', text: `${PROFILE.name} (@${PROFILE.handle})` },
          { kind: 'out', text: `${PROFILE.role} • ${PROFILE.location}` },
          { kind: 'out', text: PROFILE.bio }
        );
        break;
      case 'stack':
        out.push(
          { kind: 'out', text: 'Backend  : Node.js, TypeScript, Express, Python, FastAPI' },
          { kind: 'out', text: 'Data     : MySQL (Sequelize), MongoDB Atlas, Redis, BullMQ' },
          { kind: 'out', text: 'Frontend : React, Vite, HTML5, CSS3' },
          { kind: 'out', text: 'Infra    : Docker, Linux (Hetzner), Cloudflare, Swagger' }
        );
        break;
      case 'projects':
        SLIDING_GRID_DECK[0].projects.forEach((p) => {
          out.push({ kind: 'out', text: `• ${p.title} — ${p.subtitle} [${p.metrics}]` });
        });
        break;
      case 'ping autoflow':
        out.push(
          { kind: 'accent', text: 'PING autoflow.worker.local (redis://queue:6379)' },
          { kind: 'out', text: 'worker-01: alive | active_jobs=3 | avg_latency=14ms' },
          { kind: 'out', text: 'mysql-pool: healthy | bullmq-retries=0' }
        );
        break;
      case 'github':
        out.push({ kind: 'accent', text: `Opening ${PROFILE.github}...` });
        window.open(PROFILE.github, '_blank', 'noopener,noreferrer');
        break;
      default:
        out.push({
          kind: 'out',
          text: `Command not found: "${cmd}". Type "help" for options.`,
        });
    }

    pushLines(out);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <section className="terminal-section" id="terminal">
      <div className="section-heading">
        <span className="category-chip">Interactive CLI</span>
        <h2>Command Shell</h2>
      </div>

      <div className="liquid-surface terminal-window">
        <div className="terminal-bar">
          <div className="terminal-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="terminal-title">
            <TerminalIcon size={14} /> {PROFILE.handle}@portfolio:~
          </span>
          <div className="terminal-quick">
            {['whoami', 'stack', 'ping autoflow'].map((quick) => (
              <button
                key={quick}
                type="button"
                className="tech-pill quick-cmd"
                onClick={() => runCommand(quick)}
              >
                {quick}
              </button>
            ))}
          </div>
        </div>

        <div ref={bodyRef} className="terminal-body">
          {logs.map((line) => (
            <div key={line.id} className={`term-line term-${line.kind}`}>
              {line.text}
            </div>
          ))}
        </div>

        <form className="terminal-input-row" onSubmit={handleSubmit}>
          <span className="term-prompt">❯</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter a command (e.g. help, stack, ping autoflow)..."
            className="term-input"
            aria-label="Terminal command input"
          />
        </form>
      </div>
    </section>
  );
};