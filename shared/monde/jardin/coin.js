/* Coin jardin (v2091, sa piste 2, choisie le 23 déc. 2026) : l'écran du jardin, à droite de l'aquarium.
   - .cj est posé dans #tank, juste après le bord droit (left: 100 %, un écran de large) : il bouge avec le bassin et la caméra 3D suit,
     donc c'est la même eau, le même sable (couleur lue à l'écran, AQ3.sableVu) et les mêmes poissons (AQ3.jardin).
   - vue.js gère le passage de l'un à l'autre et appelle COINJ.vue(part) à chaque mouvement ; le jardin est « là » à partir de la moitié.
   - 15 places : 3 étages de 5 sur un écran en hauteur, 2 rangs de 8 et 7 sur un écran large (tablette couchée, ordinateur).
   - Toucher une plante = récolter ses bulles, ou voir sa petite carte (pousse, ranger). La tenir un instant puis glisser = la déplacer
     (à la souris, glisser suffit). Un geste rapide passe à l'aquarium, même s'il part d'une plante.
   - Les bulles perlent au bout des feuilles : ni ciseaux ni pastilles par-dessus les plantes.
   Données et règles : jardin.js. */
(() => {
  if (!window.JD || !window.AQVUE) return;
  const J = JD, D = JDD, F = D.F;
  const calme = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const aq = () => $("#app .aqfs"), cj = () => $("#tank > .cj");
  let la = !1, /* au jardin (plus de la moitié) */
    bk = null, tic = 0, M = null, sable = null;
  const nuit = () => {
    const t = $("#tank");
    return !!t && t.dataset.ph === "night";
  };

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
    rangs.forEach((R, i) => {
      const y = W.h - base - ec * (rangs.length - 1 - i);
      Y.push(y);
      R.forEach((q, c) => (P[q] = { x: W.w / 2 + (c - (n[i] - 1) / 2) * pas + dec[i], y, sc: ech[i] * k, i }));
    });
    return { W, P, Y, k, ec };
  }
  let PLAN = null;

  /* ---------- sable et pierres ---------- */
  const mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = (c, a) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(" ")}${a == null ? "" : " / " + a})`;
  function terrain() {
    const { W, Y, k, ec } = PLAN, s = sable || (nuit() ? [46, 79, 115] : [214, 216, 190]), lum = (s[0] * 0.3 + s[1] * 0.59 + s[2] * 0.11) / 210;
    const G0 = 16 * k, L = W.w + G0 + 60, cl = lum > 0.55 ? 0.24 : 0.1;
    const pierre = [[163, 179, 180], [131, 152, 160], [198, 210, 207]].map((c) => mel(c.map((v) => v * Math.min(1.05, 0.3 + lum * 0.75)), s, 0.3)), ombre = mel(s, [10, 24, 44], 0.55);
    let h = "";
    Y.forEach((y, i) => {
      const x0 = G0 + (17 + (Y.length - 1 - i) * 8) * k, t = y - 0.42 * ec - 4, r = D.rng(31 + i * 7);
      const vag = (yy, x1, x2) => {
        let d = `M${F(x1)} ${F(yy)}`;
        for (let x = x1; x < x2; x += 86) d += `q21 ${F(-2 - r() * 4)} 43 0t43 0`;
        return d;
      };
      h += `<svg class="cjt" style="z-index:${i * 100 + 1};left:${-G0}px;width:${F(L)}px" viewBox="0 0 ${F(L)} ${W.h}"><defs>${`<linearGradient id="cjs${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${F(t)}" y2="${F(y + ec * 1.5)}"><stop offset="0" stop-color="${rgb(mel(s, [255, 255, 255], cl))}"/><stop offset=".4" stop-color="${rgb(mel(s, [255, 255, 255], cl * 0.3))}"/><stop offset="1" stop-color="${rgb(s)}" stop-opacity="${i === Y.length - 1 ? 0 : 0.9}"/></linearGradient>`}</defs>` +
        `<path d="M${F(x0 - 14 * k)} ${F(y + ec)}C${F(x0 - 14 * k)} ${F(y + 4)} ${F(x0 - 8 * k)} ${F(t + 10)} ${F(x0 + 34 * k)} ${F(t + 3)}Q${F(L * 0.36)} ${F(t - 7)} ${F(L * 0.6)} ${F(t + 1)}T${F(L)} ${F(t - 3)}V${F(y + ec * 1.5)}H${F(x0 - 14 * k)}Z" fill="url(#cjs${i})"/>` +
        `<path d="${vag(t + ec * 0.24, x0 + 40, L)}${vag(y + ec * 0.42, x0 + 14, L)}" stroke="${rgb(mel(s, [255, 255, 255], 0.55))}" stroke-width="1.5" fill="none" opacity=".45"/></svg>`;
      let p = "";
      for (let x = x0 + 2, j = 0; x < L + 10; j++) {
        const w = (7.5 + r() * 5) * k, u = Math.min(1, (x - x0 + 10) / (60 * k)), yy = y + 5 * k + (1 - u) * 24 * k + (r() - 0.5) * 3.5;
        p += `<ellipse cx="${F(x)}" cy="${F(yy + 3.4 * k)}" rx="${F(w + 1)}" ry="${F(w * 0.6)}" fill="${rgb(ombre)}" opacity=".3"/><ellipse cx="${F(x)}" cy="${F(yy)}" rx="${F(w)}" ry="${F(w * 0.66)}" fill="${rgb(pierre[r() < 0.62 ? 0 : 1])}"/><path d="M${F(x - w * 0.55)} ${F(yy - w * 0.22)}q${F(w * 0.5)} ${F(-w * 0.34)} ${F(w)} 0" stroke="${rgb(pierre[2])}" stroke-width="${F(1.8 * k)}" stroke-linecap="round" fill="none" opacity=".85"/>`;
        x += w * (1.62 + r() * 0.22);
      }
      h += `<svg class="cjt" style="z-index:${i * 100 + 60};left:${-G0}px;width:${F(L)}px" viewBox="0 0 ${F(L)} ${W.h}">${p}</svg>`;
    });
    return h;
  }

  /* ---------- plantes ---------- */
  /* gestes.js : prochain geste proposé, mode en cours (composter, bouquet) et feuille fanée d'une plante */
  const GESTE = { propose: () => null, actif: () => null, toucher: () => !1, fanee: () => !1, feuille: () => "", scene: () => {}, retour: () => !1, partir: () => {}, merci: () => {} };
  const BULP = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><radialGradient id="cjp" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#bdf6ff" stop-opacity=".6"/><stop offset="1" stop-color="#4ab8ff" stop-opacity=".35"/></radialGradient></defs></svg>';
  /* ce qui change le dessin : étape, bulles, nuit ; et la taille, qui grandit doucement dans une étape */
  const cle = (x, t) => [x.e, x.c || "", x.sd, J.etape(x, t), J.nbRec(x, t), nuit() ? 1 : 0, J.cueillie(x, t) ? 1 : 0, GESTE.fanee(x) ? 1 : 0, J.choyee(x, t) ? 1 : 0].join("|");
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
  const trou = (k) => {
    const P = PLAN.P[k], w = 70 * P.sc;
    return `<button class="cjsl" data-a="cjsl" data-v="${k}" aria-label="${T("Planter ici")}" style="left:${F(P.x - w / 2)}px;top:${F(P.y - 34)}px;width:${F(w)}px;height:52px;z-index:${P.i * 100 + 80}"><i></i></button>`;
  };

  /* ---------- rendu ---------- */
  let av = "";
  function rendre(neuve) {
    const t = $("#tank"), a = aq();
    if (!t || !a) return;
    let c = cj();
    if (!c) {
      t.querySelector(".aqm-haze").insertAdjacentHTML("beforebegin", `<div class="cj" role="group" aria-label="${T("Jardin")}"></div>`);
      c = cj();
      av = "";
    }
    PLAN = plan();
    const s = J.lire(), tt = Date.now(), L = J.G(s).p, m = J.mode() !== null;
    c.style.width = PLAN.W.w + "px";
    c.style.height = PLAN.W.h + "px";
    c.dataset.n = nuit() ? 1 : 0;
    const kt = [PLAN.W.w, PLAN.W.h, PLAN.Y[0] | 0, sable, nuit()].join();
    if (kt !== av) {
      av = kt;
      c.querySelectorAll(".cjt").forEach((e) => e.remove());
      c.insertAdjacentHTML("afterbegin", (c.querySelector("#cjp") ? "" : BULP) + terrain());
    }
    c.querySelectorAll(".cjp,.cjsl").forEach((e) => e.remove());
    c.insertAdjacentHTML("beforeend", L.map((x) => noeud(x, tt)).join("") + (m ? PLAN.P.map((p, k) => (L.some((x) => x.k === k) ? "" : trou(k))).join("") : ""));
    c.classList.toggle("pose", m);
    JPV.monter(c);
    if (neuve != null && !calme()) {
      const e = c.querySelector(`.cjp[data-k="${neuve}"] .cjpl`);
      e && e.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.12)", opacity: 1, offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
    }
    GESTE.scene(c, PLAN, s, tt);
    barre();
  }
  /* toutes les 20 s : seulement ce qui a changé */
  function maj() {
    const c = cj();
    if (!c || !PLAN || M) return;
    const t = Date.now();
    if (!!+c.dataset.n !== nuit()) return couleurs();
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
  }
  /* couleur du sable de l'aquarium ouvert, lue dans l'image 3D */
  function couleurs() {
    if (typeof AQ3 !== "undefined" && AQ3.ok && AQ3.sableVu)
      AQ3.sableVu((c) => {
        const d = !sable || c.some((v, i) => Math.abs(v - sable[i]) > 5);
        d && (sable = c);
        (d || !cj() || !!+cj().dataset.n !== nuit()) && rendre();
      });
    else sable = null;
    rendre();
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
    else if (g) (e = "sale"), ({ ic, t1, t2 } = g);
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
    k = [e, t1, t2].join();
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
    o.innerHTML = `<ul><li><span>${J.mini(x.e, Math.max(1, e), x.c)}</span><div><b>${T(J.nomP(x))}</b><small>${etat}</small>${e < 4 ? `<i style="--p:${J.frac(x, t).toFixed(3)}"></i>` : ""}</div><button class="sec" data-a="jdfc" data-v="${x.e}">${T("Fiche")}</button><button data-a="jdrg" data-v="${k}">${T("Ranger")}</button></li></ul>`;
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
  const surGeste = (e) => la && !!e.target.closest(".cjp,.cjm");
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
    if ($("#jdsh:not([hidden])")) return J.fermer(), !0;
    if ($("#aqnm")) return aqNameClose(), !0;
    if (carteK !== null) return carte(), !0;
    if (J.mode() !== null) return J.annuler(), !0;
    if (GESTE.retour()) return !0;
    if (la) return AQVUE.allerJ(0), !0;
    return bk ? bk() : !1;
  };
  function changer(v) {
    la = v;
    const a = aq();
    a && a.classList.toggle("aujardin", v);
    typeof AQ3 !== "undefined" && AQ3.jardin && AQ3.jardin(v);
    clearInterval(tic);
    if (v) {
      if (window.__calmosBack !== retour) (bk = window.__calmosBack), (window.__calmosBack = retour);
      typeof AQSO !== "undefined" && AQSO.ouverte() && AQSO.fermer();
      msg("");
      maj();
      tic = setInterval(() => (cj() ? maj() : clearInterval(tic)), 2e4);
    } else {
      window.__calmosBack === retour && (window.__calmosBack = bk);
      GESTE.partir();
      carte();
      J.annuler(1);
      J.fermer();
      msg("");
    }
  }
  function vue(k) {
    if (!aq()) return;
    if (k > 0 && !cj()) rendre();
    const v = k > 0.5;
    v !== la && changer(v);
  }
  /* pose le jardin à côté du bassin chaque fois que l'aquarium est dessiné */
  function poser(vite) {
    const a = aq();
    if (!a || !$("#tank")) return;
    a.style.setProperty("--cjn", `"${T("Jardin")}"`);
    a.querySelector(".cjbar") || a.querySelector(".aqbar").insertAdjacentHTML("afterend", barreHTML());
    a.classList.toggle("aujardin", la);
    if (vite || la) rendre();
    else setTimeout(() => cj() || rendre(), 250);
    setTimeout(couleurs, 1500);
  }
  const _as = aquaScreen;
  aquaScreen = function () {
    /* l'onglet Bassin ouvre toujours sur l'aquarium */
    const e = AQVUE.etat(), m = (AQVUE.taille()[0] - 1) / 2;
    e.ox > m && (e.ox = m);
    la && changer(!1);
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
    if (!aq()) aquaScreen(), poser(1), AQVUE.allerJ(1, 0);
    else rendre(), AQVUE.allerJ(1);
  }
  setTimeout(
    () =>
      Object.assign(act, {
        jdopen: ouvrir,
        jdaq: () => AQVUE.allerJ(0),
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
  window.COINJ = { vue, sur: surGeste, tient: () => !!(M && M.go) || !!GESTE.tient, rendre, maj, barre, carte, la: () => la, ouvrir, aquarium: () => AQVUE.allerJ(0, 0), GESTE, plan: () => PLAN, nuit, calme, sable: () => sable };
  window.jardinScreen = ouvrir;
  /* choisir l'aquarium déjà ouvert dans la pancarte ramène aussi du jardin à l'aquarium */
  setTimeout(() => {
    const f = act.aqmd;
    act.aqmd = function (v) {
      const r = f.apply(this, arguments);
      la && v === AQMD() && AQVUE.allerJ(0);
      return r;
    };
  }, 0);
  aq() && poser();
})();
