/* Le jardin (v2091, sa piste 2 ; depuis la v2166, dans la coquille que Zeni emporte partout : coquille.js).
   - .cj est posé dans #tank, collé à la vitre, par-dessus le bassin : fond de nacre et sable peints (canvas.cjnc), et une ouverture par où
     l'on voit le vrai aquarium, qui continue de vivre derrière. Le même jardin, le même sable, dans tous les aquariums.
   - aller(1 ou 0) : la plongée et la sortie. .cj reste caché (visible avec .cjla) tant qu'on n'est pas arrivé ; « la » (au jardin) est vrai
     de l'arrivée jusqu'au moment où l'on repart. En mode calme ou si les images ne sont pas prêtes : un simple fondu.
   - 15 places : 3 étages de 5 sur un écran en hauteur, 2 rangs de 8 et 7 sur un écran large (tablette couchée, ordinateur).
   - Toucher une plante = récolter ses bulles, ou voir sa petite carte (pousse, ranger). La tenir un instant puis glisser = la déplacer
     (à la souris, glisser suffit). Glisser ailleurs ne fait rien : on ressort par l'ouverture ou par le bouton Aquarium.
   - Les bulles perlent au bout des feuilles : ni ciseaux ni pastilles par-dessus les plantes.
   Données et règles : jardin.js. */
(() => {
  if (!window.JD || !window.AQVUE || !window.COQ) return;
  const J = JD, D = JDD, F = D.F;
  const calme = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const aq = () => $("#app .aqfs"), cj = () => $("#tank > .cj");
  let la = !1, /* au jardin */
    bk = null, tic = 0, M = null;
  const nuit = () => {
    const t = $("#tank");
    return !!t && t.dataset.ph === "night";
  };

  const sable = () => COQ.SABLE[nuit() ? "n" : "j"];

  /* ---------- places ---------- */
  function plan() {
    const W = AQVUE.fen(), a = aq(), b = a && a.querySelector(".aqbar"), r = b && b.getBoundingClientRect(), ra = a && a.getBoundingClientRect();
    const bas = r && r.height && ra.height ? ((ra.bottom - r.top) / ra.height) * W.h : 165, base = bas + 15, sol = 0.36 * W.h - base, P = [];
    const large = W.w > W.h * 1.15, n = large ? [8, 7] : [5, 5, 5], pas = large ? Math.min(W.w / 8.5, 158) : Math.min(W.w * 0.193, 150);
    const k = large ? Math.max(0.8, Math.min(1.45, pas / 96, W.h / 540)) : Math.max(0.8, Math.min(1.6, pas / 74, W.h / 700));
    const ec = large ? Math.max(40, Math.min(64 * k, sol)) : Math.max(40, Math.min(66 * k, sol / 2));
    /* rangs, du fond vers le devant ; ordre des places d'avant gardé (0 à 4 au fond, 10 à 14 devant) */
    const rangs = large ? [[0, 1, 2, 3, 4, 5, 6, 7], [10, 11, 12, 13, 14, 8, 9]] : [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14]];
    const ech = large ? [0.86, 0.8] : [0.86, 0.72, 0.78], dec = large ? [0, 0] : [0, -8 * k, 3 * k], Y = [];
    const eh = a && a.querySelector(".aqhd"), rh = eh && eh.getBoundingClientRect(), ht = rh && rh.height && ra.height ? ((rh.bottom - ra.top) / ra.height) * W.h : 70; /* sous le haut de l'écran */
    rangs.forEach((R, i) => {
      const y = W.h - base - ec * (rangs.length - 1 - i);
      Y.push(y);
      R.forEach((q, c) => (P[q] = { x: W.w / 2 + (c - (n[i] - 1) / 2) * pas + dec[i], y, sc: ech[i] * k, i }));
    });
    return { W, P, Y, k, ec, ht };
  }
  let PLAN = null;

  /* ---------- le sol (v2190, sa demande : « plus sol que les roches ») ---------- */
  /* Un carré de terre posé dans le sable de la coquille (coquille.js, interieur), en billons comme un potager : un par rang, éclairé en haut,
     plus sombre au creux, et un petit trou bordé de terre remuée à chaque place. Deux étages par rang : la terre (z 1), puis le devant des
     trous (z 60), qui cache le pied des plantes. Il va d'un bord à l'autre de la coquille, même dans la plongée, qui montre
     plus large que l'écran (m : marge dessinée de chaque côté). */
  const mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = (c, a) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(" ")}${a == null ? "" : " / " + a})`;
  /* courbe fermée et souple qui passe entre les points */
  const souple = (L) => {
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = m(L[L.length - 1], L[0]);
    return `M${F(d[0])} ${F(d[1])}` + L.map((p, i) => ((i = m(p, L[(i + 1) % L.length])), `Q${F(p[0])} ${F(p[1])} ${F(i[0])} ${F(i[1])}`)).join("") + "Z";
  };
  /* c, m, f : la terre, claire en haut du billon, moyenne, foncée au creux ; o : ombres et trous ; g : grains clairs ; s : sable au bord */
  const TERRE = {
    j: { c: [184, 143, 108], m: [152, 112, 82], f: [116, 82, 62], o: [62, 40, 32], g: [216, 184, 148], s: [150, 122, 82] },
    n: { c: [82, 84, 134], m: [60, 60, 106], f: [40, 40, 78], o: [18, 18, 44], g: [128, 136, 190], s: [16, 28, 60] },
  };
  const terre = () => TERRE[nuit() ? "n" : "j"];
  function terrain(m = 0) {
    const { W, P, Y, k, ec } = PLAN, C = terre(), n = nuit(), n_ = Y.length, xa = -COQ.geo(PLAN).ex - 30, xb = W.w - xa, vu = (x) => x > -m - 40 * k && x < W.w + m + 40 * k;
    let h = "";
    Y.forEach((y, i) => {
      const r = D.rng(31 + i * 7), R = P.filter((p) => p.i === i), sc = R[0].sc, ht = Math.min(27 * k, ec * 0.46), bas = y + (i === n_ - 1 ? Math.max(ec * 1.9, 100 * k) : ec * 0.8);
/* les grains d'une même couleur font un seul tracé (S), sinon la page porterait mille éléments de plus */
      const trace = () => {
        const S = {};
        return [(x, yy, t, c, o) => {
          const a = F(r() * 60 - 30), e = `${F(t)} ${F(t * 0.62)} ${a} 1 0 `, q = (Math.PI * a) / 180, dx = t * Math.cos(q), dy = t * Math.sin(q);
          vu(x) && (S[(o = `fill="${rgb(c)}" opacity="${o}"`)] = (S[o] || "") + `M${F(x - dx)} ${F(yy - dy)}a${e}${F(2 * dx)} ${F(2 * dy)}a${e}${F(-2 * dx)} ${F(-2 * dy)}Z`);
        }, () => Object.keys(S).map((o) => `<path d="${S[o]}" ${o}/>`).join("")];
      };
      const [grain, grains] = trace(), [devant, devants] = trace();
      /* le haut du billon ondule doucement */
      const ph = r() * 6, crete = (x) => y - ht + (Math.min(9, Math.pow((2 * x) / W.w - 1, 2) * 5) + Math.sin(x / (47 * k) + ph) * 1.6 + Math.sin(x / (17 * k) + ph * 2) * 1.1) * k;
      const X = [];
      for (let x = xa; x < xb; x += (7 + r() * 7) * k) X.push([x, crete(x) + (r() - 0.5) * 3.4 * k]);
      X.push([xb, crete(xb)]);
      const ligne = (dy) => X.map(([x, v], j) => (j ? `Q${F(X[j - 1][0])} ${F(X[j - 1][1] + dy)} ${F((X[j - 1][0] + x) / 2)} ${F((X[j - 1][1] + v) / 2 + dy)}` : `M${F(x)} ${F(v + dy)}`)).join("") + `L${F(xb)} ${F(X[X.length - 1][1] + dy)}`;
      const plein = (dy, b) => ligne(dy) + `V${F(b)}H${F(xa)}Z`;
      /* ombre du billon sur ce qui est derrière lui, puis la terre et son arête éclairée */
      let g = `<path d="${plein(-3 * k, y)}" fill="${rgb(i ? C.o : C.s)}" opacity="${i ? 0.2 : n ? 0.4 : 0.22}"/><path d="${plein(0, bas)}" fill="url(#cjs${i})"/><path d="${ligne(1.4 * k)}" stroke="${rgb(C.g)}" stroke-width="${F(2.2 * k)}" fill="none" opacity="${n ? 0.45 : 0.75}"/>`;
      /* une motte : ombre dessous, dessus éclairé */
      const motte = (x, yy, t, cl) => {
        const L = Array.from({ length: 8 }, (_, j) => ((j = (j / 8) * Math.PI * 2), [x + Math.cos(j) * t * (0.86 + r() * 0.34), yy + Math.sin(j) * t * 0.6 * (0.84 + r() * 0.36)])), d = souple(L);
        return !vu(x) ? "" : `<path d="${d}" fill="${rgb(C.o)}" opacity=".32" transform="translate(${F(t * 0.12)} ${F(t * 0.3)})"/><path d="${d}" fill="${rgb(cl)}"/><path d="M${F(x - t * 0.62)} ${F(yy - t * 0.16)}q${F(t * 0.5)} ${F(-t * 0.42)} ${F(t * 1.12)} ${F(-t * 0.06)}" stroke="${rgb(C.g)}" stroke-width="${F(Math.max(0.9 * k, t * 0.2))}" stroke-linecap="round" fill="none" opacity="${n ? 0.4 : 0.6}"/>`;
      };
      /* la couleur du billon à cette hauteur (u : 0 en haut, 1 au creux) */
      const ton = (u) => (u < 0.42 ? mel(C.c, C.m, u / 0.42) : mel(C.m, C.f, Math.min(1, (u - 0.42) / 0.44)));
      const loin = (x, d) => R.every((p) => Math.abs(p.x - x) > d * p.sc);
      /* mottes sur l'arête, puis dans la terre, loin des trous ; grains partout */
      for (let x = xa; x < xb; x += (16 + r() * 46) * k) g += motte(x, crete(x) + 1.5 * k, (2.6 + r() * 3.4) * k, mel(C.c, C.g, 0.12));
      for (let j = 0, N = Math.round(((xb - xa) / k) * 0.075); j < N; j++) {
        const x = xa + r() * (xb - xa), u = 0.16 + r() * 0.66;
        loin(x, u > 0.7 ? 0 : 36) && (g += motte(x, crete(x) + u * (bas - y + ht) * (i === n_ - 1 ? 0.5 : 1), (2 + r() * 4.2) * k, mel(ton(u), C.c, 0.3)));
      }
      for (let j = 0, N = Math.round(((xb - xa) / k) * 0.34); j < N; j++) {
        const x = xa + r() * (xb - xa), u = r();
        grain(x, crete(x) + 5 * k + u * ec * 0.78, (0.6 + r() * r() * 1.7) * k, j % 3 ? C.o : C.g, j % 3 ? 0.26 : 0.5);
      }
      /* la terre se mêle au sable, au fond */
      if (!i) for (let j = 0; j < ((xb - xa) / k) * 0.06; j++) {
        const x = xa + r() * (xb - xa);
        grain(x, crete(x) - (1 + r() * r() * 9) * k, (0.8 + r() * 1.5) * k, C.m, 0.7);
      }
      let v = "";
      R.forEach((p) => {
        const x = p.x, z = p.sc, b = (25 + r() * 2.5) * z, q = (r() - 0.5) * 4 * z;
        /* terre remuée autour du trou, puis le trou */
        g += `<path d="M${F(x - b)} ${F(y + 2 * z)}C${F(x - b * 0.92)} ${F(y - 6 * z)} ${F(x - b * 0.45 + q)} ${F(y - 10 * z)} ${F(x + q)} ${F(y - 9.4 * z)}S${F(x + b * 0.95)} ${F(y - 5 * z)} ${F(x + b)} ${F(y + 2 * z)}C${F(x + b * 0.86)} ${F(y + 10.5 * z)} ${F(x - b * 0.8)} ${F(y + 11 * z)} ${F(x - b)} ${F(y + 2 * z)}Z" fill="url(#cjb${i})"/>` +
          `<ellipse cx="${F(x)}" cy="${F(y - 1.6 * z)}" rx="${F(b * 0.56)}" ry="${F(5 * z)}" fill="${rgb(C.o)}" opacity="${n ? 0.8 : 0.66}"/><path d="M${F(x - b * 0.56)} ${F(y - 1.4 * z)}a${F(b * 0.56)} ${F(5 * z)} 0 0 0 ${F(b * 1.12)} 0a${F(b * 0.58)} ${F(3.4 * z)} 0 0 1 ${F(-b * 1.12)} 0Z" fill="${rgb(C.m)}" opacity=".8"/>`;
        /* devant : un bourrelet de terre, sur le pied de la plante */
        v += `<path d="M${F(x - b * 0.7)} ${F(y + 3.2 * z)}C${F(x - b * 0.5)} ${F(y - 0.4 * z)} ${F(x - b * 0.24)} ${F(y + 2.6 * z)} ${F(x)} ${F(y + 1.6 * z)}S${F(x + b * 0.5)} ${F(y - 0.2 * z)} ${F(x + b * 0.7)} ${F(y + 3.2 * z)}C${F(x + b * 0.5)} ${F(y + 9 * z)} ${F(x - b * 0.5)} ${F(y + 9 * z)} ${F(x - b * 0.7)} ${F(y + 3.2 * z)}Z" fill="${rgb(mel(C.c, C.m, 0.3))}"/>`;
        for (let j = 0; j < 11; j++) {
          const a = r() * 2 - 1, e = [x + a * b * 0.95, y + (3 + r() * 5.5) * z * (1 - 0.35 * Math.abs(a)), (0.9 + r() * 1.8) * z, j % 3 ? C.g : C.o, j % 3 ? 0.6 : 0.3];
          (Math.abs(a) < 0.6 ? devant : grain)(...e);
        }
      });
      const etage = (z, d) => `<svg class="cjt" style="z-index:${i * 100 + z};left:${F(-m)}px;width:${F(W.w + 2 * m)}px" viewBox="${F(-m)} 0 ${F(W.w + 2 * m)} ${W.h}">${d}</svg>`;
      const deg = (id, y1, y2, L) => `<linearGradient id="${id}${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${F(y1)}" y2="${F(y2)}">${L.map(([u, c, o]) => `<stop offset="${u}" stop-color="${rgb(c)}"${o == null ? "" : ` stop-opacity="${o}"`}/>`).join("")}</linearGradient>`;
      h += etage(1, `<defs>${deg("cjs", y - ht, bas, i === n_ - 1 ? [[0, C.c], [0.26, C.m], [0.42, mel(C.m, C.f, 0.35), 1], [1, C.m, 0]] : [[0, C.c], [0.42, C.m], [0.86, C.f], [1, C.f]])}${deg("cjb", y - 10 * sc, y + 10 * sc, [[0, mel(C.c, C.g, 0.4)], [0.55, C.c], [1, mel(C.c, C.m, 0.7)]])}</defs>${g}${grains()}`) + etage(60, v + devants());
    });
    return h;
  }

  /* ---------- plantes ---------- */
  /* gestes.js : prochain geste proposé, mode en cours (composter, bouquet) et feuille fanée d'une plante */
  const GESTE = { propose: () => null, actif: () => null, toucher: () => !1, fanee: () => !1, feuille: () => "", scene: () => {}, retour: () => !1, partir: () => {}, merci: () => {} };
  const BULP = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><radialGradient id="cjp" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#bdf6ff" stop-opacity=".6"/><stop offset="1" stop-color="#4ab8ff" stop-opacity=".35"/></radialGradient></defs></svg>';
  /* ce qui change le dessin : étape, bulles, nuit ; et la taille, qui grandit doucement dans une étape */
  const cle = (x, t) => [x.e, x.c || "", x.v || "", x.n || 0, x.sd, J.etape(x, t), J.nbRec(x, t), nuit() ? 1 : 0, J.cueillie(x, t) ? 1 : 0, GESTE.fanee(x) ? 1 : 0, J.choyee(x, t) ? 1 : 0].join("|");
  const taille = (x, t) => {
    const e = J.etape(x, t), b = [0, 0.08, 0.3, 0.7, 1][e], h = [0.08, 0.3, 0.7, 1, 1][e];
    return e === 0 || e === 4 ? 1 : 0.82 + 0.18 * Math.min(1, (J.frac(x, t) - b) / (h - b));
  };
  /* la plante : une image (plantes/mouvements.js) ; par-dessus, un petit dessin avec les bulles, la feuille fanée et les éclats */
  const peint = (x, t) => JPV.image(x.e, J.etape(x, t), { pal: J.palette(x), seed: x.sd, nu: J.cueillie(x, t), nuit: nuit(), lumi: x.c === "lumi" });
  function dessus(x, t, im) {
    const z = JPV.z(x.e), tips = im.tips.map((p) => [p[0] * z, p[1] * z]), nr = J.nbRec(x, t);
    let g = "";
    if (GESTE.fanee(x)) g += GESTE.feuille();
    /* exigeante bien soignée : trois petits éclats autour d'elle */
    if (J.choyee(x, t) && tips.length) {
      const O = [...tips].sort((q, r) => q[0] - r[0]);
      g += `<g class="cjch">${[[O[0], -12, 2, 1.6], [O[O.length >> 1], 7, -18, 2], [O[O.length - 1], 13, -5, 1.35]].map(([p, a, b, z], i) => `<path d="M0 -6C.7 -1.500 1.500 -.7 6 0 1.500 .7 .7 1.500 0 6 -.7 1.500 -1.500 .7 -6 0 -1.500 -.7 -.7 -1.500 0 -6Z" transform="translate(${F(p[0] + a)} ${F(p[1] + b)}) scale(${z})" style="animation-delay:${-i * 0.8}s"/>`).join("")}</g>`;
    }
    if (nr) {
      /* 2 ou 3 grosses bulles, bien réparties sur les bouts de la plante */
      const O = [...tips].sort((q, r) => q[0] - r[0]), L = [...new Set((nr > 1 ? [0.5, 0.08, 0.92] : [0.3, 0.8]).map((u) => O[Math.round(u * (O.length - 1))]))].filter(Boolean);
      g += `<g class="cjbs">${L.map(([a, b], i) => `<g class="cjb" style="animation-delay:${-i * 0.5}s"><circle cx="${F(a + 4)}" cy="${F(b - 8)}" r="${F(11 - (i % 2) * 2)}" fill="url(#cjp)" stroke="#fff" stroke-opacity=".9" stroke-width="1.5"/><ellipse cx="${F(a)}" cy="${F(b - 12.5)}" rx="3.2" ry="2.1" fill="#fff"/></g>`).join("")}</g>`;
    }
    return g;
  }
  /* place de l'image et du petit dessin autour du pied (x0, y0), à l'échelle s */
  const cadre = (B, x0, y0, s) => `left:${F(x0 + B[0] * s)}px;top:${F(y0 + B[1] * s)}px;width:${F((B[2] - B[0]) * s)}px;height:${F((B[3] - B[1]) * s)}px;transform-origin:${F(-B[0] * s)}px ${F(-B[1] * s)}px`;
  const place = (x, t) => {
    const P = PLAN.P[x.k], e = J.etape(x, t), ht = Math.max(46, JPV.H(x.e) * [0.25, 0.4, 0.68, 1, 1.05][e]) * P.sc, w = 74 * P.sc;
    return { P, e, ht, w, s: P.sc * taille(x, t), d: `--d:${F((x.e === "laitue" ? 3.1 : 4.4) + (x.k % 5) * 0.6)}s;--b:${x.e === "laitue" ? 4.2 : 2.4}deg` };
  };
  function noeud(x, t) {
    const { P, e, ht, w, s, d } = place(x, t), sp = J.ES[x.e], nr = J.nbRec(x, t), im = peint(x, t), z = JPV.z(x.e) * s, o = dessus(x, t, im);
    const etat = nr ? T("des bulles à récolter") : e >= 4 ? T("en fleur") : T("fleurit dans {t}", { t: J.duree(J.floraison(x) - t) });
    const cad = `${cadre(im.B, w / 2, ht, z)};${d}`;
    return `<div class="cjp${nr ? " rec" : ""}${sp.ca === 2 ? " exi" : ""}" data-id="${x.e}" data-k="${x.k}" data-a="cjp" data-v="${x.k}" data-c="${cle(x, t)}" role="button" tabindex="0" aria-label="${T(J.nomP(x))}, ${etat}" style="left:${F(P.x - w / 2)}px;top:${F(P.y - ht)}px;width:${F(w)}px;height:${F(ht + 9)}px;z-index:${P.i * 100 + 20 + (x.k % 5)}"><i class="cjpl" data-im="${im.k}" style="${cad}"></i>${im.l ? `<i class="cjpl cjlu" data-im="${im.k}" data-lu="1" style="${cad}"></i>` : ""}${o ? `<svg class="cjov" style="left:${F(w / 2)}px;top:${F(ht)}px;width:${F(10 * s)}px;height:${F(10 * s)}px;${d}" viewBox="0 0 10 10">${o}</svg>` : ""}</div>`;
  }
  /* geste et son de la plante touchée ; v : le toucher, pour savoir à quelle hauteur */
  function geste(k, v) {
    const el = cj() && cj().querySelector(`.cjp[data-k="${k}"]`), x = J.G(J.lire()).p.find((q) => q.k === +k);
    if (!el || !x) return;
    const t = Date.now(), { e, ht, w, s, d } = place(x, t), r = el.getBoundingClientRect();
    JPV.geste(el, { e: x.e, et: e, pal: J.palette(x), seed: x.sd, nu: J.cueillie(x, t), nuit: nuit(), lumi: x.c === "lumi", s: JPV.z(x.e) * s, u: v ? Math.max(0, Math.min(1, 1 - (v - r.top) / r.height)) : 0.7, style: `left:${F(w / 2)}px;top:${F(ht)}px;${d}` }, calme());
  }
  /* la nouvelle couleur monte du pied jusqu'aux feuilles, par-dessus l'ancienne (compost) ; vite : simple fondu */
  function peindre(k, ms) {
    const q = () => cj().querySelector(`.cjp[data-k="${k}"]`), a = cj() && q();
    if (!a) return;
    const V = [...a.querySelectorAll("img.cjpl:not(.av)")], bal = (i) => i.getAnimations().find((n) => n.animationName), w = V[0] && bal(V[0]), ct = w && w.currentTime;
    maj();
    const b = q();
    if (!b || b === a || calme() || !ms) return;
    const N = [...b.querySelectorAll("img.cjpl")];
    V.reverse().forEach((i) => (i.classList.add("av"), (i.style.visibility = ""), b.insertBefore(i, b.firstChild)));
    ct != null && [...N, ...V].forEach((i) => !i.classList.contains("cjlu") && bal(i) && (bal(i).currentTime = ct));
    N.forEach((i) => i.animate(ms < 400 ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: "inset(96% -20% 0 -20%)", opacity: 0.5 }, { opacity: 1, offset: 0.3 }, { clipPath: "inset(-10% -20% 0 -20%)" }], { duration: ms, easing: "ease-out" }));
    setTimeout(() => V.forEach((i) => i.remove()), ms);
  }
  const trou = (k) => {
    const P = PLAN.P[k], w = 70 * P.sc;
    return `<button class="cjsl" data-a="cjsl" data-v="${k}" aria-label="${T("Planter ici")}" style="left:${F(P.x - w / 2)}px;top:${F(P.y - 34)}px;width:${F(w)}px;height:52px;z-index:${P.i * 100 + 80}"><i></i></button>`;
  };

  /* ---------- rendu ---------- */
  let av = "";
  const clePlan = (P) => [P.W.w, P.W.h, P.Y[0] | 0, P.ht | 0, nuit()].join();
  function rendre(neuve) {
    const t = $("#tank"), a = aq();
    if (!t || !a) return;
    let c = cj();
    if (!c) {
      t.querySelector(".aqm-haze").insertAdjacentHTML("beforebegin", `<div class="cj" role="group" aria-label="${T("Jardin")}"></div>`);
      c = cj();
      av = "";
      COQ.toileDe(t);
    }
    PLAN = plan();
    const s = J.lire(), tt = Date.now(), L = J.G(s).p, m = J.mode() !== null;
    c.style.width = PLAN.W.w + "px";
    c.style.height = PLAN.W.h + "px";
    c.dataset.n = nuit() ? 1 : 0;
    const kt = clePlan(PLAN);
    if (kt !== av) {
      av = kt;
      c.querySelectorAll(".cjt,.cjnc,.cjtu").forEach((e) => e.remove());
      c.insertAdjacentHTML("afterbegin", (c.querySelector("#cjp") ? "" : BULP) + terrain());
      nacre(c);
    }
    c.querySelectorAll(".cjp,.cjsl").forEach((e) => e.remove());
    c.insertAdjacentHTML("beforeend", L.map((x) => noeud(x, tt)).join("") + (m ? PLAN.P.map((p, k) => (L.some((x) => x.k === k) ? "" : trou(k))).join("") : ""));
    c.classList.toggle("pose", m);
    c.classList.toggle("cjla", la && !COQ.actif());
    JPV.monter(c);
    if (neuve != null && !calme()) {
      const e = c.querySelector(`.cjp[data-k="${neuve}"] .cjpl`);
      e && e.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.12)", opacity: 1, offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
    }
    GESTE.scene(c, PLAN, s, tt);
    barre();
    prevoir();
  }
  /* toutes les 20 s : seulement ce qui a changé */
  function maj() {
    const c = cj();
    if (!c || !PLAN || M) return;
    const t = Date.now();
    if (!!+c.dataset.n !== nuit()) return rendre();
    J.G(J.lire()).p.forEach((x) => {
      const e = c.querySelector(`.cjp[data-k="${x.k}"]`);
      if (!e) return;
      /* elle grandit doucement : la taille change par petits pas, sans refaire l'image */
      const { s, ht, w } = place(x, t), im = peint(x, t);
      if (e.dataset.c !== cle(x, t)) e.outerHTML = noeud(x, t);
      else e.querySelectorAll("img.cjpl").forEach((q) => Object.assign(q.style, Object.fromEntries(cadre(im.B, w / 2, ht, JPV.z(x.e) * s).split(";").map((l) => l.split(":")).map(([a, b]) => [a === "transform-origin" ? "transformOrigin" : a, b]))));
    });
    JPV.monter(c);
    GESTE.scene(c, PLAN, J.lire(), t);
    barre();
    prevoir();
  }
  /* fond de nacre, à la taille de l'écran, et l'ouverture : la toucher ramène à l'aquarium */
  let TI = [];
  function nacre(c) {
    const { w, h } = PLAN.W, n = nuit(), O = COQ.ouverture(PLAN), cv = document.createElement("canvas"), z = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(3.4e6 / (w * h)));
    cv.className = "cjnc";
    cv.width = Math.round(w * z);
    cv.height = Math.round(h * z);
    const g = cv.getContext("2d");
    g.scale(z, z);
    COQ.interieur(g, PLAN, n);
    c.prepend(cv);
    cv.insertAdjacentHTML("afterend", `<button class="cjtu" data-a="jdaq" aria-label="${T("Ressortir dans l’aquarium")}" style="left:${F(O.x - O.rx)}px;top:${F(O.y - O.ry)}px;width:${F(O.rx * 2)}px;height:${F(O.ry * 2)}px"></button>`);
    /* les mêmes étages de sol, en images, pour la toile de la plongée */
    const b = document.createElement("div");
    b.innerHTML = terrain(COQ.geo(PLAN).ex + 14);
    TI = [...b.children].map((e) => {
      const i = new Image(), l = parseFloat(e.style.width);
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(e).replace("<svg ", `<svg width="${l}" height="${h}" `));
      /* bande utile de l'étage (terrain) */
      const y = PLAN.Y[Math.floor(+e.style.zIndex / 100)];
      return [+e.style.zIndex, i, parseFloat(e.style.left), 0, l, h, { y0: y - 0.46 * PLAN.ec - 24, y1: y + Math.max(PLAN.ec * 1.9, 100 * PLAN.k) + 4 }];
    });
  }
  /* le jardin en une image : ce que la plongée fait grandir dans l'ouverture. Faite d'avance, au calme (prevoir), et refaite seulement si une
     plante a changé, pour que la coquille parte dès qu'on touche le bouton */
  let IT = null, IK = "", pv = 0;
  const cleIT = (ex, ey) => [av, ex, ey, ...[...cj().querySelectorAll(".cjp")].map((e) => e.dataset.k + ":" + (e.dataset.c || "").split("|").filter((_, i) => i !== 6 && i < 9).join())].join("/");
  function prevoir(ms = 1500) {
    clearTimeout(pv);
    pv = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => {
      if (!aq() || !cj() || !PLAN || M || COQ.actif() || calme() || document.hidden) return;
      const g = COQ.geo(PLAN);
      photo(g.ex, g.ey);
    }), ms);
  }
  const photo = (ex, ey) => {
    const D = [...TI], k0 = cleIT(ex, ey), I = [...TI.map((t) => t[1]), ...cj().querySelectorAll("img.cjpl")], n = (v) => parseFloat(v) || 0, V = {};
    /* chaque plante, avec de quoi continuer son balancement (coquille.js, vivant) : b, angle ; d, durée ; f, où elle en est ; lu, lueur */
    cj().querySelectorAll(".cjp").forEach((e) => {
      const x = n(e.style.left), y = n(e.style.top), z = +e.style.zIndex;
      e.querySelectorAll("img.cjpl").forEach((i, k) => {
        const s = i.style, lu = i.classList.contains("cjlu"), id = e.dataset.k + "." + k;
        D.push([z + k / 10, i, 0, 0, 0, 0, (V[id] = { id, x: x + n(s.left), y: y + n(s.top), w: n(s.width), h: n(s.height), oy: y + n(s.top) + n(s.transformOrigin.split(" ")[1]), b: lu ? 0 : n(s.getPropertyValue("--b")), d: n(s.getPropertyValue("--d")) * 1e3 || 5e3, lu: lu ? (CLE4.includes(e.dataset.id) ? 4600 : 3400) : 0, f: OU[id] || 0 })]);
      });
    });
    /* mêmes dessins : seulement leur place, leur taille et leur instant à remettre à jour */
    if (IT && IK === k0) return IT.L.forEach((q) => q.id && Object.assign(q, V[q.id])), IT;
    IK = I.every((i) => i.complete) ? k0 : "";
    return (IT = COQ.instantane(PLAN, nuit(), D, ex, ey, IT));
  };
  /* OU : où en est le balancement de chaque plante, en ms, par rapport à l'horloge de la page. Lu juste avant de sortir, remis juste après être
     entré : la toile de la plongée et le vrai jardin bougent ensemble, on ne voit ni arrêt ni saut */
  const CLE4 = ["lotus", "bonsai", "lanterne", "paon"], OU = {}, horloge = () => document.timeline.currentTime || performance.now();
  const balance = (i) => i.getAnimations().find((a) => a.animationName === "cjbal" || a.animationName === "jg-respire");
  function accorder(lire) {
    const c = cj(), t = horloge();
    c && !calme() && c.querySelectorAll(".cjp").forEach((e) => {
      const I = [...e.querySelectorAll("img.cjpl")];
      I.forEach((i, k) => {
        const a = balance(i), id = e.dataset.k + "." + k;
        if (a) lire ? a.currentTime != null && (OU[id] = a.currentTime - t) : (a.currentTime = Math.max(0, t + (OU[id] || 0)));
      });
      if (!lire) [...e.querySelectorAll(":scope > .cjov")].forEach((o) => ((o = balance(o)) && (o.currentTime = Math.max(0, t + (OU[e.dataset.k + ".0"] || 0)))));
    });
  }

  /* ---------- barre du bas du jardin ---------- */
  const B1 = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="22" r="12" fill="url(#cjp)" stroke="#fff" stroke-width="1.5"/><ellipse cx="12.5" cy="16.500" rx="3.400" ry="2.200" fill="#fff" transform="rotate(-32 12.500 16.500)"/><circle cx="30.500" cy="12" r="6.500" fill="url(#cjp)" stroke="#fff" stroke-width="1.300"/><circle cx="32" cy="29" r="4" fill="url(#cjp)" stroke="#fff" stroke-width="1.200"/></svg>';
  function barreHTML() {
    const b = (a, i, n) => `<button class="aqdk" data-a="${a}"><span class="aqob">${i}</span><b>${T(n)}</b></button>`;
    const icb = (document.querySelector('#nav > button[data-v="aqua"] svg') || document.createElement("i")).cloneNode(!0);
    icb.querySelectorAll(".nvc").forEach((e) => e.remove()); // sans le contour blanc de la barre
    const bassin = icb.outerHTML;
    return `<div class="aqbar aqdock cjbar"><div class="aqso cjso" id="cjso" role="group" aria-label="${T("Cette plante")}" hidden></div><div class="aqbac"><button class="aqrep" id="cjb" data-a="cjb"><span class="aqob" id="cjbo"></span><span class="aqtx"><b id="cjbt"></b><small id="cjbs"></small><i class="aqjg"></i></span></button></div>${b("jdpl", AQMER.boutique, "Boutique")}${b("jdiv", AQMER.inventaire, "Inventaire")}${b("jdco", "", "Compost")}${b("jdaq", bassin, "Aquarium")}</div>`;
  }
  function barre() {
    const a = aq(), z = a && a.querySelector("#cjb");
    if (!z) return;
    const s = J.lire(), t = Date.now(), P = J.G(s).p, m = J.mode() !== null, nr = s.r.length, iv = a.querySelector('.cjbar [data-a="jdiv"]');
    /* combien de plantes attendent dans l'inventaire */
    if (iv.dataset.n !== "" + nr) {
      iv.dataset.n = nr;
      iv.querySelector(".aqob").innerHTML = AQMER.inventaire + (nr ? `<em class="cjn">${nr}</em>` : "");
      iv.setAttribute("aria-label", nr ? T("Inventaire : {n}", { n: nr }) : T("Inventaire"));
    }
    const act1 = !m && GESTE.actif(s, t), n = act1 ? 0 : J.aPrendre(s, t), g = act1 || (!n && !m && GESTE.propose(s, t));
    let e = "attente", ic = AQMER.jardin(0), t1, t2, p = 0, k;
    if (m) (e = "sale"), (t1 = T("Annuler")), (t2 = T("la plantation"));
    else if (n) (e = "pret"), (ic = B1), (t1 = T("Récolter")), (t2 = `+${n}\u00a0<i class="aqpb" aria-hidden="true"></i>`);
    else if (g) (e = g.e || "sale"), ({ ic, t1, t2 } = g);
    else if (!P.length) (t1 = T("Ton jardin")), (t2 = T("est à planter"));
    else {
      /* la prochaine chose qui arrive : une fleur, ou des bulles */
      const L = P.map((x) => (J.etape(x, t) < 4 ? [J.floraison(x) - t, "f", J.frac(x, t)] : [4 * 36e5 - (t - Math.max(J.floraison(x), x.b || 0)), "b"])).sort((x, y) => x[0] - y[0])[0];
      t1 = T(L[1] === "f" ? "Prochaine fleur" : "Prochaines bulles");
      t2 = T("dans {t}", { t: J.duree(Math.max(6e4, L[0])) }).replace(/ (?=\d|h|min|j)/g, "\u00a0");
      p = L[1] === "f" ? L[2] : 1 - L[0] / (4 * 36e5);
    }
    act1 && (e = act1.e || "sale");
    z.dataset.e = e;
    z.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    k = [e, t1, t2, (g && g.q) || ""].join();
    if (z.dataset.k !== k) {
      z.dataset.k = k;
      $("#cjbo").innerHTML = ic;
      $("#cjbt").innerHTML = t1;
      $("#cjbs").innerHTML = t2;
      typeof aqFitBarre === "function" && aqFitBarre();
    }
  }
  /* petite carte d'une plante, au même endroit que la carte des soins */
  let carteK = null;
  function carte(k) {
    const o = $("#cjso"), t = Date.now(), x = k != null && J.G(J.lire()).p.find((y) => y.k === k);
    if (!o) return;
    carteK = x ? k : null;
    o.hidden = !x;
    if (!x) return;
    const e = J.etape(x, t), etat = e >= 4 ? T("Prochaines bulles dans {t}", { t: J.duree(Math.max(6e4, 4 * 36e5 - (t - Math.max(J.floraison(x), x.b || 0)))) }) : T("Fleurit dans {t}", { t: J.duree(J.floraison(x) - t) });
    o.innerHTML = `<ul><li><span>${J.mini(x.e, Math.max(1, e), J.palette(x))}</span><div><b>${T(J.nomP(x))}</b><small>${etat}</small>${x.n && !J.rare(x) ? `<small>${T("Couleur rare : {a} composts sur {n}", { a: x.n, n: J.nbCo(x.e) })}</small>` : ""}${e < 4 ? `<i style="--p:${J.frac(x, t).toFixed(3)}"></i>` : ""}</div><button class="sec" data-a="jdfc" data-v="${x.e}">${T("Fiche")}</button><button data-a="jdrg" data-v="${k}">${T("Ranger")}</button></li></ul>`;
    /* dessin cadré sur la plante, petite ou grande */
    const v = o.querySelector("svg"), b = v && v.getBBox();
    b && b.width && v.setAttribute("viewBox", [b.x, b.y, b.width, b.height].map(F).join(" "));
  }

  /* ---------- récolte : les bulles montent jusqu'au compteur ---------- */
  function envol(k, n) {
    const e = cj() && cj().querySelector(`.cjp[data-k="${k}"]`), c = aq() && aq().querySelector(".aqhd .chip");
    if (!e || !c || calme()) return;
    const h = c.getBoundingClientRect();
    e.querySelectorAll(".cjb").forEach((b, i) => {
      const r = b.getBoundingClientRect(), v = document.createElement("i"), dx = (i % 2 ? 1 : -1) * (10 + i * 5), x = r.left + r.width / 2, y = r.top + r.height / 2;
      v.className = "cjv";
      document.body.appendChild(v);
      v.animate([{ transform: `translate(${x}px,${y}px) scale(.8)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y - 74}px) scale(1.15)`, opacity: 1, offset: 0.45 }, { transform: `translate(${h.left + 18}px,${h.top + h.height / 2}px) scale(.7)`, opacity: 0.6 }], { duration: 1150 + i * 120 + n * 30, easing: "ease-in-out", fill: "both" }).onfinish = () => v.remove();
    });
  }
  function recolter(k, plus) {
    const r = J.recolter(k);
    if (!r) return !1;
    carte();
    r.P.forEach((p, i) => envol(p, i));
    try {
      sfx(520, 0.06);
      setTimeout(() => sfx(1046, 0.1), 50);
      setTimeout(() => sfx(1568, 0.12), 120);
      vib([10, 20, 15]);
    } catch (e) {}
    maj();
    setTimeout(() => typeof chip === "function" && chip(), calme() ? 0 : 1100);
    msg("+" + r.g + " 🫧" + (plus ? " · " + T("moitié plus pendant 24 h") : ""));
    return !0;
  }

  /* ---------- déplacer une plante du doigt ---------- */
  const TENIR = 230;
  const sur = (e) => la && e.target.closest(".cjp");
  const lever = () => {
    if (!M || M.go) return;
    M.go = 1;
    carte();
    const c = cj(), k = +M.el.dataset.k;
    typeof AQ3 !== "undefined" && AQ3.lacher && AQ3.lacher();
    c.classList.add("bouge");
    M.el.classList.add("haut");
    c.insertAdjacentHTML("beforeend", PLAN.P.map((p, q) => (q === k ? "" : trou(q))).join(""));
    try {
      vib(14);
      sfx(520, 0.05);
    } catch (e) {}
  };
  const proche = () => {
    const P0 = PLAN.P[+M.el.dataset.k], x = P0.x + M.dx, y = P0.y + M.dy;
    let b = -1, bd = 1e9;
    PLAN.P.forEach((p, k) => {
      const d = Math.hypot(p.x - x, (p.y - y) * 1.3);
      d < bd && ((bd = d), (b = k));
    });
    return bd < 90 * PLAN.k ? b : -1;
  };
  let TY = 0; /* hauteur du dernier toucher */
  document.addEventListener(
    "pointerdown",
    (e) => {
      TY = e.clientY;
      if (M || !(e.target instanceof Element)) return;
      const el = sur(e);
      if (!e.target.closest("#cjso")) carteK !== null && (!el || +el.dataset.k !== carteK) && carte();
      if (!el || J.mode() !== null || GESTE.actif(J.lire(), Date.now()) || (e.pointerType === "mouse" && e.button)) return;
      const r = cj().getBoundingClientRect();
      M = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, go: 0, s: e.pointerType === "mouse", z: r.width / PLAN.W.w || 1 };
      if (!M.s) M.tm = setTimeout(lever, TENIR);
    },
    !0,
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!M || e.pointerId !== M.id) return;
      const dx = e.clientX - M.x0, dy = e.clientY - M.y0;
      if (!M.go) {
        if (Math.hypot(dx, dy) < 7) return;
        if (!M.s) return clearTimeout(M.tm), void (M = null);
        lever();
      }
      M.dx = dx / M.z;
      M.dy = dy / M.z;
      M.el.style.transform = `translate(${M.dx.toFixed(1)}px,${(M.dy - 10).toFixed(1)}px)`;
      const b = proche();
      if (b !== M.b) {
        M.b = b;
        cj().querySelectorAll(".cjsl").forEach((s) => s.classList.toggle("on", +s.dataset.v === b));
      }
    },
    !0,
  );
  const lacher = (e) => {
    if (!M || e.pointerId !== M.id) return;
    const t = M;
    clearTimeout(t.tm);
    M = null;
    if (!t.go) return;
    const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
    addEventListener("click", sw, { capture: !0, once: !0 });
    setTimeout(() => removeEventListener("click", sw, !0), 400);
    cj() && cj().classList.remove("bouge");
    const b = e.type === "pointerup" ? t.b : -1, k = +t.el.dataset.k;
    const ok = b >= 0 && b !== k && J.deplacer(k, b);
    rendre(ok ? b : null);
    ok && sfx(660, 0.12);
  };
  document.addEventListener("pointerup", lacher, !0);
  document.addEventListener("pointercancel", lacher, !0);
  document.addEventListener("contextmenu", (e) => e.target.closest && e.target.closest(".cj") && e.preventDefault());

  /* ---------- arriver, repartir ---------- */
  const retour = () => {
    if (COQ.actif()) return demi(!1), !0; /* pendant la plongée : demi-tour */
    if ($("#jdsh:not([hidden])")) return J.fermer(), !0;
    if ($("#aqnm")) return aqNameClose(), !0;
    if (carteK !== null) return carte(), !0;
    if (J.mode() !== null) return J.annuler(), !0;
    if (GESTE.retour()) return !0;
    if (la) return aller(0), !0;
    return bk ? bk() : !1;
  };
  const prendreRetour = () => window.__calmosBack !== retour && ((bk = window.__calmosBack), (window.__calmosBack = retour)),
    rendreRetour = () => window.__calmosBack === retour && (window.__calmosBack = bk);
  function changer(v) {
    la = v;
    const a = aq();
    a && a.classList.toggle("aujardin", v);
    clearInterval(tic);
    if (v) {
      prendreRetour();
      typeof AQSO !== "undefined" && AQSO.ouverte() && AQSO.fermer();
      msg("");
      maj();
      tic = setInterval(() => (cj() ? maj() : clearInterval(tic)), 2e4);
    } else {
      COQ.actif() || rendreRetour();
      GESTE.partir();
      carte();
      J.annuler(1);
      J.fermer();
      msg("");
    }
  }
  /* ---------- plonger dans la coquille (1), en ressortir (0) ---------- */
  /* la barre et le titre changent tout de suite, avant que la coquille bouge ; « la » et le reste, à l'arrivée */
  const vers = (v) => aq() && aq().classList.toggle("aujardin", v);
  let part = null; /* au départ : ce que la toile ne peint pas (bulles à récolter, algue, visiteur) s'efface au lieu de disparaître d'un coup */
  const montre = (c, o) => c && (part && part.cancel(), (part = null), c.classList.remove("cjpart"), c.classList.toggle("cjla", o));
  const partir = (c) => (c.classList.add("cjpart"), (part = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, easing: "ease-out", fill: "forwards" })));
  function direct(v) {
    if (v && !cj()) rendre();
    changer(v);
    montre(cj(), v);
  }
  function fondu(v) {
    const c = cj();
    direct(!0);
    changer(v);
    c.animate([{ opacity: v ? 0 : 1 }, { opacity: v ? 1 : 0 }], { duration: 260, easing: "ease-in-out" }).onfinish = () => montre(cj(), la);
  }
  /* milieu du bouton Jardin, d'où sort la coquille */
  function bouton() {
    const a = aq(), e = a.querySelector('.aqdock:not(.cjbar) [data-a="jdopen"] .aqob'), r = e && e.getBoundingClientRect(), A = a.getBoundingClientRect(), z = A.width / PLAN.W.w || 1;
    return r && r.width ? { x: (r.left - A.left + r.width / 2) / z, y: (r.top - A.top + r.height / 2) / z } : { x: PLAN.W.w * 0.86, y: PLAN.W.h - 110 };
  }
  let file = 0, tf = 0; /* la coquille se prépare ; heure du dernier fondu */
  /* trajet interrompu : écran redessiné ou quitté */
  const couper = () => (COQ.couper(), part && montre(cj(), la), aq() && aq().classList.remove("cjvoy"));
  const demi = (v) => (vers(v), COQ.sens(v ? 1 : -1));
  function aller(v, vite) {
    const a = aq();
    v = !!v;
    if (!a || !$("#tank") || (v && typeof aqEd !== "undefined" && aqEd)) return;
    if (COQ.actif()) return vite ? (couper(), rendreRetour(), direct(v)) : void demi(v);
    if (la === v || file) return;
    /* déjà posé, au bon endroit : on ne remet à jour que ce qui a changé, et la coquille part plus vite */
    if (!cj() || !PLAN || (v && clePlan(plan()) !== av)) rendre();
    else if (v) maj();
    if (vite || document.hidden) return direct(v);
    /* les deux boutons sont au même endroit : un double toucher ne doit pas faire l'aller-retour */
    if (calme()) return performance.now() - tf < 500 ? void 0 : ((tf = performance.now()), fondu(v));
    const n = nuit(), bt = bouton(); /* mesuré avant de toucher aux classes */
    file = 1;
    a.classList.add("cjvoy");
    /* presque toujours déjà prêt (poser) ; sinon on attend un tout petit peu, et au pire un fondu */
    Promise.race([COQ.preparer(n), new Promise((r) => setTimeout(r, 700))]).then(() => {
      file = 0;
      if (aq() !== a || la === v) return void a.classList.remove("cjvoy");
      if (!COQ.pret()) return a.classList.remove("cjvoy"), fondu(v);
      const c = cj();
      /* tout ce qui refait la page se passe avant le mouvement, ou après */
      v || accorder(1);
      v ? vers(!0) : changer(!1);
      prendreRetour();
      try {
        v ? (sfx(392, 0.09), setTimeout(() => sfx(587, 0.1), 180), setTimeout(() => sfx(784, 0.14), 520)) : (sfx(784, 0.09), setTimeout(() => sfx(523, 0.12), 300));
      } catch (e) {}
      COQ.jouer({
        dans: $("#tank"), W: PLAN.W.w, H: PLAN.W.h, PL: PLAN, n, photo, bt, sens: v ? 1 : -1, p: v ? 0 : 1,
        /* caché avant le premier mouvement, à l'aller comme au retour ; montré seulement une fois arrivé (la v2167 l'oubliait au retour) */
        part: () => (v ? montre(c, !1) : partir(c)),
        fin(b) {
          montre(c, !!b);
          b ? la || changer(!0) : vers(!1);
          b && accorder(0);
          a.classList.remove("cjvoy");
          if (b) return;
          rendreRetour();
          const i = a.querySelector(".cjcq");
          i && i.animate([{ transform: "scale(.4) rotate(-14deg)" }, { transform: "scale(1.22) rotate(7deg)", offset: 0.45 }, { transform: "scale(.94) rotate(-3deg)", offset: 0.72 }, { transform: "none" }], { duration: 460, easing: "ease-out" });
          sfx(1046, 0.08);
        },
      });
    });
  }
  /* pose le jardin, caché, chaque fois que l'aquarium est dessiné */
  function poser(vite) {
    const a = aq();
    if (!a || !$("#tank")) return;
    /* écran redessiné pendant la plongée : on est déjà arrivé */
    if (COQ.actif()) {
      const v = COQ.sens() > 0;
      couper();
      v !== la && changer(v);
      la || rendreRetour();
    }
    a.style.setProperty("--cjn", `"${T("Jardin")}"`);
    a.querySelector(".cjbar") || a.querySelector(".aqbar").insertAdjacentHTML("afterend", barreHTML());
    a.classList.toggle("aujardin", la);
    if (vite || la) rendre();
    else setTimeout(() => cj() || rendre(), 250);
    setTimeout(() => aq() && COQ.preparer(nuit()), 900);
  }
  const _as = aquaScreen;
  aquaScreen = function () {
    /* l'onglet Bassin ouvre toujours sur l'aquarium */
    couper();
    la && changer(!1);
    rendreRetour();
    const r = _as.apply(this, arguments);
    poser();
    return r;
  };
  const _ar = aquaRefresh;
  aquaRefresh = function () {
    const r = _ar.apply(this, arguments);
    M = null;
    poser();
    return r;
  };
  let rs = 0;
  addEventListener("resize", () => (clearTimeout(rs), (rs = setTimeout(() => cj() && rendre(), 120))));
  document.addEventListener("visibilitychange", () => document.hidden || (la && maj()));

  function ouvrir() {
    if (!aq()) aquaScreen(), poser(1), aller(1, 1);
    else aller(1);
  }
  setTimeout(
    () =>
      Object.assign(act, {
        jdopen: ouvrir,
        jdaq: () => aller(0),
        cjp(k) {
          if (J.mode() !== null || GESTE.toucher(+k)) return;
          /* une exigeante aime qu'on la touche : moitié plus de bulles pendant 24 h, dès cette récolte */
          const v = J.visite(k);
          v && GESTE.merci(+k);
          recolter(k, v) || (v ? (maj(), carte(+k), msg(T("{nom} aime ta visite : moitié plus de bulles pendant 24 h.", { nom: T(J.nomP(J.G(J.lire()).p.find((x) => x.k === +k))) }))) : carte(carteK === +k ? null : +k));
          /* après la récolte : elle vient peut-être d'être redessinée */
          geste(k, TY);
        },
        cjsl: (k) => J.planter(k),
        cjb() {
          if (J.mode() !== null) return J.annuler();
          const s = J.lire();
          const o = GESTE.actif(s, Date.now());
          if (o) return act[o.a](o.v);
          if (recolter("tout")) return;
          const g = GESTE.propose(s, Date.now());
          if (g) return act[g.a](g.v);
          /* jardin vide : une plante attend peut-être déjà dans l'inventaire */
          J.G(s).p.length || (s.r.length ? act.jdiv() : act.jdpl());
        },
        jdrg(k) {
          carte();
          J.ranger(k);
        },
      }),
    0,
  );
  window.COINJ = { peindre, geste, B1, rendre, maj, barre, carte, la: () => la, ouvrir, aller, GESTE, plan: () => PLAN, nuit, calme, sable, terre: () => terre().m };
  window.jardinScreen = ouvrir;
  /* choisir l'aquarium déjà ouvert dans la pancarte ramène aussi du jardin à l'aquarium */
  setTimeout(() => {
    const f = act.aqmd;
    act.aqmd = function (v) {
      const r = f.apply(this, arguments);
      la && v === AQMD() && aller(0);
      return r;
    };
  }, 0);
  aq() && poser();
})();
