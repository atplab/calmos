/* Décors « Atlantide » de l'aquarium : arche de pierre (les poissons la traversent et s'amusent), lucioles de mer,
   statue antique couverte d'algues, épave aux coraux, colonnes brisées et arche engloutie.
   Chaque décor est dessiné d'un seul bloc : les pièces se touchent (pas de morceau flottant) et ce qui dépasse est
   coupé par un clipPath. Le toucher joue une animation propre à chaque décor (classe .dtap posée par act.aqdc). */
(() => {
  if (typeof DECO === "undefined" || typeof DECO_G === "undefined" || DECO.some((d) => d.id === "arche")) return;
  const f = (n) => +n.toFixed(1);
  const pt = (cx, cy, r, a) => [f(cx + r * Math.cos((a * Math.PI) / 180)), f(cy - r * Math.sin((a * Math.PI) / 180))];
  const stone = (id, a = "#c3cdca", b = "#93a3a4", c = "#5d7176", W = 100) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const kelpG = (id) =>
    `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#17703f"/><stop offset=".6" stop-color="#34a85a"/><stop offset="1" stop-color="#8be59a"/></linearGradient>`;
  const sandG = (id) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c28e"/><stop offset="1" stop-color="#a98f5c"/></linearGradient>`;
  /* algue qui pousse vers le haut depuis (x,y) ; le pied est placé un peu DANS la pierre */
  const blade = (g, x, y, h, w, d, o) =>
    `<g class="atSw" style="animation-duration:${d}s;animation-delay:${-o}s"><path d="M${f(x - w)} ${y}C${f(x - w * 3)} ${f(y - h * 0.4)} ${f(x + w * 2)} ${f(y - h * 0.65)} ${f(x + w * 0.4)} ${f(y - h)}C${f(x + w * 3)} ${f(y - h * 0.6)} ${f(x + w * 3.2)} ${f(y - h * 0.3)} ${f(x + w)} ${y}Z" fill="url(#${g})"/></g>`;
  /* algue qui pend depuis (x,y) */
  const drape = (g, x, y, h, w, d, o) =>
    `<g class="atSw atSwT" style="animation-duration:${d}s;animation-delay:${-o}s"><path d="M${f(x - w)} ${y}C${f(x - w * 3)} ${f(y + h * 0.4)} ${f(x + w * 2)} ${f(y + h * 0.65)} ${f(x + w * 0.4)} ${f(y + h)}C${f(x + w * 3)} ${f(y + h * 0.6)} ${f(x + w * 3.2)} ${f(y + h * 0.3)} ${f(x + w)} ${y}Z" fill="url(#${g})"/></g>`;
  /* corail branchu : sa base arrondie est posée sur la pierre/le bois */
  const coral = (x, y, s, c1, c2, d, o) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="atSw" style="animation-duration:${d}s;animation-delay:${-o}s"><g class="atGr"><ellipse cx="0" cy="1" rx="5.5" ry="3" fill="${c1}"/><g fill="none" stroke="${c1}" stroke-width="2.6" stroke-linecap="round"><path d="M0 1C0 -5 -1 -9 -3 -14"/><path d="M0 1C1 -6 2 -10 5 -15"/><path d="M-1 -4C-4 -7 -6 -9 -8 -9"/><path d="M1 -7C4 -9 7 -9 8.5 -8"/></g><g fill="${c2}"><circle cx="-3" cy="-14.4" r="1.5"/><circle cx="5" cy="-15.4" r="1.5"/><circle cx="-8" cy="-9.2" r="1.3"/><circle cx="8.6" cy="-8.2" r="1.3"/></g></g></g></g>`;
  /* corail tubulaire */
  const tubes = (x, y, s, c1, c2, d, o) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="atSw" style="animation-duration:${d}s;animation-delay:${-o}s"><g class="atGr"><ellipse cx="0" cy="1" rx="6" ry="3" fill="${c1}"/><path d="M-5 1V-6a1.7 1.7 0 0 1 3.4 0V1Z" fill="${c1}"/><path d="M-1.7 1V-12a1.7 1.7 0 0 1 3.4 0V1Z" fill="${c1}"/><path d="M1.6 1V-8a1.7 1.7 0 0 1 3.4 0V1Z" fill="${c1}"/><g fill="${c2}"><ellipse cx="-3.3" cy="-6" rx="1.2" ry=".7"/><ellipse cx="0" cy="-12" rx="1.2" ry=".7"/><ellipse cx="3.3" cy="-8" rx="1.2" ry=".7"/></g></g></g></g>`;
  const bub = (x, y) =>
    `<g class="dqTB" fill="#dff6ff" fill-opacity=".3" stroke="#fff" stroke-width="1">${[
      [-3, 2.2],
      [2, 3],
      [6, 1.8],
      [-1, 1.5],
      [4, 2.4],
    ]
      .map(([dx, r], i) => `<circle style="animation-delay:${(i * 0.08).toFixed(2)}s" cx="${x + dx}" cy="${y}" r="${r}"/>`)
      .join("")}</g>`;
  const spk = (l) =>
    `<g class="dqTS">${l
      .map(
        ([x, y, s], i) =>
          `<g style="animation-delay:${(i * 0.09).toFixed(2)}s"><path d="M${x} ${f(y - s)}l${f(0.3 * s)} ${f(0.7 * s)} ${f(0.7 * s)} ${f(0.3 * s)} ${f(-0.7 * s)} ${f(0.3 * s)} ${f(-0.3 * s)} ${f(0.7 * s)} ${f(-0.3 * s)} ${f(-0.7 * s)} ${f(-0.7 * s)} ${f(-0.3 * s)} ${f(0.7 * s)} ${f(-0.3 * s)}z" fill="#fff6c8"/></g>`,
      )
      .join("")}</g>`;
  const line = "stroke=\"#2b3f46\" stroke-opacity=\".34\" fill=\"none\" stroke-linecap=\"round\"";

  /* ---------- 1. Arche de pierre à traverser ---------- */
  const arche = (() => {
    const body = "M8 90V44A42 42 0 0 1 92 44V90H70V44A20 20 0 0 0 30 44V90Z";
    let j = "M8 44H30M70 44H92M8 56H30M8 68H30M8 80H30M70 56H92M70 68H92M70 80H92";
    for (let a = 165; a >= 15; a -= 15) {
      const [x1, y1] = pt(50, 44, 20, a),
        [x2, y2] = pt(50, 44, 42, a);
      j += `M${x1} ${y1}L${x2} ${y2}`;
    }
    const k1 = pt(50, 44, 20, 97.5),
      k2 = pt(50, 44, 42, 97.5),
      k3 = pt(50, 44, 42, 82.5),
      k4 = pt(50, 44, 20, 82.5);
    const key = `M${k1}L${k2}A42 42 0 0 1 ${k3}L${k4}A20 20 0 0 0 ${k1}Z`;
    const moss = [128, 100, 72, 45]
      .map((a, i) => {
        const [x, y] = pt(50, 44, 42, a);
        return `<ellipse cx="${x}" cy="${y}" rx="${8 - i}" ry="3.6" fill="#3f9a5c" opacity=".8"/>`;
      })
      .join("");
    const hang = [
      [108, 6, 15],
      [90, 5, 19],
      [72, 6, 13],
    ]
      .map(([a, o, h], i) => {
        const [x, y] = pt(50, 44, 21, a);
        return drape("DatK", x, y, h, 1.5, 3.4 + i * 0.5, o);
      })
      .join("");
    const [c1x, c1y] = pt(50, 44, 41, 135),
      [c2x, c2y] = pt(50, 44, 41, 48);
    return (
      `<defs>${stone("DatS")}${kelpG("DatK")}${sandG("DatD")}<clipPath id="DatC"><path d="${body}"/></clipPath></defs>` +
      `<path class="stn" d="${body}" fill="url(#DatS)"/>` +
      `<g clip-path="url(#DatC)"><path d="M10 44A40 40 0 0 1 90 44" stroke="#eef6f3" stroke-opacity=".28" stroke-width="1.4" fill="none"/><path d="${key}" fill="#dfe7e4" opacity=".5"/><path d="${j}" ${line} stroke-width=".8"/><path d="M30 44A20 20 0 0 1 70 44" stroke="#22343a" stroke-opacity=".3" stroke-width="2.6" fill="none"/><path d="M14 58l3 5-2 4 3 4M84 70l-3 5 2 4M65 12l-2 5 3 3" ${line} stroke-width="1"/>${moss}<ellipse cx="19" cy="89" rx="14" ry="5" fill="#3f9a5c" opacity=".8"/><ellipse cx="81" cy="89" rx="14" ry="5" fill="#3f9a5c" opacity=".8"/></g>` +
      `<rect class="stn" x="4" y="83" width="30" height="7" rx="1.5" fill="url(#DatS)"/><rect class="stn" x="66" y="83" width="30" height="7" rx="1.5" fill="url(#DatS)"/>` +
      hang +
      blade("DatK", 10, 85, 22, 1.6, 3.6, 0) +
      blade("DatK", 28, 85, 15, 1.4, 3, 1.2) +
      blade("DatK", 74, 85, 17, 1.4, 3.3, 0.6) +
      blade("DatK", 90, 85, 26, 1.7, 4, 1.8) +
      coral(c1x, c1y + 1, 0.55, "#ff7aa2", "#ffe0ea", 4, 0.5) +
      coral(c2x, c2y + 1, 0.5, "#ffa05a", "#ffe6c8", 4.4, 1.4) +
      `<path d="M0 90V86C14 82 28 88 50 88C72 88 86 82 100 86V90Z" fill="url(#DatD)"/>` +
      `<circle class="atRing" cx="50" cy="62" r="10" fill="none" stroke="#d8fbff" stroke-width="1.6"/>` +
      bub(50, 80) +
      spk([
        [38, 30, 4],
        [62, 34, 3.4],
        [50, 18, 3],
      ])
    );
  })();

  /* ---------- 2. Lucioles de mer ---------- */
  const lucioles = (() => {
    const P = [
      [30, 34, 10, -8, 12, 6, -6, 14, 7, 3.2],
      [52, 26, -12, 8, 8, 12, -10, -4, 6, 3.8],
      [70, 40, 8, -12, -12, -6, 6, 10, 7, 4.4],
      [40, 56, -10, -6, 10, -12, 4, 12, 7, 3.6],
      [62, 62, 12, 6, -8, 12, -12, -6, 6, 4.1],
      [24, 64, 8, -10, 14, 4, -4, -12, 6, 4.8],
      [78, 62, -10, -8, -6, 12, 8, 6, 6, 3.4],
      [48, 44, 10, 10, -10, -8, 6, -12, 8, 5],
      [34, 78, 12, -6, 6, -14, -8, -6, 6, 3.9],
      [60, 82, -8, -10, 10, -6, 6, 8, 6, 4.6],
      [16, 46, 10, 8, 8, -10, -6, 10, 5, 4.2],
      [84, 46, -8, 10, -10, -8, 8, -4, 5, 5.2],
    ];
    return (
      `<defs><radialGradient id="DlcG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8ffff" stop-opacity=".95"/><stop offset=".3" stop-color="#8ff0ff" stop-opacity=".5"/><stop offset="1" stop-color="#4fd8ff" stop-opacity="0"/></radialGradient></defs>` +
      P.map(
        ([x, y, ax, ay, bx, by, cx, cy, r, d], i) =>
          `<g class="atF" style="--ax:${ax}px;--ay:${ay}px;--bx:${bx}px;--by:${by}px;--cx:${cx}px;--cy:${cy}px;--sx:${f((x - 50) * 0.9)}px;--sy:${f((y - 50) * 0.9)}px;animation-duration:${d * 2.2}s;animation-delay:${-i * 1.3}s"><circle class="atFl" style="animation-duration:${(d * 0.55).toFixed(1)}s;animation-delay:${-i * 0.7}s" cx="${x}" cy="${y}" r="${r}" fill="url(#DlcG)"/><circle cx="${x}" cy="${y}" r="1.5" fill="#f4ffff"/></g>`,
      ).join("")
    );
  })();

  /* ---------- 3. Statue antique recouverte d'algues ---------- */
  const statue = (() => {
    const robe = "M31 132C31 114 36 100 38 84L38 68C38 63 43 60 50 60C57 60 62 63 62 68L62 84C64 100 69 114 69 132Z";
    const clip = `<clipPath id="DasC"><path d="${robe}"/><ellipse cx="50" cy="46" rx="9.5" ry="11"/><rect x="45" y="52" width="10" height="12"/><rect x="22" y="130" width="56" height="14" rx="2"/><rect x="12" y="142" width="76" height="16" rx="2"/></clipPath>`;
    return (
      `<defs>${stone("DasS", "#cdd6d2", "#9aa9a8", "#627479")}${kelpG("DasK")}${sandG("DasD")}${clip}<radialGradient id="DasG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bff4ff" stop-opacity=".9"/><stop offset="1" stop-color="#7ad0f8" stop-opacity="0"/></radialGradient></defs>` +
      /* trident (derrière la main) */
      `<g class="stn"><rect x="29" y="18" width="2" height="113" fill="#7f9193"/><path d="M30 2L32.4 22H27.6Z" fill="#a9b8b6"/><path d="M22 9V14Q22 22 30 22Q38 22 38 14V9" stroke="#a9b8b6" stroke-width="2" fill="none"/><path d="M22 3l2.4 6.4h-4.8zM38 3l2.4 6.4h-4.8z" fill="#a9b8b6"/></g>` +
      `<circle class="atGl" cx="30" cy="10" r="15" fill="url(#DasG)"/>` +
      /* socle */
      `<rect class="stn" x="12" y="142" width="76" height="16" rx="2" fill="url(#DasS)"/><rect class="stn" x="22" y="130" width="56" height="14" rx="2" fill="url(#DasS)"/><path d="M12 150H88M22 137H78" ${line} stroke-width=".9"/>` +
      /* corps */
      `<path class="stn" d="${robe}" fill="url(#DasS)"/><rect class="stn" x="45" y="52" width="10" height="12" fill="url(#DasS)"/>` +
      `<g clip-path="url(#DasC)"><path d="M43 132C44 118 43 106 45 92M50 132C50 118 51 106 50 94M57 132C57 120 58 110 57 96M40 74Q50 84 60 76" ${line} stroke-width="1.1"/><path d="M38 70C38 90 36 108 31 132" stroke="#eef6f3" stroke-opacity=".3" stroke-width="2" fill="none"/><ellipse cx="50" cy="136" rx="30" ry="4" fill="#3f9a5c" opacity=".75"/><ellipse cx="80" cy="150" rx="9" ry="4" fill="#3f9a5c" opacity=".75"/><ellipse cx="18" cy="150" rx="7" ry="3.4" fill="#3f9a5c" opacity=".75"/><ellipse cx="62" cy="76" rx="5" ry="9" fill="#3f9a5c" opacity=".55"/></g>` +
      /* bras : celui de gauche tient le trident, celui de droite pend le long de la robe */
      `<path class="stn" d="M39 69Q30 70 30 84" stroke="url(#DasS)" stroke-width="7" stroke-linecap="round" fill="none"/><circle class="stn" cx="30" cy="92" r="4.6" fill="url(#DasS)"/>` +
      `<path class="stn" d="M61 69Q69 78 68 100" stroke="url(#DasS)" stroke-width="7" stroke-linecap="round" fill="none"/><circle class="stn" cx="68" cy="103" r="4.2" fill="url(#DasS)"/>` +
      /* tête */
      `<g class="atHd"><ellipse class="stn" cx="50" cy="46" rx="9.5" ry="11" fill="url(#DasS)"/><path d="M40.5 44C40 34 44 30 50 30C56 30 60 34 59.5 44C58 38 54 36 50 36C46 36 42 38 40.5 44Z" fill="#7f9193"/><path d="M45 46q2 -1.5 4 0M51 46q2 -1.5 4 0M50 47v5M47.5 54q2.5 1.2 5 0" ${line} stroke-width="1"/><ellipse cx="46" cy="32" rx="4" ry="1.6" fill="#3f9a5c" opacity=".85"/></g>` +
      /* algues : qui montent du socle, qui pendent des épaules et du bras */
      blade("DasK", 26, 134, 42, 2, 3.6, 0) +
      blade("DasK", 74, 134, 36, 1.8, 3.2, 1.4) +
      blade("DasK", 17, 145, 24, 1.8, 3.8, 0.8) +
      blade("DasK", 84, 145, 28, 1.9, 4.2, 2.2) +
      drape("DasK", 41, 67, 24, 1.8, 3.4, 0.4) +
      drape("DasK", 59, 67, 19, 1.6, 3, 1.6) +
      drape("DasK", 31, 78, 15, 1.4, 2.8, 2.4) +
      `<path d="M0 160V156C14 152 28 157 50 157C72 157 86 152 100 156V160Z" fill="url(#DasD)"/>` +
      bub(52, 54) +
      spk([
        [30, 8, 4],
        [24, 14, 3],
        [38, 14, 3],
      ])
    );
  })();

  /* ---------- 4. Épave de bateau aux coraux ---------- */
  const epave = (() => {
    const hull = "M14 52L108 32C112 46 106 62 94 72C72 84 40 85 24 78C15 72 11 62 14 52Z";
    return (
      `<defs><linearGradient id="DaeH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#96653b"/><stop offset=".55" stop-color="#5f3b20"/><stop offset="1" stop-color="#3a2412"/></linearGradient>${sandG("DaeD")}${kelpG("DaeK")}<clipPath id="DaeC"><path d="${hull}"/></clipPath></defs>` +
      `<path class="stn" d="${hull}" fill="url(#DaeH)"/>` +
      `<g clip-path="url(#DaeC)"><path d="M10 60C40 64 80 54 112 42M10 68C40 74 80 64 112 52M10 76C40 82 80 72 112 61M10 84C40 90 80 80 112 70" stroke="#26150a" stroke-opacity=".4" stroke-width="1.2" fill="none"/><path d="M60 58L66 54L70 60L76 57L78 65L72 70L66 67L61 70Z" fill="#1b0f08"/><path d="M64 55V69M72 57V69" stroke="#6b4426" stroke-width="2.2" fill="none"/><path d="M14 52L108 32V37Q90 41 76 43T48 49T14 58Z" fill="#3f9a5c" opacity=".6"/><circle cx="38" cy="62" r="4.6" fill="#0e2b3c" stroke="#cfa95e" stroke-width="1.6"/><path d="M36 60.4a3 3 0 0 1 3.4-1" stroke="#fff" stroke-opacity=".6" stroke-width=".9" fill="none"/></g>` +
      `<path d="M14 52L108 32" stroke="#3a2412" stroke-width="2.2" fill="none"/>` +
      /* mât brisé, vergue, voile déchirée, hauban */
      `<path d="M49.8 10L108 32" stroke="#2b1a0e" stroke-width=".9" fill="none"/>` +
      `<g class="atTap"><path class="stn" d="M51 48L57 47L55.4 13L53.5 8L52 13L49.8 10Z" fill="#6b4426"/></g>` +
      `<g class="atSw atSwT" style="animation-duration:3.4s"><path d="M32 19L70 23L68 40L63 36L59 43L54 37L49 44L44 38L39 43L35 38Z" fill="#e0d4bb" opacity=".93"/><path d="M44 21V37M56 22V36" stroke="#9c8e72" stroke-opacity=".5" stroke-width="1" fill="none"/></g>` +
      `<path d="M30 18L72 22" stroke="#4a2c18" stroke-width="2.2" stroke-linecap="round" fill="none"/>` +
      /* sable devant la coque */
      `<path d="M0 90V76C14 71 30 76 50 78C70 80 88 72 104 70C112 68 117 72 120 74V90Z" fill="url(#DaeD)"/>` +
      /* coraux qui poussent sur le pont et sur la coque */
      coral(30, 49, 0.62, "#ff7aa2", "#ffe0ea", 4.2, 0.2) +
      tubes(46, 46.4, 0.6, "#ffb347", "#fff0cf", 4.6, 1.1) +
      coral(64, 42.4, 0.7, "#ffa05a", "#ffe6c8", 4, 2) +
      coral(82, 38.4, 0.66, "#c98aff", "#f1deff", 4.8, 0.7) +
      tubes(98, 35.4, 0.58, "#ff7aa2", "#ffe0ea", 4.4, 1.9) +
      coral(104, 71, 0.5, "#ff7aa2", "#ffe0ea", 4.1, 2.6) +
      blade("DaeK", 16, 76, 22, 1.5, 3.6, 0.5) +
      blade("DaeK", 112, 76, 18, 1.4, 3.2, 1.7) +
      bub(68, 62) +
      spk([
        [30, 30, 3.6],
        [84, 24, 3.2],
        [100, 22, 3],
      ])
    );
  })();

  /* ---------- 5. Colonnes brisées et arche engloutie ---------- */
  const ruines = (() => {
    const col = "M12 73V44L15 39L18.5 43L22 36L25 41L28 38V73Z";
    const stump = "M113 73V58L117 54L120 58L124 53L128 57V73Z";
    const arc = "M52 48A42 42 0 0 1 113.7 10.9L107.5 18.5L110.5 22L105.3 26.8A24 24 0 0 0 70 48Z";
    let fl = "";
    for (let x = 15.2; x < 28; x += 3.2) fl += `M${f(x)} 34V73`;
    return (
      `<defs>${stone("DarS", "#bfcac7", "#8e9fa0", "#5a6e73", 140)}${kelpG("DarK")}${sandG("DarD")}<clipPath id="DarA"><path d="${arc}"/><rect x="52" y="47" width="18" height="31"/></clipPath><clipPath id="DarC"><path d="${col}"/></clipPath><clipPath id="DarT"><path d="${stump}"/></clipPath></defs>` +
      `<path class="stn" d="M2 90V80Q2 77 6 77H134Q138 77 138 80V90Z" fill="url(#DarS)"/>` +
      /* colonne brisée à gauche + tambour tombé contre sa base */
      `<rect class="stn" x="9" y="72" width="22" height="6" rx="1" fill="url(#DarS)"/><path class="stn" d="${col}" fill="url(#DarS)"/><g clip-path="url(#DarC)"><path d="${fl}" ${line} stroke-width=".9"/></g>` +
      `<rect class="stn" x="31" y="66" width="22" height="12" fill="url(#DarS)"/><ellipse class="stn" cx="31" cy="72" rx="3.2" ry="6" fill="#a9b8b6"/><ellipse cx="31" cy="72" rx="1.6" ry="3.4" fill="#6f8286"/><path d="M31 68.5H53M31 71H53M31 73.5H53M31 76H53" ${line} stroke-width=".9"/>` +
      /* pilier + arche coupée net (cassure en dents) */
      `<rect class="stn" x="49" y="73" width="24" height="5" rx="1" fill="url(#DarS)"/><rect class="stn" x="52" y="47" width="18" height="31" fill="url(#DarS)"/><path class="stn" d="${arc}" fill="url(#DarS)"/>` +
      `<g clip-path="url(#DarA)"><path d="M94 24A24 24 0 0 0 70 48M94 6A42 42 0 0 0 52 48" stroke="#eef6f3" stroke-opacity=".25" stroke-width="1.6" fill="none"/><path d="M52 60H70M52 70H70M70 48H52" ${line} stroke-width=".9"/><path d="M52 48L70 48" ${line}/>${[170, 150, 130, 110, 90, 70]
        .map((a) => {
          const [x1, y1] = pt(94, 48, 24, a),
            [x2, y2] = pt(94, 48, 42, a);
          return `<path d="M${x1} ${y1}L${x2} ${y2}" ${line} stroke-width=".9"/>`;
        })
        .join("")}<ellipse cx="62" cy="76" rx="14" ry="5" fill="#3f9a5c" opacity=".8"/><ellipse cx="73" cy="12" rx="9" ry="3.6" fill="#3f9a5c" opacity=".8"/><ellipse cx="97" cy="6" rx="8" ry="3.4" fill="#3f9a5c" opacity=".8"/></g>` +
      /* souche à droite + gravats posés sur la dalle */
      `<rect class="stn" x="110" y="72" width="22" height="6" rx="1" fill="url(#DarS)"/><path class="stn" d="${stump}" fill="url(#DarS)"/><g clip-path="url(#DarT)"><path d="M116.2 50V73M119.4 50V73M122.6 50V73M125.8 50V73" ${line} stroke-width=".9"/><ellipse cx="121" cy="55" rx="8" ry="3" fill="#3f9a5c" opacity=".75"/></g>` +
      `<rect class="stn" x="86" y="70" width="9" height="8" rx="1" fill="#8e9fa0"/><rect class="stn" x="95" y="73" width="8" height="5" rx="1" fill="#a9b8b6"/>` +
      /* algues et coraux */
      (() => {
        const [a1, b1] = pt(94, 48, 24, 120),
          [a2, b2] = pt(94, 48, 24, 100),
          [a3, b3] = pt(94, 48, 24, 80),
          [c1, d1] = pt(94, 48, 41, 118),
          [c2, d2] = pt(94, 48, 41, 90);
        return (
          drape("DarK", a1, b1 - 1, 16, 1.5, 3.4, 0.2) +
          drape("DarK", a2, b2 - 1, 21, 1.6, 3.9, 1.1) +
          drape("DarK", a3, b3 - 1, 14, 1.4, 3.1, 2.1) +
          drape("DarK", 19, 41, 14, 1.4, 3.2, 0.9) +
          blade("DarK", 78, 80, 30, 1.7, 3.8, 0.3) +
          blade("DarK", 107, 80, 22, 1.5, 3.3, 1.5) +
          blade("DarK", 134, 80, 26, 1.7, 4.1, 0.7) +
          blade("DarK", 5, 80, 24, 1.6, 3.6, 1.9) +
          coral(c1, d1 + 1, 0.5, "#ff7aa2", "#ffe0ea", 4.2, 0.4) +
          coral(c2, d2 + 1, 0.46, "#ffa05a", "#ffe6c8", 4.6, 1.7) +
          tubes(42, 66.4, 0.5, "#c98aff", "#f1deff", 4.3, 1) +
          coral(121, 54.4, 0.46, "#ff7aa2", "#ffe0ea", 4, 2.2)
        );
      })() +
      `<path d="M0 90V85C25 81 55 87 85 84C110 82 128 85 140 83V90Z" fill="url(#DarD)"/>` +
      `<ellipse class="atDust" cx="42" cy="82" rx="9" ry="3" fill="#e6d6a8"/><ellipse class="atDust" style="animation-delay:.12s" cx="100" cy="82" rx="8" ry="2.8" fill="#e6d6a8"/>` +
      bub(20, 38) +
      spk([
        [92, 16, 3.6],
        [24, 30, 3],
        [122, 46, 3],
      ])
    );
  })();

  /* ---------- enregistrement ---------- */
  DECO_G.some((g) => g[0] === "atl") || DECO_G.splice(1, 0, ["atl", "Atlantide"]);
  DECO.push(
    { id: "arche", g: "atl", n: "Arche de pierre", p: 200, x: 34, w: 26, ar: 1.111, vb: "0 0 100 90", svg: arche },
    { id: "lucioles", g: "atl", k: "float", n: "Lucioles de mer", p: 120, x: 62, w: 20, b: 46, svg: lucioles },
    { id: "statue", g: "atl", n: "Statue d’Atlantide", p: 260, x: 6, w: 16, ar: 0.625, vb: "0 0 100 160", svg: statue },
    { id: "epave", g: "atl", n: "Épave aux coraux", p: 300, x: 52, w: 32, ar: 1.333, vb: "0 0 120 90", svg: epave },
    { id: "ruines", g: "atl", n: "Colonnes et arche engloutie", p: 240, x: 62, w: 34, ar: 1.556, vb: "0 0 140 90", svg: ruines },
  );

  /* ---------- poissons qui traversent l'arche ---------- */
  const tk = () => document.querySelector("#tank");
  const arches = () => [...document.querySelectorAll('#tank .dc[data-id^="arche"]')];
  /* repère de l'arche : centre à l'écran, taille réelle (sans rotation) et angle */
  const frame = (a) => {
    const r = a.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, W: a.offsetWidth || r.width, H: a.offsetHeight || r.height, rot: ((parseFloat(a.style.rotate) || 0) * Math.PI) / 180 };
  };
  const toLocal = (F, x, y) => {
    const dx = x - F.cx,
      dy = y - F.cy,
      c = Math.cos(-F.rot),
      s = Math.sin(-F.rot);
    return [50 + ((dx * c - dy * s) / F.W) * 100, 45 + ((dx * s + dy * c) / F.H) * 90];
  };
  const toScreen = (F, lx, ly) => {
    const dx = ((lx - 50) / 100) * F.W,
      dy = ((ly - 45) / 90) * F.H,
      c = Math.cos(F.rot),
      s = Math.sin(F.rot);
    return [F.cx + dx * c - dy * s, F.cy + dx * s + dy * c];
  };
  const inside = (lx, ly) => lx > 34 && lx < 66 && ly > 30 && ly < 84;
  const calm = () => document.body.classList.contains("calm");
  const busy = () => {
    const t = tk();
    return !t || t.classList.contains("ed") || document.hidden || !!document.querySelector("#aqsh.open") || t.dataset.dirty === "1" || (typeof AQS !== "undefined" && AQS && Object.values(AQS.F).some((e) => "done" !== e.mode));
  };
  const cool = new WeakMap();
  const emo = ["✨", "💙", "🫧", "⭐"];
  /* animation d'amusement : boucle, saut joyeux ou tonneau, avec des petites étincelles */
  const play = (fx, arch) => {
    const t = tk();
    if (!t) return;
    const i = (cool.get(fx) || { n: 0 }).n + 1;
    cool.set(fx, { t: Date.now(), n: i });
    fx.classList.remove("atP0", "atP1", "atP2");
    fx.getBoundingClientRect();
    fx.classList.add("atP" + (i % 3));
    setTimeout(() => fx.classList.remove("atP0", "atP1", "atP2"), 1900);
    if (arch) {
      arch.classList.remove("dtap");
      arch.getBoundingClientRect();
      arch.classList.add("dtap");
      clearTimeout(arch._dt);
      arch._dt = setTimeout(() => arch.classList.remove("dtap"), 2100);
    }
    if (!calm()) {
      const q = t.getBoundingClientRect(),
        r = (fx.querySelector(".fi") || fx).getBoundingClientRect();
      for (let k = 0; k < 4; k++) {
        const e = document.createElement("i");
        e.className = "atFx";
        e.textContent = emo[(k + i) % emo.length];
        e.style.left = r.left - q.left + r.width * (0.2 + 0.2 * k) + "px";
        e.style.top = r.top - q.top + r.height * 0.3 + "px";
        e.style.animationDelay = k * 0.12 + "s";
        t.appendChild(e);
        setTimeout(() => e.remove(), 1900);
      }
    }
    typeof sfx === "function" && sfx(660 + (i % 3) * 110, 0.14);
  };
  const fishes = () => [...document.querySelectorAll("#tank .fx")].filter((e) => parseFloat(getComputedStyle(e).opacity) > 0.5);
  /* un poisson qui passe dans l'ouverture s'amuse (au plus une fois toutes les 7 s) */
  setInterval(() => {
    if (busy()) return;
    const A = arches();
    if (!A.length) return;
    const Fs = A.map((a) => [a, frame(a)]);
    fishes().forEach((fx) => {
      const c = cool.get(fx);
      if (c && Date.now() - c.t < 7000) return;
      const r = (fx.querySelector(".fi") || fx).getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      for (const [a, F] of Fs) {
        const [lx, ly] = toLocal(F, x, y);
        if (inside(lx, ly)) return play(fx, a);
      }
    });
  }, 350);
  /* de temps en temps, un poisson plonge vers l'arche pour la traverser */
  const visit = () => {
    setTimeout(visit, 11000 + Math.random() * 9000);
    if (busy() || calm()) return;
    const A = arches();
    const t = tk();
    if (!A.length || !t || t.querySelector(".fx.atV")) return;
    const a = A[Math.floor(Math.random() * A.length)],
      F = frame(a),
      L = fishes().filter((e) => !(cool.get(e) && Date.now() - cool.get(e).t < 7000));
    if (!L.length) return;
    const fx = L[Math.floor(Math.random() * L.length)],
      c = (e) => {
        const r = (fx.querySelector(".fi") || fx).getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      },
      [x0] = c();
    setTimeout(() => {
      if (busy() || !fx.isConnected || !a.isConnected) return;
      const [x1, y1] = c(),
        v = (x1 - x0) / 0.5,
        [tx, ty] = toScreen(F, 50, 62),
        T = (tx - x1) / v;
      if (Math.abs(v) < 2 || !(T > 1.2 && T < 11)) return;
      const q = t.getBoundingClientRect(),
        top0 = fx.offsetTop,
        top1 = Math.max(0, Math.min(q.height - fx.offsetHeight, top0 + (ty - y1))),
        cross = (F.W * 0.4) / Math.abs(v),
        total = T + cross + 1.8;
      fx.classList.add("atV");
      const an = fx.animate(
        [
          { top: top0 + "px", offset: 0 },
          { top: top1 + "px", offset: Math.min(0.9, (T * 0.6) / total) },
          { top: top1 + "px", offset: Math.min(0.95, (T + cross) / total) },
          { top: top0 + "px", offset: 1 },
        ],
        { duration: total * 1000, easing: "ease-in-out" },
      );
      an.onfinish = an.oncancel = () => fx.classList.remove("atV");
    }, 500);
  };
  setTimeout(visit, 9000);
})();
