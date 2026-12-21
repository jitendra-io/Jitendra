import { interactions } from "./interactions";
import { weather } from "./weather";
// Continuous world coordinates. Each stop has a sky, horizon, distant rock,
// middle ground, foreground and sun height. Terrain moves at three speeds.
const stops = [
  "d5a8bd ffc577 c28c91 765775 342d51 426",
  "ffc9a4 fff1ae c79994 738e91 2b4b5c 321",
  "a3d9fa fff1ce 9eb7ce 538faf 214c6e 235",
  "83cbfa e0f6ff 8ab1ce 497dab 213f67 159",
  "69bcfa d4f5ff 88b8cc 488cb0 1a4263 132",
  "82c9ee fff3cd 86b7bd 448e9a 244a5d 174",
  "b2d4f3 ffdfa2 b59dab 597e97 253c60 244",
  "ffc298 ffda77 e79972 98617a 513354 302",
  "b477a8 ff905d b55d63 79405d 392845 401",
  "483c81 fa8882 874d7d 4b396f 211d48 695",
  "172959 705799 494579 2b345b 121938 805",
  "060f29 253b72 22345a 13254a 080e24 880",
].map((row) =>
  row
    .split(" ")
    .map((v, i) => (i === 5 ? +v : v.match(/../g).map((n) => parseInt(n, 16)))),
);
const { sin, cos, PI, floor } = Math;
const noise = (n) => {
  let v = sin(n * 53.31) * 4321.78;
  return v - floor(v);
};
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
export function panorama(host) {
  const { eye, pond, flee, update } = interactions(host);
  const canvas = document.createElement("canvas");
  canvas.id = "horizon";
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  const c = canvas.getContext("2d", { alpha: false });
  function path(points, fill, stroke, w = 2) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function dot(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fill();
  }
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  const light = "#ffe7a4",
    snow = "#fffae7";
  function landmark(i, t, ink) {
    const line = (p, w = 4, color = ink) => path(p, null, color, w);
    const post = (x, h) => rect(x - 3, -h, 6, h, ink);
    // Tracks extend into solid terrain. Wrap vehicles only behind the banks.
    function bank(x, side, level, portal = false) {
      c.save();
      c.translate(x, level);
      c.scale(side, 1);
      path(
        [
          -68, 520, -42, 198, -18, 80, 0, 0, 0, -76, 37, -118, 68, -105, 112,
          -153, 167, -88, 235, -50, 324, 520,
        ],
        ink,
      );
      path(
        [
          0, -76, 37, -118, 68, -105, 112, -153, 167, -88, 110, -123, 68, -80,
          36, -96,
        ],
        "#ffffff26",
      );
      if (portal) {
        rect(0, -72, 33, 88, "#0d172b");
        line([0, 13, 0, -73, 35, -73, 35, 13], 6, "#77829a");
        dot(21, -57, 3, light);
      }
      c.restore();
    }
    switch (i) {
      case 1: // Balloon valley
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(
            -j * 112 + 17 * sin(time * 0.4 + j),
            -305 + sin(5 * t + j + time * (0.73 - j * 0.07)) * 36 + j * 58,
          );
          c.rotate(0.04 * sin(time * 0.72 + j));
          c.scale(1 - j * 0.24, 1 - j * 0.24);
          line([-17, 51, -9, 81, 9, 81, 17, 51], 2);
          rect(-12, 76, 24, 16, ink);
          for (let k = 0; k < 3; k++) {
            c.beginPath();
            c.moveTo(0, 67);
            let r = 90 - k * 32;
            c.bezierCurveTo(-r, 6, -r, -72, 0, -72);
            c.bezierCurveTo(r, -72, r, 6, 0, 67);
            c.fillStyle = ["#e9623d", light, "#ef784b"][k];
            c.fill();
          }
          c.restore();
        }
        break;
      case 2: {
        // Cables terminate at anchors on the river banks.
        const sag = (x) =>
          x < -400
            ? -236 + 198 * ((x + 400) / 278) ** 2
            : x > 0
              ? -236 + 198 * (x / 278) ** 2
              : -236 + 165 * (1 - ((x + 200) / 200) ** 2);
        for (const x of [-400, 0]) {
          rect(x - 10, -240, 20, 760, ink);
          rect(x - 17, -245, 34, 8, ink);
          rect(x - 18, 0, 36, 14, ink);
        }
        for (let x = -678; x < 278; x += 12) {
          const next = Math.min(278, x + 12);
          line([x, sag(x), x, -28], 1.6);
          line([x, sag(x), next, sag(next)], 4);
        }
        rect(-742, -32, 1084, 17, ink);
        for (let k = 0; k < 7; k++) {
          const u = ((k * 153 + time * 76) % 1071) - 750;
          rect(u, -44, 26, 12, k % 2 ? light : "#e75c38");
          rect(u + 6, -50, 13, 7, snow);
          dot(u + 24, -38, 3, snow);
        }
        bank(-675, -1, -32);
        bank(275, 1, -32);
        break;
      }
      case 3: // City
        for (let j = -12; j < 6; j++) {
          let h = 80 + noise(j + 31) * 234,
            x = j * 54;
          rect(x, -h, 52, h, ink);
          rect(x + 24, -h - 32, 3, 34, ink);
          dot(x + 25, -h - 32, 2.4 + sin(time * 3 + j), "#ff8268");
          for (let y = 14; y < h; y += 16)
            for (let k = 6; k < 46; k += 12)
              if (
                noise(j * 234 + y * k) >
                0.54 + 0.09 * sin(time * 0.94 + j * y + k)
              )
                rect(x + k, y - h, 5, 7, light);
        }
        break;
      case 4: // Lighthouse
        path([-44, 0, -23, -202, 23, -202, 44, 0], snow);
        for (let k = 0; k < 3; k++) {
          let y = -48 - k * 57,
            w = 44 + y * 0.105;
          path([-w, y, w, y, w + 3, y + 29, -w - 3, y + 29], "#d85341");
        }
        rect(-32, -253, 64, 52, ink);
        rect(-24, -246, 48, 32, light);
        path([-43, -254, 0, -292, 43, -254], ink);
        path(
          [
            -24,
            -246,
            -700,
            -350 + 170 * sin(time * 0.96 + t),
            -700,
            -130 + 170 * sin(time * 0.96 + t),
            -24,
            -214,
          ],
          "#fff7bb66",
        );
        break;
      case 5: // Sailboats
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(
            -j * 193 + 78 * sin(time * 0.19 + j),
            38 + j * 24 + 4 * sin(time * 1.8 + j),
          );
          c.rotate(0.045 * sin(time * 1.8 + j));
          c.scale(1 - j * 0.26, 1 - j * 0.26);
          line([0, 0, 0, -176]);
          path([-6, -168, -6, -15, -88, -15], snow);
          path([7, -139, 75, -15, 7, -15], light);
          path([-98, -4, 92, -4, 60, 20, -76, 20], ink);
          c.restore();
        }
        break;
      case 6: // Mountain hut
        for (let k = 0; k < 10; k++) {
          const f = (time * 0.21 + k * 0.1) % 1;
          c.save();
          c.globalAlpha *= 0.56 * (1 - f);
          dot(
            44 + f * 72 + sin(10 * f - time) * 9,
            -134 - f * 155,
            6 + f * 17,
            snow,
          );
          c.restore();
        }
        rect(-72, -79, 144, 86, ink);
        rect(35, -133, 18, 63, ink);
        path([-96, -72, 0, -149, 96, -72], "#bd543e");
        path([-96, -72, 0, -149, 96, -72], null, snow, 8);
        for (let j = -1; j <= 1; j++) rect(42 * j - 11, -55, 22, 30, light);
        break;
      case 7: // Wind farm
        for (let j = 0; j < 4; j++) {
          c.save();
          c.translate(-j * 150, 0);
          let h = 258 - j * 38;
          path([-9, 0, 9, 0, 3, -h, -3, -h], snow);
          c.translate(0, -h);
          c.rotate(t * 4 + j + time * (1.16 - j * 0.09));
          for (let k = 0; k < 3; k++) {
            c.rotate((2 * PI) / 3);
            path([0, 0, 10, 28, 0, h * 0.44, -4, 25], snow);
          }
          dot(0, 0, 9, ink);
          c.restore();
        }
        break;
      case 8: // Red rock mesas
        for (let k = 0; k < 5; k++) {
          const a = time * 0.42 + k * 0.6,
            x = -50 + 122 * sin(a),
            y = -320 - k * 17 + 24 * cos(a),
            wing = 10 + 5 * sin(3 * time + k);
          const m = c.getTransform(),
            d = canvas.width / host.clientWidth;
          const [dx, dy] = flee(
            "mesa" + k,
            (x * m.a + m.e) / d,
            (y * m.d + m.f) / d,
            k,
          );
          c.save();
          c.translate((dx * d) / m.a, (dy * d) / m.d);
          line([x - 16, y - wing, x, y, x + 16, y - wing], 3);
          c.restore();
        }
        for (let j = 0; j < 4; j++) {
          let x = -j * 138,
            h = [242, 167, 113, 195][j];
          path(
            [
              x - 98,
              12,
              x - 48,
              -h * 0.53,
              x - 36,
              -h,
              x + 31,
              -h,
              x + 49,
              -h * 0.4,
              x + 112,
              12,
            ],
            ink,
          );
          path(
            [
              x - 98,
              12,
              x - 48,
              -h * 0.53,
              x - 36,
              -h,
              x - 10,
              -h,
              x - 23,
              -h * 0.33,
              x - 13,
              12,
            ],
            "#ef9561",
          );
        }
        break;
      case 9: {
        // The train enters and leaves via paired rock tunnels.
        const left = -900,
          right = 300,
          deck = -104;
        rect(left - 90, deck, 1380, 22, ink);
        rect(left - 90, deck, 1380, 4, "#788198");
        for (let x = left + 60; x < right; x += 108) {
          rect(x - 8, deck + 16, 16, 610, ink);
          path(
            [
              x - 34,
              deck + 20,
              x + 34,
              deck + 20,
              x + 7,
              deck + 49,
              x - 7,
              deck + 49,
            ],
            ink,
          );
        }
        // A periodic consist has no visible reset, even mid-scroll.
        const pitch = 1900,
          lead = (time * 112 + 955) % pitch;
        for (let loop = -1; loop <= 1; loop++) {
          for (let k = 0; k < 6; k++) {
            const x = left + lead + loop * pitch - k * 96;
            if (x + 96 < left - 8 || x > right + 8) continue;
            rect(x, -115, 94, 5, ink);
            for (const wheel of [14, 76]) dot(x + wheel, -110, 6, ink);
            rect(x, -154, 90, 39, "#bb493b");
            rect(x, -157, 90, 4, "#ded7c8");
            rect(x, -121, 90, 3, "#ec9672");
            for (let q = 9; q < 79; q += 18) rect(x + q, -146, 12, 15, light);
            if (!k) dot(x + 87, -125, 3, snow);
          }
        }
        bank(left, -1, deck, true);
        bank(right, 1, deck, true);
        break;
      }
      case 10: {
        const cable = (x) => -300 - 0.3 * x;
        const start = -960,
          end = 320;
        line([start, cable(start), end, cable(end)], 4);
        post(0, 306);
        rect(-23, -12, 46, 15, ink);
        for (let k = 0; k < 4; k++) {
          const x = end - ((k * 320 + time * 43 + 100) % 1280),
            y = cable(x);
          line([x, y, x, y + 34]);
          rect(x - 40, y + 33, 80, 60, "#cf5037");
          rect(x - 32, y + 42, 64, 27, ink);
          rect(x - 2, y + 42, 4, 27, snow);
        }
        // Both stations cover the full cabin at its turnaround point.
        for (const x of [start, end]) {
          const y = cable(x);
          path(
            [x - 290, 580, x - 68, y + 92, x + 65, y + 92, x + 290, 580],
            ink,
          );
          rect(x - 68, y - 24, 136, 126, ink);
          rect(x - 78, y - 31, 156, 9, snow);
          for (let k = -2; k <= 2; k++)
            rect(x + k * 23 - 7, y + 18, 14, 24, light);
          rect(x - 71, y + 70, 142, 6, "#ce5948");
        }
        break;
      }
      case 11: // Observatory
        dot(0, -80, 92, ink);
        rect(-102, -80, 204, 98, ink);
        line([-99, -78, 99, -78], 6, light);
        c.save();
        c.translate(0, -116);
        c.rotate(-0.74 + 0.21 * sin(time * 0.32));
        rect(0, -14, 155, 28, ink);
        rect(147, -23, 22, 46, ink);
        rect(158, -23, 4, 46, light);
        c.restore();
        for (let x = -72; x < 90; x += 34) rect(x, -56, 15, 28, light);
    }
  }
  let previous = "";
  function draw(position, drift) {
    const w = host.clientWidth,
      h = host.clientHeight,
      d = Math.min(1.5, devicePixelRatio);
    let key = [
      w,
      h,
      enabled,
      phase.toFixed(4),
      position.toFixed(4),
      drift.toFixed(3),
      time,
    ].join("/");
    if (key === previous) return;
    previous = key;
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const W = (900 * w) / h;
    c.setTransform(canvas.width / W, 0, 0, canvas.height / 900, 0, 0);
    const n = Math.min(10, floor(phase)),
      p = smooth(phase - n);
    const [sky, haze, far, mid, ink, y] = stops[n].map((a, i) =>
      i === 5
        ? mix(a, stops[n + 1][i], p)
        : "rgb(" +
          a.map((v, j) => Math.round(mix(v, stops[n + 1][i][j], p))).join(",") +
          ")",
    );
    const grad = c.createLinearGradient(0, 0, 0, 610);
    grad.addColorStop(0, sky);
    grad.addColorStop(1, haze);
    rect(0, 0, W, 900, grad);
    const night = smooth(clamp((phase - 8.1) / 2.1));
    const x = -eye.x * 4 + W * (0.735 + 0.18 * smooth(clamp(phase / 7)));
    function glow(cx, cy, r, color) {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + "00");
      rect(cx - r, cy - r, r * 2, r * 2, g);
    }
    c.globalAlpha = 1 - night;
    glow(x, y, 325, "#ffdb86cc");
    dot(x, y, 128, "#ffedba40");
    dot(x, y, 94, "#fff5cf");
    c.globalAlpha = night;
    for (let i = 0; i < 320; i++) {
      const sx = noise(i) * W,
        sy = noise(i + 99) * 540;
      const size =
        (0.4 + noise(i + 41) * 1.25) *
        (1 + 0.54 * sin(i * 12 + time * (1 + noise(i) * 2)));
      dot(sx, sy, size, snow);
      if (i % 17 === 0) {
        rect(sx - size * 3, sy - 0.45, size * 6, 0.9, snow);
        rect(sx - 0.45, sy - size * 3, 0.9, size * 6, snow);
      }
    }
    const mx = -eye.x * 4 + W * (0.86 - 0.1 * night),
      my = 440 - 306 * night;
    glow(mx, my, 174, "#91bfff77");
    dot(mx, my, 53, "#ebf4ff");
    for (let i = 0; i < 9; i++)
      dot(
        mx + cos(i * 5) * 34,
        my + sin(i * 5) * 33,
        3 + noise(i) * 6,
        "#abc7e44d",
      );
    c.globalAlpha = 1 - night * 0.91;
    const span = Math.max(710, W * 0.93);
    for (let j = 0; j < 16; j++) {
      let u =
          (((noise(j) * 2 -
            drift * 0.055 +
            4 +
            ((time * (0.006 + noise(j + 51) * 0.008)) % 2)) %
            2) -
            0.5) *
          W,
        v = 96 + noise(j + 23) * 255;
      u += eye.wind * 54;
      path([u - 110, v, u - 20, v - 9, u + 26, v - 6, u + 136, v], "#fff8ef77");
    }
    c.globalAlpha = 1;
    const atmosphere = weather(c, W, position, phase, time, enabled);
    atmosphere.sky();
    const water = Math.max(
      ...[2, 4, 5, 9].map((i) => smooth(clamp(1 - Math.abs(i - position)))),
    );
    function terrain(layer, X) {
      const z =
        X +
        eye.x * [5, 10, 14, 24][layer] +
        position * span * [0.18, 0.42, 1, 1.34][layer];
      const step = [128, 94, 76, 58][layer];
      const a = floor(z / step),
        r = z / step - a;
      const rough = mix(noise(a + 13), noise(a + 14), r);
      return (
        [360, 500, 602, 786][layer] -
        eye.y * [3, 5, 7, 11][layer] +
        rough * [196, 87, 72, 79][layer] +
        sin(z / 47) * 9 +
        noise(floor(z / 4)) * 5
      );
    }
    function ridge(l, col) {
      let points = [-5, 910];
      for (let u = -5; u < W + 7; u += 5) points.push(u, terrain(l, u));
      points.push(W + 8, 910);
      path(points, col);
    }
    ridge(0, far);
    atmosphere.fog(505, false);
    ridge(1, mid);
    const base = (W < 650 ? 555 : 598) - eye.y * 7;
    if (water > 0) {
      c.globalAlpha = water;
      rect(0, base, W, 310, mid);
      for (let j = 1; j < 112; j++)
        rect(
          noise(j + 30) * W + 12 * sin(time + j),
          base + noise(j) * 235,
          noise(j + 14) * 91,
          2,
          "#ffffff55",
        );
      for (let j = 0; j < 28; j++)
        rect(
          x - 60 + noise(j) * 81 + 8 * sin(time * 1.8 + j),
          base + j * 6,
          noise(99 + j) * 98,
          3,
          "#ffdfa977",
        );
      c.globalAlpha = 1;
    }
    c.globalAlpha = 1 - water;
    ridge(2, mid);
    c.globalAlpha = 1;
    pond(c, water, base, (x) => terrain(3, x), span);
    for (let i = Math.max(1, n - 1); i <= Math.min(11, n + 2); i++) {
      let u =
        -eye.x * 14 + W * (W < 650 ? 0.79 : 0.906) + (i - position) * span;
      if (u < -700 || u > W + 1450) continue;
      c.save();
      c.globalAlpha = 1 - smooth(clamp((Math.abs(i - position) - 0.72) / 0.28));
      if (c.globalAlpha === 0) {
        c.restore();
        continue;
      }
      c.translate(u, base);
      const scale = Math.min(1, W / 950 + 0.13);
      c.scale(scale, scale);
      if ([3, 4, 6, 7, 8, 10, 11].includes(i)) {
        const left = { 3: -664, 7: -482, 8: -530 }[i] ?? -108;
        const right = i === 3 ? 344 : 110;
        const footing = [
          left - 325,
          650,
          left - 158,
          134,
          left - 91,
          82,
          left - 42,
          22,
        ];
        for (let q = 0; q <= 32; q++) {
          const px = left + ((right - left) * q) / 32;
          footing.push(
            px,
            -2 - 5 * noise(q + 41) - 6 * Math.sin(q * 0.44) ** 2,
          );
        }
        footing.push(right + 75, 45, right + 138, 135, right + 360, 650);
        c.save();
        c.globalAlpha *= i === 4 ? 0.95 : 0.54;
        path(footing, ink);
        c.restore();
      }
      landmark(i, position - i + (i === 7 || i === 1 ? drift * 0.12 : 0), ink);
      c.restore();
    }

    c.globalAlpha = 1;
    atmosphere.fog(696, true);
    ridge(3, ink);
    const shift = position * span * 1.34 + eye.x * 24;
    for (let j = floor(shift / 16); j < (shift + W) / 16 + 1; j++) {
      const u = j * 16 - shift,
        v = terrain(3, u) + 24,
        size =
          (40 + noise(j + 99) * 138) *
          (1 - water * 0.85) *
          (1 - 0.84 * clamp(1 - Math.abs(position - 8)));
      for (let k = 0; k < 3; k++) {
        let a = v - k * size * 0.2,
          r = size * (0.22 - k * 0.036);
        path(
          [u - r, a, u + eye.wind * size * 0.085, a - size * 0.62, u + r, a],
          ink,
        );
      }
    }
    atmosphere.precipitation();
  }
  // Keep a separate clock so pausing or changing tabs never jumps the scene.
  let time = 0,
    last = 0,
    frame = 0,
    position = 0,
    drift = 0,
    phase = 0,
    enabled = false;
  function tick(now) {
    frame = 0;
    if (!enabled || document.hidden || position === 0) {
      last = 0;
      return;
    }
    if (!last) last = now;
    if (now - last >= 32) {
      const before = time;
      time += Math.min(0.1, (now - last) / 1000);
      if (Math.floor((before + 1.2) / 8.7) !== Math.floor((time + 1.2) / 8.7))
        host.dispatchEvent(new Event("lightning"));
      last = now;
      draw(position, drift);
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (document.hidden || !enabled || position === 0) {
      cancelAnimationFrame(frame);
      frame = last = 0;
    } else if (!frame) frame = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", schedule);
  return (p, d, animate, day) => {
    phase = day;
    position = p;
    drift = d;
    enabled = animate;
    update(p, animate);
    if (p > 0) draw(p, d);
    schedule();
  };
}
