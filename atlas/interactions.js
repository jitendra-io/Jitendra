import { gust } from "./mobile";
// The landscape stays pointer-transparent. Observe input without taking capture
// or cancelling browser gestures, then convert screen points into scene units.
export function interactions(host) {
  const birds = [...host.querySelectorAll("#birds path")];
  const blocked =
    "button,a,input,textarea,select,label,pre,canvas,dialog,nav,form,article,[contenteditable]";
  const eye = { x: 0, y: 0, wind: 0 };
  let targetX = 0,
    targetY = 0,
    frame = 0,
    enabled = false,
    position = 0,
    pointer = null,
    down = null,
    probe = null;
  const waves = [],
    flights = new Map();
  let swipe = null,
    touchTimer,
    gustTimer;
  host.addEventListener("tilt", ({ detail }) => {
    if (!enabled) return;
    targetX = detail.x;
    targetY = detail.y;
    request();
  });
  // Touch events keep reporting horizontal travel even after pointercancel.
  // Never preventDefault: browser scrolling, zoom and history gestures stay native.
  const controls =
    "a,input,textarea,select,button,canvas,pre,dialog,nav,form,[contenteditable]";
  window.addEventListener(
    "touchstart",
    (e) => {
      swipe = null;
      if (!enabled || e.touches.length !== 1 || e.target.closest(controls))
        return;
      const t = e.touches[0];
      swipe = { x: t.clientX, y: t.clientY, at: performance.now() };
    },
    { passive: true },
  );
  function track(t) {
    if (!swipe || !enabled || !t) return;
    const dx = t.clientX - swipe.x,
      dy = t.clientY - swipe.y,
      dt = performance.now() - swipe.at;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 14) {
      swipe = null;
      return;
    }
    if (Math.abs(dx) < 34 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
    const power = Math.min(
      1,
      Math.max(0.25, Math.abs(dx) / Math.max(20, dt) / 0.85),
    );
    gust(swipe.x, swipe.y, dx, dy, power);
    cue("gust", t.clientX, power);
    host.style.setProperty("--sway", Math.sign(dx) * power);
    clearTimeout(gustTimer);
    gustTimer = setTimeout(() => host.style.setProperty("--sway", 0), 310);
    eye.wind = Math.sign(dx) * power;
    request();
    swipe = null;
  }
  window.addEventListener("touchmove", (e) => track(e.touches[0]), {
    passive: true,
  });
  window.addEventListener(
    "touchend",
    (e) => {
      track(e.changedTouches[0]);
      swipe = null;
    },
    { passive: true },
  );
  window.addEventListener("touchcancel", () => (swipe = null), {
    passive: true,
  });
  function animate() {
    frame = 0;
    if (!enabled) return;
    eye.wind *= 0.94;
    if (Math.abs(eye.wind) < 0.002) eye.wind = 0;
    eye.x += (targetX - eye.x) * 0.135;
    eye.y += (targetY - eye.y) * 0.135;
    const moving =
      Math.abs(targetX - eye.x) + Math.abs(targetY - eye.y) > 0.002;
    if (!moving) {
      eye.x = targetX;
      eye.y = targetY;
    }
    if (position < 0.64) {
      host.style.setProperty("--eye-x", eye.x);
      host.style.setProperty("--eye-y", eye.y);
      if (pointer || flights.size)
        birds
          .map((bird) => bird.getBoundingClientRect())
          .forEach((box, i) => {
            const bird = birds[i];
            const [x, y] = flee(
              "home" + i,
              box.x + box.width / 2,
              box.y + box.height / 2,
              i,
            );
            bird.style.translate = x + "px " + y + "px";
          });
    }
    if (
      moving ||
      eye.wind ||
      (position < 0.64 &&
        [...flights.keys()].some((id) => id.startsWith("home")))
    )
      frame = requestAnimationFrame(animate);
  }
  function request() {
    if (!frame && enabled) frame = requestAnimationFrame(animate);
  }
  function cue(kind, x, amount) {
    host.dispatchEvent(
      new CustomEvent("landscape-sound", {
        detail: {
          kind,
          pan: Math.max(-1, Math.min(1, (2 * x) / innerWidth - 1)),
          amount,
        },
      }),
    );
  }
  function flee(id, x, y, i) {
    if (!enabled) return [0, 0];
    const now = performance.now();
    let flight = flights.get(id);
    if (!flight && pointer && Math.hypot(pointer.x - x, pointer.y - y) < 88) {
      const direction =
        x > innerWidth - 110 ? -1 : x < 110 ? 1 : x < pointer.x ? -1 : 1;
      flight = {
        start: now,
        x: direction * (82 + 17 * i),
        y: -Math.min(y * 0.8, 70 + 13 * (i % 4)),
      };
      flights.set(id, flight);
      cue("wings", x, direction);
    }
    if (!flight) return [0, 0];
    const age = (now - flight.start) / 1000;
    if (age > 3.6) {
      flights.delete(id);
      return [0, 0];
    }
    const rise = 1 - (1 - Math.min(1, age / 0.76)) ** 3;
    const drift =
      (1 + Math.cos(Math.PI * Math.min(1, Math.max(0, (age - 1.14) / 2.46)))) /
      2;
    return [rise * drift * flight.x, rise * drift * flight.y];
  }
  function move(e) {
    if (
      !enabled ||
      e.pointerType === "touch" ||
      document.querySelector("dialog[open]")
    )
      return;
    targetX = (2 * e.clientX) / innerWidth - 1;
    targetY = (2 * e.clientY) / innerHeight - 1;
    const now = performance.now(),
      dt = pointer ? now - pointer.at : Infinity;
    if (dt < 140 && !e.target.closest(blocked)) {
      const speed =
        Math.hypot(pointer.x - e.clientX, pointer.y - e.clientY) /
        Math.max(5, dt);
      if (speed > 0.04) cue("gust", e.clientX, Math.min(1, speed / 1.65));
    }
    pointer = { x: e.clientX, y: e.clientY, at: now };
    request();
  }
  function reset() {
    pointer = null;
    down = null;
    targetX = targetY = 0;
    request();
  }
  window.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") reset();
  });
  window.addEventListener("blur", reset);
  window.addEventListener(
    "pointerdown",
    (e) => {
      down =
        enabled &&
        e.button === 0 &&
        !e.target.closest(e.pointerType === "touch" ? controls : blocked)
          ? e
          : null;
    },
    { passive: true },
  );
  window.addEventListener("pointercancel", () => (down = null));
  window.addEventListener(
    "pointerup",
    (e) => {
      if (!down || e.pointerId !== down.pointerId) return;
      const distance = Math.hypot(
        e.clientX - down.clientX,
        e.clientY - down.clientY,
      );
      down = null;
      if (
        enabled &&
        distance <= 8 &&
        e.pointerType === "touch" &&
        !e.target.closest(controls)
      ) {
        pointer = {
          x: e.clientX,
          y: e.clientY,
          at: performance.now(),
          touch: true,
        };
        request();
        clearTimeout(touchTimer);
        touchTimer = setTimeout(() => {
          if (pointer?.touch) pointer = null;
        }, 230);
      }
      if (!enabled || distance > 8 || e.target.closest(blocked) || !probe)
        return;
      const ratio = 900 / host.clientHeight,
        x = e.clientX * ratio,
        y = e.clientY * ratio;
      const { base, water, shore } = probe;
      if (water < 0.22 || y < base || y >= shore(x)) return;
      waves.push({ x, y, start: performance.now(), position, eye: eye.x });
      if (waves.length > 8) waves.shift();
      cue("splash", e.clientX, water);
    },
    { passive: true },
  );
  function pond(ctx, water, base, shore, span) {
    probe = { water, base, shore };
    if (!waves.length) return;
    ctx.save();
    const width = (host.clientWidth * 900) / host.clientHeight;
    ctx.beginPath();
    ctx.rect(0, base, width, 900 - base);
    ctx.clip();
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i],
        t = (performance.now() - w.start) / 1000;
      if (t > 2.25 || Math.abs(w.position - position) > 0.35) {
        waves.splice(i, 1);
        continue;
      }
      const x = w.x + (w.position - position) * span + (w.eye - eye.x) * 14;
      for (let k = 0; k < 4; k++) {
        const age = t - k * 0.16;
        if (age <= 0) continue;
        const radius = 4 + 120 * (1 - Math.exp(-age * 1.18));
        ctx.globalAlpha = water * (1 - t / 2.25) ** 1.6 * (1 - k * 0.13);
        for (const offset of [2, 0]) {
          ctx.strokeStyle = offset ? "#142e5266" : "#fff7dc";
          ctx.lineWidth = 2.4 - age * 0.6;
          ctx.beginPath();
          ctx.ellipse(
            x,
            w.y + offset,
            radius,
            radius * 0.29,
            0,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  function update(p, active) {
    position = p;
    if (!active) {
      if (enabled) {
        flights.clear();
        waves.length = 0;
        pointer = null;
        eye.wind = eye.x = eye.y = targetX = targetY = 0;
        host.style.setProperty("--eye-x", 0);
        host.style.setProperty("--eye-y", 0);
        birds.forEach((b) => b.style.removeProperty("translate"));
      }
    } else request();
    enabled = active;
    if (position < 0.64) probe = null;
  }
  return { eye, pond, flee, update };
}
