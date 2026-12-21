// Orientation stays local. Re-center after screen rotation or returning to the tab.
let neutral = null,
  timer,
  active = false,
  notify;
const clamp = (x) => Math.max(-1, Math.min(1, x));
function recenter() {
  neutral = null;
}
function send(x, y) {
  document
    .querySelector("#sky")
    .dispatchEvent(new CustomEvent("tilt", { detail: { x, y } }));
}
function orientation({ beta, gamma }) {
  if (
    !active ||
    document.hidden ||
    !Number.isFinite(beta) ||
    !Number.isFinite(gamma)
  )
    return;
  const angle =
    ((screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI) / 180;
  if (!neutral || neutral.angle !== angle) {
    clearTimeout(timer);
    neutral = { beta, gamma, angle };
    send(0, 0);
    notify("Tilt centered on this angle");
    return;
  }
  let dx = gamma - neutral.gamma,
    dy = beta - neutral.beta;
  // DeviceOrientation wraps when the phone passes vertical.
  if (Math.abs(dx) > 90) dx -= Math.sign(dx) * 180;
  if (Math.abs(dy) > 180) dy -= Math.sign(dy) * 360;
  const x = dx * Math.cos(angle) + dy * Math.sin(angle);
  const y = dy * Math.cos(angle) - dx * Math.sin(angle);
  const scale = (v) =>
    clamp((Math.sign(v) * Math.max(0, Math.abs(v) - 0.65)) / 17);
  send(scale(x), scale(y));
}
export function disableTilt() {
  clearTimeout(timer);
  active = false;
  neutral = null;
  window.removeEventListener("deviceorientation", orientation);
  document.removeEventListener("visibilitychange", recenter);
  send(0, 0);
}
export function tiltLabel() {
  return active ? "Turn off tilt" : "Enable tilt";
}
export async function toggleTilt(toast) {
  if (active) {
    disableTilt();
    return toast("Tilt off");
  }
  const sensor = window.DeviceOrientationEvent;
  if (!window.isSecureContext)
    return toast("Phone tilt needs HTTPS or localhost");
  if (!sensor) return toast("Tilt isn’t available here. Swipe to create wind.");
  try {
    if (
      typeof sensor.requestPermission === "function" &&
      (await sensor.requestPermission()) !== "granted"
    )
      return toast("Motion access declined. Swipe still works.");
    notify = toast;
    active = true;
    toast("Hold your phone at a comfortable angle");
    timer = setTimeout(() => {
      disableTilt();
      toast("No tilt signal. Check motion access or swipe instead.");
    }, 4000);
    document.addEventListener("visibilitychange", recenter);
    window.addEventListener("deviceorientation", orientation, {
      passive: true,
    });
  } catch {
    disableTilt();
    toast("Motion access unavailable. Swipe still works.");
  }
}

// Draw wind along the touch direction without intercepting vertical scrolling.
export function gust(x, y, dx, dy, power) {
  const dir = Math.sign(dx),
    size = Math.min(innerWidth * 0.87, 160 + power * 220);
  const group = document.createElement("div");
  group.className = "breeze-trail";
  group.setAttribute("aria-hidden", "true");
  group.style.cssText = `left:${x}px;top:${y}px;width:${size}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
  group.innerHTML =
    '<svg viewBox="0 -62 360 124" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M0 8C87-30 161 33 267 0C329-22 268-51 261-22C256 0 302 9 355-3"/><path d="M26 23Q93 2 147 22T308 20"/><path d="M45-16Q108-38 165-19T240-18"/></svg>';
  document.body.append(group);
  group.querySelectorAll("path").forEach((line, i) => {
    const length = line.getTotalLength();
    line.style.strokeDasharray = length;
    line.animate(
      [
        { strokeDashoffset: length, opacity: 0 },
        { strokeDashoffset: length * 0.25, opacity: 0.87, offset: 0.38 },
        { strokeDashoffset: -length, opacity: 0 },
      ],
      {
        duration: 780 - i * 65,
        delay: i * 38,
        fill: "both",
        easing: "ease-out",
      },
    );
  });
  for (let i = 0; i < 9; i++) {
    const fleck = document.createElement("i");
    group.append(fleck);
    const lift = (Math.random() - 0.5) * 116;
    fleck.animate(
      [
        { transform: "translate(0,0)", opacity: 0 },
        { opacity: 0.93, offset: 0.21 },
        {
          transform: `translate(${size * (0.57 + 0.54 * Math.random())}px,${lift}px) rotate(${dir * 470}deg)`,
          opacity: 0,
        },
      ],
      { duration: 570 + Math.random() * 320, fill: "both", easing: "ease-out" },
    );
  }
  setTimeout(() => group.remove(), 950);
}
