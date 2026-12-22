/* « Un noël pour Zeni » : pages illustrées (2 à 4 par chapitre), même livre que le voyage (sBk). */
const XZF = {
  pensif:
    '<ellipse cx="-5.6" cy="-22.4" rx="3" ry="3.6" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><ellipse cx="5.6" cy="-22.4" rx="3" ry="3.6" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-4.4" cy="-22.8" r="1.9" fill="#3a3478"/><circle cx="6.8" cy="-22.8" r="1.9" fill="#3a3478"/><circle cx="-3.8" cy="-23.6" r=".6" fill="#fff"/><circle cx="7.4" cy="-23.6" r=".6" fill="#fff"/><path d="M-2.2 -15.6q2.2 .9 4.4 0" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  triste:
    '<ellipse cx="-5.8" cy="-22" rx="2.5" ry="3" fill="#3a3478"/><ellipse cx="5.8" cy="-22" rx="2.5" ry="3" fill="#3a3478"/><circle cx="-5" cy="-23" r=".9" fill="#fff"/><circle cx="6.6" cy="-23" r=".9" fill="#fff"/><path d="M-3.2 -14q3.2 -2.8 6.4 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  larme:
    '<ellipse cx="-5.8" cy="-22" rx="2.8" ry="3.3" fill="#3a3478"/><ellipse cx="5.8" cy="-22" rx="2.8" ry="3.3" fill="#3a3478"/><circle cx="-4.9" cy="-23.2" r="1.2" fill="#fff"/><circle cx="6.7" cy="-23.2" r="1.2" fill="#fff"/><circle cx="-6.6" cy="-20.8" r=".6" fill="#fff"/><circle cx="5" cy="-20.8" r=".6" fill="#fff"/><path class="xtr" d="M-7.6 -18.6q-2 3.2 0 4.8q2 -1.6 0 -4.8z" fill="#9fd8ff" stroke="#6fb4e8" stroke-width=".5"/><path d="M-3 -13.6q1.5 -2.2 3 -1.2q1.5 -1 3 1.2" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  surpris:
    '<circle cx="-5.8" cy="-22.6" r="3.4" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="5.8" cy="-22.6" r="3.4" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-6.6" cy="-22.4" r="1.7" fill="#3a3478"/><circle cx="5" cy="-22.4" r="1.7" fill="#3a3478"/><circle cx="-7" cy="-23.1" r=".55" fill="#fff"/><circle cx="4.6" cy="-23.1" r=".55" fill="#fff"/><ellipse cx="0" cy="-14.6" rx="2" ry="2.6" fill="#6a5fc8"/>',
  hume:
    '<path d="M-9 -22.4q2.8 2.8 5.6 0M3.4 -22.4q2.8 2.8 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-3.4 -16.4q3.4 3.6 6.8 0z" fill="#7a6cc0" stroke="#7a6cc0" stroke-width="1" stroke-linejoin="round"/><ellipse cx="0" cy="-14.6" rx="1.6" ry="1" fill="#ff9fb0"/>',
  timide:
    '<ellipse cx="-6" cy="-21.6" rx="2.3" ry="2.8" fill="#3a3478"/><ellipse cx="5.4" cy="-21.6" rx="2.3" ry="2.8" fill="#3a3478"/><circle cx="-6.6" cy="-20.6" r=".8" fill="#fff"/><circle cx="4.8" cy="-20.6" r=".8" fill="#fff"/><path d="M-2.8 -14.8q1.4 -1.2 2.8 0t2.8 0" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.6" rx="3.4" ry="2" fill="#ff9fb8" opacity=".6"/><ellipse cx="11" cy="-16.6" rx="3.4" ry="2" fill="#ff9fb8" opacity=".6"/>',
  doux:
    '<ellipse cx="-5.6" cy="-22.4" rx="2.6" ry="3.2" fill="#3a3478"/><ellipse cx="5.6" cy="-22.4" rx="2.6" ry="3.2" fill="#3a3478"/><circle cx="-4.7" cy="-23.5" r="1" fill="#fff"/><circle cx="6.5" cy="-23.5" r="1" fill="#fff"/><path d="M-3 -16q3 2.4 6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  attendri:
    '<path d="M-9 -22.8q2.8 2.4 5.6 0M3.4 -22.8q2.8 2.4 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="-9.6" cy="-19.6" r=".9" fill="#bfe6ff"/><path d="M-3.4 -15.8q3.4 2.8 6.8 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".55"/><ellipse cx="11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".55"/>',
};
const XZH =
  '<circle cx="-14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/><circle cx="14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/>';
const XZS =
  '<path d="M-12.6 -6Q0 .6 12.6 -6L12.4 -1.4Q0 5 -12.4 -1.4Z" fill="#d9364a"/><path d="M-12.4 -3.6Q0 2.6 12.4 -3.6" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none" stroke-dasharray="2 2"/><path d="M5 -1.4l3.4 11.6-5.4 1.2-1.4-12z" fill="#c02a3e"/><path d="M3.4 9.6l5 -1.1M3.8 11.4l5 -1.1" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/>';
/* k clé, (x,y) position des pieds, s échelle, f visage, o : fl miroir, r rotation, h mains [[x,y],[x,y]], c classe */
const xZ = (k, x, y, s, f, o = {}) => {
  let b = GUYSVG.replace(/<g class="gtl">.*?<\/g>/, "").replace(PCZ.EY, XZF[f] || PCZ.EY);
  const h = o.h
    ? o.h
        .map(
          ([a, c]) => `<circle cx="${a}" cy="${c}" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/>`,
        )
        .join("")
    : XZH;
  b = b.replace(XZH, XZS + h);
  return `<g transform="translate(${x} ${y - 19 * s - 9}) rotate(${o.r || 0}) scale(${o.fl ? -s : s} ${s})"><g class="${o.c || "prbob"}">${ZJ.h(pcR(b, k), { sans: "cou corps ami effet" })}</g></g>`;
};
const xNs = (k, a, b, c) =>
  `<defs><linearGradient id="xs${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="xg${k}"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient><filter id="xb${k}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="300" height="210" fill="url(#xs${k})"/>`;
const xNst = (R, n, ym) =>
  Array.from(
    { length: n },
    () =>
      `<circle cx="${(300 * R()) | 0}" cy="${(ym * R()) | 0}" r="${(0.5 + R()).toFixed(1)}" fill="#fff" class="prtw" style="animation-delay:-${(4 * R()).toFixed(1)}s"/>`,
  ).join("");
const xNmo = (k, x, y, q) =>
  `<circle cx="${x}" cy="${y}" r="${3 * q}" fill="url(#xg${k})" opacity=".6"/><circle cx="${x}" cy="${y}" r="${q}" fill="#fff7dc"/><circle cx="${x - q * 0.3}" cy="${y - q * 0.2}" r="${q * 0.22}" fill="#eadfb8" opacity=".6"/>`;
const xNsn = (R, n, o = 0.85) =>
  Array.from(
    { length: n },
    () =>
      `<g class="xsn" style="animation-duration:${(8 + 8 * R()).toFixed(1)}s;animation-delay:-${(16 * R()).toFixed(1)}s"><circle cx="${(310 * R() - 5) | 0}" cy="214" r="${(0.8 + 1.6 * R()).toFixed(1)}" fill="#fff" opacity="${(o * (0.5 + 0.5 * R())).toFixed(2)}"/></g>`,
  ).join("");
const xNgr = (y, c = "#eef6ff", d = "#cfe0f4") =>
  `<path d="M-10 ${y}Q60 ${y - 8} 140 ${y - 2}T310 ${y - 4}V215H-10Z" fill="${d}"/><path d="M-10 ${y + 6}Q80 ${y - 2} 160 ${y + 5}T310 ${y + 2}V215H-10Z" fill="${c}"/>`;
const xNpi = (x, y, h, c = "#1f5a4c", n = 1) => {
  const w = h * 0.42;
  let o = `<rect x="${x - h * 0.04}" y="${y - h * 0.14}" width="${h * 0.08}" height="${h * 0.14}" fill="#5a3e3a"/>`;
  for (let i = 0; i < 3; i++) {
    const b = y - h * 0.1 - i * h * 0.26,
      ww = w * (1 - i * 0.24);
    o += `<path d="M${x - ww} ${b}L${x} ${b - h * 0.42}L${x + ww} ${b}Z" fill="${scMix(c, "#2f8a6a", i * 0.2)}"/>`;
    n && (o += `<path d="M${x - ww * 0.8} ${b - 1}Q${x} ${b - h * 0.12} ${x + ww * 0.8} ${b - 1}" stroke="#fff" stroke-width="${(h * 0.05).toFixed(1)}" stroke-linecap="round" fill="none" opacity=".85"/>`);
  }
  return o;
};
const xNho = (k, x, y, w, h, wall, roof, lit = 1, R = Math.random) => {
  let o = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}"/><path d="M${x - 6} ${y - h}L${x + w / 2} ${y - h - w * 0.45}L${x + w + 6} ${y - h}Z" fill="${roof}"/><path d="M${x - 6} ${y - h}L${x + w / 2} ${y - h - w * 0.45}L${x + w + 6} ${y - h}L${x + w + 2} ${y - h + 3}Q${x + w / 2} ${y - h - w * 0.3} ${x - 2} ${y - h + 3}Z" fill="#fff" opacity=".9"/>`;
  const nw = Math.max(1, Math.floor(w / 22));
  for (let i = 0; i < nw; i++) {
    const wx = x + (w / nw) * (i + 0.5) - 6,
      on = lit && R() > 0.25;
    o += `<rect x="${wx}" y="${y - h * 0.72}" width="12" height="13" rx="2" fill="${on ? "#ffd479" : "#2b3460"}"/>${on ? `<circle cx="${wx + 6}" cy="${y - h * 0.72 + 6}" r="16" fill="url(#xg${k})"/>` : ""}<path d="M${wx + 6} ${y - h * 0.72}v13M${wx} ${y - h * 0.72 + 6.5}h12" stroke="${wall}" stroke-width="1.2"/>`;
  }
  return o;
};
const xNga = (x1, y1, x2, y2, n, R, sag = 10) => {
  const mx = (x1 + x2) / 2,
    my = Math.max(y1, y2) + sag,
    C = ["#ff5468", "#ffd32a", "#5fe08a", "#6ec6ff", "#ff9bd0"];
  let o = `<path d="M${x1} ${y1}Q${mx} ${my + sag} ${x2} ${y2}" stroke="#2d5a3a" stroke-width="1.4" fill="none"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n,
      x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
      y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (my + sag) + t * t * y2;
    o += `<circle class="prtw" style="animation-delay:-${(4 * R()).toFixed(1)}s" cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" r="2.2" fill="${C[i % 5]}"/>`;
  }
  return o;
};
const xNla = (k, x, y, h) =>
  `<circle cx="${x}" cy="${y - h}" r="34" fill="url(#xg${k})"/><rect x="${x - 1.6}" y="${y - h}" width="3.2" height="${h}" fill="#26304e"/><path d="M${x - 6} ${y - h - 2}h12l-2 -10h-8z" fill="#ffe7a8" stroke="#26304e" stroke-width="1.6"/><path d="M${x - 7} ${y - h - 12}h14l-7 -5z" fill="#26304e"/><path d="M${x - 7} ${y - h - 13}h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
/* silhouette de passant : col manteau, s échelle, kid = enfant, bras levé vers (ax,ay) relatif */
const xNpe = (x, y, s, col, o = {}) => {
  const hat = o.hat || "#e8eef8",
    sc = o.sc || "#e5293f";
  return `<g transform="translate(${x} ${y}) scale(${o.fl ? -s : s} ${s})"><ellipse cx="0" cy="0" rx="10" ry="2.4" fill="#000" opacity=".12"/><path d="M-9 0Q-10 -24 -6 -30Q0 -33 6 -30Q10 -24 9 0Z" fill="${col}"/>${o.arm ? `<path d="M5 -26Q${o.arm[0] / 2 + 6} ${o.arm[1] / 2 - 18} ${o.arm[0]} ${o.arm[1]}" stroke="${col}" stroke-width="4.4" stroke-linecap="round" fill="none"/>` : ""}<rect x="-6.4" y="-33" width="12.8" height="4" rx="2" fill="${sc}"/><circle cx="0" cy="-40" r="7.4" fill="${o.sk || "#f3d2b4"}"/><path d="M-7.6 -41Q0 -54 7.6 -41Z" fill="${hat}"/><circle cx="0" cy="-49" r="2.6" fill="${hat}"/>${o.f ? `<path d="M-3.6 -40.6q1.4 1.4 2.8 0M.8 -40.6q1.4 1.4 2.8 0" stroke="#5a3a3a" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M-2 -37q2 2.4 4 0z" fill="#b24a5a"/><circle cx="-4.6" cy="-37.6" r="1.4" fill="#ff9f9f" opacity=".6"/><circle cx="4.6" cy="-37.6" r="1.4" fill="#ff9f9f" opacity=".6"/>` : ""}</g>`;
};
/* membre de la famille (vue intérieure) */
const xNfa = (x, y, s, col, sk, hair, o = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0Q-13 -22 -8 -27Q0 -30 8 -27Q13 -22 12 0Z" fill="${col}"/>${o.arm ? `<path d="M8 -22Q16 -30 ${o.arm[0]} ${o.arm[1]}" stroke="${col}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="${o.arm[0]}" cy="${o.arm[1]}" r="3" fill="${sk}"/>` : ""}<circle cx="0" cy="-38" r="10" fill="${sk}"/><path d="${o.long ? "M-11 -36Q-12 -52 0 -50Q12 -52 11 -36L10 -26Q4 -42 0 -44Q-4 -42 -10 -26Z" : "M-10.4 -38Q-10 -50 0 -49Q10 -50 10.4 -38Q4 -46 0 -45Q-4 -46 -10.4 -38Z"}" fill="${hair}"/><path d="M-5.4 -38.6q1.8 1.8 3.6 0M1.8 -38.6q1.8 1.8 3.6 0" stroke="#4a2e2a" stroke-width="1.2" fill="none" stroke-linecap="round"/>${o.laugh ? '<path d="M-3.4 -34q3.4 4.4 6.8 0z" fill="#9a3a4a"/>' : '<path d="M-2.6 -33.6q2.6 2 5.2 0" stroke="#9a3a4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>'}<circle cx="-6.4" cy="-34.6" r="2" fill="#ff8f8f" opacity=".45"/><circle cx="6.4" cy="-34.6" r="2" fill="#ff8f8f" opacity=".45"/>${o.glass ? '<g fill="none" stroke="#3a2a2a" stroke-width=".9"><circle cx="-3.6" cy="-38.4" r="3"/><circle cx="3.6" cy="-38.4" r="3"/><path d="M-.6 -38.4h1.2"/></g>' : ""}</g>`;
const xNtt = (t, s) =>
  `<text x="150" y="16" text-anchor="middle" font-size="9" fill="#fff" fill-opacity=".85" font-family="Fraunces,Georgia,serif" letter-spacing="2">${t}</text><text x="150" y="34" text-anchor="middle" font-size="16" fill="#fff" font-family="Fraunces,Georgia,serif" stroke="#1b2150" stroke-opacity=".45" stroke-width="3" paint-order="stroke">${s}</text>`;
const xNfp = (pts) =>
  pts.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.3" fill="#b9cbe4" opacity="${(0.4 + i * 0.08).toFixed(2)}"/>`).join("");
const xNsc = (x, y, i) =>
  `<path class="xsc" style="animation-delay:-${i * 1.3}s" d="M${x} ${y}q-6 -8 0 -16t0 -16t0 -16" stroke="#ffcf8a" stroke-opacity=".6" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
/* pages : [dessin(k), texte] par chapitre (0 = prologue, n = index de XCH) */
const XPG = {
  0: [
    [
      (k) => {
        const R = rng(901);
        let o = xNs(k, "#141a4a", "#3a3f86", "#c07a8a") + xNst(R, 24, 90) + xNmo(k, 250, 52, 12);
        o += xNho(k, 18, 168, 58, 46, "#6a4e7a", "#3b2c52", 1, R) + xNho(k, 92, 170, 70, 58, "#7a5a6e", "#46304e", 1, R) + xNho(k, 178, 168, 54, 42, "#5e5a86", "#353462", 1, R);
        o += xNga(20, 124, 76, 124, 7, R, 4) + xNga(94, 114, 160, 114, 8, R, 5) + xNga(180, 128, 230, 128, 6, R, 4);
        o += xNpi(255, 172, 62) + xNpi(286, 176, 44);
        o += xNgr(170) + xNfp([[290, 200], [278, 197], [266, 199], [254, 196]]);
        o += xZ(k + "a", 236, 196, 1.15, "pensif", { fl: 1 });
        return o + xNsn(R, 34) + xNtt("PROLOGUE", "Un noël pour Zeni");
      },
      "Noël arrive. Dans le village, les fenêtres s’allument une à une et les guirlandes clignotent sous les toits enneigés.",
    ],
    [
      (k) => {
        const R = rng(902),
          C = ["#ff5468", "#ffd32a", "#5fe08a", "#6ec6ff", "#ff9bd0", "#ffb36b"];
        let o = xNs(k, "#1a1c4e", "#2c2f6e", "#4a3f7e");
        o += `<g filter="url(#xb${k})">${Array.from({ length: 18 }, (_, i) => `<circle cx="${(300 * R()) | 0}" cy="${(30 + 110 * R()) | 0}" r="${(6 + 10 * R()) | 0}" fill="${C[i % 6]}" opacity=".45"/>`).join("")}</g>`;
        o += xNgr(176, "#e8f0fc", "#c6d4ec");
        o += `<g opacity=".7"><path d="M150 70q-6 -6 0 -12q8 -4 12 2q8 -2 8 6q0 6 -8 6h-10q-4 0 -2 -2z" fill="#fff" opacity=".55"/></g>`;
        o += xZ(k + "b", 130, 198, 1.9, "triste", { h: [[-7, -6], [7, -6]], c: "prbob2" });
        return o + xNsn(R, 40);
      },
      "Mais ça n’importe peu pour Zeni. Il n’a personne à qui souhaiter « Joyeux Noël »… alors, à quoi bon le fêter ?",
    ],
    [
      (k) => {
        const R = rng(903);
        let o = xNs(k, "#101848", "#24407a", "#5a76a8") + xNst(R, 18, 70);
        o += xNpi(24, 168, 80) + xNpi(62, 162, 56, "#1a4a42") + xNpi(250, 166, 74) + xNpi(286, 170, 60, "#1a4a42");
        o += `<rect x="104" y="96" width="12" height="74" fill="#3c4670"/><rect x="184" y="96" width="12" height="74" fill="#3c4670"/><path d="M102 96h16M182 96h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M110 98Q150 62 190 98" stroke="#26304e" stroke-width="3.4" fill="none"/><path d="M112 100Q150 70 188 100" stroke="#26304e" stroke-width="1.6" fill="none"/><text x="150" y="88" text-anchor="middle" font-size="9" fill="#ffe7a8" font-family="Fraunces,Georgia,serif">Parc</text>`;
        o += xNla(k, 86, 172, 58) + xNla(k, 214, 172, 58);
        o += `<path d="M222 166h40M224 160h36" stroke="#6a4a3a" stroke-width="3.4" stroke-linecap="round"/><path d="M228 166v8M256 166v8" stroke="#3a2a2a" stroke-width="2.4"/><path d="M222 158h40" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
        o += xNgr(172) + xNfp([[24, 204], [38, 201], [52, 203], [66, 199], [80, 201], [94, 197]]);
        o += xZ(k + "c", 122, 200, 1.45, "doux", { r: 4, h: [[-15, -12], [16, -8]] });
        return o + xNsn(R, 30);
      },
      "Seul, il remonte son écharpe et décide d’aller se promener au parc du village.",
    ],
  ],
  1: [
    [
      (k) => {
        const R = rng(911);
        let o = xNs(k, "#232456", "#5a4a86", "#d08a7a") + xNst(R, 12, 50);
        o += `<rect x="150" y="62" width="150" height="112" fill="#8a4e4e"/><rect x="164" y="104" width="76" height="50" rx="3" fill="#ffd479"/><circle cx="202" cy="128" r="40" fill="url(#xg${k})"/><g fill="#c8844a"><circle cx="180" cy="146" r="6"/><circle cx="194" cy="148" r="5"/><path d="M206 150h22v-6h-22z"/></g><path d="M156 90h138l-8 14h-122z" fill="#e8434f"/><path d="M164 90l-8 14M184 90l-4 14M204 90v14M224 90l4 14M244 90l8 14M264 90l12 14" stroke="#fff" stroke-width="6" opacity=".9"/><text x="226" y="82" text-anchor="middle" font-size="10" fill="#ffe7a8" font-family="Fraunces,Georgia,serif">Pâtisserie</text><rect x="252" y="114" width="24" height="60" rx="2" fill="#5a2e2e"/>`;
        o += xNga(150, 60, 300, 60, 10, R, 4);
        o += `<g transform="translate(70 170)"><rect x="-26" y="-30" width="52" height="22" rx="3" fill="#7a4a32"/><path d="M-30 -30h60l-6 -10h-48z" fill="#2f7a5a"/><ellipse cx="0" cy="-34" rx="16" ry="4" fill="#3a2a2a"/><g fill="#ff8a3a" class="prtw"><circle cx="-6" cy="-36" r="2.4"/><circle cx="4" cy="-37" r="2"/></g><circle cx="-18" cy="-4" r="7" fill="#3a2a2a"/><circle cx="18" cy="-4" r="7" fill="#3a2a2a"/></g>`;
        o += xNsc(62, 128, 0) + xNsc(78, 124, 1) + xNsc(176, 100, 2) + xNsc(208, 96, 3);
        o += xNgr(174, "#f0f4fc", "#d4dcef");
        o += xZ(k + "a", 128, 198, 1.55, "hume", { r: -8, h: [[-13, -12], [13, -12]] });
        return o + xNsn(R, 26) + xNtt("CHAPITRE 1", XCH[0]);
      },
      "C’est la veille de Noël. Les rues sentent la cannelle et les marrons chauds ; Zeni ferme les yeux et respire ce parfum sucré.",
    ],
    [
      (k) => {
        const R = rng(912);
        let o = xNs(k, "#1e2254", "#3c3f80", "#7a6aa0");
        o += `<rect x="0" y="40" width="70" height="140" fill="#6a4a5a"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${52 + 14 * i}h70M${i % 2 ? 18 : 36} ${40 + 14 * i}v14M${i % 2 ? 52 : 6} ${40 + 14 * i}v14" stroke="#4a3242" stroke-width="1.4"/>`).join("")}`;
        o += xNho(k, 150, 150, 150, 100, "#4e4a7a", "#2e2c56", 1, R);
        o += xNga(70, 40, 300, 46, 14, R, 6);
        o += xNgr(176, "#eef4fc", "#cfdcef");
        o += xNpe(130, 190, 1.4, "#3a6ab0", { arm: [-14, -30], hat: "#ffd32a", sc: "#5fe08a" });
        o += xNpe(112, 194, 0.9, "#e8434f", { arm: [12, -30], f: 1 });
        o += xNpe(196, 188, 1.45, "#6a4a8a", { sc: "#ff9bd0", hat: "#fff" });
        o += xNpe(222, 192, 0.85, "#2f8a6a", { f: 1, hat: "#ff5468" });
        o += xNpe(262, 186, 1.35, "#8a5a3a", { fl: 1, arm: [-12, -22] });
        o += xNpe(276, 190, 0.8, "#ffb36b", { fl: 1, f: 1, hat: "#6ec6ff" });
        o += xZ(k + "b", 50, 196, 1.05, "timide", { h: [[-9, -4], [6, -6]], r: 3 });
        return o + xNsn(R, 28);
      },
      "Partout, des enfants courent en tirant leurs parents par la manche. Zeni longe les murs, tout petit, pour ne gêner personne.",
    ],
    [
      (k) => {
        const R = rng(913);
        let o = xNs(k, "#0c1238", "#1c2660", "#34407a") + xNst(R, 26, 90) + xNmo(k, 56, 40, 10);
        o += xNho(k, 196, 160, 104, 76, "#2c3462", "#1c2246", 0, R) + xNho(k, -10, 160, 64, 60, "#2a305a", "#1a2044", 0, R);
        o += `<g opacity=".55">${xNpe(240, 168, 0.55, "#1a2048")}${xNpe(252, 170, 0.4, "#1a2048")}</g>`;
        o += xNgr(170, "#dfe8f8", "#b8c8e4") + `<ellipse cx="150" cy="196" rx="54" ry="10" fill="#fff7dc" opacity=".35"/>`;
        o += xNla(k, 172, 196, 120);
        o += xNfp([[40, 204], [58, 202], [76, 205], [94, 201], [112, 203]]);
        o += xZ(k + "c", 140, 202, 1.5, "triste", { h: [[-13, -6], [13, -6]], c: "prbob2" });
        return o + xNsn(R, 36);
      },
      "Chacun de ses pas résonne un peu plus fort que le précédent. Ce soir, la ville est pleine… et lui est tout seul.",
    ],
  ],
  2: [
    [
      (k) => {
        const R = rng(921);
        let o = xNs(k, "#141a46", "#2a2f6e", "#4a4a86") + xNst(R, 14, 40);
        o += `<rect x="0" y="34" width="300" height="146" fill="#5a3e4e"/><rect x="58" y="48" width="184" height="110" rx="6" fill="#3a2630"/><rect x="64" y="54" width="172" height="98" rx="3" fill="#ffcf7a"/><rect x="64" y="54" width="172" height="98" fill="url(#xg${k})"/>`;
        o += `<g transform="translate(150 150)">${xNfa(-56, -4, 0.9, "#4a6ab0", "#f3d2b4", "#5a3a2a", { laugh: 1 })}${xNfa(-22, -2, 0.62, "#e8434f", "#f6d8bc", "#e0a050", { laugh: 1, arm: [-10, -40] })}${xNfa(18, -2, 0.66, "#2f8a6a", "#e8c09a", "#3a2a2a", { long: 1, laugh: 1 })}${xNfa(54, -4, 0.92, "#8a5a9a", "#f3d2b4", "#c8c8d8", { glass: 1, laugh: 1 })}<rect x="-80" y="-14" width="160" height="16" rx="3" fill="#fff" opacity=".95"/><ellipse cx="0" cy="-16" rx="20" ry="6" fill="#c8743a"/><g fill="#ffe7a8"><rect x="-44" y="-30" width="3" height="14"/><rect x="40" y="-30" width="3" height="14"/></g><g fill="#ff9f3a" class="prtw"><ellipse cx="-42.5" cy="-32" rx="1.8" ry="3"/><ellipse cx="41.5" cy="-32" rx="1.8" ry="3"/></g></g>`;
        o += `<path d="M150 54v98M64 103h172" stroke="#3a2630" stroke-width="4"/>` + xNga(58, 48, 242, 48, 12, R, 5);
        o += `<path d="M54 160h192v6h-192z" fill="#fff"/>` + xNgr(182, "#eaf2fc", "#c8d6ee");
        o += xZ(k + "a", 254, 202, 1.2, "surpris", { fl: 1, h: [[-14, -14], [16, -16]] });
        return o + xNsn(R, 30) + xNtt("CHAPITRE 2", XCH[1]);
      },
      "Au détour d’une rue, une fenêtre dorée attire son regard. Derrière la vitre, une famille rit autour d’une grande table.",
    ],
    [
      (k) => {
        const R = rng(922);
        let o = `<defs><linearGradient id="xs${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd890"/><stop offset="1" stop-color="#f0a860"/></linearGradient><radialGradient id="xg${k}"><stop offset="0" stop-color="#fff3c8" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs><rect width="300" height="210" fill="url(#xs${k})"/>`;
        o += `<rect x="200" y="20" width="60" height="90" rx="4" fill="#c06a4a"/><path d="M230 20v90" stroke="#a0503a" stroke-width="2"/>${xNpi(48, 120, 86, "#2a7a5a", 0)}<g class="prtw">${[[36, 70], [56, 86], [42, 100], [62, 60], [30, 92]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3" fill="${["#ff5468", "#ffd32a", "#6ec6ff", "#ff9bd0", "#5fe08a"][i]}"/>`).join("")}</g><circle cx="140" cy="80" r="70" fill="url(#xg${k})"/>`;
        o += xNfa(108, 168, 1.6, "#4a6ab0", "#f3d2b4", "#5a3a2a", { laugh: 1, arm: [22, -40] });
        o += xNfa(146, 172, 1.1, "#e8434f", "#f6d8bc", "#e0a050", { laugh: 1, arm: [18, -46] });
        o += `<g transform="translate(166 120) rotate(-20)"><rect x="-9" y="-4" width="18" height="8" rx="2" fill="#5fe08a"/><path d="M-9 0l-6 -5v10zM9 0l6 -5v10z" fill="#ffd32a"/></g>`;
        o += xNfa(196, 176, 1.5, "#8a5a9a", "#f3d2b4", "#c8c8d8", { glass: 1, laugh: 1 });
        o += `<rect x="0" y="176" width="300" height="34" fill="#fff" opacity=".9"/>`;
        o += `<rect x="0" y="0" width="300" height="210" fill="#bfe0ff" opacity=".1"/><path d="M150 0v210M0 104h300" stroke="#3a2630" stroke-width="6"/><path d="M20 10l40 30M210 150l30 20" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`;
        o += xZ(k + "b", 250, 220, 1.95, "attendri", { fl: 1, h: [[-13, -30], [14, -32]] });
        return o;
      },
      "Ils sont si joyeux, si adorables : les enfants se disputent la dernière papillote et le grand-père raconte une histoire. Zeni sourit malgré lui, les mains contre la vitre froide.",
    ],
    [
      (k) => {
        const R = rng(923);
        let o = xNs(k, "#0e1440", "#1e2658", "#3a4278") + xNst(R, 10, 30);
        o += `<rect x="0" y="30" width="300" height="150" fill="#3e2c3e"/><rect x="40" y="44" width="220" height="116" rx="6" fill="#2a1c26"/><rect x="46" y="50" width="208" height="104" rx="3" fill="#e8b468"/><g opacity=".55">${xNfa(110, 150, 0.9, "#4a6ab0", "#f3d2b4", "#5a3a2a")}${xNfa(150, 150, 0.62, "#e8434f", "#f6d8bc", "#e0a050")}${xNfa(194, 150, 0.9, "#8a5a9a", "#f3d2b4", "#c8c8d8")}</g>`;
        o += `<g filter="url(#xb${k})"><ellipse class="xfg" cx="176" cy="100" rx="70" ry="46" fill="#f4f8ff" opacity=".85"/></g><path d="M150 50v104M46 102h208" stroke="#2a1c26" stroke-width="4"/>`;
        o += `<path d="M36 162h228v6h-228z" fill="#fff"/>` + xNgr(184, "#dbe6f6", "#b6c6e2");
        o += xZ(k + "c", 230, 204, 1.45, "larme", { fl: 1, h: [[-7, -5], [6, -5]], c: "prbob2" });
        return o + xNsn(R, 48, 1);
      },
      "Mais eux sont dedans, et lui reste dehors. Sa gorge se serre, et la buée de son souffle efface doucement la scène.",
    ],
  ],
};
Object.assign(XZF, {
  frissonne:
    '<path d="M-8.8 -25l3.8 2.4-3.8 2.4M8.8 -25l-3.8 2.4 3.8 2.4" stroke="#4a4290" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3.6 -15.2l1.2 -1.2 1.2 1.2 1.2 -1.2 1.2 1.2 1.2 -1.2 1.2 1.2" stroke="#7a6cc0" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#9fc8ff" opacity=".55"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#9fc8ff" opacity=".55"/>',
  vide: '<circle cx="-5.6" cy="-22" r="1.6" fill="#3a3478"/><circle cx="5.6" cy="-22" r="1.6" fill="#3a3478"/><path d="M-2.6 -15.4h5.2" stroke="#7a6cc0" stroke-width="1.4" stroke-linecap="round"/>',
  las: '<path d="M-8.8 -21.8q2.8 1.6 5.6 0M3.2 -21.8q2.8 1.6 5.6 0" stroke="#4a4290" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M-2.4 -14.4q2.4 -1.6 4.8 0" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  compte:
    '<ellipse cx="-5.6" cy="-22.4" rx="3" ry="3.6" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><ellipse cx="5.6" cy="-22.4" rx="3" ry="3.6" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-5" cy="-24.4" r="1.8" fill="#3a3478"/><circle cx="6.2" cy="-24.4" r="1.8" fill="#3a3478"/><circle cx="0" cy="-15" r="1.4" fill="#6a5fc8"/>',
  epuise:
    '<path d="M-8.8 -22.4h5.6M3.2 -22.4h5.6" stroke="#4a4290" stroke-width="1.8" stroke-linecap="round"/><path d="M-3 -14.4q3 -3.2 6 0z" fill="#6a5fc8"/><path d="M12.6 -31q-1.8 3 0 4.4q1.8 -1.4 0 -4.4z" fill="#bfe6ff" stroke="#8ac4ee" stroke-width=".5"/>',
  curieux:
    '<circle cx="-5.6" cy="-22.6" r="3.3" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="5.6" cy="-22.6" r="3.3" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-4.4" cy="-23.8" r="1.8" fill="#3a3478"/><circle cx="6.8" cy="-23.8" r="1.8" fill="#3a3478"/><circle cx="-4" cy="-24.4" r=".55" fill="#fff"/><circle cx="7.2" cy="-24.4" r=".55" fill="#fff"/><ellipse cx=".8" cy="-15" rx="1.4" ry="1.8" fill="#6a5fc8"/>',
  compatit:
    '<ellipse cx="-5.4" cy="-22.2" rx="2.6" ry="3.1" fill="#3a3478"/><ellipse cx="5.8" cy="-22.2" rx="2.6" ry="3.1" fill="#3a3478"/><circle cx="-4.4" cy="-23.4" r="1.1" fill="#fff"/><circle cx="6.8" cy="-23.4" r="1.1" fill="#fff"/><circle cx="-6.2" cy="-20.8" r=".5" fill="#fff"/><circle cx="5" cy="-20.8" r=".5" fill="#fff"/><path d="M-3 -15.4q3 1.6 6 0" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.4" rx="3" ry="1.8" fill="#ff9fb8" opacity=".5"/><ellipse cx="11" cy="-16.4" rx="3" ry="1.8" fill="#ff9fb8" opacity=".5"/>',
  apaise:
    '<path d="M-8.8 -22.6q2.8 1.8 5.6 0M3.2 -22.6q2.8 1.8 5.6 0" stroke="#4a4290" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-2.8 -15.8q2.8 2.2 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.6" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".55"/><ellipse cx="11" cy="-16.6" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".55"/>',
  emerveille:
    '<ellipse cx="-5.6" cy="-22.4" rx="3.4" ry="4" fill="#3a3478"/><ellipse cx="5.6" cy="-22.4" rx="3.4" ry="4" fill="#3a3478"/><circle cx="-4.4" cy="-24" r="1.6" fill="#fff"/><circle cx="6.8" cy="-24" r="1.6" fill="#fff"/><circle cx="-6.8" cy="-21" r=".8" fill="#fff"/><circle cx="4.4" cy="-21" r=".8" fill="#fff"/><path d="M-3.6 -16.6q3.6 4.8 7.2 0z" fill="#7a6cc0"/><path d="M-1.6 -13.6q1.6 .9 3.2 0" stroke="#ff9fb0" stroke-width="1.2" fill="none"/>',
  perplexe:
    '<circle cx="-5.6" cy="-22.6" r="3.2" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-5" cy="-23" r="1.7" fill="#3a3478"/><path d="M3 -22.4q2.8 -1 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-3 -15q1.5 -1.4 3 0t3 -.8" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  ecoute:
    '<ellipse cx="-5.6" cy="-22.4" rx="2.9" ry="3.5" fill="#3a3478"/><ellipse cx="5.6" cy="-22.4" rx="2.9" ry="3.5" fill="#3a3478"/><circle cx="-4.6" cy="-23.8" r="1.3" fill="#fff"/><circle cx="6.6" cy="-23.8" r="1.3" fill="#fff"/><circle cx="-6.6" cy="-21.2" r=".6" fill="#fff"/><circle cx="4.6" cy="-21.2" r=".6" fill="#fff"/><path d="M-2 -15.4q2 1.2 4 0" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.4" rx="3" ry="1.8" fill="#ff9fb8" opacity=".45"/><ellipse cx="11" cy="-16.4" rx="3" ry="1.8" fill="#ff9fb8" opacity=".45"/>',
  mange:
    '<path d="M-9.2 -23q3.4 3.2 6.8 0M2.4 -23q3.4 3.2 6.8 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round" transform="scale(1 -1) translate(0 45)"/><circle cx="-5" cy="-14.6" r="3.4" fill="#f3eeff" stroke="#cbd0e0" stroke-width=".6"/><circle cx="5" cy="-14.6" r="3.4" fill="#f3eeff" stroke="#cbd0e0" stroke-width=".6"/><path d="M-1.4 -15q1.4 1 2.8 0" stroke="#7a6cc0" stroke-width="1.3" fill="none" stroke-linecap="round"/><g fill="#d9a05a"><circle cx="3" cy="-10.6" r=".8"/><circle cx="-2.2" cy="-9.8" r=".6"/></g>',
  reveur:
    '<ellipse cx="-5.6" cy="-22.6" rx="2.8" ry="3.4" fill="#3a3478"/><ellipse cx="5.6" cy="-22.6" rx="2.8" ry="3.4" fill="#3a3478"/><circle cx="-5" cy="-24.6" r="1.2" fill="#fff"/><circle cx="6.2" cy="-24.6" r="1.2" fill="#fff"/><path d="M-2.4 -15.8q2.4 1.6 4.8 0" stroke="#7a6cc0" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  eclaire:
    '<circle cx="-5.6" cy="-22.6" r="3.8" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="5.6" cy="-22.6" r="3.8" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-5.6" cy="-22.6" r="2.2" fill="#3a3478"/><circle cx="5.6" cy="-22.6" r="2.2" fill="#3a3478"/><path d="M-5.6 -24.4l.5 1.3 1.3 .5-1.3 .5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z M5.6 -24.4l.5 1.3 1.3 .5-1.3 .5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill="#fff"/><path d="M-2.8 -16.4q2.8 4 5.6 0z" fill="#7a6cc0"/>',
});
const xNgi = (x, y, s, c, r = "#ffd32a") =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-12" width="16" height="12" rx="1.6" fill="${c}"/><rect x="-9" y="-15" width="18" height="4.4" rx="1.4" fill="${scMix(c, "#ffffff", 0.2)}"/><path d="M0 -15v15" stroke="${r}" stroke-width="2.6"/><path d="M0 -15q-6 -7 -6 -2t6 2q6 -7 6 -2t-6 2" fill="none" stroke="${r}" stroke-width="1.8"/></g>`;
const xNbe = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -16h60" stroke="#6a4a3a" stroke-width="3.6" stroke-linecap="round"/><path d="M-30 -24h60" stroke="#7a5a44" stroke-width="3.6" stroke-linecap="round"/><path d="M-30 -8h60" stroke="#6a4a3a" stroke-width="3.6" stroke-linecap="round"/><path d="M-24 -8v10M24 -8v10" stroke="#2a2232" stroke-width="3"/><path d="M-32 -26h64" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M-32 -10h64" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`;
const xNtr = (x, y, h, R) => {
  let o = `<path d="M${x} ${y}V${y - h}" stroke="#2a2440" stroke-width="5" stroke-linecap="round"/>`;
  for (let i = 0; i < 5; i++) {
    const yy = y - h * (0.4 + 0.12 * i),
      d = i % 2 ? 1 : -1,
      l = h * (0.34 - 0.04 * i);
    o += `<path d="M${x} ${yy}q${d * l * 0.5} ${-l * 0.3} ${d * l} ${-l * 0.6}" stroke="#2a2440" stroke-width="${3 - 0.4 * i}" fill="none" stroke-linecap="round"/><path d="M${x + d * l * 0.4} ${yy - l * 0.3}q${d * l * 0.3} ${-l * 0.12} ${d * l * 0.6} ${-l * 0.32}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
  }
  return o;
};
const xNbr = (x, y, s = 1, st = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="11" ry="7" fill="#d98a3a"/><ellipse cx="-2" cy="-2" rx="7" ry="3.4" fill="#f0b060"/><path d="M-6 -3l3 4M0 -4l3 4M5 -3l2 3" stroke="#b86a2a" stroke-width="1.2" stroke-linecap="round"/>${st ? `<path class="xsc" d="M-4 -9q-3 -5 0 -10t0 -10" stroke="#fff" stroke-opacity=".7" stroke-width="1.8" fill="none" stroke-linecap="round"/><path class="xsc" style="animation-delay:-2s" d="M4 -9q3 -5 0 -10t0 -10" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ""}</g>`;
const xNbk = (x, y, s, o = {}) =>
  `<g transform="translate(${x} ${y})">${xNfa(0, 0, s, "#8a4a5a", "#f3d2b4", "#6a3a2a", { long: 1, laugh: o.laugh, arm: o.arm })}<path d="M${-9 * s} ${-24 * s}h${18 * s}v${24 * s}h${-18 * s}z" fill="#fbf6ee"/><path d="M${-9 * s} ${-24 * s}h${18 * s}" stroke="#e8434f" stroke-width="${1.4 * s}"/><circle cx="0" cy="${-54 * s}" r="${5 * s}" fill="#6a3a2a"/></g>`;
const xNck = (k, x, y, r, mn, hr) =>
  `<circle cx="${x}" cy="${y}" r="${r + 10}" fill="url(#xg${k})"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff6dc" stroke="#3a3050" stroke-width="${r * 0.12}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${x} ${y - r * 0.86}v${r * 0.14}" stroke="#3a3050" stroke-width="${i % 3 ? 1 : 2.2}" transform="rotate(${i * 30} ${x} ${y})"/>`).join("")}<path d="M${x} ${y}V${y - r * 0.5}" stroke="#3a3050" stroke-width="${r * 0.08}" stroke-linecap="round" transform="rotate(${hr} ${x} ${y})"/><g class="xclk" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y}V${y - r * 0.74}" stroke="#c0303f" stroke-width="${r * 0.05}" stroke-linecap="round" transform="rotate(${mn} ${x} ${y})"/></g><circle cx="${x}" cy="${y}" r="${r * 0.07}" fill="#3a3050"/>`;
Object.assign(XPG, {
  3: [
    [
      (k) => {
        const R = rng(931);
        let o = xNs(k, "#0c1238", "#1a2560", "#3a4a80") + xNst(R, 22, 80);
        o += xNtr(40, 172, 110, R) + xNtr(262, 170, 96, R) + xNla(k, 214, 174, 70);
        o += xNgr(170) + xNbe(132, 182, 1.3);
        o += xZ(k + "a", 130, 170, 1.25, "frissonne", { h: [[-6, -8], [6, -8]], c: "xshv" });
        o += `<path d="M86 192Q100 170 132 176T182 190V214H86Z" fill="#f4f8ff"/>`;
        return o + xNsn(R, 44) + xNtt("CHAPITRE 3", XCH[2]);
      },
      "Il finit par s’asseoir sur un banc du parc. La neige lui monte aux genoux, et le froid se glisse sous son écharpe.",
    ],
    [
      (k) => {
        const R = rng(932);
        let o = xNs(k, "#141a46", "#2a3270", "#4a5690");
        o += `<g opacity=".5"><circle cx="196" cy="62" r="42" fill="#fff" opacity=".18"/><circle cx="150" cy="112" r="6" fill="#fff" opacity=".3"/><circle cx="160" cy="96" r="9" fill="#fff" opacity=".3"/></g><g opacity=".55">${xNho(k, 168, 82, 34, 26, "#8a7aa8", "#5a4a7a", 1, R)}${xNgi(222, 80, 1.3, "#e8434f")}</g><path d="M166 40l64 52M230 40l-64 52" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`;
        o += xNgr(178, "#e6eefa", "#c4d2ea") + xNbe(110, 192, 1.6);
        o += xZ(k + "b", 108, 176, 1.6, "vide", { h: [[-12, -4], [12, -4]] });
        o += `<path d="M48 200Q70 182 108 186T170 198V214H48Z" fill="#f4f8ff"/>`;
        return o + xNsn(R, 36);
      },
      "Pas de maison où rentrer, pas de cadeau à ouvrir, pas de nom sur aucune étiquette.",
    ],
    [
      (k) => {
        const R = rng(933);
        let o = xNs(k, "#0a0f30", "#182050", "#2c3666") + xNst(R, 30, 100);
        o += `<g opacity=".6">${xNho(k, 196, 150, 48, 34, "#3a3a6a", "#24244a", 1, R)}${xNho(k, 250, 152, 52, 40, "#3e3a6a", "#26244a", 1, R)}</g>`;
        o += `<g opacity=".7">${xNpe(214, 158, 0.42, "#2a2a5a", { arm: [10, -24] })}${xNpe(224, 158, 0.3, "#2a2a5a")}${xNpe(266, 160, 0.42, "#2a2a5a")}</g>`;
        o += xNgr(162, "#d6e2f4", "#b0c0dc") + xNbe(80, 190, 1.1);
        o += xZ(k + "c", 78, 176, 1.05, "las", { r: 10, h: [[-8, -2], [9, -2]] });
        o += `<path d="M40 198Q60 184 80 186T122 196V214H40Z" fill="#eef4fc"/>`;
        return o + xNsn(R, 50);
      },
      "« À quoi bon continuer ? murmure-t-il. Pourquoi fêter Noël, s’il n’y a personne avec qui le fêter ? »",
    ],
  ],
  4: [
    [
      (k) => {
        const R = rng(941);
        let o = xNs(k, "#06091e", "#10163e", "#222a58") + xNst(R, 16, 120);
        const G = [
          `<path d="M-8 0h16v-10l-8 -7l-8 7z" fill="none" stroke="#9aa6d8" stroke-width="1.6"/>`,
          `<circle r="9" fill="none" stroke="#9aa6d8" stroke-width="1.6"/><path d="M0 0v-6M0 0h4" stroke="#9aa6d8" stroke-width="1.6"/>`,
          `<path d="M-7 4v-10h14v10M-7 -1h14" fill="none" stroke="#9aa6d8" stroke-width="1.6"/>`,
          `<path d="M0 6l-8 -8a4.6 4.6 0 0 1 8 -5a4.6 4.6 0 0 1 8 5z" fill="none" stroke="#9aa6d8" stroke-width="1.6"/><path d="M0 -6l-2 5 3 2-1 4" stroke="#9aa6d8" stroke-width="1.4" fill="none"/>`,
          `<rect x="-8" y="-11" width="16" height="12" fill="none" stroke="#9aa6d8" stroke-width="1.6"/><path d="M-8 -6h16" stroke="#9aa6d8" stroke-width="1.6"/>`,
        ];
        o += G.map((g, i) => `<g class="prtw" style="animation-delay:-${i * 0.8}s" transform="translate(${[60, 104, 196, 240, 150][i]} ${[70, 46, 50, 78, 34][i]})">${g}</g>`).join("");
        o += xNgr(172, "#c8d4ec", "#a4b4d4");
        o += xZ(k + "a", 150, 200, 1.6, "compte", { h: [[-14, -16], [14, -8]] });
        return o + xNsn(R, 18, 0.6) + xNtt("CHAPITRE 4", XCH[3]);
      },
      "La nuit s’allonge. Zeni compte ce qu’il a perdu : les matins où il attendait d’aller mieux, les soirs où il attendait d’être prêt…",
    ],
    [
      (k) => {
        const R = rng(942);
        let o = xNs(k, "#070a22", "#141a46", "#262e5e");
        o += `<path d="M0 150Q80 140 160 150T300 146V210H0Z" fill="#1c2450"/>` + xNgr(176, "#c4d0e8", "#a0b0d0");
        o += `<path d="M118 196Q102 170 70 166" stroke="#7a6a5a" stroke-width="2.6" fill="none"/><g transform="translate(58 178)"><path d="M-30 18Q-36 -18 0 -26Q36 -18 30 18Z" fill="#5a4a5a"/><path d="M-8 -26q8 -8 16 0" stroke="#3a2e3a" stroke-width="4" fill="none"/><path d="M-18 -4q8 6 16 0M2 6q8 6 16 0" stroke="#3a2e3a" stroke-width="1.6" fill="none"/></g><path d="M20 202h80" stroke="#8a96c0" stroke-width="2" stroke-dasharray="4 6"/>`;
        o += xZ(k + "b", 160, 202, 1.55, "epuise", { r: -12, h: [[-16, -6], [-8, -2]], c: "prbob2" });
        return o + xNsn(R, 22, 0.6);
      },
      "Plus il compte, plus son sac devient lourd. « Combien de jours ai-je laissés passer sans jamais les ouvrir ? »",
    ],
    [
      (k) => {
        const R = rng(943);
        let o = xNs(k, "#141a56", "#3a3a8a", "#6a5a9a") + xNst(R, 60, 150) + xNmo(k, 240, 46, 14);
        o += `<path d="M30 80q40 -30 80 -10" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-dasharray="2 4"/><path d="M20 40l3 -8 3 8 8 3-8 3-3 8-3-8-8-3z" fill="#fff6c2" class="prtw"/>`;
        o += `<rect x="0" y="150" width="300" height="60" fill="#0c1030" opacity=".5"/>` + xNgr(176);
        o += xZ(k + "c", 150, 202, 1.7, "triste", { r: 6, h: [[-10, -4], [10, -4]] });
        o += `<g fill="none" stroke="#fff6c2" stroke-width="1.4" opacity=".8"><circle cx="150" cy="70" r="20" class="prtw"/></g>`;
        return o + xNsn(R, 26);
      },
      "Il compte tout ce qui lui manque, sans jamais regarder ce qu’il a : l’écharpe à son cou, un ciel plein d’étoiles, et la petite étoile qui brille au-dessus de sa tête.",
    ],
  ],
  5: [
    [
      (k) => {
        const R = rng(951);
        let o = xNs(k, "#080c26", "#141c48", "#222c5a") + xNst(R, 10, 50);
        o += `<rect x="0" y="20" width="70" height="160" fill="#1c2042"/><rect x="230" y="20" width="70" height="160" fill="#1c2042"/>`;
        o += `<path d="M60 90Q140 40 250 70" stroke="#3a2e3a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M90 76Q150 110 220 70" stroke="#2a3a2e" stroke-width="1.4" fill="none"/>`;
        o += [[104, 86], [122, 94], [140, 98], [158, 98], [176, 94], [194, 86]].map(([x, y], i) => i === 3 ? `<circle cx="${x}" cy="${y + 4}" r="18" fill="#ff4050" opacity=".25" class="prtw"/><ellipse cx="${x}" cy="${y + 4}" rx="2.6" ry="3.6" fill="#ff4a5a" class="prtw" style="animation-duration:1.6s"/>` : `<ellipse cx="${x}" cy="${y + 4}" rx="2.6" ry="3.6" fill="#4a5070"/>`).join("");
        o += xNgr(176, "#c8d4ec", "#a6b6d6");
        o += xZ(k + "a", 120, 202, 1.45, "curieux", { r: -6, h: [[-14, -12], [14, -14]] });
        return o + xNsn(R, 24) + xNtt("CHAPITRE 5", XCH[4]);
      },
      "Au bout d’une ruelle, une guirlande oubliée pend d’une branche. Toutes ses ampoules sont éteintes… sauf une.",
    ],
    [
      (k) => {
        const R = rng(952);
        let o = xNs(k, "#0a0c24", "#1a1838", "#2a2040");
        o += `<path d="M-10 60Q150 20 310 70" stroke="#2a3a2e" stroke-width="2" fill="none"/><circle cx="196" cy="82" r="60" fill="#ff3a4a" opacity=".16" class="prtw" style="animation-duration:1.6s"/><circle cx="196" cy="82" r="26" fill="#ff4a5a" opacity=".3" class="prtw" style="animation-duration:1.6s"/><rect x="192" y="52" width="8" height="10" rx="2" fill="#5a6a5a"/><path d="M196 62c-12 0 -14 30 0 34c14 -4 12 -34 0 -34z" fill="#ff4a5a"/><path d="M192 70q-2 8 1 16" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        o += `<rect y="150" width="300" height="60" fill="#140c1c" opacity=".5"/>`;
        o += xZ(k + "b", 96, 214, 2, "compatit", { r: 4, h: [[-10, -6], [12, -10]] });
        o += `<rect width="300" height="210" fill="#ff4a5a" opacity=".06"/>`;
        return o + xNsn(R, 14, 0.5);
      },
      "Une toute petite lumière rouge, têtue, qui clignote dans le vent. « Cette ampoule aussi doit se sentir seule », pensa Zeni.",
    ],
    [
      (k) => {
        const R = rng(953);
        let o = xNs(k, "#101436", "#262a5a", "#4a3a6a") + xNst(R, 16, 60);
        o += `<path d="M150 50Q200 30 270 54" stroke="#3a2e3a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="214" cy="52" r="34" fill="#ff4a5a" opacity=".22" class="prtw" style="animation-duration:1.6s"/><ellipse cx="214" cy="54" rx="3" ry="4" fill="#ff5a6a"/>`;
        o += `<circle cx="120" cy="140" r="70" fill="#ffd0a0" opacity=".12"/>` + xNgr(178);
        o += xZ(k + "c", 120, 204, 1.6, "apaise", { h: [[-15, -12], [15, -12]] });
        return o + xNsn(R, 26);
      },
      "Pourtant, elle brille quand même, sans rien demander à personne. Zeni la regarde longtemps, et quelque chose de tiède se pose sur ses épaules.",
    ],
  ],
  6: [
    [
      (k) => {
        const R = rng(961);
        let o = xNs(k, "#141c4a", "#2a3a70", "#5a6a98") + xNst(R, 18, 70);
        o += `<path d="M0 140h300" stroke="#4a3a3a" stroke-width="2"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 20}" y="${118 + (i % 3) * 3}" width="12" height="${50 - (i % 3) * 3}" fill="#4a3a44" transform="rotate(${(i % 4) - 1.5} ${i * 20} 168)"/>`).join("")}`;
        o += xNgr(168) + `<g transform="rotate(10 200 172)">${xNpi(200, 172, 96, "#1e6a50")}</g>`;
        o += xZ(k + "a", 90, 200, 1.35, "pensif", { fl: 1, h: [[-14, -12], [14, -10]] });
        return o + xNsn(R, 28) + xNtt("CHAPITRE 6", XCH[5]);
      },
      "Sur un terrain vague se dresse un sapin maigre et tordu. Personne ne l’a choisi : il penche, tout seul, entre deux palissades.",
    ],
    [
      (k) => {
        const R = rng(962);
        let o = xNs(k, "#1a2458", "#2e4a84", "#6a8ab8") + xNst(R, 24, 80);
        o += `<circle cx="178" cy="110" r="90" fill="#bfffd8" opacity=".12"/>` + xNgr(186) + `<g transform="rotate(8 178 190)">${xNpi(178, 190, 170, "#14a070")}</g>`;
        o += [[140, 80], [210, 64], [160, 130], [230, 120], [190, 40], [126, 150]].map(([x, y], i) => `<path class="prtw" style="animation-delay:-${i * 0.6}s" d="M${x} ${y - 5}l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill="#fff"/>`).join("");
        o += xZ(k + "b", 66, 210, 1.6, "emerveille", { fl: 1, r: -6, h: [[-12, -20], [14, -18]] });
        return o + xNsn(R, 26);
      },
      "Et pourtant, sous la neige, il est d’un vert époustouflant. Ses aiguilles scintillent comme s’il avait gardé tout l’été pour lui.",
    ],
    [
      (k) => {
        const R = rng(963);
        let o = xNs(k, "#141c4a", "#2a3a70", "#4a5a8a") + xNst(R, 18, 60) + xNgr(180);
        o += `<g transform="rotate(8 180 184)">${xNpi(180, 184, 150, "#14a070")}<circle cx="150" cy="128" r="7" fill="#e8434f"/><circle cx="148" cy="125" r="2" fill="#fff" opacity=".7"/><path d="M150 121v-6" stroke="#ffd32a" stroke-width="1.6"/></g>`;
        o += xZ(k + "c", 108, 206, 1.55, "sourire", { fl: 1, r: -4, h: [[-16, -22], [12, -6]] });
        return o + xNsn(R, 24);
      },
      "Zeni lui accroche sa première boule. « Tu n’as pas besoin qu’on te choisisse pour être beau », lui dit-il… et la phrase lui était un peu destinée.",
    ],
  ],
  7: [
    [
      (k) => {
        const R = rng(971);
        let o = xNs(k, "#141a46", "#2a2f6a", "#5a4a7a") + xNst(R, 10, 40);
        o += `<rect x="30" y="40" width="240" height="140" fill="#7a4a4a"/><rect x="60" y="74" width="180" height="96" fill="#ffd479"/><rect x="60" y="74" width="180" height="96" fill="url(#xg${k})"/><rect x="60" y="74" width="180" height="40" fill="#5a5a6a"/>${Array.from({ length: 8 }, (_, i) => `<path d="M60 ${78 + i * 5}h180" stroke="#3a3a4a" stroke-width="1.4"/>`).join("")}<text x="150" y="64" text-anchor="middle" font-size="11" fill="#ffe7a8" font-family="Fraunces,Georgia,serif">Boulangerie</text>`;
        o += xNgr(180, "#eef4fc", "#cdd9ee");
        o += xNbk(196, 194, 1.4, { arm: [-22, -26] }) + xNbr(166, 158, 0.8);
        o += xZ(k + "a", 104, 202, 1.4, "surpris", { h: [[-12, -14], [14, -22]] });
        return o + xNsn(R, 22) + xNtt("CHAPITRE 7", XCH[6]);
      },
      "Une boulangère baisse son rideau de fer. Elle aperçoit Zeni et, sans poser de question, lui glisse dans la main un petit pain encore brûlant.",
    ],
    [
      (k) => {
        const R = rng(972);
        let o = xNs(k, "#1a1c4e", "#3a3470", "#7a5a7a");
        o += `<circle cx="150" cy="120" r="90" fill="#ffcf8a" opacity=".14"/>` + xNgr(182);
        o += xZ(k + "b", 150, 212, 1.9, "perplexe", { r: 6, h: [[-8, -10], [8, -10]] });
        o += xNbr(150, 162, 1.3);
        o += `<text x="214" y="70" font-size="26" fill="#fff" opacity=".6" font-family="Fraunces,Georgia,serif">?</text>`;
        return o + xNsn(R, 24);
      },
      "Zeni le tient entre ses mains, tout étonné. Pourquoi quelqu’un l’a-t-il remarqué, lui, en ce soir de fête ?",
    ],
    [
      (k) => {
        const R = rng(973);
        let o = xNs(k, "#2a1e3e", "#6a4a5a", "#c08a6a");
        o += `<rect x="0" y="0" width="300" height="210" fill="#ffd479" opacity=".12"/>` + xNgr(186, "#f4eee8", "#e0d4cc");
        o += xNbk(110, 214, 2.6, { laugh: 0, arm: [16, -30] });
        o += xZ(k + "c", 236, 212, 1.6, "ecoute", { fl: 1, h: [[-8, -10], [8, -10]] }) + xNbr(236, 172, 0.9, 0);
        return o + xNsn(R, 14, 0.5);
      },
      "« Moi non plus, je n’ai personne à Noël, dit la boulangère. Alors je donne le sourire à tous ceux qui ont besoin d’un bon repas pour Noël. Le bonheur sur leur visage me suffit. »",
    ],
    [
      (k) => {
        const R = rng(974);
        let o = xNs(k, "#141a46", "#2e3470", "#6a5a8a") + xNst(R, 14, 50);
        o += `<rect x="0" y="40" width="300" height="130" fill="#3a3050"/><rect x="0" y="160" width="300" height="10" fill="#8a8aa0"/>` + xNgr(186);
        o += xZ(k + "d", 150, 212, 1.7, "mange", { h: [[-6, -12], [6, -12]] }) + xNbr(150, 168, 0.9);
        o += `<circle cx="150" cy="150" r="70" fill="#ffcf8a" opacity=".12"/>`;
        return o + xNsn(R, 24);
      },
      "Zeni mange, assis sur le trottoir, et la chaleur descend jusqu’à ses orteils. Il y a des cadeaux qui ne s’emballent pas.",
    ],
  ],
  8: [
    [
      (k) => {
        const R = rng(981);
        let o = xNs(k, "#0e1440", "#222c66", "#4a5690") + xNst(R, 22, 70);
        o += `<rect x="122" y="80" width="56" height="100" fill="#4a4060"/><path d="M116 84L150 50L184 84Z" fill="#2e2846"/><path d="M116 84L150 50L184 84L178 86Q150 60 122 86Z" fill="#fff"/>` + xNck(k, 150, 110, 18, -60, -10);
        o += xNho(k, 10, 176, 90, 70, "#3a3a6a", "#26244a", 1, R) + xNho(k, 200, 176, 96, 76, "#3e3a6a", "#26244a", 1, R);
        o += xNgr(178) + xNpi(30, 196, 40) + xNpi(270, 196, 44);
        o += xZ(k + "a", 150, 204, 1.05, "reveur", { h: [[-13, -12], [13, -12]] });
        return o + xNsn(R, 28) + xNtt("CHAPITRE 8", XCH[7]);
      },
      "Sur la place, la grande horloge approche de minuit. Zeni s’arrête et la regarde tourner, la tête levée.",
    ],
    [
      (k) => {
        const R = rng(982);
        let o = xNs(k, "#141a4e", "#2a3474", "#5a5a90") + xNck(k, 112, 100, 64, -36, -6);
        o += [[34, 44, "#e8434f"], [210, 34, "#2f8a6a"], [30, 170, "#6ec6ff"], [270, 70, "#ff9bd0"]].map(([x, y, c], i) => `<g class="prtw" style="animation-delay:-${i}s">${xNgi(x, y, 1.4, c)}</g>`).join("");
        o += xZ(k + "b", 238, 206, 1.45, "eclaire", { h: [[-14, -16], [14, -16]] });
        return o + xNsn(R, 20);
      },
      "Chaque tic-tac est un petit paquet qui s’ouvre. Chaque jour qui passe est un cadeau, pense-t-il, qu’on déballe… ou qu’on laisse dans son papier.",
    ],
    [
      (k) => {
        const R = rng(983);
        let o = xNs(k, "#1a1e56", "#3a3a80", "#7a6a9a") + xNst(R, 20, 70);
        o += `<circle cx="150" cy="130" r="60" fill="#fff3c0" opacity=".18"/>` + xNgr(184);
        o += xZ(k + "c", 150, 210, 1.6, "sourire", { h: [[-10, -2], [10, -2]] });
        o += `<g transform="translate(150 158)"><circle r="20" fill="#fff3c0" opacity=".35" class="prtw"/>${xNgi(0, 8, 1.2, "#e8434f")}</g>`;
        return o + xNsn(R, 28);
      },
      "Celui d’aujourd’hui est encore là, tout entier, avec ses flocons et son petit pain chaud. Zeni décide de ne plus rien remettre à plus tard.",
    ],
  ],
});
Object.assign(XZF, {
  ravi: '<ellipse cx="-5.6" cy="-22.6" rx="3.2" ry="3.9" fill="#3a3478"/><ellipse cx="5.6" cy="-22.6" rx="3.2" ry="3.9" fill="#3a3478"/><circle cx="-4.4" cy="-24.2" r="1.4" fill="#fff"/><circle cx="6.8" cy="-24.2" r="1.4" fill="#fff"/><circle cx="-6.6" cy="-21.2" r=".7" fill="#fff"/><circle cx="4.6" cy="-21.2" r=".7" fill="#fff"/><path d="M-4.2 -16.8q4.2 5.6 8.4 0z" fill="#6a5fc8"/><ellipse cx="0" cy="-13.4" rx="2" ry="1.1" fill="#ff9fb0"/><ellipse cx="-11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".55"/><ellipse cx="11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".55"/>',
  elan: '<circle cx="-5.2" cy="-22.6" r="3.2" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="6" cy="-22.6" r="3.2" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-3.6" cy="-22.6" r="1.8" fill="#3a3478"/><circle cx="7.6" cy="-22.6" r="1.8" fill="#3a3478"/><circle cx="-3.1" cy="-23.3" r=".55" fill="#fff"/><circle cx="8.1" cy="-23.3" r=".55" fill="#fff"/><ellipse cx="1.4" cy="-15" rx="2.6" ry="2.2" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".6"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".6"/>',
  rit: '<path d="M-9 -21.2q2.8 -3.8 5.6 0M3.4 -21.2q2.8 -3.8 5.6 0" stroke="#4a4290" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M-4.6 -17.2q4.6 6.8 9.2 0z" fill="#6a5fc8"/><ellipse cx="0" cy="-12.8" rx="2.4" ry="1.3" fill="#ff9fb0"/><ellipse cx="-11.4" cy="-16.8" rx="3.4" ry="2" fill="#ff9fb8" opacity=".65"/><ellipse cx="11.4" cy="-16.8" rx="3.4" ry="2" fill="#ff9fb8" opacity=".65"/>',
  confiant: '<ellipse cx="-5.6" cy="-22" rx="2.6" ry="3.1" fill="#3a3478"/><ellipse cx="5.6" cy="-22" rx="2.6" ry="3.1" fill="#3a3478"/><circle cx="-4.6" cy="-23.2" r="1" fill="#fff"/><circle cx="6.6" cy="-23.2" r="1" fill="#fff"/><path d="M-8.4 -25.2h5.6M2.8 -25.2h5.6" stroke="#f6f6fa" stroke-width="2.2"/><path d="M-3.2 -15.8q3.6 2.4 6.8 -1.2" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  concentre: '<circle cx="-5.6" cy="-22.4" r="3.1" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="5.6" cy="-22.4" r="3.1" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-4.6" cy="-24" r="1.7" fill="#3a3478"/><circle cx="6.6" cy="-24" r="1.7" fill="#3a3478"/><path d="M-2.6 -15.4h4" stroke="#7a6cc0" stroke-width="1.4" stroke-linecap="round"/><path d="M.6 -15.4q.6 2.8 2.8 2.4q1 -1.2 0 -2.6z" fill="#ff8fa6"/>',
  emu: '<path d="M-9 -22.6q2.8 2.6 5.6 0M3.4 -22.6q2.8 2.6 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path class="xtr" d="M-10.2 -20.6q-1.6 2.6 0 3.8q1.6 -1.2 0 -3.8z" fill="#9fd8ff"/><path class="xtr" style="animation-delay:-1.4s" d="M10.2 -20.6q-1.6 2.6 0 3.8q1.6 -1.2 0 -3.8z" fill="#9fd8ff"/><path d="M-3 -16.2q3 3.4 6 0z" fill="#7a6cc0"/><ellipse cx="-11" cy="-16" rx="3" ry="1.8" fill="#ff9fb8" opacity=".55"/><ellipse cx="11" cy="-16" rx="3" ry="1.8" fill="#ff9fb8" opacity=".55"/>',
  dort: '<path d="M-8.6 -22q2.6 2 5.2 0M3.4 -22q2.6 2 5.2 0" stroke="#4a4290" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-8.2 -21l-.8 1.2M-6 -20.2v1.3M8.2 -21l.8 1.2M6 -20.2v1.3" stroke="#4a4290" stroke-width=".9" stroke-linecap="round"/><circle cx="0" cy="-15.2" r="1.2" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".45"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".45"/>',
  sommeil: '<path d="M-8.4 -22a2.8 2.8 0 0 0 5.6 0z" fill="#3a3478"/><path d="M2.8 -22a2.8 2.8 0 0 0 5.6 0z" fill="#3a3478"/><path d="M-9 -22h6.8M2.2 -22h6.8" stroke="#4a4290" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="0" cy="-14.8" rx="2.2" ry="3" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#9fc8ff" opacity=".6"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#9fc8ff" opacity=".6"/>',
  leger: '<path d="M-8.6 -21.6q2.6 -3 5.2 0M3.4 -21.6q2.6 -3 5.2 0" stroke="#4a4290" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M-2.6 -15.8q2.6 2.4 5.2 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.6" rx="3.2" ry="1.9" fill="#b8d0ff" opacity=".7"/><ellipse cx="11" cy="-16.6" rx="3.2" ry="1.9" fill="#ffb0c4" opacity=".6"/>',
  etonne: '<circle cx="-5.6" cy="-22.6" r="3.5" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="5.6" cy="-22.6" r="3.5" fill="#fff" stroke="#8a7fd0" stroke-width=".8"/><circle cx="-5.6" cy="-22.6" r="1.6" fill="#3a3478"/><circle cx="5.6" cy="-22.6" r="1.6" fill="#3a3478"/><path d="M-2.6 -16.2q2.6 3.6 5.2 0z" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.4" rx="3" ry="1.8" fill="#ff9fb8" opacity=".5"/><ellipse cx="11" cy="-16.4" rx="3" ry="1.8" fill="#ff9fb8" opacity=".5"/>',
  clin: '<path d="M-8.8 -22q2.8 -2.6 5.6 0" stroke="#4a4290" stroke-width="1.9" fill="none" stroke-linecap="round"/><ellipse cx="5.6" cy="-22.4" rx="2.7" ry="3.3" fill="#3a3478"/><circle cx="6.6" cy="-23.6" r="1.1" fill="#fff"/><path d="M-3.6 -16.4q3.6 4.6 7.2 0z" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".6"/><ellipse cx="11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".6"/>',
  fier: '<path d="M-9 -21.8q2.8 -3.2 5.6 0M3.4 -21.8q2.8 -3.2 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-4.4 -16.4q4.4 3.6 8.8 0" stroke="#7a6cc0" stroke-width="1.7" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.6" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".6"/><ellipse cx="11" cy="-16.6" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".6"/><path d="M15 -33l.9 2.2 2.2 .9-2.2 .9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" fill="#ffe27a"/>',
  chante: '<path d="M-9 -22.6q2.8 2.4 5.6 0M3.4 -22.6q2.8 2.4 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-15" rx="2.4" ry="3.2" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".55"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".55"/>',
  ebloui: '<ellipse cx="-5.6" cy="-22.8" rx="3.4" ry="4.1" fill="#3a3478"/><ellipse cx="5.6" cy="-22.8" rx="3.4" ry="4.1" fill="#3a3478"/><circle cx="-4.4" cy="-24.6" r="1.4" fill="#ffe27a"/><circle cx="6.8" cy="-24.6" r="1.4" fill="#ffe27a"/><circle cx="-6.8" cy="-21.4" r=".9" fill="#ff9bd0"/><circle cx="4.4" cy="-21.4" r=".9" fill="#6ec6ff"/><ellipse cx="0" cy="-15" rx="1.8" ry="2.2" fill="#6a5fc8"/>',
  promet: '<path d="M-8.8 -22.6q2.8 1.4 5.6 0M3.2 -22.6q2.8 1.4 5.6 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-2.8 -15.8q2.8 1.8 5.6 0" stroke="#7a6cc0" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".4"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".4"/>',
  heureux: '<path d="M-8.6 -21a2.8 3.6 0 0 1 5.6 0z" fill="#3a3478"/><path d="M3 -21a2.8 3.6 0 0 1 5.6 0z" fill="#3a3478"/><circle cx="-5" cy="-23" r=".9" fill="#fff"/><circle cx="6.6" cy="-23" r=".9" fill="#fff"/><path d="M-4.2 -16.6q4.2 5.6 8.4 0z" fill="#6a5fc8"/><ellipse cx="-11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".6"/><ellipse cx="11" cy="-16.4" rx="3.2" ry="1.9" fill="#ff9fb8" opacity=".6"/>',
  serein: '<ellipse cx="-5.6" cy="-21.4" rx="2.4" ry="2" fill="#3a3478"/><ellipse cx="5.6" cy="-21.4" rx="2.4" ry="2" fill="#3a3478"/><path d="M-8.4 -22.4h5.6M2.8 -22.4h5.6" stroke="#4a4290" stroke-width="1.4" stroke-linecap="round"/><path d="M-3 -15.8q3 2.4 6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".45"/><ellipse cx="11" cy="-16.6" rx="3" ry="1.8" fill="#ff9fb8" opacity=".45"/>',
});
/* cloche qui se balance */
const xNbl = (x, y, s, d = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="xbel" style="animation-delay:-${d}s"><path d="M0 -3v4" stroke="#6a4a2a" stroke-width="2"/><path d="M-9 14Q-9 0 0 0Q9 0 9 14L12 18H-12Z" fill="#ffc94a" stroke="#b8862a" stroke-width="1.2"/><path d="M-5 6q1 -4 4 -4" stroke="#fff6c8" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cy="20.6" r="2.8" fill="#b8862a"/></g></g>`;
/* ondes sonores */
const xNwv = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#ffe7a8" stroke-width="1.6" stroke-linecap="round" opacity=".75"><path d="M-20 -4q-5 8 0 16M-27 -8q-8 12 0 24M20 -4q5 8 0 16M27 -8q8 12 0 24"/></g>`;
/* feu d’artifice */
const xNfw = (x, y, r, c, d = 0) =>
  `<g class="xfw" style="animation-delay:-${d}s">${Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2,
      cx = Math.cos(a),
      sy = Math.sin(a);
    return `<path d="M${(x + cx * r * 0.35).toFixed(1)} ${(y + sy * r * 0.35).toFixed(1)}L${(x + cx * r).toFixed(1)} ${(y + sy * r).toFixed(1)}" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><circle cx="${(x + cx * r * 1.12).toFixed(1)}" cy="${(y + sy * r * 1.12).toFixed(1)}" r="1.4" fill="#fff"/>`;
  }).join("")}<circle cx="${x}" cy="${y}" r="${r * 0.9}" fill="${c}" opacity=".12"/></g>`;
/* porte avec couronne et prénom */
const xNdo = (x, y, nm, col = "#7a3a3a", lit = 0) =>
  `<rect x="${x - 15}" y="${y - 44}" width="30" height="44" rx="2" fill="${col}"/>${lit ? `<path d="M${x - 15} ${y}L${x - 40} ${y + 14}H${x + 40}L${x + 15} ${y}Z" fill="#ffd479" opacity=".35"/><rect x="${x - 15}" y="${y - 44}" width="30" height="44" fill="#ffd479" opacity=".5"/>` : ""}<circle cx="${x + 9}" cy="${y - 20}" r="1.6" fill="#ffd32a"/><circle cx="${x}" cy="${y - 33}" r="7" fill="none" stroke="#2f7a4a" stroke-width="3.6"/><path d="M${x - 3} ${y - 26}l3 -2 3 2" stroke="#e8434f" stroke-width="2" fill="none"/><rect x="${x - Math.max(13, nm.length * 1.9 + 3)}" y="${y - 56}" width="${2 * Math.max(13, nm.length * 1.9 + 3)}" height="9" rx="2" fill="#fbf6ee"/><text x="${x}" y="${y - 49.4}" text-anchor="middle" font-size="6" fill="#5a3a3a" font-family="Fraunces,Georgia,serif">${nm}</text>`;
/* tablier porté par Zeni (mêmes x, y, s que xZ, sans rotation) */
const xZap = (x, y, s) =>
  `<g transform="translate(${x} ${y - 19 * s - 9}) scale(${s})"><path d="M-8 -3h16l1.6 19q-9.6 3.4 -19.2 0z" fill="#fbf6ee" stroke="#e0d0c0" stroke-width=".8"/><path d="M-8 -3h16" stroke="#e8434f" stroke-width="1.6"/><rect x="-3.6" y="5" width="7.2" height="4.6" rx="1.2" fill="#f3e6d6"/><ellipse cx="-3" cy="12" rx="3" ry="1.4" fill="#fff" opacity=".8"/></g>`;
/* empreinte d’ange dans la neige */
const xNan = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#d6e2f4" stroke="#b6c8e4" stroke-width="1"><path d="M-6 -20Q-40 -46 -36 -14Q-30 4 -8 0Z"/><path d="M6 -20Q40 -46 36 -14Q30 4 8 0Z"/><path d="M-12 -4L-24 30H24L12 -4Z"/><circle cy="-30" r="14"/></g>`;
const xNorn = (pts, R) =>
  pts.map(([x, y], i) => `<circle class="prtw" style="animation-delay:-${(4 * R()).toFixed(1)}s" cx="${x}" cy="${y}" r="4" fill="${["#e8434f", "#ffd32a", "#6ec6ff", "#ff9bd0", "#5fe08a", "#ffb36b"][i % 6]}"/><circle cx="${x - 1.3}" cy="${y - 1.3}" r="1.1" fill="#fff" opacity=".7"/>`).join("");
const xNsu = (k, x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#xg${k})"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff1c4"/>`;
Object.assign(XPG, {
  9: [
    [
      (k) => {
        const R = rng(991);
        let o = xNs(k, "#0a0f36", "#1c2666", "#3a4a8a") + xNst(R, 30, 90);
        o += `<rect x="112" y="56" width="76" height="124" fill="#4a4060"/><path d="M104 60L150 18L196 60Z" fill="#2e2846"/><path d="M104 60L150 18L196 60L190 62Q150 28 110 62Z" fill="#fff"/><rect x="122" y="68" width="56" height="34" rx="16" fill="#1c1838"/>` + xNbl(136, 72, 1.05, 0) + xNbl(164, 72, 1.05, 0.65);
        o += xNwv(150, 82, 1.6) + xNck(k, 150, 132, 17, 0, 0);
        o += xNho(k, 0, 180, 92, 70, "#3a3a6a", "#26244a", 1, R) + xNho(k, 208, 180, 92, 74, "#3e3a6a", "#26244a", 1, R);
        o += xNgr(180);
        o += xZ(k + "a", 240, 208, 1.2, "ravi", { fl: 1, h: [[-17, -26], [17, -26]] });
        return o + xNsn(R, 30) + xNtt("CHAPITRE 9", XCH[8]);
      },
      "Minuit sonne. Les cloches du village se mettent à chanter, toutes ensemble, et leur voix roule par-dessus les toits.",
    ],
    [
      (k) => {
        const R = rng(992);
        let o = xNs(k, "#141c50", "#2c3a7a", "#6a7ab0") + xNst(R, 20, 70);
        o += xNbl(60, 26, 0.9, 0.3) + xNbl(250, 34, 0.8, 0.9) + xNwv(60, 40, 0.9) + xNwv(250, 46, 0.8);
        o += xNpi(30, 168, 60) + xNpi(276, 170, 52, "#1a4a42") + xNgr(170);
        o += xNfp([[24, 202], [44, 196], [66, 203], [88, 195], [110, 202], [132, 194]]);
        o += `<path d="M118 162q-14 -4 -26 2M116 172q-16 0 -30 8" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round" fill="none"/><g fill="#fff" opacity=".8"><circle cx="196" cy="176" r="2"/><circle cx="204" cy="170" r="1.4"/><circle cx="210" cy="178" r="1.6"/></g>`;
        o += xZ(k + "b", 160, 200, 1.5, "elan", { r: 14, h: [[-18, -18], [16, -4]] });
        return o + xNsn(R, 34);
      },
      "Alors, sans réfléchir, Zeni se met à courir. Ses bottes s’enfoncent, son écharpe vole derrière lui, et son cœur bat au rythme des cloches.",
    ],
    [
      (k) => {
        const R = rng(993);
        let o = `<defs><linearGradient id="xs${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eefc"/><stop offset="1" stop-color="#c6d6ee"/></linearGradient><radialGradient id="xg${k}"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".6"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient></defs><rect width="300" height="210" fill="url(#xs${k})"/>`;
        o += `<g fill="#fff" opacity=".9">${Array.from({ length: 16 }, () => `<circle cx="${(300 * R()) | 0}" cy="${(210 * R()) | 0}" r="${(1 + 2 * R()).toFixed(1)}"/>`).join("")}</g>`;
        o += xNan(150, 150, 1.7) + xNfp([[30, 40], [44, 56], [36, 74], [52, 90], [46, 108]]);
        o += xZ(k + "c", 150, 172, 1.45, "rit", { h: [[-26, -30], [26, -30]] });
        o += `<text x="226" y="62" font-size="13" fill="#7a6cc0" opacity=".7" font-family="Fraunces,Georgia,serif">ha ha !</text>`;
        return o + `<rect width="300" height="210" fill="url(#xg${k})" opacity=".4"/>` + xNsn(R, 20, 0.7);
      },
      "Il se laisse tomber dans la neige, bras et jambes grands ouverts, et dessine un ange. Puis il rit, d’un rire qu’il n’avait plus entendu depuis longtemps.",
    ],
  ],
  10: [
    [
      (k) => {
        const R = rng(1001);
        let o = xNs(k, "#141c4a", "#2a3a70", "#5a6a98") + xNst(R, 22, 70);
        o += xNgr(176) + `<g transform="rotate(8 196 180)">${xNpi(196, 180, 140, "#14a070")}<circle cx="168" cy="128" r="6" fill="#e8434f"/><circle cx="166" cy="126" r="1.8" fill="#fff" opacity=".7"/></g>`;
        o += xNfp([[20, 204], [36, 199], [52, 204], [68, 198]]);
        o += xZ(k + "a", 86, 202, 1.4, "confiant", { r: 4, h: [[-14, -8], [16, -24]] });
        o += `<g transform="translate(${86 + 16 * 1.4} ${202 - 19 * 1.4 - 9 - 24 * 1.4})"><circle r="22" fill="url(#xg${k})"/><path d="M0 -8v-4" stroke="#ffd32a" stroke-width="1.6"/><circle r="7" fill="#ffc94a"/><circle cx="-2" cy="-2" r="2" fill="#fff" opacity=".75"/></g>`;
        return o + xNsn(R, 26) + xNtt("CHAPITRE 10", XCH[9]);
      },
      "Essoufflé, il revient au terrain vague. Dans sa poche, il lui reste une dernière boule, dorée comme une petite lune.",
    ],
    [
      (k) => {
        const R = rng(1002);
        let o = xNs(k, "#1a2458", "#2e4a84", "#6a8ab8");
        o += `<path d="M300 0L160 210H300Z" fill="#14a070"/><path d="M300 20L190 110M300 80L220 150M300 140L250 190" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M196 90q-14 6 -20 20" stroke="#1e6a50" stroke-width="3" fill="none"/>` + xNorn([[248, 60], [276, 120]], R);
        o += `<circle cx="176" cy="122" r="26" fill="url(#xg${k})"/><path d="M176 108v6" stroke="#ffd32a" stroke-width="1.6"/><circle cx="176" cy="120" r="8" fill="#ffc94a"/><circle cx="173.6" cy="117.6" r="2.4" fill="#fff" opacity=".75"/>`;
        o += xNgr(196);
        o += xZ(k + "b", 108, 220, 2.1, "concentre", { r: 10, h: [[14, -30], [20, -38]] });
        return o + xNsn(R, 16);
      },
      "Sur la pointe des pieds, la langue entre les dents, il l’accroche à la plus haute branche qu’il peut atteindre.",
    ],
    [
      (k) => {
        const R = rng(1003);
        let o = xNs(k, "#18225a", "#344a8a", "#7a8ac0") + xNst(R, 28, 80);
        o += `<circle cx="180" cy="110" r="96" fill="#fff3c0" opacity=".12"/>` + xNgr(186) + `<g transform="rotate(8 180 190)">${xNpi(180, 190, 164, "#14a070")}<circle cx="148" cy="134" r="6" fill="#e8434f"/><circle cx="194" cy="74" r="20" fill="url(#xg${k})"/><circle cx="194" cy="74" r="6.4" fill="#ffc94a"/><circle cx="192" cy="72" r="2" fill="#fff" opacity=".75"/></g>`;
        o += xZ(k + "c", 70, 208, 1.5, "emu", { fl: 1, h: [[-10, -2], [10, -2]] });
        return o + xNsn(R, 26);
      },
      "Deux boules, une branche tordue, un peu de neige : c’est le plus beau sapin qu’il ait jamais vu. Et c’est lui qui l’a décoré.",
    ],
  ],
  11: [
    [
      (k) => {
        const R = rng(1011);
        let o = xNs(k, "#3a3a7a", "#8a7ab0", "#f0b8a0") + xNst(R, 8, 40);
        o += `<rect y="150" width="300" height="60" fill="#e8d8e8"/>` + xNgr(168, "#f6f4fc", "#e0dcf0") + `<g transform="rotate(8 200 172)">${xNpi(200, 172, 120, "#1a8a64")}</g>`;
        o += xZ(k + "a", 130, 196, 1.3, "dort", { r: -70, h: [[-6, -2], [6, -2]] });
        o += `<path d="M92 192Q120 176 164 186T196 196V214H92Z" fill="#fbfcff"/><text x="100" y="140" font-size="12" fill="#fff" opacity=".8" font-family="Fraunces,Georgia,serif">z<tspan dy="-6" font-size="9">z</tspan><tspan dy="-5" font-size="7">z</tspan></text>`;
        return o + xNsn(R, 16, 0.6) + xNtt("CHAPITRE 11", XCH[10]);
      },
      "Zeni s’est endormi au pied du sapin tordu, roulé en boule dans son écharpe. La neige l’a recouvert d’une couverture blanche.",
    ],
    [
      (k) => {
        const R = rng(1012);
        let o = xNs(k, "#7a8ac8", "#c0b8e0", "#ffd8c0") + xNsu(k, 240, 120, 14);
        o += xNgr(166, "#fbfcff", "#e4e8f6") + `<g transform="rotate(8 60 170)">${xNpi(60, 170, 120, "#1a8a64")}</g>`;
        o += xZ(k + "b", 150, 202, 1.7, "sommeil", { h: [[-14, -6], [14, -6]], c: "xshv" });
        o += `<path d="M126 ${202 - 19 * 1.7 - 9 - 40}q24 -10 48 0q-4 6 -24 6t-24 -6z" fill="#fff"/><path d="M110 186Q130 178 150 182T194 188V214H110Z" fill="#fbfcff"/>`;
        return o + xNsn(R, 10, 0.5);
      },
      "Au matin, il se réveille transi, le nez rouge et un petit tas de neige sur la tête. Il bâille et grelotte…",
    ],
    [
      (k) => {
        const R = rng(1013);
        let o = xNs(k, "#9ab8f0", "#d8e0f6", "#ffe8c8") + xNsu(k, 150, 108, 22);
        o += Array.from({ length: 10 }, (_, i) => `<path d="M150 108L${150 + 130 * Math.cos((i / 10) * Math.PI + Math.PI)} ${108 + 130 * Math.sin((i / 10) * Math.PI + Math.PI)}" stroke="#fff3c8" stroke-width="5" opacity=".25"/>`).join("");
        o += xNgr(170, "#fbfcff", "#e6ecf8") + xNpi(30, 172, 50) + xNpi(274, 174, 58);
        o += xZ(k + "c", 150, 204, 1.6, "leger", { h: [[-20, -36], [20, -36]] });
        return o + `<g fill="#fff">${Array.from({ length: 8 }, () => `<circle class="prtw" style="animation-delay:-${(3 * R()).toFixed(1)}s" cx="${(300 * R()) | 0}" cy="${(40 + 120 * R()) | 0}" r="1.4"/>`).join("")}</g>`;
      },
      "… mais il se sent léger, tellement léger. Comme si, pendant la nuit, quelqu’un avait vidé son sac de tout ce qu’il comptait.",
    ],
  ],
  12: [
    [
      (k) => {
        const R = rng(1021);
        let o = xNs(k, "#8ab0e8", "#c8d8f4", "#f4e8dc") + xNsu(k, 40, 36, 10);
        o += `<rect x="30" y="40" width="240" height="140" fill="#9a5a5a"/><rect x="60" y="74" width="120" height="96" fill="#ffe0a0"/><g fill="#d98a3a"><circle cx="84" cy="150" r="9"/><circle cx="106" cy="152" r="8"/><path d="M124 156h40v-8h-40z"/></g><path d="M120 74v96M60 120h120" stroke="#7a4a4a" stroke-width="3"/><rect x="200" y="96" width="40" height="80" rx="2" fill="#5a2e2e"/><text x="150" y="62" text-anchor="middle" font-size="11" fill="#ffe7a8" font-family="Fraunces,Georgia,serif">Boulangerie</text>` + xNga(30, 40, 270, 40, 12, R, 4);
        o += xNgr(180, "#f4f8ff", "#d8e2f2");
        o += xNbk(220, 196, 1.4, { laugh: 1, arm: [-24, -22] });
        o += `<g transform="translate(${220 - 24 * 1.4 - 6} ${196 - 22 * 1.4})"><path d="M-8 -4h16l2 22q-10 4 -20 0z" fill="#fbf6ee" stroke="#e0d0c0" stroke-width=".8"/><path d="M-8 -4h16" stroke="#e8434f" stroke-width="1.6"/><path d="M-8 -4q-4 -6 -2 -10M8 -4q4 -6 2 -10" stroke="#e8434f" stroke-width="1" fill="none"/></g>`;
        o += xZ(k + "a", 110, 204, 1.4, "etonne", { h: [[-12, -10], [14, -16]] });
        return o + xNsn(R, 10, 0.5) + xNtt("CHAPITRE 12", XCH[11]);
      },
      "En passant devant la boulangerie, il retrouve la boulangère. Elle lui tend un tablier : « Pendant les fêtes, j’ai besoin de bras. Tu m’aides ? »",
    ],
    [
      (k) => {
        const R = rng(1022);
        let o = `<defs><linearGradient id="xs${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0a8"/><stop offset="1" stop-color="#e8a868"/></linearGradient><radialGradient id="xg${k}"><stop offset="0" stop-color="#fff3c8" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs><rect width="300" height="210" fill="url(#xs${k})"/>`;
        o += `<rect x="190" y="30" width="96" height="80" rx="40" fill="#8a4a3a"/><rect x="206" y="66" width="64" height="44" rx="6" fill="#ff8a3a"/><circle cx="238" cy="88" r="40" fill="url(#xg${k})"/><rect x="0" y="150" width="300" height="60" fill="#c08a5a"/><rect x="0" y="146" width="300" height="8" fill="#f4e6d4"/>`;
        o += xNbk(66, 200, 1.7, { laugh: 1, arm: [18, -36] });
        o += xZ(k + "b", 160, 196, 1.6, "clin", { h: [[-17, -4], [18, -24]] }) + xZap(160, 196, 1.6);
        o += `<g fill="#fff" opacity=".7"><circle cx="196" cy="110" r="2.4"/><circle cx="204" cy="100" r="1.6"/><circle cx="188" cy="96" r="1.8"/></g>`;
        return o;
      },
      "Zeni noue le tablier, un peu trop grand, et lui fait un clin d’œil. La boulangère éclate de rire : « Parfait, il te va comme un gant ! »",
    ],
    [
      (k) => {
        const R = rng(1023);
        let o = `<defs><linearGradient id="xs${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8b8"/><stop offset="1" stop-color="#f0b878"/></linearGradient><radialGradient id="xg${k}"><stop offset="0" stop-color="#fff3c8" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs><rect width="300" height="210" fill="url(#xs${k})"/>`;
        o += `<rect x="0" y="40" width="300" height="10" fill="#8a5a3a"/><rect x="0" y="96" width="300" height="10" fill="#8a5a3a"/>${[30, 70, 110, 190, 230, 270].map((x) => xNbr(x, 34, 0.8, 0) + xNbr(x, 90, 0.8, 0)).join("")}<rect x="0" y="176" width="300" height="34" fill="#c08a5a"/>`;
        o += xZ(k + "c", 150, 200, 1.7, "fier", { h: [[-18, -26], [18, -26]] }) + xZap(150, 200, 1.7);
        o += `<g transform="translate(150 ${200 - 19 * 1.7 - 9 - 30})"><rect x="-40" y="-4" width="80" height="6" rx="2" fill="#a07048"/>${xNbr(-24, -8, 0.8)}${xNbr(0, -10, 0.9)}${xNbr(24, -8, 0.8)}</g>`;
        o += `<g fill="#fff" opacity=".5">${Array.from({ length: 12 }, () => `<circle cx="${(100 + 100 * R()) | 0}" cy="${(60 + 80 * R()) | 0}" r="${(0.6 + R()).toFixed(1)}"/>`).join("")}</g>`;
        return o;
      },
      "Toute la journée, il pétrit, enfourne et porte des plateaux de pains dorés. Les clients lui sourient, et Zeni, couvert de farine, sourit aussi.",
    ],
  ],
  13: [
    [
      (k) => {
        const R = rng(1031);
        let o = xNs(k, "#3a5aa0", "#8aa8dc", "#e0e8f8");
        o += xNgr(176) + `<g transform="rotate(8 150 180)">${xNpi(150, 180, 140, "#14a070")}<circle cx="124" cy="130" r="5.4" fill="#e8434f"/><circle cx="162" cy="74" r="5.4" fill="#ffc94a"/></g>`;
        o += xNpe(40, 196, 0.85, "#e8434f", { f: 1, arm: [10, -44], hat: "#ffd32a" }) + xNgi(48, 154, 0.8, "#6ec6ff");
        o += xNpe(76, 200, 0.75, "#2f8a6a", { f: 1, hat: "#ff5468", sc: "#ffd32a" });
        o += xNpe(262, 198, 0.8, "#8a5a9a", { fl: 1, f: 1, arm: [-10, -44], hat: "#5fe08a" }) + `<circle cx="252" cy="157" r="4" fill="#ff9bd0"/>`;
        o += xNpe(238, 202, 0.7, "#ffb36b", { fl: 1, f: 1, hat: "#6ec6ff" });
        o += xZ(k + "a", 200, 204, 1.2, "attendri", { fl: 1, h: [[-14, -10], [14, -10]] });
        return o + xNsn(R, 14, 0.6) + xNtt("CHAPITRE 13", XCH[12]);
      },
      "En fin d’après-midi, des enfants du village arrivent au terrain vague, les bras chargés de rubans, de boules et de bouts de papier doré.",
    ],
    [
      (k) => {
        const R = rng(1032);
        let o = xNs(k, "#2a3a80", "#5a70b0", "#a8b8e0") + xNst(R, 8, 40);
        o += xNgr(180) + `<g transform="rotate(8 150 184)">${xNpi(150, 184, 150, "#14a070")}${xNorn([[124, 136], [168, 128], [136, 104], [160, 80], [118, 160], [184, 156], [150, 58]], R)}</g>${xNga(104, 150, 196, 140, 9, R, 6)}${xNga(120, 108, 180, 98, 6, R, 4)}`;
        o += xNpe(56, 198, 0.85, "#e8434f", { f: 1, arm: [14, -40], hat: "#ffd32a" }) + xNpe(244, 200, 0.85, "#8a5a9a", { fl: 1, f: 1, arm: [-14, -40], hat: "#5fe08a" });
        o += xZ(k + "b", 96, 206, 1.25, "chante", { h: [[-14, -14], [16, -26]] });
        o += `<g fill="#fff" opacity=".8" font-family="Fraunces,Georgia,serif"><text x="64" y="120" font-size="14">♪</text><text x="86" y="102" font-size="11">♫</text><text x="214" y="112" font-size="12">♪</text></g>`;
        return o + xNsn(R, 18, 0.7);
      },
      "Ensemble, ils accrochent tout ce qu’ils ont. Zeni soulève les plus petits pour qu’ils atteignent les branches, et tout le monde chante.",
    ],
    [
      (k) => {
        const R = rng(1033);
        let o = xNs(k, "#0c1240", "#1e2a66", "#3a4a88") + xNst(R, 30, 80);
        o += `<circle cx="150" cy="110" r="110" fill="#fff3c0" opacity=".1"/>` + xNgr(184) + `<g transform="rotate(8 150 188)">${xNpi(150, 188, 164, "#14a070")}${xNorn([[124, 142], [172, 134], [136, 108], [164, 84], [114, 166], [190, 160], [150, 60], [130, 180]], R)}<path d="M150 18l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd32a" class="prtw"/></g>${xNga(100, 160, 200, 150, 11, R, 6)}${xNga(116, 120, 186, 110, 8, R, 5)}${xNga(130, 86, 172, 78, 5, R, 3)}`;
        o += [40, 64, 236, 262].map((x, i) => xNpe(x, 200 + (i % 2) * 3, 0.7, ["#e8434f", "#2f8a6a", "#ffb36b", "#8a5a9a"][i], { f: 1, fl: i > 1, hat: ["#ffd32a", "#ff5468", "#6ec6ff", "#5fe08a"][i] })).join("");
        o += xZ(k + "c", 96, 210, 1.15, "ebloui", { h: [[-10, -14], [10, -14]] });
        return o + xNsn(R, 22);
      },
      "À la nuit tombée, le sapin tordu brille de mille couleurs. Personne ne l’avait choisi… et maintenant, c’est le sapin de tout le monde.",
    ],
  ],
  14: [
    [
      (k) => {
        const R = rng(1041);
        let o = xNs(k, "#0c1238", "#1c2660", "#34407a") + xNst(R, 24, 60) + xNmo(k, 260, 34, 9);
        o += `<rect x="0" y="80" width="300" height="100" fill="#4a3e5e"/>` + xNdo(50, 176, "Pompidou", "#7a3a3a", 1) + xNdo(150, 176, "Eureka", "#5a2e2e", 1) + xNdo(250, 176, "Boumbinouch", "#2e4a5a", 1);
        o += xNga(0, 84, 300, 84, 16, R, 4) + xNgr(180);
        o += xZ(k + "a", 100, 204, 1.2, "serein", { h: [[-12, -8], [12, -8]] });
        return o + xNsn(R, 26) + xNtt("CHAPITRE 14", XCH[13]);
      },
      "C’est la dernière nuit de l’année. Zeni n’a toujours pas de maison… mais il connaît des prénoms, et des portes où frapper.",
    ],
    [
      (k) => {
        const R = rng(1042);
        let o = xNs(k, "#141a4a", "#2a3270", "#4a5690") + xNst(R, 14, 40);
        o += `<rect x="0" y="30" width="300" height="152" fill="#4e4060"/>` + `<g transform="translate(196 0) scale(2.2) translate(-196 0)">${xNdo(196, 82, "Eureka", "#7a3a3a", 1)}</g>`;
        o += `<circle cx="196" cy="140" r="60" fill="url(#xg${k})"/>` + xNgr(184);
        o += xNfa(200, 178, 1.1, "#e8434f", "#f6d8bc", "#e0a050", { laugh: 1, arm: [-16, -30] });
        o += xZ(k + "b", 104, 208, 1.5, "confiant", { r: -4, h: [[-12, -8], [22, -26]] });
        return o + xNsn(R, 22);
      },
      "Toc, toc. « Zeni ! Entre vite, il fait froid ! » La porte s’ouvre sur un rire qu’il reconnaît.",
    ],
    [
      (k) => {
        const R = rng(1043);
        let o = xNs(k, "#0a0e30", "#1c2258", "#3a3a7a") + xNst(R, 50, 130);
        o += `<g transform="translate(150 40)"><path d="M-104 -22h208a12 12 0 0 1 12 12v18a12 12 0 0 1 -12 12h-120l-12 12-4 -12h-72a12 12 0 0 1 -12 -12v-18a12 12 0 0 1 12 -12z" fill="#fff" opacity=".14" stroke="#fff" stroke-opacity=".4"/><text y="-4" text-anchor="middle" font-size="8.4" fill="#fff" font-family="Fraunces,Georgia,serif">« Tu n’as pas besoin qu’on te choisisse</text><text y="8" text-anchor="middle" font-size="8.4" fill="#fff" font-family="Fraunces,Georgia,serif">pour être beau. »</text></g>`;
        o += xNgr(180, "#d6e2f4", "#b0c0dc");
        o += xZ(k + "c", 150, 206, 1.6, "apaise", { h: [[-2, -10], [6, -12]] });
        return o + xNsn(R, 24, 0.7);
      },
      "Il repense à la phrase qu’il avait dite au sapin tordu, le soir de Noël. Il n’en a fallu qu’une seule pour que sa vie change à jamais.",
    ],
  ],
  15: [
    [
      (k) => {
        const R = rng(1051);
        let o = xNs(k, "#060a26", "#141c4a", "#2c3468") + xNst(R, 20, 120);
        o += xNfw(70, 56, 32, "#ff5468", 0) + xNfw(200, 84, 30, "#ffd32a", 0.9) + xNfw(262, 44, 26, "#6ec6ff", 1.8) + xNfw(118, 96, 22, "#ff9bd0", 2.3);
        o += xNho(k, 0, 182, 80, 50, "#3a3a6a", "#26244a", 1, R) + xNho(k, 220, 182, 80, 54, "#3e3a6a", "#26244a", 1, R) + xNgr(182);
        o += xZ(k + "a", 150, 206, 1.3, "ebloui", { fl: 1, h: [[-12, -12], [12, -12]] });
        return o + xNsn(R, 14, 0.6) + xNtt("CHAPITRE 15", XCH[14]);
      },
      "Minuit, encore. Cette fois, ce sont des feux d’artifice qui éclatent au-dessus du village, et tout le monde lève la tête.",
    ],
    [
      (k) => {
        const R = rng(1052);
        let o = xNs(k, "#0a0e30", "#1e2460", "#4a4a8a");
        o += xNfw(60, 50, 28, "#5fe08a", 0.4) + xNfw(240, 44, 34, "#ff9bd0", 1.5);
        o += `<circle cx="150" cy="150" r="80" fill="#ffe7a8" opacity=".1"/>` + xNgr(188);
        o += xZ(k + "b", 150, 214, 2, "promet", { h: [[-3, -4], [4, -6]] });
        o += `<path d="M144 ${214 - 19 * 2 - 9 - 6}l6 6 6 -6a3.4 3.4 0 0 0 -6 -4a3.4 3.4 0 0 0 -6 4z" fill="#ff5468" opacity=".9" class="prtw"/>`;
        return o + xNsn(R, 16, 0.6);
      },
      "Zeni ne fait pas de vœu. Il ferme les yeux, la main sur le cœur, et se promet de vivre pleinement chaque jour de cette nouvelle année.",
    ],
    [
      (k) => {
        const R = rng(1053);
        let o = xNs(k, "#0e1240", "#24306a", "#5a5a90") + xNfw(150, 40, 30, "#ffd32a", 0.6) + xNfw(60, 60, 22, "#6ec6ff", 1.7) + xNfw(250, 56, 24, "#ff5468", 2.4);
        o += xNgr(180);
        o += xNbk(60, 202, 1.25, { laugh: 1, arm: [22, -18] });
        o += xNpe(110, 204, 0.8, "#e8434f", { f: 1, arm: [14, -20], hat: "#ffd32a" });
        o += xNfa(240, 200, 1.15, "#4a6ab0", "#f3d2b4", "#5a3a2a", { laugh: 1, arm: [-18, -18] });
        o += xNpe(196, 204, 0.8, "#2f8a6a", { f: 1, fl: 1, arm: [-14, -20], hat: "#ff5468" });
        o += xZ(k + "c", 152, 206, 1.25, "heureux", { h: [[-18, -12], [18, -12]] });
        return o + xNsn(R, 16, 0.6);
      },
      "Autour de lui, la boulangère, les enfants, la famille à la fenêtre dorée… Ils se tiennent par la main et se souhaitent une bonne année.",
    ],
    [
      (k) => {
        const R = rng(1054);
        let o = xNs(k, "#6a7ac0", "#e0b0c0", "#ffd8a8") + xNsu(k, 230, 150, 20);
        o += xNgr(170, "#fbfcff", "#e8e4f4") + xNpi(30, 172, 48) + `<g transform="rotate(8 270 176)">${xNpi(270, 176, 60, "#14a070")}${xNorn([[262, 150], [276, 136]], R)}</g>`;
        o += xNfp([[40, 204], [58, 199], [76, 203], [94, 197], [112, 201], [130, 195]]);
        o += xZ(k + "d", 158, 202, 1.4, "sourire", { r: -4, h: [[-14, -10], [18, -32]] });
        o += `<text x="150" y="40" text-anchor="middle" font-size="12" fill="#fff" font-family="Fraunces,Georgia,serif" stroke="#7a5a8a" stroke-opacity=".4" stroke-width="3" paint-order="stroke">Bonne année, Zeni</text>`;
        return o + `<g fill="#fff">${Array.from({ length: 10 }, () => `<circle class="prtw" style="animation-delay:-${(3 * R()).toFixed(1)}s" cx="${(300 * R()) | 0}" cy="${(50 + 100 * R()) | 0}" r="1.3"/>`).join("")}</g>`;
      },
      "Sa maison n’est pas un endroit. Sa maison, ce sont toutes les rencontres qu’il fera, chaque jour, sur son chemin.",
    ],
  ],
});
/* les textes des chapitres illustrés remplacent les anciens */
Object.keys(XPG).forEach((n) => +n && (XSTORY[2 * n] = XPG[n].map((p) => p[1]).join(" ")));
const xPages = (n, add) =>
  XPG[n].map(([f, t], p, A) => ({
    get a() {
      return pcR(f("x" + n + "_" + p), "v" + n + "_" + p);
    },
    t: t + (add && p === A.length - 1 ? add : ""),
    l: n ? "ch." + n : "Prologue",
  }));
/* ouvre le chapitre de l’étape e (paire) en livre illustré s’il existe, sinon l’ancien encart */
function xChOpen(e, add = "") {
  const c = XTL()[xCi(e) - 1];
  if (c && XPG[c.n]) return sBk(xPages(c.n, add), { k: 0, end: "Continuer", lb: "ch." + xCi(e) + " : " + c.t });
  if (!c) return sOv('<small>Joyeux Noël</small><p class="sfq">Bonne nuit, Zeni. Chaque jour est un cadeau : celui-ci, tu l’as ouvert tout entier.</p>' + add);
  sOv(xFragH(e) + add);
}
const xPro = () => sBk(xPages(0), { k: 0, end: "Commencer", lb: "Prologue : Un noël pour Zeni" });
"#xconte" === location.hash &&
  addEventListener("load", () =>
    setTimeout(() => {
      try {
        sBk(Object.keys(XPG).flatMap((n) => xPages(+n)), { k: 0, x: 1, end: "Fermer", lb: "Un noël pour Zeni (aperçu)" });
      } catch (e) {}
    }, 2500),
  );
