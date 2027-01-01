/* ===== Tutoriels : Zeni te montre =====
   On apprend en jouant (v2122, remplace tutoriel.js et tutoriels-jeux.js). Le niveau commence tout de suite, le jeu répond
   toujours, il n'y a rien à fermer : Zeni nage sur son étoile et montre le vrai geste, avec une seule phrase courte.
   Il recule dès que le joueur touche l'écran et revient s'il hésite.
   ✕ (.gdx) : dans le coin de chaque bulle, il passe le tutoriel en cours, et seulement lui. Les cartes du début ont le même (croix()).
   Réglages › Tutoriels (TJ.couper, tu:off) : éteint, aucun tutoriel ne vient plus, sans rien noter comme vu ;
   « Revoir le tutoriel » et « Visite guidée », demandés par le joueur, marchent toujours.
     TJ.ajouter(id, { ecran: () => vrai quand l'écran du jeu est prêt, garde?: () => faux = on s'en va (sinon ecran),
                      v?: version (les joueurs qui ont déjà vu cette version ne revoient rien),
                      etapes: [ { t (ou () => phrase qui suit le jeu, ou avant() { this.t = … }), pc?: phrase à la souris,
                                  sel? | cible?: () => [x, y] | trajet?: () => [[x, y], …]  points de l'écran, tenir?: 1 = garder le doigt,
                                  halo?, evite?: "sélecteur", ["…"] ou () => [rect…],
                                  jusqua?: () => vrai quand c'est réussi (sans jusqua : simple phrase, un toucher ou le temps l'efface),
                                  saute?, quand?: on attend ce moment pour montrer, avant?, apres?: ms avant de montrer (550),
                                  fige?: 1 = jeu en temps réel arrêté jusqu'à ce que le joueur touche l'écran, v? } ],
                      fin?: phrase de la fin ("" = aucune), bref?: 1 = une ou deux phrases, sans fin ni étincelles,
                      sur?: fenêtre par-dessus laquelle Zeni reste (« #aqnm »),
                      tait?: 1 = la bulle s'efface tant que la phrase (variable) est vide,
                      nouveau?: 1 = pastille « Nouveau », evite?: ce que la bulle cache le moins possible, pendant?: à chaque tour,
                      aides?: [ { id, si: (repos, depuis) en s => vrai au bon moment, t, pc?, sel | cible | trajet } ] });
   memo: 0 = rien n'est gardé (le début de l'app, la visite guidée) : TJ.oublier(id) puis TJ.lancer(id) pour le refaire.
   Les aides viennent une seule fois chacune, au moment utile, et seulement après ce tutoriel (jamais pour ceux qui avaient vu l'ancien).
   Au plus 3 gestes par jeu ; chaque nouveauté de gameplay a son petit tutoriel à elle. Texte variable : T("… {n} …", { n }).
   Réglages gardés : tj:<id> = version vue (-1 = « Revoir le tutoriel ») ; tja:<id> = aides déjà données ; tjn = retrouver() déjà fait. */
(() => {
  /* minuteries d'origine : Zeni continue quand il arrête le jeu un instant (shared/ui/pause.js) */
  const RW = window.__pzRaw || {},
    rAF = RW.rAF || requestAnimationFrame.bind(window),
    sT = RW.sT || setTimeout.bind(window),
    now = RW.now || Date.now,
    K = "tj:",
    KA = "tja:",
    D = {},
    calme = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches,
    souris = () => typeof Appareil !== "undefined" && Appareil.souris(),
    faits = new Set(), // tutoriels sans mémoire (memo: 0) déjà faits depuis l'ouverture
    coupe = () => !!st.get("tu:off", 0), // Réglages › Tutoriels
    /* éteint, il ne reste que le début de l'app et ce que le joueur redemande (-1 = « Revoir le tutoriel ») */
    permis = (id) => !coupe() || /^debut-/.test(id) || vu(id) < 0,
    vu = (id) => (faits.has(id) ? 1 : +st.get(K + id, 0) || 0),
    ver = (d) => Math.max(d.v || 1, ...d.etapes.map((e) => e.v || 1)),
    essai = (f, d) => {
      try {
        return f();
      } catch (e) {
        return d;
      }
    };
  /* le ✕ d'une bulle ou d'une carte : 48 px à toucher, 30 visibles (guide.css) */
  const croix = () => `<button class="gdx" type="button" aria-label="${T("Passer le tutoriel")}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;
  let S = null, // tutoriel en cours
    G = null, // ses pièces
    nz = 0;
  const zeni = () => {
    /* dégradés au nom unique : un Zeni caché ailleurs dans la page ne doit pas effacer les couleurs de celui-ci */
    const u = "gd" + ++nz,
      s = (typeof GUYAQ === "string" ? (window.ZJ ? ZJ.h(GUYAQ, { sans: "ami effet" }) : GUYAQ) : "").replace(/\bid="([\w-]+)"/g, `id="${u}$1"`).replace(/url\(#([\w-]+)\)/g, `url(#${u}$1)`);
    return `<svg viewBox="-32.5 -65 65 88" aria-hidden="true">${s}</svg>`;
  };
  const vis = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length) || null,
    milieu = (s) => {
      const e = typeof s === "string" ? vis(s) : s;
      if (!e) return null;
      const r = e.getBoundingClientRect();
      /* coupé par le bas de l'écran : le milieu de ce qu'on en voit */
      const bas = r.bottom > innerHeight && r.top < innerHeight - 10 ? innerHeight : r.bottom;
      return [r.left + r.width / 2, (r.top + bas) / 2];
    },
    rects = (x) => {
      if (typeof x === "function") x = x();
      return (Array.isArray(x) ? x : [x])
        .map((e) => {
          if (typeof e === "string") e = vis(e);
          if (e && e.getBoundingClientRect) {
            const r = e.getBoundingClientRect();
            return { left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom, rx: Math.min(34, (parseFloat(getComputedStyle(e).borderRadius) || 8) + 3) };
          }
          return e && { ...e, right: e.right ?? e.left + e.width, bottom: e.bottom ?? e.top + e.height };
        })
        .filter(Boolean);
    },
    tf = (x, y, e = 1, r = 0) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${e})`,
    points = (e) =>
      essai(() => {
        const p = e.trajet ? e.trajet() : e.cible ? e.cible() : e.sel ? milieu(e.sel) : null;
        return p && p.length ? (typeof p[0] === "number" ? [p] : p) : null;
      }, null);

  /* ---------- les pièces : créées une fois par jeu, à taille fixe ; seuls transform et opacity changent (aucun calque créé en jouant) ---------- */
  function monter(n, nouveau) {
    const pastilles = n > 1 ? "<i></i>".repeat(n) : "";
    if (!G) {
      const g = document.createElement("div");
      g.id = "gd";
      g.innerHTML =
        `<svg class="gdh" aria-hidden="true"></svg><div class="gdt">${"<i></i>".repeat(10)}</div><i class="gdr"></i>` +
        `<div class="gdb"><div class="gdc"><p role="status"></p><div class="gdp" aria-hidden="true"></div><b class="gdn">${T("Nouveau")}</b>${croix()}</div></div>` +
        `<div class="gdz"><div>${zeni()}</div></div><div class="gde">${"<i></i>".repeat(7)}</div>`;
      document.body.appendChild(g);
      const q = (s) => g.querySelector(s);
      q(".gdx").addEventListener("click", (e) => {
        e.stopPropagation();
        /* la bulle vient d'arriver sous le doigt : ce toucher était pour le jeu */
        (e.detail && now() - G.la < 450) || passer();
      });
      G = { g, h: q(".gdh"), t: [...g.querySelectorAll(".gdt i")], r: q(".gdr"), b: q(".gdb"), c: q(".gdc"), p: q("p"), z: q(".gdz"), e: [...g.querySelectorAll(".gde i")], n: q(".gdn"), a: [] };
    } else {
      G.fuite && G.fuite.cancel();
      G.a.splice(0).forEach((a) => a.cancel());
    }
    G.off = 0;
    G.hk = "";
    G.pl = null;
    G.b.classList.remove("ail");
    G.g.querySelector(".gdp").innerHTML = pastilles;
    G.d = [...G.g.querySelectorAll(".gdp i")];
    G.c.classList.toggle("nv", !!nouveau);
  }
  const demonter = () => {
      G && G.g.remove();
      G = null;
    },
    vider = () => {
      const g = G;
      G = null;
      g && (g.g.classList.remove("on"), sT(() => g.g.remove(), 600));
    };

  /* où mettre la bulle : en bas, en haut ou sur le côté, là où elle cache le moins ce qui sert */
  const places = () => {
    const W = innerWidth,
      H = innerHeight,
      h = H <= 700 ? 82 : 94,
      l = Math.min(W - 24, 460),
      x0 = (W - l) / 2,
      px = (k) => parseFloat(getComputedStyle(G.g).getPropertyValue(k)) || 0,
      barre = vis("#app .top,.nbtp"),
      nn = document.body.classList.contains("dbnu") ? null : vis("#nav"),
      /* barre du bas cachée par une fenêtre (carte d'un palier) : la bulle peut descendre jusqu'en bas */
      rn = nn && nn.getBoundingClientRect(),
      dn = rn && document.elementsFromPoint(rn.left + rn.width / 2, rn.top + rn.height / 2).find((x) => !x.closest("#gd,#db")),
      nav = nn && dn && nn.contains(dn) ? nn : null,
      haut = Math.max(px("padding-top"), barre ? barre.getBoundingClientRect().bottom : 0) + 12,
      bas = (nav ? nav.getBoundingClientRect().top - 6 : H - 24 - px("padding-bottom")) - h,
      L = [
        [x0, bas, l],
        [x0, haut, l],
      ];
    /* écran large : la place est sur les côtés du jeu */
    W > 900 && W > H && L.unshift([W * 0.04, H * 0.5 - h / 2, 330], [W * 0.96 - 330, H * 0.5 - h / 2, 330]);
    /* écran haut : aussi entre les deux, si le jeu y laisse un vide */
    H > 700 && L.push([x0, H * 0.3 - h / 2, l], [x0, H * 0.72 - h / 2, l]);
    /* un jeu peut proposer sa place, [x, y, largeur], essayée en premier (Matchalot, écran large) */
    const pr = essai(() => S.d.place && S.d.place(h), null);
    pr && L.unshift(pr);
    return L.map((p) => [...p, h]);
  };
  const cout = ([x, y, w, h], Z) =>
    Z.reduce((s, r) => s + (r.p || 1) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top)) * Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)), 0);
  const zones = (e) => {
    const L = essai(() => (S.d.evite ? rects(S.d.evite) : []), []),
      P = points(e);
    /* ce que Zeni montre compte bien plus que le reste du jeu */
    P && L.push({ p: 8, left: Math.min(...P.map((p) => p[0])) - 24, right: Math.max(...P.map((p) => p[0])) + 24, top: Math.min(...P.map((p) => p[1])) - 30, bottom: Math.max(...P.map((p) => p[1])) + 26 });
    e.halo && L.push(...essai(() => rects(e.halo), []).map((r) => ({ ...r, p: 8 })));
    e.evite && L.push(...essai(() => rects(e.evite), []));
    return L;
  };
  const FORT = 3000, // px² pondérés : au-delà, la bulle gêne vraiment ce que Zeni montre
    gene = (Z) => cout(G.pl, Z.filter((r) => r.p > 1)) >= FORT,
    choisir = (Z) => places().reduce((a, b) => (cout(b, Z) < cout(a, Z) - 1 ? b : a));
  function loger([x, y, w, h]) {
    G.pl = [x, y, w, h];
    G.g.style.setProperty("--gx", (x + 76).toFixed(1) + "px");
    G.g.style.setProperty("--gl", (w - 76).toFixed(1) + "px");
    G.g.style.setProperty("--gy", y.toFixed(1) + "px");
    G.repos = [x + 34, y + h / 2 + 22];
  }
  const poser = () => (G.z.style.transform = tf(...G.repos));

  /* ---------- gestes ---------- */
  const anim = (e, k, o) => {
    const a = e.animate(k, { fill: "both", ...o });
    G.a.push(a);
    return a;
  };
  /* Zeni part de sa place, fait le geste avec son sillage de bulles, puis revient ; renvoie sa durée */
  function montrer(P, tenir) {
    if (!G || !P || !P.length) return 0;
    ranger();
    const lent = calme() ? 1.5 : 1,
      seul = P.length === 1,
      vrai = P[0];
    /* un seul point à toucher : Zeni se pose à côté, pour qu'on voie ce qu'il montre */
    if (seul) P = [[P[0][0] + (P[0][0] > innerWidth - 60 ? -26 : 26), P[0][1] + 15]];
    const R = G.repos,
      d = [0];
    let L = 0;
    for (let i = 1; i < P.length; i++) d.push((L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])));
    const va = (260 + Math.hypot(P[0][0] - R[0], P[0][1] - R[1]) * 1.5) * lent,
      geste = (seul ? (tenir ? 1900 : 760) : Math.min(4200, 420 + L * 4.2)) * lent,
      tot = va + 240 + geste + 320 + va + 100,
      o = (t) => Math.min(1, t / tot),
      mil = [(R[0] + P[0][0]) / 2 + (P[0][1] < R[1] ? 26 : -26), (R[1] + P[0][1]) / 2],
      F = P[P.length - 1],
      K = [
        { offset: 0, transform: tf(...R), easing: "ease-in" },
        { offset: o(va * 0.5), transform: tf(...mil, 0.92, -8), easing: "ease-out" },
        { offset: o(va), transform: tf(...P[0], 0.78) },
        { offset: o(va + 200), transform: tf(...P[0], 0.68) },
      ];
    if (seul && tenir) K.push({ offset: o(va + 240 + geste), transform: tf(...P[0], 0.68) });
    else if (seul) K.push({ offset: o(va + 420), transform: tf(...P[0], 0.78) }, { offset: o(va + 640), transform: tf(...P[0], 0.68) }, { offset: o(va + 240 + geste), transform: tf(...P[0], 0.78) });
    else for (let i = 1; i < P.length; i++) K.push({ offset: o(va + 240 + (geste * d[i]) / (L || 1)), transform: tf(...P[i], 0.68) });
    K.push({ offset: o(va + 240 + geste + 220), transform: tf(...F, 0.78), easing: "ease-in-out" }, { offset: 1, transform: tf(...R) });
    anim(G.z, K, { duration: tot });
    /* onde sous l'appui */
    anim(G.r, [{ transform: tf(...vrai, 0.4), opacity: 0 }, { transform: tf(...vrai, 0.5), opacity: 0.95, offset: 0.12 }, { transform: tf(...vrai, 1.25), opacity: 0 }], { delay: va + 160, duration: 720 * lent, iterations: seul ? (tenir ? 3 : 2) : 1, easing: "ease-out" });
    /* sillage */
    if (!seul)
      G.t.forEach((e, k) => {
        const u = (k + 0.5) / G.t.length,
          s = u * L;
        let i = 1;
        while (i < d.length - 1 && d[i] < s) i++;
        const v = (s - d[i - 1]) / (d[i] - d[i - 1] || 1),
          x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * v,
          y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * v,
          c = k % 2 ? 1 : 0.7;
        anim(e, [{ transform: tf(x, y, 0.3 * c), opacity: 0 }, { transform: tf(x, y, c), opacity: 1, offset: 0.12 }, { transform: tf(x, y - 3, c), opacity: 1, offset: 0.72 }, { transform: tf(x + (k % 2 ? 4 : -4), y - 22, c * 1.1), opacity: 0 }], { delay: va + 240 + geste * u, duration: 1500 * lent });
      });
    return tot;
  }
  /* on range tout, en douceur : Zeni rentre à sa place d'où qu'il soit */
  function ranger() {
    if (!G) return;
    const c = getComputedStyle(G.z).transform,
      de = c === "none" ? tf(...G.repos) : c,
      bul = [G.r, ...G.t].map((e) => [e, getComputedStyle(e)]).map(([e, s]) => [e, s.opacity, s.transform]).filter((q) => +q[1] > 0.02);
    G.a.splice(0).forEach((a) => a.cancel());
    poser();
    G.a.push(G.z.animate([{ transform: de }, { transform: tf(...G.repos) }], { duration: 420, easing: "ease-out" }));
    bul.forEach(([e, op, t]) => G.a.push(e.animate([{ transform: t, opacity: op }, { transform: t, opacity: 0 }], { duration: 180 })));
  }
  /* réussi : l'étoile fait des étincelles, Zeni saute de joie */
  function bravo(p) {
    if (!G) return;
    const [x, y] = p || G.repos;
    calme() ||
      G.e.forEach((e, k) => {
        const a = (k / G.e.length) * 6.283 + 0.4,
          r = 34 + (k % 3) * 10;
        e.animate([{ transform: tf(x, y, 0.4), opacity: 0 }, { transform: tf(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, 1.1), opacity: 1, offset: 0.35 }, { transform: tf(x + Math.cos(a) * r, y + Math.sin(a) * r + 8, 0.5), opacity: 0 }], { duration: 760, easing: "ease-out" });
      });
    const [a, b] = G.repos;
    G.a.push(G.z.animate([{ transform: tf(a, b) }, { transform: tf(a, b - 20, 1.05, -7) }, { transform: tf(a, b, 1, 4) }, { transform: tf(a, b - 9, 1.02) }, { transform: tf(a, b) }], { duration: 780, delay: 380, easing: "ease-in-out" }));
    essai(() => (sfx(784, 0.05), sT(() => essai(() => sfx(1046, 0.05)), 90)));
  }
  /* « : ! ? » ne passent jamais seuls à la ligne */
  const colle = (t) => t.replace(/ ([:;!?»…])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
  function dire(t) {
    if (!G || G.txt === t) return;
    G.txt = t;
    G.c.classList.add("cache");
    sT(
      () => {
        if (!G || G.txt !== t) return;
        G.p.innerHTML = `<span>${colle(T(t))}</span>`;
        G.c.classList.remove("cache");
      },
      G.p.innerHTML ? 190 : 0,
    );
  }
  function halo(L) {
    if (!G) return;
    if (!L || !L.length) return G.h.classList.remove("on");
    const k = L.map((r) => [r.left, r.top, r.width, r.height].map(Math.round)).join("|");
    if (k !== G.hk) {
      G.hk = k;
      G.h.innerHTML = L.map((r) => {
        const a = `x="${(r.left - 3).toFixed(1)}" y="${(r.top - 3).toFixed(1)}" width="${(r.width + 6).toFixed(1)}" height="${(r.height + 6).toFixed(1)}" rx="${r.rx || 10}"`;
        return `<rect class="b" ${a}/><rect ${a}/>`;
      }).join("");
    }
    G.h.classList.add("on");
  }

  /* ---------- déroulé ---------- */
  const phrase = (e) => (e.pc && souris() && e.pc) || (typeof e.t === "function" ? e.t() : e.t) || "",
    lire = (t) => Math.min(11000, Math.max(5200, 2600 + 80 * t.replace(/<[^>]+>/g, "").length)),
    geler = (o) => window.__pzSil && (o ? __pzSil.on() : __pzSil.off()),
    montre = () => rAF(() => G && !G.off && !G.g.classList.contains("on") && ((G.la = now()), G.g.classList.add("on")));
  function lancer(id) {
    const d = D[id];
    if (!d || (S && S.fin !== 2)) return !1;
    const s = vu(id),
      E = d.etapes.filter((e) => s <= 0 || (e.v || d.v || 1) > s);
    if (!E.length) return !1;
    S = { id, d, i: -1, act: now(), E };
    monter(E.length, d.nouveau || s > 0);
    suite();
    boucle();
    return !0;
  }
  function suite() {
    if (!S || S.fin) return;
    const e = S.E[++S.i];
    if (!e) return fini();
    S.ok = 0;
    if (e.saute && essai(e.saute, !0)) return (G.d[S.i] && G.d[S.i].classList.add("ok"), suite());
    if (e.quand && !essai(e.quand, !1)) return void ((S.att = now()), (S.pret = 0)); // on attend le bon moment
    entrer(e);
  }
  /* la bulle gêne ce geste : elle s'efface, change de côté et revient */
  function placer(e, dit) {
    const Z = zones(e),
      P = gene(Z) ? choisir(Z) : G.pl;
    if (P[0] === G.pl[0] && P[1] === G.pl[1]) return dit && dit(), !1;
    G.b.classList.add("ail");
    sT(() => S && G && S.E[S.i] === e && (loger(P), ranger(), dit && dit(), G.b.classList.remove("ail")), 220);
    return !0;
  }
  function entrer(e) {
    S.att = 0;
    essai(() => e.avant && e.avant());
    const dit = () => dire((S.ph = phrase(e)));
    if (!G.pl) loger(choisir(zones(e))), poser(), dit();
    else placer(e, dit);
    S.t0 = now();
    S.prochain = S.t0 + (e.apres ?? 550);
    S.pret = 1;
    e.fige && geler(1);
    S.gele = !!e.fige;
    montre();
  }
  const memo = (id, passe) => {
    if (D[id].memo === 0) return void faits.add(id);
    st.set(K + id, ver(D[id]));
    D[id].aides && st.set(KA + id, passe ? "*" : "");
  };
  function fini() {
    memo(S.id);
    geler(0);
    const f = typeof S.d.fin === "function" ? essai(S.d.fin, "") : (S.d.fin ?? (S.d.bref ? "" : "À toi de jouer !"));
    if (!f) return partir();
    /* aucun geste à montrer à ce niveau : Zeni dit seulement sa dernière phrase */
    G.pl || (loger(choisir(zones({}))), poser(), montre());
    const s = S;
    S.fin = 1;
    S.act = now();
    halo(null);
    dire(f);
    ranger();
    sT(() => S === s && S.fin === 1 && partir(), Math.max(2400, 1100 + 45 * f.length));
  }
  /* Zeni s'en va ; les petites aides restent prêtes */
  function partir() {
    if (S) (S.fin = 2), (S.aide = null), (S.act = now()), (S.t2 = S.t2 || S.act);
    if (!G || G.off) return;
    G.off = 1;
    halo(null);
    if (!calme() && G.repos) G.fuite = G.z.animate([{ transform: tf(...G.repos) }, { transform: tf(G.repos[0] + 10, G.repos[1] - 14, 1.02, -6), offset: 0.3 }, { transform: tf(-90, G.repos[1] - 60, 0.9, -14) }], { duration: 620, easing: "ease-in", fill: "forwards" });
    G.g.classList.remove("on");
  }
  function passer() {
    if (window.DEBUT && DEBUT.passable()) return DEBUT.passer(); // le début de l'app : un seul tutoriel, du premier écran au dernier
    if (!S) return;
    geler(0);
    if (S.fin !== 2) memo(S.id, 1);
    else st.set(KA + S.id, "*"); // ✕ sur une aide : plus d'aides pour ce jeu
    partir();
    S.passe = 1;
  }
  const garde = (d) => !!essai(() => (d.garde ? d.garde() : d.ecran()), !1),
    /* une fenêtre par-dessus le jeu, ou le clavier ouvert (sauf la fenêtre où ce tutoriel se passe : sur) */
    FEN = "#mar,.rlo,#apm,.sfr,.cmqp,#famlock,#apsc,#zjo,.pou-cad,.clz,.clz-nv,.clz-vo,.aqnv,#semo,#dsbv,#vzsh,#rmov,.ccov,.ntp,.plo",
    /* L : fenêtres déjà trouvées (la veille en cherche une fois pour toutes les leçons, v2281 : c'était une recherche par leçon, 3 fois par seconde) */
    dessus = (d, L) => !!(document.activeElement && document.activeElement.matches("textarea,input:not([type=checkbox],[type=radio],[type=range])")) || (L || [...document.querySelectorAll(FEN)]).some((x) => !(d && d.sur && x.matches(d.sur))) || !!(window.DEBUT && DEBUT.passable() && DEBUT.fenetre()),
    restent = (id) => {
      const a = st.get(KA + id, null);
      return D[id].aides && typeof a === "string" && a !== "*" ? D[id].aides.filter((x) => !a.split(",").includes(x.id)) : [];
    };
  let bT = 0;
  function boucle() {
    clearTimeout(bT);
    if (!S) return;
    bT = sT(boucle, S.fin === 2 && !S.aide ? 450 : 130);
    if (!garde(S.d)) return arreter();
    const t = now(),
      e = S.E && S.E[S.i];
    /* une fenêtre s'est ouverte par-dessus : on attend derrière */
    if (dessus(S.d)) {
      G && G.g.classList.remove("on");
      S.cache = 1;
      S.act = S.t0 = t;
      S.prochain = t + 900;
      return;
    }
    if (S.cache) (S.cache = 0), G && !G.off && !S.att && !S.muet && montre();
    if (S.fin !== 2) S.d.pendant && essai(S.d.pendant);
    if (S.fin) return void (S.fin === 2 && aider(t));
    if (!e || S.ok) return;
    if (S.att) {
      if (essai(e.quand, !1)) return entrer(e);
      t - S.att > 1300 && G.g.classList.remove("on");
      return;
    }
    const simple = !e.jusqua,
      ok = simple ? t - S.t0 > (e.duree || lire(phrase(e))) || (S.doigt && S.doigt.t > S.t0 + 700) : essai(e.jusqua, !1);
    if (ok) {
      S.ok = 1;
      geler(0);
      const P = points(e);
      halo(null);
      ranger();
      simple || S.d.bref || bravo((e.eclat && essai(e.eclat)) || (S.doigt && t - S.doigt.t < 1500 && [S.doigt.x, S.doigt.y]) || (S.vu && S.vu[S.vu.length - 1]) || (P && P[P.length - 1]));
      G.d[S.i] && G.d[S.i].classList.add("ok");
      return void sT(suite, simple ? 120 : S.E[S.i + 1] && S.E[S.i + 1].fige ? 260 : 850);
    }
    e.halo && halo(essai(() => rects(e.halo), null));
    if (typeof e.t === "function" && !(e.pc && souris())) {
      /* la phrase suit ce qui se passe (la prochaine lettre, l'étape suivante du plat…) */
      const p = essai(e.t, "");
      /* tait : rien à dire pour l'instant, la bulle s'efface ; elle revient déjà à la bonne place */
      if (S.d.tait && !p && !S.muet) (S.muet = 1), ranger(), halo(null), G.g.classList.remove("on");
      if (p && S.muet) {
        S.muet = 0;
        S.ph = p;
        loger(choisir(zones(e)));
        poser();
        dire(p);
        S.prochain = t + 550;
        montre();
      } else if (p && p !== S.ph) {
        S.ph = p;
        placer(e, () => dire(p));
        S.touche || (S.prochain = Math.min(S.prochain, t + 700));
      }
    }
    if (t >= S.prochain && !S.touche) {
      const P = points(e);
      if (!P) return void (S.prochain = t + (simple ? 1e9 : 350));
      /* petit écran : ce qu'il montre est plus bas dans la page, on y descend (deux fois au plus) */
      const bas = Math.max(...P.map((p) => p[1])) + 34 - innerHeight;
      if (bas > 34 && document.scrollingElement.scrollHeight > innerHeight + 4 && (S.desc || 0) < 2) {
        S.desc = (S.desc || 0) + 1;
        S.prochain = t + 600;
        return scrollBy({ top: bas, behavior: calme() ? "instant" : "smooth" });
      }
      if (typeof e.t === "function" && placer(e)) return void (S.prochain = t + 500); // ce qu'il montre vient d'apparaître sous la bulle
      S.vu = P;
      S.prochain = t + montrer(P, e.tenir) + 1300;
    }
  }
  /* les petites aides, une seule fois chacune, quand le joueur hésite ou découvre quelque chose */
  function aider(t) {
    if (S.aide) {
      if (S.aide.f || t - S.aide.t > lire(phrase(S.aide.a)) + 600) partir();
      else if (t >= S.prochain && !S.touche) {
        const P = points(S.aide.a);
        S.prochain = t + (P ? montrer(P) + 1400 : 1e9);
      }
      return;
    }
    if (S.touche || (G && !G.off) || S.passe) return;
    const r = (t - S.act) / 1000,
      a = restent(S.id).find((a) => essai(() => a.si(r, (t - S.t2) / 1000), !1));
    if (!a) return;
    st.set(KA + S.id, [st.get(KA + S.id, ""), a.id].filter(Boolean).join(","));
    essai(() => a.avant && a.avant());
    monter(0);
    loger(choisir(zones(a)));
    poser();
    dire(phrase(a));
    a.halo && halo(essai(() => rects(a.halo), null));
    S.aide = { a, t };
    S.prochain = t + 700;
    montre();
  }
  function arreter() {
    geler(0);
    S = null;
    clearTimeout(bT);
    vider();
  }
  ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((k) =>
    addEventListener(
      k,
      (ev) => {
        if (!S || (ev.target.closest && ev.target.closest(".gdx"))) return;
        const t = now();
        /* souris : bouger suffit pour repartir (les jeux qui la suivent) */
        if (S.gele && (k === "pointerdown" || (ev.pointerType === "mouse" && t - S.t0 > 900))) (S.gele = !1), geler(0);
        if (k === "pointermove" && !S.touche) return;
        S.doigt = { x: ev.clientX, y: ev.clientY, t };
        S.act = t;
        if (k === "pointerdown") {
          S.touche = 1;
          G && !G.off && !S.ok && S.pret !== 0 && ranger();
          S.aide && t - S.aide.t > 500 && (S.aide.f = 1);
        } else if (k !== "pointermove") {
          S.touche = 0;
          S.prochain = t + 3200; // il a essayé : on lui laisse le temps avant de remontrer
        }
      },
      { capture: !0, passive: !0 },
    ),
  );
  addEventListener(
    "keydown",
    () => {
      if (!S) return;
      const t = now();
      S.act = t;
      S.prochain = Math.max(S.prochain || 0, t + 3200);
      S.gele && ((S.gele = !1), geler(0));
      S.aide && t - S.aide.t > 500 && (S.aide.f = 1);
      S.E && S.E[S.i] && !S.E[S.i].jusqua && t - S.t0 > 700 && (S.doigt = { x: 0, y: 0, t });
    },
    !0,
  );
  let rz = 0;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = sT(() => {
      if (!S || !G || G.off) return;
      const e = S.aide ? S.aide.a : S.E[S.i];
      if (!e) return;
      loger(choisir(zones(e)));
      ranger();
    }, 250);
  });
  const occupe = () => !!S && S.fin !== 2;
  /* Joueurs d'avant, une seule fois (tjn) : l'ancien tutoriel, même passé, avait noté le jeu comme vu, avec la même clé. Un jeu ouvert
     où rien n'est encore réussi montre la nouvelle leçon à sa prochaine partie (-1) ; les jeux avancés ne revoient rien. */
  const AUTRES = { recif: "zr:lv", garde: "zg:lv", crabes: "zc:lv", bulles: "bz:lv", quizlong: "qzl:bq" };
  function retrouver() {
    st.set("tjn", 1);
    const F = new Set(pjJeux().map((r) => (/^pl(orb|eau|noel)$/.test(r[0]) ? "planetes" : r[0])));
    try {
      Object.keys(localStorage).some((k) => /^c:ctm:/.test(k)) && F.add("cherche");
    } catch (e) {}
    for (const id in D) {
      const g = /^regarde/.test(id) ? "cherche" : /^quiz/.test(id) ? "quiz" : id;
      if (vu(id) > 0 && ALL.some((x) => x.id === g) && !F.has(g) && !(AUTRES[id] && +st.get(AUTRES[id], 0) > 0)) st.set(K + id, -1);
    }
  }
  setInterval(() => {
    if (occupe() || (S && S.aide) || document.body.classList.contains("dgOn")) return; // Port-Calmos couvre tout et n'a pas de leçon ici : rien à guetter dessous
    st.get("tjn", 0) || coupe() || !window.pjJeux || essai(retrouver);
    const L = [...document.querySelectorAll(FEN)], f = dessus(null, L);
    const tait = window.DEBUT ? DEBUT.tait : () => !1; // début de l'app : lui seul parle
    for (const id in D) if (!tait(id) && permis(id) && vu(id) < ver(D[id]) && (!f || (D[id].sur && !dessus(D[id], L))) && essai(D[id].ecran, !1) && lancer(id)) return;
    if (S || f || coupe()) return;
    /* tutoriel déjà fait, il reste des petites aides : on veille en silence */
    for (const id in D)
      if (!tait(id) && D[id].aides && vu(id) > 0 && restent(id).length && garde(D[id])) {
        S = { id, d: D[id], fin: 2, act: now(), t2: now(), E: [], i: 0 };
        return boucle();
      }
  }, 350);

  window.TJ = {
    ajouter: (id, d) => (D[id] = d),
    lancer,
    vu,
    // -1 = demandé depuis « Revoir le tutoriel » (0 = jamais vu, qu'un jeu peut vouloir distinguer)
    revoir: (id) => st.set(K + id, -1),
    coupe,
    /* tous d'un coup : celui qui est à l'écran s'arrête tout de suite, « Revoir » en attente aussi ; rien d'autre n'est noté comme vu */
    couper(o) {
      st.set("tu:off", o ? 1 : 0);
      if (!o) return;
      for (const id in D) vu(id) < 0 && st.set(K + id, ver(D[id]));
      window.DEBUT && DEBUT.passable() ? DEBUT.passer() : S && arreter();
    },
    oublier: (id) => faits.delete(id),
    a: (id) => !!D[id],
    liste: () => Object.keys(D),
  };
  window.GUIDE = {
    milieu,
    colle,
    vis,
    zeni,
    croix,
    occupe,
    arreter,
    remontre: () => S && !S.fin && (S.prochain = now() + 120), // touché à côté : Zeni remontre tout de suite
    etat: () => S && { id: S.id, i: S.i, n: S.E.length, fin: S.fin || 0, att: !!S.att, ok: S.ok, aide: S.aide && S.aide.a.id, y: G && G.pl && G.pl[1], t: G && G.txt, P: S.aide ? points(S.aide.a) : S.fin || S.att || !S.E[S.i] ? null : points(S.E[S.i]), tenir: !!(S.E[S.i] || {}).tenir, simple: !!S.E[S.i] && !S.E[S.i].jusqua },
  };
  window.TU = { busy: occupe }; // ancien nom, encore demandé par quelques jeux

  /* « Revoir le tutoriel » dans la fiche des règles */
  essai(() => {
    const r0 = window.rulesOpen;
    window.rulesOpen = function (id) {
      const r = r0.apply(this, arguments);
      essai(() => {
        const p = r && D[id] && document.querySelector(".rlo .rlp");
        if (!p) return;
        const b = document.createElement("button");
        b.className = "rlb tjr";
        b.style.cssText = "margin:14px auto 0;display:flex";
        b.innerHTML = "<span>Revoir le tutoriel</span>"; // le chapeau est dessiné par fenetres-maree.css
        b.onclick = () => {
          TJ.revoir(id);
          const e = essai(D[id].ecran, !1);
          b.firstChild.textContent = T(e ? "C’est parti !" : "Il se lancera à ta prochaine partie.");
          setTimeout(() => {
            const x = document.querySelector(".rlo .rlx");
            x && x.click();
          }, e ? 300 : 1100);
        };
        p.appendChild(b);
      });
      return r;
    };
  });
})();
