// Les étapes propres au grand déménagement : dernier regard, cartons mélangés, bulles porteuses, gros canapé, carton surprise.
{
  const dessin = (id) => JEUX.voyage.dessin(id);
  const objet = (m, k, cls = "pose", st = "") => { const o = { el: met(`<div class="corps">${dessin(m.id)}</div>`, cls, `width:${m.w * k}px;height:${m.ht * k}px;${st}`), w: m.w * k, h: m.ht * k, m }; o.el.firstChild.dataset.obj = m.id; return o; };
  const habitant = (h, w, z = 40) => { const l = h === "hippo" ? w * 0.52 : w, q = { el: met(`<div class="flot">${img(h)}${FIL && FIL.D.h.i === h ? suite(FIL.D, w) : ""}</div>`, "pose rien", `width:${l}px;height:${l / T[h]}px;z-index:${z}`), w: l, h: l / T[h] }; q.el.dataset.hote = 1; return q; };
  const signes = (g, x, y, n = 4) => { for (let i = 0; i < n; i++) { const e = met(`<svg viewBox="0 0 24 24">${JEUX.signes[g]}</svg>`, "pose rien", `width:30px;height:30px;opacity:0;z-index:70;transform:translate(${x - 15 + (i - (n - 1) / 2) * 26}px,${y - 15}px)`); if (calme) { e.remove(); continue; } e.animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, offset: 0.25 }, { opacity: 0, translate: "0 -80px" }], { duration: 1500, delay: i * 130 }).finished.then(() => e.remove()).catch(() => {}); } };
  /* aide : ce que fait le bouton « Indice », quand l'étape en a un ; il s'efface avec une réponse vide */
  const pilule = (t, aide) => { const p = met(`<img class="av" alt="" src="${IU(`${FIL.D.h.i}`)}"><span style="flex:1">${t}</span>${aide ? `<button class="aidez" aria-label="Un indice">${AMPOULE}Indice</button>` : ""}`, "pilule", `left:14px;right:14px;top:${Math.max(62, 62 / S.s)}px;z-index:60`); if (aide) $(".aidez", p).onclick = aide; return (x) => ($("span", p).innerHTML = x); };
  const eauF = () => eau(["#c9edf0", "#7ccad8", "#3a97b4"], ["#000", "#000"]);

  /* ---------- dernier regard : la vieille chambre à retenir, sans chrono ---------- */
  JEUX.regard = {
    nom: "Dernier regard", fond: () => eau(["#e9d3a4", "#dcbf8c", "#a9764f"], ["#000", "#000"]),
    jouer() {
      const moi = partie, vit = () => partie === moi, D = FIL.D, z = Math.max(1.2, (S.H + S.T) / 700), sol = S.H - 176 * z + 52, lum = D.gauche === D.haut ? 262 : 122, bas = S.H - 62;
      const L = -(S.W - 384) / 2 - 1; met(`<div class="abs" style="left:0;top:0;width:${S.W + 2}px;height:${S.H + S.T + S.B + 2}px;overflow:hidden">${PEINT.chambre(D.n, S.W + 2, S.H + S.T + S.B + 2, z, lum - L)}</div>`, "abs rien", `left:${L}px;top:${-S.T}px;width:${S.W + 2}px;height:${S.H + S.T + S.B + 2}px`);
      const [a, b, c] = D.memoire.map((id) => MEUBLES[id]), xa = D.gauche ? 128 : 256, xb = D.gauche ? 298 : 86, x0 = D.haut ? xa : xb, k = Math.min(1.06, S.H / 700), xc = c.g !== "mur" ? x0 : lum > 192 ? 86 : 298; // accroché au mur : à l'écart du hublot
      const T2 = [[a, Math.max((a.w * k) / 2 + 12, Math.min(372 - (a.w * k) / 2, xa)), sol], [b, Math.max((b.w * k) / 2 + 8, Math.min(376 - (b.w * k) / 2, xb)), sol + 6], [c, xc, c.g === "plafond" ? 128 + c.ht * k : 262 * k]];
      PEINT.boite(PEINT.peint(384, 60, 0, sol - 30, (g) => T2.slice(0, 2).forEach(([m, x]) => PEINT.ovale(g, x, 32, m.w * k * 0.46, 7, 0.45)), 1));
      if (c.g === "plafond") met("", "abs rien", `left:${xc - 1}px;top:${-S.T}px;width:2px;height:${132 + S.T}px;background:#6d5f5d`);
      met(img(["z-tapis-t_vagues", "z-tapis-t_rond", "z-tapis-t_corail"][D.n % 3]), "abs rien", `left:42px;top:${sol + 22}px;width:300px`).firstChild.style.width = "100%";
      T2.forEach(([m, x, y]) => { const w = m.w * k, h = m.ht * k, e = met(dessin(m.id), "abs rien", `left:${x - w / 2}px;top:${y - h}px;width:${w}px;height:${h}px`); e.dataset.obj = m.id; });
      /* les coins du viseur */
      const y0 = 124, y1 = S.H - 88, coin = (x, y, s, t) => `M${x} ${y + t * 32}V${y + t * 18}Q${x} ${y} ${x + s * 18} ${y}H${x + s * 32}`, viseur = met(`<svg width="384" height="${S.H}" fill="none" stroke-linecap="round"><path d="${coin(16, y0, 1, 1)}${coin(368, y0, -1, 1)}${coin(16, y1, 1, -1)}${coin(368, y1, -1, -1)}" stroke="#5c3248" stroke-opacity=".28" stroke-width="7" transform="translate(0 2)"/><path d="${coin(16, y0, 1, 1)}${coin(368, y0, -1, 1)}${coin(16, y1, 1, -1)}${coin(368, y1, -1, -1)}" stroke="#fff" stroke-width="5"/></svg>`, "abs rien", "left:0;top:0;z-index:45");
      pilule("« J’emporte une photo de ma chambre.&nbsp;»");
      const Q = habitant(D.h.i, 84); pose(Q, 192, bas - 24); $("img", Q.el).style.transition = "transform .5s"; let prise = false;
      const tour = async () => { for (let i = 0; vit() && !prise; i++) { const x = i % 2 ? 110 : 270; $("img", Q.el).style.transform = `scaleX(${x < Q.x ? -1 : 1})`; await glisse(Q, x, bas - 24 - (i % 3) * 4, 1, 2600, "ease-in-out"); if (calme) return; await attends(500); } }; tour();
      const B = met(`<button class="corail">Prendre la photo</button>`, "", `position:absolute;left:0;right:0;top:${S.H - 72}px;text-align:center;z-index:46`);
      /* clic : un éclair, puis la photo arrive ; c'est la même qui attendra dans la nouvelle maison */
      B.firstChild.onclick = async () => {
        if (prise) return; prise = true; toc(60); B.style.transition = "opacity .2s"; B.style.opacity = 0; B.style.pointerEvents = "none"; viseur.style.opacity = 0;
        const P = met(`<div class="photo">${JEUX.voyage.vieille(D).replace(/ data-obj="[^"]*"/g, "")}<b>Ma vieille chambre</b></div>`, "abs rien", `left:56px;top:${Math.max(118, (S.H - 340) / 2)}px;z-index:70`);
        if (!calme) { const f = met("", "abs rien", `${PLEIN()}background:#fff;z-index:75;opacity:0`); f.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 480, easing: "ease-out" }).finished.then(() => f.remove()).catch(() => {}); P.animate([{ transform: "scale(1.25)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.2,.8,.3,1)" }); }
        signes("coeur", Q.x, Q.y - Q.h, 3); await attends(1500); vit() && FIL.fini();
      };
    },
  };

  /* ---------- les bulles porteuses : deux crochets, des bulles de trois tailles.
     La somme des bulles dit à quelle hauteur le meuble flotte ; les deux côtés pareils, il reste droit ---------- */
  const RB = [0, 16, 22.5, 27.5];
  /* des lots de bulles comptées : la somme de chaque côté, combien de petites, de moyennes et de grandes, et combien d'essais il faut à quelqu'un
     qui les met au hasard (outils/bul2.mjs). Au plus cinq bulles par côté */
  const LOTS = "3 0 1 2 3.9,3 1 0 2 4.1,3 1 2 1 1.6,3 2 0 2 3.9,3 2 1 1 2.1,3 3 1 1 1.6,3 3 2 0 1.8,4 1 2 1 2.1,4 1 3 1 2.4,4 2 1 2 4.5,4 2 2 1 4.9,4 2 3 0 1.5,4 2 4 0 1.5,4 3 0 2 1.7,4 3 2 1 1.4,4 3 3 0 2.6,4 4 0 2 1.8,5 0 3 2 1.8,5 1 3 1 1.5,5 1 4 1 1.6,5 2 1 2 1.8,5 2 2 2 3,5 2 3 1 4.7,5 2 4 0 1.5,5 3 1 2 2.6,5 3 4 0 3.9,5 4 1 2 2,5 4 2 1 1.6,5 5 3 0 1.4,6 0 3 2 3.4,6 0 4 2 4.1,6 1 1 3 1.7,6 1 2 3 4.5,6 1 4 1 2,6 2 1 3 5.1,6 2 2 2 1.5,6 2 3 2 2,6 3 0 3 1.9,6 3 1 3 4.3,6 3 2 2 2.6,6 4 0 3 2.5,6 4 2 2 1.7,6 4 3 1 1.9,6 5 0 3 2.4,7 0 4 2 1.5,7 1 2 3 2.7,7 1 3 3 4.9,7 2 3 2 1.6,7 2 4 2 2,7 3 1 3 1.5,7 3 2 3 3.4,7 3 3 2 3.5,7 3 4 1 1.4,7 4 1 3 2.2".split(",").map((l) => l.split(" ").map(Number));
  /* les façons de faire la somme c avec ces bulles, d'un côté, puis le partage des deux côtés */
  const moities = (n, c) => { const R = []; for (let d = 0; d <= n[3]; d++) for (let b = 0; b <= n[2]; b++) { const a = c - 3 * d - 2 * b; if (a >= 0 && a <= n[1] && a + b + d <= 5) R.push([0, a, b, d]); } return R; };
  const partage = (n, c, d = c) => { for (const g of moities(n, c)) { const [q] = moities(n.map((x, t) => x - g[t]), d); if (q) return [g, q]; } return null; };
  /* poids et étage de chaque meuble : la somme à atteindre est toujours paire, donc on peut l'équilibrer. ef : combien il faut réfléchir (elan, commun.js) */
  const planBulles = (v, n, ef = 1) => {
    const r = hasard(v * 773 + 29); if (ef < 0.16) return [[2, 4], [1, 3], [3, 1], [4, 2]][Math.floor(r() * 4)].slice(0, n).map((e) => ({ e, p: e % 2 ? 1 : 2, t: [1, 2, 3] }));
    const et = (ef > 0.9 ? [[1, 3, 5], [2, 4, 6], [1, 4, 6]] : [[1, 3, 5], [2, 4, 5], [1, 4, 6]])[Math.floor(r() * 3)], L = et.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, n);
    /* un meuble après l'autre, les bulles sont comptées : il faut les partager entre les deux côtés, un peu plus serré à chaque fois */
    if (ef > 0.4) return L.map((e, i) => { const but = 1.4 + (0.55 + 0.45 * i) * ef * 1.15, T = LOTS.filter(([c]) => 2 * c > e && 2 * c - e < 9).map((l) => [Math.abs(l[4] - but) + r() * 0.5, l]).sort((a, b) => a[0] - b[0])[0][1]; return { e, p: 2 * T[0] - e, t: [1, 2, 3].filter((t) => T[t]), n: [0, T[1], T[2], T[3]] }; });
    /* avant ça, le premier meuble a toutes les bulles ; pour les suivants il n'en reste que deux tailles, et le poids change souvent.
       t : les tailles qui permettent la bonne hauteur, sans dépasser cinq bulles par côté */
    const va = (t, c) => { let q = c, k = 0; for (const x of [...t].reverse()) while (q >= x) (q -= x), k++; return !q && k <= 5; };
    return L.map((e, i) => { let p = (e % 2 ? 1 : 2) + (i && r() < 0.65 ? 2 : 0); if (e + p > 10) p -= 2; const c = (e + p) / 2, T = [[1, 3], [1, 2], [2, 3]].filter((t) => va(t, c) && c >= t[1]); return { e, p, t: i && T.length ? T[Math.floor(r() * T.length)] : [1, 2, 3] }; });
  };
  JEUX.bulles = {
    nom: "Les bulles porteuses", fond: eauF, planBulles,
    jouer() {
      const moi = partie, vit = () => partie === moi, D = FIL.D, G = FIL.gros(), PL = planBulles(FIL.v, G.length, FIL.elan), sol = S.H - 156, u = S.H < 680 ? (sol - 196) / 7 : (sol - 195) / 8, XO = 112;
      const dit2 = pilule("", () => (guet.va(), souffle())), dire = (i) => dit2(i < G.length ? TR("Fais monter {x} à sa fenêtre", { x: TR(G[i].n) }) : "Tout est monté !");
      PEINT.port(rangVille(FIL.v), sol + 2);
      const F = G.map((m, i) => ({ y: sol - 6 - PL[i].e * u, h: Math.min(104, u * 2 - 16), m }));
      PEINT.boite(PEINT.maison(D.M.id, F, 214, sol));
      const K = (m) => Math.min(112 / m.w, (u * 2 - 26) / m.ht, 0.9);
      const FE = F.map((f, i) => { const k = K(f.m), w = f.m.w * k, h = f.m.ht * k; const e = met(dessin(f.m.id), "abs rien ombrechinoise", `width:${w}px;height:${h}px;left:${318 - w / 2}px;top:${f.y - h}px`); const l = met("", "abs rien calque", `left:248px;top:${f.y - f.h}px;width:138px;height:${f.h}px;border-radius:26px 26px 3px 3px;box-shadow:0 0 0 5px #ffe38f,0 0 26px 8px rgba(255,227,143,.8)`); return { e, l }; });
      const fleches = met(`<svg viewBox="0 0 60 26" width="60" height="26"><path d="M4 4l9 9-9 9M23 4l9 9-9 9M42 4l9 9-9 9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`, "calque abs", "z-index:30");
      /* meubles : le premier est en place, les autres attendent sur le sable */
      const O = G.map((m, i) => { const o = objet(m, K(m), "pose", "z-index:20;cursor:grab"); o.i = i; o.lift = [0, 0]; o.b = []; return o; });
      const attente = (cur) => O.forEach((o, i) => { if (i > cur) glisse(o, 40 + (i - cur - 1) * 52, S.H - 62 + (i - cur) * 2, 0.4, 500); });
      const cordes = met(`<svg width="384" height="${S.H}" style="overflow:visible"><g stroke="#fff6e4" stroke-width="2.600" fill="none"><path/><path/></g><g fill="#c79a5b" stroke="#7d5a35" stroke-width="2"><circle r="6"/><circle r="6"/></g></svg>`, "abs rien", "z-index:19"), [c1, c2] = cordes.querySelectorAll("path"), [k1, k2] = cordes.querySelectorAll("circle");
      const Q = habitant(D.h.i, 60, 35); pose(Q, 190, sol + 12);
      /* le plateau : trois tailles de bulles, autant qu'on veut */
      const yP = S.H - 54, reserve = PEINT.boite(PEINT.bac(136, S.H - 108, 240, 98), 24, "abs plateau"), gen = [1, 2, 3].map((t) => { const r = RB[t] * 1.16, e = met(PEINT.bulle(), "pose", `width:${r * 2}px;height:${r * 2}px;z-index:26;cursor:grab`), g = { el: e, w: r * 2, h: r * 2, t }; e.dataset.gen = t; g.nb = met("", "abs rien compteb", "z-index:27"); return g; });
      let cur = Math.min(FIL.p?.cur || 0, G.length - 1), h = 0, vh = 0, inc = 0, vi = 0, tir = null, P0 = null, entre = false, t0 = 0, dernier = 0;
      /* ce qui reste dans la réserve, par taille ; sans compte, tant qu'on veut */
      let N = [0, 9, 9, 9]; const compte = () => gen.forEach((g) => { const c = PL[Math.min(cur, PL.length - 1)].n, y = PL[Math.min(cur, PL.length - 1)].t.includes(g.t) && cur < O.length; g.nb.textContent = c && y ? "×" + N[g.t] : ""; g.el.style.opacity = !y ? 0 : c && !N[g.t] ? 0.28 : 1; }), rend = (b) => { if (PL[cur] && PL[cur].n && b.lot === cur) (N[b.t]++, compte()); };
      const outils = () => { const L = PL[Math.min(cur, PL.length - 1)].t; N = PL[Math.min(cur, PL.length - 1)].n ? PL[cur].n.slice() : [0, 9, 9, 9]; gen.forEach((g) => { const j = L.indexOf(g.t); g.el.style.pointerEvents = j < 0 ? "none" : "auto"; if (j >= 0) { const x = 251 + (j - (L.length - 1) / 2) * 70; pose(g, x, yP + g.h / 2); g.nb.style.transform = `translate(${x + g.w / 2 - 8}px,${yP + g.h / 2 - 20}px)`; } }); compte(); };
      /* un coup de main : le partage qui marche, en gardant si possible ce qui est déjà accroché */
      const enMots = (g) => [3, 2, 1].filter((t) => g[t]).map((t) => TR(`${["", "une", "deux", "trois", "quatre", "cinq"][g[t]]} <b>${["", "petite", "moyenne", "grande"][t]}${g[t] > 1 ? "s" : ""}</b>`)).reduce((a, b) => TR("{a} et {b}", { a, b }));
      const souffle = () => {
        if (entre || cur >= O.length || O[cur].bon) return false; const q = PL[cur], c = (q.e + q.p) / 2;
        if (!q.n) { let k = c; const g = [0, 0, 0, 0]; for (const t of [...q.t].reverse()) while (k >= t) (k -= t), g[t]++; return zeni(TR("Essaie {a} de chaque côté.", { a: enMots(g) }), sol - 74, 7000); }
        const [g, d] = partage(q.n, c); zeni(g.join() === d.join() ? TR("Essaie {a} de chaque côté.", { a: enMots(g) }) : TR("D’un côté {a}, de l’autre {b}.", { a: enMots(g), b: enMots(d) }), sol - 96, 9000);
      }, guet = veille(() => (P0 ? false : souffle()), FIL.elan > 0.4 ? 75000 : 26000);
      const base = () => sol - 6 - h * u;
      const crochet = (c, dy = 0) => { const o = O[cur], a = (inc * Math.PI) / 180, dx = (c ? 1 : -1) * o.w * 0.36, cy = -o.h; return [XO + (tir ? tir : 0) + dx * Math.cos(a) - cy * Math.sin(a), base() + dx * Math.sin(a) + cy * Math.cos(a) + dy]; };
      const total = (o) => o.lift[0] + o.lift[1];
      const place = (b) => { const [x, y] = crochet(b.c), j = O[cur].b.filter((q) => q.c === b.c).indexOf(b), [dx, dy] = [[2, 24], [30, 44], [-2, 72], [32, 90], [6, 118]][j]; return [Math.max(b.w / 2 + 2, x + (b.c ? 1 : -1) * dx), y - dy]; };
      /* rien ne s'écrit deux fois ; et au sol, sans bulle, le meuble attend : on ne regarde plus que quinze fois par seconde (batterie) */
      const ecrit = (e, k, v) => { const c = "_" + k; if (e[c] !== v) (e[c] = v), e.setAttribute(k, v); };
      const boucle = (t) => {
        if (!vit()) return; const dt = Math.min(0.04, (t - (dernier || t)) / 1000); dernier = t;
        if (cur < O.length && !entre) {
          const o = O[cur], p = PL[cur], L = total(o), but = Math.max(0, Math.min(7.3, L - p.p)), bi = Math.max(-24, Math.min(24, (o.lift[1] - o.lift[0]) * -8)) * (L ? 1 : 0);
          for (let i = 0; i < 2; i++) { const d = dt / 2; vh += ((but - h) * 5.2 - vh * 3.1) * d; h = Math.max(0, h + vh * d); vi += ((h > 0.05 ? bi : bi * 0.25) - inc) * 16 * d - vi * 4.2 * d; inc += vi * d; }
          if (h <= 0 && vh < 0) vh = 0;
          const onde = calme || h < 0.05 ? 0 : Math.sin(t / 900) * 3;
          o.x = XO + (tir || 0); o.y = base() + onde; o.el.style.transform = `translate(${o.x - o.w / 2}px,${o.y - o.h}px) rotate(${inc}deg)`;
          for (const b of o.b) { if (P0 && P0.b === b) continue; const [x, y] = place(b); b.x += (x - b.x) * Math.min(1, dt * 14); b.y += (y + onde - b.y) * Math.min(1, dt * 14); b.el.style.transform = `translate(${b.x - b.w / 2}px,${b.y - b.h}px)`; }
          [[0, c1, k1], [1, c2, k2]].forEach(([c, e, k]) => { const [x, y] = crochet(c, onde), q = o.b.filter((b) => b.c === c).at(-1); ecrit(k, "cx", x); ecrit(k, "cy", y - 3); ecrit(e, "d", q ? `M${x} ${y - 3}L${q.x} ${q.y - 4}` : ""); });
          const f = PL.findIndex((q, i) => i >= 0 && !F[i].plein && Math.abs(h - q.e) < 0.34), droit = Math.abs(inc) < 3.4, bon = f === cur && droit && Math.abs(vh) < 0.8;
          if (bon !== o.bon) { o.bon = bon; FE[cur].l.classList.toggle("vu", bon); fleches.classList.toggle("vu", bon); fleches.style.transform = `translate(${XO + o.w / 2 + 2}px,${F[cur].y - o.h / 2 - 13}px)`; if (bon && !cur) zeni("Pousse-le <b>dans la fenêtre</b>.", sol - 74); }
          if (f === cur && !droit && L && Math.abs(vh) < 0.2 && t - t0 > 6000) { t0 = t; zeni("Il penche : mets <b>autant de bulles</b> de chaque côté.", sol - 74, 3000); }
        }
        const o = O[cur]; if (o && !entre && !P0 && !o.b.length && h < 0.001 && Math.abs(vh) < 0.001 && Math.abs(inc) < 0.02 && Math.abs(vi) < 0.02) setTimeout(() => requestAnimationFrame(boucle), 60); else requestAnimationFrame(boucle);
      };
      const ote = (b, eclate) => { const o = O[cur]; o.b.splice(o.b.indexOf(b), 1); o.lift[b.c] -= b.t; b.c = -1; if (eclate) { rend(b); calme || b.el.animate([{ scale: 1, opacity: 1 }, { scale: 1.35, opacity: 0 }], { duration: 220 }); setTimeout(() => b.el.remove(), calme ? 0 : 210); } };
      const neuve = (t, x, y) => { const r = RB[t], e = met(PEINT.bulle(), "pose", `width:${r * 2}px;height:${r * 2}px;z-index:28;cursor:pointer`), b = { el: e, w: r * 2, h: r * 2, t, c: -1, x, y, lot: cur }; if (PL[cur].n) N[t]--, compte(); e.dataset.b = 1; e.b = b; pose(b, x, y); return b; };
      const accroche = (b, cote) => { const o = O[cur], c = cote ?? (b.x < o.x ? 0 : 1); if (o.b.filter((q) => q.c === c).length > 4) return false; b.c = c; o.b.push(b); o.lift[c] += b.t; return true; };
      scene.onpointerdown = (e) => {
        if (P0 || entre || cur >= O.length) return; const [x, y] = pt(e), g = y > S.H - 112 && proche(gen.filter((q) => +q.el.style.opacity === 1), x, y, 46), q = !g && e.target.closest("[data-b]") || (!g && O[cur].b.length && (proche(O[cur].b, x, y, 16) || {}).el); zeni("");
        if (g) P0 = { b: neuve(g.t, x, y + 10), x, y, id: e.pointerId, neuf: 1 }; else if (q) P0 = { b: q.b, x, y, id: e.pointerId }; else if (e.target.closest(".pose") === O[cur].el || (Math.abs(x - O[cur].x) < 70 && Math.abs(y - (O[cur].y - O[cur].h / 2)) < 60)) P0 = { m: 1, x, y, id: e.pointerId }; else return;
        scene.setPointerCapture(e.pointerId);
      };
      scene.onpointermove = (e) => { if (!P0 || e.pointerId !== P0.id) return; const [x, y] = pt(e); if (P0.m) { tir = Math.max(-20, Math.min(O[cur].bon ? 160 : 46, x - P0.x)); if (O[cur].bon && tir > 92) rentre(); return; } if (!P0.b) return; if (!P0.va && Math.hypot(x - P0.x, y - P0.y) < 8) return; if (!P0.va) { P0.va = 1; if (P0.b.c >= 0) ote(P0.b); } P0.b.x = x; P0.b.y = y + P0.b.h * 0.3; pose(P0.b, P0.b.x, P0.b.y); };
      scene.onpointerup = scene.onpointercancel = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; const p = P0, [x, y] = pt(e); P0 = null;
        if (p.m) { if (tir > 60 && !O[cur].bon) zeni(Math.abs(inc) > 3.4 ? "Il penche : il ne passera pas." : "Ce n’est pas la <b>bonne hauteur</b>.", sol - 74, 2200); tir = 0; return; }
        const b = p.b; if (!p.va && !p.neuf) return ote(b, 1); // toucher une bulle accrochée la fait éclater
        const o = O[cur], pres = Math.abs(b.x - o.x) < 118 && b.y > o.y - o.h - 190 && b.y < o.y + 40;
        if ((pres && accroche(b)) || (!p.va && accroche(b, o.lift[0] <= o.lift[1] ? 0 : 1))) { calme || b.el.animate([{ scale: 0.8 }, { scale: 1.12 }, { scale: 1 }], { duration: 300 }); return; }
        rend(b); glisse(b, b.x + 10, 120, 1, 1500, "ease-in").then(() => b.el.remove());
      };
      const rentre = async () => {
        entre = true; P0 = null; const o = O[cur], f = F[cur]; f.plein = 1; tir = 0; FE[cur].l.classList.remove("vu"); fleches.classList.remove("vu"); ecrit(c1, "d", ""); ecrit(c2, "d", ""); ecrit(k1, "cx", -99); ecrit(k2, "cx", -99);
        for (const b of o.b) { b.el.style.pointerEvents = "none"; glisse(b, b.x + (Math.random() * 60 - 30), 90, 1, 1300 + Math.random() * 500, "ease-in").then(() => b.el.remove()); }
        o.b = []; o.el.style.pointerEvents = "none"; await glisse(o, 318, f.y, 1, 650); if (!vit()) return; FE[cur].e.style.opacity = 0; toc(o.w); signes("coeur", 318, f.y - o.h, 3); o.el.style.zIndex = 8;
        glisse(Q, 190, f.y - 20, 1, 900).then(() => vit() && glisse(Q, 190, sol + 12, 1, 1500));
        cur++; guet.va(); FIL.note({ cur }); h = vh = inc = vi = 0; dire(cur); await attends(500); if (!vit()) return;
        if (cur >= O.length) { reserve.style.opacity = 0; gen.forEach((g) => { g.el.style.opacity = 0; g.nb.textContent = ""; g.el.style.pointerEvents = "none"; }); await attends(1200); return vit() && FIL.fini(); }
        attente(cur); await glisse(O[cur], XO, sol - 6, 1, 700); entre = false; outils(); if (PL[cur].p !== PL[cur - 1].p) zeni("Celui-ci n’a pas le <b>même poids</b>.", sol - 74, 2600);
      };
      O.forEach((o, i) => { if (i < cur) { pose(o, 318, F[i].y); F[i].plein = 1; FE[i].e.style.opacity = 0; o.el.style.zIndex = 8; o.el.style.pointerEvents = "none"; } else if (i > cur) pose(o, 40 + (i - cur - 1) * 52, S.H - 60 + (i - cur) * 2, 0.4); }); pose(O[cur], XO, sol - 6); outils(); dire(cur); requestAnimationFrame(boucle);
      const lot = PL[0].n && !connait("bulles-n"); if (lot) apprend("bulles-n");
      zeni(lot ? "Nouveau : les bulles sont <b>comptées</b>. Partage-les bien entre les deux côtés." : "Accroche des <b>bulles</b> des deux côtés : plus il y en a, plus il monte. Touche une bulle pour l’éclater.", sol - 210 > 330 ? sol - 96 : sol - 90);
      /* la fenêtre change de taille (PC) : les bulles déjà accrochées le restent */
      JEUX.bulles.garde1 = () => ({ cur, L: cur < O.length ? O[cur].b.map((b) => [b.t, b.c]) : [] }); JEUX.bulles.remet1 = (g) => { if (vit() && g.cur === cur && cur < O.length) g.L.forEach(([t, c]) => accroche(neuve(t, ...crochet(c, -30)), c)); };
      JEUX.bulles.essai = { O, PL, F, u, sol, gen, partage, etat: () => ({ cur, h, inc, vh, entre }), XO };
    },
  };

  /* ---------- le gros canapé : vu de haut ; glisser pour avancer, toucher pour tourner ---------- */
  const FORMES = [[[0, 0], [1, 0]], [[-1, 0], [0, 0], [1, 0]], [[0, 0], [1, 0], [0, 1]]], tourne = ([x, y]) => [-y, x];
  const cases = (f, r) => { let c = FORMES[f]; for (let i = 0; i < r; i++) c = c.map(tourne); return c; };
  const libre = (Z, x, y) => x >= 0 && y >= 0 && x < Z.w && y < Z.h && !Z.m[y * Z.w + x];
  const tient = (Z, x, y, r) => cases(Z.f, r).every(([a, b]) => libre(Z, x + a, y + b));
  // tourner balaie aussi les coins : ils doivent être libres
  const pivote = (Z, x, y, r) => tient(Z, x, y, (r + 1) % 4) && cases(Z.f, r).every(([a, b]) => { const [c, d] = tourne([a, b]); return (!a && !b) || libre(Z, x + a + c, y + b + d); });
  const suites = (Z, [x, y, r]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => tient(Z, x + a, y + b, r)).map(([a, b]) => [x + a, y + b, r]).concat(pivote(Z, x, y, r) ? [[x, y, (r + 1) % 4]] : [], pivote(Z, x, y, (r + 3) % 4) && tient(Z, x, y, (r + 3) % 4) && cases(Z.f, r).every(([a, b]) => { const [c, d] = tourne(tourne(tourne([a, b]))); return (!a && !b) || libre(Z, x + a + c, y + b + d); }) ? [[x, y, (r + 3) % 4]] : []);
  const pareil = (Z, a, b) => { const k = (s) => cases(Z.f, s[2]).map(([x, y]) => (y + s[1]) * 50 + x + s[0]).sort((p, q) => p - q).join(); return k(a) === k(b); };
  const chemin = (Z, s0) => { const vus = new Map([[s0.join(), null]]); let F = [s0]; while (F.length) { const N = []; for (const s of F) { if (pareil(Z, s, Z.but)) { const L = []; let k = s.join(); while (k) { L.unshift(k.split(",").map(Number)); k = vus.get(k); } return L; } for (const n of suites(Z, s)) if (!vus.has(n.join())) { vus.set(n.join(), s.join()); N.push(n); } } F = N; } return null; };
  /* des couloirs tout prêts (outils/canb.mjs) : combien ils font réfléchir (elan, commun.js), la forme du canapé, la largeur et la hauteur, d'où il part, où est son tapis, les murs */
  const COULOIRS = "0.23 1 5 7 160 211 2410301,0.25 0 5 7 160 302 2407248e1,0.28 1 5 7 260 212 4154803,0.31 0 5 7 160 113 2468c804,0.33 2 5 7 250 310 c19008f6,0.38 2 5 7 150 200 1630e0032,0.4 2 5 7 350 300 202003,0.43 0 5 7 360 113 4ca01290,0.48 1 5 7 360 100 2448060,0.58 1 5 7 160 300 4100b4200,0.59 2 5 7 250 310 82984c23,0.64 0 5 7 160 302 20e400e1,0.64 1 5 7 160 113 44800b8,0.67 2 6 8 360 310 4e000e0a4006,0.74 0 5 7 360 211 856407d,0.76 2 5 7 250 213 c0822002,0.85 1 5 7 260 313 1830214,0.87 0 5 7 260 302 72403cc2,0.9 0 6 8 370 313 8417001229f2,0.9 2 6 8 160 300 401308478e2,0.99 1 6 8 170 311 2106cc00174,1.02 1 6 8 270 402 60e05860102,1.08 0 6 8 170 400 2242b4825304,1.08 2 6 8 360 410 80e60ce1029,1.15 1 6 8 170 112 628510026004,1.21 1 6 8 470 400 8c401651c3,1.22 2 5 7 150 113 4330a0024,1.24 1 6 8 170 413 2306b660026,1.28 1 6 8 270 213 6057100268,1.41 2 6 8 260 400 8a1008024048,1.42 2 6 8 260 111 a31846850b1e,1.43 0 6 8 170 200 590c0088f2,1.48 2 6 8 360 311 c01c308058f4,1.5 2 6 8 160 301 420980c58003,1.5 2 6 8 460 410 4030c8210a2,1.53 1 6 8 270 412 5841208037,1.58 0 6 8 470 410 146d209a8030,1.67 1 6 8 170 313 2058204090,1.71 2 6 8 460 101 840b30026010,1.74 1 6 8 470 113 2000e040241,1.76 2 6 8 360 401 42010c306921,1.78 0 6 8 370 110 183bc800e41c,1.78 0 6 8 470 211 6320896a008,1.78 1 6 8 270 210 c08300826006,1.81 1 6 8 470 412 8006420102,1.84 1 6 8 370 210 5018203016,1.86 1 6 8 470 302 2030000a082,1.88 0 6 8 370 300 902199048ce0,1.97 0 6 8 270 101 8591005d4240,2.02 0 6 8 470 112 182024ca01d,2.03 1 6 8 270 300 5210004220,2.1 0 6 8 370 210 483d000a82c,2.14 2 6 8 260 212 c0251493018,2.16 0 6 8 470 101 1e4c023300,2.19 0 6 8 470 412 192034dc04f,2.22 2 6 8 160 311 101824904c01,2.34 0 6 8 370 200 8a400384130,2.37 2 6 8 160 401 96180c11c001,2.67 2 6 8 260 210 6d1804128845,2.86 0 6 8 370 113 1c24141a300".split(",").map((l) => l.split(" "));
  const memoC = {};
  const creeCanape = (v, ef = 1) => {
    if (memoC[v + "-" + ef]) return memoC[v + "-" + ef]; const f = ef < 0.3 ? 0 : v % 3, [, w, h, s, b, m] = COULOIRS.filter((l) => +l[1] === f).map((l) => [Math.abs(l[0] - ef), l]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1])[Math.floor(v / 3) % 3].slice(1), n = (t) => [...t].map(Number);
    const Z = { w: +w, h: +h, f, m: Array.from({ length: w * h }, (_, i) => Math.floor(parseInt(m, 16) / 2 ** i) % 2), s0: n(s), but: n(b) }; Z.L = chemin(Z, Z.s0); return (memoC[v + "-" + ef] = Z);
  };
  JEUX.canape = {
    nom: "Le gros canapé", creeCanape, fond: () => eau(["#d5ece7", "#aed9da", "#8cc7cd"], ["#000", "#000"]),
    jouer() {
      const moi = partie, vit = () => partie === moi, Z = creeCanape(FIL.v, FIL.elan), C = Math.floor(Math.min(68, 348 / Z.w, (S.H - 124 - 100) / Z.h)), X0 = 192 - (Z.w * C) / 2, Y0 = 124 + Math.max(0, (S.H - 124 - 92 - Z.h * C) / 2), W = Z.w * C, H = Z.h * C;
      pilule("Amène le canapé sur son tapis");
      const mur = { theiere: "#efe0c6", phare: "#eab7a8", botte: "#eccb86", arrosoir: "#b5d5d3", tasses: "#efcad0", malle: "#d5c0de", temple: "#e8dcb4", fontaine: "#bfdcd8", sablier: "#e0b9a0", amphore: "#e2b49a", fusee: "#ecc0ba", planete: "#d3c6ea", lune: "#e9d8b6", etoile: "#f0d9a4", soucoupe: "#c3dcd7" }[FIL.D.M.id], B = [];
      for (let y = 0; y < Z.h; y++) for (let x = 0; x < Z.w; x++) if (Z.m[y * Z.w + x]) B.push([x, y]);
      /* ce qui barre le passage : des caisses à la forme du trou, avec un de ses objets dessus */
      const GR = PEINT.groupes(B), salle = PEINT.boite(PEINT.piece(Z.w, Z.h, C, mur, cases(Z.f, Z.but[2]).map(([a, b]) => [Z.but[0] + a, Z.but[1] + b]), GR)); salle.style.left = X0 + "px"; salle.style.top = Y0 + "px";
      const petits = FIL.D.L.concat(["ammonite", "neige", "gramophone", "horloge", "etoile"]).filter((id, i, T3) => id !== "canape" && id !== "lit" && T3.indexOf(id) === i && !MEUBLES[id].rare);
      GR.forEach((L, i) => { const m = MEUBLES[petits[i % petits.length]], cx = L.reduce((t, q) => t + q[0], 0) / L.length, cy = L.reduce((t, q) => t + q[1], 0) / L.length, [x, y] = L.slice().sort((p, q) => Math.hypot(p[0] - cx, p[1] - cy) - Math.hypot(q[0] - cx, q[1] - cy))[0], k = Math.min((C - 24) / m.w, (C - 24) / m.ht); met(dessin(m.id), "abs rien", `left:${X0 + (x + 0.5) * C - (m.w * k) / 2}px;top:${Y0 + (y + 0.5) * C - (m.ht * k) / 2}px;width:${m.w * k}px;height:${m.ht * k}px`); });
      /* le canapé vu de haut, dessiné autour de sa case pivot */
      const sofa = met("", "pose", "width:0;height:0;z-index:10"), O = { el: sofa, w: 0, h: 0 }; sofa.append(PEINT.canape(FORMES[Z.f], C));
      const g0 = FIL.p && FIL.p.s && tient(Z, ...FIL.p.s) && chemin(Z, FIL.p.s) ? FIL.p : null; // une partie d'avant, dans d'autres couloirs, repart de la porte
      let s = (g0 ? g0.s : Z.s0).slice(), a = g0 ? g0.a : 0, P0 = null, fini = false; const H2 = [];
      const met3 = (ms = 150) => (FIL.note({ s, a }), avance(), glisse(O, X0 + (s[0] + 0.5) * C, Y0 + (s[1] + 0.5) * C, 1, ms, "cubic-bezier(.3,.6,.4,1)", a));
      pose(O, X0 + (s[0] + 0.5) * C, Y0 + (s[1] + 0.5) * C, 1, a);
      const cible = met("", "abs rien", `width:${C * 1.9}px;height:${C}px;left:${X0 + (s[0] + 0.5) * C - C * 0.5}px;top:${Y0 + s[1] * C}px`); cible.dataset.obj = "canape";
      const Q = habitant(FIL.D.h.i, 50, 12), suit = () => glisse(Q, Math.max(30, Math.min(354, X0 + (s[0] + 0.5) * C - 6)), Y0 + (s[1] + 0.5) * C + 12, 1, 900); pose(Q, 192, Y0 + H + 30); suit();
      const gagne = async () => { if (!pareil(Z, s, Z.but)) return; fini = true; zeni(""); signes("coeur", X0 + (s[0] + 0.5) * C, Y0 + (s[1] + 0.5) * C, 4); await attends(1300); if (!vit()) return; cible.innerHTML = neuf(dessin("canape")); cible.style.left = X0 + (s[0] + 0.5) * C - C * 0.95 + "px"; cible.style.top = Y0 + s[1] * C + "px"; FIL.fini(); };
      let mieux = Z.L.length; const guet = veille(() => { if (fini || P0) return false; const b = barre.children[1]; calme || b.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 700, iterations: 4 }); zeni("Besoin d’un coup de main ? Touche <b>Indice</b>.", S.H - 134, 4000); }, FIL.elan > 0.4 ? 75000 : 26000), avance = () => { const L = chemin(Z, s); if (L && L.length < mieux) (mieux = L.length), guet.va(); };
      const pas = (dx, dy) => { if (!tient(Z, s[0] + dx, s[1] + dy, s[2])) return false; H2.push([...s, a]); s = [s[0] + dx, s[1] + dy, s[2]]; return true; };
      const tour = () => { const droite = pivote(Z, ...s), r3 = (s[2] + 3) % 4, gauche = !droite && suites(Z, s).some((q) => q[0] === s[0] && q[1] === s[1] && q[2] === r3); if (!droite && !gauche) { calme || sofa.animate([0, 9, -7, 4, 0].map((d) => ({ rotate: d + "deg" })), { duration: 380 }); return zeni("Pas la place de <b>tourner</b> ici.", S.H - 134, 1800); } H2.push([...s, a]); s = [s[0], s[1], droite ? (s[2] + 1) % 4 : r3]; a += droite ? 90 : -90; met3(260); suit(); gagne(); };
      scene.onpointerdown = (e) => { if (P0 || fini || e.target.closest("button")) return; const [x, y] = pt(e); if (!cases(Z.f, s[2]).some(([p, q]) => Math.hypot(X0 + (s[0] + p + 0.5) * C - x, Y0 + (s[1] + q + 0.5) * C - y) < C * 1.15)) return; zeni(""); P0 = { x, y, id: e.pointerId, bouge: 0 }; scene.setPointerCapture(e.pointerId); };
      scene.onpointermove = (e) => { if (!P0 || e.pointerId !== P0.id || fini) return; const [x, y] = pt(e); for (let i = 0; i < 8; i++) { const dx = x - P0.x, dy = y - P0.y, h = Math.abs(dx) >= Math.abs(dy), essais = h ? [[Math.sign(dx), 0, Math.abs(dx)], [0, Math.sign(dy), Math.abs(dy)]] : [[0, Math.sign(dy), Math.abs(dy)], [Math.sign(dx), 0, Math.abs(dx)]]; const q = essais.find(([p, r, d]) => d > C * 0.55 && pas(p, r)); if (!q) { if (Math.hypot(dx, dy) > 12) P0.bouge = 1; break; } P0.bouge = 1; P0.x += q[0] * C; P0.y += q[1] * C; met3(); } };
      scene.onpointerup = scene.onpointercancel = (e) => { if (!P0 || e.pointerId !== P0.id) return; const p = P0; P0 = null; if (fini) return; if (!p.bouge && e.type === "pointerup") return tour(); suit(); gagne(); };
      const barre = met(`<button class="galet">Annuler</button><button class="galet">Indice</button>`, "", `position:absolute;left:0;right:0;top:${S.H - 62}px;display:flex;gap:12px;justify-content:center;z-index:60`);
      barre.children[0].onclick = () => { if (fini || !H2.length) return; const q = H2.pop(); s = q.slice(0, 3); a = q[3]; met3(260); suit(); };
      barre.children[1].onclick = () => { if (fini) return; const L = chemin(Z, s); if (!L || L.length < 2) return; const n = L[1]; if (n[2] !== s[2]) { H2.push([...s, a]); a += (n[2] - s[2] + 4) % 4 === 1 ? 90 : -90; s = n; met3(320); } else { H2.push([...s, a]); s = n; met3(260); } suit(); gagne(); };
      zeni((FIL.E.includes("bulles") ? "Trop gros pour la fenêtre ! Glisse le canapé, <b>touche-le</b> pour le tourner." : "Glisse le canapé pour avancer. <b>Touche-le</b> pour le tourner."), Y0 + H * 0.42, connait("canape") ? 3500 : 0); apprend("canape");
      JEUX.canape.essai = { Z, C, X0, Y0, etat: () => s, chemin: () => chemin(Z, s) };
    },
  };

  /* ---------- les cartons mélangés : ils sont ouverts, on voit ce qui dépasse. Deux cartons pour chacun, posés et échangés comme on veut ;
     tout se vérifie ensemble quand les six sont donnés ---------- */
  const INDICES = [["lum", "La nuit, j’aime garder une lueur."], ["livres", "Je lis jusqu’à tard le soir."], ["mus", "Chez moi, on danse !"], ["plante", "Le matin, j’arrose tout."], ["etoiles", "Le ciel me fait rêver."], ["cinema", "Un film avant de dormir ?"], ["velo", "Je pars toujours en coup de vent."], ["coffre", "Chut, c’est secret."], ["doudou", "J’ai besoin d’un câlin."], ["horloge", "Jamais en retard !"]];
  const DIRE = { lum: ["une lampe", "lampe"], livres: ["des livres", "livres"], mus: ["de la musique", "musique"], plante: ["une plante", "plante"], etoiles: ["une longue-vue", "longue-vue"], cinema: ["un cinéma", "cinéma"], velo: ["un vélo", "vélo"], coffre: ["un coffre", "coffre"], doudou: ["une peluche", "peluche"], horloge: ["une horloge", "horloge"] };
  const NEUTRES = ["table", "banc", "bocal", "sablier", "nuage", "neige", "fusee", "ammonite", "etoile", "kaleidoscope"], TRIOS = (() => { const R = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { const L = [0, 1, 2, 3, 4, 5].filter((x) => x !== a && x !== b); for (let c = 0; c < 4; c++) for (let d = c + 1; d < 4; d++) R.push([[a, b], [L[c], L[d]], L.filter((_, i) => i !== c && i !== d)]); } return R; })(); // les 90 façons de donner deux cartons à chacun
  const majuscule = (t) => t[0].toUpperCase() + t.slice(1), content = (w, L) => w.oui.every((t) => L.includes(t)) && !w.non.some((t) => L.includes(t));
  const dites = (w) => { const [a, b] = w.oui.map((t) => TR(DIRE[t][0])), n = w.non.map((t) => TR(DIRE[t][1]))[0]; return majuscule(TR(b ? (n ? "{a} et {b}, sans {n}." : "{a} et {b}.") : "{a}, mais pas de {n}.", { a, b, n })); };
  /* ef : combien il faut réfléchir (elan, commun.js). On mesure combien de façons « qui ont l'air bonnes », carton par carton, le sont vraiment :
     moins il y en a, plus il faut comparer les habitants entre eux. Même mesure que la boutique */
  const memoT = {};
  const tireCartons = (v, ef = elan(v)) => {
    const cle = v + "-" + ef; if (memoT[cle]) return memoT[cle];
    const D = JEUX.voyage.maison(v), r = hasard(v * 419 + 71), mel = (L) => L.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), H = [D.h, ...mel(HABITANTS.filter((h) => h !== D.h && !(h.ville > 1))).slice(0, 2)], but = Math.min(1, 0.14 / Math.pow(Math.max(ef, 0.01), 1.3)), facile = ef < 0.2;
    const parle = {}; for (const m of Object.values(MEUBLES)) if (!m.rare) for (const t of m.t) if (DIRE[t]) (parle[t] = parle[t] || []).push(m.id);
    let bon = null, prix = 1e9;
    for (let e = 0; e < (facile ? 1 : ef > 1.2 ? 1400 : 420) && prix > 0.06; e++) {
      const P = mel(Object.keys(DIRE)), pool = P.slice(0, facile ? 3 : ef > 1.2 ? 4 + Math.floor(r() * 2) : 3 + Math.floor(r() * (ef > 0.8 ? 3 : 2)));
      const IN = H.map((_, i) => { if (facile) return { oui: [pool[i]], non: [] }; const deux = r() < 0.35 + ef * 0.45, q = mel(pool), oui = q.slice(0, deux ? 2 : 1), non = !deux || r() < Math.min(0.25, ef * 0.25) ? [q[2]] : []; return { oui, non }; });
      if (new Set(IN.map((w) => w.oui.slice().sort() + "/" + w.non)).size < 3) continue;
      const G = []; IN.forEach((w, a) => { const ok = pool.filter((t) => !w.non.includes(t)); for (let k = 0; k < 2; k++) { const t = w.oui[k] || w.oui[0], u = facile || r() < (ef > 1.2 ? 0.08 : 0.3) ? null : mel(ok.filter((x) => x !== t))[0]; G.push({ a, t: u ? [t, u] : [t] }); } });
      const plaus = TRIOS.filter((T3) => T3.every((L, i) => L.every((c) => G[c].t.some((t) => IN[i].oui.includes(t)) && !G[c].t.some((t) => IN[i].non.includes(t))))), vrais = TRIOS.filter((T3) => T3.every((L, i) => content(IN[i], L.flatMap((c) => G[c].t)))).length, p = vrais / Math.max(1, plaus.length), d = Math.abs(Math.log(Math.max(p, 0.001) / but)) + (vrais > 4 ? 0.3 : 0);
      if (d < prix) (prix = d), (bon = { IN, G, p });
    }
    const pris = {}, un = (t) => { const L = parle[t], i = (pris[t] = pris[t] === undefined ? Math.floor(r() * L.length) : pris[t] + 1); return L[i % L.length]; }, N = mel(NEUTRES), G = mel(bon.G.map((g) => ({ a: g.a, t: g.t, L: mel([...g.t.map(un), ...(g.t.length < 2 ? [N.pop()] : [])]) })));
    return (memoT[cle] = { H, IN: bon.IN, G, p: bon.p, mots: bon.IN.map((w) => (facile ? INDICES.find((q) => q[0] === w.oui[0])[1] : dites(w))) });
  };
  JEUX.cartons = {
    nom: "Les cartons mélangés", fond: eauF, tireCartons,
    jouer() {
      const moi = partie, vit = () => partie === moi, { H, IN, G, mots } = tireCartons(FIL.v, FIL.elan), y1 = 122, { CW, CH, CB } = PEINT, bas = 200, pasR = (S.H - y1 - bas) / 3, hR = Math.min(136, pasR - 8), y2 = y1 + (S.H - y1 - bas - pasR * 3) / 2, tP = 40, hP = hR - tP - 12, kP = Math.min(0.8, hP / (CH - 14));
      PEINT.port(rangVille(FIL.v), y1 + 34); const places = [[182, tP, 84, hP], [274, tP, 84, hP]];
      const dit2 = pilule(!FIL.seul && FIL.D.mot || "À qui est chaque carton ?", () => (guet.va(), aide()));
      const R = H.map((h, i) => { const y = y2 + i * pasR; PEINT.boite(PEINT.natte(y, hR, i, places)); const q = habitant(h.i, h.i === "pieuvre" ? 92 : 100, 10); const kh = Math.min(1, (hR - 30) / q.h); pose(q, 74, y + hR - 14, 1); q.el.firstChild.style.cssText += `transform-origin:50% 100%;scale:${kh}`; met(entre2(mots[i]), "veut", `left:128px;top:${y + 6}px;width:236px;height:${tP - 8}px`); return { q, y, i }; });
      const CA = R.flatMap((l) => places.map(([x, t, w, h], k) => ({ l, k, x: x + w / 2, y: l.y + t + h - 9, o: null, e: met("", "casev", `left:${x}px;top:${l.y + t}px;width:${w}px;height:${h}px`) }))), boite = PEINT.carton();
      const dedans = (g) => g.L.map((id, i) => { const m = MEUBLES[id], k = Math.min(48 / m.w, 56 / m.ht, 0.62); return `<div class="abs" style="left:${CW * (i ? 0.72 : 0.29) - (m.w * k) / 2}px;top:${CB + Math.min(20, m.ht * k * 0.36) - m.ht * k}px;width:${m.w * k}px;height:${m.ht * k}px">${dessin(id)}</div>`; }).join("");
      const B = G.map((g, i) => { const o = { el: met(`<div class="corps dansc">${boite(dedans(g))}</div>`, "pose", `width:${CW}px;height:${CH}px;z-index:20;cursor:grab`), w: CW, h: CH, g, i, x0: 70 + (i % 3) * 122, y0: S.H - 106 + Math.floor(i / 3) * 98, c: null }; o.el.dataset.k = i; return o; });
      const vue2 = met(`<div class="dedans"></div>`, "calque", "position:absolute;left:0;top:0;width:0;z-index:50"); let ouvert = null, P0 = null, fini = false;
      const montre = (o) => { ouvert = o; if (!o) return vue2.classList.remove("vu"); vue2.firstChild.innerHTML = neuf(o.g.L.map((id) => { const m = MEUBLES[id], k = Math.min(92 / m.w, 84 / m.ht); return `<div style="width:${m.w * k}px;height:${m.ht * k}px">${dessin(id)}</div>`; }).join("")); vue2.style.transform = `translate(${Math.max(128, Math.min(256, o.x))}px,${Math.max(240, o.y - o.h * o.k - 12)}px)`; vue2.classList.add("vu"); };
      /* où il va : sa place chez quelqu'un, ou le quai ; ce qu'on en garde : la place de chaque carton */
      const note = () => FIL.note({ c: B.map((o) => (o.c ? CA.indexOf(o.c) : -1)) }), va = (o, c, ms = 380) => { if (o.c) o.c.o = null; o.c = c; if (c) c.o = o; o.el.style.zIndex = c ? 18 : 20 + Math.floor(o.i / 3); return ms ? glisse(o, c ? c.x : o.x0, c ? c.y + (CH * (1 - kP)) / 2 : o.y0, c ? kP : 1, ms) : pose(o, c ? c.x : o.x0, c ? c.y + (CH * (1 - kP)) / 2 : o.y0, c ? kP : 1); };
      const chez = (i) => CA.filter((c) => c.l.i === i && c.o).flatMap((c) => c.o.g.t), saute = (l) => calme || l.q.el.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }], { duration: 420, iterations: 2 }), non = (l) => calme || l.q.el.animate([0, -12, 12, -8, 0].map((a) => ({ rotate: a + "deg" })), { duration: 620 });
      const verifie = async () => {
        const reste = B.filter((o) => !o.c).length; if (reste) return dit2(reste === 6 ? "À qui est chaque carton ?" : `Encore ${reste} carton${reste > 1 ? "s" : ""}`);
        const ok = R.map((l) => content(IN[l.i], chez(l.i))), m = ok.filter((x) => !x).length; await attends(420); if (!vit() || P0 || B.some((o) => !o.c)) return;
        if (m) { R.forEach((l) => ok[l.i] || non(l)); dit2(m > 1 ? "Presque ! Échange des cartons" : "Presque ! Un seul n’a pas les siens"); return zeni(m > 1 ? `<b>${m === 3 ? "Les trois" : "Deux"} habitants</b> attendent autre chose. Tu peux échanger leurs cartons.` : "<b>Un habitant</b> attend autre chose. Échange un de ses cartons.", S.H - 176, 4200); }
        fini = true; zeni(""); montre(null); dit2("Chacun a les siens !"); R.forEach((l) => (saute(l), signes("coeur", l.q.x, l.y + hR * 0.4, 3))); await attends(1700); vit() && FIL.fini();
      };
      /* un coup de main : un carton mal placé va chez le sien */
      const aide = () => { if (fini || P0) return false; montre(null); const S2 = TRIOS.filter((T3) => T3.every((L, i) => content(IN[i], L.flatMap((c) => B[c].g.t)))).map((T3) => [T3.reduce((n, L, i) => n + L.filter((c) => B[c].c && B[c].c.l.i === i).length, 0), T3]).sort((a, b) => b[0] - a[0])[0][1], i = S2.findIndex((L, a) => L.some((c) => !B[c].c || B[c].c.l.i !== a)); if (i < 0) return false; const o = B[S2[i].find((c) => !B[c].c || B[c].c.l.i !== i)], d = CA.find((c) => c.l.i === i && !c.o) || CA.find((c) => c.l.i === i && !S2[i].includes(B.indexOf(c.o))), x = d.o, de = o.c; zeni("Celui-ci va <b>chez cet habitant</b>.", S.H - 176, 2600); if (x) { if (de) (de.o = null), (o.c = null); va(x, de && de.l.i !== i ? de : null); } va(o, d, 620); toc(80); note(); verifie(); };
      const guet = veille(() => { if (P0 || fini) return false; if (FIL.elan <= 0.4) return aide(); zeni("Besoin d’un coup de main ? Touche <b>Indice</b>.", S.H - 176, 4000); }, FIL.elan > 0.4 ? 75000 : 32000);
      const cible = (x, y) => { const l = R.find((q) => y > q.y - 4 && y < q.y + pasR - 4); if (!l) return null; const [a, b] = CA.filter((c) => c.l === l); if (x > 166) return Math.abs(x - a.x) < Math.abs(x - b.x) ? a : b; return !a.o || a.o === P0.o ? a : !b.o || b.o === P0.o ? b : a; };
      scene.onpointerdown = (e) => { if (P0 || fini || e.target.closest("button")) return; const [x, y] = pt(e), t = proche(B, x, y, 14); if (!t) return montre(null); P0 = { o: t, x, y, id: e.pointerId }; scene.setPointerCapture(e.pointerId); };
      scene.onpointermove = (e) => { if (!P0 || e.pointerId !== P0.id) return; const [x, y] = pt(e), o = P0.o; if (!P0.va && Math.hypot(x - P0.x, y - P0.y) < 9) return; if (!P0.va) { P0.va = 1; montre(null); zeni(""); o.el.style.zIndex = 40; } const so = estSouris(e); if (so && !P0.d) P0.d = prends1(o, P0.x, P0.y); o.an && o.an.cancel(); so ? pose(o, x + P0.d[0], y + P0.d[1], 1) : pose(o, x, y + auDessus(e), 1); const c = so ? cible(o.x, o.y - o.h / 2) : cible(x, y - 20); CA.forEach((q) => q.e.classList.toggle("vu", q === c)); };
      scene.onpointerup = scene.onpointercancel = (e) => {
        if (!P0 || e.pointerId !== P0.id) return; const { o, va: b } = P0, [x, y] = pt(e), c = b && e.type === "pointerup" ? (estSouris(e) ? cible(o.x, o.y - o.h / 2) : cible(x, y - 20)) : null; P0 = null; CA.forEach((q) => q.e.classList.remove("vu"));
        if (!b) return zeni(""), montre(ouvert === o ? null : o); guet.va();
        if (b && e.type !== "pointerup") return va(o, o.c); if (!c) (va(o, null), note(), verifie()); else { const x2 = c.o, de = o.c; if (x2 && x2 !== o) { o.c && (o.c.o = null); o.c = null; va(x2, de); } va(o, c, 240); toc(80); note(); verifie(); }
      };
      const g0 = FIL.p && Array.isArray(FIL.p.c) && FIL.p.c.length === 6 && new Set(FIL.p.c.filter((i) => i >= 0)).size === FIL.p.c.filter((i) => i >= 0).length ? FIL.p.c : [];
      B.forEach((o, i) => va(o, CA[g0[i]] || null, 0)); if (g0.length) verifie();
      if (!g0.length) zeni("Donne <b>deux cartons</b> à chacun. Touche un carton pour mieux voir dedans.", S.H - 178, 7000); apprend("cartons");
      JEUX.cartons.essai = { B, R, G, CA, hR, IN, reste: () => B.filter((o) => !o.c).length };
    },
  };

  /* ---------- le carton surprise ---------- */
  JEUX.surprise = {
    nom: "La surprise", fond: () => eau(["#2d6f9b", "#1f5482", "#123a66"], ["#000", "#000"]),
    jouer() {
      const moi = partie, vit = () => partie === moi, id = JEUX.voyage.trouvaille(FIL.v), m = MEUBLES[id], M = FIL.D.M, y = S.H - 104, k = Math.min(190 / m.w, 210 / m.ht), g = 158;
      const dit2 = pilule("Tiens, il restait un carton…");
      // la même maison qu'à l'instant, fermée pour la nuit
      const [hx, hy, hk] = JEUX.maison.recul(M), ma = met(`${M.fermee()}<div class="abs" style="width:0;height:0">${M.nuit(0.28)}</div>`, "abs rien", `width:${M.W}px;height:${M.H}px;transform-origin:0 0;transform:translate(${hx}px,${hy}px) scale(${hk})`); ma.dataset.obj = "maison";
      const lueur = met("", "calque", `position:absolute;left:-28px;top:${y - 330}px;width:440px;height:440px;border-radius:50%;background:radial-gradient(circle,rgba(255,231,160,.85),rgba(255,221,140,.3) 45%,transparent 68%)`);
      const o = { el: met(dessin(id), "pose rien", `width:${m.w * k}px;height:${m.ht * k}px;opacity:0;z-index:9`), w: m.w * k, h: m.ht * k }, b = { el: met(`<div class="corps cadeau">${cadeau()}</div>`, "pose", `width:${g}px;height:${(g * 84) / 92}px;cursor:pointer;z-index:10`), w: g, h: (g * 84) / 92 }; pose(o, 192, y - 20, 0.2);
      const Q = habitant(FIL.D.h.i, 78); pose(Q, 66, y - 120);
      let c = -1; pose(b, 192, calme ? y : -20); setTimeout(async () => { if (!vit()) return; await glisse(b, 192, y, 1, 1900, "cubic-bezier(.35,.1,.45,1)"); if (!vit()) return; c = 0; calme || $(".corps", b.el).animate([{ scale: "1 1" }, { scale: "1.07 .9" }, { scale: "1 1" }], { duration: 380 }); zeni("<b>Touche</b> le carton…", 122); }, passage);
      scene.onpointerdown = async (e) => {
        const [x, yy] = pt(e); if (c < 0 || c > 2 || !proche([b], x, yy, 40)) return; c++; zeni(""); calme || $(".corps", b.el).animate([0, -8, 8, -6, 4, 0].map((a) => ({ rotate: a * (0.6 + c * 0.3) + "deg" })), { duration: 520 }); if (c < 3) return signes("etoile", 192, y - 140, c);
        await attends(480); if (!vit()) return; lueur.classList.add("vu"); $(".couv", b.el).classList.add("part"); signes("etoile", 192, y - 150, 6); o.el.style.opacity = 1; await glisse(o, 192, y - 100, 1, 1000, "cubic-bezier(.2,1.1,.4,1)"); if (!vit()) return;
        b.el.style.transition = "opacity .5s"; b.el.style.opacity = 0; glisse(o, 192, y, 1, 900, "cubic-bezier(.4,0,.6,1)"); dit2(TR("{x} ! Trouvaille {a} sur {b}", { x: grand(TR(m.n)), a: (JEUX.voyage.rang(FIL.v) % JEUX.voyage.butin(FIL.v).length) + 1, b: JEUX.voyage.butin(FIL.v).length })); glisse(Q, 60, y - 30, 1, 1200); signes("coeur", 74, y - 110, 3);
        zeni("À placer au <b>prochain déménagement</b> !", 122);
        // on a le temps de la regarder, puis le village apparaît tout seul ; toucher l'écran fait avancer
        let suite = 0; const va = () => { if (suite || !vit()) return; suite = 1; zeni(""); lueur.classList.remove("vu"); o.el.style.transition = "opacity .5s"; o.el.style.opacity = 0; setTimeout(() => vit() && FIL.fini(), 480); }; await attends(1200); if (!vit()) return; scene.onpointerdown = va; await attends(4200); va();
      };
    },
  };
}
