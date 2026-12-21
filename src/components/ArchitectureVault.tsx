import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Layers, ShieldCheck, Zap } from 'lucide-react';

interface ArchitectureDecision {
  id: string;
  code: string;
  title: string;
  domain: 'Distributed' | 'Data' | 'Infra' | 'AI Safety';
  status: 'Accepted' | 'In Production' | 'Evolving';
  context: string;
  decision: string;
  tradeoff: string;
  stack: string[];
}

const DECISIONS: ArchitectureDecision[] = [
  {
    id: 'adr-bullmq',
    code: 'ADR-001',
    title: 'Modular Monolith + BullMQ Retry Workers',
    domain: 'Distributed',
    status: 'In Production',
    context:
      'Multi-step DAG workflows in Autoflow needed reliable retries, backoff, and webhook triggers without the operational overhead of full microservices.',
    decision:
      'Run a single Express + TypeScript codebase split into domain modules, offloading asynchronous steps to Redis-backed BullMQ queues with exponential backoff.',
    tradeoff:
      'Redis becomes a critical dependency for async durability, mitigated via AOF persistence and dead-letter queue inspection.',
    stack: ['Node.js', 'Redis', 'BullMQ', 'MySQL'],
  },
  {
    id: 'adr-ledger',
    code: 'ADR-002',
    title: 'Double-Entry Atomic Ledger Flows',
    domain: 'Data',
    status: 'Accepted',
    context:
      'Mutable balance columns drift under concurrent transfers and make reconciliation painful when partial failures happen.',
    decision:
      'Enforce append-only debit/credit journal entries inside ACID transactions, deriving authoritative balances from immutable ledger rows.',
    tradeoff:
      'Higher write amplification and strict schema discipline, traded for auditable integrity and zero phantom balances.',
    stack: ['MongoDB Atlas', 'ACID Transactions', 'Express', 'Swagger'],
  },
  {
    id: 'adr-edge',
    code: 'ADR-003',
    title: 'Cloudflare Edge + Hetzner Container Ops',
    domain: 'Infra',
    status: 'In Production',
    context:
      'Shipping side platforms and APIs required predictable low hosting costs, fast TLS termination, and clean DNS routing.',
    decision:
      'Terminate TLS and DNS at Cloudflare, route APIs through reverse-proxied Docker containers on Linux/Hetzner, and keep static frontends on edge CDN.',
    tradeoff:
      'Manual server hardening and Docker Compose orchestration instead of managed PaaS magic, yielding full control and lower latency.',
    stack: ['Cloudflare', 'Docker', 'Hetzner', 'Linux'],
  },
  {
    id: 'adr-guard',
    code: 'ADR-004',
    title: 'Code-Enforced Safety Guards for AI Bridges',
    domain: 'AI Safety',
    status: 'Evolving',
    context:
      'Self-hosted AI agents controlling messaging or device automation must never execute destructive commands solely on LLM confidence.',
    decision:
      'Wrap every tool invocation behind deterministic allow-lists, human-in-the-loop WhatsApp approval gates, and structured audit logs.',
    tradeoff:
      'Adds an extra approval step for sensitive actions, preventing silent unintended side effects on real devices.',
    stack: ['FastAPI', 'Gemini API', 'n8n', 'Tailscale'],
  },
];

const FILTERS = ['All', 'Distributed', 'Data', 'Infra', 'AI Safety'] as const;

interface ArchitectureVaultProps {
  onInspectDecision?: (id: string, title: string) => void;
}

export const ArchitectureVault: React.FC<ArchitectureVaultProps> = ({
  onInspectDecision,
}) => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>(DECISIONS[0].id);

  const visible =
    filter === 'All' ? DECISIONS : DECISIONS.filter((d) => d.domain === filter);
  const active =
    visible.find((d) => d.id === selectedId) ?? visible[0] ?? DECISIONS[0];

  const handleSelect = (item: ArchitectureDecision) => {
    setSelectedId(item.id);
    onInspectDecision?.(item.id, item.code);
  };

  return (
    <section className="vault-section" id="vault">
      <div className="section-heading">
        <span className="category-chip">
          <BookOpen size={13} /> Engineering Decisions
        </span>
        <h2>Architecture Vault</h2>
        <p className="slide-tagline">
          Real trade-offs behind queues, atomic ledgers, edge infrastructure, and AI safety guards.
        </p>
      </div>

      <div className="vault-filters">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`glass-pill ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="vault-layout">
        <div className="vault-list">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className={`liquid-card vault-item ${active.id === item.id ? 'active' : ''}`}
            >
              <div className="card-top">
                <span className="category-chip">{item.code}</span>
                <span className="metric-tag">{item.domain}</span>
              </div>
              <h4>{item.title}</h4>
              <span className="vault-status">
                <CheckCircle2 size={13} /> {item.status}
              </span>
            </button>
          ))}
        </div>

        <article className="liquid-card vault-detail">
          <div className="card-top">
            <span className="category-chip">
              {active.code} • {active.domain}
            </span>
            <span className="vault-status">
              <ShieldCheck size={14} /> {active.status}
            </span>
          </div>

          <h3>{active.title}</h3>

          <div className="vault-blocks">
            <div className="vault-block">
              <span className="vault-block-label">
                <Layers size={13} /> Context
              </span>
              <p>{active.context}</p>
            </div>

            <div className="vault-block">
              <span className="vault-block-label">
                <Zap size={13} /> Decision
              </span>
              <p>{active.decision}</p>
            </div>

            <div className="vault-block">
              <span className="vault-block-label">
                <ShieldCheck size={13} /> Trade-off
              </span>
              <p>{active.tradeoff}</p>
            </div>
          </div>

          <div className="tech-row">
            {active.stack.map((tech) => (
              <span key={tech} className="tech-pill">
                {tech}
              </span>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
};
