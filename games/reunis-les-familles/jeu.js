// Réunis les familles (id « familles ») : écran de jeu. pFamilles(e) est appelé par start() (shared/ui/demarrage.js).
// Règles et solveur : regles.js ; niveaux : niveaux.js ; dessins et poissons du joueur : shared/salons/aide-les-poissons/dessins.js.
// Toucher un bocal, puis un autre : les poissons du dessus d'une même famille sautent, sur leur famille ou dans un bocal vide.
// On peut aussi glisser le poisson du dessus vers un autre bocal. Dans les deux cas il prend le même chemin (demandé) : il sort par le
// haut de son bocal, passe au-dessus des bocaux, puis plonge par l'ouverture de l'autre, avec ceux de sa famille derrière lui ; il
// revient par là aussi si l'autre bocal ne lui va pas. Un poisson caché dans une bulle se montre dès qu'il est en haut, et le reste.
// Anti-clignotement : poissons, bulles, bouchons et lueurs existent dès le départ avec will-change ; seuls transform et opacity changent.
const FMY = { id: "familles", n: "Réunis les familles", ic: "", a: "#8fd0ff", b: "#2f6fb0", t: "Aide les poissons", s: "Fais sauter les poissons d’un bocal à l’autre pour réunir chaque famille.", w: "Toutes les familles sont réunies.", sp: "" };
ALL.push(FMY);
/* les 30 familles de l'étagère : une nouvelle tous les 2 niveaux (niveaux 2, 4, 6…) */
const FMYET = "clown chirurgien papillon betta perroquet discus gramma mandarin napoleon neon molly globe danio platy ange devil coffre axolotl gourami cardinal lune rascasse cory hachette hippo ancistrus archer limace volant rasbora".split(" ");
/* couleur dominante de chaque espèce : jamais deux familles qui se ressemblent dans un même niveau */
const FMYCO = {};
Object.entries({
  chaud: "rouge clown platy hippo rasbora pompidou koiciel cardinal boule noel mainrouge flowerhorn discus rascasse",
  jaune: "papillon globe coffre kombucha gardien ck40 cory",
  sombre: "molly lanterne ancistrus raie manchot bebeping seiche loutre levres",
  bleu: "devil chirurgien royal channa volant requinb raieaur etoile",
  violet: "betta etoile2d gramma",
  rose: "axolotl limace meduse",
  vert: "perroquet napoleon tortue sapin",
  clair: "danio hachette lune gourami narval scie phoque beluga lamantin cristalf lumignon",
  raye: "ange archer",
  vif: "mandarin hockey neon",
}).forEach(([c, l]) => l.split(" ").forEach((id) => (FMYCO[id] = c)));
/* les familles d'un niveau : la nouvelle de l'étagère, puis des poissons du joueur à tour de rôle (un peu plus de la moitié),
   puis des familles déjà sur l'étagère, pour varier */
function fmyEquipe(n, k) {
  const mes = APLD.mesPoissons(),
    L = [],
    co = new Set(),
    met = (p) => {
      const c = FMYCO[p.id] || p.id;
      L.length < k && !co.has(c) && FISH.some((f) => f.id === p.id) && (co.add(c), L.push(p));
    },
    inv = (id) => met(mes.find((p) => p.id === id) || { id, invite: 1 });
  n % 2 && FMYET[(n - 1) / 2] && inv(FMYET[(n - 1) / 2]);
  for (let i = 0, m = L.length + Math.round(k * 0.6); i < mes.length && L.length < m; i++) met(mes[(n * 2 + i) % mes.length]);
  const ouv = Math.min(FMYET.length, Math.max(6, Math.ceil(n / 2)));
  for (let i = 0; i < ouv; i++) inv(FMYET[(n * 7 + i) % ouv]);
  mes.forEach(met);
  FMYET.forEach(inv);
  return L;
}
/* un bocal en trois couches : fond (verre et eau), contour, bouchon ; w × h, posé en 0, 0 */
const FMYB = {
  p: (w, h) => `M16 0h${w - 32}v12c10 5 16 12 16 24V${h - 22}a22 22 0 0 1-22 22H22a22 22 0 0 1-22-22V36c0-12 6-19 16-24z`,
  defs: `<linearGradient id="fver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".18" stop-color="#e8fbff" stop-opacity=".28"/><stop offset=".8" stop-color="#d5f4fb" stop-opacity=".22"/><stop offset="1" stop-color="#8fd0e2" stop-opacity=".6"/></linearGradient><linearGradient id="feau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8be3ee" stop-opacity=".72"/><stop offset="1" stop-color="#2c9fc0" stop-opacity=".78"/></linearGradient>`,
  fond: (w, h) =>
    `<ellipse cx="${w / 2}" cy="${h + 1}" rx="${w * 0.46}" ry="6" fill="#0b3b55" opacity=".3"/><path d="${FMYB.p(w, h)}" fill="url(#fver)"/><g clip-path="url(#fcl)"><rect y="27" width="${w}" height="${h}" fill="url(#feau)"/><ellipse cx="${w / 2}" cy="28" rx="${w / 2}" ry="5" fill="#c9f4f8" opacity=".9"/><rect y="${h - 13}" width="${w}" height="14" fill="#e9cf9c"/><ellipse cx="28" cy="${h - 12}" rx="22" ry="5" fill="#f4e0b5"/></g>`,
  bord: (w, h) =>
    `<path d="${FMYB.p(w, h)}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".85"/><path d="M9 48V${h - 44}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M${w - 9} 60V96" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/><rect x="12" y="-4" width="${w - 24}" height="9" rx="4.5" fill="#e9fbff" stroke="#fff" stroke-width="1.5"/>`,
  /* planche d'étagère claire, de x1 à x2 */
  planche: (x1, x2, y) =>
    `<rect x="${x1}" y="${y + 6}" width="${x2 - x1}" height="20" rx="8" fill="#86b0c5"/><rect x="${x1}" y="${y}" width="${x2 - x1}" height="20" rx="8" fill="#f2f9fc"/><path d="M${x1 + 14} ${y + 7}h${(x2 - x1) * 0.3}M${x1 + (x2 - x1) * 0.55} ${y + 13}h${(x2 - x1) * 0.3}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
};
function pFamilles(e) {
  const G = FamillesRegles,
    NB = FamillesNiveaux.length,
    N = G.lire(FamillesNiveaux[lv] || FamillesGen.creer(lv) || FamillesNiveaux[30 + (lv % 30)]), // après 60 : créé ici (generateur.js)
    neuve = lv % 2 ? FMYET[(lv - 1) / 2] : "", // la famille de ce niveau pour l'étagère, s'il y en a une
    K = new Set(N.b.flat()).size,
    calme = APLD.calme(),
    lecon = [0, 10].includes(lv),
    JH = 194,
    HAUT = 58, // place au-dessus d'une rangée : bouchon, poisson levé
    RANG = 264,
    DESSUS = 31; // ligne de nage, au-dessus de l'ouverture des bocaux
  let U = 1,
    W = 92,
    PAS = 120,
    R = 1,
    PR = 3,
    SW = 368,
    SH = 280,
    J, // bocaux : numéros des poissons, de bas en haut
    sel = -1,
    tire = -1, // bocal dont on fait glisser le poisson
    fini = !1,
    hist = [],
    plus = 0, // bocal vide ajouté
    sauts = 0;
  /* les poissons : f = famille, c = caché */
  const P = [];
  const nouveau = () => {
    P.length = 0;
    J = N.b.map((j, a) =>
      j.map((f, q) => {
        P.push({ f, c: N.cache[a][q] });
        return P.length - 1;
      }),
    );
  };
  nouveau();
  const total = P.length;
  let eq = fmyEquipe(lv, K);
  if (e && e.j && e.eq) {
    const v = e.j.flat(),
      mes = APLD.mesPoissons();
    if (v.length === total && new Set(v).size === total && v.every((i) => P[i]) && e.j.every((j) => j.length <= G.H)) {
      J = e.j.map((j) => j.slice());
      plus = e.j.length > N.b.length ? 1 : 0;
      (e.vu || []).forEach((i) => P[i] && (P[i].c = !1));
      e.eq.length === K && e.eq.every((id) => FISH.some((f) => f.id === id)) && (eq = e.eq.map((id) => mes.find((p) => p.id === id) || { id, invite: 1 }));
    }
  }
  snap = () => ({ j: J, vu: P.map((p, i) => (p.c ? -1 : i)).filter((i) => i >= 0), eq: eq.map((p) => p.id) });
  const esp = (p) => T(FISH.find((f) => f.id === p.id).n),
    nomP = (p) => (p.invite ? esp(p) : p.nom),
    B = () => J.map((j) => j.map((i) => P[i].f)),
    C = () => J.map((j) => j.map((i) => P[i].c)),
    pleins = () => B().map(G.plein),
    reste = () => K - pleins().filter(Boolean).length,
    caches = () => P.filter((p) => p.c).length;
  /* combien suivent le poisson du dessus */
  const suite = (a) => G.groupe(B()[a], C()[a]);

  /* ---------- page ---------- */
  mt = "m";
  $("#nav").hidden = !0;
  keep();
  const Q = (s) => app.querySelector(s),
    QA = (s) => [...app.querySelectorAll(s)],
    vivant = () => jeton === pFamilles.j && !!Q(".fmy");
  let jeton = (pFamilles.j = (pFamilles.j || 0) + 1);
  const bouton = (a, t, x = "") => `<button class="apjg ${x}" data-a="${a}">${t}</button>`,
    prix = (t, a) => `<button class="apjg${a === "hint" ? " hintb" : ""}" data-a="${a}" aria-label="${T(t === "Indice" ? "Indice : coûte {n} bulles" : "Bocal vide : coûte {n} bulles", { n: PXI })}">${T(t)} <span>${PXI} 🫧</span></button>`;
  function page() {
    app.innerHTML = `<div class="apj fmy${lecon ? " lec" : ""}" data-temps><div class="apjfd" aria-hidden="true">${APLD.fond()}</div><div class="top stk apjh">${bk("hub")}<button class="apjti" data-a="skip" aria-label="${T("Niveau {n} : toucher pour passer ce niveau", { n: lv + 1 })}"><b>${T(FMY.n)}</b><small>${T("Niveau {n}", { n: lv + 1 })}</small></button><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></div><div class="skw" id="skw"></div><div class="fmyj"><div class="fmys"></div></div><div class="fmym"><i class="fmyi" aria-hidden="true"></i><p id="m" role="status" aria-live="polite"><b></b><span></span></p><button class="fmyr" data-a="fmyR" aria-label="${T("Recommencer le niveau")}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.4-5.300M5 4v4.500h4.500" fill="none" stroke="#143a59" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="apjgs">${bouton("fmyU", T("↶ Annuler").slice(2))}${prix("Indice", "hint")}${prix("Bocal vide", "fmyV")}</div></div>`;
    mesure();
    scene();
  }
  /* rangées et taille : la disposition qui montre les bocaux les plus grands */
  function mesure() {
    const r = Q(".fmyj");
    if (!r) return;
    const w = Q(".fmy").clientWidth,
      h = r.clientHeight;
    let m = 0;
    [1, 2].forEach((q) => {
      const p = Math.ceil(J.length / q),
        l = p <= 3 ? 92 : 78,
        pas = p <= 3 ? 120 : 90,
        sw = Math.max(p, 3) * pas + (p <= 3 ? 24 : 10),
        sh = HAUT + JH + 30 + (q - 1) * RANG,
        u = Math.min(w / sw, h / sh, 1.55);
      u > m * 1.08 && ((m = u), (R = q), (PR = p), (W = l), (PAS = pas), (SW = sw), (SH = sh));
    });
    U = m;
    const s = Q(".fmys");
    s.style.setProperty("--u", U.toFixed(4) + "px");
    s.style.width = SW * U + "px";
    s.style.height = SH * U + "px";
  }
  const pos = (a) => {
      const l = Math.floor(a / PR),
        n = Math.min(PR, J.length - l * PR);
      return [SW / 2 + ((a % PR) - (n - 1) / 2) * PAS - W / 2, HAUT + l * RANG];
    },
    place = (a, q) => [pos(a)[0] + W / 2, pos(a)[1] + JH - 32 - q * 36],
    leve = (a) => [pos(a)[0] + W / 2, pos(a)[1] - DESSUS],
    TP = () => (W > 80 ? 56 : 52);
  /* tout ce que contient la scène ; refait seulement au départ, au changement de taille et quand on ajoute un bocal */
  function scene() {
    const s = Q(".fmys"),
      sty = (a) => `style="--x:${pos(a)[0]};--y:${pos(a)[1]}"`,
      at = (a, h) => `<g transform="translate(${pos(a)[0]} ${pos(a)[1]})">${h}</g>`,
      t = TP();
    let f = `<defs>${FMYB.defs}<clipPath id="fcl"><path d="${FMYB.p(W, JH)}"/></clipPath></defs>`,
      b = "";
    for (let l = 0; l < R; l++) f += FMYB.planche(8, SW - 8, HAUT + l * RANG + JH);
    J.forEach((_, a) => ((f += at(a, FMYB.fond(W, JH))), (b += at(a, FMYB.bord(W, JH)))));
    s.innerHTML =
      APLD.svg(SW, SH, f, "fmyo") +
      J.map((_, a) => `<div class="fmyl" data-v="${a}" ${sty(a)}><svg viewBox="-5 -9 ${W + 10} ${JH + 14}" width="100%" height="100%" aria-hidden="true"><path d="${FMYB.p(W, JH)}" fill="#fff6cf" fill-opacity=".25" stroke="#ffd866" stroke-width="5" stroke-linejoin="round"/></svg></div><div class="fmyl ok" data-v="${a}" ${sty(a)}><svg viewBox="-5 -9 ${W + 10} ${JH + 14}" width="100%" height="100%" aria-hidden="true"><rect x="9" y="-7" width="${W - 18}" height="15" rx="7.500" fill="#5fe3c0" stroke="#fff" stroke-width="3"/></svg></div>`).join("") +
      P.map((p, i) => `<div class="fmyp" data-i="${i}" style="width:calc(var(--u)*${t});height:calc(var(--u)*${t})"><div class="fmyn" style="animation-delay:${-((i * 7) % 30) / 10}s"><div class="fmyd"${N.cache.flat()[i] ? ` style="will-change:opacity;opacity:${p.c ? 0 : 1}"` : ""}></div>${p.c ? bulle() : ""}</div></div>`).join("") +
      APLD.svg(SW, SH, b, "fmyo dv") +
      J.map((_, a) => `<div class="fmyc" data-v="${a}" ${sty(a)}><svg viewBox="0 -26 ${W} 60" width="100%" height="100%" aria-hidden="true">${bouchon()}</svg></div>`).join("") +
      `<div class="fmybs">${J.map((_, a) => `<button class="fmyb" data-a="fmyB" data-v="${a}" ${sty(a)}></button>`).join("")}</div>` +
      `<span class="fmye"></span>`;
    s.style.setProperty("--w", W);
    NG.forEach((n) => n.fin && n.fin(!1));
    EAU.vide();
    NG = QA(".fmyp").map((p) => {
      const i = +p.dataset.i,
        n = EAU.ajoute(p.querySelector(".fmyd"), eq[P[i].f].id, { boite: 84, ech: t / 56 });
      n.f_ = p;
      n.xy = ou(i);
      n.chez = chez(i)[0]; // le bocal où il est vraiment, -1 = dehors
      n.i_ = i;
      p.style.transform = tr(...n.xy);
      return n;
    });
    EAU.demarre();
    dessiner();
    pleins().forEach((x, a) => x && ((QA(".fmyc")[a].style.opacity = 1), (QA(".fmyc")[a].style.transform = "none")));
  }
  const bouchon = () => `<path d="M17 -19h${W - 34}l-5 21H22z" fill="#c98f55"/><path d="M${W - 30} -19h13l-5 21h-10z" fill="#99633a"/><ellipse cx="${W / 2}" cy="-19" rx="${W / 2 - 17}" ry="4.600" fill="#e9bf86"/><rect x="11" y="4" width="${W - 22}" height="7" rx="3.500" fill="#e8d3a1"/><rect x="${W - 30}" y="4" width="19" height="7" rx="3.500" fill="#b8965c"/>${APLD.unique(APLD.decor("etoile", W / 2, 32, 25))}`;
  const bulle = () =>
    `<div class="fmyq">${APLD.svg(40, 40, `<defs><radialGradient id="fq" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#dcd3f5"/><stop offset="1" stop-color="#a694dc"/></radialGradient></defs><circle cx="20" cy="20" r="17" fill="url(#fq)" stroke="#fff" stroke-width="2"/><path d="M8.500 15A12.500 12.500 0 0 1 16 8.200" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M15.600 16.200c0-3 2-4.700 4.600-4.700s4.500 1.600 4.500 4.100c0 3.300-4.300 3.500-4.300 6.600" fill="none" stroke="#4b3a86" stroke-width="3.200" stroke-linecap="round"/><circle cx="20.300" cy="27.600" r="2.100" fill="#4b3a86"/>`)}</div><div class="fmyz">${APLD.svg(80, 80, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M${40 + Math.cos(i * 0.628) * 26} ${40 + Math.sin(i * 0.628) * 26}L${40 + Math.cos(i * 0.628) * 36} ${40 + Math.sin(i * 0.628) * 36}" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`).join(""))}</div>`;
  const tr = (x, y, g = 0) => `translate(${(x * U).toFixed(2)}px,${(y * U).toFixed(2)}px) translate(-50%,-50%) rotate(${g.toFixed(1)}deg)`;
  let NG = []; // les poissons qui nagent (nage.js), dans l'ordre de P
  const EAU = APLD.banc({ u: () => U, vivant: () => vivant() });
  /* où est chaque poisson : [bocal, rang] ; le poisson du dessus du bocal choisi est levé */
  const chez = (i) => {
      const a = J.findIndex((j) => j.includes(i));
      return [a, J[a].indexOf(i)];
    },
    ou = (i) => {
      const [a, q] = chez(i);
      return a === sel && q === J[a].length - 1 ? leve(a) : place(a, q);
    };
  const famille = (a) => {
    const p = eq[P[J[a][0]].f];
    return p.invite ? esp(p) : T("{nom} et sa famille", { nom: p.nom });
  };
  /* message du bas : un poisson, un titre, une phrase */
  const dire = (id, a, b) => {
    const m = Q(".fmym");
    if (!m) return;
    m.querySelector(".fmyi").innerHTML = id ? APLD.svg(46, 46, APLD.poisson(id, 23, 23, 46)) : "";
    m.querySelector("b").textContent = a;
    m.querySelector("span").textContent = b;
  };
  const etat = () => {
    const n = reste(),
      c = caches(),
      p = eq[B().flat().find((f) => !B().some((j) => G.plein(j) && j[0] === f)) ?? 0];
    dire(p.id, n > 1 ? T("{n} familles à réunir", { n }) : T("Une famille à réunir"), c > 1 ? T("{n} poissons sont cachés.", { n: c }) : c ? T("Un poisson est caché.") : T("Touche un bocal, puis un autre."));
  };
  function dessiner() {
    const b = B(),
      pl = pleins();
    QA(".fmyl:not(.ok)").forEach((l, a) => l.classList.toggle("on", a === sel));
    const d = tire >= 0 ? tire : sel;
    QA(".fmyl.ok").forEach((l, a) => l.classList.toggle("on", d >= 0 && G.permis(b, d, a)));
    QA(".fmyb").forEach((x, a) => {
      const l = J[a].map((i) => (P[i].c ? T("caché") : nomP(eq[P[i].f]))).reverse();
      x.setAttribute("aria-label", T("Bocal {n}", { n: a + 1 }) + " : " + (pl[a] ? T("famille réunie, {nom}", { nom: nomP(eq[b[a][0]]) }) : l.length ? l.join(", ") : T("vide")));
      x.setAttribute("aria-pressed", a === sel);
    });
    Q('[data-a="fmyU"]').classList.toggle("non", !hist.length);
    Q('[data-a="fmyV"]').classList.toggle("non", !!plus);
  }

  /* ---------- mouvements ---------- */
  const elt = (i) => Q(`.fmyp[data-i="${i}"]`);
  /* ---------- la nage d'un bocal à l'autre ---------- */
  const rangee = (y) => Math.max(0, Math.min(R - 1, Math.round((y - HAUT + DESSUS) / RANG))),
    ligne = (l) => HAUT + l * RANG - DESSUS;
  /* le passage entre deux rangées : l'espace entre deux bocaux de la rangée du haut le plus proche de x */
  const passage = (x) => {
    const L = [];
    for (let a = 0; a < Math.min(PR, J.length); a++) L.push(pos(a)[0] + W / 2 - PAS / 2, pos(a)[0] + W / 2 + PAS / 2);
    return L.filter((g) => g > 16 && g < SW - 16).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] ?? SW / 2;
  };
  /* le chemin qu'il lui reste : sortir par l'ouverture, longer le dessus des bocaux, changer de rangée entre deux bocaux, plonger.
     but = { x, l } au-dessus d'une rangée, ou { a, y } dans le bocal a */
  function chemin(n, but) {
    const [x, y] = n.xy,
      L = [[x, y]];
    if (n.chez >= 0) {
      if (but.a === n.chez) return [...L, [pos(but.a)[0] + W / 2, but.y]];
      const [hx, hy] = leve(n.chez);
      L.push([hx, hy]);
    }
    const [bx, by] = L.at(-1),
      l1 = rangee(by),
      l2 = but.a >= 0 ? Math.floor(but.a / PR) : but.l,
      hx = but.a >= 0 ? pos(but.a)[0] + W / 2 : but.x;
    if (Math.abs(by - ligne(l2)) > 60 || l1 !== l2) {
      const g = Math.abs(by - ligne(l1)) < 30 ? passage((bx + hx) / 2) : bx;
      L.push([g, by], [g, ligne(l2)]);
    }
    /* un peu plus haut entre deux bocaux : il passe au-dessus en arc */
    const v = L.at(-1),
      d = Math.abs(hx - v[0]);
    d > PAS * 0.7 && L.push([(v[0] + hx) / 2, ligne(l2) - Math.min(14, d * 0.07)]);
    L.push([hx, ligne(l2)]);
    but.a >= 0 && L.push([hx, but.y]);
    return L;
  }
  /* une image de nage : il vise un point un peu plus loin sur son chemin, accélère, puis ralentit en arrivant */
  function brasse(n, but, dt, recul = 0) {
    const L = chemin(n, but);
    let D = 0;
    const S = L.slice(1).map((p, i) => ((D += Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), D)),
      reste_ = D - recul;
    if (reste_ < 0.7) {
      n.v = (n.v || 0) * 0.7;
      return !recul && ((n.xy = L.at(-1)), !0);
    }
    const vt = Math.min(n.presse || 520, 30 + reste_ * 6.5);
    n.v = (n.v || 0) + (vt - (n.v || 0)) * (1 - Math.exp(-dt / (vt > n.v ? 130 : 60)));
    const d = Math.min(reste_, (n.v * dt) / 1000),
      vise_ = Math.min(D, 12 + n.v * 0.034);
    let k = S.findIndex((s) => s >= vise_);
    k < 0 && (k = S.length - 1);
    const s0 = k ? S[k - 1] : 0,
      t = (vise_ - s0) / (S[k] - s0 || 1),
      cx = L[k][0] + (L[k + 1][0] - L[k][0]) * t - n.xy[0],
      cy = L[k][1] + (L[k + 1][1] - L[k][1]) * t - n.xy[1],
      h = Math.hypot(cx, cy) || 1;
    n.xy = [n.xy[0] + (cx / h) * d, n.xy[1] + (cy / h) * d];
    /* dehors ou dedans : devant les bocaux quand il est sorti, derrière le verre dès qu'il plonge */
    if (n.chez >= 0 && n.chez !== but.a && n.xy[1] < pos(n.chez)[1] - DESSUS + 7) n.chez = -1;
    else if (n.chez < 0 && but.a >= 0 && Math.abs(n.xy[0] - pos(but.a)[0] - W / 2) < 15 && n.xy[1] > pos(but.a)[1] - DESSUS + 3 && n.xy[1] < pos(but.a)[1] + 40) n.chez = but.a;
    return !1;
  }
  const pose = (n) => {
    n.f_.style.transform = tr(...n.xy);
    const z = n.chez < 0 ? 6 - (n.rang || 0) : "";
    n.z !== z && (n.f_.style.zIndex = n.z = z);
  };
  /* mène un poisson à sa place ; attend = ms avant de partir. Rend faux si un autre ordre l'a remplacé */
  function nage(i, attend = 0, rang = 0) {
    const n = NG[i],
      j = jeton,
      no = (n.no = (n.no || 0) + 1);
    n.rang = rang;
    n.presse = 0;
    return new Promise((ok) => {
      let t0 = 0;
      n.fin && n.fin(!1);
      n.fin = ok;
      const but = () => {
        const [a, q] = chez(i),
          [, y] = ou(i);
        return a === sel && q === J[a].length - 1 ? (n.chez === a ? { a, y } : { x: ou(i)[0], l: Math.floor(a / PR) }) : { a, y };
      };
      EAU.suit(n, (t, dt) => {
        t0 = t0 || t;
        if (t - t0 < attend) return n.xy;
        const f = brasse(n, but(), dt);
        pose(n);
        if (f) {
          EAU.lache(n);
          n.v = 0;
          n.fin = null;
          ok(n.no === no && j === pFamilles.j && vivant());
        }
        return n.xy;
      });
    });
  }
  const fondu = async (i, c) => {
    const f = elt(i),
      n = (f.no = (f.no || 0) + 1);
    NG[i].xy = c;
    const a = f.animate({ opacity: [1, 0] }, { duration: 170, fill: "forwards" });
    await a.finished;
    f.style.transform = tr(...c);
    f.animate({ opacity: [0, 1] }, { duration: 230 });
    a.cancel();
    return f.no === n && vivant();
  };
  /* mène un poisson là où il doit être */
  const mene = (i, attend, rang) => (calme ? fondu(i, ou(i)) : nage(i, attend, rang));
  /* lever ou reposer le poisson du dessus */
  const lever = (a) => {
    const i = J[a][J[a].length - 1];
    i !== undefined && mene(i);
  };
  /* la bulle d'un poisson arrivé en haut éclate */
  function devoiler() {
    J.forEach((j, a) => {
      const tout = G.plein(B()[a]);
      j.forEach((i, q) => {
        if (!P[i].c || !(tout || q === j.length - 1)) return;
        P[i].c = !1;
        const f = elt(i),
          bu = f && f.querySelector(".fmyq");
        if (!bu) return;
        const z = f.querySelector(".fmyz"),
          d = f.querySelector(".fmyd");
        d.style.opacity = 1;
        bu.style.opacity = 0;
        if (calme) return;
        d.animate({ opacity: [0, 0, 1] }, { duration: 420 });
        bu.animate({ opacity: [1, 1, 0], transform: ["scale(1)", "scale(1.18)", "scale(1.32)"] }, { duration: 420, easing: "ease-out" });
        z.animate({ opacity: [0, 0.95, 0], transform: ["scale(.6)", "scale(.95)", "scale(1.12)"] }, { duration: 720, delay: 180, easing: "ease-out" });
        sfx(760, 0.12);
        tout || dire(eq[P[i].f].id, nomP(eq[P[i].f]), caches() ? T("Dans la bulle ! Encore {n}.", { n: caches() }) : T("Dans la bulle ! C’était la dernière."));
      });
    });
  }
  const boucher = (a, on) => {
    const c = QA(".fmyc")[a];
    if (!c || (c.on || 0) === +on) return;
    c.on = +on;
    c.style.opacity = +on;
    c.style.transform = on ? "none" : "";
    calme || c.animate(on ? [{ transform: `translateY(${-30 * U}px)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }] : { opacity: [1, 0] }, { duration: on ? 480 : 200, easing: "cubic-bezier(.3,.8,.4,1)" });
  };
  const joie = (a) =>
    calme ||
    J[a].forEach((i, k) => {
      const n = elt(i) && elt(i).firstChild;
      n && n.animate([0, 60, 120, 180, 240, 300, 360].map((g) => ({ transform: `translate(${(7 * U * Math.sin((g * Math.PI) / 180)).toFixed(1)}px,${(-5 * U * (1 - Math.cos((g * Math.PI) / 180))).toFixed(1)}px) rotate(${(9 * Math.sin((g * Math.PI) / 90)).toFixed(1)}deg)` })), { duration: 900, delay: 90 * k, easing: "ease-in-out" });
    });
  /* la famille réunie nage un tour ensemble dans son bocal, l'un derrière l'autre */
  const tour = (a) =>
    J[a].forEach((i, q) => {
      const n = NG[i],
        [x0, y0] = place(a, 1.5), // milieu de la pile
        th = [0, 1.571, -1.571, 3.142][q], // sa place sur l'ovale : en bas, à droite, à gauche, en haut
        [px, py] = place(a, q);
      let t0 = 0;
      n.no = (n.no || 0) + 1;
      EAU.suit(n, (t) => {
        t0 = t0 || t;
        const u = Math.min(1, (t - t0) / 2100),
          w = EAU.doux(Math.min(u, 1 - u) / 0.17),
          g = th + 6.283 * EAU.doux(u);
        n.xy = [px + w * (x0 + 21 * Math.sin(g) - px), py + w * (y0 + 50 * Math.cos(g) - py)];
        pose(n);
        u === 1 && EAU.lache(n);
        return n.xy;
      });
    });
  function etiquette(a) {
    const s = Q(".fmye");
    s.textContent = famille(a);
    s.style.setProperty("--x", pos(a)[0] + W / 2);
    s.style.setProperty("--y", pos(a)[1] + JH - 30);
    s.classList.add("on");
    clearTimeout(etiquette.t);
    etiquette.t = setTimeout(() => s.classList.remove("on"), 1900);
  }

  /* ---------- gestes ---------- */
  function choisir(a) {
    const v = sel;
    if (v === a || a < 0) {
      sel = -1;
      v >= 0 && lever(v);
      sfx(300, 0.06);
    } else {
      sel = a;
      v >= 0 && lever(v);
      lever(a);
      sfx(480, 0.08);
      vib(6);
    }
    dessiner();
  }
  function sauter(de, vers, silence, enMain) {
    const n = Math.min(suite(de), G.H - J[vers].length);
    hist.push(J.map((j) => j.slice())) > 80 && hist.shift();
    const g = J[de].slice(J[de].length - n).reverse(),
      v = sel;
    sel = -1;
    v >= 0 && v !== de && lever(v);
    J[de] = J[de].slice(0, J[de].length - n);
    sauts++;
    const j = jeton;
    let reste_ = n;
    g.forEach((i) => J[vers].push(i));
    /* en file : chacun part quand celui de devant a dégagé l'ouverture */
    g.forEach((i, k) => {
      mene(i, enMain ? 40 * k : 130 * k, k).then((ok) => {
        if (j !== pFamilles.j || !vivant()) return;
        ok && sfx(560 + 60 * k, 0.1);
        --reste_ || arrive(vers);
      });
    });
    vib(8);
    keep();
    dessiner();
    /* le poisson découvert se montre dès que les autres sont partis */
    setTimeout(() => j === pFamilles.j && vivant() && (devoiler(), keep(), dessiner()), calme ? 200 : 420 + 130 * n);
    silence || (Q(".fmym b").textContent && caches() === 0 && etat());
  }
  function arrive(a) {
    const b = B();
    if (!G.plein(b[a])) {
      if (!fini && !G.coups(b, C()).length) dire(eq[b.flat()[0]].id, T("Plus aucun saut utile"), plus ? T("Annule un ou deux sauts.") : T("Annule, ou ajoute un bocal vide."));
      return;
    }
    devoiler();
    /* un tour, puis le bouchon ; on peut continuer à jouer pendant ce temps */
    if (calme) boucher(a, 1);
    else {
      const j = jeton;
      tour(a);
      setTimeout(() => j === pFamilles.j && vivant() && G.plein(B()[a]) && boucher(a, 1), 1400);
    }
    sfx(660, 0.22);
    vib(15);
    const n = reste();
    dire(eq[b[a][0]].id, famille(a), n > 1 ? T("Famille réunie ! Encore {n}.", { n }) : n ? T("Famille réunie ! Encore une.") : T("Toutes les familles sont réunies."));
    n || gagner();
  }
  function gagner() {
    if (fini) return;
    fini = !0;
    const neuf = st.get("c:familles:" + lv, !1) ? "" : neuve,
      f = neuf && FISH.find((x) => x.id === neuf),
      j = jeton;
    FMY.w = esc(f ? T("Une nouvelle famille rejoint ton étagère : {nom}.", { nom: T(f.n) }) : T("Toutes les familles sont réunies."));
    setTimeout(() => {
      if (j !== pFamilles.j || !vivant()) return;
      const ids = f ? [neuf] : eq.slice(0, 5).map((p) => p.id);
      win();
      /* les bocaux fermés, dans la bulle « Bien joué ! » */
      const g = document.querySelector("#app .vwb .big");
      g && g.insertAdjacentHTML("afterend", APLD.svg(ids.length * 62 - 6, 88, ids.map((id, k) => `<g transform="translate(${k * 62} 22) scale(.6)">${FMYPOT(id, 1)}</g>`).join(""), "fmyvw"));
    }, calme ? 900 : 2300);
  }
  function toucher(a) {
    if (fini || !J[a]) return;
    const b = B();
    if (G.plein(b[a])) {
      sel >= 0 && choisir(-1);
      etiquette(a);
      J[a].some((i) => NG[i].avance) || joie(a);
      sfx(740, 0.12);
      return;
    }
    if (sel >= 0 && sel !== a) {
      if (G.permis(b, sel, a)) return sauter(sel, a);
      if (J[a].length) {
        const p = eq[b[sel].at(-1)];
        choisir(a);
        J[a].length < G.H || lv > 9 || dire(p.id, nomP(p), T("Il lui faut sa famille ou un bocal vide."));
      }
      return;
    }
    J[a].length ? choisir(a) : dire(eq[0].id, T("Ce bocal est vide"), T("Touche d’abord un bocal avec des poissons."));
  }
  /* remet tous les poissons à leur place, en douceur (annuler, recommencer) */
  function ranger() {
    const pl = pleins();
    J.forEach((_, a) => boucher(a, pl[a]));
    P.forEach((_, i) => {
      const n = NG[i],
        [x, y] = ou(i);
      if (!n.avance && Math.hypot(n.xy[0] - x, n.xy[1] - y) < 0.5) return;
      mene(i, 60 * (J[chez(i)[0]].length - 1 - chez(i)[1]));
    });
    devoiler();
    keep();
    dessiner();
    etat();
  }
  const ARR = [],
    stop = () => ARR.splice(0).forEach((f) => f());
  pFamilles.stop && pFamilles.stop();
  pFamilles.stop = stop;
  let g0 = null, // le doigt : bocal touché, puis poissons qui le suivent (L)
    glisse = 0;
  const bocalSous = (x, y) =>
    QA(".fmyb").findIndex((b) => {
      const r = b.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
  /* glisser : le poisson du dessus sort de son bocal et suit le doigt par-dessus les bocaux, ceux de sa famille derrière lui */
  function prendre() {
    const d = g0.v,
      n = suite(d);
    if (sel >= 0 && sel !== d) choisir(-1);
    sel = -1;
    tire = d;
    const g = g0;
    g.L = J[d].slice(-n).reverse();
    sfx(480, 0.08);
    vib(6);
    dessiner();
    g.L.forEach((i, k) => {
      const m = NG[i];
      m.no = (m.no || 0) + 1;
      m.fin && m.fin(!1);
      m.fin = null;
      m.rang = k;
      m.presse = 1150; // un doigt rapide : il rattrape son chemin sans sauter
      if (calme) return;
      EAU.suit(m, (t, dt) => {
        if (g !== g0) return m.xy;
        /* les suivants gardent leur distance derrière celui de devant */
        const v = k ? NG[g.L[k - 1]] : null;
        if (!v) brasse(m, { x: g.x, l: g.l }, dt);
        else if (v.chez < 0) brasse(m, { x: v.xy[0], l: rangee(v.xy[1]) }, dt, 34);
        else m.chez === d && (m.xy = [m.xy[0], m.xy[1] + (Math.max(v.xy[1] + 34, leve(d)[1]) - m.xy[1]) * (1 - Math.exp(-dt / 90)) * (v.xy[1] + 34 < m.xy[1] ? 1 : 0)]);
        pose(m);
        return m.xy;
      });
    });
  }
  /* où nager : au-dessus de la rangée du doigt ; il est comme aimanté au-dessus du bocal visé */
  const suivre = (o) => {
      const r = Q(".fmys").getBoundingClientRect(),
        x = (o.x - r.left) / U,
        y = (o.y - r.top) / U,
        l = Math.max(0, Math.min(R - 1, Math.floor((y - HAUT + 50) / RANG)));
      let m = 1e9,
        c = 0;
      J.forEach((_, a) => {
        const p = pos(a)[0] + W / 2;
        Math.floor(a / PR) === l && Math.abs(p - x) < Math.abs(m) && ((m = x - p), (c = p));
      });
      const u = Math.min(1, Math.abs(m) / (PAS / 2));
      g0.l = l;
      g0.x = Math.max(14, Math.min(SW - 14, Math.abs(m) > PAS / 2 ? x : c + (Math.sign(m) * PAS * u ** 2.6) / 2));
      calme && g0.L && g0.L.forEach((i, k) => ((NG[i].xy = [g0.x, ligne(l) + 14 * k]), (NG[i].chez = -1), pose(NG[i])));
    },
    /* le bocal visé : celui sous le doigt, sinon le bocal permis juste à côté ; en lâchant (g.e), un geste vif va au bocal
       permis le plus proche dans sa direction, et un bocal qui vient de s'allumer reste bon un instant */
    vise = (o, d, lache) => {
      const r = Q(".fmys").getBoundingClientRect(),
        x = (o.x - r.left) / U,
        y = (o.y - r.top) / U,
        b = B(),
        va_ = (a) => a !== d && G.permis(b, d, a),
        /* du doigt au bocal, bouchon et étagère compris */
        vers = (a) => {
          const [l, h] = pos(a),
            c = (v, m, M) => (v < m ? m - v : v > M ? M - v : 0);
          return [c(x, l - 6, l + W + 6), c(y, h - 46, h + JH + 20)];
        },
        L = J.map((_, a) => a),
        loin = (a) => Math.hypot(...vers(a)),
        sous = L.find((a) => !loin(a)) ?? -1;
      if (sous >= 0 && va_(sous)) return lache || (g0.sorti = 1), sous;
      if (sous !== d && !lache) g0.sorti = 1;
      if (sous === d && lache && lache.sorti) return d; // sorti puis revenu : il rentre chez lui
      const e = lache ? lache.e.lire() : { vif: 0 };
      if (e.vif) {
        let m = 1e9,
          c = -1;
        L.forEach((a) => {
          if (a === sous || !(va_(a) || a === d)) return;
          const v = vers(a),
            w = [pos(a)[0] + W / 2 - x, pos(a)[1] + JH / 2 - y],
            ang = Math.min(...[v, w].map((q) => Math.acos(Math.max(-1, Math.min(1, (q[0] * e.x + q[1] * e.y) / (Math.hypot(...q) || 1)))))),
            k = Math.hypot(...v) * (1 + 1.6 * ang) + 40 * ang;
          ang < 0.75 && k < m && ((m = k), (c = a));
        });
        if (c >= 0) return c;
      }
      if (lache && lache.allume >= 0 && performance.now() - lache.quand < 280 && va_(lache.allume)) return lache.allume;
      if (sous >= 0) return sous;
      const p = L.filter((a) => va_(a) && loin(a) < 44).sort((a, c) => loin(a) - loin(c))[0];
      return p ?? -1;
    };
  const geste = (a, o) => {
    if (!vivant()) return stop();
    if (a === "toucher") {
      if (g0) return;
      const v = bocalSous(o.x, o.y);
      v >= 0 && !fini && J[v].length && !G.plein(B()[v]) && ((g0 = { v, id: o.evt.pointerId, x0: o.x, y0: o.y, t0: performance.now(), sel, allume: -1, e: APLD.elan() }), g0.e.note(o.x, o.y));
    } else if (g0 && o.evt.pointerId === g0.id) {
      if (a === "glisser") {
        g0.e.note(o.x, o.y);
        if (!g0.L && Math.hypot(o.x - g0.x0, o.y - g0.y0) < 7) return;
        suivre(o);
        g0.L || (prendre(), suivre(o));
        const v = vise(o, tire),
          ok = v >= 0 && v !== tire && G.permis(B(), tire, v);
        ok && ((g0.allume = v), (g0.quand = performance.now()), (g0.l = Math.floor(v / PR)), (g0.x = pos(v)[0] + W / 2 + Math.max(-9, Math.min(9, (g0.x - pos(v)[0] - W / 2) * 0.4))));
        QA(".fmyl:not(.ok)").forEach((l, q) => l.classList.toggle("on", ok && q === v));
        return;
      }
      const annule = o.evt.type === "pointercancel";
      /* le point où le doigt se lève compte aussi : un geste vif peut n'avoir envoyé aucun mouvement avant */
      annule || geste("glisser", o);
      const g = g0,
        d = g.v,
        v = annule ? -1 : g.L ? vise(o, d, g) : -1;
      g0 = null;
      if (!g.L) return;
      glisse = Date.now();
      tire = -1;
      /* un toucher qui a un peu glissé reste un toucher */
      if (!annule && Math.hypot(o.x - g.x0, o.y - g.y0) < 20 && performance.now() - g.t0 < 260 && !g.e.lire().vif) {
        g.L.forEach((i, k) => mene(i, 0, k));
        g.sel >= 0 && g.sel !== d && (sel = g.sel);
        dessiner();
        return toucher(d);
      }
      if (v >= 0 && v !== d && G.permis(B(), d, v)) {
        sauter(d, v, 0, 1);
        /* pas assez de place pour tous : les derniers rentrent chez eux */
        return g.L.forEach((i, k) => J[d].includes(i) && mene(i, 40 * k, k));
      }
      g.L.forEach((i, k) => mene(i, 50 * (g.L.length - 1 - k), k));
      sfx(300, 0.06);
      dessiner();
      if (v >= 0 && v !== d) {
        const p = eq[B()[d].at(-1)];
        dire(p.id, nomP(p), J[v].length < G.H ? T("Il lui faut sa famille ou un bocal vide.") : T("Ce bocal est plein."));
      }
    }
  };
  Object.assign(act, {
    fmyB: (v) => Date.now() - glisse > 350 && toucher(+v),
    fmyU: () => {
      if (fini || !hist.length) return;
      J = hist.pop();
      while (plus && J.length < N.b.length + 1) J.push([]);
      sel = -1;
      sfx(300, 0.08);
      ranger();
    },
    fmyR: () => {
      if (fini || (!hist.length && sel < 0)) return;
      hist.length && hist.push(J.map((j) => j.slice()));
      const vu = P.map((p) => p.c);
      nouveau();
      P.forEach((p, i) => (p.c = p.c && vu[i]));
      plus && J.push([]);
      sel = -1;
      sfx(300, 0.08);
      ranger();
    },
    fmyV: async () => {
      if (fini) return;
      if (plus) return dire(eq[0].id, T("Le bocal vide est déjà là"), T("Un seul par niveau."));
      if (!spend(PXI)) return;
      plus = 1;
      sel = -1;
      hist = hist.map((h) => [...h, []]);
      J.push([]);
      sfx(600, 0.15);
      const s = Q(".fmys"),
        j = jeton;
      await s.animate({ opacity: [1, 0] }, { duration: calme ? 1 : 200, fill: "forwards" }).finished;
      if (j !== pFamilles.j || !vivant()) return;
      mesure();
      scene();
      s.getAnimations().forEach((a) => a.cancel());
      s.animate({ opacity: [0, 1] }, { duration: 260 });
      dire(eq[0].id, T("Un bocal vide de plus"), T("De la place pour sauter."));
      keep();
    },
    hint: () => {
      if (fini) return;
      const c = G.resoudre(B(), { poids: 2, max: 3e4 });
      if (!c || !c.length) return dire(eq[0].id, T("D’ici, ça bloque"), plus ? T("Annule quelques sauts.") : T("Annule, ou ajoute un bocal vide."));
      if (!spend(PXI)) return;
      sel >= 0 && choisir(-1);
      const [d, a] = c[0],
        p = eq[P[J[d].at(-1)].f];
      sauter(d, a, 1);
      dire(p.id, nomP(p), T("Un bon saut, tout seul."));
    },
  });
  page();
  etat();
  if (neuve && !e && !st.get("c:familles:" + lv, !1)) dire(neuve, T(FISH.find((f) => f.id === neuve).n), T("À réunir pour ton étagère."));
  if (lv === NB && !e) dire(eq[0].id, T("Les niveaux continuent"), T("À l’infini, à ton rythme."));
  lv >= NB - 1 && FamillesGen.preparer(lv + 1);
  ARR.push(
    Input.sur(["toucher"], geste, { cible: Q(".fmyj") }),
    Input.sur(["glisser", "lacher"], geste, { annulation: !0 }),
    Input.sur(["defaire"], () => vivant() && act.fmyU(), { sources: ["clavier"], touches: { z: "defaire", Z: "defaire" } }),
  );
  const rs = () => (vivant() ? ((g0 = null), (tire = -1), mesure(), scene()) : stop());
  addEventListener("resize", rs);
  const iv = setInterval(() => vivant() || stop(), 1200);
  ARR.push(() => removeEventListener("resize", rs), () => clearInterval(iv));
  /* reprise d'une partie déjà gagnée ou d'un poisson à dévoiler */
  devoiler();
  reste() || gagner();
  // tutoriels (tuto.js)
  window.FMYTU = () =>
    vivant() && {
      lv,
      fini,
      sel,
      sauts,
      /* milieu d'un bocal : celui du prochain bon saut (0 = départ, 1 = arrivée) */
      centre: (k) => {
        const c = G.resoudre(B(), { poids: 2, max: 2e3 }),
          b = c && c.length && QA(".fmyb")[c[0][k]];
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height * 0.62];
      },
    };
}
/* petit bocal d'étagère, 84 × 122 : fermé avec son poisson, ou ouvert avec son ombre */
const FMYPOT = (id, ok) => {
  const w = 84,
    h = 122;
  return `<defs>${FMYB.defs}<clipPath id="fcl"><path d="${FMYB.p(w, h)}"/></clipPath></defs>${FMYB.fond(w, h)}${ok ? APLD.poisson(id, 42, 74, 62) : `<g style="filter:brightness(0)" opacity=".38">${APLD.poisson(id, 42, 74, 60)}</g>`}${FMYB.bord(w, h)}${ok ? `<path d="M17 -19h50l-5 21H22z" fill="#c98f55"/><path d="M54 -19h13l-5 21h-10z" fill="#99633a"/><ellipse cx="42" cy="-19" rx="25" ry="4.600" fill="#e9bf86"/><rect x="11" y="4" width="62" height="7" rx="3.500" fill="#e8d3a1"/><rect x="54" y="4" width="19" height="7" rx="3.500" fill="#b8965c"/>${APLD.decor("etoile", 42, 26, 22)}` : ""}`;
};
