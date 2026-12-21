export function scene(stage = 0) {
  let seed = 76,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const series = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  function ridge(pts, fill, rough = 8, trees = 0) {
    let line = "",
      forest = "";
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i - 1],
        [a, b] = pts[i];
      for (let j = x; j < a; j += 4) {
        let z = y + ((b - y) * (j - x)) / (a - x) + rand() * rough;
        line += `${j},${z | 0} `;
        if (trees && rand() > 0.28)
          forest += `<use href="#pine" transform="translate(${j} ${z + 6}) scale(${(rand() + 0.2) * trees})"/>`;
      }
    }
    return `<g class="ridge" style="--distance:${trees ? 10 + trees * 7 : 5}" fill="${fill}"><polygon points="0,910 ${line} 1440,910"/>${forest}</g>`;
  }
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="none" width="100%" height="100%">
<defs><linearGradient id="air" x2="0" y2="1"><stop stop-color="#d6acbf"/><stop offset=".57" stop-color="#ffda98"/><stop offset="1" stop-color="#ff9461"/></linearGradient>
<filter id="grain"><feTurbulence baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/></filter>
<path id="pine" d="M0 0l-1 -9 -11 2 7 -15 -5 3 7 -16 -4 2 7 -23 7 23 -4 -2 7 16 -5 -3 7 15 -11 -2 -1 9Z"/></defs>
<path fill="url(#air)" d="M0 0H1440V900H0Z"/>
<g class="sun"><circle cx="1100" cy="360" r="161" fill="#ffebba" opacity=".24"/><circle cx="1100" cy="360" r="133" fill="#fff6cc"/></g>
<g fill="#fff8e8" opacity=".7" class="wind">${series(14, (i) => `<path transform="translate(${rand() * 1540 - 80} ${150 + rand() * 330}) scale(${rand() * 1.4 + 0.3})" d="M-88 0Q-60 -6 -31 -6Q-5 -24 27 -9L108 0Z"/>`)}</g>
<g id="birds" stroke="#223456" fill="none" stroke-width="2">${series(7, (i) => `<path transform="translate(${830 + rand() * 160} ${180 + rand() * 110}) scale(${0.4 + rand()})" d="M-12 -4Q-3 -4 0 2Q4 -5 12 -6"/>`)}</g>
${ridge(
  [
    [0, 550],
    [190, 590],
    [380, 550],
    [590, 583],
    [759, 458],
    [841, 490],
    [1003, 337],
    [1073, 411],
    [1140, 374],
    [1300, 504],
    [1440, 390],
  ],
  "#c58e91",
  15,
)}
<path fill="#fff0dc" d="M897 446L1004 337 1073 418 1020 382 1038 418 992 374 961 420 973 387ZM1083 413L1140 375 1204 431 1142 399 1157 422 1120 400Z"/>
${ridge(
  [
    [0, 557],
    [260, 629],
    [540, 617],
    [774, 516],
    [890, 548],
    [1090, 457],
    [1200, 489],
    [1440, 342],
  ],
  "#a67387",
  10,
)}
${ridge(
  [
    [0, 638],
    [365, 696],
    [710, 592],
    [795, 632],
    [982, 504],
    [1130, 554],
    [1440, 432],
  ],
  "#805e7c",
  9,
  0.24,
)}
${ridge(
  [
    [0, 673],
    [235, 727],
    [690, 765],
    [936, 603],
    [1178, 538],
    [1440, 594],
  ],
  "#61466c",
  4,
  0.64,
)}
<g class="watchtower" transform="translate(1160 541)" stroke="#172e55" stroke-width="6" fill="none">
<path d="M-50 46L-29 -126H29L50 46M-43 5L30 -117M43 5L-30 -117M-36 -61H36M-60 -125H60M0 -180V-235"/>
<path d="M-42 -127V-167H42V-127Z" fill="#ffaf68"/><path d="M-56 -166L0 -190 56 -166Z" fill="#23395b"/><path d="M-21 -166v39M0 -166v39M21 -166v39M-59 -125v-15h118v15" stroke-width="3"/>
<path fill="#f05d38" stroke="none" d="M3 -232l51 10 -51 7Z"/></g>
${ridge(
  [
    [0, 617],
    [224, 721],
    [602, 799],
    [1040, 635],
    [1250, 571],
    [1440, 500],
  ],
  "#432f50",
  4,
  0.9,
)}
${ridge(
  [
    [0, 715],
    [310, 792],
    [575, 858],
    [990, 770],
    [1440, 625],
  ],
  "#112644",
  4,
  1.2,
)}
<g id="trees" fill="#0c203c">${[24, 68, 1340, 1400, 1430].map((x, i) => `<use href="#pine" transform="translate(${x} 855) scale(${[4, 2.4, 4, 6, 8][i]})"/>`).join("")}</g>
${stage ? `<path id="road" d="M805 880 C1370 795 1300 752 1030 731 S1280 625 1150 554" fill="none" stroke="#ffcd8a" stroke-width="9" stroke-linecap="round"/><g id="walker"><circle r="24" fill="#ffcd8a66"/><circle r="12" fill="#ff6632" stroke="white" stroke-width="5"/></g>` : ""}
<rect width="100%" height="100%" filter="url(#grain)" opacity=".115" style="mix-blend-mode:multiply"/></svg>`;
}
