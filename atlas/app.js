import { tiltLabel, toggleTilt, disableTilt } from "./mobile";
import { fracture } from "./fracture";
import { ambience } from "./ambience";
import { panorama } from "./panorama";
let drawWorld;
import data from "./data.json";
import { scene } from "./scene";
import {
  createIcons,
  Mountain,
  House,
  Boxes,
  Workflow,
  Terminal,
  Braces,
  Radio,
  Route,
  Layers,
  BookOpen,
  Layers2,
  FileText,
  Compass,
  Search,
  Moon,
  Sun,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Grid3x3,
  X,
  Copy,
  MapPin,
  ChevronDown,
  Menu,
  Volume2,
  VolumeX,
} from "lucide";
const icons = {
  Mountain,
  House,
  Boxes,
  Workflow,
  Terminal,
  Braces,
  Radio,
  Route,
  Layers,
  BookOpen,
  Layers2,
  FileText,
  Compass,
  Search,
  Moon,
  Sun,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Grid3x3,
  X,
  Copy,
  MapPin,
  ChevronDown,
  Menu,
  Volume2,
  VolumeX,
};
const labels = [
  "Home",
  "Projects",
  "System topology",
  "Terminal",
  "API inspector",
  "GitHub & contact",
  "Journey",
  "Skills",
  "Decisions",
  "Queue lab",
  "Résumé",
  "Studio",
];
const glyphs = Object.keys(icons).slice(1, 13);
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog"),
  sky = $("#sky"),
  body = document.body;
const list = (items, f) => items.map(f).join(""),
  ic = (n) => `<i data-lucide="${n}"></i>`,
  paint = () => createIcons({ icons }),
  num = (i) => String(i + 1).padStart(2, "0");
const btn = (action, text, cl = "") =>
  `<button class="${cl}" data-do="${action}">${text}</button>`;
const icon = (a, n, title) =>
  `<button data-do="${a}" aria-label="${title}" title="${title}">${ic(n)}</button>`;
const projects = data.slice(0, 11),
  path = data.slice(11, 17),
  adrs = data.slice(17),
  gh = "https://github.com/jitendra-io",
  name = "Jitendra Kumar Mishra",
  role = "Full-Stack & Backend Systems Developer",
  bio =
    "I build resilient backend services, automate workflows and create full-stack web platforms.",
  avatar = `<span class="avatar">JM<img src="${gh}.png?size=120" alt="" onerror="this.remove()"></span>`;

let page = 0,
  deck = 0,
  filter = "All",
  node = 0,
  api = 0,
  stage = 0,
  record = 0,
  domain = "All",
  profile,
  repos,
  events,
  notice,
  audio;
let progress = JSON.parse(localStorage.atlasProgress || "{}");
function award(key, xp) {
  progress[key] = xp;
  localStorage.atlasProgress = JSON.stringify(progress);
  status();
}
function status() {
  let xp = Object.values(progress).reduce((a, b) => a + b, 0),
    rank = [0, 80, 180, 320, 480].filter((x) => xp >= x).length;
  if ($("#xp"))
    $("#xp").textContent =
      [
        "Desk Reader",
        "Draftsperson",
        "Systems Designer",
        "Lead Architect",
        "Master Folio",
      ][rank - 1] +
      " · " +
      xp +
      " XP";
}
function toast(s) {
  $("output").textContent = s;
  clearTimeout(notice);
  notice = setTimeout(() => ($("output").textContent = ""), 2700);
}
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    toast("Copied to clipboard");
  } catch {
    prompt("Copy this text", s);
  }
}
function popup(html) {
  dialog.innerHTML = icon("close", "X", "Close") + html;
  if (!dialog.open) dialog.showModal();
  paint();
}
function shell() {
  $("header").innerHTML =
    btn("go:0", ic("Mountain") + "jitendra.io", "brand") +
    `<div class="links">${list([1, 6, 7, 5], (i) => btn("go:" + i, ["Work", "Journey", "Skills", "Contact"][[1, 6, 7, 5].indexOf(i)], page === i ? "selected" : ""))}</div><div class="row">${btn("find", ic("Search") + "<kbd>Ctrl K</kbd>", "search")}${icon("theme", body.classList.contains("night") ? "Sun" : "Moon", "Change theme")}${btn("map", ic("Menu") + "<span>Explore</span>", "primary")}</div>`;
  $("nav").innerHTML = list(
    labels,
    (label, i) =>
      `<button aria-label="${label}" data-do="go:${i}" class="${page === i ? "current" : ""}">${ic(glyphs[i])}<span>${label}</span></button>`,
  );
  paint();
}
const pills = (s) =>
  `<div class="row">${list(s.split(", "), (t) => "<small>" + t + "</small>")}</div>`;
function home() {
  return `<section class="hero"><div class="row">${avatar}<b>Hi, I’m Jitendra</b><span class="dot"></span> Bhubaneswar, IN</div><h1>Jitendra<br>Kumar Mishra<span>.</span></h1><h3>${role}</h3><p>${bio}</p><div class="row">${btn("go:1", "Explore work " + ic("ArrowRight"), "primary")}<a class="pill" href="${gh}" target="_blank">GitHub ${ic("ArrowUpRight")}</a>${icon("email", "Copy", "Contact email")}</div></section>
<section class="content"><div class="stats">${list(["12 / Sections", "4+ / Core stacks", "8.4 / B.Tech CGPA", "2× / Hackathon lead"], (s) => `<article><h2>${s.split(" / ")[0]}</h2>${s.split(" / ")[1]}</article>`)}</div><div class="split"><article id="charts">${charts()}</article><article><canvas width="360" height="360" aria-label="Drag globe to rotate"></canvas><h3>Bhubaneswar, India</h3><time></time><p id="aim"></p>${btn("focus", "Focus Bhubaneswar")}</article></div></section>`;
}
const decks = ["Core systems", "Engineering stack", "Labs & experiments"];
function work() {
  return `<div class="row">${icon("deck:" + ((deck + 2) % 3), "ArrowLeft", "Previous group")}${list(decks, (t, i) => btn("deck:" + i, t, i === deck && filter === "All" ? "primary" : ""))}${icon("deck:" + ((deck + 1) % 3), "ArrowRight", "Next group")}</div><div class="row filters">${list(["All", "Systems", "Platform", "Backend", "Hackathon", "AI / Tooling"], (t) => btn("filter:" + t, t, t === filter ? "selected" : ""))}</div><div class="cards">${list(projects, (p, i) => ((filter === "All" ? Math.floor(i / 4) === deck : p.Category.startsWith(filter)) ? btn("project:" + i, `<div class="row">${i === 1 ? '<img width="32" src="https://upperstore.pages.dev/logo.jpg" alt="" onerror="this.remove()">' : ic(glyphs[(i + 1) % 12])}${p.Category.split(" •")[0]}<small>${p.Category.split(": ")[1]}</small></div><h3>${p.name} ↗</h3>${p.Subtitle}<p>${p["Metrics Label"]}</p>`, "tile c" + (i % 4)) : ""))}</div>`;
}
function project(i) {
  let p = projects[i];
  popup(
    `<small>${p.Category}</small><h2>${p.name}</h2><b>${p.Subtitle}</b><p>${p.Description}</p>${pills(p["Tech Stack"])}<p><a href="${p.Link || gh}" target="_blank">${i === 1 ? "Open Upper Store" : "GitHub profile"} ↗</a></p>`,
  );
}
const nodes = [
  [
    "Cloudflare edge",
    "DNS, TLS, Webhooks",
    "Routes incoming requests and webhook events to the application.",
    12,
  ],
  [
    "Core API",
    "Express, TypeScript",
    "Validates payloads and records workflow runs.",
    26,
  ],
  [
    "Workers",
    "Redis, BullMQ",
    "Reserves tasks and schedules retries for failed operations.",
    55,
  ],
  [
    "Storage",
    "MySQL, MongoDB Atlas",
    "Persists run state and atomic ledger entries.",
    18,
  ],
];
function topology() {
  let n = nodes[node];
  return `<div class="flow">${list(nodes, (t, i) => btn("node:" + i, ic(["Radio", "Braces", "Layers", "Boxes"][i]) + t[0], node === i ? "primary" : ""))}</div><article><small>Step ${num(node)} / 04</small><h2>${n[0]}</h2><p>${n[2]}</p>${pills(n[1])}<hr>Example latency · ${n[3]} ms <meter max="60" value="${n[3]}"></meter></article>`;
}
const commands = {
  help: "bio, skills, projects, project <number>, github, clear",
  bio: name + " — " + role + "\n" + bio,
  skills: projects
    .slice(4, 8)
    .map((p) => p["Tech Stack"])
    .join("\n"),
  projects: projects.map((p, i) => num(i) + "  " + p.name).join("\n"),
  github: gh,
};
let history = "FolioOS v2.6 — connected to @jitendra-io\n" + commands.help;
function terminal() {
  return `<article class="console"><pre></pre><form id="cmd"><label>jitendra ~ $ <input aria-label="Command" autocomplete="off" name="query" placeholder="Type help"></label></form></article><div class="row">${list([...Object.keys(commands), "clear"], (c) => btn("cmd:" + c, c))}</div>`;
}
function run(c) {
  let p = projects.find(
    (p, i) =>
      c === "project " + (i + 1) ||
      c === "project " + num(i) ||
      c === "project " + p.name.toLowerCase(),
  );
  history =
    c === "clear"
      ? ""
      : history +
        "\n$ " +
        c +
        "\n" +
        (p
          ? p.Description
          : Object.hasOwn(commands, c)
            ? commands[c]
            : "Unknown command. Try help.");
  log();
}
function log() {
  let el = $("pre");
  el.textContent = history;
  el.scrollTop = el.scrollHeight;
}
const routes = [
  ["GET", "/v1/profile", "Developer profile", { name, role, github: gh }],
  ["GET", "/v1/projects", "Project directory", projects.map((p) => p.name)],
  ["POST", "/v1/jobs", "Schedule a webhook", { id: "job-42", state: "queued" }],
];
function inspector() {
  let r = routes[api];
  return `<div class="split"><article><small>Simulated REST requests</small>${list(routes, (t, i) => btn("api:" + i, t[0] + " " + t[1], i === api ? "primary wide" : "wide"))}<p>${r[2]}</p>${api === 2 ? '<textarea id="payload">{"type":"webhook"}</textarea>' : ""}${btn("send", "Send request →", "primary")}</article><article class="console"><pre id="response">Ready for a request</pre></article></div>`;
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function journey() {
  return `<div class="steps">${list(path, (s, i) => btn("stage:" + i, s.name))}<div class="trailMeter"></div></div>
 <div class="trail">${list(path, (p, i) => `<div class="stop"><article class="chapter"><small>${num(i)} / 06　 ·　 ${p.Period}</small><h2>${p["Role / Title"]}</h2><b>${p.Organization}</b><p>${p.Summary}</p>${pills(p.Tags)}<hr><div class="row">${btn("expand", "View all stages")}${btn("stage:" + ((i + 1) % 6), i === 5 ? "Start again ↑" : "Next stop ↓", "primary")}</div></article></div>`)}</div>`;
}
function jump(i) {
  const stop = document.querySelectorAll(".stop")[i];
  const y =
    stop.getBoundingClientRect().top +
    scrollY -
    Math.max(105, (innerHeight - stop.offsetHeight) / 2);
  window.scrollTo({ top: y, behavior: reduced.matches ? "instant" : "smooth" });
}

function trailFrame() {
  const stops = [...document.querySelectorAll(".stop")];
  const centers = stops.map(
    (s) =>
      s.getBoundingClientRect().top + s.offsetHeight / 2 - innerHeight * 0.48,
  );
  const clamp = (x) => Math.max(0, Math.min(1, x));
  let pos = 0;
  for (let i = 1; i < 6; i++)
    pos += clamp(-centers[i - 1] / (centers[i] - centers[i - 1]));
  stage = Math.round(pos);
  let t = (reduced.matches ? stage : pos) / 5;
  stops.forEach((s, i) => {
    const d = Math.max(-1, Math.min(1, i - pos)),
      edge = Math.max(0, Math.abs(d) - 0.22);
    const card = s.firstElementChild;
    card.style.opacity = reduced.matches ? 1 : 1 - edge * 0.95;
    card.style.transform = reduced.matches
      ? "none"
      : `perspective(1100px) translate3d(${edge * 26}px,${d * edge * 68}px,0) rotateX(${-d * edge * 14}deg) scale(${1 - edge * 0.12})`;
  });
  document.querySelectorAll(".steps button").forEach((b, i) => {
    b.classList.toggle("primary", stage === i);
    b.setAttribute("aria-current", stage === i ? "step" : "false");
  });
  $(".trailMeter").style.transform = "scaleX(" + (pos + 1) / 6 + ")";
  const road = $("#road");
  const len = road.getTotalLength(),
    at = len * (0.12 + 0.88 * t),
    pt = road.getPointAtLength(at);
  road.style.strokeDasharray = at + " " + len;
  $("#walker").setAttribute("transform", `translate(${pt.x} ${pt.y})`);
  if (page === 6 && !progress["stage" + stage]) award("stage" + stage, 20);
}
function skills() {
  return `<p>Flip a card to inspect the tools behind each skill.</p><div class="cards">${list(["Backend & queues", "Data & schemas", "Frontend & 3D UI", "Containers & edge"], (s, i) => btn("flip:" + i, `<span class="turn"><span class="face c${i}">${ic(glyphs[i + 1])}<strong>${s}</strong>Level ${[92, 88, 86, 82][i]} · ${["IV / Core", "IV / Core", "III / Craft", "III / Ops"][i]}</span><span class="face back">${projects[i + 4].Description}${pills(projects[i + 4]["Tech Stack"])}</span></span>`, "flip"))}</div>`;
}
function vault() {
  let p = adrs[record];
  return `<div class="row">${list(["All", ...adrs.map((a) => a.Domain)], (s) => btn("domain:" + s, s, s === domain ? "primary" : ""))}</div><div class="split"><div>${list(adrs, (a, i) => (domain === "All" || a.Domain === domain ? btn("adr:" + i, "ADR-0" + num(i) + " · " + a.name, "wide " + (i === record ? "selected" : "")) : ""))}</div><article><small>${p.Status} / ${p.Domain}</small><h3>${p.name}</h3>${list(["Context", "Decision", "Trade-off"], (s) => `<b>${s}</b><p>${p[s]}</p>`)}${pills(p.Stack)}</article></div>`;
}
let workers = 2,
  rate = 20,
  jobs = [],
  serial = 0;
function lab() {
  return `<article><div class="row">${list(["Webhook", "Email", "DB Sync", "Burst ×5"], (s) => btn("job:" + s, "+ " + s, "primary"))}</div><div class="split"><label>Workers <b>${workers}</b><input type="range" min="1" max="4" value="${workers}" id="workers"></label><label>Failure rate (%) <b>${rate}</b><input id="rate" type="range" min="0" max="40" step="5" value="${rate}"></label></div></article><div id="board" class="stats"></div><p>Simulation · Jobs get one retry. The last 32 jobs stay visible.</p>`;
}
function board() {
  if (!$("#board")) return;
  $("#board").innerHTML = list(
    ["Queued", "Active workers", "Completed", "Dead-letter"],
    (s, i) => {
      let group = jobs.filter((j) => j.state === i);
      return `<article><b>${s} · ${group.length}</b>${list(group, (j) => `<div class="job c${i}">#${j.id} ${j.type} ${j.tries > 1 || (!i && j.tries) ? "↻" : ""}</div>`)}</article>`;
    },
  );
}
setInterval(() => {
  let free = workers - jobs.filter((j) => j.state === 1).length;
  for (let j of jobs)
    if (!j.state && free-- > 0) {
      j.state = 1;
      j.tries++;
      board();
      setTimeout(
        () => {
          j.state = Math.random() * 100 < rate ? (j.tries < 2 ? 0 : 3) : 2;
          board();
        },
        650 + Math.random() * 850,
      );
    }
}, 280);
const specs = [
  ["Profile", bio],
  [
    "Experience",
    path
      .slice(3)
      .reverse()
      .map(
        (s) =>
          s["Role / Title"] + " · " + s.Organization + " (" + s.Period + ")",
      )
      .join("\n"),
  ],
  [
    "Education",
    "GIET, Bhubaneswar · Computer Science & Engineering · B.Tech 2023–2027 · 8.4 CGPA",
  ],
  ["Technology", commands.skills],
  [
    "Selected work",
    projects
      .slice(0, 3)
      .map((p) => p.name + " — " + p.Subtitle)
      .join("\n"),
  ],
  [
    "Leadership",
    "Team SIREX · CHAKRAVYUH finalist\nTeam FIRMIFIERS · SIH 2025",
  ],
];
function resume() {
  return `<div class="row">${btn("print", "Print / Save PDF", "primary")}${btn("text", "Copy plain text")}</div><article id="sheet"><h2>${name}</h2>${role}<p>${gh} · https://upperstore.pages.dev</p>${list(specs, (s) => `<h3>${s[0]}</h3><p>${s[1]}</p>`)}<h3>Quality checklist</h3>✓ API contracts　✓ Atomic writes　✓ Audit logs　✓ Retry limits　✓ Access controls　✓ Deployment checks</article>`;
}
function studio() {
  return `<div class="split"><article><small>Bhubaneswar / India</small><h2><time></time></h2>${list(["Modular monoliths first", "Durable async flows", "Deterministic safety", "Tactile minimalism"], (s, i) => `<hr>${num(i)}　${s}`)}</article><article><h3>Reading shelf</h3>${list(["Designing Data-Intensive Applications · Martin Kleppmann", "BullMQ retry & backoff patterns", "Relational indexing & ACID", "OpenAPI 3.1 contracts"], (s) => "<p>" + s + "</p>")}<hr>Built with JavaScript, SVG, Canvas, CSS, Lucide and Vite.</article></div>`;
}
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function charts() {
  if (!repos)
    return `<h3>GitHub activity</h3><p>Live statistics unavailable. Explore the documented projects instead.</p>${btn("go:1", "See projects")}`;
  let w = Array(12).fill(0);
  for (let e of events || []) {
    let i =
      11 - Math.floor((Date.now() - Date.parse(e.created_at)) / 604800000);
    if (i >= 0 && i < 12 && e.type === "PushEvent") w[i]++;
  }
  return `<h3>Public pushes · ${w.reduce((a, b) => a + b)}</h3><div class="bars">${list(w, (v, i) => `<div title="Week ${i + 1}: ${v}" style="height:${3 + (97 * v) / Math.max(1, ...w)}%"></div>`)}</div><p>12 weeks · latest public event sample</p><h3>Stars · ${repos.reduce((a, b) => a + b.stargazers_count, 0)}</h3>${list([...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 4), (r) => `<p><a href="${gh}/${encodeURIComponent(r.name)}">${esc(r.name)} ↗</a>　★ ${r.stargazers_count}<meter max="${Math.max(1, ...repos.map((r) => r.stargazers_count))}" value="${r.stargazers_count}"></meter></p>`)}`;
}
function feed() {
  let langs = {};
  for (let r of repos || [])
    if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;
  return `<div class="row">${avatar}<a href="${gh}" target="_blank">@jitendra-io ↗</a></div><p>${profile ? profile.public_repos + " repositories · " + profile.followers + " followers · " + profile.following + " following" : "Live GitHub profile unavailable"}</p>${list((repos || []).slice(0, 4), (r) => `<hr><a href="${gh}/${encodeURIComponent(r.name)}">${esc(r.name)} ↗</a> · ★ ${r.stargazers_count} · ${esc(r.language || "Other")}`)}<hr>${list(Object.entries(langs), ([k, v]) => `${esc(k)} · ${v}<meter value="${v}" max="${repos.length}"></meter>`)}`;
}
function contact() {
  return `<div class="split"><article id="feed">${feed()}</article><article><h3>Write a message</h3><p>Draft only. The contact email hasn’t been configured.</p><form id="draft"><input name="sender" placeholder="Your name" required><input name="email" type="email" placeholder="Your email" required><textarea name="message" placeholder="Message" required></textarea><button class="primary">Copy message</button></form></article></div>`;
}
async function github(s) {
  let r = await fetch("https://api.github.com/users/jitendra-io" + s);
  if (r.ok) return r.json();
}
Promise.allSettled(
  ["", "/repos?sort=updated&per_page=100", "/events/public?per_page=100"].map(
    github,
  ),
).then((results) => {
  [profile, repos, events] = results.map((r) => r.value);
  if ($("#charts")) $("#charts").innerHTML = charts();
  if ($("#feed")) $("#feed").innerHTML = feed();
});

let lon = 85.8245,
  lat = 20.2961;
function globe() {
  const c = $("main canvas"),
    ctx = c.getContext("2d"),
    d = Math.PI / 180;
  function draw() {
    ctx.clearRect(0, 0, 360, 360);
    function xy(a, b) {
      let x = (a - lon) * d,
        y = b * d,
        t = lat * d;
      return [
        180 + 171 * Math.cos(y) * Math.sin(x),
        180 -
          171 *
            (Math.cos(t) * Math.sin(y) -
              Math.sin(t) * Math.cos(y) * Math.cos(x)),
        Math.sin(t) * Math.sin(y) + Math.cos(t) * Math.cos(y) * Math.cos(x),
      ];
    }
    function dot(x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
    dot(180, 180, 174, "#18335d");
    for (let a = -180; a < 180; a += 3)
      for (let b = -87; b < 90; b += 3) {
        let [x, y, z] = xy(a, b);
        if (z > 0) {
          let land = [
            [14, 9, 28, 32],
            [23, -20, 11, 16],
            [74, 51, 78, 22],
            [80, 25, 10, 17],
            [110, 28, 19, 16],
            [103, 12, 7, 15],
            [135, -25, 22, 13],
            [-103, 52, 45, 22],
            [-95, 30, 17, 13],
            [-60, -10, 21, 20],
            [-67, -34, 10, 19],
            [-41, 72, 15, 13],
          ].some(([u, v, w, h]) => ((a - u) / w) ** 2 + ((b - v) / h) ** 2 < 1);
          if (land || !(a % 15 && b % 15))
            dot(x, y, land ? 2.6 : 1, land ? "#9ee5cf" : "#8ac5ff");
        }
      }
    let [x, y, z] = xy(85.8245, 20.2961);
    if (z > 0) {
      ctx.strokeStyle = "#ffdc82";
      ctx.setLineDash([5, 4]);
      for (let [a, b] of [
        [139, 36],
        [0, 51],
        [-74, 41],
      ]) {
        let [X, Y, Z] = xy(a, b);
        if (Z < 0) continue;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo((x + X) / 2, (y + Y) / 2 - 60, X, Y);
        ctx.stroke();
        dot(X, Y, 5, "white");
      }
      dot(x, y, 9, "#ff814b");
    }
    $("#aim").textContent =
      lat.toFixed(1) + "° latitude · " + lon.toFixed(1) + "° longitude";
  }
  c.onpointerdown = (e) => c.setPointerCapture(e.pointerId);
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId)) {
      lon = ((lon - e.movementX + 540) % 360) - 180;
      lat = Math.max(-90, Math.min(90, lat + e.movementY));
      draw();
    }
  };
  draw();
}
function clock() {
  const now =
    new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" }) +
    " IST";
  document.querySelectorAll("time").forEach((el) => (el.textContent = now));
}
setInterval(clock, 1000);
const views = [
  home,
  work,
  topology,
  terminal,
  inspector,
  contact,
  journey,
  skills,
  vault,
  lab,
  resume,
  studio,
];
let sections = [],
  motionFrame = 0;
function render(i) {
  const region = sections[i];
  region.querySelector(".view").innerHTML = views[i]();
  paint();
  queueMotion();
}
function go(i) {
  const y = i === 0 ? 0 : sections[i].offsetTop;
  window.scrollTo({ top: y, behavior: reduced.matches ? "instant" : "smooth" });
}
function init() {
  sky.innerHTML = scene();
  drawWorld = panorama(sky);
  const backdrop =
    '<svg viewBox="0 0 1440 900" preserveAspectRatio="none" width="100%" height="100%"><path id="road" d="M805 880 C1370 795 1300 752 1030 731 S1280 625 1290 596" fill="none" stroke="#ffcd8a" stroke-width="9" stroke-linecap="round"/><g id="walker"><circle r="24" fill="#ffcd8a66"/><circle r="12" fill="#ff6632" stroke="white" stroke-width="5"/></g></svg>';
  main.innerHTML = list(
    views,
    (view, i) =>
      `<div class="folio" data-page="${i}" id="folio-${i}">${i === 6 ? '<div class="land">' + backdrop + "</div>" : ""}${i === 0 ? home() : `<section class="content"><div class="sectionMark"><small>${num(i)} / 12</small>${ic(glyphs[i])}</div><h1>${labels[i]}</h1><div class="view">${view()}</div></section>`}</div>`,
  );
  sections = [...main.children];
  shell();
  clock();
  globe();
  log();
  board();
  paint();
  const observer = new ResizeObserver(queueMotion);
  sections.forEach((s) => observer.observe(s));
  syncMotion();
}
function syncMotion() {
  motionFrame = 0;
  const h = innerHeight,
    rects = sections.map((s) => s.getBoundingClientRect());
  let active = 0;
  for (let i = 1; i < rects.length; i++)
    if (rects[i].top <= h * 0.38) active = i;
  if (scrollY + h >= document.documentElement.scrollHeight - 2) active = 11;
  if (syncMotion.active !== active) {
    page = active;
    syncMotion.active = active;
    document.querySelectorAll("nav button").forEach((el, i) => {
      el.classList.toggle("current", i === page);
      if (i === page) el.setAttribute("aria-current", "location");
      else el.removeAttribute("aria-current");
    });
    document
      .querySelectorAll(".links button")
      .forEach((el) =>
        el.classList.toggle("selected", el.dataset.do === "go:" + page),
      );
    clearTimeout(syncMotion.visit);
    syncMotion.visit = setTimeout(() => award("page" + page, 35), 250);
  }
  const clamp = (x) => Math.max(0, Math.min(1, x));
  // Interpolate between neighboring landmarks near each section boundary.
  let position = 0;
  for (let i = 1; i < rects.length; i++) {
    const radius = Math.min(
      h * 0.77,
      rects[i - 1].height * 0.5,
      rects[i].height * 0.5,
    );
    const f = clamp((h * 0.42 - rects[i].top + radius) / (2 * radius));
    position += f * f * (3 - 2 * f);
  }
  if (reduced.matches) position = active;
  // Blend section progress with distance so light changes even on the long trail.
  const day = reduced.matches
    ? active
    : 0.72 * position +
      0.28 *
        11 *
        clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - h));
  body.style.setProperty("--morning", clamp(day / 2.7) * 100 + "%");
  body.style.setProperty("--gold", clamp((day - 5.3) / 2.65) * 100 + "%");
  body.style.setProperty("--dusk", clamp((day - 7.8) / 2.7) * 100 + "%");
  body.classList.toggle("afterglow", day >= 8.52);
  sky.style.setProperty("--intro", clamp(1 - position * 1.8));
  sky.style.setProperty("--veil", clamp((scrollY / h - 0.24) * 1.9));
  $(".land").style.opacity = clamp(1 - Math.abs(position - 6) * 2.1);
  audio?.mix(position, day);
  drawWorld(
    position,
    reduced.matches ? 0 : scrollY / h,
    !reduced.matches && !body.classList.contains("still"),
    day,
  );
  rects.forEach(({ top, height, bottom }, i) => {
    if (top > h + 100 || bottom < -100) return;
    const s = sections[i];
    const p = clamp((h * 0.68 - top) / (height + h * 0.26));
    const fade = clamp(Math.min((h - top) / (0.58 * h), bottom / (0.45 * h)));
    s.style.setProperty("--travel", p);
    s.style.setProperty("--enter", 1 - fade * fade * (3 - 2 * fade));
    if (i === 0 && scrollY <= h * 1.1)
      sky.style.setProperty("--depth", clamp(scrollY / h));
    if (i === 6) trailFrame();
  });
}
function queueMotion() {
  if (!motionFrame) motionFrame = requestAnimationFrame(syncMotion);
}
addEventListener("scroll", queueMotion, { passive: true });
addEventListener("resize", queueMotion);
reduced.addEventListener("change", queueMotion);
const tones = ["Alpine", "Meadow", "Dusk", "Ember"];
function map() {
  popup(
    `<h2>Explore</h2><p id="xp"></p><div class="grid">${list(labels, (s, i) => btn("go:" + i, ic(glyphs[i]) + s + (progress["page" + i] ? " ✓" : ""), page === i ? "primary" : ""))}</div><p>${Object.keys(progress).filter((k) => k.startsWith("page")).length}/12 visited · Shift + arrows to move</p><div class="row">${list(tones, (s, i) => btn("tone:" + i, s))}${icon("audio", soundOn ? "Volume2" : "VolumeX", "Ambient sound")}${reduced.matches ? "<small>Reduced motion</small>" : btn("motion", body.classList.contains("still") ? "Resume scenery" : "Pause scenery")}${!reduced.matches && !body.classList.contains("still") ? btn("tilt", tiltLabel(), "tiltSwitch") : ""}</div><p class="mobileGuide">Tap birds or water. Swipe sideways for wind. Turn sound on for effects.</p>`,
  );
  status();
}
const choices = [
  ...labels.map((t, i) => [
    t + " [" + (i % 3) + "," + Math.floor(i / 3) + "]",
    "go:" + i,
  ]),
  ...projects.map((p, i) => [p.name, "project:" + i]),
  ...tones.map((t, i) => [t, "tone:" + i]),
  ["Toggle theme", "theme"],
  ["Print résumé / PDF", "print"],
  ["Contact email", "email"],
  ["Open GitHub", "github"],
  ["Reset exploration progress", "reset"],
  ["Ambient sound", "audio"],
];
function search(q = "") {
  const match = (t) => {
    let i = 0;
    for (let c of t.toLowerCase()) if (c === q[i]) i++;
    return i === q.length;
  };
  $("#results").innerHTML =
    list(
      choices.filter(([t]) => match(t)),
      ([t, a]) => btn(a, t, "wide"),
    ) || "No matches";
}
let soundOn = false,
  volume = Number(localStorage.atlasVolume ?? 36);
const mixer = document.createElement("aside");
mixer.id = "soundscape";
mixer.setAttribute("aria-label", "Ambient sound");
document.body.append(mixer);
function controls() {
  mixer.innerHTML = `<button data-do="audio" aria-label="Ambient sound" title="${soundOn ? "Mute" : "Enable"} ambient sound" aria-pressed="${soundOn}">${ic(soundOn && volume ? "Volume2" : "VolumeX")}</button>${soundOn ? '<label><span>Volume</span><input type="range" id="volume" aria-label="Ambient volume" min="0" max="100" value="' + volume + '"></label>' : ""}`;
  paint();
}
controls();
sky.addEventListener("lightning", () => audio?.thunder());
sky.addEventListener("landscape-sound", (e) => audio?.effect(e.detail));
function sound() {
  try {
    audio ??= ambience();
    soundOn = !soundOn;
    if (soundOn && !volume) volume = 36;
    audio.setVolume(volume / 100);
    audio.enable(soundOn);
    syncMotion();
    controls();
    toast(soundOn ? "Ambient sound on" : "Sound off");
  } catch (e) {
    soundOn = false;
    controls();
    toast("Audio unavailable in this browser");
    console.error(e);
  }
}
function act(a, el) {
  let [k, v] = a.split(":"),
    i = Number(v);
  dialog.close();
  switch (k) {
    case "go":
      return go(i);
    case "map":
      return map();
    case "find":
      popup(
        '<h2>Quick jump</h2><input id="query" placeholder="Search projects, sections, actions"><div id="results"></div>',
      );
      search();
      $("#query").focus();
      return;
    case "tone":
      body.dataset.tone = i;
      localStorage.atlasTone = i;
      return;
    case "theme":
      localStorage.atlasDark = body.classList.toggle("night");
      return shell();
    case "tilt":
      return toggleTilt(toast);
    case "motion":
      localStorage.atlasStill = body.classList.toggle("still");
      if (body.classList.contains("still")) disableTilt();
      queueMotion();
      toast(
        body.classList.contains("still") ? "Scenery paused" : "Scenery resumed",
      );
      return;
    case "audio":
      return sound();
    case "github":
      return window.open(gh, "_blank", "noopener");
    case "email":
      return toast("No public email yet. Use GitHub ↗");
    case "reset":
      progress = {};
      award("page" + page, 35);
      return toast("Progress reset");
    case "focus":
      lat = 20.2961;
      lon = 85.8245;
      return globe();
    case "project":
      return project(i);
    case "filter":
      filter = v;
      break;
    case "deck":
      deck = i;
      filter = "All";
      break;
    case "node":
      node = i;
      break;
    case "cmd":
      return run(v);
    case "api":
      api = i;
      break;
    case "send":
      try {
        let payload = api === 2 ? JSON.parse($("#payload").value) : undefined;
        $("#response").textContent =
          (api === 2 ? "202 Accepted" : "200 OK") +
          "\n" +
          JSON.stringify(
            api === 2 ? { ...routes[api][3], payload } : routes[api][3],
            null,
            2,
          );
      } catch {
        $("#response").textContent = "400 Invalid JSON";
      }
      return;
    case "expand":
      return popup(
        "<h2>Journey</h2>" +
          list(
            path,
            (s, i) =>
              btn("stage:" + i, s.Period + " · " + s.name, "wide") +
              "<p>" +
              s.Summary +
              "</p>",
          ),
      );
    case "stage":
      return jump(i);
    case "flip":
      if (!el.classList.contains("on")) fracture(el.querySelector(".face"));
      el.classList.toggle("on");
      award("flip" + i, 20);
      return;
    case "domain":
      domain = v;
      record = Math.max(
        0,
        adrs.findIndex((a) => a.Domain === v),
      );
      award("adr" + record, 25);
      break;
    case "adr":
      record = i;
      award("adr" + i, 25);
      break;
    case "job":
      for (let x = 0; x < (v === "Burst ×5" ? 5 : 1); x++) {
        if (jobs.length >= 32) {
          let done = jobs.findIndex((j) => j.state >= 2);
          if (done < 0) {
            toast("Queue full");
            break;
          }
          jobs.splice(done, 1);
        }
        jobs.push({
          type: v.startsWith("Burst")
            ? ["Webhook", "Email", "DB Sync"][x % 3]
            : v,
          state: 0,
          tries: 0,
          id: ++serial,
        });
      }
      award("jobs", 30);
      return board();
    case "text":
      return copy($("#sheet").innerText);
    case "print":
      award("print", 25);
      return setTimeout(() => print(), 450);
    default:
      return;
  }
  if (k === "deck" || k === "filter")
    document
      .querySelectorAll("#folio-1 .tile")
      .forEach((tile) => fracture(tile, true));
  if (k === "domain" || k === "adr") fracture($("#folio-8 article"));
  render({ deck: 1, filter: 1, node: 2, api: 4, domain: 8, adr: 8 }[k]);
}
document.onclick = (e) => {
  let el = e.target.closest("[data-do]");
  if (el) act(el.dataset.do, el);
};
document.oninput = (e) => {
  let t = e.target;
  if (t.id === "query") search(t.value.toLowerCase());
  if (t.id === "volume") {
    volume = +t.value;
    localStorage.atlasVolume = volume;
    audio?.setVolume(volume / 100);
    return;
  }
  if (t.type === "range") {
    t.previousElementSibling.textContent = t.value;
    if (t.id === "rate") rate = +t.value;
    else workers = +t.value;
  }
};
document.onsubmit = (e) => {
  e.preventDefault();
  let f = e.target;
  if (f.id === "cmd") {
    run(f.query.value.trim().toLowerCase());
    f.reset();
  } else copy([...new FormData(f).values()].join("\n"));
};
function move(dir, grid) {
  let delta = { Left: -1, Right: 1, Up: -3, Down: 3 }[dir];
  if (!delta) return;
  if (!grid && page === 1 && Math.abs(delta) === 1)
    return act("deck:" + ((deck + delta + 3) % 3));
  let next = page + delta;
  if (
    next >= 0 &&
    next < 12 &&
    (Math.abs(delta) === 3 || Math.floor(next / 3) === Math.floor(page / 3))
  )
    go(next);
}
document.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    return act("find");
  }
  if (e.target.id === "query" && e.key === "Enter")
    return $("#results button")?.click();
  if (dialog.open || e.target.matches("input,textarea")) return;
  if (
    e.key.startsWith("Arrow") &&
    (e.altKey ||
      e.shiftKey ||
      (page === 1 && ["ArrowLeft", "ArrowRight"].includes(e.key)))
  ) {
    e.preventDefault();
    move(e.key.slice(5), e.shiftKey || e.altKey);
  }
};
let start;
main.onpointerdown = (e) =>
  (start = e.target.closest("button,a,input,textarea,canvas,pre") ? null : e);
main.onpointerup = (e) => {
  if (!start || e.pointerType === "touch") return;
  let x = e.clientX - start.clientX,
    y = e.clientY - start.clientY;
  start = null;
  if (Math.abs(x) > 76 && Math.abs(x) > Math.abs(y))
    move(x < 0 ? "Right" : "Left");
};
body.classList.toggle("night", localStorage.atlasDark === "true");
body.classList.toggle("still", localStorage.atlasStill === "true");
body.dataset.tone = localStorage.atlasTone || 0;
init();
