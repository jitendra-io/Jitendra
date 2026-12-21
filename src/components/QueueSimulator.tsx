import React, { useEffect, useRef, useState } from 'react';
import { Play, RefreshCw, Trash2, Zap } from 'lucide-react';

type JobType = 'Webhook' | 'Email' | 'DB Sync';
type JobStatus = 'queued' | 'active' | 'done' | 'dlq';

interface QueueJob {
  id: number;
  type: JobType;
  status: JobStatus;
  attempts: number;
  durationMs: number;
}

interface QueueSimulatorProps {
  onRunJob?: () => void;
}

export const QueueSimulator: React.FC<QueueSimulatorProps> = ({ onRunJob }) => {
  const [jobs, setJobs] = useState<QueueJob[]>([]);
  const [concurrency, setConcurrency] = useState(2);
  const [errorRate, setErrorRate] = useState(15);
  const nextIdRef = useRef(101);
  const inFlightRef = useRef<Set<number>>(new Set());

  const enqueue = (type: JobType, count = 1) => {
    const batch: QueueJob[] = Array.from({ length: count }, () => ({
      id: nextIdRef.current++,
      type,
      status: 'queued',
      attempts: 0,
      durationMs: 650 + Math.floor(Math.random() * 850),
    }));
    setJobs((prev) => [...batch, ...prev].slice(0, 32));
    onRunJob?.();
  };

  // Worker dispatcher loop
  useEffect(() => {
    const timer = window.setInterval(() => {
      setJobs((current) => {
        const activeCount = current.filter((j) => j.status === 'active').length;
        const available = concurrency - activeCount;
        if (available <= 0) return current;

        let started = 0;
        return current.map((job) => {
          if (started < available && job.status === 'queued') {
            started++;
            const jobId = job.id;
            const attempts = job.attempts + 1;
            const shouldFail = Math.random() * 100 < errorRate;

            if (!inFlightRef.current.has(jobId)) {
              inFlightRef.current.add(jobId);
              window.setTimeout(() => {
                inFlightRef.current.delete(jobId);
                setJobs((prev) =>
                  prev.map((item) => {
                    if (item.id !== jobId) return item;
                    if (!shouldFail) {
                      return { ...item, status: 'done' };
                    }
                    if (item.attempts < 2) {
                      return { ...item, status: 'queued' };
                    }
                    return { ...item, status: 'dlq' };
                  })
                );
              }, job.durationMs);
            }

            return { ...job, status: 'active', attempts };
          }
          return job;
        });
      });
    }, 280);

    return () => window.clearInterval(timer);
  }, [concurrency, errorRate]);

  const queued = jobs.filter((j) => j.status === 'queued');
  const active = jobs.filter((j) => j.status === 'active');
  const done = jobs.filter((j) => j.status === 'done');
  const dlq = jobs.filter((j) => j.status === 'dlq');

  const clearAll = () => {
    inFlightRef.current.clear();
    setJobs([]);
  };

  return (
    <section className="queue-section" id="queue">
      <div className="section-heading">
        <span className="category-chip">BullMQ Simulation</span>
        <h2>Async Queue &amp; Retry Lab</h2>
        <p className="slide-tagline">
          Dispatch jobs and tune worker concurrency or failure rate to watch automatic retries and dead-letter routing.
        </p>
      </div>

      <div className="liquid-card queue-controls-card">
        <div className="queue-btn-group">
          <button
            type="button"
            className="liquid-cta"
            onClick={() => enqueue('Webhook', 1)}
          >
            <Play size={14} /> Webhook
          </button>
          <button
            type="button"
            className="glass-pill"
            onClick={() => enqueue('Email', 1)}
          >
            + Email
          </button>
          <button
            type="button"
            className="glass-pill"
            onClick={() => enqueue('DB Sync', 1)}
          >
            + DB Sync
          </button>
          <button
            type="button"
            className="glass-pill"
            onClick={() => enqueue('Webhook', 5)}
          >
            <Zap size={14} /> Burst ×5
          </button>
          <button type="button" className="glass-pill" onClick={clearAll}>
            <Trash2 size={14} /> Clear
          </button>
        </div>

        <div className="queue-sliders">
          <label className="queue-control-label">
            Workers:{concurrency}
            <input
              type="range"
              min={1}
              max={4}
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
            />
          </label>
          <label className="queue-control-label">
            Fail:{errorRate}%
            <input
              type="range"
              min={0}
              max={40}
              step={5}
              value={errorRate}
              onChange={(e) => setErrorRate(Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="queue-stats-row">
        <div className="queue-stat-chip">
          <span>Waiting</span>
          <strong>{queued.length}</strong>
        </div>
        <div className="queue-stat-chip">
          <span>Active ({concurrency} max)</span>
          <strong>{active.length}</strong>
        </div>
        <div className="queue-stat-chip">
          <span>Completed</span>
          <strong>{done.length}</strong>
        </div>
        <div className="queue-stat-chip">
          <span>Dead-Letter</span>
          <strong>{dlq.length}</strong>
        </div>
      </div>

      <div className="queue-lanes">
        {(
          [
            { key: 'queued', title: 'Queued', items: queued },
            { key: 'active', title: 'Active Workers', items: active },
            { key: 'done', title: 'Completed', items: done },
            { key: 'dlq', title: 'Dead-Letter', items: dlq },
          ] as const
        ).map((lane) => (
          <div key={lane.key} className="liquid-card queue-lane">
            <div className="queue-lane-head">
              <span>{lane.title}</span>
              <span>{lane.items.length}</span>
            </div>

            <div className="queue-job-list">
              {lane.items.length === 0 ? (
                <div className="queue-empty">No jobs in lane</div>
              ) : (
                lane.items.map((job) => (
                  <div key={job.id} className={`queue-job status-${job.status}`}>
                    <div className="queue-job-top">
                      <span>
                        #{job.id} • {job.type}
                      </span>
                      {job.attempts > 1 && <RefreshCw size={11} />}
                    </div>
                    <span className="queue-job-meta">
                      attempt {job.attempts}/2 • {job.durationMs}ms
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
