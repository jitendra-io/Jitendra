// Seeded world-space particles keep their paths when scrolling reverses.
const unit = (x) => x - Math.floor(x);
const random = (i) => unit(Math.sin(127.1 * i + 311.7) * 43758.5453);
function ramp(x) {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
}
const band = (x, a, b, c, d) =>
  ramp((x - a) / (b - a)) * ramp((d - x) / (d - c));
const particles = Array.from({ length: 520 }, (_, i) => [
  random(i),
  random(i + 521),
  random(i + 1042),
  random(i + 1563),
]);

export function climate(position, day) {
  const rain = band(position, 1.25, 2.65, 3.55, 5.15);
  const storm = band(position, 2.12, 2.95, 3.35, 4.32);
  const snow = band(position, 8.8, 9.9, 10.18, 10.92);
  const mist = Math.max(
    0.85 * ramp(1 - position / 2.5),
    0.55 * band(position, 3.6, 4.6, 5.3, 6.65),
    0.65 * band(position, 5.1, 6, 6.2, 7.2),
    0.38 * band(position, 6.4, 7.7, 8, 9.4),
    0.37 * snow,
  );
  const stars = ramp((day - 8.65) / 1.55) * ramp((position - 8.5) / 1.5);
  return { rain, storm, snow, mist, stars };
}
export function weather(ctx, width, position, day, time, animate) {
  const { rain, storm, snow, mist, stars } = climate(position, day);
  const wind = Math.sin(time * 0.61) * 0.2;
  function fog(y, near) {
    if (!mist) return;
    ctx.save();
    ctx.globalAlpha = mist * (near ? 0.42 : 0.54);
    ctx.translate(0, y);
    ctx.scale(1, 0.21);
    const tone =
      day < 2
        ? "255,231,204"
        : day < 6.9
          ? "233,247,255"
          : day < 8.7
            ? "255,191,127"
            : "172,191,244";
    const size = Math.min(470, width * 0.49);
    for (let i = 0; i < 9; i++) {
      const x =
        unit(
          i / 9 +
            time * (near ? 0.022 : 0.011) +
            position * (near ? 0.09 : 0.05),
        ) *
          (width + 2 * size) -
        size;
      const h = 170 * Math.sin(i * 4 + time * 0.31);
      const g = ctx.createRadialGradient(x, h, 0, x, h, size);
      g.addColorStop(0, "rgba(" + tone + ",.87)");
      g.addColorStop(1, "rgba(" + tone + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - size, h - size, 2 * size, 2 * size);
    }
    ctx.restore();
  }
  function sky() {
    ctx.save();
    if (rain) {
      const shade = ctx.createLinearGradient(0, 0, 0, 620);
      shade.addColorStop(0, "#293953");
      shade.addColorStop(0.6, "#58718a");
      shade.addColorStop(1, "#b5cee1");
      ctx.globalAlpha = 0.52 * rain;
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, 620);
      ctx.globalAlpha = rain * 0.28;
      for (let i = 0; i < 13; i++) {
        const x = unit(i / 13 + time * 0.012) * (width + 680) - 340;
        const y = 120 + 80 * Math.sin(i * 2.3);
        ctx.save();
        ctx.scale(1, 0.44);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 310);
        g.addColorStop(0, "#374d69");
        g.addColorStop(1, "#374d6900");
        ctx.fillStyle = g;
        ctx.fillRect(x - 310, y - 310, 620, 620);
        ctx.restore();
      }
    }
    // A single localized glow and slow decay, without full-frame flashes.
    if (storm && animate) {
      const cycle = (time + 1.2) / 8.7,
        age = unit(cycle) * 8.7;
      if (age < 1.65) {
        const seed = Math.floor(cycle) + 13;
        const x = width * (seed % 2 ? 0.88 : 0.14);
        ctx.globalAlpha = storm * band(age, 0, 0.24, 0.35, 1.65);
        const g = ctx.createRadialGradient(x, 181, 4, x, 181, 240);
        g.addColorStop(0, "#e0eaff99");
        g.addColorStop(1, "#becfff00");
        ctx.fillStyle = g;
        ctx.fillRect(x - 240, 0, 480, 425);
        ctx.strokeStyle = "#f6f7ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let j = 0; j < 23; j++) {
          const a = x + 39 * (random(seed * 45 + j) - 0.5) - j * 2.3,
            b = 82 + j * 15;
          ctx.lineTo(a, b);
          if (j === 9 || j === 15) {
            ctx.lineTo(a + 34, b + 26);
            ctx.lineTo(a + 27, b + 37);
            ctx.lineTo(a + 59, b + 62);
            ctx.moveTo(a, b);
          }
        }
        ctx.stroke();
      }
    }
    if (stars && animate) {
      const cycle = time / 4.7,
        age = unit(cycle) * 4.7;
      if (age < 1.45) {
        const k = Math.floor(cycle) + 1;
        const x =
            width * (0.52 + 0.45 * random(k)) -
            age * Math.min(324, width * 0.42),
          y = 12 + random(k + 12) * 63 + age * 133;
        ctx.globalAlpha = stars * band(age, 0, 0.18, 0.65, 1.45);
        const g = ctx.createLinearGradient(x, y, x + 117, y - 54);
        g.addColorStop(0, "#fffde4");
        g.addColorStop(1, "#8bbdff00");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 1, y - 1);
        ctx.lineTo(x + 128, y - 59);
        ctx.lineTo(x + 1, y + 1);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function precipitation() {
    if (!rain && !snow) return;
    ctx.save();
    const count = Math.min(520, Math.floor(width * 0.31));
    for (let i = 0; i < count; i++) {
      const [u, v, z, seed] = particles[i];
      if (rain) {
        const y = unit(v + time * (0.58 + z * 0.72)) * 960 - 30;
        const x = unit(u - (time * (80 + z * 95)) / width) * (width + 40) - 20;
        const len = 10 + z * 23;
        ctx.globalAlpha = rain * (0.23 + 0.38 * z);
        ctx.strokeStyle = y < 390 ? "#e7f4ff" : "#ebfaff";
        ctx.lineWidth = 0.8 + z * 0.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - len * (0.17 + 0.04 * wind), y + len);
        ctx.stroke();
      }
      if (snow && i < count * 0.78) {
        const y = unit(v + time * (0.024 + 0.075 * z)) * 920 - 10;
        const x =
          unit(
            u +
              (time * (8 + 12 * z) + 23 * Math.sin(seed * 32 + time * 0.85)) /
                width,
          ) *
            (width + 10) -
          5;
        ctx.globalAlpha = snow * (0.38 + 0.62 * seed);
        ctx.fillStyle = "#f6fcff";
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + 2.65 * z * z, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  return { sky, fog, precipitation };
}
