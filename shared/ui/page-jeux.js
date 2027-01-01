// Page Jeux (refaite en déc. 2026, maquette « Les jeux annoncés ») : tuiles, catégories qui s'ouvrent sur place, étoile des
// favoris. L'assemblage est fait par home() (liste-des-jeux.js), la rangée du haut dans shared/cartes/bouton-jeux.js,
// « Derniers jeux / Favoris / En cours » dans derniers-jeux.js, les motifs dans motifs-jeux.js, le style dans page-jeux.css.
const PJ = (() => {
  /* dessins propres à la page (originaux, au même trait que GIL) : la catégorie Bateaux et Bataille navale */
  const DES = {
    bateaux:
      '<ellipse cx="32" cy="57" rx="22" ry="3.6" fill="#000" opacity=".18"/><path d="M31 7v37" stroke="#5a3218" stroke-width="3" stroke-linecap="round"/><path d="M34 9c12 9 17 20 18 31H34z" fill="#f26b4c" stroke="#5a2414" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 14C20 22 15 31 14 40h14z" fill="#fff3dc" stroke="#5a2414" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 44h47c-3 8-8 11-15 11H22c-7 0-11-4-13-11z" fill="#a85a2c" stroke="#5a2414" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 48.5h41" stroke="#ffd98a" stroke-width="2"/>',
    navale:
      '<ellipse cx="32" cy="55" rx="25" ry="4" fill="#000" opacity=".18"/><path d="M6 38h52l-7 14H14z" fill="#dfe8f0" stroke="#2b3b52" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 45h43" stroke="#d1463b" stroke-width="3.4"/><path d="M18 38V28h20v10M24 28v-9h9v9" fill="#b7c6d6" stroke="#2b3b52" stroke-width="2.4" stroke-linejoin="round"/><path d="M41 38v-5h6l9-5" fill="none" stroke="#2b3b52" stroke-width="3" stroke-linecap="round"/><path d="M28 19v-7" stroke="#2b3b52" stroke-width="2.2"/><path d="M28 9l9 3-9 3.5z" fill="#d1463b"/><circle cx="23" cy="33" r="1.7" fill="#2b3b52"/><circle cx="31" cy="33" r="1.7" fill="#2b3b52"/>',
  };
  /* catégories : nom court et jeux, dans l'ordre d'origine de la page (gOrd), par paires choisies par Sylvain (23 déc.).
     j, a, b = les jeux et les couleurs que le salon donne lui-même une fois chargé (window.RFG…). La page se dessine bien avant lui :
     sans eux, ses jeux sortaient de la catégorie tant que le reste n'était pas arrivé (« des jeux qui sortent des catégories », 1er janv. 2027). */
  const CATS = {
    jeuxmots: { n: "Mots", j: ["mots", "caches", "croises", "phrase"], a: "#9a86e8", b: "#4a3f9a", L: () => window.WLG },
    jeuxrefl: { n: "Réflexion", j: ["sudoku", "tournade", "flow", "nono"], a: "#6fc2b8", b: "#2f5f8f", L: () => window.RFG },
    aidepoissons: { n: "Aide les poissons", j: ["tuyaux", "familles", "voisins"], a: "#4fb3cc", b: "#1c5f7c", L: () => window.APLG },
    canal: { n: "Bateaux", L: () => ["canal", "navale"] },
    jeuxsociete: { n: "Société", j: ["scrabble", "chess", "draughts"], a: "#e0a35a", b: "#5a2a1a", L: () => window.SGL },
    cartes: { n: "Cartes", L: () => ["hoho", "carcache", "solitaire"] },
    sallearcade: { n: "Arcade", j: ["brick", "recif", "garde", "crabes", "bulles"], a: "#ff5fd2", b: "#2a0f4a", L: () => window.ARG },
    sallejeux: { n: "Salle de jeux", j: ["airhockey", "billard"], a: "#5fd0a0", b: "#14302a", L: () => window.SJL },
    jeuxblocs: { n: "Blocs", j: ["tetris", "g2048", "blocs"], a: "#5a7ae0", b: "#24306e", L: () => window.BLG },
  };
  /* noms propres à la page : « Plateau royal » y est « Échecs » ; canal est à la fois la catégorie Bateaux et son jeu */
  const NOMS = { chess: "Échecs", canal: "Bouchons au ponton", navale: "Bataille navale" },
    NAVALE = { id: "navale", n: "Bataille navale", a: "#7f9fe0", b: "#2f4a86" };
  const dans = (c) => CATS[c].L() || CATS[c].j || [],
    jeu = (id) => ("navale" === id ? NAVALE : ALL.find((g) => g.id === id) || (CATS[id] && CATS[id].j ? { id, ...CATS[id] } : undefined)),
    nom = (id) => NOMS[id] || (jeu(id) || { n: id }).n,
    cat = (id) => Object.keys(CATS).find((c) => dans(c).includes(id)) || "",
    /* une catégorie sans jeu du même nom : seul « canal » est les deux, et il compte comme un jeu */
    estCat = (id) => !!CATS[id] && !cat(id);
  const dessin = (id) => `<svg class="gsv gil" viewBox="0 0 64 64" aria-hidden="true">${DES[id] || (window.GIL && GIL[id]) || GHERO[id] || ""}</svg>`;
  /* mélange de deux couleurs #rrggbb (k = part de la première) */
  const mel = (a, b, k) =>
    "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, "0")).join("");
  const verrou = (id) => {
    try {
      return !!gLock(id) && !sxOn();
    } catch (e) {
      return !1;
    }
  };
  const CADENAS =
      '<svg class="cad" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V6.5a4 4 0 0 1 8 0V9" fill="none" stroke="#fff2d6" stroke-width="2.2" stroke-linecap="round"/><path d="M4 9.2q6-1.2 12 0l-.6 7.6q-5.4 1.2-10.8 0z" fill="#ffd16a" stroke="#4a2210" stroke-width="1.3" stroke-linejoin="round"/><circle cx="10" cy="13" r="1.5" fill="#4a2210"/></svg>';
  /* étoile légère, sans galet ; le bouton reste large (50 x 46) pour ne pas ouvrir le jeu par erreur */
  const ET = "M12 2.8l2.9 5.9 6.5.9-4.7 4.5 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.6 9.6l6.5-.9z";
  const etoile = (id, on, titre) => {
    const n = titre || nom(id);
    return `<button class="fl${on ? " on" : ""}" data-a="fav" data-v="${id}" aria-pressed="${on}" aria-label="${on ? "Retirer " + n + " des favoris" : "Ajouter " + n + " aux favoris"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ET}" fill="none" stroke="${on ? "#4a2210" : "#160e2c"}" stroke-opacity="${on ? 1 : 0.38}" stroke-width="${on ? 3.4 : 4.6}" stroke-linejoin="round"/><path d="${ET}" fill="${on ? "#ffd16a" : "#160e2c"}" fill-opacity="${on ? 1 : 0.12}" stroke="${on ? "#ffd16a" : "#fff"}" stroke-width="${on ? 0.6 : 2}" stroke-linejoin="round"/></svg></button>`;
  };
  /* fiches peintes (images dans fiches-jeux-images.js, style dans fiches-jeux.css) : la règle de chaque image est écrite une seule fois.
     Catégorie = pile de cartes, son nombre de jeux dans l'échancrure (demandé le 28 déc. 2026) ; jeu = une seule carte, avec son étoile */
  const fiche = (id, c) => (c && "canal" === id ? "catbateaux" : "sallejeux" === id ? "billard" : id),
    PEINTE = (id) => "demenage" === id || !!(window.FJI && FJI[id]);
  if (window.FJI) {
    const e = document.createElement("style");
    e.id = "fjs";
    e.textContent = Object.keys(FJI)
      .map((k) => `.fj-${k}{--n:${FJI[k][0]};--i:url("${FJI[k][1]}");--l:url("${FJI[k][2]}")}`)
      .join("");
    document.head.append(e);
  }
  const ENCOCHE =
    '<svg viewBox="0 0 88 27"><path d="M0 1.2Q9 1.2 9 9V15Q9 25 19 25H69Q79 25 79 15V9Q79 1.2 88 1.2V-3H0Z" fill="var(--c1)"/><path d="M0 .8Q9 .8 9 9V15Q9 25 19 25H69Q79 25 79 15V9Q79 .8 88 .8" fill="none" stroke="var(--f)" stroke-width="1.6"/><path d="M10.5 16Q11 26.500 19 26.500H69Q77.500 26.500 78.500 17" fill="none" stroke="#fff" stroke-width="1.2" opacity=".28"/></svg>';
  const pileDe = (id, g) => {
    const n = jeux(id).length;
    return `<span class="fjp" style="--c1:${mel(g.a, "#ffffff", 0.86)};--c2:${mel(g.a, g.b, 0.6)};--f:${mel(g.b, "#160c1c", 0.6)}" aria-hidden="true"><i></i><i></i><em data-n="${n}">${ENCOCHE}<b>${n} ${n > 1 ? "jeux" : "jeu"}</b></em></span>`;
  };
  /* une tuile : o.cat = catégorie (montre ses jeux en petit, s'ouvre sur place), sinon un jeu. o.seul = seule sur sa rangée
     de 2 (téléphone : classe seul) ou de 4 (tablette : seul4), elle prend toute la largeur. F = favoris, N = nouveautés */
  const tuile = (id, F, N, o = {}) => {
    const g = jeu(id),
      n = o.cat ? CATS[id].n : nom(id),
      bientot = "navale" === id,
      v = !o.cat && !bientot && verrou(id),
      lk = v || bientot,
      nw = !o.cat && !lk && N.includes(id),
      ici = o.cat && id === PJ.ouv,
      a = o.cat ? "pjCat" : bientot ? "pjT" : v ? "gLk" : nw ? (GRENEW.includes(id) ? "gRenew" : "gNew") : "pjO",
      fj = PEINTE(fiche(id, o.cat)),
      s = lk ? CADENAS + " " + (v ? "Étape " + GSTEP[id] : "Bientôt") : "scrabble" === id ? scrTile() : "hoho" === id ? unTile() : "";
    return `<div class="tw${o.cat ? " mt" : ""}${o.i % 2 ? " pair" : ""}${o.seul || ""}">${fj && o.cat ? pileDe(id, g) : ""}<button class="glass tile pt-${id}${fj ? " fj fj-" + fiche(id, o.cat) : ""}${lk ? " lk" : ""}${nw ? " nw" : ""}${ici ? " ici" : ""}${!lk && sxOn() && xmPend(id) ? " xmo" : ""}${n.split(/ |-/).some((m) => m.length > 9) ? " lg" : ""}" style="--a:${g.a};--b:${g.b};--f:${mel(g.b, "#160c1c", 0.72)};--g:${mel(g.a, g.b, 0.86)};--h:${mel(g.a, g.b, 0.3)}" data-a="${a}" data-v="${id}"${o.cat ? ` aria-expanded="${ici}" aria-label="${n}, ${jeux(id).length} jeux"` : ""}>${fj ? "" : (o.cat ? `<span class="mini" aria-hidden="true">${jeux(id).map(dessin).join("")}</span>` : gMotif(id)) + `<em class="tha" aria-hidden="true">${dessin(o.cat && "canal" === id ? "bateaux" : id)}</em>`}<b>${n}</b><small>${s}</small>${nw ? '<em class="gnwb">Nouveau</em>' : ""}</button>${o.cat && N.includes(id) ? '<em class="gnwb">Nouveau</em>' : ""}${o.cat || lk || nw ? "" : etoile(id, F.includes(id))}</div>`;
  };
  /* jeux d'une catégorie, sans ceux que le joueur a masqués */
  const jeux = (c) => dans(c).filter((x) => "navale" === x || !gHid(x));
  /* a sa propre carte sur la page : ni rangé dans une catégorie, ni Détente (« medit »), qui est dans la rangée du haut */
  const surPage = (id) => "medit" !== id && (!cat(id) || "canal" === id);
  const RANGER = '<button class="rgb" data-a="gOrd" aria-label="Ranger mes jeux"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 19V5M4.5 8.500L8 5l3.500 3.500M16 5v14M12.500 15.500L16 19l3.500-3.500"/></svg>Ranger</button>';
  const titre = (t, n, r) => `<h2 class="s gcs"><span>${t}</span><small>${n}</small>${r ? `<span class="gcb">${2 === r ? "" : RANGER}${VUE()}</span>` : ""}</h2>`;
  /* affichage choisi par le joueur (affichages-jeux.js) : g1 (l'actuel, par défaut), g3, t3, p2, p1 ou az ; la visite du début garde g1 */
  const affichage = () => {
    const v = st.get("pj:vue", "g1");
    return !document.getElementById("db") && ["g3", "t3", "p2", "p1", "az"].includes(v) ? v : "g1";
  };
  const VUE = () => (window.AFFICHAGES ? AFFICHAGES.bouton(affichage()) : "");
  /* ids : catégories visibles, dans l'ordre choisi ; leurs jeux arrivent dans placer() */
  const categories = (ids) => {
    const N = sxOn() ? [] : gFresh(),
      n = ids.length,
      seul = (n % 2 === 1 ? " seul" : "") + (n % 4 === 1 ? " seul4" : ""); // la dernière
    return n ? `${titre("Catégories", n, 1)}<div class="grid gcat v-${affichage()}">${ids.map((id, i) => tuile(id, [], N, { cat: 1, i, seul: i === n - 1 && seul })).join("")}</div>` : "";
  };
  /* catégorie nouvelle : « Nouveau » s'en va la première fois qu'on l'ouvre, comme pour un jeu */
  const vue = (id) => {
    if (!CATS[id] || !gFresh().includes(id)) return;
    st.set("g:tap", [...[].concat(st.get("g:tap", []) || []), id]);
    const b = $(`#app .gcat .tile[data-v="${id}"] ~ .gnwb`);
    b && b.remove();
  };
  const autres = (ids, seuls) => {
    const F = favs(),
      N = sxOn() ? [] : gFresh();
    return ids.length ? `${titre("Autres jeux", ids.length, seuls)}<div class="grid gaut v-${affichage()}">${ids.map((id, i) => tuile(id, F, N, { i })).join("")}</div>` : "";
  };
  /* De A à Z : tous les jeux à plat, sans catégories ; ceux d'une catégorie cachée restent cachés avec elle */
  const deAaZ = (ids) => {
    const F = favs(),
      N = sxOn() ? [] : gFresh(),
      dit = (id) => (window.LangueTrad && LangueTrad(nom(id))) || nom(id),
      L = [...new Set(ids.flatMap((id) => (CATS[id] ? jeux(id) : [id])))].filter((id) => jeu(id)).sort((x, y) => dit(x).localeCompare(dit(y), "fr", { numeric: !0 }));
    return `${titre("De A à Z", L.length, 2)}<div class="grid gaut v-az">${L.map((id, i) => tuile(id, F, N, { i })).join("")}</div>`;
  };
  const corps = (a) => {
    if ("az" === affichage()) return deAaZ(a);
    const c = a.filter((g) => CATS[g]);
    return categories(c) + autres(a.filter((g) => !CATS[g]), !c.length) + (a.length ? "" : `<div class="rgseul">${RANGER}</div>`);
  };
  /* nombre de tuiles par rangée : 2 sur un téléphone, 4 sur une tablette */
  const colonnes = (g) => {
    const t = getComputedStyle(g).gridTemplateColumns || "";
    return /px/.test(t) && !/\(/.test(t) ? t.trim().split(/\s+/).length : innerWidth >= 700 ? 4 : 2;
  };
  /* où vont les jeux de la catégorie id : i = rang de sa tuile, r = sa place dans la rangée (au milieu si elle prend toute la largeur), fin = dernière tuile de sa rangée */
  const place = (G, id) => {
    const T = [...G.querySelectorAll('.tile[data-a="pjCat"]')],
      i = T.findIndex((t) => t.dataset.v === id),
      c = colonnes(G);
    return { T, i, r: "g1" === affichage() && i === T.length - 1 && i % c === 0 ? (c - 1) / 2 : i % c, c, fin: i < 0 ? null : T[Math.min(T.length, (Math.floor(i / c) + 1) * c) - 1].parentNode };
  };
  /* .cadre coupe ce qui dépasse, .fond porte la couleur et les jeux : les deux glissent, rien n'est redessiné (PJ.ouvrir) */
  const panneau = (id, r, c) => {
    const g = jeu(id),
      L = jeux(id).filter(jeu),
      F = favs(),
      N = sxOn() ? [] : gFresh();
    return `<div class="ouv" data-v="${id}" data-c="${c}" data-n="${L.length}" style="--c:${mel(g.a, g.b, 0.42)};--i:${r};--k:${c}" role="region" aria-label="${CATS[id].n}"><div class="cadre"><div class="fond"><div class="grid">${L.map((x, i) => tuile(x, F, N, { i })).join("")}</div></div></div></div>`;
  };
  /* pose les jeux de la catégorie ouverte juste sous sa rangée (et les enlève s'il n'y en a plus d'ouverte) */
  const placer = () => {
    const G = $("#app .gcat"),
      V = $("#pjx");
    V && V.remove();
    if (!G) return null;
    const { T, i, r, c, fin } = place(G, PJ.ouv),
      pret = G.querySelector(".ouv.pret");
    T.forEach((t, k) => (t.classList.toggle("ici", k === i), t.setAttribute("aria-expanded", k === i)));
    if (i < 0) return pret && pret.remove(), (PJ.ouv = ""), null;
    let p = pret;
    if (p && p.dataset.v === PJ.ouv && +p.dataset.c === c && p.previousElementSibling === fin) {
      /* déjà dessiné depuis que le doigt s'est posé : il prend seulement sa place */
      p.classList.remove("pret");
      p.style.top = "";
      p.removeAttribute("inert");
      p.removeAttribute("aria-hidden");
    } else {
      pret && pret.remove();
      fin.insertAdjacentHTML("afterend", panneau(PJ.ouv, r, c));
      p = fin.nextElementSibling;
    }
    p.id = "pjx";
    return p;
  };
  /* dès que le doigt se pose sur une catégorie : ses jeux sont fabriqués et dessinés d'avance, invisibles et sans prendre de place.
     Au toucher, il ne reste qu'à les faire glisser. Si le doigt ne faisait que défiler, ils s'enlèvent d'eux-mêmes. */
  const preparer = (id) => {
    const G = $("#app .gcat");
    if (!G || !CATS[id] || id === PJ.ouv || calme()) return;
    const { i, r: rg, c, fin } = place(G, id),
      avant = G.querySelector(".ouv.pret");
    if (i < 0) return;
    clearTimeout(PJ.p);
    (avant && avant.dataset.v === id) || (PJ.pt = performance.now());
    PJ.p = setTimeout(() => document.querySelectorAll("#app .ouv.pret").forEach((e) => e.remove()), 1500);
    if (avant && avant.dataset.v === id) return;
    avant && avant.remove();
    fin.insertAdjacentHTML("afterend", panneau(id, rg, c).replace('class="ouv"', 'class="ouv pret" inert aria-hidden="true"'));
    const p = fin.nextElementSibling,
      r = fin.getBoundingClientRect(),
      g = G.getBoundingClientRect();
    /* près de sa future place, sans allonger la page */
    p.style.top = Math.max(0, Math.min(r.bottom + 14 - g.top, g.height - haut(p))) + "px";
  };
  /* combien la page doit avancer pour montrer les jeux de la catégorie, sans jamais cacher sa tuile b */
  const manque = (b, p) => {
    const nav = $("#nav"),
      r = nav && nav.getBoundingClientRect(),
      bas = r && r.height && r.top > innerHeight * 0.6 ? r.top : innerHeight,
      haut = parseFloat(getComputedStyle(b).scrollMarginTop) || 14,
      f = p.getBoundingClientRect().bottom;
    return Math.round(Math.min(f > bas ? f + 10 - bas : 0, b.getBoundingClientRect().top - haut));
  };
  /* Ouvrir, changer ou fermer une catégorie (id, "" = tout fermer) en un seul mouvement. La page prend tout de suite sa place
     définitive (un seul défilement, souvent aucun), puis chaque morceau glisse de l'endroit où on le voyait jusqu'à sa nouvelle
     place, tous sur la même courbe : rien ne peut partir dans un sens puis revenir (signalé avec vidéo, 23 déc.).
     L'ancien panneau se replie et le nouveau se déplie au ras de la rangée qui les suit : ils ne se chevauchent jamais. Pour couper
     un panneau à la hauteur v, son cadre monte de (hauteur - v) et son fond redescend d'autant : le bas se découvre, rien d'autre ne bouge.
     Fluide (signalé avec vidéo, « ça lag un peu ») : requestAnimationFrame est limité à 60 images par seconde dans l'app
     (images-par-seconde.js), et un écran à 120 le montre par à-coups. Ici, tout est confié aux animations du navigateur, sur transform et
     opacity seulement : le téléphone les joue à la fréquence de l'écran, sans repasser par le code ni rien redessiner. Elles ne partent
     qu'une fois les jeux dessinés (preparer, puis ATTENTE images), sinon le dessin mangerait le début du mouvement (« agressant »). */
  const COURBE = "cubic-bezier(.32,0,.5,1)", // part doucement, arrive doucement (fermer)
    DELICATE = "cubic-bezier(.38,.06,.6,.97)", // même durée, encore moins d'élan (ouvrir)
    ATTENTE = 2,
    BORD = 12; // le cadre dépasse le haut du panneau d'autant, pour la petite pointe ; replié de BORD de plus, on ne voit plus rien
  let marche = null; // le mouvement en cours : { A : animations, r : image attendue }
  /* Effet de bulle (demandé : « un peu plus bubbly », puis une ouverture « plus délicate » à la même vitesse) : les jeux apparaissent en
     gonflant à peine, presque ensemble, avec un rebond qu'on devine ; ceux qu'on referme se dégonflent. Les rangées, elles, glissent comme avant : pas d'aller-retour.
     L'échelle ne dépasse jamais 1 (le rebond vient d'une tuile qui s'étire puis se tasse) : plus grande, elle ferait tout redessiner. */
  let bulles = []; // ses animations ; le rebond finit un peu après le glissement
  const jeuxDe = (e) => [...fond(e).firstElementChild.children];
  /* chaque jeu d'un panneau : r = sa rangée, k = sa place dans la rangée, n = nombre de rangées, l et h = sa taille */
  const rangs = (e) => {
    const Y = [];
    let k = 0;
    const L = jeuxDe(e).map((t) => {
      const o = t.offsetTop;
      Y.includes(o) ? k++ : (Y.push(o), (k = 0));
      return { t, r: Y.length - 1, k, l: t.offsetWidth || 160, h: t.offsetHeight || 104 };
    });
    return L.map((q) => ((q.n = Y.length), q));
  };
  const E1 = "translateY(0px) scale(1,1)",
    DOUX = "ease-in-out";
  /* de = [transform, opacité] d'où il part, s'il était en plein mouvement */
  const gonfler = ({ t, r, k, n, l, h }, de) =>
    t.animate(
      [
        { transform: de ? de[0] : "translateY(6px) scale(.88,.88)", opacity: de ? de[1] : 0, easing: "cubic-bezier(.3,.2,.4,1)" },
        { opacity: 1, offset: 0.4 },
        { transform: "translateY(-1px) scale(1,1)", offset: 0.5, easing: DOUX },
        { transform: `translateY(0px) scale(${(1 - 2.5 / l).toFixed(4)},${(1 - 1 / h).toFixed(4)})`, offset: 0.76, easing: DOUX },
        { transform: E1, opacity: 1 },
      ],
      { duration: 340, delay: 25 + r * Math.min(40, 80 / n) + k * 10, fill: "backwards" },
    );
  const degonfler = ({ t, r, n, l }, de) =>
    t.animate(
      [
        { transform: de ? de[0] : E1, opacity: de ? de[1] : 1, easing: DOUX },
        ...(de ? [] : [{ transform: `translateY(0px) scale(${(1 - 5 / l).toFixed(3)},1)`, offset: 0.3, easing: "cubic-bezier(.5,0,.8,.6)" }]),
        { transform: "translateY(8px) scale(.7,.7)", opacity: 0 },
      ],
      { duration: 150, delay: (n - 1 - r) * 25, fill: "both" },
    );
  /* haut d'un morceau ; une catégorie touchée s'écrase autour de son centre : on ne compte pas l'écrasement */
  const y = (e) => {
      const r = e.getBoundingClientRect();
      return r.top + (e.classList.contains("tw") && e.offsetHeight ? (r.height - e.offsetHeight) / 2 : 0);
    },
    haut = (e) => e.getBoundingClientRect().height,
    fond = (e) => e.firstElementChild.firstElementChild,
    morceaux = () => [...document.querySelectorAll("#app > :not(.gcat), #app .gcat > :not(.pret)")];
  const arreter = () => {
    if (!marche) return;
    const M = marche;
    marche = null;
    cancelAnimationFrame(M.r);
    M.A.forEach((a) => a.cancel());
  };
  const finir = () => {
    document.querySelectorAll("#app .ouv.part").forEach((e) => e.remove());
    arreter();
  };
  const ouvrir = (id) => {
    const G = $("#app .gcat");
    if (!G) return;
    vue(id);
    const { T, c } = place(G, id),
      rang = (x) => Math.floor(T.findIndex((t) => t.dataset.v === x) / c),
      tw = (x) => (T.find((t) => t.dataset.v === x) || {}).parentNode || null,
      pret = !!G.querySelector(`.ouv.pret[data-v="${id}"]`) && performance.now() - PJ.pt > 50, // le téléphone a eu le temps de le dessiner
      avant = new Map(morceaux().map((e) => [e, y(e)])), // là où on les voit, même au milieu d'un mouvement
      /* panneaux à l'écran : l'ouvert, et ceux qui étaient en train de se replier. y0 = haut, v = hauteur visible, d = écart avec sa tuile */
      V = [...G.querySelectorAll(".ouv:not(.pret)")].map((e) => {
        const f = fond(e),
          x = e.dataset.v,
          y0 = y(f);
        return { e, x, y0, h: haut(f), v: e.firstElementChild.getBoundingClientRect().bottom - y0, d: y0 - (tw(x) ? y(tw(x)) : 0), o: marche ? +getComputedStyle(e).opacity : 1 };
      }),
      R = document.documentElement,
      ferme = ($("#pjx") || { dataset: {} }).dataset.v,
      /* bulles en plein mouvement : elles repartiront de là où on les voit */
      vol = new Map();
    if (bulles.some((a) => /running|paused/.test(a.playState))) {
      V.forEach(({ e }) =>
        jeuxDe(e).forEach((t) => {
          const s = getComputedStyle(t);
          vol.set(t, [s.transform, +s.opacity]);
        }),
      );
      T.forEach((t) => {
        const s = getComputedStyle(t.parentNode).scale;
        s && "none" !== s && "1" !== s && vol.set(t.parentNode, s);
      });
    }
    arreter();
    bulles.forEach((a) => a.cancel());
    bulles = [];
    /* le navigateur a sa propre correction de défilement : coupée le temps du mouvement, sinon elle s'ajouterait à la nôtre */
    R.style.overflowAnchor = "none";
    clearTimeout(PJ.t);
    PJ.t = setTimeout(() => (R.style.overflowAnchor = ""), 1500);
    const deja = id && id === PJ.ouv ? $("#pjx") : null; // favori touché, catégorie déjà ouverte : on y va, sans la refaire
    V.forEach(({ e }) => e !== deja && (e.removeAttribute("id"), e.classList.add("part"), e.setAttribute("inert", "")));
    PJ.ouv = id;
    const p = deja || placer(),
      b = p && tw(PJ.ouv),
      f = p ? manque(b.firstElementChild, p) : 0;
    f && scrollBy({ top: f, behavior: "instant" });
    if (calme() || !G.animate) return V.forEach(({ e }) => e === deja || e.remove());
    /* la même catégorie rouverte pendant qu'elle se repliait : elle repart d'où elle en était */
    const reprise = V.find((o) => o.x === id && o.e !== deja),
      reprises = reprise ? jeuxDe(reprise.e).map((t) => vol.get(t)) : [],
      W = V.filter((o) => (o.x === id ? (o.e === deja || o.e.remove(), !1) : !!tw(o.x))),
      memes = V.filter((o) => p && rang(o.x) === rang(id)),
      hp = p ? haut(p) : 0,
      depart = Math.min(hp, Math.max(-BORD, ...memes.map((o) => o.v)));
    /* tout mesurer d'abord, écrire ensuite : le téléphone ne refait la mise en page qu'une fois */
    const yG = y(G),
      S = []; // ce qui bouge : e, d = écart de départ, et pour un panneau h = hauteur, v0 et v1 = hauteur visible au départ et à la fin
    let loin = 0;
    W.forEach((o) => (o.y = y(tw(o.x)) + o.d)); // place d'un ancien panneau, sous sa tuile
    morceaux().forEach((e) => {
      const o = W.find((k) => k.e === e),
        n = o ? o.y : y(e),
        d = Math.round((e === p ? avant.get(b) - y(b) : (o ? o.y0 : avant.get(e)) - n) * 100) / 100 || 0,
        h = o ? o.h : haut(e);
      /* ce qui reste hors de l'écran ne bouge pas : moins de travail pour le téléphone */
      if (!h || Math.min(n, n + d) > innerHeight + 40 || Math.max(n, n + d) + h < -40) return;
      const m = e === p ? { e, d, h, v0: depart, v1: h } : o ? { e, d, h, v0: o.v, v1: memes.includes(o) ? Math.min(o.v, hp) : -BORD, o: memes.includes(o) || o.o < 1 ? o.o : 0 } : { e, d };
      if (Math.abs(d) < 0.5 && !(m.h && (m.v0 !== m.v1 || m.o))) return;
      S.push(m);
      loin = Math.max(loin, Math.abs(d), m.h ? Math.abs(m.v1 - m.v0) : 0);
    });
    /* taille et place des jeux qui vont gonfler ou se dégonfler, mesurées elles aussi avant d'écrire */
    const neufs = p && !deja && y(p) < innerHeight + 40 && y(p) + hp > -40 ? rangs(p) : [],
      vieux = W.filter((o) => S.some((m) => m.e === o.e)).flatMap((o) => rangs(o.e));
    W.forEach((o) => (S.some((m) => m.e === o.e) ? (o.e.style.top = o.y - yG + "px") : o.e.remove())); // hors de l'écran : enlevé tout de suite
    if (!S.length) return;
    /* plus le trajet est long, plus on prend son temps : de 0,18 à 0,23 seconde */
    const D = Math.min(230, Math.max(180, 167 + loin * 0.13)),
      A = [],
      M = (marche = { A, r: 0 }),
      anime = (e, de, a) => {
        const k = e.animate([de, a], { duration: D, easing: p ? DELICATE : COURBE, fill: "both" });
        k.pause();
        A.push(k);
      },
      glisse = (e, de, a) => Math.abs(de) + Math.abs(a) > 0.01 && anime(e, { transform: `translateY(${de.toFixed(2)}px)` }, { transform: `translateY(${a.toFixed(2)}px)` });
    S.forEach(({ e, d, h, v0, v1, o }) => {
      if (!h) return glisse(e, d, 0);
      glisse(e.firstElementChild, d - (h - v0), v1 - h);
      glisse(fond(e), h - v0, h - v1);
      /* même rangée : l'ancien panneau, dessiné par-dessus, s'efface et découvre le nouveau */
      o && anime(e, { opacity: o }, { opacity: 0 });
    });
    if (!A.length) return finir();
    A[0].onfinish = () => marche === M && finir();
    neufs.forEach((q, i) => bulles.push(gonfler(q, reprises[i])));
    vieux.forEach((q) => bulles.push(degonfler(q, vol.get(q.t))));
    const remettre = (t, de, a) => bulles.push(t.animate([de, a], { duration: 140, easing: DOUX }));
    deja && jeuxDe(deja).forEach((t) => vol.has(t) && remettre(t, { transform: vol.get(t)[0], opacity: vol.get(t)[1] }, { transform: E1, opacity: 1 }));
    /* la catégorie touchée : à peine enfoncée quand elle s'ouvre, un peu écrasée quand elle se ferme ; une autre encore écrasée se redresse */
    const touche = tw(id || ferme);
    touche &&
      bulles.push(
        touche.animate(
          [{ scale: vol.get(touche) || "1 1" }, ...(p ? [{ scale: ".985 .98", offset: 0.4 }] : [{ scale: ".965 .93", offset: 0.28 }, { scale: "1 .985", offset: 0.55 }, { scale: ".988 1", offset: 0.78 }]), { scale: "1 1" }].map((k) => ({ easing: DOUX, ...k })),
          { duration: 300 },
        ),
      );
    T.forEach(({ parentNode: t }) => t !== touche && vol.has(t) && remettre(t, { scale: vol.get(t) }, { scale: "1 1" }));
    bulles.forEach((a) => a.pause());
    const B = bulles;
    let n = pret || deja || !p ? ATTENTE : ATTENTE + 1;
    const partir = () => {
      if (marche !== M) return;
      --n > 0 ? (M.r = requestAnimationFrame(partir)) : [...A, ...B].forEach((k) => k.play());
    };
    M.r = requestAnimationFrame(partir);
  };
  const calme = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* petite scène d'une vignette (Derniers jeux, Favoris) ; une catégorie n'en a pas : son dessin sur ses couleurs */
  const scene = (id, p) => {
    const g = jeu(id);
    return (
      (window.FJI && FJI[id] && `<svg class="rj-sc" viewBox="0 0 96 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${FJI[id][1]}" width="96" height="112" preserveAspectRatio="xMaxYMid slice"/></svg>`) ||
      gScene(id, p) ||
      `<svg class="rj-sc" viewBox="0 0 96 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="96" height="112" fill="${mel(g.a, g.b, 0.35)}"/><path d="M0 74q24-14 48 0t48 0v38H0z" fill="${g.b}"/>${gHero(id)}</svg>`
    );
  };
  return { CATS, dans, RANGER, affichage, corps, fiche, place: surPage, jeu, nom, cat, estCat, mel, verrou, etoile, tuile, categories, autres, colonnes, placer, preparer, ouvrir, calme, scene, CADENAS, ouv: "", entree: "", y: 0, pt: 0 };
})();
document.addEventListener(
  "pointerdown",
  (e) => {
    const t = e.target.closest && e.target.closest('#app .gcat .tile[data-a="pjCat"], #app [data-a="pjFav"]');
    t && PJ.preparer(t.dataset.v);
  },
  { passive: !0, capture: !0 },
);
Object.assign(act, {
  /* toucher une catégorie : ses jeux s'ouvrent juste dessous ; la retoucher les range */
  pjCat: (id) => {
    if (!$(`#app .gcat .tile[data-a="pjCat"][data-v="${id}"]`)) return;
    PJ.ouvrir(PJ.ouv === id ? "" : id);
    try {
      sfx(560, 0.05);
    } catch (e) {}
  },
  /* ouvrir un jeu : son lobby s'ouvre directement sur lui */
  pjO: (id) => {
    PJ.entree = PJ.cat(id);
    act.open(id);
  },
  /* catégorie mise en favori avant cette version : elle s'ouvre sur place (ou se remontre, si elle l'était déjà) */
  pjFav: (id) => PJ.ouvrir(id),
  pjT: (id) => gToast(PJ.nom(id) + " arrive bientôt."),
});
/* on se souvient de la hauteur de la page, pour y revenir au retour d'un lobby (home) */
addEventListener("scroll", () => surAccueil() && (PJ.y = scrollY), { passive: !0 });
/* la page finit d'arriver après son premier dessin : si une catégorie ou un de ses jeux a changé depuis, elle se redessine, une fois */
PJ.signe = () => PJ.liste().join() + "|" + Object.keys(PJ.CATS).map((c) => PJ.dans(c).filter(PJ.jeu).join()).join("|");
{
  const fin = () => setTimeout(() => surAccueil() && PJ.vu && PJ.vu !== PJ.signe() && home(), 260); // après les derniers salons (section-salons.js, 200 ms)
  "complete" === document.readyState ? fin() : addEventListener("load", fin);
  document.addEventListener("DOMContentLoaded", fin);
}
/* tablette tournée : autre nombre de tuiles par rangée, les jeux ouverts reprennent leur place */
addEventListener("resize", () => {
  const p = surAccueil() && $("#pjx");
  p && +p.dataset.c !== PJ.colonnes($("#app .gcat")) && PJ.placer();
});
/* étoile touchée sur la page Jeux : elle change sur place, sans refaire toute la page (rien ne saute) */
setTimeout(() => {
  const avant = act.fav;
  act.fav = (id) => {
    if (!surAccueil()) return avant(id);
    const L = favs().slice(),
      i = L.indexOf(id);
    i < 0 ? L.push(id) : L.splice(i, 1);
    st.set("fav", { at: Date.now(), l: L });
    document.querySelectorAll("#app .grid .fl").forEach((b) => {
      if (b.dataset.v !== id) return;
      const f = document.activeElement === b;
      b.insertAdjacentHTML("afterend", PJ.etoile(id, i < 0));
      const n = b.nextElementSibling;
      b.remove();
      f && n.focus({ preventScroll: !0 });
      i < 0 && !PJ.calme() && n.classList.add("vient");
    });
    "f" === rjTab && rjRefaire();
    const n = PJ.estCat(id) ? PJ.CATS[id].n : PJ.nom(id);
    gToast(i < 0 ? n + " est dans tes favoris." : n + " n’est plus dans tes favoris.");
  };
}, 0);
