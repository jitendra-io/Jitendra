import React from 'react';
import { Award, Cpu, GraduationCap, Grid3x3 } from 'lucide-react';

interface MetricItem {
  value: string;
  label: string;
  sub: string;
  icon: React.ReactNode;
}

const METRICS: MetricItem[] = [
  {
    value: '9',
    label: 'Spatial Folios',
    sub: '3×3 Drafting Grid',
    icon: <Grid3x3 size={15} />,
  },
  {
    value: '4+',
    label: 'Core Stacks',
    sub: 'Node • Python • Redis • Docker',
    icon: <Cpu size={15} />,
  },
  {
    value: '8.4',
    label: 'B.Tech CGPA',
    sub: 'GIET Bhubaneswar',
    icon: <GraduationCap size={15} />,
  },
  {
    value: '2×',
    label: 'Hackathon Lead',
    sub: 'SIH & CHAKRAVYUH',
    icon: <Award size={15} />,
  },
];

export const FolioMetricsStrip: React.FC = () => (
  <section className="folio-metrics-strip" aria-label="Portfolio highlights">
    {METRICS.map((item, idx) => (
      <div
        key={item.label}
        className="liquid-card folio-metric-card"
        style={{ animationDelay: `${idx * 55}ms` }}
      >
        <div className="folio-metric-top">
          <span className="folio-metric-icon">{item.icon}</span>
          <span className="folio-metric-value">{item.value}</span>
        </div>
        <div className="folio-metric-label">{item.label}</div>
        <div className="folio-metric-sub">{item.sub}</div>
      </div>
    ))}
  </section>
);
