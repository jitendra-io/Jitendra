import React, { useState } from 'react';
import { CheckCircle2, Send, Waves } from 'lucide-react';

const INTENTS = [
  'Backend Architecture',
  'Full-Stack Build',
  'Open Source / Collab',
  'Say Hello',
] as const;

export const ContactRipple: React.FC = () => {
  const [intent, setIntent] = useState<string>(INTENTS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setStatus('sending');

    // Optional: Replace with your Web3Forms / Formspree endpoint
    // await fetch('https://api.web3forms.com/submit', { ... });
    await new Promise((res) => setTimeout(res, 750));

    setStatus('sent');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section className="contact-section" id="contact">
      <div className="section-heading">
        <span className="category-chip">Open Channel</span>
        <h2>Send a Dispatch</h2>
      </div>

      <div className="liquid-surface contact-panel">
        {status === 'sent' ? (
          <div className="ripple-sent">
            <div className="sent-orb">
              <CheckCircle2 size={32} />
            </div>
            <h3>Dispatch Received</h3>
            <p className="card-desc">
              Thanks for reaching out. Your message is in the queue and I'll reply soon.
            </p>
            <button className="glass-pill" onClick={() => setStatus('idle')}>
              Send Another Message
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="intent-group">
              <label className="field-label">
                <Waves size={14} /> What are we building?
              </label>
              <div className="intent-pills">
                {INTENTS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`glass-pill ${intent === item ? 'active' : ''}`}
                    onClick={() => setIntent(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="contact-row">
              <label className="field">
                <span className="field-label">Your Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="glass-input"
                />
              </label>

              <label className="field">
                <span className="field-label">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="glass-input"
                />
              </label>
            </div>

            <label className="field">
              <span className="field-label">Message</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the system, timeline, or idea..."
                className="glass-input glass-textarea"
              />
            </label>

            <div className="contact-actions">
              <span className="metric-tag">Topic: {intent}</span>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="liquid-cta"
              >
                {status === 'sending' ? 'Transmitting...' : 'Send Message'}
                <Send size={15} />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};