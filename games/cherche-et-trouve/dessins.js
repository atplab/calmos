Object.assign(CHK, {
  barn: (e, t, a, s = "#c23a2e") => {
    const n = 0.62 * a;
    return `<ellipse cx="${e}" cy="${t + 4}" rx="${0.62 * a}" ry="${0.06 * a}" fill="#000" opacity=".15"/><path d="M${e - a / 2} ${t}V${t - n}L${e - 0.3 * a} ${t - n - 0.22 * a}H${e + 0.3 * a}L${e + a / 2} ${t - n}V${t}Z" fill="${s}"/><path d="M${e - 0.56 * a} ${t - n + 4}L${e - 0.32 * a} ${t - n - 0.25 * a}H${e + 0.32 * a}L${e + 0.56 * a} ${t - n + 4}" stroke="#5a2a20" stroke-width="${0.04 * a}" fill="none"/><rect x="${e - 0.18 * a}" y="${t - 0.62 * n}" width="${0.36 * a}" height="${0.62 * n}" fill="#fff"/><rect x="${e - 0.15 * a}" y="${t - 0.58 * n}" width="${0.3 * a}" height="${0.58 * n}" fill="${s}"/><path d="M${e - 0.15 * a} ${t - 0.58 * n}L${e + 0.15 * a} ${t}M${e + 0.15 * a} ${t - 0.58 * n}L${e - 0.15 * a} ${t}" stroke="#fff" stroke-width="${0.03 * a}"/><rect x="${e - 0.08 * a}" y="${t - n - 0.12 * a}" width="${0.16 * a}" height="${0.12 * a}" fill="#fff"/><rect x="${e - 0.06 * a}" y="${t - n - 0.1 * a}" width="${0.12 * a}" height="${0.08 * a}" fill="#ffe08a"/>`;
  },
  silo: (e, t, a, s) =>
    `<rect x="${e - a / 2}" y="${t - s}" width="${a}" height="${s}" fill="#d9dde4"/><path d="M${e - a / 2} ${t - s}A${a / 2} ${0.45 * a} 0 0 1 ${e + a / 2} ${t - s}Z" fill="#9aa4b4"/>` +
    [...Array(5)]
      .map(
        (n, o) =>
          `<path d="M${e - a / 2} ${t - s + ((o + 1) * s) / 6}h${a}" stroke="#a8b0bc" stroke-width="2"/>`,
      )
      .join(""),
  bale: (e, t, a) =>
    `<ellipse cx="${e}" cy="${t + 2}" rx="${0.7 * a}" ry="${0.12 * a}" fill="#000" opacity=".12"/><rect x="${e - 0.6 * a}" y="${t - 0.6 * a}" width="${1.2 * a}" height="${0.6 * a}" rx="${0.12 * a}" fill="#e8c35a"/><path d="M${e - 0.3 * a} ${t - 0.6 * a}v${0.6 * a}M${e + 0.3 * a} ${t - 0.6 * a}v${0.6 * a}" stroke="#b8902e" stroke-width="2"/>`,
  roll: (e, t, a) =>
    `<circle cx="${e}" cy="${t - 0.45 * a}" r="${0.45 * a}" fill="#e2bd55"/><circle cx="${e}" cy="${t - 0.45 * a}" r="${0.3 * a}" fill="none" stroke="#b8902e" stroke-width="2"/><circle cx="${e}" cy="${t - 0.45 * a}" r="${0.14 * a}" fill="none" stroke="#b8902e" stroke-width="2"/>`,
  acacia: (e, t, a) =>
    `<path d="M${e} ${t}Q${e - 0.05 * a} ${t - 0.4 * a} ${e + 0.08 * a} ${t - 0.7 * a}M${e + 0.02 * a} ${t - 0.45 * a}Q${e - 0.2 * a} ${t - 0.6 * a} ${e - 0.3 * a} ${t - 0.72 * a}" stroke="#5a3a22" stroke-width="${0.05 * a}" fill="none" stroke-linecap="round"/><ellipse cx="${e + 0.08 * a}" cy="${t - 0.78 * a}" rx="${0.5 * a}" ry="${0.11 * a}" fill="#4f7a2e"/><ellipse cx="${e - 0.28 * a}" cy="${t - 0.76 * a}" rx="${0.26 * a}" ry="${0.08 * a}" fill="#5a8a36"/><ellipse cx="${e + 0.2 * a}" cy="${t - 0.84 * a}" rx="${0.3 * a}" ry="${0.07 * a}" fill="#6a9a40"/>`,
  igloo: (e, t, a) => {
    let s = `<ellipse cx="${e}" cy="${t + 3}" rx="${0.62 * a}" ry="${0.08 * a}" fill="#5a7aa0" opacity=".2"/><path d="M${e - a / 2} ${t}A${a / 2} ${0.48 * a} 0 0 1 ${e + a / 2} ${t}Z" fill="#f4faff" stroke="#b6d0e6" stroke-width="2"/>`;
    for (let n = 1; n < 4; n++) {
      const o = t - n * a * 0.12,
        i = (a / 2) * Math.sqrt(1 - ((0.12 * n) / 0.48) ** 2);
      s += `<path d="M${e - i} ${o}H${e + i}" stroke="#b6d0e6" stroke-width="2"/>`;
    }
    return (
      s +
      `<path d="M${e + 0.2 * a} ${t}A${0.16 * a} ${0.18 * a} 0 0 1 ${e + 0.52 * a} ${t}Z" fill="#e8f2fb" stroke="#b6d0e6" stroke-width="2"/><path d="M${e + 0.28 * a} ${t}A${0.08 * a} ${0.1 * a} 0 0 1 ${e + 0.44 * a} ${t}Z" fill="#2a3a5a"/>`
    );
  },
  berg: (e, t, a, s) =>
    `<path d="M${e - a / 2} ${t}L${e - 0.3 * a} ${t - 0.6 * s}L${e - 0.1 * a} ${t - s}L${e + 0.12 * a} ${t - 0.7 * s}L${e + 0.3 * a} ${t - 0.82 * s}L${e + a / 2} ${t}Z" fill="#f2faff"/><path d="M${e - 0.1 * a} ${t - s}L${e + 0.02 * a} ${t}H${e + a / 2}L${e + 0.3 * a} ${t - 0.82 * s}L${e + 0.12 * a} ${t - 0.7 * s}Z" fill="#c8e2f4"/>`,
  floe: (e, t, a) =>
    `<ellipse cx="${e}" cy="${t + 5}" rx="${a / 2}" ry="${0.12 * a}" fill="#9cc8e2"/><ellipse cx="${e}" cy="${t}" rx="${a / 2}" ry="${0.12 * a}" fill="#f4fbff"/>`,
  xtree: (e, t, a, s) => {
    let n = CHK.pine(e, t, a, "#1f6a42", "#2a8452", 1);
    const o = ["#ff4a5a", "#ffd34a", "#4ab6ff", "#ff8ad0", "#fff"];
    for (let i = 0; i < 18; i++) {
      const r = s(),
        l = t - 0.15 * a - r * a * 0.75,
        c = 0.24 * a * (1 - 0.8 * r);
      n += `<circle cx="${e + (2 * s() - 1) * c}" cy="${l}" r="${0.025 * a}" fill="${o[i % 5]}"/>`;
    }
    return (
      n +
      `<path d="M${e} ${t - 1.02 * a}l${0.03 * a} ${0.06 * a}h${0.06 * a}l-${0.05 * a} ${0.04 * a}l${0.02 * a} ${0.06 * a}l-${0.06 * a}-${0.035 * a}l-${0.06 * a} ${0.035 * a}l${0.02 * a}-${0.06 * a}l-${0.05 * a}-${0.04 * a}h${0.06 * a}z" fill="#ffd34a"/>`
    );
  },
  gift: (e, t, a, s, n, o = "#ffd34a") =>
    `<rect x="${e - a / 2}" y="${t - s}" width="${a}" height="${s}" fill="${n}"/><rect x="${e - 0.55 * a}" y="${t - s - 0.12 * s}" width="${1.1 * a}" height="${0.16 * s}" fill="${n}" stroke="#000" stroke-opacity=".12"/><path d="M${e} ${t}V${t - 1.12 * s}M${e - a / 2} ${t - 0.5 * s}H${e + a / 2}" stroke="${o}" stroke-width="${0.1 * a}"/><path d="M${e} ${t - 1.12 * s}c-${0.25 * a}-${0.3 * s}-${0.35 * a} ${0.05 * s}-${0.02 * a} 0c${0.33 * a} ${0.05 * s}${0.23 * a}-${0.3 * s}${0.02 * a} 0" fill="none" stroke="${o}" stroke-width="${0.07 * a}"/>`,
  cane: (e, t, a) =>
    `<path d="M${e} ${t}V${t - a}a${0.12 * a} ${0.12 * a} 0 0 1 ${0.24 * a} 0" stroke="#fff" stroke-width="${0.08 * a}" fill="none" stroke-linecap="round"/><path d="M${e} ${t}V${t - a}a${0.12 * a} ${0.12 * a} 0 0 1 ${0.24 * a} 0" stroke="#e2343e" stroke-width="${0.08 * a}" fill="none" stroke-dasharray="${0.06 * a} ${0.06 * a}" stroke-linecap="butt"/>`,
  ginger: (e, t, a, s) => {
    const n = 0.6 * a,
      o = ["#ff4a5a", "#4ac27a", "#ffd34a", "#4ab6ff"];
    let i = `<ellipse cx="${e}" cy="${t + 3}" rx="${0.6 * a}" ry="${0.06 * a}" fill="#000" opacity=".15"/><rect x="${e - a / 2}" y="${t - n}" width="${a}" height="${n}" fill="#b8743a"/><path d="M${e - 0.6 * a} ${t - n + 2}L${e} ${t - n - 0.45 * a}L${e + 0.6 * a} ${t - n + 2}Z" fill="#8a4a24"/><path d="M${e - 0.6 * a} ${t - n + 2}L${e} ${t - n - 0.45 * a}L${e + 0.6 * a} ${t - n + 2}" stroke="#fff" stroke-width="${0.06 * a}" fill="none" stroke-linejoin="round"/><path d="M${e - 0.5 * a} ${t - n + 0.04 * a}q${0.0625 * a} ${0.08 * a} ${0.125 * a} 0t${0.125 * a} 0t${0.125 * a} 0t${0.125 * a} 0t${0.125 * a} 0t${0.125 * a} 0t${0.125 * a} 0t${0.125 * a} 0" stroke="#fff" stroke-width="${0.03 * a}" fill="none"/>`;
    i +=
      `<rect x="${e - 0.1 * a}" y="${t - 0.5 * n}" width="${0.2 * a}" height="${0.5 * n}" rx="${0.1 * a}" fill="#6a3a1a"/>` +
      CHK.win(e - 0.4 * a, t - 0.75 * n, 0.2 * a, 0.18 * a, "#ffd36b") +
      CHK.win(e + 0.2 * a, t - 0.75 * n, 0.2 * a, 0.18 * a, "#ffd36b");
    for (let s = 0; s < 7; s++)
      i += `<circle cx="${e - 0.45 * a + s * a * 0.15}" cy="${t - n + 0.12 * a}" r="${0.03 * a}" fill="${o[s % 4]}"/>`;
    return (
      i +
      `<rect x="${e + 0.2 * a}" y="${t - n - 0.36 * a}" width="${0.1 * a}" height="${0.2 * a}" fill="#8a4a24"/><path d="M${e - 0.55 * a} ${t - 1.02 * n}h0" />` +
      CHK.smoke(e + 0.25 * a, t - n - 0.4 * a, 0.8 * a)
    );
  },
  garland: (e, t, a, s, n, o) => {
    const i = ["#ff4a5a", "#ffd34a", "#4ab6ff", "#7ad65a", "#ff8ad0"],
      r = (e + a) / 2,
      l = Math.max(t, s) + n;
    let c = `<path d="M${e} ${t}Q${r} ${l + n} ${a} ${s}" stroke="#2a4a3a" stroke-width="1.6" fill="none"/>`;
    for (let o = 1; o < 12; o++) {
      const d = o / 12,
        f = (1 - d) ** 2 * e + 2 * (1 - d) * d * r + d * d * a,
        u = (1 - d) ** 2 * t + 2 * (1 - d) * d * (l + n) + d * d * s;
      c += `<circle cx="${f}" cy="${u + 3}" r="4" fill="${i[o % 5]}"/><circle cx="${f}" cy="${u + 3}" r="9" fill="${i[o % 5]}" opacity=".25"/>`;
    }
    return c;
  },
  sleigh: (e, t, a) => {
    const s = 0.42 * a;
    return `<ellipse cx="${e}" cy="${t + 6}" rx="${0.62 * a}" ry="${0.05 * a}" fill="#000" opacity=".18"/><path d="M${e - 0.55 * a} ${t}H${e + 0.45 * a}q${0.12 * a} 0 ${0.12 * a}-${0.1 * a}" stroke="#d9a63a" stroke-width="${0.03 * a}" fill="none" stroke-linecap="round"/><path d="M${e - 0.4 * a} ${t}v-${0.25 * s}M${e + 0.3 * a} ${t}v-${0.25 * s}" stroke="#d9a63a" stroke-width="${0.025 * a}"/><path d="M${e - 0.5 * a} ${t - 0.25 * s}H${e + 0.38 * a}Q${e + 0.5 * a} ${t - 0.25 * s} ${e + 0.48 * a} ${t - 0.55 * s}L${e + 0.42 * a} ${t - 0.7 * s}Q${e + 0.2 * a} ${t - 0.58 * s} ${e - 0.1 * a} ${t - 0.62 * s}L${e - 0.4 * a} ${t - s}Q${e - 0.6 * a} ${t - 1.05 * s} ${e - 0.58 * a} ${t - 0.8 * s}Z" fill="#c8202e"/><path d="M${e - 0.5 * a} ${t - 0.3 * s}H${e + 0.38 * a}" stroke="#ffd34a" stroke-width="${0.02 * a}"/><path d="M${e - 0.42 * a} ${t - 0.95 * s}Q${e - 0.5 * a} ${t - 0.6 * s} ${e - 0.3 * a} ${t - 0.45 * s}" stroke="#ffd34a" stroke-width="${0.015 * a}" fill="none"/>`;
  },
  deer: (e, t, a, s = "#7a4a2a") =>
    `<ellipse cx="${e}" cy="${t - 0.5 * a}" rx="${0.36 * a}" ry="${0.16 * a}" fill="${s}"/><path d="M${e - 0.26 * a} ${t - 0.4 * a}v${0.4 * a}M${e - 0.14 * a} ${t - 0.4 * a}v${0.4 * a}M${e + 0.16 * a} ${t - 0.4 * a}v${0.4 * a}M${e + 0.28 * a} ${t - 0.4 * a}v${0.4 * a}" stroke="${s}" stroke-width="${0.06 * a}"/><path d="M${e + 0.28 * a} ${t - 0.56 * a}L${e + 0.42 * a} ${t - 0.86 * a}" stroke="${s}" stroke-width="${0.12 * a}" stroke-linecap="round"/><ellipse cx="${e + 0.5 * a} " cy="${t - 0.88 * a}" rx="${0.12 * a}" ry="${0.07 * a}" fill="${s}"/><path d="M${e + 0.4 * a} ${t - 0.94 * a}l-${0.06 * a}-${0.2 * a}m${0.03 * a} ${0.1 * a}l-${0.1 * a}-${0.04 * a}M${e + 0.46 * a} ${t - 0.94 * a}l${0.04 * a}-${0.2 * a}m-${0.02 * a} ${0.1 * a}l${0.1 * a}-${0.05 * a}" stroke="#4a2a14" stroke-width="${0.03 * a}" fill="none"/>`,
  gear: (e, t, a, s) => {
    let n = "";
    for (let o = 0; o < 10; o++)
      (Math.PI,
        (n += `<rect x="${e - 0.13 * a}" y="${t - 1.18 * a}" width="${0.26 * a}" height="${0.3 * a}" fill="${s}" transform="rotate(${36 * o} ${e} ${t})"/>`));
    return (
      n +
      `<circle cx="${e}" cy="${t}" r="${a}" fill="${s}"/><circle cx="${e}" cy="${t}" r="${0.35 * a}" fill="#000" opacity=".25"/>`
    );
  },
  belt: (e, t, a, s) => {
    const n = ["#ff4a5a", "#4ab6ff", "#ffd34a", "#7ad65a", "#c58aff"];
    let o = `<rect x="${e}" y="${a - 10}" width="${t - e}" height="16" rx="8" fill="#4a4a5a"/>`;
    for (let s = e + 10; s < t; s += 22) o += `<circle cx="${s}" cy="${a - 2}" r="5" fill="#8a8a9a"/>`;
    for (let i = e + 16; i < t - 20; i += 60 + 30 * s()) {
      const e = 22 + 14 * s();
      o += CHK.gift(i + e / 2, a - 10, e, 0.8 * e, n[Math.floor(5 * s())], "#fff");
    }
    return o + `<path d="M${e + 20} ${a + 6}v40M${t - 20} ${a + 6}v40" stroke="#5a5a6a" stroke-width="6"/>`;
  },
  lhouse: (e, t, a) =>
    `<path d="M${e - 0.1 * a} ${t}L${e - 0.06 * a} ${t - a}H${e + 0.06 * a}L${e + 0.1 * a} ${t}Z" fill="#fff"/><path d="M${e - 0.093 * a} ${t - 0.2 * a}H${e + 0.093 * a}L${e + 0.087 * a} ${t - 0.36 * a}H${e - 0.087 * a}ZM${e - 0.08 * a} ${t - 0.52 * a}H${e + 0.08 * a}L${e + 0.074 * a} ${t - 0.68 * a}H${e - 0.074 * a}Z" fill="#d94a4a"/><rect x="${e - 0.08 * a}" y="${t - 1.1 * a}" width="${0.16 * a}" height="${0.1 * a}" fill="#ffe08a"/><path d="M${e - 0.1 * a} ${t - 1.1 * a}L${e} ${t - 1.2 * a}L${e + 0.1 * a} ${t - 1.1 * a}Z" fill="#d94a4a"/><path d="M${e} ${t - 1.05 * a}L${e - 0.6 * a} ${t - 1.15 * a}V${t - 0.95 * a}ZM${e} ${t - 1.05 * a}L${e + 0.6 * a} ${t - 1.15 * a}V${t - 0.95 * a}Z" fill="#fff6a0" opacity=".25"/>`,
  boat: (e, t, a, s) =>
    `<path d="M${e - 0.5 * a} ${t - 0.2 * a}H${e + 0.5 * a}L${e + 0.36 * a} ${t}H${e - 0.38 * a}Z" fill="${s}"/><path d="M${e} ${t - 0.2 * a}V${t - 0.9 * a}" stroke="#6a4a2a" stroke-width="${0.03 * a}"/><path d="M${e + 0.03 * a} ${t - 0.88 * a}L${e + 0.4 * a} ${t - 0.26 * a}H${e + 0.03 * a}Z" fill="#fff"/><path d="M${e - 0.03 * a} ${t - 0.78 * a}L${e - 0.32 * a} ${t - 0.26 * a}H${e - 0.03 * a}Z" fill="#f3ead6"/>`,
  coral: (e, t, a, s) => {
    let n = "";
    const o = (e, t, i, r, l) => {
      if (l > 3) return;
      const c = e + Math.sin(i) * r,
        d = t - Math.cos(i) * r;
      ((n += `<path d="M${e} ${t}L${c} ${d}" stroke="${s}" stroke-width="${0.09 * a * (1 - 0.2 * l)}" stroke-linecap="round"/>`),
        o(c, d, i - 0.45, 0.72 * r, l + 1),
        o(c, d, i + 0.45, 0.72 * r, l + 1));
    };
    return (o(e, t, 0, 0.36 * a, 0), n);
  },
  weed: (e, t, a, s = "#2f9a6a") =>
    `<path d="M${e} ${t}q-${0.12 * a} -${0.25 * a} 0 -${0.5 * a}t0 -${0.5 * a}" stroke="${s}" stroke-width="${0.06 * a}" fill="none" stroke-linecap="round"/><path d="M${e + 0.08 * a} ${t}q${0.12 * a} -${0.2 * a} 0 -${0.4 * a}t0 -${0.36 * a}" stroke="${s}" stroke-width="${0.05 * a}" fill="none" stroke-linecap="round" opacity=".8"/>`,
  cypress: (e, t, a) =>
    `<ellipse cx="${e}" cy="${t - 0.5 * a}" rx="${0.12 * a}" ry="${0.5 * a}" fill="#2a5a3a"/><ellipse cx="${e - 0.03 * a}" cy="${t - 0.55 * a}" rx="${0.06 * a}" ry="${0.4 * a}" fill="#3a7048"/>`,
  sign: (e, t, a, s = "#8a5a3a") =>
    `<rect x="${e - 3}" y="${t - 90}" width="6" height="90" fill="${s}"/><path d="M${e - 6} ${t - 86}h78l14 13-14 13h-78z" fill="#c98a4a" stroke="${s}" stroke-width="2"/><text x="${e + 34}" y="${t - 68}" font-size="15" font-family="sans-serif" font-weight="700" fill="#4a2a14" text-anchor="middle">${a}</text>`,
  aurora: (e, t, a, s, n) => {
    let o = `M-20 ${a}`;
    for (let s = 0; s <= t + 40; s += 80)
      o += `Q${s + 40} ${a + 120 * (e() - 0.5)} ${s + 80} ${a + 60 * (e() - 0.5)}`;
    return `<path d="${o}" stroke="${s}" stroke-width="${60 + 40 * e()}" fill="none" opacity="${n}" stroke-linecap="round" filter="url(#chblur)"/>`;
  },
  stable: (e, t, a) => {
    const s = 0.42 * a;
    let n = `<ellipse cx="${e}" cy="${t + 4}" rx="${0.56 * a}" ry="${0.05 * a}" fill="#000" opacity=".15"/><rect x="${e - a / 2}" y="${t - s}" width="${a}" height="${s}" fill="#9a6a3a"/>`;
    for (let o = 1; o < 8; o++)
      n += `<path d="M${e - a / 2 + (o * a) / 8} ${t - s}v${s}" stroke="#6a4424" stroke-opacity=".45" stroke-width="2"/>`;
    n += `<path d="M${e - 0.56 * a} ${t - s + 4}L${e} ${t - s - 0.22 * a}L${e + 0.56 * a} ${t - s + 4}Z" fill="#6a3a24"/><path d="M${e - 0.56 * a} ${t - s + 2}L${e} ${t - s - 0.22 * a}L${e + 0.56 * a} ${t - s + 2}" stroke="#fff" stroke-width="${0.03 * a}" fill="none"/>`;
    for (let o = 0; o < 3; o++) {
      const i = e - 0.36 * a + o * a * 0.36;
      n += `<rect x="${i - 0.12 * a}" y="${t - 0.72 * s}" width="${0.24 * a}" height="${0.72 * s}" fill="#3a2414"/><path d="M${i - 0.12 * a} ${t - 0.4 * s}h${0.24 * a}" stroke="#c98a4a" stroke-width="${0.025 * a}"/><path d="M${i - 0.12 * a} ${t - 0.4 * s}l${0.24 * a} ${0.4 * s}M${i + 0.12 * a} ${t - 0.4 * s}l-${0.24 * a} ${0.4 * s}" stroke="#c98a4a" stroke-width="${0.015 * a}"/>`;
    }
    return n;
  },
  lantern: (e, t, a) =>
    `<rect x="${e - 1.5}" y="${t - a}" width="3" height="${a}" fill="#4a3a2a"/><path d="M${e} ${t - a}h16v6" stroke="#4a3a2a" stroke-width="3" fill="none"/><rect x="${e + 10}" y="${t - a + 6}" width="12" height="16" rx="3" fill="#ffd36b"/><circle cx="${e + 16}" cy="${t - a + 14}" r="22" fill="#ffd36b" opacity=".22"/>`,
});
{
  const e = CHK,
    t = (e) => (t, a) => t + e() * (a - t),
    a = (e, t, a, s, n) => {
      let o = "";
      for (let i = 0; i < t; i++)
        o += `<circle cx="${e() * n}" cy="${a + e() * (s - a)}" r="${1 + 1.6 * e()}" fill="#fff" opacity=".85"/>`;
      return o;
    },
    s = (e, t, a, s) =>
      `<path d="${e}" stroke="${t}" stroke-width="${a}" fill="none" stroke-linecap="round" opacity="${s}"/>`,
    n = (t, a, s) =>
      '<circle cx="790" cy="120" r="140" fill="#e8ecff" opacity=".1"/><circle cx="790" cy="120" r="48" fill="#f4f6ff"/><circle cx="772" cy="108" r="9" fill="#d8dcf0"/>' +
      e.stars(t, 60, 0, 10, a, 0.7 * s);
  CHART.push(
    (a, n, o, i) => {
      const r = t(a);
      let l =
        `<circle cx="${r(160, 360)}" cy="${0.45 * i}" r="54" fill="#fff2b0"/><circle cx="${r(160, 360)}" cy="${0.45 * i}" r="130" fill="#fff2b0" opacity=".25"/>` +
        e.cloud(700, 110, 70) +
        e.cloud(480, 200, 50);
      for (let t = -20; t < n + 40; t += r(60, 90))
        l += e.rtree(t, i + r(-2, 6), r(60, 90), "#5a9a46", "#6ab456");
      let c = "";
      for (let e = 0; e < 6; e++)
        c += `<path d="M560 ${i + 30 + 16 * e}H${n}" stroke="${e % 2 ? "#d9b45a" : "#8ab84e"}" stroke-width="12" opacity=".7"/>`;
      ((c +=
        e.barn(260, i + 230, 230) +
        e.silo(430, i + 230, 60, 240) +
        e.fence(20, i + 270, 470) +
        e.fence(560, i + 150, 440)),
        (c +=
          s(`M520 ${o}C460 ${i + 600} 640 ${i + 420} 560 ${i + 250}`, "#d8b880", 56, 0.75) +
          `<ellipse cx="800" cy="${i + 430}" rx="150" ry="46" fill="#5ab0d8"/><ellipse cx="780" cy="${i + 426}" rx="100" ry="26" fill="#8fd2ee" opacity=".6"/>`));
      for (const [t, a] of [
        [640, i + 220],
        [700, i + 240],
        [900, i + 260],
        [120, i + 520],
        [880, i + 640],
        [300, i + 760],
      ])
        c += e.roll(t, a, r(40, 56));
      for (const [t, a] of [
        [80, i + 380],
        [420, i + 430],
      ])
        c += e.bale(t, a, 40);
      for (const [t, a, s] of [
        [60, i + 230, 150],
        [940, i + 380, 180],
        [40, i + 700, 220],
        [960, i + 820, 230],
      ])
        c += e.rtree(t, a, s);
      return (
        (c += e.flowers(a, 50, 10, i + 300, 990, o - 10, ["#fff", "#ffd34a", "#ff8a5a"])),
        {
          back: l,
          front: c,
          avoid: [
            [260, i + 130, 135, 110],
            [430, i + 110, 35, 125],
            [800, i + 430, 150, 46],
          ],
          extra: [],
        }
      );
    },
    (s, n, o, i) => {
      const r = t(s);
      let l =
        e.cloud(220, 90, 70) +
        e.cloud(760, 170, 60) +
        `<circle cx="840" cy="${0.35 * i}" r="40" fill="#fffbe0"/>`;
      l += `<rect y="${i - 60}" width="${n}" height="70" fill="#3f8ac0"/>`;
      for (const [t, a, s] of [
        [120, 200, 150],
        [420, 140, 100],
        [680, 260, 190],
        [930, 160, 120],
      ])
        l += e.berg(t, i, a, s);
      let c = "";
      for (const [t, a, s] of [
        [200, i + 120, 190],
        [620, i + 250, 240],
        [300, i + 520, 170],
        [820, i + 640, 200],
        [480, i + 860, 220],
      ]) {
        c += `<ellipse cx="${t}" cy="${a}" rx="${s / 2}" ry="${0.18 * s}" fill="#2f78ac"/><ellipse cx="${t}" cy="${a - 4}" rx="${s / 2 - 12}" ry="${0.18 * s - 8}" fill="#4a98cc"/>`;
        for (let n = 0; n < 4; n++) c += e.floe(t + r(0.3 * -s, 0.3 * s), a + r(-10, 6), r(20, 36));
      }
      c += e.igloo(760, i + 150, 170) + e.igloo(160, i + 340, 120);
      for (let e = 0; e < 14; e++)
        c += `<path d="M${r(20, 980)} ${r(i + 60, o - 20)}l${r(-30, 30)} ${r(10, 26)}l${r(-30, 30)} ${r(8, 20)}" stroke="#a8cce6" stroke-width="2" fill="none"/>`;
      return (
        (c +=
          e.berg(70, i + 90, 120, 80) +
          e.berg(950, i + 460, 110, 90) +
          e.berg(60, i + 980, 140, 110) +
          a(s, 40, i, o, n)),
        {
          back: l,
          front: c,
          avoid: [
            [200, i + 120, 95, 34],
            [620, i + 250, 120, 43],
            [300, i + 520, 85, 30],
            [820, i + 640, 100, 36],
            [480, i + 860, 110, 40],
            [760, i + 110, 85, 50],
          ],
          extra: [
            { e: "🐧", x: 720, y: i + 160, s: 30 },
            { e: "🦭", x: 600, y: i + 238, s: 30 },
          ],
        }
      );
    },
    (a, s, n, o) => {
      const i = t(a);
      let r =
        `<circle cx="500" cy="${o - 40}" r="150" fill="#ffd27a" opacity=".35"/><circle cx="500" cy="${o - 40}" r="80" fill="#ffc24a"/>` +
        e.mount(780, o, 420, 200, "#c98a6a", "#fff") +
        e.mount(200, o, 380, 110, "#c9946a");
      for (let e = 0; e < 5; e++)
        r += `<path d="M${i(0, 900)} ${i(60, 0.6 * o)}q10-8 20 0q10-8 20 0" stroke="#4a2a14" stroke-width="2.5" fill="none"/>`;
      let l = `<ellipse cx="640" cy="${o + 330}" rx="200" ry="56" fill="#6aa0b8"/><ellipse cx="620" cy="${o + 324}" rx="140" ry="30" fill="#9ccbd8" opacity=".6"/>`;
      for (const [t, a, s] of [
        [120, o + 40, 180],
        [420, o + 30, 140],
        [880, o + 60, 200],
        [220, o + 260, 260],
        [900, o + 380, 280],
        [100, o + 680, 320],
        [520, o + 760, 300],
        [920, o + 900, 320],
      ])
        l += e.acacia(t, a, s);
      for (let e = 0; e < 90; e++) {
        const e = i(0, s),
          t = i(o + 20, n);
        l += `<path d="M${e} ${t}l-4-14M${e} ${t}l0-17M${e} ${t}l4-14" stroke="#b8902e" stroke-width="2" opacity=".7"/>`;
      }
      for (const [e, t] of [
        [380, o + 460],
        [780, o + 560],
        [260, o + 940],
      ])
        l += `<ellipse cx="${e}" cy="${t}" rx="40" ry="22" fill="#a8906a"/><ellipse cx="${e - 6}" cy="${t - 6}" rx="26" ry="12" fill="#c4ae86"/>`;
      return {
        back: r,
        front: l,
        avoid: [[640, o + 330, 200, 56]],
        extra: [
          { e: "🦒", x: 560, y: o + 280, s: 38 },
          { e: "🐘", x: 740, y: o + 300, s: 40 },
        ],
      };
    },
    (a, s, n, o) => {
      const i = t(a);
      let r = e.cloud(260, 110, 60, "#fff", 0.7) + e.cloud(760, 70, 50, "#fff", 0.6);
      for (let t = -20; t < s + 40; t += i(46, 70))
        r += e.rtree(t, o + i(-2, 6), i(60, 90), "#c8742e", "#e0943a");
      let l = e.barn(820, o + 200, 180, "#a83a2a");
      const c = ["#e23a2e", "#ffb42e", "#d94a2a"];
      for (let t = 0; t < 4; t++)
        for (let a = 0; a < 5; a++) {
          const s = 80 + 190 * a + (t % 2) * 90,
            n = o + 180 + 230 * t,
            r = 170 + 20 * t;
          if (!(0 == t && a > 3)) {
            l += e.rtree(s, n, r, "#c26a2a", "#e08a3a");
            for (let e = 0; e < 7; e++)
              l += `<circle cx="${s + i(0.3 * -r, 0.3 * r)}" cy="${n - 0.55 * r + i(0.18 * -r, 0.18 * r)}" r="${0.035 * r}" fill="${c[e % 3]}"/>`;
          }
        }
      l +=
        `<g transform="translate(560 ${o + 330})"><rect x="-50" y="-34" width="100" height="34" fill="#9a6a3a"/><circle cx="-30" cy="4" r="14" fill="#5a3a22"/><circle cx="30" cy="4" r="14" fill="#5a3a22"/><path d="M50 -20l60 -10" stroke="#5a3a22" stroke-width="5"/>` +
        [...Array(8)]
          .map((e, t) => `<circle cx="${11 * t - 40}" cy="-38" r="8" fill="${c[t % 3]}"/>`)
          .join("") +
        "</g>";
      for (let e = 0; e < 120; e++) {
        const t = i(0, s),
          a = i(o + 20, n);
        l += `<ellipse cx="${t}" cy="${a}" rx="6" ry="3" fill="${["#e07a2a", "#c84a1a", "#f0b03a"][e % 3]}" opacity=".8" transform="rotate(${i(0, 180)} ${t} ${a})"/>`;
      }
      return {
        back: r,
        front: l,
        avoid: [
          [820, o + 120, 95, 90],
          [560, o + 310, 60, 30],
        ],
        extra: [],
      };
    },
    (a, s, n, o) => {
      const i = t(a);
      let r =
        e.cloud(220, 100, 60) +
        e.cloud(680, 170, 70) +
        `<rect y="${o - 50}" width="${s}" height="60" fill="#3a8ac0"/>` +
        e.lhouse(900, o - 20, 230);
      for (let e = 40; e < 760; e += i(110, 160)) {
        const t = i(80, 120),
          a = i(60, 110);
        r += `<rect x="${e}" y="${o - a}" width="${t}" height="${a}" fill="${["#e8a07a", "#f2d08a", "#9ac2d8", "#e8e0d0"][Math.floor(i(0, 4))]}"/><path d="M${e - 6} ${o - a}L${e + t / 2} ${o - a - 30}L${e + t + 6} ${o - a}Z" fill="#b24a3a"/>`;
      }
      let l = "";
      const c = (e, t, a, s) => {
        let n = `<rect x="${e}" y="${t}" width="${a}" height="${s}" fill="#a8784a"/>`;
        for (let o = t + 14; o < t + s; o += 14)
          n += `<path d="M${e} ${o}h${a}" stroke="#7a5230" stroke-width="2"/>`;
        for (let o = e + 10; o < e + a; o += 60)
          n += `<rect x="${o}" y="${t + s}" width="10" height="40" fill="#6a4424"/>`;
        return n;
      };
      l += c(0, o + 40, s, 90) + c(160, o + 130, 90, 520) + c(640, o + 130, 90, 700);
      for (const [t, a, s, n] of [
        [80, o + 300, 170, "#d94a4a"],
        [420, o + 260, 200, "#3a7ab8"],
        [880, o + 330, 180, "#f2b03a"],
        [380, o + 620, 190, "#3aa86a"],
        [880, o + 760, 200, "#c85a8a"],
        [100, o + 860, 180, "#e8784a"],
        [460, o + 1e3, 170, "#5a6ad8"],
      ])
        l += e.boat(t, a, s, n);
      for (let e = 0; e < 40; e++)
        l += `<path d="M${i(0, s)} ${i(o + 140, n)}h${i(14, 30)}" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-linecap="round"/>`;
      for (const [e, t] of [
        [60, o + 70],
        [300, o + 60],
        [520, o + 80],
        [800, o + 64],
      ])
        l += `<rect x="${e}" y="${t - 30}" width="40" height="30" fill="#c8945a" stroke="#6a4424" stroke-width="2"/><path d="M${e} ${t - 30}l40 30M${e + 40} ${t - 30}l-40 30" stroke="#6a4424" stroke-width="1.5"/>`;
      return { back: r, front: l, avoid: [[500, o + 85, 500, 40]], extra: [] };
    },
    (a, s, n, o) => {
      const i = t(a);
      let r =
          e.stars(a, 90, 0, 0, s, o) +
          e.planet(780, 0.45 * o, 70, "#e88a5a", "#f2c08a") +
          e.planet(200, 0.3 * o, 34, "#5ac2c8") +
          e.planet(520, 0.7 * o, 18, "#c58aff"),
        l = "";
      for (const [e, t, a] of [
        [200, o + 200, 170],
        [700, o + 350, 220],
        [330, o + 640, 160],
        [820, o + 820, 190],
        [160, o + 1e3, 150],
        [560, o + 1040, 130],
      ])
        l += `<ellipse cx="${e}" cy="${t}" rx="${a / 2}" ry="${0.2 * a}" fill="#2a1a62"/><ellipse cx="${e + 4}" cy="${t + 4}" rx="${a / 2 - 10}" ry="${0.2 * a - 6}" fill="#3a2780"/><path d="M${e - a / 2} ${t}A${a / 2} ${0.2 * a} 0 0 1 ${e + a / 2} ${t}" stroke="#7a5ad0" stroke-width="4" fill="none"/>`;
      ((l += `<g transform="translate(520 ${o + 190})"><ellipse cx="0" cy="6" rx="130" ry="18" fill="#000" opacity=".2"/><path d="M-110 0A110 90 0 0 1 110 0Z" fill="#9ae0ff" opacity=".35" stroke="#cfefff" stroke-width="3"/><rect x="-40" y="-40" width="80" height="40" fill="#d8dcf0"/><rect x="-14" y="-26" width="28" height="26" fill="#5a4ab8"/><circle cx="-26" cy="-26" r="7" fill="#ffe08a"/><circle cx="26" cy="-26" r="7" fill="#ffe08a"/></g>`),
        (l += `<g transform="translate(880 ${o + 260})"><path d="M-22 0V-120Q0 -170 22 -120V0Z" fill="#f2f2fa"/><circle cx="0" cy="-90" r="12" fill="#5ab6ff" stroke="#8a8aa0" stroke-width="3"/><path d="M-22 0L-44 22V-30L-22 -50ZM22 0L44 22V-30L22 -50Z" fill="#e24a5a"/><path d="M-12 0L0 30L12 0Z" fill="#ffb03a"/></g>`));
      for (let e = 0; e < 40; e++)
        l += `<circle cx="${i(0, s)}" cy="${i(o + 20, n)}" r="${i(3, 8)}" fill="#7a5ad0" opacity=".5"/>`;
      return {
        back: r,
        front: l,
        avoid: [
          [520, o + 150, 110, 60],
          [880, o + 190, 45, 90],
        ],
        extra: [],
      };
    },
    (a, s, n, o) => {
      const i = t(a);
      let r = "";
      for (let e = 0; e < 7; e++) {
        const e = i(0, s);
        r += `<path d="M${e} 0L${e + 60} 0L${e + 260} ${o + 400}L${e + 140} ${o + 400}Z" fill="#fff" opacity=".07"/>`;
      }
      let l = `<path d="M0 ${n - 260}Q250 ${n - 330} 500 ${n - 280}T${s} ${n - 300}V${n}H0Z" fill="#e8d8a0" opacity=".85"/><g transform="translate(700 ${n - 330})" opacity=".85"><path d="M-160 0L-130 -70H120L160 0Z" fill="#5a4a3a"/><path d="M-30 -70V-190M40 -70V-160" stroke="#4a3a2a" stroke-width="10"/><path d="M-30 -180L30 -150L-30 -130Z" fill="#8a7a6a"/><circle cx="-80" cy="-36" r="10" fill="#2a1a10"/><circle cx="-30" cy="-36" r="10" fill="#2a1a10"/><circle cx="20" cy="-36" r="10" fill="#2a1a10"/></g>`;
      const c = ["#ff6a8a", "#ff9a4a", "#c58aff", "#ffd34a", "#ff5a5a"];
      for (let t = 0; t < 22; t++) {
        const a = i(10, 990),
          s = i(o + 200, n - 30);
        l += t % 2 ? e.coral(a, s, i(90, 170), c[t % 5]) : e.weed(a, s, i(90, 170));
      }
      for (const [e, t] of [
        [160, o + 420],
        [840, o + 560],
        [420, o + 820],
        [120, o + 980],
      ])
        l += `<ellipse cx="${e}" cy="${t}" rx="60" ry="30" fill="#7a6a8a"/><ellipse cx="${e - 10}" cy="${t - 8}" rx="40" ry="16" fill="#9a8aaa"/>`;
      for (let e = 0; e < 50; e++)
        l += `<circle cx="${i(0, s)}" cy="${i(0, n)}" r="${i(2, 7)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`;
      return { back: r, front: l, avoid: [[700, n - 380, 160, 80]], extra: [] };
    },
    (a, s, n, o) => {
      let i =
          `<circle cx="${t(a)(650, 850)}" cy="${0.5 * o}" r="52" fill="#fff4c0"/>` +
          e.cloud(220, 110, 60, "#fff", 0.7) +
          e.mount(500, o, 900, 90, "#9a86c8"),
        r = e.chalet(780, o + 90, 170, { body: "#f2dcb4", roof: "#d4763a", snow: !1, lit: "#bfe6ff" });
      for (const [t, a, s] of [
        [640, o + 100, 170],
        [930, o + 110, 190],
        [120, o + 70, 130],
        [200, o + 80, 150],
      ])
        r += e.cypress(t, a, s);
      for (let e = -8; e <= 16; e++) {
        const t = 500 + 14 * e,
          a = 500 + 150 * (e - 4);
        r += `<path d="M${t} ${o + 30}L${a} ${n}" stroke="#7a52c0" stroke-width="30" opacity=".55"/><path d="M${t} ${o + 30}L${a} ${n}" stroke="#b08ae8" stroke-width="10" stroke-dasharray="6 10" opacity=".7"/>`;
      }
      return (
        (r += `<g transform="translate(380 ${o + 260})"><rect x="-4" y="-80" width="8" height="80" fill="#6a4a2a"/><circle cx="0" cy="-90" r="40" fill="#5a8a3a"/></g>`),
        { back: i, front: r, avoid: [[780, o + 40, 95, 70]], extra: [] }
      );
    },
    (o, i, r, l) => {
      const c = t(o);
      let d =
        n(o, i, l) +
        e.mount(250, l, 560, 260, "#5a6aa8", "#eef4ff") +
        e.mount(760, l, 600, 320, "#6676b4", "#eef4ff");
      for (let t = -10; t < i + 30; t += c(24, 36))
        d += e.pine(t, l + c(-2, 6), c(56, 90), "#2a4a5a", "#36606e", 1);
      let f = "";
      for (const [t, a, s] of [
        [160, l + 150, 150],
        [420, l + 110, 110],
        [760, l + 160, 170],
        [900, l + 420, 130],
        [120, l + 520, 140],
      ])
        f += e.chalet(t, a, s, { body: "#a8703f", roof: "#7a2a2a" });
      f +=
        s(
          `M480 ${r}C420 ${l + 700} 640 ${l + 500} 560 ${l + 300}S600 ${l + 120} 520 ${l + 20}`,
          "#dbe6f8",
          60,
          0.8,
        ) + e.sign(620, l + 330, "Nord ↑");
      for (const [t, a] of [
        [400, l + 420],
        [700, l + 560],
        [380, l + 800],
        [720, l + 980],
      ])
        f += e.lamp(t, a, 100);
      for (const [t, a, s] of [
        [300, l + 240, 120],
        [980, l + 260, 150],
        [40, l + 330, 150],
        [260, l + 700, 180],
        [880, l + 780, 200],
        [60, l + 940, 210],
      ])
        f += e.pine(t, a, s, "#24504a", "#2f6a5c", 1);
      return (
        (f +=
          e.garland(80, l + 100, 240, l + 110, 10, o) +
          e.garland(680, l + 80, 840, l + 90, 12, o) +
          a(o, 70, 0, r, i)),
        {
          back: d,
          front: f,
          avoid: [
            [160, l + 110, 85, 50],
            [760, l + 115, 95, 55],
            [620, l + 280, 50, 45],
          ],
          extra: [],
        }
      );
    },
    (s, n, o, i) => {
      const r = t(s);
      let l = e.cloud(240, 100, 80, "#e8f0fa", 0.8) + e.cloud(720, 160, 90, "#e8f0fa", 0.7);
      for (const [t, a, s] of [
        [120, 400, 90],
        [480, 500, 120],
        [860, 420, 100],
      ])
        l += e.mount(t, i, a, s, "#8aa2c4", "#f4f8ff");
      let c = "";
      for (let t = 0; t < 14; t++)
        c += e.pine(r(10, 990), i + r(30, 900), r(50, 110), "#3a5a5a", "#4a6e6a", 1);
      for (const [e, t] of [
        [200, i + 260],
        [760, i + 200],
        [600, i + 620],
        [160, i + 840],
        [860, i + 960],
      ])
        c += `<ellipse cx="${e}" cy="${t}" rx="${r(40, 70)}" ry="24" fill="#7a8a9a"/><ellipse cx="${e - 8}" cy="${t - 12}" rx="30" ry="10" fill="#f4f8ff"/>`;
      c += `<g transform="translate(460 ${i + 340})"><ellipse cx="0" cy="6" rx="120" ry="16" fill="#000" opacity=".15"/><path d="M-90 0L0 -120L90 0Z" fill="#c8743a"/><path d="M0 -120L30 0H-30Z" fill="#5a2a14"/><path d="M0 -120V-140" stroke="#6a4a2a" stroke-width="4"/></g><g transform="translate(620 ${i + 360})"><circle cx="0" cy="-20" r="50" fill="#ff9a3a" opacity=".2"/><path d="M-26 0l52-10M-26-10l52 10" stroke="#6a4424" stroke-width="8"/><path d="M-16 -6Q-10 -40 0 -50Q4 -30 16 -6Z" fill="#ff8a2a"/><path d="M-8 -6Q-4 -26 2 -32Q4 -18 8 -6Z" fill="#ffe05a"/></g>`;
      for (let e = 0; e < 30; e++)
        c += `<path d="M${r(0, n)} ${r(i + 20, o)}h${r(40, 120)}" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`;
      return {
        back: l,
        front: c + a(s, 90, 0, o, n),
        avoid: [
          [460, i + 290, 90, 60],
          [620, i + 340, 36, 30],
        ],
        extra: [],
      };
    },
    (s, n, o, i) => {
      const r = t(s);
      let l =
        e.cloud(220, 90, 60) +
        e.cloud(800, 150, 70) +
        `<circle cx="520" cy="${0.4 * i}" r="40" fill="#fffbe0"/><rect y="${i - 50}" width="${n}" height="60" fill="#5a9ac8"/>`;
      for (const [t, a, s] of [
        [100, 220, 170],
        [400, 160, 110],
        [700, 280, 210],
        [950, 180, 140],
      ])
        l += e.berg(t, i, a, s);
      let c =
        `<g transform="translate(500 ${i + 300})"><ellipse cx="0" cy="8" rx="80" ry="16" fill="#9cc8e2"/><rect x="-9" y="-260" width="18" height="260" fill="#fff"/>` +
        [...Array(9)]
          .map((e, t) => `<rect x="-9" y="${30 * t - 260}" width="18" height="15" fill="#e2343e"/>`)
          .join("") +
        '<circle cx="0" cy="-270" r="18" fill="#ffd34a"/><rect x="16" y="-220" width="130" height="40" rx="6" fill="#fff" stroke="#c8202e" stroke-width="3"/><text x="81" y="-193" font-size="20" font-family="sans-serif" font-weight="700" fill="#c8202e" text-anchor="middle">Pôle Nord</text></g>';
      c += e.igloo(200, i + 220, 170) + e.igloo(820, i + 520, 140);
      for (const [t, a, s] of [
        [760, i + 180, 200],
        [260, i + 620, 220],
        [640, i + 880, 240],
      ]) {
        c += `<ellipse cx="${t}" cy="${a}" rx="${s / 2}" ry="${0.16 * s}" fill="#3a82b8"/>`;
        for (let n = 0; n < 3; n++) c += e.floe(t + r(0.3 * -s, 0.3 * s), a + r(-8, 6), r(20, 34));
      }
      for (let e = 0; e < 24; e++) {
        const e = r(0, n),
          t = r(i + 40, o);
        c += `<path d="M${e - 60} ${t}Q${e} ${t - 24} ${e + 60} ${t}" fill="#fff" opacity=".7"/>`;
      }
      return {
        back: l,
        front: c + a(s, 50, 0, o, n),
        avoid: [
          [500, i + 200, 60, 110],
          [200, i + 180, 85, 50],
          [760, i + 180, 100, 32],
          [260, i + 620, 110, 35],
          [640, i + 880, 120, 38],
        ],
        extra: [{ e: "🐻‍❄️", x: 340, y: i + 300, s: 36 }],
      };
    },
    (s, n, o, i) => {
      const r = t(s);
      let l =
          '<defs><filter id="chblur"><feGaussianBlur stdDeviation="18"/></filter></defs>' +
          e.stars(s, 90, 0, 0, n, i) +
          e.aurora(s, n, 0.35 * i, "#5affb0", 0.5) +
          e.aurora(s, n, 0.55 * i, "#ff7ad0", 0.35) +
          e.aurora(s, n, 0.2 * i, "#7ae0ff", 0.4) +
          e.mount(220, i, 520, 200, "#1a2a4a", "#cfdcf0") +
          e.mount(760, i, 600, 240, "#203252", "#cfdcf0"),
        c = `<ellipse cx="520" cy="${i + 260}" rx="300" ry="70" fill="#1f3a5a"/><ellipse cx="520" cy="${i + 260}" rx="290" ry="62" fill="#2f6a7a" opacity=".7"/><path d="M300 ${i + 250}Q520 ${i + 230} 740 ${i + 260}" stroke="#7affc0" stroke-width="18" opacity=".25" fill="none"/><path d="M340 ${i + 275}Q520 ${i + 260} 700 ${i + 280}" stroke="#ff8ad8" stroke-width="12" opacity=".2" fill="none"/>`;
      for (let t = -10; t < n + 30; t += r(40, 70))
        c += e.pine(t, i + r(40, 110), r(90, 150), "#12283a", "#1a3448", 1);
      for (const [t, a, s] of [
        [60, i + 500, 220],
        [940, i + 560, 230],
        [200, i + 900, 250],
        [820, i + 1e3, 260],
      ])
        c += e.pine(t, a, s, "#1a3a4a", "#24485a", 1);
      return (
        (c += `<g transform="translate(700 ${i + 480})"><path d="M-60 0L0 -80L60 0Z" fill="#3a5a8a"/><path d="M0 -80L18 0H-18Z" fill="#ffd36b" opacity=".85"/></g>`),
        {
          back: l,
          front: c + a(s, 40, i, o, n),
          avoid: [
            [520, i + 260, 300, 70],
            [700, i + 440, 60, 40],
          ],
          extra: [],
        }
      );
    },
    (s, o, i, r) => {
      const l = t(s);
      let c = n(s, o, r) + e.mount(500, r, 1100, 180, "#7a6ab0", "#f4f0ff");
      for (let t = -10; t < o + 30; t += l(26, 38))
        c += e.pine(t, r + l(-2, 6), l(50, 80), "#2a4a5a", "#36606e", 1);
      let d = "";
      for (const [t, a, n] of [
        [130, r + 170, 160],
        [360, r + 120, 130],
        [880, r + 170, 170],
        [120, r + 560, 150],
        [880, r + 620, 160],
        [300, r + 900, 150],
        [760, r + 1e3, 160],
      ])
        d += e.ginger(t, a, n, s);
      d +=
        e.xtree(600, r + 420, 330, s) +
        `<ellipse cx="600" cy="${r + 425}" rx="120" ry="18" fill="#fff" opacity=".6"/>` +
        e.gift(540, r + 430, 40, 32, "#e2343e") +
        e.gift(660, r + 432, 36, 28, "#2a8a5a") +
        e.gift(600, r + 440, 30, 24, "#3a6ad8");
      for (const [t, a] of [
        [460, r + 250],
        [740, r + 250],
        [440, r + 600],
        [760, r + 620],
        [520, r + 1060],
      ])
        d += e.cane(t, a, 90);
      d +=
        e.garland(130, r + 70, 360, r + 50, 20, s) +
        e.garland(360, r + 50, 600, r + 40, 24, s) +
        e.garland(600, r + 40, 880, r + 70, 20, s);
      for (const [t, a] of [
        [260, r + 330],
        [960, r + 380],
        [60, r + 760],
        [600, r + 800],
        [960, r + 860],
      ])
        d += e.lamp(t, a, 100);
      return {
        back: c,
        front: d + a(s, 60, 0, i, o),
        avoid: [
          [600, r + 260, 110, 170],
          [130, r + 120, 90, 60],
          [880, r + 120, 95, 60],
        ],
        extra: [{ e: "🎅", x: 680, y: r + 410, s: 38 }],
      };
    },
    (s, o, i, r) => {
      const l = t(s);
      let c = n(s, o, r);
      for (let t = -10; t < o + 30; t += l(26, 38))
        c += e.pine(t, r + l(-2, 6), l(50, 80), "#2a4a5a", "#36606e", 1);
      const d = r + 280;
      let f =
        `<ellipse cx="500" cy="${d + 6}" rx="380" ry="24" fill="#000" opacity=".15"/><rect x="170" y="${d - 240}" width="660" height="240" fill="#f2d8b0"/><path d="M150 ${d - 236}L500 ${d - 370}L850 ${d - 236}Z" fill="#8a3a2a"/><path d="M150 ${d - 238}L500 ${d - 372}L850 ${d - 238}" stroke="#fff" stroke-width="14" fill="none" stroke-linejoin="round"/><rect x="700" y="${d - 380}" width="50" height="90" fill="#9a5a3a"/>` +
        e.smoke(725, d - 390, 140);
      f += `<rect x="300" y="${d - 230}" width="400" height="44" rx="10" fill="#6a2a1a"/><text x="500" y="${d - 200}" font-size="26" font-family="Georgia,serif" font-weight="700" fill="#ffe0a0" text-anchor="middle">Boulangerie des lutins</text>`;
      for (let e = 0; e < 8; e++)
        f += `<path d="M${180 + 80 * e} ${d - 170}h80v24q-20 14-40 0q-20 14-40 0z" fill="${e % 2 ? "#fff" : "#e2343e"}"/>`;
      f += `<rect x="210" y="${d - 130}" width="200" height="110" fill="#ffe7a8" stroke="#6a3a1a" stroke-width="6"/><rect x="590" y="${d - 130}" width="200" height="110" fill="#ffe7a8" stroke="#6a3a1a" stroke-width="6"/><rect x="450" y="${d - 140}" width="100" height="140" rx="10" fill="#6a3a1a"/><circle cx="530" cy="${d - 70}" r="6" fill="#ffd34a"/>`;
      for (const [e, t] of [
        [250, "#e8a05a"],
        [300, "#ff8ad0"],
        [350, "#8a4a2a"],
        [630, "#f2c26a"],
        [690, "#ff5a7a"],
        [750, "#c58a4a"],
      ])
        f += `<ellipse cx="${e}" cy="${d - 40}" rx="22" ry="12" fill="${t}"/><ellipse cx="${e}" cy="${d - 48}" rx="16" ry="8" fill="#fff" opacity=".6"/>`;
      for (const [e, t] of [
        [160, r + 520],
        [520, r + 620],
        [860, r + 520],
        [300, r + 860],
        [740, r + 900],
      ])
        f += `<ellipse cx="${e}" cy="${t}" rx="70" ry="20" fill="#9a6a3a"/><ellipse cx="${e}" cy="${t - 6}" rx="70" ry="20" fill="#c99a6a"/><path d="M${e - 50} ${t}v50M${e + 50} ${t}v50" stroke="#6a4424" stroke-width="6"/><circle cx="${e - 20}" cy="${t - 14}" r="9" fill="#fff"/><circle cx="${e + 18}" cy="${t - 12}" r="8" fill="#e8a05a"/>`;
      return (
        (f += e.garland(170, d - 170, 830, d - 170, 10, s) + a(s, 40, 0, i, o)),
        { back: c, front: f, avoid: [[500, d - 170, 340, 200]], extra: [] }
      );
    },
    (a, s, n, o) => {
      const i = t(a);
      let r = e.stars(a, 40, 0, 0, s, 0.7 * o);
      const l = o + 150;
      let c = `<rect x="60" y="${l - 200}" width="880" height="200" fill="#c84a5a"/>`;
      for (let e = 0; e < 6; e++) c += `<path d="M${60 + 147 * e} ${l - 200}l73-60l74 60z" fill="#a83a4a"/>`;
      for (const [t, a] of [
        [180, 120],
        [420, 160],
        [760, 140],
      ])
        c +=
          `<rect x="${t}" y="${l - 260 - a}" width="44" height="${a + 60}" fill="#7a2a3a"/><rect x="${t}" y="${l - 270 - a}" width="44" height="14" fill="#ffd34a"/>` +
          e.smoke(t + 22, l - 280 - a, 180);
      for (let e = 0; e < 8; e++)
        c += `<rect x="${100 + 105 * e}" y="${l - 150}" width="60" height="50" fill="#ffe08a" stroke="#5a1a2a" stroke-width="4"/>`;
      ((c += `<rect x="420" y="${l - 80}" width="160" height="80" fill="#5a1a2a"/><text x="500" y="${l - 215}" font-size="30" font-family="Georgia,serif" font-weight="700" fill="#fff" text-anchor="middle" opacity=".0">.</text>`),
        (c +=
          e.gear(120, l + 90, 50, "#8a8aa0") +
          e.gear(190, l + 60, 30, "#b0b0c4") +
          e.gear(880, l + 110, 60, "#8a8aa0") +
          e.gear(800, l + 70, 34, "#b0b0c4")));
      for (const t of [l + 260, l + 560, l + 860]) c += e.belt(40, 960, t, a);
      for (let e = 0; e < 20; e++)
        c += `<circle cx="${i(0, s)}" cy="${i(l + 20, n)}" r="${i(4, 9)}" fill="${["#ff4a5a", "#ffd34a", "#4ab6ff"][e % 3]}" opacity=".5"/>`;
      return {
        back: r,
        front: c,
        avoid: [
          [500, l - 120, 450, 150],
          [500, l + 255, 470, 30],
          [500, l + 555, 470, 30],
          [500, l + 855, 470, 30],
        ],
        extra: [],
      };
    },
    (a, s, n, o) => {
      const i = t(a),
        r = ["#e2343e", "#2a8a5a", "#3a6ad8", "#c58aff", "#ff8ad0", "#ffb03a"],
        l = ["#ffd34a", "#fff", "#ffd34a"];
      let c = e.stars(a, 40, 0, 0, s, 0.7 * o),
        d = "";
      for (const [t, a] of [
        [110, 5],
        [880, 6],
      ]) {
        let s = o + 40 + 70 * a;
        for (let n = 0; n < a; n++) {
          const a = i(90, 140);
          ((d += e.gift(t + i(-14, 14), s, a, i(55, 70), r[Math.floor(i(0, 6))], l[n % 3])),
            (s -= i(60, 74)));
        }
      }
      for (const [t, a] of [
        [500, o + 120],
        [300, o + 500],
        [720, o + 560],
        [500, o + 880],
      ])
        d +=
          `<rect x="${t - 140}" y="${a - 14}" width="280" height="22" fill="#b88a5a"/><path d="M${t - 120} ${a + 8}v70M${t + 120} ${a + 8}v70" stroke="#7a5230" stroke-width="8"/>` +
          e.gift(t - 60, a - 14, 60, 44, r[Math.floor(i(0, 6))]) +
          e.gift(t + 50, a - 14, 50, 38, r[Math.floor(i(0, 6))], "#fff") +
          `<circle cx="${t + 10}" cy="${a - 30}" r="16" fill="#ff5a8a"/><circle cx="${t + 10}" cy="${a - 30}" r="6" fill="#fff"/>`;
      for (let e = 0; e < 10; e++)
        d += `<path d="M${i(40, 960)} ${i(o + 200, n - 40)}q30-30 60 0t60 0" stroke="${r[e % 6]}" stroke-width="6" fill="none" opacity=".7"/>`;
      for (const [t, a, s] of [
        [160, o + 760, 120],
        [860, o + 880, 130],
        [140, o + 1100, 110],
        [860, o + 1150, 120],
      ])
        d += e.gift(t, a, s, 0.75 * s, r[Math.floor(i(0, 6))], l[Math.floor(i(0, 3))]);
      return (
        (d += e.garland(0, o - 20, 500, o + 10, 20, a) + e.garland(500, o + 10, s, o - 20, 20, a)),
        {
          back: c,
          front: d,
          avoid: [
            [110, o + 200, 80, 220],
            [880, o + 220, 80, 250],
          ],
          extra: [],
        }
      );
    },
    (s, o, i, r) => {
      const l = t(s);
      let c = n(s, o, r);
      for (let t = -10; t < o + 30; t += l(26, 38))
        c += e.pine(t, r + l(-2, 6), l(56, 90), "#2a4a5a", "#36606e", 1);
      let d = e.stable(500, r + 260, 640);
      ((d +=
        e.deer(330, r + 600, 110) +
        e.deer(640, r + 700, 120, "#8a5a3a") +
        e.deer(200, r + 940, 110, "#6a3a1a") +
        `<circle cx="700" cy="${r + 594}" r="8" fill="#ff2a2a"/><circle cx="700" cy="${r + 594}" r="18" fill="#ff2a2a" opacity=".3"/>`),
        (d += e.fence(40, r + 430, 920, "#a87a4a")));
      for (const [t, a] of [
        [120, r + 360],
        [880, r + 380],
        [480, r + 520],
        [820, r + 900],
        [420, r + 1080],
      ])
        d += e.bale(t, a, 50);
      for (const [t, a] of [
        [160, r + 280],
        [840, r + 280],
        [600, r + 980],
      ])
        d += e.lantern(t, a, 120);
      for (let e = 0; e < 70; e++)
        d += `<path d="M${l(0, o)} ${l(r + 300, i)}l${l(-10, 10)} -8" stroke="#d9b45a" stroke-width="2" opacity=".6"/>`;
      return { back: c, front: d + a(s, 30, 0, r + 100, o), avoid: [[500, r + 160, 330, 140]], extra: [] };
    },
    (s, o, i, r) => {
      const l = t(s);
      let c = n(s, o, r) + e.mount(500, r, 1100, 140, "#3a3a7a", "#e8eaff");
      for (let t = -10; t < o + 30; t += l(28, 40))
        c += e.pine(t, r + l(-2, 6), l(50, 80), "#1f3a4a", "#2a4a5a", 1);
      const d = r + 360;
      let f = "";
      for (let t = 0; t < 4; t++)
        f += e.deer(860 - 0 * t + (t % 2) * 60, d - 40 - 0 * Math.floor(t / 2) + 0 * t, 100, "#7a4a2a");
      f = "";
      for (const [t, a] of [
        [760, d - 80],
        [880, d - 80],
        [740, d - 10],
        [860, d - 10],
      ])
        f += e.deer(t, a, 100);
      f += `<circle cx="942" cy="${d - 94}" r="7" fill="#ff2a2a"/><path d="M380 ${d - 120}L740 ${d - 60}M380 ${d - 110}L740 ${d + 10}" stroke="#8a4a2a" stroke-width="3"/>`;
      const u = ["#e2343e", "#2a8a5a", "#3a6ad8", "#c58aff", "#ffb03a"];
      let h = "";
      for (let t = 0; t < 9; t++)
        h += e.gift(
          180 + (t % 4) * 60 + l(-10, 10),
          d - 140 - 44 * Math.floor(t / 4),
          l(46, 60),
          l(38, 48),
          u[t % 5],
          t % 2 ? "#fff" : "#ffd34a",
        );
      ((f +=
        `<ellipse cx="300" cy="${d - 150}" rx="150" ry="60" fill="#7a3a1a"/>` + h + e.sleigh(300, d, 440)),
        (f += `<circle cx="300" cy="${d - 200}" r="230" fill="#ffd36b" opacity=".08"/>`));
      for (const [t, a, n] of [
        [60, r + 560, 200],
        [940, r + 620, 220],
        [160, r + 950, 240],
        [820, r + 1040, 250],
      ])
        f += e.xtree(t, a, n, s);
      for (let t = 0; t < 8; t++)
        f += e.gift(l(300, 700), l(r + 520, i - 60), l(34, 50), l(28, 40), u[t % 5]);
      return {
        back: c,
        front: f + a(s, 70, 0, i, o),
        avoid: [
          [300, d - 110, 240, 130],
          [820, d - 70, 140, 60],
        ],
        extra: [],
      };
    },
  );
}
const CHN30 = (() => {
  const e = CHK,
    t = (e) => (t, a) => t + e() * (a - t),
    a = (e, t, a, s = 1) =>
      `<path d="${e}" fill="none" stroke="${t}" stroke-width="${a}" stroke-opacity="${s}" stroke-linecap="round"/>`,
    s = (e, t, a, s) => (1 - s) * (1 - s) * e + 2 * (1 - s) * s * t + s * s * a,
    n = (e, t, n, o, i, r, l, c) => {
      const d = (t + o) / 2 + 2 * i;
      let f = a(`M${e} ${t}Q${(e + n) / 2} ${d} ${n} ${o}`, "#3a2a30", 2.4, 0.8);
      for (let a = 1; a <= r; a++) {
        const i = a / (r + 1),
          c = e + (n - e) * i,
          u = s(t, d, o, i),
          h = l[a % l.length];
        f += `<circle cx="${c}" cy="${u + 10}" r="22" fill="${h}" opacity=".22"/><ellipse cx="${c}" cy="${u + 12}" rx="8" ry="11" fill="${h}"/><path d="M${c - 4} ${u + 2}h8" stroke="#3a2a30" stroke-width="2.4"/>`;
      }
      return f;
    },
    o = (e, t, a) =>
      `<ellipse cx="${e}" cy="${t}" rx="${a}" ry="${0.22 * a}" fill="#fff" opacity=".18"/><ellipse cx="${e}" cy="${t}" rx="${0.55 * a}" ry="${0.11 * a}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.6"/>`,
    i = (e, t, a, s, n = 0.35) => `<circle cx="${e}" cy="${t}" r="${a}" fill="${s}" opacity="${n}"/>`,
    r = (e, t, a, s, n) => {
      let o = "";
      for (let i = 0; i < 16; i++) {
        const r = (i / 16) * Math.PI * 2,
          l = a * (0.8 + 0.3 * n());
        o += `<path d="M${e + Math.cos(r) * a * 0.25} ${t + Math.sin(r) * a * 0.25}L${e + Math.cos(r) * l} ${t + Math.sin(r) * l}" stroke="${s}" stroke-width="3" stroke-linecap="round"/><circle cx="${e + Math.cos(r) * l}" cy="${t + Math.sin(r) * l}" r="3.6" fill="#fff"/>`;
      }
      return `<g opacity=".92">${o}</g>` + i(e, t, 0.5 * a, s, 0.12);
    };
  return [
    (s, o, r, l) => {
      const c = t(s);
      let d =
        e.stars(s, 50, 0, 0, o, 0.6 * l) +
        `<circle cx="${c(700, 880)}" cy="110" r="52" fill="#ffe9c0"/>` +
        i(760, 110, 130, "#ffe9c0", 0.1);
      for (let t = -10; t < o; t += c(70, 100)) {
        const a = c(60, 96),
          n = c(110, 230);
        d +=
          e.bld(s, t, l + 4, a, n, "#3a1f4e", "#ffb36b") +
          `<path d="M${t - 6} ${l + 4 - n}L${t + a / 2} ${l + 4 - n - 26}L${t + a + 6} ${l + 4 - n}Z" fill="#5a2a5e"/>`;
      }
      d +=
        n(-20, 150, 1020, 170, 70, 9, ["#ff5a4a", "#ffb340", "#ff7ab0"]) +
        n(-20, 250, 1020, 230, 60, 8, ["#ffb340", "#ff5a4a", "#7ad8ff"]);
      let f = `<ellipse cx="500" cy="${l + 330}" rx="560" ry="230" fill="#c9a07a" opacity=".35"/>`;
      const u = [
          [150, l + 150, 170, "#e24a4a", "#fff0d0"],
          [500, l + 120, 180, "#e8a23a", "#fff0d0"],
          [850, l + 150, 170, "#4a8ae2", "#fff0d0"],
          [300, l + 430, 190, "#d84a9a", "#fff0d0"],
          [720, l + 450, 190, "#3ab28a", "#fff0d0"],
        ],
        h = [];
      for (const [t, a, s, n, o] of u) {
        f += e.tent(t, a, s, 0.7 * s, n, o) + i(t, a - 0.3 * s, 0.5 * s, "#ffd070", 0.12);
        for (let e = 0; e < 4; e++)
          f += `<circle cx="${t - 0.3 * s + e * s * 0.2}" cy="${a - 6}" r="9" fill="${["#ff8a3a", "#ffd34a", "#e0503a", "#8ad05a"][e]}"/>`;
        h.push([t, a - 30, 0.55 * s, 0.35 * s]);
      }
      for (const t of [60, 330, 640, 940]) f += e.lamp(t, l + 300, 120, "#ffcf7a");
      return (
        (f += a(`M470 ${r}C450 ${l + 700} 560 ${l + 520} 500 ${l + 300}`, "#e8d0a8", 70, 0.4)),
        {
          back: d,
          front: f,
          avoid: h,
          extra: [
            { e: "🧒", x: 240, y: l + 330, s: 56 },
            { e: "👵", x: 610, y: l + 300, s: 56 },
            { e: "🐈", x: 420, y: l + 560, s: 44 },
            { e: "🐕", x: 800, y: l + 640, s: 46 },
            { e: "🧑", x: 130, y: l + 560, s: 56 },
            { e: "🦋", x: 560, y: l + 60, s: 34 },
          ],
        }
      );
    },
    (s, n, o, r) => {
      const l = t(s);
      let c =
        `<circle cx="${l(700, 860)}" cy="110" r="56" fill="#fff6c8"/>` +
        i(780, 110, 150, "#fff6c8", 0.25) +
        e.cloud(200, 120, 80) +
        e.cloud(520, 70, 60) +
        e.cloud(860, 200, 52) +
        e.mount(240, r + 30, 560, 330, "#6f8fc4", "#fff") +
        e.mount(720, r + 30, 640, 380, "#5a7ab4", "#fff") +
        e.mount(500, r + 30, 520, 250, "#8fa8d4", "#fff");
      for (let t = -10; t < n + 30; t += l(26, 40))
        c += e.pine(t, r + l(10, 30), l(90, 130), "#1f5a46", "#2a7058", 1);
      let d =
        `<path d="M0 ${r + 300}C300 ${r + 240} 640 ${r + 330} ${n} ${r + 250}V${o}H0Z" fill="#fff" opacity=".35"/>` +
        a(`M520 ${o}C400 ${r + 760} 700 ${r + 560} 560 ${r + 330}`, "#c9d8ee", 70, 0.7);
      const f = [];
      for (const [t, a, s] of [
        [230, r + 200, 170],
        [780, r + 240, 200],
        [540, r + 420, 150],
      ])
        ((d +=
          e.chalet(t, a, s, { body: "#b07a4a", roof: "#f4f6fb", lit: "#ffd36b" }) +
          e.smoke(t + 0.25 * s, a - 0.62 * s, s)),
          f.push([t, a - 0.2 * s, 0.6 * s, 0.4 * s]));
      d += e.fence(60, r + 620, 300, "#e8d8c0") + e.fence(640, r + 700, 300, "#e8d8c0");
      for (let t = 0; t < 8; t++)
        d += e.pine(l(10, 990), r + l(280, 820), l(140, 230), "#1f5a46", "#2a7058", 1);
      return (
        (d +=
          a(`M860 ${r + 340}C760 ${r + 560} 700 ${r + 700} 760 ${o}`, "#8fb0dc", 6, 0.7) +
          a(`M880 ${r + 340}C780 ${r + 560} 720 ${r + 700} 780 ${o}`, "#8fb0dc", 6, 0.7)),
        {
          back: c,
          front: d,
          avoid: f,
          extra: [
            { e: "⛷️", x: 860, y: r + 520, s: 54 },
            { e: "🏂", x: 300, y: r + 560, s: 54 },
            { e: "🦌", x: 120, y: r + 420, s: 56 },
            { e: "🐐", x: 640, y: r + 600, s: 46 },
            { e: "🐿️", x: 420, y: r + 700, s: 40 },
            { e: "🦅", x: 300, y: 140, s: 44 },
          ],
        }
      );
    },
    (s, n, o, r) => {
      const l = t(s);
      let c = i(500, r - 40, 240, "#fff6c0", 0.35);
      for (let t = -20; t < n + 30; t += l(50, 76))
        c += e.rtree(t, r + l(0, 24), l(110, 170), "#2f6a3a", "#3f8a4a");
      for (let e = 0; e < 12; e++) {
        const e = l(20, 980);
        c += a(
          `M${e} 0Q${e + l(-20, 20)} ${l(60, 120)} ${e + l(-12, 12)} ${l(150, 250)}`,
          "#4a7a4a",
          3,
          0.55,
        );
      }
      c += `<ellipse cx="500" cy="${r + 30}" rx="620" ry="40" fill="#fff" opacity=".18"/>`;
      let d = `<ellipse cx="520" cy="${r + 330}" rx="420" ry="170" fill="#4a9a9a"/><ellipse cx="500" cy="${r + 320}" rx="330" ry="120" fill="#6ac0b8" opacity=".6"/><ellipse cx="260" cy="${r + 740}" rx="250" ry="110" fill="#4a9a9a"/><ellipse cx="260" cy="${r + 734}" rx="180" ry="70" fill="#6ac0b8" opacity=".6"/><ellipse cx="800" cy="${r + 600}" rx="210" ry="90" fill="#4a9a9a"/>`;
      const f = [
        [520, r + 330, 300, 110],
        [260, r + 740, 190, 80],
      ];
      for (let e = 0; e < 14; e++) {
        const t = l(120, 900),
          a = l(r + 240, r + 800);
        ((d += `<ellipse cx="${t}" cy="${a}" rx="${l(30, 46)}" ry="${l(10, 15)}" fill="#3f9a50"/><path d="M${t} ${a}l${l(10, 18)} -3" stroke="#2f7a3a" stroke-width="2"/>`),
          e % 3 == 0 &&
            (d += `<circle cx="${t + 8}" cy="${a - 6}" r="8" fill="#ff9ac4"/><circle cx="${t + 8}" cy="${a - 6}" r="3" fill="#ffe27a"/>`));
      }
      for (let e = 0; e < 22; e++) {
        const e = l(10, 990),
          t = l(r + 150, o - 30);
        d +=
          a(`M${e} ${t}q${l(-8, 8)} ${-l(40, 80)} ${l(-14, 14)} ${-l(80, 130)}`, "#4a8a3a", 4, 0.9) +
          `<ellipse cx="${e}" cy="${t - l(90, 120)}" rx="5" ry="16" fill="#7a5a30"/>`;
      }
      d += `<rect x="60" y="${r + 560}" width="200" height="36" rx="16" fill="#7a5230"/><ellipse cx="62" cy="${r + 578}" rx="10" ry="18" fill="#c9a070"/>`;
      for (let e = 0; e < 30; e++) {
        const e = l(20, 980),
          t = l(r + 60, o - 40);
        d += i(e, t, 10, "#f6ff9a", 0.22) + `<circle cx="${e}" cy="${t}" r="2.4" fill="#f6ff9a"/>`;
      }
      return {
        back: c,
        front: d,
        avoid: f,
        extra: [
          { e: "🐸", x: 330, y: r + 260, s: 46 },
          { e: "🐸", x: 700, y: r + 520, s: 44 },
          { e: "🦆", x: 560, y: r + 400, s: 48 },
          { e: "🐢", x: 150, y: r + 420, s: 44 },
          { e: "🦋", x: 420, y: r + 150, s: 34 },
          { e: "🐸", x: 860, y: r + 820, s: 50 },
          { e: "🪲", x: 220, y: r + 900, s: 30 },
        ],
      };
    },
    (s, n, o, r) => {
      const l = t(s);
      let c =
        e.stars(s, 120, 0, 0, n, 2.2 * r) +
        e.planet(780, 120, 60, "#d98a6a", "#f2c8a0") +
        e.planet(170, 200, 34, "#7ab0e0") +
        '<circle cx="420" cy="90" r="46" fill="#f4f0d8"/><circle cx="436" cy="82" r="46" fill="#0b0f3a"/>' +
        a("M900 40L720 150", "#fff", 4, 0.9) +
        a("M860 70L760 128", "#fff", 2, 0.5);
      c += e.mount(300, r + 120, 560, 130, "#1c1f58") + e.mount(760, r + 120, 560, 110, "#262a6c");
      let d = `<path d="M0 ${r + 170}C300 ${r + 110} 700 ${r + 230} ${n} ${r + 150}V${o}H0Z" fill="#2b2e70" opacity=".8"/>`;
      const f = r + 330;
      d +=
        `<rect x="330" y="${f - 80}" width="340" height="190" fill="#c8cdf0"/><path d="M330 ${f - 80}A170 150 0 0 1 670 ${f - 80}Z" fill="#8a94d8"/><path d="M476 ${f - 226}L456 ${f - 80}H544L524 ${f - 226}Z" fill="#1c1f58"/><path d="M540 ${f - 150}l130 -80" stroke="#444a88" stroke-width="26" stroke-linecap="round"/><rect x="466" y="${f + 20}" width="68" height="90" fill="#6a58b8"/>` +
        e.win(370, f - 30, 40, 50, "#ffe08a") +
        e.win(590, f - 30, 40, 50, "#ffe08a") +
        i(500, f - 120, 200, "#8a94ff", 0.12);
      for (let e = 0; e < 7; e++)
        d += `<path d="M${440 + 8 * e} ${f + 110 + 14 * e}h${120 - 16 * e}" stroke="#aeb4e8" stroke-width="10"/>`;
      d += `<g transform="translate(180 ${r + 620})"><path d="M-40 70L0 0L40 70M0 0V70" stroke="#aeb4e8" stroke-width="7" fill="none"/><rect x="-14" y="-40" width="110" height="26" rx="8" fill="#c8cdf0" transform="rotate(-28)"/></g><g transform="translate(820 ${r + 660})"><path d="M-30 60L0 0L30 60" stroke="#aeb4e8" stroke-width="7" fill="none"/><rect x="-10" y="-34" width="80" height="22" rx="8" fill="#c8cdf0" transform="rotate(-40)"/></g>`;
      for (let t = 0; t < 5; t++) d += e.pine(l(20, 980), r + l(560, 1e3), l(110, 170), "#1a1e58", "#262a76");
      return {
        back: c,
        front: d,
        avoid: [
          [500, f - 20, 200, 190],
          [180, r + 640, 80, 60],
          [820, r + 680, 80, 60],
        ],
        extra: [
          { e: "🦉", x: 250, y: r + 240, s: 46 },
          { e: "🐈", x: 700, y: r + 520, s: 42 },
          { e: "🌠", x: 620, y: 90, s: 40 },
          { e: "✨", x: 300, y: 130, s: 34 },
          { e: "🪐", x: 120, y: 70, s: 36 },
        ],
      };
    },
    (a, s, n, o) => {
      const r = t(a),
        l = ["#c0392b", "#2e86c1", "#27ae60", "#f1c40f", "#8e44ad", "#e67e22", "#16a085", "#d35400"];
      let c = `<rect x="0" y="0" width="${s}" height="${o + 60}" fill="#5a3a20"/>`;
      for (let e = 40; e < o + 40; e += 84) {
        c += `<rect x="0" y="${e + 60}" width="${s}" height="10" fill="#3a2410"/>`;
        for (let t = 6; t < s;) {
          const s = r(14, 26),
            n = r(40, 62);
          ((c += `<rect x="${t}" y="${e + 60 - n}" width="${s}" height="${n}" fill="${l[Math.floor(a() * l.length)]}"/><path d="M${t + 3} ${e + 60 - n + 8}h${s - 6}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`),
            (t += s + 2));
        }
      }
      for (const t of [230, 770])
        c +=
          `<path d="M${t - 70} ${o + 60}V${o - 150}A70 70 0 0 1 ${t + 70} ${o - 150}V${o + 60}Z" fill="#1a1550"/>` +
          e.stars(a, 8, t - 50, o - 190, t + 50, o - 60) +
          `<circle cx="${t + 20}" cy="${o - 110}" r="22" fill="#f4f0d8"/>`;
      let d = `<rect x="0" y="${o + 60}" width="${s}" height="${n}" fill="#9a6a3a"/>`;
      for (let e = o + 60; e < n; e += 46)
        d += `<path d="M0 ${e}H${s}" stroke="#6a4424" stroke-width="3" stroke-opacity=".7"/>`;
      ((d += `<ellipse cx="500" cy="${o + 520}" rx="400" ry="190" fill="#8a2a3a"/><ellipse cx="500" cy="${o + 520}" rx="340" ry="150" fill="none" stroke="#e8c070" stroke-width="6"/><ellipse cx="500" cy="${o + 520}" rx="240" ry="100" fill="#a8384a"/>`),
        (d +=
          `<rect x="80" y="${o + 220}" width="250" height="150" fill="#6a4424"/><rect x="80" y="${o + 200}" width="250" height="26" fill="#8a5a30"/><rect x="120" y="${o + 170}" width="70" height="40" fill="#f4e8c8"/>` +
          i(250, o + 160, 90, "#ffd070", 0.25) +
          `<path d="M250 ${o + 200}v-44" stroke="#f4e8c8" stroke-width="8"/><ellipse cx="250" cy="${o + 150}" rx="9" ry="14" fill="#ffb340"/>`));
      for (let e = 0; e < 4; e++)
        d += `<rect x="${700 + 6 * e}" y="${o + 330 - 30 * e}" width="${150 - 14 * e}" height="30" fill="${l[2 * e]}"/>`;
      ((d += `<circle cx="860" cy="${o + 250}" r="46" fill="#3a8ab0"/><path d="M820 ${o + 270}Q860 ${o + 230} 900 ${o + 250}" stroke="#7ac07a" stroke-width="12" fill="none"/><path d="M860 ${o + 296}v40M830 ${o + 338}h60" stroke="#6a4424" stroke-width="8"/>`),
        (d += `<path d="M920 ${o - 120}L880 ${o + 250}" stroke="#a8742c" stroke-width="12"/><path d="M960 ${o - 120}L920 ${o + 250}" stroke="#a8742c" stroke-width="12"/>`));
      for (let e = 0; e < 8; e++)
        d += `<path d="M${918 - 5 * e} ${o - 80 + 40 * e}l40 0" stroke="#a8742c" stroke-width="8"/>`;
      return {
        back: c,
        front: d,
        avoid: [
          [500, o + 520, 330, 140],
          [200, o + 240, 150, 100],
          [860, o + 280, 80, 80],
        ],
        extra: [
          { e: "📚", x: 150, y: o + 700, s: 50 },
          { e: "🕯️", x: 600, y: o + 360, s: 44 },
          { e: "🦉", x: 880, y: o + 520, s: 48 },
          { e: "🐈", x: 380, y: o + 520, s: 44 },
          { e: "📖", x: 700, y: o + 740, s: 44 },
          { e: "🧙", x: 500, y: o + 760, s: 60 },
        ],
      };
    },
    (a, s, n, o) => {
      const i = t(a);
      let r =
        `<circle cx="${i(120, 300)}" cy="120" r="52" fill="#fff6c0"/>` +
        e.cloud(600, 100, 70) +
        e.cloud(850, 200, 50);
      for (let t = -20; t < s + 40; t += i(60, 90))
        r += e.rtree(t, o + i(0, 18), i(80, 120), "#4a9a52", "#62b866");
      let l = "";
      const c = [];
      for (const e of [170, 780]) {
        l += `<path d="M${e - 30} ${n}L${e - 18} ${o - 40}H${e + 18}L${e + 30} ${n}Z" fill="#6b4528"/><path d="M${e - 18} ${o + 140}C${e - 80} ${o + 110} ${e - 110} ${o + 60} ${e - 140} ${o + 40}" stroke="#6b4528" stroke-width="22" fill="none" stroke-linecap="round"/>`;
        for (let t = 0; t < 9; t++)
          l += `<circle cx="${e + i(-170, 170)}" cy="${o + i(-120, 40)}" r="${i(60, 100)}" fill="${t % 2 ? "#3f9a4a" : "#56b45c"}" opacity=".95"/>`;
      }
      const d = o + 260;
      ((l +=
        `<path d="M380 ${n}L430 ${d + 60}H570L620 ${n}Z" fill="#7a5230"/><rect x="330" y="${d - 140}" width="340" height="200" fill="#c9985a"/><path d="M330 ${d - 60}H670" stroke="#8a5a30" stroke-width="6"/><path d="M300 ${d - 140}L500 ${d - 260}L700 ${d - 140}Z" fill="#a8452e"/>` +
        e.win(380, d - 110, 60, 60, "#ffe08a") +
        `<rect x="520" y="${d - 110}" width="70" height="110" fill="#6a4424"/><path d="M310 ${d + 60}H690" stroke="#6b4528" stroke-width="16"/><path d="M600 ${d - 260}v-70l60 20-60 20" fill="#e24a4a" stroke="#6b4528" stroke-width="4"/>`),
        c.push([500, d - 60, 200, 150]));
      for (let e = 0; e < 9; e++)
        l += `<path d="M${440 + 0 * e} ${d + 70 + 60 * e}h${120 - 6 * e}" stroke="#a87a44" stroke-width="7"/>`;
      l += `<path d="M880 ${o + 60}v200" stroke="#6b4528" stroke-width="4"/><rect x="852" y="${o + 260}" width="56" height="10" rx="4" fill="#a8742c"/>`;
      for (let t = 0; t < 12; t++)
        l += e.flowers(a, 1, i(10, 990), i(o + 520, n - 20), 0, 0, ["#ff7aa0", "#ffd34a", "#fff"]) || "";
      return {
        back: r,
        front: l,
        avoid: c,
        extra: [
          { e: "🦜", x: 300, y: o + 130, s: 44 },
          { e: "🐿️", x: 90, y: o + 480, s: 42 },
          { e: "🐒", x: 880, y: o + 420, s: 50 },
          { e: "🍎", x: 700, y: o + 60, s: 30 },
          { e: "🐦", x: 420, y: o + 10, s: 32 },
          { e: "🦋", x: 640, y: o + 640, s: 32 },
          { e: "🐛", x: 260, y: o + 760, s: 30 },
        ],
      };
    },
    (s, n, r, l) => {
      const c = t(s);
      let d =
        e.cloud(180, 70, 90, "#8a9aa6", 0.9) +
        e.cloud(560, 50, 100, "#7a8a96", 0.9) +
        e.cloud(860, 110, 80, "#8a9aa6", 0.9) +
        e.mount(220, l + 40, 520, 260, "#8fb0a8") +
        e.mount(700, l + 40, 560, 300, "#7aa098") +
        e.mount(480, l + 40, 420, 180, "#a8c4bc");
      const f = (e, t, a) => {
        let s = `<rect x="${e - 0.3 * a}" y="${t - 0.3 * a}" width="${0.6 * a}" height="${0.3 * a}" fill="#a83a32"/>`;
        for (let n = 0; n < 4; n++) {
          const o = a * (1 - 0.17 * n),
            i = t - 0.3 * a - n * a * 0.3;
          s += `<path d="M${e - o / 2} ${i}Q${e} ${i + 0.06 * a} ${e + o / 2} ${i}L${e + 0.56 * o} ${i - 0.09 * a}Q${e} ${i - 0.02 * a} ${e - 0.56 * o} ${i - 0.09 * a}Z" fill="#3a4a58"/><rect x="${e - 0.3 * o}" y="${i - 0.24 * a}" width="${0.6 * o}" height="${0.15 * a}" fill="#c24a3a"/>`;
        }
        return s;
      };
      d += f(250, l + 40, 150);
      let u =
        `<ellipse cx="500" cy="${l + 520}" rx="500" ry="340" fill="#6a8a80" opacity=".4"/>` +
        f(740, l + 300, 260);
      u += `<path d="M300 ${l + 540}V${l + 360}M440 ${l + 540}V${l + 360}" stroke="#c23a32" stroke-width="22"/><path d="M270 ${l + 360}Q370 ${l + 330} 470 ${l + 360}" stroke="#c23a32" stroke-width="22" fill="none"/><path d="M285 ${l + 410}H455" stroke="#c23a32" stroke-width="14"/>`;
      for (const e of [120, 880])
        u +=
          `<rect x="${e - 14}" y="${l + 420}" width="28" height="70" fill="#9aa4a0"/><rect x="${e - 26}" y="${l + 392}" width="52" height="30" fill="#b4bcb8"/><path d="M${e - 30} ${l + 392}L${e} ${l + 366}L${e + 30} ${l + 392}Z" fill="#8a948f"/>` +
          i(e, l + 407, 36, "#ffd070", 0.35);
      u += `<ellipse cx="300" cy="${l + 820}" rx="260" ry="110" fill="#5a98a8"/><ellipse cx="300" cy="${l + 814}" rx="190" ry="70" fill="#8cc4d0" opacity=".6"/>`;
      for (const [e, t] of [
        [220, l + 820],
        [340, l + 850],
        [400, l + 800],
      ])
        u += `<ellipse cx="${e}" cy="${t}" rx="40" ry="13" fill="#4a9a6a"/><circle cx="${e}" cy="${t - 6}" r="9" fill="#ffaac8"/>`;
      u += a(`M520 ${r}C480 ${l + 800} 620 ${l + 640} 520 ${l + 540}`, "#b4bcb8", 70, 0.5);
      for (const [e, t] of [
        [640, l + 720],
        [740, l + 900],
        [560, l + 960],
        [820, l + 560],
      ])
        u += o(e, t, c(50, 80));
      for (let e = 0; e < 70; e++)
        u += `<path d="M${c(0, 1e3)} ${c(0, r)}l-8 22" stroke="#e8f4f8" stroke-opacity=".38" stroke-width="2"/>`;
      return {
        back: d,
        front: u,
        avoid: [
          [370, l + 440, 120, 120],
          [740, l + 260, 150, 160],
          [300, l + 820, 220, 90],
        ],
        extra: [
          { e: "🐸", x: 460, y: l + 880, s: 42 },
          { e: "🐟", x: 260, y: l + 790, s: 36 },
          { e: "🐦", x: 600, y: l + 60, s: 32 },
          { e: "🎍", x: 900, y: l + 760, s: 60 },
          { e: "🌸", x: 80, y: l + 640, s: 44 },
        ],
      };
    },
    (s, n, o, r) => {
      const l = t(s);
      let c =
        i(300, r - 20, 260, "#ffd9a0", 0.3) +
        e.cloud(180, 100, 70, "#caa890", 0.8) +
        e.cloud(700, 70, 80, "#caa890", 0.8);
      for (let t = -10; t < n; t += l(80, 120))
        c +=
          e.chalet(t + 40, r + 26, l(70, 100), { body: "#b08a60", roof: "#7a4a32", lit: "#ffd36b" }) +
          e.smoke(t + 60, r - 20, 80);
      c += e.mount(780, r + 30, 500, 200, "#9a8a86");
      let d = `<path d="M0 ${r + 130}C300 ${r + 90} 700 ${r + 170} ${n} ${r + 120}V${o}H0Z" fill="#a98a62" opacity=".4"/>`;
      const f = r + 300;
      return (
        (d +=
          `<rect x="110" y="${f - 190}" width="380" height="190" fill="#8a6a50"/><path d="M110 ${f - 190}L300 ${f - 300}L490 ${f - 190}Z" fill="#5a3a2e"/><rect x="410" y="${f - 360}" width="50" height="170" fill="#6a5448"/>` +
          e.smoke(435, f - 370, 160) +
          `<path d="M180 ${f}V${f - 110}A60 60 0 0 1 300 ${f - 110}V${f}Z" fill="#2a1a14"/>` +
          i(240, f - 60, 130, "#ff8a2a", 0.5) +
          `<path d="M210 ${f}Q240 ${f - 70} 270 ${f}Z" fill="#ffb340"/>`),
        (d +=
          `<g transform="translate(700 ${r + 480})"><rect x="-60" y="-14" width="120" height="26" fill="#4a4a54"/><path d="M-60 -14H-90L-60 -2Z" fill="#4a4a54"/><rect x="-20" y="12" width="40" height="40" fill="#3a3a44"/></g>` +
          e.bale(850, r + 420, 70) +
          e.bale(910, r + 470, 60) +
          e.fence(80, r + 560, 360, "#a87a50") +
          `<ellipse cx="150" cy="${r + 760}" rx="44" ry="14" fill="#000" opacity=".2"/><rect x="108" y="${r + 700}" width="84" height="64" rx="12" fill="#8a5a30"/><path d="M110 ${r + 720}h80M110 ${r + 744}h80" stroke="#4a2a14" stroke-width="5"/>` +
          e.wheel(600, r + 780, 44) +
          a(`M500 ${o}C470 ${r + 720} 560 ${r + 560} 460 ${f + 10}`, "#b8a078", 64, 0.5)),
        {
          back: c,
          front: d,
          avoid: [
            [300, f - 100, 200, 150],
            [700, r + 480, 80, 50],
            [880, r + 440, 70, 50],
          ],
          extra: [
            { e: "🐴", x: 560, y: r + 500, s: 60 },
            { e: "🐓", x: 380, y: r + 640, s: 42 },
            { e: "🛡️", x: 90, y: r + 380, s: 40 },
            { e: "⚔️", x: 880, y: r + 640, s: 38 },
            { e: "🐕", x: 230, y: r + 840, s: 46 },
            { e: "🌾", x: 760, y: r + 780, s: 44 },
          ],
        }
      );
    },
    (s, n, o, r) => {
      const l = t(s);
      let c =
        e.cloud(150, 80, 110, "#3a4a68", 0.95) +
        e.cloud(520, 40, 140, "#2f3d5a", 0.95) +
        e.cloud(880, 100, 110, "#3a4a68", 0.95) +
        e.cloud(340, 190, 90, "#4a5a78", 0.9) +
        '<path d="M640 130L600 230L650 230L590 340" stroke="#fff6a8" stroke-width="7" fill="none" stroke-linejoin="round"/>';
      for (let e = 0; e < 60; e++)
        c += `<path d="M${l(0, 1e3)} ${l(0, r)}l-9 24" stroke="#c8d8f0" stroke-opacity=".35" stroke-width="2"/>`;
      let d = `<path d="M0 ${r + 120}`;
      for (let e = 0; e <= n; e += 50) d += `L${e} ${r + 120 + 16 * Math.sin(e / 60)}`;
      d += `V${o}H0Z" fill="#2a5a82"/>`;
      for (let e = r + 170; e < o; e += l(60, 90)) {
        let t = `M0 ${e}`;
        for (let a = 0; a <= n; a += 40) t += `L${a} ${e + 10 * Math.sin(a / 50 + e)}`;
        d += a(t, "#d8ecf8", 3, 0.35);
      }
      const f = r + 560;
      d += `<path d="M470 ${f + 40}C560 ${f - 80} 880 ${f - 100} 1000 ${f - 40}V${o}H400Z" fill="#4a4a58"/><path d="M670 ${f}L696 ${f - 300}H764L790 ${f}Z" fill="#f4f4f4"/>`;
      for (let e = 0; e < 3; e++)
        d += `<path d="M${672 + 8 * e} ${f - 60 - 90 * e}H${788 - 8 * e}V${f - 100 - 90 * e}H${672 + 8 * e}Z" fill="#d94a4a" opacity=".9"/>`;
      ((d +=
        `<rect x="690" y="${f - 350}" width="80" height="50" fill="#ffe08a"/><path d="M678 ${f - 350}L730 ${f - 400}L782 ${f - 350}Z" fill="#d94a4a"/><path d="M690 ${f - 325}L-20 ${f - 420}V${f - 250}Z" fill="#fff6a8" opacity=".35"/>` +
        i(730, f - 325, 120, "#fff6a8", 0.3)),
        (d += `<g transform="translate(220 ${r + 300})"><path d="M-70 0L70 0L50 34L-50 34Z" fill="#7a3a2a"/><path d="M0 0V-140L74 -20Z" fill="#f4f4f4"/><path d="M-8 -10V-110L-60 -10Z" fill="#e8e8f0"/></g>`));
      for (let e = 0; e < 16; e++) {
        const e = l(380, 1e3),
          t = l(f - 40, o - 20);
        d += `<ellipse cx="${e}" cy="${t}" rx="${l(20, 40)}" ry="${l(10, 18)}" fill="#5a5a68"/><ellipse cx="${e - 6}" cy="${t - 5}" rx="${l(10, 18)}" ry="5" fill="#8a8a98" opacity=".6"/>`;
      }
      for (let e = 0; e < 8; e++)
        d += `<path d="M${l(380, 900)} ${l(f + 20, o - 30)}q15 -16 30 0q15 -16 30 0" stroke="#fff" stroke-width="4" fill="none" stroke-opacity=".7"/>`;
      return {
        back: c,
        front: d,
        avoid: [
          [730, f - 150, 90, 230],
          [220, r + 290, 90, 60],
        ],
        extra: [
          { e: "🌊", x: 120, y: r + 700, s: 60 },
          { e: "🐟", x: 300, y: r + 820, s: 40 },
          { e: "🐦", x: 480, y: r + 170, s: 36 },
          { e: "🦀", x: 850, y: f + 130, s: 38 },
          { e: "⚓", x: 560, y: r + 420, s: 40 },
          { e: "🐙", x: 150, y: r + 1e3, s: 50 },
        ],
      };
    },
    (a, s, o, l) => {
      const c = t(a);
      let d =
        e.stars(a, 60, 0, 0, s, 0.9 * l) +
        r(220, 150, 95, "#ff6aa0", a) +
        r(560, 110, 80, "#ffd34a", a) +
        r(830, 190, 105, "#6ad8ff", a) +
        r(420, 300, 60, "#9aff8a", a);
      d += n(-20, 330, 1020, 350, 50, 10, ["#ff5a8a", "#ffd34a", "#6ad8ff", "#9aff8a"]);
      for (let t = -10; t < s; t += c(70, 100))
        d += e.bld(a, t, l + 4, c(60, 90), c(90, 190), "#2a1a50", "#ffd070");
      let f =
        `<ellipse cx="500" cy="${l + 450}" rx="560" ry="260" fill="#c8a8e8" opacity=".25"/>` +
        e.wheel(780, l + 260, 130) +
        i(780, l + 260, 190, "#ffd070", 0.12);
      const u = [[780, l + 300, 150, 180]];
      ((f += e.tent(250, l + 240, 260, 190, "#e24a8a", "#fff0d0") + i(250, l + 130, 170, "#ffd070", 0.14)),
        u.push([250, l + 160, 150, 100]),
        (f += `<rect x="360" y="${l + 500}" width="280" height="40" rx="6" fill="#8a5a30"/><rect x="380" y="${l + 470}" width="240" height="32" fill="#a8742c"/><path d="M370 ${l + 500}V${l + 420}M630 ${l + 500}V${l + 420}" stroke="#6a4424" stroke-width="8"/><path d="M370 ${l + 430}Q500 ${l + 490} 630 ${l + 430}" stroke="#ffd34a" stroke-width="5" fill="none"/>`),
        u.push([500, l + 500, 160, 50]));
      const h = ["#ff5a8a", "#ffd34a", "#6ad8ff", "#9aff8a", "#c08aff"];
      for (let e = 0; e < 14; e++) {
        const t = c(40, 960),
          a = c(l + 80, l + 700);
        f += `<path d="M${t} ${a + 30}Q${t + c(-14, 14)} ${a + 70} ${t} ${a + 110}" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/><ellipse cx="${t}" cy="${a}" rx="22" ry="29" fill="${h[e % 5]}"/><ellipse cx="${t - 7}" cy="${a - 9}" rx="5" ry="8" fill="#fff" opacity=".5"/>`;
      }
      for (const t of [40, 960]) f += e.lamp(t, l + 640, 150, "#ffcf7a");
      for (let e = 0; e < 70; e++) {
        const t = c(0, 1e3),
          a = c(l + 60, o);
        f += `<rect x="${t}" y="${a}" width="6" height="${c(5, 10)}" fill="${h[e % 5]}" opacity=".7" transform="rotate(${c(0, 180)} ${t} ${a})"/>`;
      }
      return {
        back: d,
        front: f,
        avoid: u,
        extra: [
          { e: "🥳", x: 540, y: l + 420, s: 56 },
          { e: "🎊", x: 150, y: l + 620, s: 44 },
          { e: "🎶", x: 700, y: l + 580, s: 40 },
          { e: "🧁", x: 410, y: l + 440, s: 36 },
          { e: "🎈", x: 900, y: l + 420, s: 48 },
          { e: "🐕", x: 240, y: l + 840, s: 46 },
          { e: "🎂", x: 560, y: l + 800, s: 40 },
        ],
      };
    },
  ];
})();
const CHWL = CHU.map((e) => e.w);
