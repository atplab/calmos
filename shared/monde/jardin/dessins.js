/* Jardin (refonte déc. 2026, style D « lagon à étages ») : dessins SVG des plantes et des pierres.
   Plantes paramétriques : type (ruban, eventail, feuilles, plume, anemone, bulbe, tube, champi), palette
   [clair, moyen, foncé, accent], étape 0 graine, 1 pousse, 2 jeune, 3 adulte, 4 fleurie ; glow = bouts lumineux la nuit.
   Mêmes dessins que les maquettes validées (page « Calmos : nouveau jardin »). */
(() => {
  const F = (n) => (+n).toFixed(1);
  let UID = 0;
  const uid = (p) => "jd" + p + (++UID);
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rad = (id, stops, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;

function blade(x0, y0, cx, cy, x1, y1, w, curl = 0) {
  const N = 14, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    const x = a * x0 + b * cx + c * x1, y = a * y0 + b * cy + c * y1;
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const ww = w * Math.sin(Math.PI * Math.min(1, t * 1.15 + .05)) * (1 - .55 * t) + .3;
    L.push([x + nx * ww, y + ny * ww]); R.push([x - nx * ww * (1 - curl), y - ny * ww * (1 - curl)]);
  }
  return 'M' + L.map((p) => F(p[0]) + ' ' + F(p[1])).join('L') + 'L' + R.reverse().map((p) => F(p[0]) + ' ' + F(p[1])).join('L') + 'Z';
}
function leaf(x, y, ang, len, wid) { // feuille en amande
  const c = Math.cos(ang), s = Math.sin(ang), tx = x + c * len, ty = y + s * len, nx = -s, ny = c;
  return `M${F(x)} ${F(y)}Q${F(x + c * len * .5 + nx * wid)} ${F(y + s * len * .5 + ny * wid)} ${F(tx)} ${F(ty)}Q${F(x + c * len * .5 - nx * wid)} ${F(y + s * len * .5 - ny * wid)} ${F(x)} ${F(y)}Z`;
}

function plant(type, x, y, sc, pal, stage = 3, o = {}) {
  const r = rng(o.seed || (x * 7 + y * 13) | 0), g = uid('p'), [c1, c2, c3, ac] = pal;
  const k = [0, .32, .6, 1, 1.08][stage];
  let defs = lin(g + 'a', [[0, c1], [1, c3]]) + lin(g + 'b', [[0, c2], [1, c3]]) + rad(g + 'h', [[0, ac, .9], [1, ac, 0]]);
  let s = '';
  const glow = o.glow;
  if (stage === 0) {
    s += `<ellipse cx="0" cy="0" rx="13" ry="4" fill="rgba(60,40,20,.28)"/><path d="M-11 0Q0 -9 11 0Z" fill="#c9a774"/><path d="${blade(0, -3, -2, -10, 2, -18, 2.4)}" fill="${c2}"/><path d="${leaf(1, -14, -.6, 9, 3.5)}" fill="${c1}"/>`;
    return `<g transform="translate(${F(x)} ${F(y)}) scale(${sc})"><defs>${defs}</defs>${s}</g>`;
  }
  s += `<ellipse cx="0" cy="1" rx="${F(26 * Math.max(.5, k))}" ry="5" fill="rgba(20,30,40,.22)"/>`;
  const tips = [];
  if (type === 'ruban') { // kelp / herbier
    const n = 3 + Math.round(4 * k);
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1 || 1)) - .5, h = (90 + 70 * r()) * k * (1 - Math.abs(u) * .5);
      const x1 = u * 46 + (r() - .5) * 20, cx = u * 14 + (r() - .5) * 30;
      s += `<path d="${blade(u * 12, 0, cx, -h * .55, x1, -h, 5 + 3 * k)}" fill="url(#${i % 2 ? g + 'a' : g + 'b'})"/>`;
      s += `<path d="M${F(u * 12)} -2Q${F(cx)} ${F(-h * .55)} ${F(x1)} ${F(-h + 6)}" stroke="${c1}" stroke-opacity=".45" stroke-width="1" fill="none"/>`;
      tips.push([x1, -h]);
    }
  } else if (type === 'eventail') { // gorgone en éventail
    const h = 120 * k;
    const br = (x0, y0, a, l, d) => {
      if (d > 4 || l < 6) { tips.push([x0, y0]); return; }
      const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
      s += `<path d="M${F(x0)} ${F(y0)}Q${F((x0 + x1) / 2 + (r() - .5) * 6)} ${F((y0 + y1) / 2)} ${F(x1)} ${F(y1)}" stroke="${[c3, c2, c2, c1, c1][Math.min(4, d)]}" stroke-width="${F(Math.max(1.4, 6 - d * 1.2) * Math.max(.6, k))}" stroke-linecap="round" fill="none"/>`;
      br(x1, y1, a - .38 - r() * .2, l * .78, d + 1); br(x1, y1, a + .38 + r() * .2, l * .78, d + 1);
    };
    br(0, 0, -Math.PI / 2, h * .32, 0);
    s += `<path d="M0 0" />`;
  } else if (type === 'feuilles') { // anubias / feuilles rondes
    const n = 3 + Math.round(5 * k);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1 || 1) - .5) * 2.4 + (r() - .5) * .3, l = (30 + 30 * r()) * k;
      const sx = Math.cos(a) * l * .5, sy = Math.sin(a) * l * .6;
      s += `<path d="M0 0Q${F(sx * .5)} ${F(sy * .7)} ${F(sx)} ${F(sy)}" stroke="${c3}" stroke-width="2.2" fill="none"/>`;
      s += `<path d="${leaf(sx, sy, a + (r() - .5) * .4, (34 + 14 * r()) * k, (13 + 5 * r()) * k)}" fill="url(#${i % 2 ? g + 'a' : g + 'b'})"/>`;
      const ex = sx + Math.cos(a) * 30 * k, ey = sy + Math.sin(a) * 30 * k;
      s += `<path d="M${F(sx)} ${F(sy)}L${F(ex)} ${F(ey)}" stroke="${c1}" stroke-opacity=".55" stroke-width="1"/>`;
      tips.push([sx + Math.cos(a) * 38 * k, sy + Math.sin(a) * 38 * k]);
    }
  } else if (type === 'plume') { // tiges à éventails (cabomba)
    const n = 2 + Math.round(3 * k);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1 || 1) - .5, h = (100 + 40 * r()) * k, x1 = u * 40;
      s += `<path d="M${F(u * 8)} 0Q${F(u * 20)} ${F(-h / 2)} ${F(x1)} ${F(-h)}" stroke="${c3}" stroke-width="2" fill="none"/>`;
      const m = Math.round(6 * k) + 2;
      for (let j = 1; j <= m; j++) {
        const t = j / (m + .5), px = u * 8 + (x1 - u * 8) * t + Math.sin(t * 3) * u * 6, py = -h * t, w = (16 - 8 * t) * Math.max(.7, k);
        for (let q = -2; q <= 2; q++) s += `<path d="M${F(px)} ${F(py)}l${F(q * w * .45)} ${F(-w * .55 + Math.abs(q) * 3)}" stroke="${j % 2 ? c1 : c2}" stroke-width="1.6" stroke-linecap="round"/>`;
      }
      tips.push([x1, -h]);
    }
  } else if (type === 'anemone') {
    const n = 9 + Math.round(8 * k), R0 = 26 * k;
    s += `<path d="M${F(-R0 * .8)} 0Q${F(-R0)} ${F(-R0 * 1.1)} 0 ${F(-R0 * 1.2)}Q${F(R0)} ${F(-R0 * 1.1)} ${F(R0 * .8)} 0Z" fill="url(#${g}b)"/>`;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI, l = (26 + 12 * r()) * k, bx = Math.cos(a) * R0 * .7, by = -R0 * 1.05 + Math.sin(a) * 4;
      const tx = bx + Math.cos(a) * l * .7, ty = by + Math.sin(a) * l - l * .25;
      s += `<path d="M${F(bx)} ${F(by)}Q${F(bx + (tx - bx) * .3 + (r() - .5) * 10)} ${F(by - l * .5)} ${F(tx)} ${F(ty)}" stroke="url(#${g}a)" stroke-width="${F(5 * Math.max(.6, k))}" stroke-linecap="round" fill="none"/>`;
      s += `<circle cx="${F(tx)}" cy="${F(ty)}" r="${F(2.8 * Math.max(.7, k))}" fill="${ac}"/>`;
      tips.push([tx, ty]);
    }
  } else if (type === 'bulbe') { // raisin de mer / perles
    const n = 2 + Math.round(3 * k);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1 || 1) - .5, h = (60 + 40 * r()) * k, x1 = u * 44;
      s += `<path d="M${F(u * 6)} 0Q${F(u * 18)} ${F(-h * .5)} ${F(x1)} ${F(-h)}" stroke="${c3}" stroke-width="2.4" fill="none"/>`;
      const m = 3 + Math.round(5 * k);
      for (let j = 1; j <= m; j++) {
        const t = j / (m + .3), px = u * 6 + (x1 - u * 6) * t + (j % 2 ? 6 : -6), py = -h * t, rr = (6.5 - 2 * t) * Math.max(.7, k);
        s += `<circle cx="${F(px)}" cy="${F(py)}" r="${F(rr)}" fill="url(#${g}a)"/><circle cx="${F(px - rr * .35)}" cy="${F(py - rr * .35)}" r="${F(rr * .3)}" fill="#fff" fill-opacity=".6"/>`;
      }
      tips.push([x1, -h]);
    }
  } else if (type === 'tube') { // éponges tubes
    const n = 2 + Math.round(3 * k);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1 || 1) - .5, h = (50 + 50 * r()) * k * (1 - Math.abs(u) * .6), x = u * 40, w = 11 * Math.max(.6, k);
      s += `<path d="M${F(x - w)} 0L${F(x - w * 1.15)} ${F(-h)}Q${F(x)} ${F(-h - 5)} ${F(x + w * 1.15)} ${F(-h)}L${F(x + w)} 0Z" fill="url(#${i % 2 ? g + 'a' : g + 'b'})"/>`;
      s += `<ellipse cx="${F(x)}" cy="${F(-h)}" rx="${F(w * 1.15)}" ry="${F(w * .42)}" fill="${c3}"/><ellipse cx="${F(x)}" cy="${F(-h + 1)}" rx="${F(w * .8)}" ry="${F(w * .25)}" fill="#000" fill-opacity=".25"/>`;
      tips.push([x, -h]);
    }
  } else if (type === 'champi') { // corail champignon / disques empilés
    const n = 3 + Math.round(3 * k);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1 || 1) - .5, h = (20 + 50 * r()) * k, x = u * 46, w = (16 + 8 * r()) * Math.max(.6, k);
      s += `<path d="M${F(x)} 0L${F(x)} ${F(-h)}" stroke="${c3}" stroke-width="3"/><ellipse cx="${F(x)}" cy="${F(-h)}" rx="${F(w)}" ry="${F(w * .32)}" fill="url(#${g}a)"/><ellipse cx="${F(x - w * .2)}" cy="${F(-h - w * .08)}" rx="${F(w * .5)}" ry="${F(w * .12)}" fill="#fff" fill-opacity=".35"/>`;
      tips.push([x, -h - 4]);
    }
  }
  if (o.tips) o.tips.push(...tips); // bouts de la plante, pour poser les perles de récolte (coin.js)
  // floraison : petites fleurs / perles brillantes aux extrémités (o.nu : fleurs cueillies pour un bouquet)
  if (stage === 4 && !o.nu) {
    tips.forEach(([tx, ty], i) => {
      if (i % 2 && type !== 'anemone') return;
      s += `<circle cx="${F(tx)}" cy="${F(ty)}" r="11" fill="url(#${g}h)"/>`;
      for (let q = 0; q < 5; q++) { const a = q / 5 * Math.PI * 2; s += `<ellipse cx="${F(tx + Math.cos(a) * 3.6)}" cy="${F(ty + Math.sin(a) * 3.6)}" rx="3.4" ry="2" transform="rotate(${F(a * 57.3)} ${F(tx + Math.cos(a) * 3.6)} ${F(ty + Math.sin(a) * 3.6)})" fill="${ac}"/>`; }
      s += `<circle cx="${F(tx)}" cy="${F(ty)}" r="2" fill="#fff8d8"/>`;
    });
  }
  if (glow) tips.forEach(([tx, ty], i) => { s += `<circle cx="${F(tx)}" cy="${F(ty)}" r="${i % 2 ? 9 : 13}" fill="url(#${g}h)"/><circle cx="${F(tx)}" cy="${F(ty)}" r="2.2" fill="#fff"/>`; });
  return `<g transform="translate(${F(x)} ${F(y)}) scale(${sc})"><defs>${defs}</defs>${s}</g>`;
}

function rocher(x, y, w, h, c = ['#8fa3b8', '#5c6f86', '#3c4a5e'], seed = 3) {
  const r = rng(seed), g = uid('rk');
  const pts = []; const n = 9;
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, rr = .82 + .25 * r(); pts.push([Math.cos(a) * w / 2 * rr, Math.sin(a) * h * rr]); }
  let d = `M${F(-w / 2)} 0`; pts.forEach((p, i) => { if (i) { const q = pts[i - 1]; d += `Q${F(q[0])} ${F(q[1])} ${F((p[0] + q[0]) / 2)} ${F((p[1] + q[1]) / 2)}`; } }); d += `L${F(w / 2)} 0Z`;
  return `<g transform="translate(${x} ${y})"><defs>${lin(g, [[0, c[0]], [1, c[2]]], 0, 0, .4, 1)}</defs><ellipse cx="0" cy="2" rx="${F(w * .55)}" ry="5" fill="rgba(10,20,30,.25)"/><path d="${d}" fill="url(#${g})"/><path d="M${F(-w * .3)} ${F(-h * .62)}Q${F(-w * .05)} ${F(-h * .9)} ${F(w * .22)} ${F(-h * .7)}" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
}
  window.JDD = { F, rng, lin, rad, blade, leaf, plant, rocher };
})();
