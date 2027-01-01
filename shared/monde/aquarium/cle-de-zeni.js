/* La clé de Zeni (v2069, demandé ; maquette validée le 22 déc. 2026) : les 60 paliers de l'aquarium en un chemin, gratuit à
   gauche, avec la clé à droite. Pas de date limite. Ouvert par le bouton du palier en haut de l'aquarium (act.aqxpt).
   - Gratuit : poisson, un décor sur deux (tableau CHEMIN de niveaux-xp.js), bouteille, aquariums,
     décors spéciaux et objets de Zeni. Avec la clé : l'autre décor (à acheter en bulles), des bulles (tableau BUL : environ
     8 % de l'XP de chaque dizaine de paliers, soit 4 945 ; v2285), et des pièces pour habiller Zeni (par = "passe" dans zeni-joueur.js ; but 1 = dès l'achat).
   - Plantes du jardin (v2096, demandé) : les 20 plantes gratuites à leur palier (JD.ESP, pa), côté gratuit ; quatre plantes de la
     clé (cle: 1 dans JD.ESP) aux paliers 10, 20, 30 et 40, à acheter en bulles dans la boutique du jardin (kind « j »).
   - Règle (la sienne) : un décor passé dans la clé et déjà acheté reste au joueur, copies comprises ; pas acheté = il faut la clé,
     même si le palier était atteint. faut(x) le dit à la boutique (boutique-v2.js) et à aqBuy (plus bas).
   - pk:cle_zeni = 1 : la clé est au joueur (confirmée par le serveur comme les packs, voir boutique/achats.js) ; cle:nv = dernier
     palier dont les bulles ont été données (synchronisé, KXT), donc jamais données deux fois.
   - En vente depuis la v2070 (produit pack_cle_zeni, PACKS.cle_zeni des functions, lifePacks de native/calmos-native.js).
     Dans l'artifact, la clé se prend et se rend pour essayer.
   - ACHATS_OUVERTS faux (boutique/produits.js) : sans la clé, plus rien d'elle ne se voit (cachee). Le chemin garde son côté gratuit
     sur toute la largeur (.clz.seul) ; une clé payée qui attend garde son bouton « Vérifier mon achat ».
   Dessins : cle-dessins.js. Styles : cle-de-zeni.css. */
const CLEZ = (() => {
  const PRIX = "7,49 $",
    /* prix de lancement (demandé) : du 22 déc. 2026 au 31 janvier 2027 inclus, heure de Toronto. Même date dans functions/index.js
       (Stripe) ; dans l'app Android, c'est l'offre datée de la Play Console, et le prix affiché est celui de Google. */
    LANCE = "4,99 $",
    FIN = Date.UTC(2027, 1, 1, 5),
    NMAX = AQPAL.length,
    D = CLEZD,
    MONDES = ["Lagon", "Atlantide", "Sakura", "Grotte abyssale", "Grand récif", "Aquarium des étoiles"],
    OUV = ["Atlantide", "Sakura", "Grotte abyssale", "Grand récif", "Aquarium des étoiles", "Mangrove"];
  const calme = () => document.body.classList.contains("calm");
  const essai = () => true === window.__artf;
  const aLui = () => UNL() || !!st.get("pk:cle_zeni", 0);
  const cachee = () => !ACHATS_OUVERTS && !aLui();
  const nb = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const mo = (L) => Math.min(5, Math.floor((L - 1) / 10));
  const deco = (id) => DECO.find((d) => d.id === id);

  /* ---------- ce que donne chaque palier ---------- */
  /* par dizaine de paliers : [palier ordinaire, palier en 5, palier en 10] */
  const BUL = [[10, 25, 75], [20, 50, 150], [35, 75, 250], [50, 100, 350], [75, 150, 500], [100, 200, 700]];
  const bulles = (L) => BUL[mo(L)][L % 10 ? (L % 5 ? 0 : 1) : 2];
  const total = (L) => {
    let s = 0;
    for (let l = 1; l <= L; l++) s += bulles(l);
    return s;
  };
  /* [gratuit, avec la clé] à chaque palier : tableau CHEMIN de niveaux-xp.js, rangé par lui (v2072) */
  let CLES = null;
  const paires = () => {
    CLES || (CLES = new Set(AQXP.CHEMIN.map((p) => p[1])));
    return AQXP.CHEMIN;
  };
  const deLaCle = (id) => (paires(), CLES.has(id));
  const aDeco = (id) => {
    try {
      if (void 0 !== aqRead().d[id]) return true;
    } catch (x) {}
    return AQXP.possede(id);
  };
  /* plantes du jardin : celles d'un côté du chemin à ce palier ; déjà eue = elle reste au joueur */
  const plantes = (L, cle) => (window.JD ? JD.ESP.filter((x) => x.pa === L && !!x.cle === cle).map((x) => ({ k: "j", id: x.e, n: x.n })) : []);
  const plCle = () => (window.JD ? JD.ESP.filter((x) => x.cle) : []);
  const deja = (x) => ("d" === x.k ? aDeco(x.id) : "j" === x.k && JD.eue(x.id));
  const faut = (id) => deLaCle(id) && !aLui() && !aDeco(id);
  const BT = [["v", "verte"], ["b", "bleue"], ["m", "violette"], ["o", "doree"]];
  const bout = (L) => (L >= 50 && L % 10 === 0 ? 3 : L % 10 ? (L % 5 ? 0 : 1) : 2);
  const DON = {};
  function donnees(L) {
    if (DON[L]) return DON[L];
    const F = FISH.find((f) => f.id === AQPAL[L - 1]),
      [g, p] = paires()[L - 1].map(deco),
      z = ZJ.LISTE.filter((x) => x.but === L),
      bt = "undefined" != typeof CT && CT.visible() && window.CTART && CTART["bouteille-" + BT[bout(L)][1] + "-mer"];
    return (DON[L] = {
      g: [
        F && { k: "f", id: F.id, n: (AQGRP[F.id] || F).n },
        g && { k: "d", id: g.id, n: g.n },
        ...plantes(L, false),
        bt && { k: "t", id: BT[bout(L)][1], n: "Bouteille " + BT[bout(L)][1].replace("doree", "dorée") },
        ...z.filter((x) => "aqua" === x.cle && ZJ.sorti(x)).map((x) => ({ k: "z", id: x.id, n: x.n })),
        ...DECO.filter((d) => d.spe === L).map((d) => ({ k: "x", id: d.id, n: d.n })),
        L % 10 ? null : { k: "a", id: "bcdefh"[L / 10 - 1], n: OUV[L / 10 - 1] },
      ].filter(Boolean),
      p: [p && { k: "d", id: p.id, n: p.n }, ...plantes(L, true), { k: "b", id: bulles(L), n: bulles(L) + " bulles" }, ...z.filter((x) => "passe" === x.par).map((x) => ({ k: "z", id: x.id, n: x.n }))].filter(Boolean),
    });
  }

  /* ---------- images : les dessins de l'app en <img> (rien ne s'anime, et le défilement reste fluide) ---------- */
  const IMG = {},
    BRU = {};
  /* le dessin lui-même, sans variables de couleur ; erreur s'il n'existe pas */
  const brut = (cle, f) => {
    if (BRU[cle]) return BRU[cle];
    const d = document.createElement("div");
    d.innerHTML = f();
    const e = d.querySelector("svg");
    e.querySelectorAll('[fill*="var("],[stroke*="var("]').forEach((x) => ["fill", "stroke"].forEach((a) => /var\(/.test(x.getAttribute(a) || "") && x.setAttribute(a, "#888")));
    const w = (e.getAttribute("viewBox") || "0 0 100 100").split(/[\s,]+/);
    (e.setAttribute("width", 3 * w[2]), e.setAttribute("height", 3 * w[3]), e.removeAttribute("style"));
    return (BRU[cle] = e);
  };
  const uri = (cle, f) => {
    if (IMG[cle]) return IMG[cle];
    let s = "";
    try {
      s = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(brut(cle, f)));
    } catch (x) {}
    return (IMG[cle] = s);
  };
  const zeni = (l, vb, pose, cle) => {
    let s = ZJ.h(qzGuy0(pose || ""), { look: Object.assign(ZJ.propre(null), l) });
    if (cle) {
      const i = s.indexOf('<circle cx="17.6" cy="-27"');
      i > 0 && (s = s.slice(0, i) + `<g transform="translate(17.6 -27) rotate(14)"><circle cy="-14" r="14" fill="#fff3c0" opacity=".25"/>${D.corps}</g>` + s.slice(i));
    }
    return s.replace(/viewBox="[^"]+"/, `viewBox="${vb}"`).replace(/<path class="qzsp[\s\S]*?\/>/g, "");
  };
  const dess = (x) => {
    if ("f" === x.k) return AQGRP[x.id] ? aqGrSVG(AQGRP[x.id]) : fishSVG(FISH.find((f) => f.id === x.id));
    if ("t" === x.k) return CTART["bouteille-" + x.id + "-mer"];
    if ("b" === x.k) return D.seau(+x.id);
    if ("j" === x.k) {
      /* cadre serré, sans la lueur de nuit, pour les plantes de la clé : elles sont les vedettes de leur palier */
      const B = { lotus: [-70, -109, 71, 8], bonsai: [-60, -108, 62, 9], lanterne: [-63, -130, 64, 8], paon: [-110, -157, 107, 16] }[x.id] || JPV.boite(x.id, 4);
      return `<svg viewBox="${B[0]} ${B[1]} ${B[2] - B[0]} ${B[3] - B[1]}">${JPL.dessin(x.id, 4, { seed: 77 })}</svg>`;
    }
    if ("z" === x.k) {
      const o = ZJ.de(x.id);
      /* cadre élargi pour les grandes pièces (capes, objets tenus) ; même forme que les autres */
      const b = ZJ.boite(ZJ.propre({ [o.k]: o.v }), [-32, -70, 32, 2]),
        w = Math.max(b[2] - b[0], ((b[3] - b[1]) * 64) / 72);
      return zeni({ [o.k]: o.v }, `${((b[0] + b[2] - w) / 2).toFixed(1)} ${(b[3] - (w * 72) / 64).toFixed(1)} ${w.toFixed(1)} ${((w * 72) / 64).toFixed(1)}`);
    }
    const d = deco(x.id);
    return `<svg viewBox="${d.vb || "0 0 100 100"}">${d.svg}</svg>`;
  };
  const src = (x) => uri(x.k + ":" + x.id, () => dess(x));
  const VG = {};
  const vig = (v) => {
    try {
      return VG[v] || (VG[v] = AQMES.vignette(v).toDataURL("image/jpeg", 0.8));
    } catch (x) {
      return "";
    }
  };
  /* fond d'un monde, en hauteur (décor peint de l'aquarium) */
  const FD = {};
  const fond = (i, large) => {
    if (large && innerWidth > innerHeight) return `url(${vig("abcdef"[i])})`;
    if (!FD[i]) {
      try {
        FD[i] = AQMES.vignette("abcdef"[i], 440, 830).toDataURL("image/jpeg", 0.84);
      } catch (x) {
        FD[i] = "";
      }
    }
    return FD[i] ? `url(${FD[i]})` : "none";
  };
  const art = (x) => ("b" === x.k ? D.seau(x.id) : `<img ${"a" === x.k ? 'class="aq" ' : ""}alt="" src="${"a" === x.k ? vig(x.id) : src(x)}">`);

  /* ---------- le chemin : que des photos (cle-photos.js), pour que rien ne manque quand il défile vite ---------- */
  /* une image du chemin : q = le dessin (« d:phare », « soc »…), b = sa boîte (côté, genre, « 2 » avec une tenue, « ! » sous cloche) */
  const pho = (q, b) => `<img class="ph" alt="" decoding="sync" data-p="${q}|${b || q}">`;
  const coq = (L, k) => D.coq(L, k).replace(/<svg[\s\S]*<\/svg>/, `<i class="clz-q">${pho("coq-" + k)}</i>`);
  /* marge m (la même que --m dans cle-de-zeni.css), ombre [décalage, flou, opacité, couleur] */
  const COQ = { m: 8, hors: 1, ombre: [1, 2, 0.35, "#00143c"] },
    BO = {
      soc: { m: 2, hors: 1, fit: "tout" },
      clo: { m: 2, hors: 1, fit: "tout" },
      gal: { m: 28, hors: 1, fit: "tout" },
      cad: { m: 18, hors: 1, ombre: [3, 5, 0.8, "#021a2e"] },
      ico: { m: 2, hors: 1 },
      "coq-f": COQ,
      "coq-i": COQ,
      "coq-v": COQ,
    };
  /* galet du côté gratuit : l'ovale et ses deux ombres, à la taille de la boîte */
  const gal = (l, h) => {
    const o = (y, r) => `<ellipse cx="50" cy="${h / 2 + y}" rx="50" ry="${h / 2}" ${r}/>`;
    return `<svg viewBox="0 0 100 ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a6efe9"/><stop offset="1" stop-color="#4fb9c4"/></linearGradient><filter id="f" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="${600 / l} 6"/></filter></defs>${o(10, 'fill="#042036" fill-opacity=".4" filter="url(#f)"')}${o(6, 'fill="#2a7f93"')}${o(0, 'fill="url(#g)"')}</svg>`;
  };
  const compo = (c) => {
    const [q, b] = c.split("|"),
      t = P.tb[b],
      f = { soc: () => D.soc, clo: () => D.clo, cad: () => D.cad, ico: D.ico, gal: () => gal(t.l, t.h) }[q] || (/^coq-/.test(q) ? () => D.coq("", q[4]) : () => dess({ k: q[0], id: q.slice(2) }));
    return { e: brut("gal" === q ? "gal" + t.l + "x" + t.h : q, f), l: t.l, h: t.h, ...(BO[b] || { m: 8, ombre: [2, 2, 0.4], fit: "p" === b[0] || "j" === b[2] ? "bas" : "", teinte: b.endsWith("!") }) };
  };
  const DES = {};
  const cleP = (c) => {
    const t = P.tb[c.split("|")[1]];
    return `${c}@${t.l}x${t.h}@${window.devicePixelRatio || 1}`;
  };
  const poser = (c, a) => P && a && (P.im.get(c) || []).forEach((i) => (i.src = a));
  /* une rangée approche avant que ses photos soient prêtes : ses dessins, comme avant */
  const garnir = (l) =>
    l.querySelectorAll("img.ph:not([src])").forEach((i) => {
      const k = cleP(i.dataset.p);
      try {
        i.src = CLEZP.photo(k) || DES[k] || (DES[k] = CLEZP.adresse(compo(i.dataset.p)));
      } catch (x) {}
    });
  /* tout le chemin en photos, en partant du palier du joueur ; gardées jusqu'à la fermeture de l'app */
  function photos(N) {
    const o = P.o,
      dem = (c, tot) => {
        const k = cleP(c),
          a = CLEZP.photo(k);
        a ? poser(c, a) : CLEZP.demande(k, () => compo(c), (u) => (poser(c, u), delete DES[k]), { tot });
      };
    CLEZP.vider();
    P.im.forEach((t, c) => t.length > 5 && dem(c, 1));
    P.rg
      .slice()
      .sort((a, b) => Math.abs(a.dataset.li - N) - Math.abs(b.dataset.li - N))
      .forEach((l, i) => {
        new Set([...l.querySelectorAll("img.ph")].map((x) => x.dataset.p)).forEach((c) => dem(c));
        /* les fonds des autres mondes, avant d'y arriver */
        9 === i && MONDES.forEach((_, m) => CLEZP.demande("fond" + m, () => P && peindre(m), null, { fond: 1 }));
      });
    CLEZP.lancer(() => !!P && P.o === o);
  }

  /* ---------- la clé est à lui : bulles et tenues ---------- */
  function crediter() {
    if (UNL() || !st.get("pk:cle_zeni", 0)) return 0;
    const L = AQXP.niveau().L,
      d = Math.max(0, +st.get("cle:nv", 0) || 0);
    if (L <= d) return 0;
    const x = total(L) - total(d);
    st.set("cle:nv", L);
    /* sans le bonus de palier (+2 % par palier) : le nombre annoncé est le nombre reçu */
    const b = window.__flBrut;
    window.__flBrut = 1;
    try {
      fl += x;
      st.set("fl", fl);
    } finally {
      window.__flBrut = b;
    }
    try {
      chip();
    } catch (e) {}
    return x;
  }
  function donner(muet) {
    if (st.get("pk:cle_zeni", 0)) return;
    const deja = +st.get("cle:nv", 0) || 0;
    st.set("pk:cle_zeni", 1);
    crediter();
    try {
      const n = ZJ.verifier();
      n.length && st.set("zj:nw", (st.get("zj:nw", []) || []).concat(n)); // Chez Zeni s'ouvre sur ses nouveautés
    } catch (e) {}
    maj();
    /* clé déjà prise avant : elle revient sans fête, et la fenêtre qui la vendait se ferme */
    deja ? F && (fermerPop(), shToast(T("Ta clé de Zeni est de retour."))) : muet || pop();
  }
  function maj() {
    try {
      $(".aqfs") && (aqPanel(), aqStatus());
    } catch (e) {}
    try {
      ZJE.rafraichir && ZJE.rafraichir();
    } catch (e) {}
    P && dessiner();
  }

  /* ---------- le chemin ---------- */
  let P = null; /* { o écran, sel, obs, bk } */
  const q$ = (s) => P && P.o.querySelector(s);
  const X = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15"/></svg>',
    OK = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9.5 4 4 8-9"/></svg>';
  function rangee(L, N) {
    const n = donnees(L),
      a = aLui(),
      et = L < N ? "f" : L === N ? "i" : "v";
    const cote = (k) => {
      const bloc = "p" === k && !a,
        /* sur le plateau : cinq objets au plus, un seul en haut à droite et une seule plante (le palier 1 en ouvre trois) */
        vu = n[k].filter((x, i, t) => ("j" === x.k ? i === t.findIndex((y) => "j" === y.k) : !["x", "a", "z"].includes(x.k) || i === t.findIndex((y) => ["x", "a", "z"].includes(y.k)))),
        /* boîte de l'image : voir compo ; l'aquarium d'un palier est déjà une image */
        bo = (x) => `${k}-${x.k}${"p" === k && vu.some((y) => "z" === y.k) ? 2 : ""}${vu.some((y) => "j" === y.k) ? "j" : ""}${bloc ? "!" : ""}`,
        it = (x) => `<button type="button" class="clz-it k-${"a" === x.k ? "x" : x.k + " nu"}" data-c="it" data-l="${L}" data-k="${k}" data-i="${n[k].indexOf(x)}" aria-pressed="false" aria-label="${T(x.n)}">${"a" === x.k ? art(x) : pho(x.k + ":" + x.id, bo(x))}</button>`;
      return (
        `<div class="clz-c ${k}${bloc ? " ferme" : ""}"><div class="clz-pl">${"p" === k ? `<span class="clz-soc">${pho("soc")}</span>` : `<span class="clz-ga">${pho("gal")}</span>`}${vu.map(it).join("")}${L <= N && !bloc ? `<i class="clz-ok${"p" === k ? " o" : ""}">${OK}</i>` : ""}` +
        (bloc ? `<span class="clz-soc clz-clo">${pho("clo")}</span><button type="button" class="clz-gc" data-c="pop" aria-label="${T("S’ouvre avec la clé de Zeni")}"><span class="clz-cad">${pho("cad")}</span></button>` : "") +
        `</div><ul>${n[k].map((x) => `<li>${T(x.n)}${bloc && deja(x) ? ` <em>${T("à toi")}</em>` : ""}</li>`).join("")}</ul>` +
        (bloc ? `<button type="button" class="clz-bk" data-c="pop"><i class="clz-ico">${pho("ico")}</i><span>${T(L <= N ? "T’attend déjà" : "Avec la clé")}</span></button>` : "") +
        "</div>"
      );
    };
    return (
      (1 === L % 10 ? `<h3 class="clz-lieu">${T(MONDES[mo(L)])}</h3>` : "") +
      `<div class="clz-li ${et}" data-li="${L}">${cote("g")}<div class="clz-no">${coq(L, et)}</div>${cachee() ? "" : cote("p")}</div>`
    );
  }
  function barre() {
    const b = q$(".clz-bb"),
      N = AQXP.niveau().L,
      a = aLui(),
      s = P.sel;
    P.o.querySelectorAll(".clz-it").forEach((e) => e.setAttribute("aria-pressed", !!s && +e.dataset.l === s.L && e.dataset.k === s.k && +e.dataset.i === s.i));
    const cle = `<button type="button" class="clz-kb" data-c="pop">${D.etiq(296, T("Prendre la clé"))}</button>`;
    if (!s && cachee())
      return void (b.innerHTML = LIV.attente("cle_zeni")
        ? `<div><b>${T("La clé de Zeni")}</b><span>${T("Ta clé est payée, mais pas encore confirmée. Calmos réessaie tout seul.")}</span></div><button type="button" class="clz-bl" data-c="pop">${T("Vérifier mon achat")}</button>`
        : "");
    /* avec la clé : les bulles du palier suivant (le total reçu n'est pas gardé, et les montants ont changé) */
    if (!s && a && N < NMAX) return void (b.innerHTML = `<div><b>${T("+ {n} bulles", { n: bulles(N + 1) }).replace("+ ", "+")}</b><span>${T("à ton prochain palier")}</span></div>`);
    if (!s) return void (b.innerHTML = `<div><b>${T("{n} bulles", { n: nb(total(N)) })}</b><span>${T(a ? "reçues avec ta clé" : "t’attendent déjà")}</span></div>${a ? "" : cle}`);
    const x = donnees(s.L)[s.k][s.i],
      bloc = "p" === s.k && !a && !deja(x);
    b.innerHTML =
      `<span class="clz-im">${art(x, 1)}</span><div><b>${T(x.n)}</b><span>${T("p" === s.k ? "Palier {n}" : "Gratuit, palier {n}", { n: s.L })}</span></div>` +
      (bloc ? cle : s.L <= N && "b" !== x.k && "t" !== x.k ? `<button type="button" class="clz-bl" data-c="voir">${T("Voir")}</button>` : "");
  }
  function tete() {
    const n = AQXP.niveau(),
      p = Math.max(0, Math.min(1, n.dans / n.besoin)),
      perles = Array.from({ length: 9 }, (_, i) => `<i class="${i < Math.round(9 * p) ? "on" : ""}" style="top:${((1 - ((i - 4) / 4.5) ** 2) * 11).toFixed(1)}px"></i>`).join("");
    q$(".clz-ht").innerHTML = `${D.coq(n.L)}<div class="clz-mi"><h2 id="clzh">${T("Palier {n}", { n: n.L })}</h2><div class="clz-co" aria-hidden="true">${perles}</div><span>${nb(Math.floor(Math.min(n.dans, n.besoin)))} / ${nb(n.besoin)} XP</span></div>${n.L < NMAX ? D.coq(n.L + 1, "v") : "<span></span>"}<button type="button" class="clz-x" data-c="x" aria-label="${T("Fermer")}">${X}</button>`;
    q$(".clz-te").innerHTML = cachee() ? "" : `<div class="g">${D.galet}<b>${T("Gratuit")}</b></div><button type="button" class="p" data-c="${aLui() ? "sel0" : "pop"}">${D.etiq(262, T("Clé de Zeni"))}</button>`;
  }
  /* décor du monde m, derrière la liste et derrière le haut */
  const peindre = (m) =>
    P.fd.forEach((f, haut) => {
      const i = f.children[m];
      i.style.backgroundImage || (i.style.backgroundImage = haut ? `url(${vig("abcdef"[m])})` : fond(m, 1));
    });
  function monde() {
    if (!P) return;
    const de = P.de,
      y = de.scrollTop + de.clientHeight * 0.55,
      H = de.scrollHeight;
    /* places des rangées : relues seulement si la liste a changé de hauteur */
    P.H === H || ((P.H = H), (P.y = P.rg.map((l) => l.offsetTop)));
    let L = 1;
    P.y.forEach((t, i) => t <= y && (L = i + 1));
    const m = mo(L);
    if (m === P.m) return;
    P.m = m;
    peindre(m);
    P.fd.forEach((f) => [...f.children].forEach((e, j) => e.classList.toggle("on", j === m)));
  }
  function dessiner(saut) {
    const N = AQXP.niveau().L,
      de = q$(".clz-de"),
      y = de.scrollTop;
    P.o.classList.toggle("seul", cachee());
    tete();
    let h = "";
    for (let L = 1; L <= NMAX; L++) h += rangee(L, N);
    q$(".clz-l").innerHTML = h;
    P.rg = [...P.o.querySelectorAll("[data-li]")];
    P.H = 0;
    P.w = innerWidth;
    P.im = new Map();
    P.tb = {};
    P.o.querySelectorAll("img.ph").forEach((i) => {
      const c = i.dataset.p,
        b = c.split("|")[1];
      P.im.has(c) || P.im.set(c, []);
      P.im.get(c).push(i);
      if (P.tb[b]) return;
      const r = i.parentNode.getBoundingClientRect();
      P.tb[b] = { l: +(r.width || 80).toFixed(2), h: +(r.height || 60).toFixed(2) };
    });
    P.obs && P.obs.disconnect();
    P.obs = new IntersectionObserver(
      (E) =>
        E.forEach((e) => {
          if (!e.isIntersecting || !P) return;
          P.obs.unobserve(e.target);
          garnir(e.target);
        }),
      { root: de, rootMargin: "500px 0px" },
    );
    P.rg.forEach((l) => P.obs.observe(l));
    photos(N);
    barre();
    de.scrollTop = saut ? q$(`[data-li="${N}"]`).offsetTop - 8 : y;
    P.m = -1;
    monde();
  }
  const retour = (o, f) => {
    o.__bk = window.__calmosBack;
    o.__bk2 = window.__calmosBack = () => (f(), !0);
  };
  const rendre = (o) => window.__calmosBack === o.__bk2 && (window.__calmosBack = o.__bk);
  function ouvrir() {
    if (P) return;
    const o = document.createElement("div");
    o.className = "clz" + (calme() ? " clm" : "");
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "clzh");
    const five = "<i></i>".repeat(6);
    o.innerHTML = `<div class="clz-hd"><div class="clz-hf" aria-hidden="true">${five}</div><div class="clz-ht"></div><div class="clz-te"></div></div><div class="clz-bo"><div class="clz-fd" aria-hidden="true">${five}</div><div class="clz-de" tabindex="0" aria-label="${T("Récompenses des paliers")}"><div class="clz-l"></div></div></div><div class="clz-bb" aria-live="polite"></div>`;
    document.body.appendChild(o);
    P = { o, sel: null, m: -1, de: o.querySelector(".clz-de"), fd: [o.querySelector(".clz-fd"), o.querySelector(".clz-hf")] };
    crediter();
    dessiner(1);
    let r = 0;
    P.de.addEventListener("scroll", () => (CLEZP.bouge(), r || (r = requestAnimationFrame(() => ((r = 0), monde())))), { passive: true });
    /* téléphone tourné : les photos sont refaites à la nouvelle taille */
    let t = 0;
    P.rs = () => (clearTimeout(t), (t = setTimeout(() => P && P.o === o && P.w !== innerWidth && dessiner(), 200)));
    addEventListener("resize", P.rs);
    /* une fois la page en place, l'aquarium caché dessous n'est plus dessiné (scene-3d.js et .plein dans la feuille de style) */
    setTimeout(() => P && P.o === o && o.classList.add("plein"), 520);
    o.addEventListener("click", clic);
    o.addEventListener("keydown", (e) => "Escape" === e.key && (e.stopPropagation(), fermer()));
    retour(o, fermer);
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("on")));
    q$(".clz-x").focus({ preventScroll: true });
  }
  function fermer() {
    if (!P) return;
    const o = P.o;
    P.obs && P.obs.disconnect();
    removeEventListener("resize", P.rs);
    P = null;
    CLEZP.vider();
    rendre(o);
    o.classList.remove("on", "plein");
    setTimeout(() => o.remove(), 460);
  }
  /* montrer un objet là où il se trouve : boutique, « Chez Zeni », « Mes aquariums » */
  function voir(x) {
    fermer();
    fermerCarte();
    if ("z" === x.k) return void ZJE.ouvrir({ on: ZJ.de(x.id).k });
    if ("a" === x.k) return void AQMES.ouvrir();
    if ("j" === x.k) return jardin(x.id);
    boutique(("f" === x.k ? "f:" : "d:") + x.id);
  }
  /* boutique du jardin, à la carte de la plante */
  function jardin(e) {
    try {
      $(".aqfs") || aquaScreen();
      act.jdopen();
      setTimeout(() => {
        act.jdpl();
        const i = document.querySelector(`#jdsh .bqc[data-e="${e}"]`);
        i && (i.scrollIntoView({ block: "center", behavior: "auto" }), i.classList.add("aqhl"));
      }, 700);
    } catch (x) {}
  }
  function boutique(v) {
    try {
      $(".aqfs") || aquaScreen();
      const c = "f" === v[0] ? "fish" : (window.BQ && BQ.onglet && BQ.onglet(v.slice(2))) || "deco";
      aqTabTo(c);
      setTimeout(() => {
        const i = document.querySelector(`#aqsh.bq2 .bqc[data-k="${v}"]`);
        i && (i.scrollIntoView({ block: "center", inline: "nearest", behavior: calme() ? "auto" : "smooth" }), i.classList.add("aqhl"));
      }, 380);
    } catch (e) {}
  }
  function clic(e) {
    const b = e.target.closest("[data-c]"),
      c = b && b.dataset.c;
    if (!c) return;
    if ("x" === c) return fermer();
    if ("pop" === c) return pop();
    if ("sel0" === c) return (P.sel = null), barre();
    if ("voir" === c) return voir(donnees(P.sel.L)[P.sel.k][P.sel.i]);
    if ("it" === c) {
      const s = { L: +b.dataset.l, k: b.dataset.k, i: +b.dataset.i };
      P.sel = P.sel && P.sel.L === s.L && P.sel.k === s.k && P.sel.i === s.i ? null : s;
      barre();
    }
  }

  /* ---------- la fenêtre : un grand cadenas doré ---------- */
  const PLUS = () => {
    const e = '<svg class="clz-soc" viewBox="0 0 140 146" aria-hidden="true"><path d="m70 40 9 18.5 20.5 3-15 14.5 3.7 20.5L70 86.8 51.8 96.5 55.5 76l-15-14.5 20.5-3z" fill="#ffd04d" stroke="#7a4d08" stroke-width="5" stroke-linejoin="round"/></svg>';
    return `<div class="clz-plu"><span>${D.soc}${e}${D.clo}</span><p><b>${T("Et bien plus à venir !")}</b>${T("Ta clé ouvrira aussi les prochains décors, tenues et surprises de Zeni.")}</p></div>`;
  };
  /* les 20 tenues de la clé sur neuf Zenis, devant des décors de la clé (demandé le 30 déc. 2026 : « plus montrer des tenues
     […] avec un peu plus de décors derrière »). x = milieu en %, y = pied en % de la hauteur, s = taille ; du fond vers l'avant. */
  const SC_D = [
      ["cerisier", 10, 30, 104, 116],
      ["phare", 26.5, 30, 66, 110],
      ["manege", 50, 40, 112, 100],
      ["montgolfiere", 76, 48, 62, 84],
      ["erable", 92, 30, 92, 100],
      /* le ciel, téléphone */
      ["balancoire", 15.5, 70, 60, 58, "tl"],
      ["cerfvolant", 35, 69, 52, 58, "tl"],
      ["soucoupe", 90, 68, 58, 50, "tl"],
      /* le ciel, scène en hauteur (tablette couchée) */
      ["balancoire", 19, 71, 66, 72, "tb"],
      ["sousmarin", 80, 77, 78, 60, "tb"],
      ["cerfvolant", 47, 68, 46, 60, "tb"],
    ],
    /* posés devant, entre les Zenis */
    SC_F = [
      ["canard", 17, 1, 21, 19],
      ["bocal", 35, 1, 26, 24],
      ["pelote", 83.4, 1, 22, 18],
    ],
    SC_Z = [
      [17, 32, 1, { e: "e_cerisier", d: "corail", b: "jupe" }],
      [33, 35, 1, { e: "e_6", d: "capenuit" }],
      [68.5, 35, 1, { c: "c_aurore", a: "diademe" }],
      [83, 32, 1, { b: "serrure", h: "h_cle" }],
      [9, 3, 1.08, { e: "e_lumiere", a: "astronaute" }],
      [25, 1, 1.08, { a: "crete", b: "cuirasse" }],
      [75, 1, 1.08, { c: "c_arcenciel", a: "ombrelle", b: "abysses" }],
      [91, 3, 1.08, { a: "pieuvre", b: "veste" }],
    ];
  function scene() {
    const V = "-44 -72 88 76",
      lk = (o) => Object.fromEntries(Object.entries(o).map(([k, id]) => [k, ZJ.de(id).v]));
    const de = ([id, x, y, w, h, g = ""]) => `<img class="d ${g}" alt="" style="--x:${x};--y:${y};--w:${w};--h:${h}" src="${src({ k: "d", id })}">`;
    return `<div class="clz-sn" aria-hidden="true" style="background-image:${fond(3)}"><i class="po mi"></i>${SC_D.map(de).join("")}<i class="po"></i><i class="po dr"></i><i class="so"></i>${SC_Z.map(([x, y, e, l], i) => `<img class="z" alt="" style="--x:${x};--y:${y};--s:${e}" src="${uri("sc:" + i, () => zeni(lk(l), V))}">`).join("")}${SC_F.map(de).join("")}<img class="z m" alt="" src="${uri("sc:m", () => zeni(lk({ d: "ailes", e: "e_cle" }), V, "ok", 1))}"></div>`;
  }
  /* { p prix, r prix normal si rabais, cad } ; null = inconnu : Google affiche le prix au moment de payer */
  const prixSite = () => (Date.now() < FIN ? { p: LANCE, r: PRIX, cad: 1 } : { p: PRIX, cad: 1 });
  const prixApp = async () => {
    const L = await CalmosBilling.prix("cle_zeni");
    if (!L || !L.length) return null;
    const a = L[0],
      n = L[L.length - 1],
      cad = "CAD" === a.d,
      bas = Date.now() < FIN && (a.m < n.m ? n.p : cad && a.m < 6e6 ? PRIX : "");
    return { p: a.p, r: bas, cad };
  };
  const petit = (x) =>
    (x && x.r ? T("{p} à partir du 1er février.", { p: T(x.r) }) + " " : "") +
    T(!x || x.cad ? "Une seule fois, en dollars canadiens, taxes en sus. Les décors et les plantes s’achètent avec tes bulles." : "Une seule fois. Les décors et les plantes s’achètent avec tes bulles.");
  const mettrePrix = (o, x) => {
    /* clé payée, pas encore livrée (LIV, boutique/livraison.js) : le bouton vérifie l'achat au lieu de le proposer encore */
    const att = LIV.attente("cle_zeni"),
      b = o.querySelector(".clz-kb"),
      l = b.querySelector("[data-l]");
    o.__prix = x;
    b.classList.toggle("att", !!att);
    l.textContent = T(att ? "Vérifier mon achat" : essai() || ACHATS_OUVERTS ? "Prendre la clé" : "Bientôt");
    if (att) {
      b.querySelector("em").textContent = "";
      o.querySelector(".clz-ra2").hidden = true;
      o.querySelector(".clz-cd small").textContent = T("Ta clé est payée, mais pas encore confirmée. Calmos réessaie tout seul.") + (att.c ? " " + T("Code : {c}", { c: att.c }) : "");
      return;
    }
    o.querySelector(".clz-kb em").textContent = x ? T(x.p) : "";
    o.querySelector(".clz-ra2").hidden = !(x && x.r);
    o.querySelector(".clz-cd small").textContent = petit(x);
  };
  /* téléphone : le cadenas tient en entier au-dessus des boutons, et la scène du haut prend la place qui reste (112 à 196 px).
     Refait quand le texte change (prix, langue, polices) ou que l'écran change ; encore trop petit : le contenu défile dans le cadenas. */
  function caler(o) {
    const s = o.querySelector(".clz-sn"),
      t = o.querySelector(".clz-tx"),
      cale = () => {
        if (!s.offsetHeight || "grid" === getComputedStyle(s.parentNode).display) return;
        const c = getComputedStyle(o),
          reste = s.parentNode.scrollHeight - s.offsetHeight + s.parentNode.offsetHeight - s.parentNode.clientHeight + parseFloat(c.getPropertyValue("--cla"));
        o.style.setProperty("--sn", Math.max(112, Math.min(196, Math.floor(o.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) - reste))) + "px");
      };
    cale();
    if (window.ResizeObserver) {
      const r = new ResizeObserver(cale);
      (r.observe(o), r.observe(t));
    }
  }
  function aller(L, k) {
    fermerPop(1);
    fermerCarte();
    ouvrir();
    P.sel = { L, k: "p", i: donnees(L).p.findIndex((x) => x.k === k) };
    barre();
    const de = q$(".clz-de"),
      l = q$(`[data-li="${L}"]`);
    de.scrollTop = l.offsetTop - Math.max(8, (de.clientHeight - l.offsetHeight) / 2);
  }
  /* « En savoir plus » (v2073, refait v2075, demandé) : dessins du chemin (socle doré, cloche, huître), par pages de six qui
     glissent. « Dès l'achat » = paliers déjà atteints, sans cloche : bulles et tenues offertes, décors à acheter en bulles.
     « Plus tard » = un palier par case, sous sa cloche. Toucher une case = le chemin à ce palier. */
  const FLE = (d) => `<button type="button" class="clz-fl ${d < 0 ? "g" : "d"}" data-c="gl" data-d="${d}" aria-label="${T(d < 0 ? "Voir avant" : "Voir la suite")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg></button>`;
  function savoir(N) {
    const im = (k, id) => `<img class="k-${k}" alt="" src="${src({ k, id })}">`,
      TN = ZJ.enPasse().slice().sort((a, b) => a.but - b.but),
      pages = (t) => {
        let h = "";
        for (let i = 0; i < t.length; i += 6) h += `<div class="clz-pg">${t.slice(i, i + 6).join("")}</div>`;
        return `<div class="clz-gl"><div class="clz-fs">${FLE(-1)}${FLE(1)}</div><div class="clz-rg${t.length > 6 ? "" : " un"}">${h}</div></div>`;
      },
      cs = (L, k, tete, i, n, t) => `<button type="button" class="clz-cs" data-c="aller" data-l="${L}" data-k="${k}" data-q="${k}">${tete}<span class="so">${D.soc}${i}</span><b>${n}</b>${t}</button>`,
      cad = `<i class="of">${T("En cadeau")}</i>`,
      tout = [
        cs(N, "b", "", `<span class="k-b">${D.seau(300)}</span>`, T("{n} bulles", { n: nb(total(N)) }), cad),
        ...TN.filter((x) => x.but <= N).map((x) => cs(x.but, "z", "", im("z", x.id), T(x.n), cad)),
        ...plCle()
          .filter((x) => x.pa <= N)
          .map((x) => cs(x.pa, "j", "", im("j", x.e), T(x.n), `<i>${JD.eue(x.e) ? T("Déjà à toi") : T("{n} bulles", { n: x.p })}</i>`)),
        ...paires()
          .slice(0, N)
          .map(([, id], i) => cs(i + 1, "d", "", im("d", id), T(deco(id).n), `<i>${aDeco(id) ? T("Déjà à toi") : T("{n} bulles", { n: deco(id).p })}</i>`)),
      ],
      tard = paires()
        .slice(N)
        .flatMap(([, id], i) => {
          const L = N + 1 + i,
            z = TN.find((x) => x.but === L),
            pa = `<span class="pa" aria-label="${T("Palier {n}", { n: L })}"><em aria-hidden="true">${T("Palier")}</em>${D.coq(L)}</span>`,
            j = plCle().filter((x) => x.pa === L).map((x) => cs(L, "j", pa, `<span class="ds">${im("j", x.e)}</span>${D.clo}`, T(x.n), `<i>${T("Pour ton jardin")}</i>`));
          return [cs(
            L,
            z ? "z" : "d",
            pa,
            `<span class="ds${z ? " tz" : ""}">${im("d", id)}${z ? im("z", z.id) : ""}<span class="k-b">${D.seau(bulles(L))}</span></span>${D.clo}`,
            T(deco(id).n),
            `<i>${T("+ {n} bulles", { n: bulles(L) }).replace("+ ", "+")}</i>`,
          ), ...j];
        });
    return (
      `<div class="clz-sv"><h2 id="clzs">${T("Tout ce que la clé ouvre")}</h2><div class="clz-gu" tabindex="0" style="background-image:linear-gradient(#0b2c4566,#0b2c4599),${fond(mo(N))}"><ul>` +
      `<li class="ach"><h3>${T("Dès l’achat")}</h3><p>${T("Tu es au palier {n}.", { n: N })} ${T(N >= 10 ? "Les décors et les plantes arrivent en boutique, et tu les achètes avec tes bulles." : N > 1 ? "Les décors arrivent dans ta boutique, et tu les achètes avec tes bulles." : "Le décor arrive dans ta boutique, et tu l’achètes avec tes bulles.")}</p>${pages(tout)}</li>` +
      (tard.length
        ? `<li class="tar"><h3>${T("Plus tard")}</h3><p>${T("Chaque nouveau palier ouvre un décor et t’offre des bulles. Certains t’offrent aussi une tenue, ou ouvrent une plante pour ton jardin.")}</p>${pages(tard)}</li>` +
          `<li class="ex"><span class="im">${D.coq(N)}</span><div><h3>${T("Pour monter de palier")}</h3><p>${T("Chaque bulle dépensée dans ton aquarium te fait avancer. Nourrir tes poissons et laver la vitre aussi.")}</p></div></li>`
        : `<li class="tar"><h3>${T("Tu as atteint tous les paliers")}</h3><p>${T("Tout s’ouvre dès l’achat, sans attendre.")}</p></li>`) +
      `</ul></div><button type="button" class="clz-sa" data-c="recul">${T("Revenir à la clé")}</button></div>`
    );
  }
  /* rangées : flèches selon la position, et glisser à la souris (au doigt, le défilement suffit) */
  function rangees(o) {
    o.querySelectorAll(".clz-gl").forEach((g) => {
      const r = g.querySelector(".clz-rg"),
        v = () => {
          g.classList.toggle("deb", r.scrollLeft < 6);
          /* « fin » est déjà le fondu d'arrivée de l'app (apparence-2.css) : la rangée disparaissait et revenait */
          g.classList.toggle("bout", r.scrollLeft + r.clientWidth > r.scrollWidth - 6);
        };
      let x = null,
        s0 = 0;
      r.addEventListener("scroll", v, { passive: true });
      r.addEventListener("pointerdown", (e) => "mouse" === e.pointerType && 0 === e.button && ((x = e.clientX), (s0 = r.scrollLeft), (r.__g = 0)));
      r.addEventListener("pointermove", (e) => {
        if (null === x) return;
        if (!(1 & e.buttons)) return (x = null), r.classList.remove("ti");
        Math.abs(e.clientX - x) > 5 && ((r.__g = 1), r.classList.add("ti"));
        r.__g && (r.scrollLeft = s0 + x - e.clientX);
      });
      addEventListener("pointerup", () => ((x = null), r.classList.remove("ti")), { once: false, signal: (o.__ab || (o.__ab = new AbortController())).signal });
      r.addEventListener("click", (e) => r.__g && (e.stopPropagation(), e.preventDefault(), (r.__g = 0)), true);
      r.addEventListener("dragstart", (e) => e.preventDefault());
      v();
    });
  }
  let F = null;
  /* seule = ouverte par l'app (plus utilisé depuis la v2264 : la clé ne s'ouvre plus toute seule) : pas de cercle de focus sur le bouton d'achat */
  function pop(deco, seule) {
    fermerPop(1);
    if (cachee()) return void LIV.fiche("cle_zeni");
    const a = aLui(),
      N = AQXP.niveau().L,
      d = (L) => `<img alt="" src="${src({ k: "d", id: paires()[L - 1][1] })}">`,
      br = (i, n, t) => `<li><span class="rd">${i}</span><b>${n}</b>${T(t)}</li>`,
      /* breloque à toucher : ouvre « En savoir plus » à sa partie (demandé) */
      bb = (k, i, n, t) => br(i, n, t).replace("<li>", `<li><button type="button" data-c="plus" data-s="${k}">`).replace("</li>", "</button></li>"),
      zi = (id) => `<img alt="" src="${src({ k: "z", id })}">`,
      tn = ZJ.enPasse().filter((x) => x.but <= N).length,
      jn = plCle().filter((x) => x.pa <= N).length,
      ji = `<img alt="" src="${src({ k: "j", id: "lotus" })}">`,
      peut = essai() || ACHATS_OUVERTS;
    a || !ACHATS_OUVERTS || st.set("cle:of", 1); /* offre vue */
    const o = document.createElement("div");
    o.className = "clz-vo" + (a ? " ouv" : "") + (calme() ? " clm" : "");
    o.innerHTML =
      `<div class="clz-fe" role="dialog" aria-modal="true" aria-labelledby="clzp">${D.anse}<div class="clz-fx"><button type="button" data-c="fin" aria-label="${T("Fermer")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button></div><div class="clz-cd">${scene()}<div class="clz-tx"><h2 id="clzp">${T(a ? "La clé est à toi !" : "La clé de Zeni")}</h2>` +
      (a
        ? `<p>${N > 1 ? T("Tes {n} premiers cadenas viennent de s’ouvrir. Les décors t’attendent en boutique.", { n: N }) : T("Ton premier cadenas vient de s’ouvrir. Son décor t’attend en boutique.")}</p><ul class="clz-br${["", "", " deux", "", " quatre"][2 + !!tn + !!jn]}">${br(d(16), N, N > 1 ? "décors" : "décor")}${br(D.seau(300), nb(total(N)), "bulles")}${tn ? br(zi("ailes"), tn, tn > 1 ? "tenues" : "tenue") : ""}${jn ? br(ji, jn, jn > 1 ? "plantes" : "plante") : ""}</ul><button type="button" class="clz-kb" data-c="chemin">${D.etiq(322, T("Voir mon chemin"))}</button>${essai() && !UNL() ? `<button type="button" class="clz-lk" data-c="rendre">${T("Rendre la clé (essai)")}</button>` : ""}`
        : `<p>${T(deco ? "Il te faut la clé de Zeni pour l’acheter. Elle ouvre tous tes cadenas dorés, palier après palier." : "Zeni te confie sa clé. Elle ouvre tous tes cadenas dorés, palier après palier.")}</p><ul class="clz-br quatre">${bb("d", d(20), NMAX, "décors")}${bb("b", D.seau(300), nb(total(NMAX)), "bulles")}${bb("z", zi("c_arcenciel"), ZJ.enPasse().length, "tenues")}${bb("j", ji, plCle().length, "plantes")}</ul>${PLUS()}<div class="clz-ra2" hidden>${T("Prix de lancement jusqu’au 31 janvier")}</div><button type="button" class="clz-kb${peut ? "" : " non"}" data-c="ach" data-cle-achat>${D.etiq(322, `<span data-l>${T(peut ? "Prendre la clé" : "Bientôt")}</span><em></em>`)}</button><small></small><div class="clz-ba"><button type="button" class="clz-sa" data-c="plus">${T("En savoir plus")}</button><button type="button" class="clz-lk" data-c="fin">${T("Plus tard")}</button></div>`) +
      "</div></div></div>";
    document.body.appendChild(o);
    F = o;
    if (!a) {
      const app = inStore() && window.CalmosBilling && CalmosBilling.prix;
      mettrePrix(o, app ? null : prixSite());
      app && prixApp().then((x) => o.isConnected && mettrePrix(o, x), () => {});
    }
    caler(o);
    const t0 = Date.now();
    /* « En savoir plus » : le cadenas montre son mode d'emploi à la place, le retour ramène au prix */
    const cd = o.querySelector(".clz-cd"),
      plus = (k) => {
        o.classList.contains("sav") || (cd.insertAdjacentHTML("beforeend", savoir(N)), o.classList.add("sav"));
        o.querySelector(".clz-fe").setAttribute("aria-labelledby", "clzs");
        o.scrollTop = 0;
        rangees(o);
        const g = o.querySelector(".clz-gu"),
          l = k && g.querySelector(`[data-q="${k}"]`);
        /* breloque touchée : sa première case, dans la bonne rangée */
        if (l) {
          const li = l.closest("li"),
            rg = l.closest(".clz-rg");
          li.previousElementSibling && (g.scrollTop = li.offsetTop - 8);
          rg.scrollLeft = l.closest(".clz-pg").offsetLeft - 9;
        }
        g.focus({ preventScroll: true });
      },
      recul = () => {
        if (!o.classList.contains("sav")) return fermerPop();
        o.__ab && (o.__ab.abort(), (o.__ab = null));
        o.querySelector(".clz-sv").remove();
        o.classList.remove("sav");
        o.querySelector(".clz-fe").setAttribute("aria-labelledby", "clzp");
        o.querySelector(".clz-sa").focus({ preventScroll: true });
      };
    o.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]"),
        /* à côté du cadenas, l'anse et ses côtés compris ; pas dans la demi-seconde où il apparaît (doigt déjà en route) */
        c = b ? b.dataset.c : e.target.closest(".clz-cd") || Date.now() - t0 < 500 ? "" : "fin";
      if ("fin" === c) fermerPop();
      else if ("plus" === c) plus(b.dataset.s);
      else if ("gl" === c) {
        const g = b.closest(".clz-gl").querySelector(".clz-rg");
        g.scrollBy({ left: +b.dataset.d * (g.querySelector(".clz-pg").offsetWidth + 6), behavior: calme() ? "auto" : "smooth" });
      }
      else if ("aller" === c) aller(+b.dataset.l, b.dataset.k);
      else if ("recul" === c) recul();
      else if ("ach" === c) acheter(b);
      else if ("chemin" === c) (fermerPop(), fermerCarte(), ouvrir());
      else if ("rendre" === c) (["pk:cle_zeni", "cle:nv"].forEach((k) => st.set(k, 0)), st.set("zj:g", st.get("zj:g", []).filter((id) => !ZJ.enPasse().some((x) => x.id === id))), fermerPop(), maj());
    });
    o.addEventListener("keydown", (e) => "Escape" === e.key && (e.stopPropagation(), recul()));
    retour(o, recul);
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("on")));
    /* seule : sur le X, sans cercle (un tabIndex sur .clz-fe attirait les touchers faits juste à côté du cadenas) */
    const b = o.querySelector(seule ? ".clz-fx button" : ".clz-kb");
    seule && ((b.style.outline = "none"), b.addEventListener("blur", () => (b.style.outline = ""), { once: true }));
    b.focus({ preventScroll: true });
    if (a)
      try {
        (sfx(880, 0.3), setTimeout(() => sfx(1175, 0.4), 140), vib([15, 30, 15]));
      } catch (x) {}
  }
  function fermerPop(net) {
    const o = F;
    if (!o) return;
    F = null;
    o.__ab && o.__ab.abort();
    rendre(o);
    o.classList.remove("on");
    true === net || 1 === net ? o.remove() : setTimeout(() => o.remove(), 360);
  }
  /* cadenas ouvert : le bouton suit l'achat en attente */
  function achatMaj() {
    F && !F.classList.contains("ouv") && mettrePrix(F, F.__prix);
    P && cachee() && barre();
  }
  async function acheter(b) {
    if (aLui()) return;
    if (essai()) return donner();
    if (!shopOn()) return shToast(T("La clé de Zeni arrive bientôt."));
    if (b.dataset.busy) return;
    ((b.dataset.busy = 1), (b.style.opacity = 0.6));
    const r = await (inStore() && window.CalmosBilling ? CalmosBilling.buy("cle_zeni") : fbShop.buy("cle_zeni"));
    (delete b.dataset.busy, (b.style.opacity = ""));
    achatMaj();
    if (r && "login" === r.err) shToast(T("Connecte-toi à ton compte (Réglages) pour prendre la clé."));
    else if (r && "att" === r.err) LIV.fiche("cle_zeni");
    else if (r && r.err) shToast(T("Le paiement n’a pas pu démarrer. Réessaie dans un instant."));
  }

  /* ---------- carte d'un nouveau palier ---------- */
  let C = null;
  function carte(L, v, cad) {
    try {
      aqShut();
    } catch (x) {}
    fermerCarte(1);
    crediter();
    const n = donnees(L),
      a = aLui(),
      G = n.g.filter((x) => "a" !== x.k && "x" !== x.k),
      li = (X) => `<div class="clz-ra n${X.length}">${X.map((x) => `<span class="m-${x.k}">${art(x, 1)}</span>`).join("")}</div><ul class="n${X.length}">${X.map((x) => `<li>${T("b" === x.k ? "+ {n} bulles" : x.n, { n: x.id })}</li>`).join("")}</ul>`,
      /* bulles des paliers sautés d'un coup, comptées aussi */
      p = n.p.map((x) => ("b" === x.k && v + 1 < L ? { k: "b", id: x.id, n: x.n, s: total(L) - total(v) } : x)),
      sup = [];
    cad.forEach((d) => sup.push(`<div class="clz-su"><img alt="" src="${src({ k: "x", id: d.id })}"><span><small>${T("Décor spécial")}</small><b>${T(d.n)}</b></span></div>`));
    for (let l = v + 1; l <= L; l++)
      l % 10 || sup.push(`<div class="clz-su"><img class="aq" alt="" src="${vig("bcdefh"[l / 10 - 1])}"><span><small>${T("Aquarium à acheter")}${window.AQJ && AQJ.ACH ? " · " + AQJ.ACH.prix["bcdefh"[l / 10 - 1]].toLocaleString("fr-FR") + " 🫧" : ""}</small><b>${T(OUV[l / 10 - 1])}</b></span></div>`);
    const o = document.createElement("div");
    o.className = "clz-nv" + (calme() ? " clm" : "");
    o.innerHTML =
      `<div class="clz-cn" role="dialog" aria-modal="true" aria-label="${T("Palier {n}", { n: L })}"><div class="clz-cf" style="background-image:${fond(mo(L))}"></div><div class="clz-cp">${D.collier()}${D.coq(L)}</div><h2>${T("Nouveau dans ta boutique")}</h2><div class="clz-cg">${li(G)}</div>` +
      (a
        ? `<div class="clz-ck a"><div class="clz-ps">${D.soc}${li(p)
            .replace(/<li>\+[^<]*<\/li>/, () => `<li>${T("+ {n} bulles", { n: nb((p.find((x) => "b" === x.k) || {}).s || bulles(L)) })}</li>`)}</div></div>`
        : cachee()
          ? ""
          : `<button type="button" class="clz-ck" data-c="pop"><span class="clz-c p ferme"><span class="clz-pl">${D.soc}${n.p.map((x) => `<span class="clz-it k-${x.k}">${art(x, 1)}</span>`).join("")}${D.clo}<span class="clz-gc">${D.cad}</span></span></span><span class="tx">${D.etiq(262, T("Clé de Zeni"))}${n.p.map((x) => `<b>${T(x.n)}</b>`).join("")}</span></button>`) +
      `${sup.join("")}<button type="button" class="clz-bl" data-c="bq">${T("Voir dans la boutique")}</button><button type="button" class="clz-lk" data-c="fin">${T("Continuer")}</button></div>`;
    document.body.appendChild(o);
    C = o;
    o.__L = L;
    o.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]"),
        c = b ? b.dataset.c : e.target === o ? "fin" : "";
      if ("fin" === c) fermerCarte();
      else if ("pop" === c) pop();
      else if ("bq" === c) voir(n.g[0]);
    });
    o.addEventListener("keydown", (e) => "Escape" === e.key && (e.stopPropagation(), fermerCarte()));
    retour(o, fermerCarte);
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("on")));
    o.querySelector(".clz-bl").focus({ preventScroll: true });
    try {
      (sfx(880, 0.3), setTimeout(() => sfx(1175, 0.4), 140), vib([15, 30, 15]));
    } catch (x) {}
  }
  function fermerCarte(net) {
    const o = C;
    if (!o) return;
    C = null;
    rendre(o);
    o.classList.remove("on");
    1 === net ? o.remove() : setTimeout(() => o.remove(), 420);
  }

  /* palier L déjà vu sur un autre appareil : la carte affichée ici se range */
  const vue = (L) => C && C.__L <= L && fermerCarte();

  /* ---------- branchements ---------- */
  act.aqxpt = ouvrir;
  act.clezPop = (v) => pop("d" === v);
  /* un décor de la clé demandé à l'achat : la fenêtre, jamais l'achat (boutique, fiche, ancienne boutique) */
  {
    const _ab = act.aqbuy,
      _b = aqBuy,
      non = (v) => /^d:/.test(String(v)) && faut(String(v).slice(2));
    act.aqbuy = (v) => (non(v) ? pop(1) : _ab(v));
    aqBuy = function (v) {
      return non(v) ? pop(1) : _b.apply(this, arguments);
    };
  }
  /* achat confirmé par le serveur (même chemin que les packs) */
  {
    const _g = window.aqPkGrant;
    window.aqPkGrant = function (k, muet) {
      return "cle_zeni" === k ? donner(muet) : _g && _g.apply(this, arguments);
    };
  }
  try {
    crediter();
  } catch (x) {}
  return { ouvrir, fermer, pop, fermerPop, carte, vue, donner, crediter, aLui, faut, deLaCle, paires, total, donnees, maj, achatMaj };
})();
window.CLEZ = CLEZ;
