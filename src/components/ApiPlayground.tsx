import React, { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';

interface EndpointSpec {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  summary: string;
  latencyMs: number;
  status: number;
  response: Record<string, unknown>;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: 'profile',
    method: 'GET',
    path: '/v1/developer/jitendra-io',
    summary: 'Fetch developer metadata & availability',
    latencyMs: 14,
    status: 200,
    response: {
      handle: 'jitendra-io',
      role: 'Full-Stack & Backend Systems Developer',
      location: 'Bhubaneswar, IN',
      focus: ['Workflow Engines', 'Distributed Queues', 'Fluid Web UI'],
      status: 'open_for_collaboration',
    },
  },
  {
    id: 'autoflow',
    method: 'POST',
    path: '/v1/autoflow/executions',
    summary: 'Enqueue a multi-step DAG workflow run',
    latencyMs: 22,
    status: 202,
    response: {
      executionId: 'exec_94f8a2c1',
      queue: 'bullmq:workflow-steps',
      state: 'queued',
      stepsScheduled: 4,
      retryPolicy: { attempts: 3, backoff: 'exponential' },
    },
  },
  {
    id: 'ledger',
    method: 'GET',
    path: '/v1/ledger/health',
    summary: 'Inspect transactional store & cache telemetry',
    latencyMs: 9,
    status: 200,
    response: {
      service: 'backend-ledger',
      mongodb: 'connected',
      redisCache: 'hit_ratio_96.4%',
      acidCompliance: true,
      uptime: '99.98%',
    },
  },
];

export const ApiPlayground: React.FC = () => {
  const [selected, setSelected] = useState<EndpointSpec>(ENDPOINTS[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EndpointSpec>(ENDPOINTS[0]);
  const [copied, setCopied] = useState(false);

  const sendRequest = async (ep: EndpointSpec) => {
    setSelected(ep);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 260));
    setResult(ep);
    setLoading(false);
  };

  const copyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(result.response, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="api-section" id="sandbox">
      <div className="section-heading">
        <span className="category-chip">REST Sandbox</span>
        <h2>Live API Inspector</h2>
      </div>

      <div className="liquid-surface api-grid">
        <div className="api-endpoints">
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.id}
              type="button"
              onClick={() => sendRequest(ep)}
              className={`api-ep-btn ${selected.id === ep.id ? 'active' : ''}`}
            >
              <div className="api-ep-top">
                <span className={`method-badge method-${ep.method.toLowerCase()}`}>
                  {ep.method}
                </span>
                <code className="api-path">{ep.path}</code>
              </div>
              <span className="api-summary">{ep.summary}</span>
            </button>
          ))}
        </div>

        <div className="api-viewer">
          <div className="api-viewer-bar">
            <div className="api-meta">
              <span className="status-ok">{result.status} OK</span>
              <span className="metric-tag">{result.latencyMs} ms</span>
            </div>
            <div className="api-viewer-actions">
              <button
                type="button"
                className="glass-pill api-mini-btn"
                onClick={() => sendRequest(selected)}
              >
                <Play size={12} /> Replay
              </button>
              <button
                type="button"
                className="glass-pill api-mini-btn"
                onClick={copyJson}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'JSON'}
              </button>
            </div>
          </div>

          <pre className={`api-json ${loading ? 'is-loading' : ''}`}>
            {loading
              ? '// Dispatching request through edge...'
              : JSON.stringify(result.response, null, 2)}
          </pre>
        </div>
      </div>
    </section>
  );
};