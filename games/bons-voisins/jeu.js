// Bons voisins (id « voisins ») : écran de jeu. pVoisins(e) est appelé par start() (shared/ui/demarrage.js).
// Règles et solveur : regles.js ; envies de chaque espèce et ordre du carnet : envies.js ; niveaux : niveaux.js, puis generateur.js ;
// dessins et poissons du joueur : shared/salons/aide-les-poissons/dessins.js.
// Glisser un poisson de sa carte vers une case, ou toucher la carte puis la case. Les cases vertes (où il serait content) aident
// jusqu'au niveau 10, puis seulement aux niveaux qui expliquent une nouveauté (demandé) : VERTS. Un poisson posé
// montre un cœur, ou une moue. Toucher un poisson posé le reprend. Gagné : tout est placé et chacun est content.
// Un seul dessin par pièce : il va de sa carte à sa case et revient, sans copie ni fondu.
// Anti-clignotement : pièces, cœurs, moues et cases vertes existent dès le départ avec will-change ; seuls transform et opacity changent.
const VSN = { id: "voisins", n: "Bons voisins", ic: "", a: "#8ff0d8", b: "#1c6f93", t: "Aide les poissons", s: "Place chaque poisson à côté de ce qu’il aime.", w: "Tout le monde a trouvé sa place.", sp: "" };
ALL.push(VSN);
const VSNENV = { a: "Près d’une algue", c: "Près du corail", r: "Près d’un rocher", s: "Près d’un coquillage", t: "Près de la tortue", x: "Tout seul", m: "Avec deux amis", h: "Tout en haut", b: "Tout au fond" },
  VSNNON = { a: "Pas près d’une algue", c: "Pas près du corail", r: "Pas près d’un rocher", s: "Pas près d’un coquillage" },
  VSNDEC = { a: ["algues", "Algue"], c: ["corail", "Corail"], r: ["rocher", "Rocher"], s: ["coquillage", "Coquillage"] };
/* qui joue ce niveau : { p: un poisson par envie, fx: les installés }. Les poissons du joueur d'abord (chacun a l'envie de son
   espèce), à tour de rôle, puis des invités déjà dans le carnet */
function vsnEquipe(n, N) {
  const { CARNET, E, de } = VoisinsEnvies,
    ok = (id) => id !== "tortue" && FISH.some((f) => f.id === id),
    mes = APLD.mesPoissons(),
    miens = mes.filter((p) => ok(p.id)),
    pris = new Set(),
    qui = (id) => mes.find((p) => p.id === id) || { id, invite: 1 },
    tour = (L, d) => L.map((_, i) => L[(i + d) % L.length]),
    ouv = CARNET.slice(0, Math.max(6, Math.ceil(n / 2))),
    choix = (test, d) => {
      const id = [...tour(miens.map((p) => p.id), n + d), ...tour(ouv, n * 7 + d), ...CARNET, ...Object.keys(E)].find((x) => ok(x) && !pris.has(x) && test(x)) || "clown";
      pris.add(id);
      return qui(id);
    },
    neuf = n % 2 && CARNET[(n - 1) / 2],
    jn = neuf ? N.p.findIndex((p) => p.k === "f" && p.w === de(neuf)) : -1;
  jn >= 0 && pris.add(neuf);
  return {
    p: N.p.map((p, j) => (p.k === "T" ? qui("tortue") : p.k === "d" ? { dec: p.w } : j === jn ? qui(neuf) : choix((x) => de(x) === p.w, j))),
    fx: N.sol.filter((x) => x === "F" || x === "G").map((_, j) => choix(() => !0, j + 3)),
  };
}
function pVoisins(e) {
  const G = VoisinsRegles,
    NB = VoisinsNiveaux.length,
    N = G.lire(VoisinsNiveaux[lv] || VoisinsGen.creer(lv) || VoisinsNiveaux[30 + (lv % 30)]), // après 60 : créé ici (generateur.js)
    K = N.p.length,
    neuve = lv % 2 && !st.get("c:voisins:" + lv, !1) ? VoisinsEnvies.CARNET[(lv - 1) / 2] || "" : "", // sa page de carnet
    calme = APLD.calme(),
    lecon = [0, 10, 20].includes(lv),
    VERTS = lv < 10 || [10, 20, 30, 40].includes(lv),
    cartes = N.p.map((_, i) => i).filter((i) => N.p[i].fixe < 0), // les pièces à placer
    FX = N.sol.map((x, q) => (x === "F" || x === "G" ? q : -1)).filter((q) => q >= 0),
    TOTAL = K + FX.length, // dessins qui bougent : les pièces, puis les installés
    CO = cartes.length > 3, // cartes sur deux colonnes
    DIT = N.p.some((p) => p.no !== ""),
    CH = CO ? 78 : DIT ? 76 : 62,
    Z = 314 / N.c, // côté d'une case, en unités
    BW = 340,
    BH = Z * N.r + 26;
  let U = 1,
    CW = 356, // largeur d'une carte
    SW = 356,
    SH = 600,
    BX = 8, // coin du bassin dans la scène
    BY = 0,
    CX = 0, // coin des cartes
    CY = 0,
    pos = G.depart(N),
    sel = -1,
    fini = !1,
    hist = [],
    gestes = 0,
    eq = vsnEquipe(lv, N);
  if (e && e.p && e.eq && e.p.length === K) {
    const mes = APLD.mesPoissons(),
      p = G.depart(N),
      qui = (id) => mes.find((x) => x.id === id) || { id, invite: 1 },
      bon = (id) => FISH.some((f) => f.id === id);
    e.p.forEach((q, i) => p[i] < 0 && Number.isInteger(q) && q >= 0 && G.tient(N, G.carte(N, p), i, q) && (p[i] = q));
    pos = p;
    e.eq.length === TOTAL && e.eq.every((id, i) => (i < K && N.p[i].k === "d" ? !id : bon(id))) && (eq = { p: N.p.map((x, i) => (x.k === "d" ? { dec: x.w } : qui(e.eq[i]))), fx: FX.map((_, i) => qui(e.eq[K + i])) });
  }
  snap = () => ({ p: pos, eq: [...eq.p, ...eq.fx].map((p) => p.id || "") });
  const perso = (i) => (i < K ? eq.p[i] : eq.fx[i - K]),
    nomP = (p) => (p.dec ? T(VSNDEC[p.dec][1]) : p.invite ? T(FISH.find((f) => f.id === p.id).n) : p.nom),
    envie = (i) => T(N.p[i].k === "T" ? "Prend deux cases" : N.p[i].k === "d" ? (N.p[i].w === "a" ? "Pose-la où tu veux" : "Pose-le où tu veux") : VSNENV[N.p[i].w]),
    /* à qui va le « pas près de » : un décor, un installé ou une autre pièce */
    cible = (i) => {
      const x = N.p[i].no;
      return x === "" ? null : typeof x === "number" ? eq.p[x] : "FG".includes(x) ? eq.fx[FX.findIndex((q) => N.sol[q] === x)] : { dec: x };
    },
    non = (i) => {
      const c = cible(i);
      return c ? (c.dec ? T(VSNNON[c.dec]) : T("Pas près de {nom}", { nom: nomP(c) })) : "";
    },
    chez = (i) => (i < K ? pos[i] : FX[i - K]),
    ravi = (i, g = G.carte(N, pos)) => G.content(N, g, i, pos[i]);

  /* ---------- page ---------- */
  mt = "m";
  $("#nav").hidden = !0;
  keep();
  const Q = (s) => app.querySelector(s),
    QA = (s) => [...app.querySelectorAll(s)],
    jeton = (pVoisins.j = (pVoisins.j || 0) + 1),
    vivant = () => jeton === pVoisins.j && !!Q(".vsn");
  const bouton = (a, t) => `<button class="apjg" data-a="${a}">${t}</button>`;
  function page() {
    app.innerHTML = `<div class="apj vsn${lecon ? " lec" : ""}" data-temps><div class="apjfd" aria-hidden="true">${APLD.fond()}</div><div class="top stk apjh">${bk("hub")}<button class="apjti" data-a="skip" aria-label="${T("Niveau {n} : toucher pour passer ce niveau", { n: lv + 1 })}"><b>${T(VSN.n)}</b><small>${T("Niveau {n}", { n: lv + 1 })}</small></button><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></div><div class="skw" id="skw"></div><p class="vsnm" id="m" role="status" aria-live="polite"></p><div class="vsnj"><div class="vsns"></div></div><div class="apjgs">${bouton("vsnU", T("↶ Annuler").slice(2))}<button class="apjg hintb" data-a="hint" aria-label="${T("Indice : coûte {n} bulles", { n: PXI })}">${T("Indice")} <span>${PXI} 🫧</span></button>${bouton("vsnR", T("Effacer"))}</div></div>`;
    mesure();
    scene();
  }
  /* portrait : bassin puis cartes ; écran large : cartes à droite */
  function mesure() {
    const r = Q(".vsnj");
    if (!r) return;
    const w = Q(".vsn").clientWidth,
      h = r.clientHeight,
      nr = CO ? Math.ceil(cartes.length / 2) : cartes.length,
      hc = nr * (CH + 10) - 10,
      large = w > innerHeight * 1.15;
    SH = large ? Math.max(BH + 6, hc + 4) : BH + 6 + 16 + hc + 4;
    /* bas d'écran serré : le bassin rétrécit, les cartes gardent toute la largeur */
    U = Math.min(w / (large ? BW + 34 + 356 + 28 : 384), h / SH, 1.6);
    const wc = large ? 356 : Math.max(356, Math.min(500, w / U - 28));
    SW = large ? BW + 34 + 356 : wc;
    CW = CO ? (wc - 10) / 2 : wc;
    BX = large ? 0 : (SW - BW) / 2;
    BY = large ? (SH - BH - 6) / 2 : 0;
    CX = large ? BW + 34 : 0;
    CY = large ? (SH - hc - 4) / 2 : BH + 22;
    const s = Q(".vsns");
    s.style.setProperty("--u", U.toFixed(4) + "px");
    s.style.width = SW * U + "px";
    s.style.height = SH * U + "px";
    Q(".vsn").classList.toggle("vsnpt", U < 0.94);
  }
  const coin = (q) => [BX + 13 + (q % N.c) * Z, BY + 13 + Math.floor(q / N.c) * Z],
    carteXY = (k) => (CO ? [CX + (cartes.length % 2 && k === cartes.length - 1 ? CW / 2 + 5 : (k % 2) * (CW + 10)), CY + Math.floor(k / 2) * (CH + 10)] : [CX, CY + k * (CH + 10)]),
    LG = (i) => (i < K && N.p[i].k === "T" ? 2 : 1), // largeur en cases
    PF = CO ? 25 : 36, // centre du dessin dans sa carte
    petit = (i) => (LG(i) > 1 ? (CO ? 43 : 64) / (1.5 * Z) : (CO ? 45 : 56) / (0.82 * Z));
  /* centre et taille d'une pièce : [x, y, échelle] */
  const ou = (i) => {
    const q = chez(i);
    if (q >= 0) {
      const [x, y] = coin(q);
      return [x + (LG(i) * Z) / 2, y + Z / 2, 1];
    }
    const [x, y] = carteXY(cartes.indexOf(i));
    return [x + PF, y + CH / 2, petit(i)];
  };
  const tr = ([x, y, s], g = 0) => `translate(${(x * U).toFixed(2)}px,${(y * U).toFixed(2)}px) translate(-50%,-50%) rotate(${g}deg) scale(${s.toFixed(4)})`;
  const sable = (x, y) => `<ellipse cx="${x}" cy="${y + Z * 0.33}" rx="${Z * 0.34}" ry="${Z * 0.075}" fill="#efd6a5"/>`,
    decor = (w, x, y) => sable(x, y) + APLD.decor(VSNDEC[w][0], x, y + Z * 0.37, Z * 0.72),
    dessin = (p, l) => (p.dec ? decor(p.dec, Z / 2, Z / 2) : APLD.poisson(p.id, (l * Z) / 2, Z / 2 + 2, l > 1 ? Z * 1.5 : Z * 0.82)),
    mini = (p) => APLD.svg(24, 24, p.dec ? APLD.decor(VSNDEC[p.dec][0], 12, 21, 21) : APLD.poisson(p.id, 12, 12, 24), "vsnt");
  const HUMEUR = [
    APLD.coeur(12, 12, 11),
    `<circle cx="12" cy="12" r="11" fill="#fff"/><path d="M8 16q4-4.500 8 0" stroke="#5b6b7c" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="8.500" cy="9.500" r="1.500" fill="#5b6b7c"/><circle cx="15.500" cy="9.500" r="1.500" fill="#5b6b7c"/>`,
  ];
  /* tout ce que contient la scène ; refait seulement au départ et au changement de taille */
  function scene() {
    const s = Q(".vsns"),
      L = Z * N.c,
      H = Z * N.r,
      col = ["#ffc3b4", "#d9705f", "#ffb09f"];
    /* bassin : cadre de corail, cases, décors déjà posés */
    let f = `<rect x="${BX}" y="${BY + 5}" width="${BW}" height="${BH}" rx="28" fill="#b5605a"/><rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="28" fill="#ee9384"/><rect x="${BX + 7}" y="${BY + 7}" width="${BW - 14}" height="${BH - 14}" rx="22" fill="#1c6f93"/>`;
    for (let i = 0; i < 26; i++) {
      const t = (i / 26) * 2 * (L + H),
        [x, y] = t < L ? [t, -9] : t < L + H ? [L + 9, t - L] : t < 2 * L + H ? [2 * L + H - t, H + 9] : [-9, 2 * (L + H) - t];
      f += `<circle cx="${BX + 13 + x}" cy="${BY + 13 + y}" r="${2 + (i % 3)}" fill="${col[i % 3]}"/>`;
    }
    N.sol.forEach((x, q) => {
      const [a, b] = coin(q);
      f += `<rect x="${a + 2.5}" y="${b + 2.5}" width="${Z - 5}" height="${Z - 5}" rx="16" fill="${((q % N.c) + Math.floor(q / N.c)) % 2 ? "#4db7d0" : "#5cc3d8"}"/><rect x="${a + 2.5}" y="${b + 2.5}" width="${Z - 5}" height="${Z * 0.42}" rx="16" fill="#fff" opacity=".13"/>`;
      VSNDEC[x] && (f += sable(a + Z / 2, b + Z / 2));
    });
    const libre = (q) => N.sol[q] === "",
      xy = (x, y) => `style="--x:${x};--y:${y}"`;
    s.style.setProperty("--z", Z);
    s.innerHTML =
      APLD.svg(SW, SH, f, "vsno") +
      N.sol.map((_, q) => (libre(q) ? `<i class="vsnq" data-q="${q}" ${xy(...coin(q))}></i>` : "")).join("") +
      /* décors déjà posés : chacun son dessin, pour qu'il puisse répondre à un poisson content */
      N.sol.map((x, q) => (VSNDEC[x] ? `<i class="vsnf" data-q="${q}" ${xy(...coin(q))}>${APLD.svg(Z, Z, APLD.decor(VSNDEC[x][0], Z / 2, Z * 0.87, Z * 0.72))}</i>` : "")).join("") +
      /* toutes les cartes dans un seul calque, de taille fixe */
      '<div class="vsnv">' +
      cartes
        .map((i, k) => {
          const c = cible(i);
          return `<button class="vsnc${CO ? " co" : ""}${CO && nomP(perso(i)).length > 20 ? " long" : ""}" data-a="vsnC" data-v="${i}" style="--x:${carteXY(k)[0]};--y:${carteXY(k)[1]};--w:${CW};--h:${CH};--g:${CO ? 49 : 72}"><i class="vsng">${APLD.svg(LG(i) * Z, Z, dessin(perso(i), LG(i)))}</i><span><b>${esc(nomP(perso(i)))}</b><small>${envie(i)}</small>${c ? `<small class="non">${CO ? T("Pas près de") : esc(non(i))}${CO || !c.dec ? mini(c) : ""}</small>` : ""}</span>${APLD.svg(24, 24, HUMEUR[0], "vsnk0")}</button>`;
        })
        .join("") +
      `</div><div class="vsncs" style="--x:${BX + 13};--y:${BY + 13};--w:${L};--h:${H}">${N.sol.map((x, q) => (VSNDEC[x] ? "" : `<button class="vsnk" data-a="vsnK" data-v="${q}" ${xy((q % N.c) * Z, Math.floor(q / N.c) * Z)}></button>`)).join("")}</div>` +
      [...Array(TOTAL).keys()]
        .map((i) => `<div class="vsnp" data-i="${i}" style="--l:${LG(i)};transform:${tr(ou(i))}"><div class="vsnd${perso(i).dec ? " pied" : ""}"><div class="vsnn${perso(i).dec ? " fixe" : ""}" style="animation-delay:${-((i * 9 + lv) % 34) / 10}s">${perso(i).dec ? APLD.svg(LG(i) * Z, Z, dessin(perso(i), LG(i))) : ""}</div></div>${i < K && N.p[i].k === "f" ? HUMEUR.map((h, k) => `<div class="vsnh h${k}">${APLD.svg(24, 24, h)}</div>`).join("") : ""}</div>`)
        .join("") +
      [5, 3.6, 4.4].map((r) => `<i class="vsnb">${APLD.svg(12, 12, APLD.bulle(6, 6, r))}</i>`).join("") +
      `<span class="vsne"></span>`;
    /* les poissons nagent dans leur canevas (nage.js) ; ils suivent la pièce, sous le doigt ou en chemin */
    EAU.vide();
    [...Array(TOTAL).keys()].forEach((i) => {
      if (perso(i).dec) return;
      const f = elt(i),
        t = LG(i) > 1 ? Z * 1.5 : Z * 0.82,
        n = EAU.ajoute(f.querySelector(".vsnn"), perso(i).id, { boite: t * 1.45, ech: t / 56 });
      n.c.style.top = `calc(50% + var(--u)*2)`;
      n.bute = 0.5;
      n.seuil = 22; // petits ajustements du doigt : il ne se retourne pas
      n.espion = () => {
        if (!f.an && f !== pris) return null;
        const m = getComputedStyle(f).transform.match(/[-\d.e]+/g);
        return m && m.length > 5 ? [m[4] / U, m[5] / U] : null;
      };
    });
    EAU.demarre();
    dessiner();
  }
  /* petit message en haut, qui s'efface tout seul */
  const dire = (t) => {
    const m = Q(".vsnm");
    if (!m) return;
    m.textContent = t;
    m.classList.add("on");
    clearTimeout(dire.t);
    dire.t = setTimeout(() => m.classList.remove("on"), 2800);
  };
  /* ce qui dépend de la partie : humeurs, cartes, cases vertes */
  function dessiner(i = sel) {
    const g = G.carte(N, pos),
      vert = new Set(!VERTS || i < 0 || fini ? [] : G.bonnes(N, pos, i).flatMap((q) => G.cases(N, i, q)));
    QA(".vsnq").forEach((c) => c.classList.toggle("on", vert.has(+c.dataset.q)));
    N.p.forEach((p, k) => {
      const f = elt(k);
      if (p.k !== "f" || !f) return;
      const c = pos[k] >= 0 && f !== pris ? (ravi(k, g) ? 0 : 1) : -1;
      f.querySelector(".h0").classList.toggle("on", c === 0);
      f.querySelector(".h1").classList.toggle("on", c === 1);
    });
    QA(".vsnc").forEach((c) => {
      const k = +c.dataset.v,
        ok = pos[k] >= 0 && ravi(k, g);
      c.classList.toggle("sel", k === sel);
      c.classList.toggle("loin", pos[k] >= 0 || elt(k) === pris);
      c.classList.toggle("ok", ok && N.p[k].k === "f");
      c.setAttribute("aria-pressed", k === sel);
      c.setAttribute("aria-label", [nomP(perso(k)), envie(k), non(k), pos[k] < 0 ? T("à placer") : N.p[k].k !== "f" ? T("placé") : ok ? T("content") : T("boude")].filter(Boolean).join(", "));
    });
    QA(".vsnk").forEach((b) => {
      const q = +b.dataset.v,
        x = g[q],
        k = x === "" ? -1 : typeof x === "number" ? x : K + FX.indexOf(q);
      b.setAttribute("aria-label", (k < 0 ? T("Case vide") : nomP(perso(k)) + (k < K && N.p[k].k === "f" ? ", " + T(ravi(k, g) ? "content" : "boude") : "")) + ", " + T("ligne {l}, colonne {c}", { l: Math.floor(q / N.c) + 1, c: (q % N.c) + 1 }));
    });
    Q('[data-a="vsnU"]').classList.toggle("non", !hist.length);
    Q('[data-a="vsnR"]').classList.toggle("non", !cartes.some((k) => pos[k] >= 0));
  }

  /* ---------- mouvements ---------- */
  let pris = null; // le dessin sous le doigt
  const EAU = APLD.banc({ u: () => U, vivant: () => vivant() });
  const elt = (i) => Q(`.vsnp[data-i="${i}"]`);
  /* mène une pièce à sa place, depuis l'endroit où elle est vraiment, même au milieu d'un trajet */
  function va(i, d) {
    const f = elt(i),
      fin = tr(ou(i));
    if (!f) return;
    const m = getComputedStyle(f).transform,
      n = (f.no = (f.no || 0) + 1);
    f.an && f.an.cancel();
    f.an = null;
    f.style.transform = fin;
    f.style.zIndex = 3;
    const pose = () => f.no === n && ((f.an = null), (f.style.zIndex = ""));
    if (calme) {
      f.style.transform = m;
      f.an = f.animate({ opacity: [1, 0] }, { duration: 160, fill: "forwards" });
      f.an.onfinish = () => {
        if (f.no !== n) return;
        f.style.transform = fin;
        f.an.cancel();
        f.animate({ opacity: [0, 1] }, { duration: 220 });
        pose();
      };
      return;
    }
    f.an = f.animate([{ transform: m }, { transform: fin }], { duration: d || 420, easing: "cubic-bezier(.3,.75,.3,1)" });
    f.an.onfinish = pose;
  }
  /* content : une petite danse, puis le cœur qui bat une fois */
  const joie = (i, d = 0) => {
    const f = elt(i);
    if (!f || calme) return;
    const a = 0.07 * Z * U;
    f.firstChild.animate([0, 60, 120, 180, 240, 300, 360].map((g) => ({ transform: `translate(${(a * Math.sin((g * Math.PI) / 180)).toFixed(1)}px,${(-a * 0.8 * (1 - Math.cos((g * Math.PI) / 180))).toFixed(1)}px) rotate(${(9 * Math.sin((g * Math.PI) / 90)).toFixed(1)}deg)` })), { duration: 900, delay: d, easing: "ease-in-out" });
    const h = f.querySelector(".h0.on");
    h && h.animate({ transform: ["scale(1)", "scale(1.3)", "scale(1)"] }, { duration: 520, delay: d, easing: "ease-in-out" });
  };
  /* ce que le poisson content aime lui répond : l'algue se balance, les autres décors lâchent quelques bulles */
  function repond(i, d) {
    const w = N.p[i].w;
    if (calme || !VSNDEC[w]) return;
    const g = G.carte(N, pos),
      q = N.v[pos[i]].find((v) => g[v] === w || (typeof g[v] === "number" && N.p[g[v]].k === "d" && N.p[g[v]].w === w));
    if (q === undefined) return;
    const e = typeof g[q] === "number" ? elt(g[q]).firstChild : Q(`.vsnf[data-q="${q}"]`);
    if (w === "a") return void e.animate([0, 7, -6, 4.5, -3, 1.5, 0].map((a) => ({ transform: `rotate(${a}deg)`, easing: "ease-in-out" })), { duration: 2100, delay: d });
    const [x, y] = coin(q);
    QA(".vsnb").forEach((b, k) => {
      const X_ = (x + Z * (0.4 + 0.12 * k)) * U,
        Y_ = (y + Z * 0.42) * U,
        t = (dx, dy, s) => `translate(${(X_ + dx * U).toFixed(1)}px,${(Y_ + dy * U).toFixed(1)}px) translate(-50%,-50%) scale(${s})`;
      b.an && b.an.cancel();
      b.an = b.animate([{ transform: t(0, 6, 0.4), opacity: 0 }, { transform: t(4 - 4 * k, -8, 1), opacity: 0.95, offset: 0.25 }, { transform: t(3 * k - 4, -26, 1), opacity: 0.85, offset: 0.65 }, { transform: t(2, -42, 1.1), opacity: 0 }], { duration: 1700, delay: d + 190 * k, easing: "ease-out", fill: "backwards" });
    });
  }
  /* le nom et l'envie d'un poisson du bassin, au-dessus de lui */
  function etiquette(i) {
    const s = Q(".vsne"),
      [x, y] = ou(i),
      t = nomP(perso(i)) + (i < K && N.p[i].k === "f" ? " · " + envie(i) : "");
    s.textContent = t;
    const l = (s.offsetWidth / U + 8) / 2;
    s.style.setProperty("--x", Math.max(l, Math.min(SW - l, x)));
    s.style.setProperty("--y", y + Z * 0.3);
    s.classList.add("on");
    clearTimeout(etiquette.t);
    etiquette.t = setTimeout(() => s.classList.remove("on"), 2000);
  }

  /* ---------- la partie ---------- */
  const note = () => hist.push(pos.slice()) > 80 && hist.shift();
  /* après chaque changement : qui devient content, qui boude, et la fin du niveau */
  function suite(avant, bouge) {
    const g0 = G.carte(N, avant),
      g = G.carte(N, pos),
      N_ = N.p.map((p, i) => i).filter((i) => N.p[i].k === "f" && pos[i] >= 0 && ravi(i, g) && !(avant[i] >= 0 && G.content(N, g0, i, avant[i])));
    keep();
    dessiner();
    N_.forEach((i) => joie(i, bouge.includes(i) ? 380 : 260));
    /* une seule réponse à la fois : celle du poisson qu'on vient de poser, sinon du premier content */
    const r = N_.find((i) => bouge.includes(i)) ?? N_[0];
    r !== undefined && repond(r, 520);
    N_.length ? sfx(660, 0.18) : sfx(430, 0.1);
    vib(N_.length ? 12 : 7);
    if (G.gagne(N, pos)) return gagner();
    if (pos.every((q) => q >= 0)) {
      const b = N.p.findIndex((p, i) => p.k === "f" && !ravi(i, g));
      dire(T("{nom} boude encore.", { nom: nomP(perso(b)) }));
    }
  }
  function poser(i, q) {
    const av = pos.slice();
    if (fini || !G.tient(N, G.carte(N, pos), i, q)) return !1;
    if (av[i] !== q) note(), gestes++;
    pos[i] = q;
    sel = -1;
    va(i);
    av[i] !== q ? suite(av, [i]) : dessiner();
    return !0;
  }
  function rentrer(i) {
    const av = pos.slice();
    sel = -1;
    if (av[i] >= 0) note(), gestes++;
    pos[i] = -1;
    va(i);
    keep();
    dessiner();
    sfx(300, 0.08);
  }
  /* change toute la position d'un coup (annuler, effacer, indice) */
  function etablir(p) {
    const av = pos.slice(),
      L = cartes.filter((i) => p[i] !== av[i]);
    pos = p;
    sel = -1;
    L.forEach((i) => va(i, 480));
    return [av, L];
  }
  function gagner() {
    if (fini) return;
    fini = !0;
    const f = neuve && FISH.find((x) => x.id === neuve);
    VSN.w = esc(f ? T("Une nouvelle page dans ton carnet : {nom}.", { nom: T(f.n) }) : T("Tout le monde a trouvé sa place."));
    dessiner();
    [...Array(TOTAL).keys()].filter((i) => !perso(i).dec).forEach((i, k) => joie(i, 620 + 110 * k));
    setTimeout(() => {
      if (!vivant()) return;
      const ids = [...eq.p, ...eq.fx].filter((p) => p.id).map((p) => p.id).slice(0, 5);
      win();
      /* les poissons contents, dans la bulle « Bien joué ! » */
      const g = document.querySelector("#app .vwb .big");
      g && g.insertAdjacentHTML("afterend", APLD.svg(ids.length * 60, 60, ids.map((id, k) => APLD.poisson(id, k * 60 + 29, 34, 50) + APLD.coeur(k * 60 + 49, 12, 9)).join(""), "vsnvw"));
    }, 1750);
  }

  /* ---------- gestes ---------- */
  /* la case (ou la case de gauche, pour la tortue) sous un point de l'écran */
  function caseSous(x, y, i) {
    const r = Q(".vsncs").getBoundingClientRect(),
      z = r.width / N.c,
      l = Math.floor((y - r.top) / z);
    if (l < 0 || l >= N.r || x < r.left - 4 || x > r.right + 4) return -1;
    const c = LG(i) > 1 ? Math.max(0, Math.min(N.c - 2, Math.round((x - r.left) / z - 1))) : Math.max(0, Math.min(N.c - 1, Math.floor((x - r.left) / z)));
    return l * N.c + c;
  }
  const va_ = (i, q) => q >= 0 && G.tient(N, G.carte(N, pos), i, q);
  /* où poser en lâchant : la case sous la pièce, sinon une case libre juste à côté, ou dans la direction d'un geste vif */
  function pres(x, y, i, g) {
    const q = caseSous(x, y, i);
    if (va_(i, q)) return q;
    const z = Q(".vsncs").getBoundingClientRect().width / N.c,
      e = g.e.lire();
    for (const [dx, dy] of [...(e.vif ? [0.4, 0.8, 1.2, 1.6].map((k) => [e.x * k, e.y * k]) : []), [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) {
      const j = caseSous(x + dx * z, y + dy * z, i);
      if (va_(i, j) && j !== pos[i]) return j;
    }
    return g.vu >= 0 && g.vu !== pos[i] && va_(i, g.vu) && performance.now() - g.quand < 220 ? g.vu : q;
  }
  let g0 = null,
    dernier = 0;
  const HAUT = 30, // la pièce flotte un peu au-dessus du doigt, pour qu'on la voie
    mobile = (i) => i >= 0 && i < K && N.p[i].fixe < 0,
    viser = (i, q) => {
      const v = q >= 0 && G.tient(N, G.carte(N, pos), i, q) ? G.cases(N, i, q) : [];
      QA(".vsnq").forEach((c) => c.classList.toggle("vise", v.includes(+c.dataset.q)));
    };
  const saisir = (a, o) => {
    if (!vivant()) return stop();
    const ev = o.evt;
    if (a === "toucher") {
      if (fini || g0) return;
      const s = o.cible.closest && o.cible.closest(".vsnc,.vsnk");
      if (!s || !app.contains(s)) return;
      const x = s.classList.contains("vsnc") ? +s.dataset.v : G.carte(N, pos)[+s.dataset.v];
      if (typeof x !== "number" || !mobile(x)) return;
      g0 = { x: o.x, y: o.y, i: x, id: ev.pointerId, h: o.source === "tactile" ? HAUT : 0, va: !1, vu: -1, e: APLD.elan() };
      g0.e.note(o.x, o.y);
    } else if (g0 && ev.pointerId === g0.id) {
      const i = g0.i;
      if (a === "glisser") {
        const r = Q(".vsns").getBoundingClientRect(),
          f = elt(i);
        g0.e.note(o.x, o.y);
        if (!g0.va) {
          if (Math.hypot(o.x - g0.x, o.y - g0.y) < 7) return;
          g0.va = !0;
          pris = f;
          f.no = (f.no || 0) + 1;
          f.an && f.an.cancel();
          f.an = null;
          f.style.zIndex = 5;
          sel = -1;
          dessiner(i);
        }
        f.style.transform = tr([(o.x - r.left) / U, (o.y - g0.h - r.top) / U, 1], -3);
        const q = caseSous(o.x, o.y - g0.h, i);
        viser(i, q);
        va_(i, q) && ((g0.vu = q), (g0.quand = performance.now()));
      } else {
        ev.type === "pointercancel" || saisir("glisser", o); // le point où le doigt se lève compte aussi
        const g = g0;
        g0 = null;
        if (!g.va) return;
        dernier = Date.now();
        pris = null;
        viser(i, -1);
        const q = ev.type === "pointercancel" ? -2 : pres(o.x, o.y - g.h, i, g);
        if (q === -2) return va(i), dessiner();
        if (q < 0) return rentrer(i);
        if (poser(i, q)) return;
        va(i);
        dessiner();
        dire(T(LG(i) > 1 ? "Il lui faut deux cases libres." : "Cette case est déjà prise."));
      }
    }
  };
  const ARR = [],
    stop = () => ARR.splice(0).forEach((f) => f());
  pVoisins.stop && pVoisins.stop();
  pVoisins.stop = stop;
  const choisir = (i) => {
    sel = sel === i ? -1 : i;
    sfx(sel < 0 ? 300 : 480, 0.06);
    dessiner();
  };
  Object.assign(act, {
    vsnC: (v) => {
      if (fini || Date.now() - dernier < 350) return;
      choisir(+v);
      sel >= 0 && pos[sel] >= 0 && joie(sel);
    },
    vsnK: (v) => {
      if (fini || Date.now() - dernier < 350) return;
      const q = +v,
        x = G.carte(N, pos)[q],
        k = x === "" ? -1 : typeof x === "number" ? x : K + FX.indexOf(q);
      if (sel >= 0) {
        if (k === sel) return rentrer(sel);
        if (k < 0) {
          const g = G.carte(N, pos),
            b = LG(sel) > 1 && !G.tient(N, g, sel, q) && q % N.c ? q - 1 : q;
          if (!poser(sel, b)) dire(T("Il lui faut deux cases libres."));
          return;
        }
      }
      if (k < 0) return dire(T("Choisis d’abord un poisson en bas."));
      etiquette(k);
      joie(k);
      if (mobile(k)) choisir(k);
      else sfx(740, 0.12);
    },
    vsnU: () => {
      if (fini || !hist.length) return;
      const [av, L] = etablir(hist.pop());
      suite(av, L);
    },
    vsnR: () => {
      if (fini || !cartes.some((i) => pos[i] >= 0)) return;
      note();
      etablir(G.depart(N));
      keep();
      dessiner();
      sfx(300, 0.08);
    },
    hint: () => {
      if (fini) return;
      /* une solution qui garde tout ce qui est posé, sinon celle qui en garde le plus */
      let s = G.solution(N, pos),
        m = -1;
      const va_ = !!s; // ce qui est posé va : on pose le suivant ; sinon on corrige d'abord
      s ||
        G.solutions(
          N,
          (p) => {
            const n = cartes.filter((i) => p[i] === pos[i]).length;
            n > m && ((m = n), (s = p));
            return !1;
          },
          { max: 6e4 },
        );
      const i = s ? (va_ ? cartes.find((k) => pos[k] < 0) : (cartes.find((k) => pos[k] >= 0 && pos[k] !== s[k]) ?? cartes.find((k) => pos[k] < 0))) : undefined;
      if (i === undefined || !spend(PXI)) return;
      note();
      const p = pos.slice();
      p[i] = -1;
      /* qui occupe sa place retourne en bas */
      const pr = G.cases(N, i, s[i]);
      cartes.forEach((k) => k !== i && G.cases(N, k, p[k]).some((x) => pr.includes(x)) && (p[k] = -1));
      p[i] = s[i];
      const [av, L] = etablir(p);
      suite(av, L);
      fini || dire(T("{nom} est à sa place.", { nom: nomP(perso(i)) }));
      QA(".vsnq").forEach((c) => pr.includes(+c.dataset.q) && (c.classList.add("aide"), setTimeout(() => c.classList.remove("aide"), 1700)));
    },
  });
  if (lv === 0 && !e) sel = 0; // premier niveau : les cases vertes se voient tout de suite
  page();
  if (lv === NB && !e) dire(T("Les niveaux continuent, à l’infini !"));
  else if (neuve && !e && lv > 3 && lv !== 7) dire(T("À rencontrer : {nom}.", { nom: T(FISH.find((f) => f.id === neuve).n) }));
  lv >= NB - 1 && VoisinsGen.preparer(lv + 1);
  ARR.push(
    Input.sur(["toucher"], saisir, { cible: Q(".vsnj") }),
    Input.sur(["glisser", "lacher"], saisir, { annulation: !0 }),
    Input.sur(["defaire"], () => vivant() && act.vsnU(), { sources: ["clavier"], touches: { z: "defaire", Z: "defaire" } }),
  );
  const rs = () => (vivant() ? ((g0 = pris = null), mesure(), scene()) : stop());
  addEventListener("resize", rs);
  const iv = setInterval(() => vivant() || stop(), 1200);
  ARR.push(() => removeEventListener("resize", rs), () => clearInterval(iv));
  /* reprise d'une partie déjà gagnée */
  G.gagne(N, pos) && gagner();
  // tutoriels (tuto.js)
  window.VSNTU = () =>
    vivant() && {
      lv,
      fini,
      gestes,
      /* la main va de la carte de la première pièce à placer jusqu'à sa case */
      geste: () => {
        const s = G.solution(N, pos),
          i = s ? cartes.find((k) => pos[k] < 0) : undefined;
        if (i === undefined) return null;
        const r = Q(".vsns").getBoundingClientRect(),
          [x, y] = ou(i),
          [a, b] = coin(s[i]),
          p = [r.left + x * U, r.top + y * U],
          q = [r.left + (a + (LG(i) * Z) / 2) * U, r.top + (b + Z / 2) * U];
        return [p, [(p[0] + q[0]) / 2 + 26, (p[1] + q[1]) / 2], q];
      },
    };
}
/* page du carnet : le poisson et son cœur, ou son ombre */
const VSNPAGE = (id, ok) => (ok ? APLD.poisson(id, 75, 56, 92) + APLD.coeur(130, 20, 12) : `<g style="filter:brightness(0)" opacity=".38">${APLD.poisson(id, 75, 56, 88)}</g>`);
