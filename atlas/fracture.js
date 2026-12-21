// Each radial wedge uses the retiring surface as a texture. A staggered
// outward impulse, gravity and rotation reveal the new content underneath.
export function fracture(node, compact = false) {
  if (
    !node ||
    document.body.classList.contains("still") ||
    matchMedia("(prefers-reduced-motion:reduce)").matches
  )
    return;
  const box = node.getBoundingClientRect();
  if (box.top >= innerHeight - 85 || box.bottom < 0 || !box.width) return;
  const { left, top, width: w, height: h } = box;
  const hub = [
    w * (0.34 + 0.32 * Math.random()),
    h * (0.32 + 0.32 * Math.random()),
  ];
  const rim = [];
  const corners = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const steps = compact ? 2 : 3;
  corners.forEach(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % 4];
    for (let j = 0; j < steps; j++) {
      const f = j ? (j + Math.random() * 0.52 - 0.26) / steps : 0;
      rim.push([x + (nx - x) * f, y + (ny - y) * f]);
    }
  });
  const group = document.createElement("div");
  group.className = "fragments";
  group.inert = true;
  group.setAttribute("aria-hidden", "true");
  group.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
  const surface = node.cloneNode(true);
  surface.removeAttribute("id");
  surface.removeAttribute("data-do");
  surface.querySelectorAll("img").forEach((img) => {
    img.removeAttribute("onerror");
  });
  surface.style.cssText =
    "width:100%;height:100%;margin:0;transform:none;translate:none;scale:none;rotate:none;animation:none;pointer-events:none";
  rim.forEach(([x, y], i) => {
    const [u, v] = rim[(i + 1) % rim.length];
    const shard = document.createElement("div");
    const cx = (x + u + hub[0]) / 3,
      cy = (y + v + hub[1]) / 3;
    const dx = (cx - hub[0]) * 0.43,
      dy = (cy - hub[1]) * 0.46 - 28;
    const spin = (Math.random() - 0.5) * 75;
    shard.style.clipPath = `polygon(${hub[0]}px ${hub[1]}px,${x}px ${y}px,${u}px ${v}px)`;
    shard.style.transformOrigin = cx + "px " + cy + "px";
    shard.append(surface.cloneNode(true));
    group.append(shard);
    shard.animate(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(${dx * 0.28}px,${dy * 0.32}px) rotate(${spin * 0.16}deg)`,
          opacity: 0.96,
          offset: 0.21,
        },
        {
          transform: `translate(${dx}px,${dy}px) rotateY(${spin}deg) rotate(${spin * 0.6}deg) scale(.88)`,
          opacity: 0.63,
          offset: 0.59,
        },
        {
          transform: `translate(${dx * 1.48}px,${dy * 1.3 + 72}px) rotateY(${spin * 1.9}deg) rotate(${spin}deg) scale(.48)`,
          opacity: 0,
        },
      ],
      {
        duration: 440 + Math.random() * 175,
        delay: Math.random() * 45,
        fill: "both",
        easing: "cubic-bezier(.24,.55,.37,1)",
      },
    );
  });
  document.body.append(group);
  setTimeout(() => group.remove(), 690);
}
