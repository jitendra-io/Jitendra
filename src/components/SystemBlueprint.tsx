import React, { useState } from 'react';
import { Cpu, Database, Layers, Server, Webhook } from 'lucide-react';

interface ArchNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  tech: string[];
  detail: string;
  latency: string;
}

const ARCH_NODES: ArchNode[] = [
  {
    id: 'ingress',
    label: 'Edge & Webhooks',
    sub: 'Cloudflare + Ingress',
    x: 90,
    y: 120,
    tech: ['Cloudflare DNS', 'TLS', 'Rate Limiter'],
    detail:
      'Terminates TLS, validates webhook signatures, and throttles bursts before traffic reaches the API layer.',
    latency: '~12ms edge',
  },
  {
    id: 'api',
    label: 'Express Core API',
    sub: 'REST + OAuth',
    x: 290,
    y: 120,
    tech: ['Node.js', 'TypeScript', 'Express', 'Swagger'],
    detail:
      'Handles auth, schema validation, and enqueues asynchronous jobs instead of blocking HTTP connections.',
    latency: '~18ms p95',
  },
  {
    id: 'queue',
    label: 'Redis & BullMQ',
    sub: 'Async Broker + Cache',
    x: 495,
    y: 62,
    tech: ['Redis', 'ioredis', 'BullMQ', 'Upstash'],
    detail:
      'Buffers workflow steps, manages exponential backoff retries, and serves hot reads with TTL caching.',
    latency: '<2ms lookup',
  },
  {
    id: 'workers',
    label: 'Worker Pool',
    sub: 'DAG Step Runner',
    x: 700,
    y: 120,
    tech: ['Node.js', 'Docker', 'Hetzner Linux'],
    detail:
      'Consumes queued execution steps concurrently, records step-level state, and isolates external API failures.',
    latency: 'Concurrent',
  },
  {
    id: 'db',
    label: 'Data Persistence',
    sub: 'MySQL + MongoDB',
    x: 495,
    y: 185,
    tech: ['MySQL', 'Sequelize', 'MongoDB Atlas'],
    detail:
      'Stores relational workflow definitions, execution audit logs, and atomic ledger balances.',
    latency: 'ACID / Indexed',
  },
];

const PIPES = [
  'M 148 120 L 232 120',
  'M 348 112 C 395 112, 405 62, 437 62',
  'M 553 62 C 600 62, 610 112, 642 112',
  'M 348 128 C 395 128, 405 185, 437 185',
  'M 642 132 C 600 132, 595 185, 553 185',
];

export const SystemBlueprint: React.FC = () => {
  const [active, setActive] = useState<ArchNode>(ARCH_NODES[2]);

  const getIcon = (id: string) => {
    switch (id) {
      case 'ingress':
        return <Webhook size={16} />;
      case 'api':
        return <Server size={16} />;
      case 'queue':
        return <Layers size={16} />;
      case 'workers':
        return <Cpu size={16} />;
      default:
        return <Database size={16} />;
    }
  };

  return (
    <section className="blueprint-section" id="architecture">
      <div className="section-heading">
        <span className="category-chip">Interactive Topology</span>
        <h2>Backend Flow Blueprint</h2>
      </div>

      <div className="liquid-surface blueprint-shell">
        <div className="blueprint-canvas-wrap">
          <svg
            viewBox="0 0 800 245"
            className="blueprint-svg"
            role="img"
            aria-label="Interactive backend architecture diagram"
          >
            <defs>
              <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--accent-1)" stopOpacity="0.35" />
                <stop offset="50%" stopColor="var(--accent-2)" stopOpacity="0.95" />
                <stop offset="100%" stopColor="var(--accent-1)" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {PIPES.map((d, idx) => (
              <g key={d}>
                <path d={d} className="bp-pipe-base" />
                <path
                  d={d}
                  className="bp-pipe-flow"
                  style={{ animationDelay: `${idx * 0.45}s` }}
                />
              </g>
            ))}

            {ARCH_NODES.map((node) => {
              const isSelected = active.id === node.id;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  className={`bp-node ${isSelected ? 'selected' : ''}`}
                  onClick={() => setActive(node)}
                >
                  <rect x="-58" y="-28" width="116" height="56" rx="16" />
                  <text y="-4" textAnchor="middle" className="bp-node-title">
                    {node.label}
                  </text>
                  <text y="14" textAnchor="middle" className="bp-node-sub">
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="blueprint-inspector">
          <div className="card-top">
            <span className="category-chip bp-chip">
              {getIcon(active.id)} {active.label}
            </span>
            <span className="metric-tag">{active.latency}</span>
          </div>
          <p className="card-desc">{active.detail}</p>
          <div className="tech-row">
            {active.tech.map((t) => (
              <span key={t} className="tech-pill">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};