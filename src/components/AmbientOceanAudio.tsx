import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export const AmbientOceanAudio: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const playDroplet = (ctx: AudioContext) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.14);
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  };

  const toggleAudio = async () => {
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();

      // Generate 3 seconds of soft brown-ish noise for underwater ambience
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.4;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      // Slow LFO to mimic gentle ocean swells
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain).connect(filter.frequency);

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      noise.connect(filter).connect(masterGain).connect(ctx.destination);
      noise.start();
      lfo.start();

      ctxRef.current = ctx;
      gainRef.current = masterGain;
    }

    const ctx = ctxRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain) return;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const next = !enabled;
    setEnabled(next);

    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.exponentialRampToValueAtTime(next ? 0.14 : 0.0001, now + 0.6);

    if (next) playDroplet(ctx);
  };

  useEffect(() => {
    return () => {
      ctxRef.current?.close();
    };
  }, []);

  return (
    <button
      className={`glass-icon-btn audio-btn ${enabled ? 'playing' : ''}`}
      onClick={toggleAudio}
      aria-label={enabled ? 'Mute studio ambience' : 'Play studio ambience'}
      title={enabled ? 'Studio ambience: ON' : 'Studio ambience: OFF'}
    >
      {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
};