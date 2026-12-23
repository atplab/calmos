/* La clé de Zeni (v2069, demandé ; maquette validée le 22 déc. 2026) : les 50 paliers de l'aquarium en un chemin, gratuit à
   gauche, avec la clé à droite. Pas de date limite. Ouvert par le bouton du palier en haut de l'aquarium (act.aqxpt).
   - Gratuit : poisson, un décor sur deux (tableau CHEMIN de niveaux-xp.js), bouteille, aquariums,
     décors spéciaux et objets de Zeni. Avec la clé : l'autre décor (à acheter en bulles), des bulles (100 par palier, 200 tous
     les 5, 500 tous les 10, soit 7 500), et six tenues de Zeni (par = "passe" dans zeni-joueur.js).
   - Règle (la sienne) : un décor passé dans la clé et déjà acheté reste au joueur, copies comprises ; pas acheté = il faut la clé,
     même si le palier était atteint. faut(x) le dit à la boutique (boutique-v2.js) et à aqBuy (plus bas).
   - pk:cle_zeni = 1 : la clé est au joueur (confirmée par le serveur comme les packs, voir boutique/achats.js) ; cle:nv = dernier
     palier dont les bulles ont été données (synchronisé, KXT), donc jamais données deux fois.
   - En vente depuis la v2070 (produit pack_cle_zeni, PACKS.cle_zeni des functions, lifePacks de native/calmos-native.js).
     VENTE = false : le bouton dit « Bientôt » et rien ne s'achète. Dans l'artifact, la clé se prend et se rend pour essayer.
   Dessins : cle-dessins.js. Styles : cle-de-zeni.css. */
const CLEZ = (() => {
  const VENTE = true,
    PRIX = "7,50 $",
    /* prix de lancement (demandé) : du 22 déc. 2026 au 31 janvier 2027 inclus, heure de Toronto. Même date dans functions/index.js
       (Stripe) ; dans l'app Android, c'est l'offre datée de la Play Console, et le prix affiché est celui de Google. */
    LANCE = "4,99 $",
    FIN = Date.UTC(2027, 1, 1, 5),
    NMAX = 50,
    D = CLEZD,
    MONDES = ["Lagon", "Atlantide", "Jardin zen", "Grotte abyssale", "Grand récif"],
    OUV = ["Atlantide", "Jardin zen", "Grotte abyssale", "Grand récif", "Aquarium des étoiles"];
  const calme = () => document.body.classList.contains("calm");
  const essai = () => true === window.__artf;
  const aLui = () => UNL() || !!st.get("pk:cle_zeni", 0);
  const nb = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const mo = (L) => Math.min(4, Math.floor((L - 1) / 10));
  const deco = (id) => DECO.find((d) => d.id === id);

  /* ---------- ce que donne chaque palier ---------- */
  const bulles = (L) => (L % 10 ? (L % 5 ? 100 : 200) : 500);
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
  const faut = (id) => deLaCle(id) && !aLui() && !aDeco(id);
  const BT = [["v", "verte"], ["b", "bleue"], ["m", "violette"], ["o", "doree"]];
  const bout = (L) => (50 === L ? 3 : L % 10 ? (L % 5 ? 0 : 1) : 2);
  const DON = {};
  function donnees(L) {
    if (DON[L]) return DON[L];
    const F = FISH.find((f) => f.id === AQPAL[L - 1]),
      [g, p] = paires()[L - 1].map(deco),
      z = ZJ.LISTE.filter((x) => x.but === L),
      bt = "undefined" != typeof CT && CT.visible() && window.CTART && CTART["bouteille-" + BT[bout(L)][1] + "-mer"];
    return (DON[L] = {
      g: [
        F && { k: "f", id: F.id, n: F.n },
        g && { k: "d", id: g.id, n: g.n },
        bt && { k: "t", id: BT[bout(L)][1], n: "Bouteille " + BT[bout(L)][1].replace("doree", "dorée") },
        ...z.filter((x) => "aqua" === x.cle && ZJ.sorti(x)).map((x) => ({ k: "z", id: x.id, n: x.n })),
        ...DECO.filter((d) => d.spe === L).map((d) => ({ k: "x", id: d.id, n: d.n })),
        L % 10 ? null : { k: "a", id: "bcdef"[L / 10 - 1], n: OUV[L / 10 - 1] },
      ].filter(Boolean),
      p: [p && { k: "d", id: p.id, n: p.n }, { k: "b", id: bulles(L), n: bulles(L) + " bulles" }, ...z.filter((x) => "passe" === x.par).map((x) => ({ k: "z", id: x.id, n: x.n }))].filter(Boolean),
    });
  }

  /* ---------- images : les dessins de l'app en <img> (rien ne s'anime, et le défilement reste fluide) ---------- */
  const IMG = {};
  const uri = (cle, f) => {
    if (IMG[cle]) return IMG[cle];
    let s = "";
    try {
      const d = document.createElement("div");
      d.innerHTML = f();
      const e = d.querySelector("svg");
      e.querySelectorAll('[fill*="var("],[stroke*="var("]').forEach((x) => ["fill", "stroke"].forEach((a) => /var\(/.test(x.getAttribute(a) || "") && x.setAttribute(a, "#888")));
      const w = (e.getAttribute("viewBox") || "0 0 100 100").split(/[\s,]+/);
      (e.setAttribute("width", 3 * w[2]), e.setAttribute("height", 3 * w[3]), e.removeAttribute("style"));
      s = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(e));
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
  const src = (x) =>
    uri(x.k + ":" + x.id, () => {
      if ("f" === x.k) return fishSVG(FISH.find((f) => f.id === x.id));
      if ("t" === x.k) return CTART["bouteille-" + x.id + "-mer"];
      if ("z" === x.k) {
        const o = ZJ.de(x.id);
        return zeni({ [o.k]: o.v }, "-32 -70 64 72");
      }
      const d = deco(x.id);
      return `<svg viewBox="${d.vb || "0 0 100 100"}">${d.svg}</svg>`;
    });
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
    if (large && innerWidth > innerHeight) return `url(${vig("abcde"[i])})`;
    if (!FD[i]) {
      try {
        FD[i] = AQMES.vignette("abcde"[i], 440, 830).toDataURL("image/jpeg", 0.84);
      } catch (x) {
        FD[i] = "";
      }
    }
    return FD[i] ? `url(${FD[i]})` : "none";
  };
  const art = (x, vite) =>
    "b" === x.k ? D.seau(x.id) : "a" === x.k ? `<img class="aq" alt="" src="${vig(x.id)}">` : `<img alt="" ${vite ? `src="${src(x)}"` : `data-x="${x.k}:${x.id}"`}>`;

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
      ZJ.verifier();
    } catch (e) {}
    maj();
    muet || deja || pop();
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
        /* sur le plateau : quatre objets au plus, un seul en haut à droite */
        vu = n[k].filter((x, i, t) => !["x", "a", "z"].includes(x.k) || i === t.findIndex((y) => ["x", "a", "z"].includes(y.k))),
        it = (x) => `<button type="button" class="clz-it k-${"a" === x.k ? "x" : x.k}" data-c="it" data-l="${L}" data-k="${k}" data-i="${n[k].indexOf(x)}" aria-pressed="false" aria-label="${T(x.n)}">${art(x)}</button>`;
      return (
        `<div class="clz-c ${k}${bloc ? " ferme" : ""}"><div class="clz-pl">${"p" === k ? D.soc : ""}${vu.map(it).join("")}${L <= N && !bloc ? `<i class="clz-ok${"p" === k ? " o" : ""}">${OK}</i>` : ""}` +
        (bloc ? `${D.clo}<button type="button" class="clz-gc" data-c="pop" aria-label="${T("S’ouvre avec la clé de Zeni")}">${D.cad}</button>` : "") +
        `</div><ul>${n[k].map((x) => `<li>${T(x.n)}${bloc && "d" === x.k && aDeco(x.id) ? ` <em>${T("à toi")}</em>` : ""}</li>`).join("")}</ul>` +
        (bloc ? `<button type="button" class="clz-bk" data-c="pop">${D.ico()}<span>${T(L <= N ? "T’attend déjà" : "Avec la clé")}</span></button>` : "") +
        "</div>"
      );
    };
    return (
      (1 === L % 10 ? `<h3 class="clz-lieu">${T(MONDES[mo(L)])}</h3>` : "") +
      `<div class="clz-li ${et}" data-li="${L}">${cote("g")}<div class="clz-no">${D.coq(L, et)}</div>${cote("p")}</div>`
    );
  }
  function barre() {
    const b = q$(".clz-bb"),
      N = AQXP.niveau().L,
      a = aLui(),
      s = P.sel;
    P.o.querySelectorAll(".clz-it").forEach((e) => e.setAttribute("aria-pressed", !!s && +e.dataset.l === s.L && e.dataset.k === s.k && +e.dataset.i === s.i));
    const cle = `<button type="button" class="clz-kb" data-c="pop">${D.etiq(296, T("Prendre la clé"))}</button>`;
    if (!s) return void (b.innerHTML = `<div><b>${T("{n} bulles", { n: nb(total(N)) })}</b><span>${T(a ? "reçues avec ta clé" : "t’attendent déjà")}</span></div>${a ? "" : cle}`);
    const x = donnees(s.L)[s.k][s.i],
      bloc = "p" === s.k && !a && !("d" === x.k && aDeco(x.id));
    b.innerHTML =
      `<span class="clz-im">${art(x, 1)}</span><div><b>${T(x.n)}</b><span>${T("p" === s.k ? "Palier {n}" : "Gratuit, palier {n}", { n: s.L })}</span></div>` +
      (bloc ? cle : s.L <= N && "b" !== x.k && "t" !== x.k ? `<button type="button" class="clz-bl" data-c="voir">${T("Voir")}</button>` : "");
  }
  function tete() {
    const n = AQXP.niveau(),
      p = Math.max(0, Math.min(1, n.dans / n.besoin)),
      perles = Array.from({ length: 9 }, (_, i) => `<i class="${i < Math.round(9 * p) ? "on" : ""}" style="top:${((1 - ((i - 4) / 4.5) ** 2) * 11).toFixed(1)}px"></i>`).join("");
    q$(".clz-ht").innerHTML = `${D.coq(n.L)}<div class="clz-mi"><h2 id="clzh">${T("Palier {n}", { n: n.L })}</h2><div class="clz-co" aria-hidden="true">${perles}</div><span>${nb(Math.floor(Math.min(n.dans, n.besoin)))} / ${nb(n.besoin)} XP</span></div>${n.L < NMAX ? D.coq(n.L + 1, "v") : "<span></span>"}<button type="button" class="clz-x" data-c="x" aria-label="${T("Fermer")}">${X}</button>`;
    q$(".clz-te").innerHTML = `<div class="g">${D.galet}<b>${T("Gratuit")}</b></div><button type="button" class="p" data-c="${aLui() ? "sel0" : "pop"}">${D.etiq(262, T("Clé de Zeni"))}</button>`;
  }
  function monde() {
    if (!P) return;
    const de = q$(".clz-de"),
      y = de.scrollTop + de.clientHeight * 0.55;
    let L = 1;
    P.o.querySelectorAll("[data-li]").forEach((l) => l.offsetTop <= y && (L = +l.dataset.li));
    const m = mo(L);
    if (m === P.m) return;
    P.m = m;
    P.o.querySelectorAll(".clz-fd,.clz-hf").forEach((f) => {
      const haut = f.classList.contains("clz-hf"),
        i = f.children[m];
      i.style.backgroundImage || (i.style.backgroundImage = haut ? `url(${vig("abcde"[m])})` : fond(m, 1));
      [...f.children].forEach((e, j) => e.classList.toggle("on", j === m));
    });
  }
  function dessiner(saut) {
    const N = AQXP.niveau().L,
      de = q$(".clz-de"),
      y = de.scrollTop;
    tete();
    let h = "";
    for (let L = 1; L <= NMAX; L++) h += rangee(L, N);
    q$(".clz-l").innerHTML = h;
    P.obs && P.obs.disconnect();
    P.obs = new IntersectionObserver(
      (E) =>
        E.forEach((e) => {
          if (!e.isIntersecting) return;
          P && P.obs.unobserve(e.target);
          e.target.querySelectorAll("img[data-x]").forEach((i) => {
            const [k, id] = i.dataset.x.split(":");
            i.src = src({ k, id });
            i.removeAttribute("data-x");
          });
        }),
      { root: de, rootMargin: "500px 0px" },
    );
    P.o.querySelectorAll("[data-li]").forEach((l) => P.obs.observe(l));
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
    const five = "<i></i>".repeat(5);
    o.innerHTML = `<div class="clz-hd"><div class="clz-hf" aria-hidden="true">${five}</div><div class="clz-ht"></div><div class="clz-te"></div></div><div class="clz-bo"><div class="clz-fd" aria-hidden="true">${five}</div><div class="clz-de" tabindex="0" aria-label="${T("Récompenses des paliers")}"><div class="clz-l"></div></div></div><div class="clz-bb" aria-live="polite"></div>`;
    document.body.appendChild(o);
    P = { o, sel: null, m: -1 };
    crediter();
    dessiner(1);
    let r = 0;
    q$(".clz-de").addEventListener("scroll", () => r || (r = requestAnimationFrame(() => ((r = 0), monde()))), { passive: true });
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
    P = null;
    rendre(o);
    o.classList.remove("on");
    setTimeout(() => o.remove(), 460);
  }
  /* montrer un objet là où il se trouve : boutique, « Chez Zeni », « Mes aquariums » */
  function voir(x) {
    fermer();
    fermerCarte();
    if ("z" === x.k) return void ZJE.ouvrir({ on: ZJ.de(x.id).k });
    if ("a" === x.k) return void AQMES.ouvrir();
    boutique(("f" === x.k ? "f:" : "d:") + x.id);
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
  function scene() {
    const d = (L) => src({ k: "d", id: paires()[L - 1][1] }),
      z = (c, l, vb, pose, cle) => `<img class="z ${c}" alt="" src="${uri("sc:" + c, () => zeni(l, vb, pose, cle))}">`,
      V = "-32 -66 64 68",
      v = (id) => ZJ.de(id).v;
    return `<div class="clz-sn" aria-hidden="true" style="background-image:${fond(1)}"><img class="t" alt="" src="${d(20)}"><img class="l1" alt="" src="${d(24)}"><img class="l2" alt="" src="${d(24)}"><i class="po"></i><i class="po dr"></i><i class="so"></i>${z("a", { c: v("c_aurore"), e: v("e_6") }, V)}${z("b", { c: v("c_arcenciel") }, V)}${z("c", { a: v("astronaute") }, V)}${z("d", { e: v("e_cerisier") }, V)}${z("m", { a: v("ailes") }, "-36 -66 74 68", "ok", 1)}</div>`;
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
    T(!x || x.cad ? "Une seule fois, en dollars canadiens, taxes en sus. Les décors s’achètent avec tes bulles." : "Une seule fois. Les décors s’achètent avec tes bulles.");
  const mettrePrix = (o, x) => {
    o.querySelector(".clz-kb em").textContent = x ? T(x.p) : "";
    o.querySelector(".clz-ra2").hidden = !(x && x.r);
    o.querySelector(".clz-cd small").textContent = petit(x);
  };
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
  /* « En savoir plus » (v2073, demandé) : ce que fait vraiment le code. Deux rangées qui glissent : à l'achat (paliers déjà
     atteints : bulles et tenues offertes, décors à acheter en bulles) et plus tard (une case par palier, « Palier 18 » en
     toutes lettres). Toucher une case = le chemin à ce palier. XP et soins : niveaux-xp.js ; contenu : donnees(). */
  const FLE = (d) => `<button type="button" class="clz-fl ${d < 0 ? "g" : "d"}" data-c="gl" data-d="${d}" aria-label="${T(d < 0 ? "Voir avant" : "Voir la suite")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg></button>`;
  function savoir(N) {
    const im = (k, id) => `<img alt="" src="${src({ k, id })}">`,
      bt = donnees(N).g.find((x) => "t" === x.k),
      TN = ZJ.enPasse().slice().sort((a, b) => a.but - b.but),
      rg = (c, h) => `<div class="clz-gl"><div class="clz-fs">${FLE(-1)}${FLE(1)}</div><div class="clz-rg ${c}">${h}</div></div>`,
      cs = (L, k, i, n, t, c) => `<button type="button" class="clz-cs ${c || ""}" data-c="aller" data-l="${L}" data-k="${k}" data-q="${k}"><span class="im">${i}</span><b>${n}</b><i>${t}</i></button>`,
      li = (c, i, t, d) => `<li class="${c}"><span class="im">${i}</span><div><h3>${t}</h3><p>${d}</p></div></li>`,
      tot = nb(total(N)),
      tout =
        cs(N, "b", D.seau(500), T("{n} bulles", { n: tot }), T("En cadeau"), "of") +
        TN.filter((x) => x.but <= N).map((x) => cs(x.but, "z", im("z", x.id), T(x.n), T("En cadeau"), "of")).join("") +
        paires()
          .slice(0, N)
          .map(([, id], i) => cs(i + 1, "d", im("d", id), T(deco(id).n), aDeco(id) ? T("Déjà à toi") : T("{n} bulles", { n: deco(id).p })))
          .join(""),
      tard = paires()
        .slice(N)
        .map(([, id], i) => {
          const L = N + 1 + i,
            z = TN.find((x) => x.but === L);
          return `<button type="button" class="clz-pa" data-c="aller" data-l="${L}" data-k="${z ? "z" : "d"}" data-q="${z ? "z" : "d"}"><b>${T("Palier {n}", { n: L })}</b><span class="im">${im("d", id)}${z ? im("z", z.id) : ""}${D.seau(bulles(L))}</span><i>${T(deco(id).n)}</i>${z ? `<i>${T(z.n)}</i>` : ""}<i>${T("+ {n} bulles", { n: bulles(L) })}</i></button>`;
        })
        .join("");
    return (
      `<div class="clz-sv"><h2 id="clzs">${T("Tout ce que la clé ouvre")}</h2><div class="clz-gu" tabindex="0" style="background-image:linear-gradient(#0b2c45b8,#0b2c45d9),${fond(mo(N))}"><ul>` +
      `<li class="ach"><h3>${T("Dès l’achat")}</h3><p>${T("Tu es au palier {n}.", { n: N })} ${T(N >= TN[0].but ? "Les bulles et les tenues sont offertes. Les décors arrivent dans ta boutique, et tu les achètes avec tes bulles." : N > 1 ? "Les bulles sont offertes. Les décors arrivent dans ta boutique, et tu les achètes avec tes bulles." : "Les bulles sont offertes. Le décor arrive dans ta boutique, et tu l’achètes avec tes bulles.")}</p>${rg("", tout)}</li>` +
      (tard
        ? `<li class="tar"><h3>${T("Plus tard")}</h3><p>${T("Chaque nouveau palier ouvre un décor de plus et t’offre des bulles. Certains t’offrent aussi une tenue.")}</p>${rg("pal", tard)}</li>`
        : `<li class="tar"><h3>${T("Tu as atteint tous les paliers")}</h3><p>${T("Tout s’ouvre dès l’achat, sans attendre.")}</p></li>`) +
      (tard ? li("ex", D.coq(N), T("Pour monter de palier"), T("Chaque bulle dépensée dans ton aquarium te fait avancer. Nourrir tes poissons, laver la vitre et réparer le filtre aussi.")) : "") +
      li("ex tr", im("f", AQPAL[0]) + im("d", paires()[14][0]) + (bt ? im("t", "verte") : ""), T("Toujours gratuit, sans la clé"), T(bt ? "À chaque palier : un poisson et un autre décor dans ta boutique, et une bouteille à la mer offerte." : "À chaque palier : un poisson et un autre décor dans ta boutique.")) +
      `</ul></div><button type="button" class="clz-sa" data-c="recul">${T("Revenir à la clé")}</button></div>`
    );
  }
  /* rangées : flèches selon la position, et glisser à la souris (au doigt, le défilement suffit) */
  function rangees(o) {
    o.querySelectorAll(".clz-gl").forEach((g) => {
      const r = g.querySelector(".clz-rg"),
        v = () => {
          g.classList.toggle("deb", r.scrollLeft < 6);
          g.classList.toggle("fin", r.scrollLeft + r.clientWidth > r.scrollWidth - 6);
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
  function pop(deco) {
    fermerPop(1);
    const a = aLui(),
      N = AQXP.niveau().L,
      d = (L) => `<img alt="" src="${src({ k: "d", id: paires()[L - 1][1] })}">`,
      br = (i, n, t) => `<li><span class="rd">${i}</span><b>${n}</b>${T(t)}</li>`,
      /* breloque à toucher : ouvre « En savoir plus » à sa partie (demandé) */
      bb = (k, i, n, t) => br(i, n, t).replace("<li>", `<li><button type="button" data-c="plus" data-s="${k}">`).replace("</li>", "</button></li>"),
      zi = (id) => `<img alt="" src="${src({ k: "z", id })}">`,
      tn = ZJ.enPasse().filter((x) => x.but <= N).length,
      peut = essai() || VENTE;
    const o = document.createElement("div");
    o.className = "clz-vo" + (a ? " ouv" : "") + (calme() ? " clm" : "");
    o.innerHTML =
      `<div class="clz-fe" role="dialog" aria-modal="true" aria-labelledby="clzp">${D.anse}<div class="clz-cd">${scene()}<div class="clz-tx"><h2 id="clzp">${T(a ? "La clé est à toi !" : "La clé de Zeni")}</h2>` +
      (a
        ? `<p>${N > 1 ? T("Tes {n} premiers cadenas viennent de s’ouvrir. Les décors t’attendent en boutique.", { n: N }) : T("Ton premier cadenas vient de s’ouvrir. Son décor t’attend en boutique.")}</p><ul class="clz-br${tn ? "" : " deux"}">${br(d(16), N, N > 1 ? "décors" : "décor")}${br(D.seau(500), nb(total(N)), "bulles")}${tn ? br(zi("ailes"), tn, tn > 1 ? "tenues" : "tenue") : ""}</ul><button type="button" class="clz-kb" data-c="chemin">${D.etiq(322, T("Voir mon chemin"))}</button>${essai() && !UNL() ? `<button type="button" class="clz-lk" data-c="rendre">${T("Rendre la clé (essai)")}</button>` : ""}`
        : `<p>${T(deco ? "Il te faut la clé de Zeni pour l’acheter. Elle ouvre tous tes cadenas dorés, palier après palier." : "Zeni te confie sa clé. Elle ouvre tous tes cadenas dorés, palier après palier.")}</p><ul class="clz-br">${bb("d", d(20), NMAX, "décors")}${bb("b", D.seau(500), nb(total(NMAX)), "bulles")}${bb("z", zi("c_arcenciel"), ZJ.enPasse().length, "tenues")}</ul>${PLUS()}<div class="clz-ra2" hidden>${T("Prix de lancement jusqu’au 31 janvier")}</div><button type="button" class="clz-kb${peut ? "" : " non"}" data-c="ach" data-cle-achat>${D.etiq(322, `${T(peut ? "Prendre la clé" : "Bientôt")}<em></em>`)}</button><small></small><div class="clz-ba"><button type="button" class="clz-sa" data-c="plus">${T("En savoir plus")}</button><button type="button" class="clz-lk" data-c="fin">${T("Plus tard")}</button></div>`) +
      "</div></div></div>";
    document.body.appendChild(o);
    F = o;
    if (!a) {
      const app = inStore() && window.CalmosBilling && CalmosBilling.prix;
      mettrePrix(o, app ? null : prixSite());
      app && prixApp().then((x) => o.isConnected && mettrePrix(o, x), () => {});
    }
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
          rg.scrollLeft = l.offsetLeft - 8;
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
        c = b ? b.dataset.c : e.target === o ? "fin" : "";
      if ("fin" === c) fermerPop();
      else if ("plus" === c) plus(b.dataset.s);
      else if ("gl" === c) {
        const g = b.closest(".clz-gl").querySelector(".clz-rg");
        g.scrollBy({ left: +b.dataset.d * g.clientWidth * 0.75, behavior: calme() ? "auto" : "smooth" });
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
    const b = o.querySelector(".clz-kb");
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
  async function acheter(b) {
    if (aLui()) return;
    if (essai()) return donner();
    if (!VENTE || !shopOn()) return shToast(T("La clé de Zeni arrive bientôt."));
    if (b.dataset.busy) return;
    ((b.dataset.busy = 1), (b.style.opacity = 0.6));
    const r = await (inStore() && window.CalmosBilling ? CalmosBilling.buy("cle_zeni") : fbShop.buy("cle_zeni"));
    (delete b.dataset.busy, (b.style.opacity = ""));
    if (r && "login" === r.err) shToast(T("Connecte-toi à ton compte (Réglages) pour prendre la clé."));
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
      l % 10 || sup.push(`<div class="clz-su"><img class="aq" alt="" src="${vig("bcdef"[l / 10 - 1])}"><span><small>${T("Aquarium à acheter")}${window.AQJ && AQJ.ACH ? " · " + AQJ.ACH.prix["bcdef"[l / 10 - 1]].toLocaleString("fr-FR") + " 🫧" : ""}</small><b>${T(OUV[l / 10 - 1])}</b></span></div>`);
    const o = document.createElement("div");
    o.className = "clz-nv" + (calme() ? " clm" : "");
    o.innerHTML =
      `<div class="clz-cn" role="dialog" aria-modal="true" aria-label="${T("Palier {n}", { n: L })}"><div class="clz-cf" style="background-image:${fond(mo(L))}"></div><div class="clz-cp">${D.collier()}${D.coq(L)}</div><h2>${T("Nouveau dans ta boutique")}</h2><div class="clz-cg">${li(G)}</div>` +
      (a
        ? `<div class="clz-ck a"><div class="clz-ps">${D.soc}${li(p)
            .replace(/<li>\+[^<]*<\/li>/, () => `<li>${T("+ {n} bulles", { n: nb((p.find((x) => "b" === x.k) || {}).s || bulles(L)) })}</li>`)}</div></div>`
        : `<button type="button" class="clz-ck" data-c="pop"><span class="clz-c p ferme"><span class="clz-pl">${D.soc}${n.p.map((x) => `<span class="clz-it k-${x.k}">${art(x, 1)}</span>`).join("")}${D.clo}<span class="clz-gc">${D.cad}</span></span></span><span class="tx">${D.etiq(262, T("Clé de Zeni"))}${n.p.map((x) => `<b>${T(x.n)}</b>`).join("")}</span></button>`) +
      `${sup.join("")}<button type="button" class="clz-bl" data-c="bq">${T("Voir dans la boutique")}</button><button type="button" class="clz-lk" data-c="fin">${T("Continuer")}</button></div>`;
    document.body.appendChild(o);
    C = o;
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
  return { VENTE, ouvrir, fermer, pop, carte, donner, crediter, aLui, faut, deLaCle, paires, total, donnees, maj };
})();
window.CLEZ = CLEZ;
