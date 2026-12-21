import { climate } from "./weather";
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp = (x) => Math.max(0, Math.min(1, x));
const hill = (x, center, radius) =>
  Math.cos((Math.min(1, Math.abs(x - center) / radius) * Math.PI) / 2) ** 2;

// Six independent buses fade towards the same coordinates as the landscape.
export function levels(position, day) {
  const { rain, storm, snow } = climate(position, day);
  const dusk = clamp((day - 6.8) / 1.8);
  return {
    birds:
      (1 - dusk) *
      (1 - 0.96 * rain) *
      (0.25 + 0.75 * hill(day, 0, 3) + 0.54 * hill(position, 6, 2)),
    wind: 0.33 + 0.26 * rain + 0.39 * hill(position, 7, 2) + 0.41 * snow,
    rain,
    thunder: storm,
    surf: Math.max(0.32 * hill(position, 2, 1.2), hill(position, 4.7, 1.8)),
    crickets:
      dusk * (1 - 0.92 * snow) * (0.66 + 0.32 * hill(position, 8.5, 1.5)),
  };
}
export function ambience() {
  const ctx = new AudioContext();
  const master = ctx.createGain(),
    limiter = ctx.createDynamicsCompressor();
  master.gain.value = 0;
  limiter.threshold.value = -14;
  limiter.knee.value = 10;
  limiter.ratio.value = 5;
  master.connect(limiter).connect(ctx.destination);
  const buses = {};
  let target = {},
    nextBird = 0,
    nextCricket = 0,
    volume = 0.36,
    on = false,
    fadeTimer;
  for (const key of Object.keys(levels(0, 0))) {
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.connect(master);
    buses[key] = bus;
  }
  const noise = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = rnd(-1, 1);
  function gain(value) {
    const g = ctx.createGain();
    g.gain.value = value;
    return g;
  }
  function panner(value) {
    const p = ctx.createStereoPanner();
    p.pan.value = value;
    return p;
  }
  function filter(type, hz, q = 0.65) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    return f;
  }
  function hiss() {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    return s;
  }
  function modulate(param, hz, depth) {
    const osc = ctx.createOscillator();
    osc.frequency.value = hz;
    osc.connect(gain(depth)).connect(param);
    osc.start();
  }
  function bed(key, pan, cutoff, level, rate, depth, high) {
    const src = hiss(),
      low = filter("lowpass", cutoff),
      amp = gain(level);
    src.playbackRate.value = rnd(0.91, 1.08);
    src
      .connect(filter("highpass", high))
      .connect(low)
      .connect(amp)
      .connect(panner(pan))
      .connect(buses[key]);
    modulate(amp.gain, rate, level * depth);
    modulate(low.frequency, rate * 0.87, cutoff * 0.35);
    src.start(0, rnd(0, 7));
  }
  for (const side of [-1, 1]) {
    bed("wind", side * 0.75, 440, 0.62, side < 0 ? 0.086 : 0.124, 0.58, 80);
    bed("rain", side * 0.84, 6200, 0.145, 0.16 + side * 0.024, 0.18, 700);
    bed("rain", side * 0.5, 1250, 0.24, 0.12 + side * 0.03, 0.15, 130);
    bed("surf", side * 0.65, 1050, 0.44, 0.105 + side * 0.009, 0.93, 68);
    bed("surf", side * 0.82, 4100, 0.095, 0.106 + side * 0.009, 0.96, 960);
  }
  function chirp(bus, at, seconds, from, to, level, pan, bend) {
    const o = ctx.createOscillator(),
      a = gain(0);
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(bend, at + seconds * 0.54);
    o.frequency.exponentialRampToValueAtTime(to, at + seconds);
    a.gain.setValueAtTime(0, at);
    a.gain.linearRampToValueAtTime(level, at + seconds * 0.14);
    a.gain.exponentialRampToValueAtTime(0.00005, at + seconds);
    o.connect(a).connect(panner(pan)).connect(buses[bus]);
    o.start(at);
    o.stop(at + seconds + 0.01);
  }
  function calls() {
    if (!on || document.hidden || ctx.state !== "running") return;
    const t = ctx.currentTime + 0.04;
    if (target.birds > 0.06 && t >= nextBird) {
      const f = rnd(1570, 2580),
        pan = rnd(-0.86, 0.86),
        count = Math.floor(rnd(2, 6));
      for (let i = 0; i < count; i++) {
        const a = f * rnd(0.9, 1.15);
        chirp(
          "birds",
          t + i * 0.155,
          rnd(0.105, 0.205),
          a,
          a * rnd(0.78, 1.1),
          rnd(0.037, 0.067),
          pan,
          a * rnd(1.16, 1.53),
        );
      }
      nextBird = t + rnd(2, 5.1);
    }
    if (target.crickets > 0.035 && t >= nextCricket) {
      const pan = rnd(-0.95, 0.95),
        f = pan < 0 ? 3980 : 4520;
      for (let i = 0; i < 5; i++)
        chirp(
          "crickets",
          t + i * 0.046,
          0.038,
          f,
          f * 0.99,
          0.026,
          pan,
          f * 1.035,
        );
      nextCricket = t + rnd(0.34, 0.86);
    }
  }
  setInterval(calls, 130);
  function thunder() {
    if (!on || document.hidden || target.thunder < 0.06) return;
    const t = ctx.currentTime + 0.85;
    for (let i = 0; i < 4; i++) {
      const at = t + [0, 0.24, 0.81, 1.4][i],
        src = hiss(),
        amp = gain(0);
      const low = filter("lowpass", i === 0 ? 405 : 175, 1.3);
      low.frequency.exponentialRampToValueAtTime(76, at + 2.6);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(i === 0 ? 1.3 : 0.89, at + 0.12);
      amp.gain.exponentialRampToValueAtTime(0.001, at + 3.9);
      src
        .connect(filter("highpass", 43))
        .connect(low)
        .connect(amp)
        .connect(panner(-0.55 + i * 0.32))
        .connect(buses.thunder);
      src.start(at, rnd(0, 3));
      src.stop(at + 4);
    }
  }
  // Use one continuous filtered source for pointer wind, independent of event rate.
  const breeze = hiss(),
    air = filter("lowpass", 400),
    strength = gain(0),
    direction = panner(0);
  breeze
    .connect(filter("highpass", 105))
    .connect(air)
    .connect(strength)
    .connect(direction)
    .connect(master);
  breeze.start(0, 2);
  const last = { wings: -1, splash: -1, gust: -1 };
  function burst(at, length, peak, high, low, pan, attack) {
    const source = hiss(),
      env = gain(0),
      tone = filter("lowpass", low);
    tone.frequency.setValueAtTime(low, at);
    tone.frequency.exponentialRampToValueAtTime(low * 0.44, at + length);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source
      .connect(filter("highpass", high))
      .connect(tone)
      .connect(env)
      .connect(panner(pan))
      .connect(master);
    source.start(at, rnd(0, 6));
    source.stop(at + length + 0.01);
  }
  function effect({ kind, pan, amount }) {
    if (!on || !volume || document.hidden || ctx.state !== "running") return;
    const now = ctx.currentTime;
    if (now - last[kind] < { wings: 0.38, splash: 0.12, gust: 0.018 }[kind])
      return;
    last[kind] = now;
    if (kind === "gust") {
      direction.pan.setTargetAtTime(pan * 0.67, now, 0.1);
      air.frequency.setTargetAtTime(390 + amount * 640, now, 0.08);
      strength.gain.cancelScheduledValues(now);
      strength.gain.setTargetAtTime(0.32 * amount, now, 0.055);
      strength.gain.setTargetAtTime(0, now + 0.075, 0.21);
    } else if (kind === "wings") {
      // Group nearby birds into a single receding sequence of paired wingbeats.
      for (let i = 0; i < 5; i++) {
        const at = now + i * 0.142 + i * i * 0.004,
          level = 0.44 * 0.78 ** i;
        const side = Math.max(-1, Math.min(1, pan * 0.72 + amount * i * 0.09));
        burst(at, 0.12, level, 135, rnd(950, 1470), side, 0.026);
        burst(at + 0.055, 0.087, level * 0.37, 540, 3100, side, 0.014);
      }
    } else if (kind === "splash") {
      burst(now, 0.42, 0.64 * amount, 94, 980, pan, 0.012);
      burst(now + 0.012, 0.49, 0.25 * amount, 640, 5700, pan, 0.036);
      for (let i = 0; i < 8; i++) {
        const at = now + 0.04 + i * 0.047 + rnd(0, 0.032),
          f = rnd(390, 1520),
          drop = ctx.createOscillator(),
          env = gain(0);
        drop.frequency.setValueAtTime(f, at);
        drop.frequency.exponentialRampToValueAtTime(f * 1.63, at + 0.071);
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(
          amount * 0.067 * (1 - i * 0.09),
          at + 0.003,
        );
        env.gain.exponentialRampToValueAtTime(0.0001, at + 0.105);
        drop
          .connect(env)
          .connect(panner(pan * 0.86 + rnd(-0.12, 0.12)))
          .connect(master);
        drop.start(at);
        drop.stop(at + 0.11);
      }
    }
  }
  function mix(pos, day) {
    const next = levels(pos, day);
    for (const key in next) {
      if (Math.abs((target[key] ?? -1) - next[key]) < 0.001) continue;
      buses[key].gain.setTargetAtTime(next[key], ctx.currentTime, 0.48);
      target[key] = next[key];
    }
  }
  function power() {
    clearTimeout(fadeTimer);
    if (on && !document.hidden) {
      ctx.resume().catch(() => {});
      master.gain.setTargetAtTime(volume, ctx.currentTime, 0.16);
    } else {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.035);
      fadeTimer = setTimeout(() => ctx.suspend(), 220);
    }
  }
  document.addEventListener("visibilitychange", power);
  return {
    mix,
    thunder,
    effect,
    setVolume(v) {
      volume = v;
      power();
    },
    enable(v) {
      on = v;
      power();
    },
  };
}
