/* Le jeu de déménagement (refait, déc. 2026), outils communs. Tout est mesuré dans une scène de 384 de large, agrandie pour remplir l'écran.
   Tous ces fichiers vivent dans une seule fonction (DMGO, index.src.html), lancée à la première ouverture par pont.js : leurs noms ne
   touchent pas ceux de Calmos. CAL = ce que Calmos leur prête (sons, bulles, sauvegarde, Zeni, amis…), RAC = leur racine (Shadow DOM). */
const RAC = CAL.racine, IU = CAL.im, MUR = CAL.mur; // IU(nom) : adresse d'une image ; MUR(nom) : celle d'un mur, d'un sol ou d'un fond, et sa place (images.js)
const $ = (s, r = RAC) => r.querySelector(s);
const JEUX = {};
/* une phrase dans la langue du joueur ; les bulles gagnées, ajoutées au bout, à part */
const TR = (s, v) => { const m = !v && /^(.+?) \+(\d+) bulles?$/.exec(s); return m ? CAL.t(m[1]) + " " + CAL.t("+" + m[2] + (m[2] > 1 ? " bulles" : " bulle")) : CAL.t(s, v); };
const entre2 = (s) => TR("« {x} »", { x: TR(s) }).replace(/ »$/, "\u00a0»"), grand = (s) => s[0].toUpperCase() + s.slice(1), liste = (L) => L.reduce((a, b) => TR("{a} et {b}", { a, b }));
/* la musique suit l'écran. Déjà lancée, elle change d'instruments à la mesure suivante ; sinon elle ne se prépare qu'une fois la scène
   arrivée, un moment après : jamais de travail pour elle pendant un passage */
const MUS = MusiqueDuJeu(CAL.musique);
let pasMus = 0;
const chante = (calmement) => { clearTimeout(pasMus); const v = () => enCours && MUS.ecran(FIL && /^pl/.test(FIL.cle) ? "place" : enCours); if (MUS.etat().joue) v(); else if (calmement) pasMus = setTimeout(v, 700); };
const T = { // largeur / hauteur de chaque image
  "e-anneau":40/34, "e-barque":330/249, "e-bettagal":330/265, "e-cachalot":330/202, "e-cardinal":330/120, "e-cratere":324/330, "e-cristal":330/330, "e-cristaux":311/330, "e-fougerelune":330/318, "e-galaxie":330/245, "e-grandeourse":330/172, "e-lumignon":330/329, "e-lune":298/330, "e-luneglace":330/305, "e-meteorite":330/275, "e-raie":212/330, "e-rover":330/283, "e-satellite":330/239, "e-soir-etoile":200/240, "e-soir-fusee":200/240, "e-soir-lune":200/240, "e-soir-planete":200/240, "e-soir-soucoupe":200/240, "e-volant":330/184, "e-astre":1/1,
  "t-amphores":330/215, "t-arche":330/315, "t-bouee":160/330, "t-cadran":291/330, "t-coffre":330/218, "t-colonne":231/330, "t-couronne":198/152, "t-dame":156/330, "t-dragonf":330/269, "t-epave":330/225, "t-eponge":169/127, "t-fontaine":330/208, "t-fossile":330/184, "t-glycine":330/266, "t-hydravion":330/200, "t-lamantin":330/143, "t-lampe":221/146, "t-lyre":176/211, "t-masque":166/172, "t-mosaique":330/136, "t-palais":305/330, "t-panneau":330/315, "t-papyrus":330/306, "t-porte":255/330, "t-rascasse":330/303, "t-repaire":330/233, "t-ruines":330/188, "t-seiche":330/115, "t-soir-amphore":200/240, "t-soir-fontaine":200/240, "t-soir-sablier":200/240, "t-soir-temple":200/240, "t-statue-baleine":250/281, "t-statue-hippo":240/406, "t-statue-pieuvre":240/278, "t-statue-tortue":240/265, "t-the":330/253, "t-trompette":330/127,
  ourson:250/330, lapin:205/330, acropora:330/192, algues:231/330, ammonite:289/238, amphores:330/233, ancre:222/330, arbretoiles:330/325, axolotl:330/158, balancoire:283/330, banc:330/187, bathysphere:204/330, bibliotheque:330/308, bocal:330/290, bouee:183/330, canard:330/282, carillon:278/330, cerfvolant:252/330, cheminee:164/330, chirurgien:330/196, cinema:330/219, clown:330/174, coffre:330/251, coquillage:330/167, corail:274/274, epave:420/256, eponge:107/330, etoile:330/196, etoiletombee:330/275, fusee:330/233, globe:330/206, gorgone:330/224, gramophone:318/330, guirlande:330/48, hamac:330/224, herbier:330/209, hippo:176/314, immeuble:321/420, jdbouquet:319/330, kaleidoscope:330/287, lampions:330/205, lanterne:204/330, mandarin:330/154, manege:301/330, meduse:259/330, montgolfiere:216/330, nuage:203/330, olivier:280/330, orgue:330/323, pelote:330/263, perroquet:330/191, phare:195/330, photo:330/263, pieuvre:330/241, planetaire:330/243, planetepot:287/330, reverbere:142/330, rocher:330/221, sablier:212/330, scaphandre:234/330, soucoupe:330/236, telescope:259/330, theatre:330/272, tortue:330/202, train:330/159, tubicoles:282/330, velo:330/210, xhorloge:131/330, xsneige:264/330, xylophone:330/173, nlit:178/98, npetit:104/62, npetit2:104/62, papillon:330/267, cafe:360/230, paillote:350/360, moulin:186/300, benitier:300/112, champis:300/236, zeni:205/330, zeniok:259/330,
  "r-ananas":330/270, "r-ange":292/330, "r-arche":324/330, "r-bascule":330/224, "r-betta":330/166, "r-cairn":205/265, "r-camping":330/202, "r-corailae":287/272, "r-geode":330/278, "r-gorgone":330/224, "r-gramma":330/177, "r-grenouille":330/246, "r-koinobori":303/330, "r-lanternefleur":315/330, "r-observatoire":326/330, "r-pagode":150/330, "r-patate":330/233, "r-platy":330/184, "r-poste":330/232, "r-puits":251/330, "r-serre":330/242, "r-tournelunes":257/330 };
/* la largeur d'un habitant dans la maison ; 96 pour les autres */
const LARGE = { hippo: 52, pieuvre: 84, "e-raie": 66, "e-lune": 80, "e-lumignon": 84 };
/* où brille chaque lampe, en % de son image : la lueur part de là */
const FEU = { meduse: [50, 43], lanterne: [50, 48], lampions: [50, 52], reverbere: [74, 37], scaphandre: [50, 18], phare: [49, 19], "t-lampe": [82, 30] };
const nomCadre = (c) => (/^[RTE]/.test(c) ? c[0].toLowerCase() + "-cadre-" + c.slice(1) : "cadre-" + c); // l'image d'un cadre : un paysage (0 à 3) ou la photo d'un foyer
const img = (n) => `<img alt="" draggable="false" src="${IU(n)}">`;
let calme = CAL.calme(); // mode calme de Calmos, relu à chaque ouverture
const attends = (ms) => new Promise((r) => setTimeout(r, calme ? ms / 4 : ms));

/* un volume à plat, dans le style des décors de l'aquarium : couleur, deux pans d'ombre en biais, un pan de lumière */
let nid = 0;
const vol = (d, c, [x, y, w, h], lum = 0.2, om = 0.14) => {
  const i = "v" + ++nid;
  return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${i})"><path d="M${x + w * 0.62} ${y}Q${x + w * 0.66} ${y + h * 0.5} ${x + w * 0.2} ${y + h}H${x + w}V${y}Z" fill="#17324c" opacity="${om}"/><path d="M${x + w * 0.86} ${y}Q${x + w * 0.9} ${y + h * 0.62} ${x + w * 0.5} ${y + h}H${x + w}V${y}Z" fill="#17324c" opacity="${om}"/><path d="M${x} ${y + h * 0.42}L${x + w * 0.42} ${y}H${x + w * 0.56}L${x} ${y + h * 0.62}Z" fill="#fff" opacity="${lum}"/></g>`;
};
const bulleSVG = (r) => `<circle cx="${r}" cy="${r}" r="${r - 1.5}" fill="#e2f7fa" fill-opacity=".55" stroke="#fff" stroke-width="2.4"/><path d="M${r * 0.42} ${r * 0.9}Q${r * 0.46} ${r * 0.46} ${r * 0.9} ${r * 0.36}" stroke="#fff" stroke-width="${r * 0.13}" stroke-linecap="round" fill="none"/>`;
const coeur = '<svg viewBox="0 0 24 24"><path d="M12 21C-2 12 3 3 8 3.4c2.6.2 4 2.6 4 2.6s1.400-2.400 4-2.600C21 3 26 12 12 21z"/></svg>';

/* scène */
let scene = null, couche = null, passage = 0; // passage : temps qu'un décor attend avant de commencer, quand il arrive en glissant
let S = { s: 1, W: 384, H: 700, x: 0, y: 0, T: 0, B: 0 }, enCours = null;
/* la barre d'état du téléphone (heure, batterie) : la scène commence dessous, comme les boutons du haut (header, style.css). S.y = sa hauteur en
   pixels, S.T = la même en points de la scène. Un décor posé en haut de la scène doit donc monter jusqu'à -S.T pour toucher le bord de l'écran */
const hautE = () => parseFloat(getComputedStyle($("#hautm")).height) || 0;
/* la barre de navigation du téléphone (retour, accueil), en bas (v2191) : pendant un jeu, la scène finit au-dessus ; S.B = sa hauteur en points de la
   scène. Un décor posé en bas descend jusqu'à S.H + S.B. Les écrans à onglets (basse()) et « Chez Zeni » (--bas) la comptent déjà eux-mêmes */
const basE = () => (enCours === "zeni" || JEUX.onglet(enCours) ? 0 : parseFloat(getComputedStyle($("#basm")).height) || 0);
const mesure = (H0 = 0) => { const w = innerWidth, b = basE(), h = innerHeight - b, y = hautE(), s = Math.min(w / 384, (h - y) / (H0 || 664)); return { s, W: w / s, H: H0 || (h - y) / s, x: (w - 384 * s) / 2, y, T: y / s, B: b / s }; };
const taille = () => {
  const w = innerWidth; S = mesure(); const s = S.s;
  CAL.hote.style.setProperty("--vw", w / 100 + "px");
  scene.style.cssText = `width:384px;height:${S.H}px;transform:translate(${S.x}px,${S.y}px) scale(${s})`;
};
const pt = (e) => [(e.clientX - S.x) / S.s, (e.clientY - S.y) / S.s];
/* sur ordinateur (pas un téléphone ni une tablette) : on joue à la souris, et sur un écran large on voit autour de la scène (les pièces voisines, toute la ville) */
const PC = !Appareil.tactile(), estSouris = (e) => e.pointerType === "mouse";
/* chaque dessin posé reçoit ses propres identifiants : une copie cachée ailleurs (l'accueil) ne casse pas ses dégradés ni ses découpes */
const neuf = (h) => { const k = "_" + (++nid).toString(36); return h.replace(/\bid="([^"]+)"/g, `id="$1${k}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${k})`); };
const el = (html, cls = "", st = "") => {
  const d = document.createElement("div");
  d.className = cls; d.style.cssText = st; d.innerHTML = neuf(html);
  return d;
};
const met = (html, cls, st) => scene.appendChild(el(html, cls, st));

/* pose un objet par le milieu du bas ; glisse, dans le temps, sans jamais créer de calque */
const PLEIN = (h = S.H + 120) => `left:${-(S.W - 384) / 2 - 1}px;top:${-S.T}px;width:${S.W + 2}px;height:${h + S.T + S.B}px;`; // un voile sur tout l'écran, pas plus
const vif = (o) => { const t = performance.now(); if (t - (o.tv || 0) < 70) { o.vif || (o.el.classList.add("vif"), (o.vif = 1)); clearTimeout(o.fv); o.fv = setTimeout(() => { o.el.classList.remove("vif"); o.vif = 0; }, 500); } o.tv = t; }; // il suit le doigt : son calque à lui, le temps du geste
const pose = (o, x, y, k = 1, r = 0) => {
  vif(o); o.x = x; o.y = y; o.k = k; o.r = r;
  o.el.style.transform = `translate(${x - o.w / 2}px,${y - o.h}px) rotate(${r}deg) scale(${k})`;
};
const glisse = (o, x, y, k = 1, ms = 500, ease = "cubic-bezier(.3,.7,.3,1)", r = 0) => {
  const de = getComputedStyle(o.el).transform;
  o.an && o.an.cancel();
  pose(o, x, y, k, r);
  if (calme) return Promise.resolve();
  o.an = o.el.animate([{ transform: de === "none" ? "translate(0,0)" : de }, { transform: o.el.style.transform }], { duration: ms, easing: ease });
  return o.an.finished.catch(() => {});
};
/* l'objet le plus proche du doigt : dedans, le plus petit gagne ; à côté, le plus près, jusqu'à d */
const proche = (L, x, y, d = 28) => {
  let bon = null, prix = 1e9;
  for (const o of L) { const k = o.k || 1, w = (o.w * k) / 2, h = o.h * k, dx = Math.max(0, Math.abs(x - o.x) - w), dy = Math.max(0, y - o.y, o.y - h - y), q = Math.hypot(dx, dy), p = q ? 1e6 + q : w * h; if (q <= d && p < prix) (prix = p), (bon = o); }
  return bon;
};
/* un objet tenu se balance un peu, comme au bout d'une corde ; il se calme tout seul quand on le pose */
const tangue = (o) => {
  const c = $(".corps", o.el); if (calme || !c) return { suit() {}, fin() {} };
  let a = 0, v = 0, vx = 0, x0 = null, t0 = 0, tp = 0, on = true; c.style.transformOrigin = "50% 12%";
  const pas = (t) => { const dt = Math.min(0.032, (t - (t0 || t)) / 1000); t0 = t; const but = on ? Math.max(-13, Math.min(13, vx * -0.02)) : 0; vx *= Math.exp(-dt * 7); v += ((but - a) * 95 - v * 9) * dt; a += v * dt; c.style.rotate = a.toFixed(2) + "deg"; if (on || Math.abs(a) > 0.2 || Math.abs(v) > 3) requestAnimationFrame(pas); else c.style.rotate = c.style.transformOrigin = ""; };
  requestAnimationFrame(pas);
  return { suit(x) { const t = performance.now(); if (x0 !== null && t > tp) vx = vx * 0.6 + (0.4 * (x - x0) * 1000) / (t - tp); x0 = x; tp = t; }, fin() { on = false; } };
};
/* tenu au doigt, un objet flotte au-dessus du pouce au lieu d'être dessous ; à la souris, il reste sous la flèche. bas : où se tient son bas, sous le pointeur */
const auDessus = (e, bas) => (estSouris(e) ? bas : -28);
/* à la souris, on tient l'objet exactement par où on l'a pris, même s'il était en route : il ne saute jamais sous la flèche. S'il change de
   taille (k : celle qu'il aura en main), il grandit autour de la flèche. Rend l'écart à garder entre la flèche et l'objet */
const prends1 = (o, x, y, k = 1) => {
  const m = new DOMMatrix(getComputedStyle(o.el).transform), k0 = Math.hypot(m.a, m.b) || 1, dx = ((m.e + o.w / 2 - x) / k0) * k, dy = ((m.f + o.h - y) / k0) * k, c = $(".corps", o.el);
  o.an && o.an.cancel(); pose(o, x + dx, y + dy, k);
  if (!calme && c && Math.abs(k0 - k) > 0.02) { const og = `${50 - (dx / (o.w * k)) * 100}% ${100 - (dy / (o.h * k)) * 100}%`; c.animate([{ scale: k0 / k, transformOrigin: og }, { scale: 1, transformOrigin: og }], { duration: 150, easing: "ease-out" }); }
  return [dx, dy];
};
/* un petit toc doux et une légère vibration quand un objet se pose */
const toc = (w = 100) => { CAL.vib(9); const A = CAL.sons(); if (!A) return; const [c, sortie] = A, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.01, f = Math.max(150, 300 - w * 0.8); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.2); o.connect(g).connect(sortie); o.start(t); o.stop(t + 0.22); };
/* un passage se regarde en entier, ou s'accélère d'un toucher */
let film = []; const accelere = () => film.forEach((a) => { try { a.updatePlaybackRate(3.2); } catch {} });
const SOIR = ["#f0b48c", "#8f8fb8", "#3b6494"]; // l'eau du soir, quand le bateau arrive
const secoue = (o) => o.el.animate([0, -5, 5, -4, 3, 0].map((d) => ({ translate: d + "px 0" })), { duration: 420 });

/* Zeni dit une phrase */
let dit = null, tDit = 0;
const zeni = (t, y, ms = 0) => {
  if (!dit || !dit.isConnected) dit = met(`<img alt="" src="${IU("zeni")}"><span></span>`, "dit", "left:12px;right:12px");
  clearTimeout(tDit);
  if (!t) return dit.classList.remove("vu");
  $("span", dit).innerHTML = TR(t);
  dit.style.top = y + "px";
  dit.classList.add("vu");
  const d = dit; if (ms) tDit = setTimeout(() => d.classList.remove("vu"), ms);
};

/* la difficulté, la même partout : 0 facile, 1 normal, 2 corsé. Les trois premiers sont faciles, la plupart normaux ;
   à partir du 16e, un corsé sur cinq, jamais deux de suite, et le suivant est toujours facile */
const palier = (n) => (n < 3 ? 0 : n >= 15 && n % 5 === 3 ? 2 : n >= 15 && n % 5 === 4 ? 0 : 1);
/* combien il faut réfléchir, la même échelle pour toutes les étapes et tous les jeux seuls. 1 = le bateau d'essai 2, choisi par l'utilisateur pour les
   deux premières villes ; 2 = le bateau d'essai 3, le normal dès la troisième, puis une légère montée qui s'arrête à 2,6 : jamais très dur */
const elan = (n, pal = palier(n)) => Math.min(2.6, n < 3 ? n * 0.05 : (n < 12 ? 0.17 + (0.83 * (n - 3)) / 8 : n < 30 ? 1 : n < 32 ? 1.3 + (n - 30) * 0.35 : Math.min(2.43, 2 + (n - 30) * 0.0076)) * [0.45, 1, 1.25][pal]);
/* une règle ne s'explique qu'une fois, le jour où on la rencontre, même si on arrive directement à cette étape */
const connait = (k) => !!(JEUX.memoire().vu || {})[k], apprend = (k) => { (JEUX.memoire().vu = JEUX.memoire().vu || {})[k] = 1; JEUX.garde(); };
/* rien n'avance depuis un moment : Zeni montre un bon coup. va() = ça avance ; tout de suite avec vite() */
const veille = (fn, ms = 26000) => { const moi = partie; let t = performance.now(), n = 0; const i = setInterval(() => { if (partie !== moi) return clearInterval(i); if (document.hidden) return (t = performance.now()); if (performance.now() - t > ms && fn() !== false) t = performance.now(); }, 700); return { va() { t = performance.now(); n = 0; }, rate(k = 3) { ++n >= k && ((n = 0), (t = -1e9)); } }; };

/* le grand déménagement (voyage.js) : quand il est en cours, finir un jeu ramène à la carte */
/* la suite d'un habitant : son amoureux, ses petits, qui nagent un peu derrière lui dans la même image */
const suite = (D, w) => (D.gens || []).slice(1).map((g, k) => { const l = (g.i === "hippo" ? 0.52 : g.i === "pieuvre" ? 0.86 : 1) * w * (g.petit ? 0.52 : 0.86); return `<img alt="" draggable="false" src="${IU(`${g.i}`)}" style="position:absolute;width:${l}px;height:auto;left:${-l * 0.72 - (k ? w * 0.3 * k : 0)}px;top:${(k % 2 ? -0.16 : 0.2) * w}px;z-index:-1">`; }).join("");
let FIL = null; // { v, D, fini() }
const vic = $("#victoire"); $("img", vic).src = IU("zeniok");
const victoire = (h, p, suite, fSuite, autre, fAutre) => {
  if (FIL) return FIL.fini();
  $("h2", vic).textContent = TR(h); $("p", vic).textContent = TR(p);
  $("#suite span").textContent = suite; $("#autre").textContent = autre;
  $("#suite").onclick = () => (cache(), fSuite()); $("#autre").onclick = () => (cache(), fAutre());
  vic.inert = false; vic.classList.add("vu");
};
const cache = () => { vic.classList.remove("vu"); vic.inert = true; };
/* les bulles gagnées, dites comme elles sont vraiment données (rien en mode sans bulles) */
const recolte = (jeu, n, neuf) => { const b = CAL.gagne(jeu, n, neuf); return b ? ` +${b} bulle${b > 1 ? "s" : ""}` : ""; };

/* un panneau qui monte du bas : la liste des voisins, les endroits où aller, ma façade */
const AMPOULE = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3a6.500 6.500 0 0 0-3.800 11.800c.6.500.8 1 .8 1.700h6c0-.7.200-1.200.8-1.700A6.500 6.500 0 0 0 12 3z" fill="#ffe08a" stroke="#0b2f4a" stroke-width="2" stroke-linejoin="round"/><path d="M9.500 20h5" stroke="#0b2f4a" stroke-width="2.200" stroke-linecap="round"/></svg>';
const CROIX = '<svg viewBox="0 0 18 18" width="18" height="18"><path d="M3 3l12 12M15 3 3 15" fill="none" stroke="#4a2210" stroke-width="3" stroke-linecap="round"/></svg>';
const feuille = (h, cls = "") => { const f = met(`<div class="fe ${cls}">${h}</div>`, "voilef", ""); f.style.cssText = `left:${-(S.W - 384) / 2}px;top:${-S.T}px;width:${S.W}px;height:${S.H + S.T + S.B}px`; requestAnimationFrame(() => f.classList.add("vu")); f.addEventListener("pointerdown", (ev) => ev.stopPropagation()); return f; };
const range = (f) => { f.classList.remove("vu"); f.style.pointerEvents = "none"; setTimeout(() => f.remove(), 420); };

let partie = 0; // une animation d'une ancienne partie ne doit rien changer à la nouvelle
/* les images qu'une scène ajoute elle-même un peu plus tard : prete() les attend aussi */
let aVenir = [];
const batis = (id) => {
  enCours = id; partie++; aVenir = [];
  $("#jeu").hidden = false;
  cache(); if (couche) { scene.onpointerdown = scene.onpointermove = scene.onpointerup = scene.onpointercancel = null; scene.id = ""; }
  couche = document.createElement("div"); couche.className = "couche arrive"; couche.style.opacity = VOILE; couche.innerHTML = '<div class="fond"></div><div class="scene" id="scene"></div>'; $("#jeu").insertBefore(couche, $("header")); scene = $(".scene", couche); taille(); couche.forme = [S.W, S.H]; dernier = null; dit = null;
  const J = JEUX[id]; 
  $("#refaire").style.visibility = "";
  $("#nom").textContent = FIL && !FIL.libre ? JEUX.voyage.noms[id].nom : FIL ? FIL.nom : J.nom; $(".fond", couche).innerHTML = neuf(J.fond()); if (FIL && !FIL.seul && !FIL.libre) $("#niv").innerHTML = `<span class="etapes" role="img" aria-label="Étape ${FIL.i + 1} sur ${FIL.E.length}">${FIL.E.map((_, i) => `<i class="${i < FIL.i ? "fait" : i === FIL.i ? "ici" : ""}"></i>`).join("")}</span>`; else $("#niv").textContent = FIL && FIL.seul ? "Une étape seule" : J.niv ? J.niv() : "";
  J.jouer(); $("#jeu").classList.toggle("sanstete", id === "zeni" && !JEUX.onglet(id));
};
/* ---------- passer d'une scène à l'autre ----------
   Une scène ne se montre qu'une fois entière : elle se prépare par-dessus l'ancienne, presque transparente (VOILE : invisible, mais dessinée),
   images décodées et pixels sur l'écran, pendant que l'ancienne reste intacte. Puis un fondu court ; les deux scènes glissent un peu dans le
   même sens, et l'habitant et les meubles qui existent des deux côtés (data-hote, data-obj) font le voyage. Jamais deux passages à la fois */
const VOILE = 0.004, delai = (ms) => new Promise((r) => setTimeout(r, ms)), image2 = () => Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), delai(120)]);
let PAS = null; // le passage en cours
/* reçues d'abord, toutes : sans réseau, l'écran le dit et on réessaie ; rien d'incomplet ne se montre */
const sure = async (f, encore) => { for (;;) { try { return await f(); } catch (e) { console.warn("Port-Calmos", e); } if (!encore()) return; await CAL.panne(); if (!encore()) return; } };
const recues = async (c, encore, plus) => { await sure(() => CAL.scene(c, CAL.suit), encore); await Promise.all([...plus, ...[...c.querySelectorAll("une-facade,une-porte")].map((e) => e.prete)]); };
const prete = async (c) => {
  const L = new Set(); c.querySelectorAll("image").forEach((e) => L.add(e.getAttribute("href"))); c.querySelectorAll('[style*="url("]').forEach((e) => { const m = /url\(["']?([^"')]+)/.exec(e.style.background || e.style.backgroundImage || ""); m && L.add(m[1]); });
  const D = [...c.querySelectorAll("img"), ...[...L].filter((u) => u && u[0] !== "#").map((u) => { const i = new Image(); i.src = u; return i; })].map((i) => (i.decode ? i.decode().catch(() => {}) : 0));
  await Promise.race([Promise.all(D), delai(1200)]);
  /* une animation ne démarre qu'une fois ses pixels à l'écran : c'est notre signal */
  const a = c.animate([{ opacity: VOILE }, { opacity: VOILE * 1.01 }], { duration: 9000 }); await Promise.race([a.ready.catch(() => {}), delai(700)]); await image2(); a.cancel();
};
const releve = (c) => { const M = {}; c.querySelectorAll("[data-obj],[data-hote],[data-carton]").forEach((e) => { const r = e.getBoundingClientRect(), id = e.dataset.obj || (e.dataset.hote ? "hote" : "carton"); if (id !== "maison" && r.width > 3 && !M[id] && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true }))) M[id] = { e, r }; }); return M; };
/* ceux qui font le voyage, sept au plus : une copie passe d'un endroit à l'autre dans une bulle */
const voyageurs = (A, B, ms) => {
  const V = [], caches = [], o = { duration: ms, easing: "ease-in-out", fill: "both" };
  for (const k of Object.keys(A).sort((a, b) => (b === "hote") - (a === "hote"))) {
    const a = A[k], b = B[k] || (k !== "hote" && k !== "carton" && B.carton); if (!b || k === "carton" || V.length > 6) continue;
    const e = document.createElement("div"), w0 = a.e.offsetWidth || a.r.width / S.s, h0 = a.e.offsetHeight || a.r.height / S.s, z0 = a.r.width / w0, w = w0 * z0, h = h0 * z0, vers = B[k] ? b.r.width / a.r.width : Math.min(0.4, 34 / a.r.width);
    e.className = "vole"; e.style.width = w + "px"; e.style.height = h + "px"; e.style.zIndex = k === "hote" ? 4 : 3;
    const D = Math.hypot(w, h) * 1.02, bul = k !== "hote"; e.innerHTML = neuf(`${bul ? `<div class="abs" style="left:${(w - D) / 2}px;top:${(h - D) / 2}px;width:${D}px;opacity:0"><svg viewBox="0 0 76 76" width="100%">${bulleSVG(38)}</svg></div>` : ""}<div class="pose" style="width:${w0}px;height:${h0}px;transform-origin:0 0;transform:scale(${z0})">${a.e.innerHTML}</div>`);
    const ca = [a.r.x + a.r.width / 2, a.r.y + a.r.height / 2], cb = [b.r.x + b.r.width / 2, b.r.y + b.r.height / 2], t = ([x, y], q) => `translate(${x - (w * q) / 2}px,${y - (h * q) / 2}px) scale(${q})`, q2 = bul ? Math.min(1, 74 / Math.max(w, h)) : (1 + vers) / 2;
    e.style.transform = t(ca, 1); $("#jeu").insertBefore(e, $("header"));
    V.push({ e, anime: () => [e.animate([{ transform: t(ca, 1) }, { transform: t([(ca[0] + cb[0]) / 2 + (bul ? (V.length % 3 - 1) * 34 : 0), (ca[1] + cb[1]) / 2 - (bul ? 20 : 0)], q2), offset: 0.5 }, { transform: t(cb, vers), opacity: 1, offset: 0.97 }, { transform: t(cb, vers), opacity: B[k] ? 1 : 0 }], o), ...(bul ? [e.firstChild.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], o)] : [])] });
    for (const q of B[k] ? [a.e, b.e] : [a.e]) { caches.push([q, q.style.opacity]); q.style.opacity = 0; }
  }
  return { anime: () => V.flatMap((v) => v.anime()), fin() { caches.forEach(([q, op]) => (q.style.opacity = op)); V.forEach((v) => v.e.remove()); } };
};
const GLISSE = { bas: "0 26px", droite: "26px 0", zoom: "0 14px" };
const montre = async (vieux, nouv, sens) => {
  const jeu = $("#jeu"), P = (PAS = { vieux, nouv, vu: false }), simple = calme || !vieux || sens === "net", ms = calme ? 160 : !vieux ? 200 : simple ? 260 : 480;
  let Y = null, G = [];
  /* il se finit d'un coup : la nouvelle scène si on la voyait déjà ; sinon l'ancienne reste, et la nouvelle n'a jamais existé */
  P.fin = () => {
    PAS = null; chante(1); P.vu && suivantes(); film = []; Y && Y.fin(); G.forEach((g) => g.cancel()); P.an && P.an.cancel(); jeu.classList.remove("passe");
    if (P.vu || !vieux) { nouv.style.opacity = ""; nouv.classList.remove("arrive"); RAC.querySelectorAll("#jeu .couche").forEach((e) => { if (e === nouv) return; e.remove(); /* ses toiles rendent leur mémoire tout de suite */ e.querySelectorAll("canvas").forEach((c) => (c.width = c.height = 0)); }); } else { nouv.remove(); vieux.classList.remove("part"); couche = vieux; scene = $(".scene", vieux); }
  };
  jeu.classList.add("passe"); vieux && vieux.classList.add("part");
  CAL.tient(true); const ici = () => PAS === P, long = setTimeout(() => ici() && CAL.patiente(true), 400);
  await recues(nouv, ici, aVenir); if (ici()) await prete(nouv); clearTimeout(long); if (!ici()) return; CAL.patiente(false); CAL.tient(false); P.vu = true; JEUX.barre(enCours);
  if (!vieux) { nouv.style.opacity = ""; await CAL.leve(ms); return PAS === P && P.fin(); } // le jeu s'ouvre : tout l'écran arrive d'un bloc
  if (!simple) { Y = voyageurs(releve(vieux), releve(nouv), 860); const d = GLISSE[sens]; await image2(); if (PAS !== P) return; if (d) G = [[vieux, [{ translate: "0 0" }, { translate: d.replace(/\b(\d)/g, "-$1").replace(/-0/g, "0") }]], [nouv, [{ translate: d }, { translate: "0 0" }]]].map(([c, K]) => $(".scene", c).animate(K, { duration: ms + 120, easing: "cubic-bezier(.2,.6,.3,1)", fill: "both" })); }
  P.an = nouv.animate([{ opacity: VOILE }, { opacity: 1 }], { duration: ms, easing: "ease-in-out", fill: "both" }); const vols = Y ? Y.anime() : []; film = [P.an, ...G, ...vols];
  await Promise.all(film.map((a) => a.finished.catch(() => {}))); PAS === P && P.fin();
};
/* le reste des images arrive pendant qu'on joue : d'abord celles de cet habitant et de sa maison */
let tSuiv = 0;
const suivantes = () => { clearTimeout(tSuiv); tSuiv = setTimeout(() => { if (!enCours) return; const D = FIL && FIL.D ? FIL.D : JEUX.voyage.maison(JEUX.voyage.etat().v), M = D.M || {}; CAL.reste([...(M.murs === "e" ? [...D.fr.map((f) => "e-mur-" + f), "e-anneau", ...(D.pluie ? ["e-astre"] : [])] : M.murs === "t" ? [...D.fr.map((f) => "t-mur-" + f), "t-sale-0", "t-sale-1", "t-eponge"] : M.murs ? ["r-mur-nu", ...new Set([...(D.pap || []), ...PAPIER0[M.id]])].map((p) => (p === "r-mur-nu" ? p : "r-mur-" + p)) : []), ...(M.P || []).map((p) => `${M.murs ? M.murs + "-" : ""}piece-${M.id}-${p.i}`), ...(D.gens || []).map((g) => g.i), ...(D.L0 || []).map((i) => (MEUBLES[i] || {}).i), "ancre", "mini"], /* une ville n'arrive que quand celle d'avant s'achève */ ((v) => (v < NL - 3 ? /^([rte]-|port-\w+-[123]$)/ : v < NA - 3 ? /^([te]-|port-\w+-[23]$)/ : v < NE - 3 ? /^(e-|port-\w+-3$)/ : null))(JEUX.memoire().voy.v)); }, 900); };
const passe = (id, sens) => {
  /* on ne voit encore rien (le jeu s'ouvre, et un appui a déjà demandé un autre écran) : le nouveau prend simplement la place */
  PAS && PAS.fin(); if (couche && !CAL.visible()) { couche.remove(); couche = scene = null; }
  const vieux = couche && couche.isConnected && !$("#jeu").hidden ? couche : null; passage = vieux && sens !== "net" && !calme ? 800 : 0;
  try { batis(id); } catch (e) { return secours(e, id, vieux, sens); } finally { passage = 0; }
  essais = 0; chante(); const c = couche;
  return montre(vieux, c, sens).catch((e) => { console.error("Port-Calmos", id, e); if (PAS && PAS.nouv === c) { CAL.patiente(false); CAL.tient(false); PAS.vu = true; PAS.fin(); } return CAL.leve(0); });
};
/* une scène qui n'arrive pas à se construire ne bloque jamais le joueur : on la refait sans ce qui y était rangé, sinon on revient en ville,
   sinon le jeu se ferme et le dit (pont.js). Ce qui est fini, gagné ou déjà en ville n'est jamais touché */
let essais = 0;
const secours = (e, id, vieux, sens) => {
  console.error("Port-Calmos", id, e); essais++;
  RAC.querySelectorAll("#jeu .couche").forEach((c) => c !== vieux && c.remove()); couche = vieux; scene = vieux && $(".scene", vieux);
  if (essais === 1 && FIL && id !== "zeni") { try { id === "maison" ? JEUX.maison.efface() : FIL.note(null); } catch {} return passe(id, sens); }
  if (essais <= 2 && id !== "cite") { essais = 2; FIL = null; racine = "cite"; return passe("cite", "net"); }
  essais = 0; CAL.casse();
};
const ouvre = (id) => passe(id, "net"), enchaine = (id, sens = "bas") => passe(id, sens);
/* la flèche et le bouton retour du téléphone : une étape ou un jeu seul ramène en ville ; la ville, ou l'écran par lequel on est entré, rend la main à Calmos */
let racine = "cite";
/* le jeu se ferme : tout se tait d'abord, et l'écran ne se vide qu'une fois caché (pont.js) */
const gele = (suite) => { clearTimeout(pasMus); clearTimeout(tSuiv); CAL.tient(false); suite || MUS.sortir(); if (PAS && !PAS.vu) PAS = null; JEUX.silence && JEUX.silence(); FIL = null; enCours = null; partie++; if (scene) scene.onpointerdown = scene.onpointermove = scene.onpointerup = scene.onpointercancel = null; };
const arrete = () => { PAS && PAS.fin(); gele(); RAC.querySelectorAll("#jeu .couche,#jeu .vole").forEach((e) => e.remove()); couche = scene = dit = null; cache(); };
const ferme = () => { if (PAS) return CAL.enPanne() && CAL.sort(); JEUX.silence && JEUX.silence(); const seul = !FIL && !JEUX.onglet(enCours) && enCours !== "zeni"; FIL = null; enCours === racine ? CAL.sort() : enchaine(seul && racine !== "zeni" ? "rejouer" : racine, "fondu"); };
/* la croix d'un onglet ferme le jeu ; le bouton retour du téléphone, lui, repasse d'abord par la ville */
$("#retour").onclick = () => { if (!PAS && JEUX.onglet(enCours)) return JEUX.silence && JEUX.silence(), CAL.sort(); ferme(); };
const recul = () => { if (PAS) return CAL.enPanne() && CAL.sort(); const f = [...RAC.querySelectorAll(".voilef.vu,.voile.vu")].pop(); if (f) return void (f.recule ? f.recule() : f.click()); if (enCours === "zeni" && !JEUX.onglet("zeni")) return void $('[data-z="x"]').click(); ferme(); };
$("#refaire").onclick = () => { if (PAS) return; const J = JEUX[enCours]; FIL && FIL.note(null); J.efface && J.efface(); ouvre(enCours); };
$("#jeu").addEventListener("pointerdown", accelere);
let lw = innerWidth;
/* ce qu'un jeu seul a déjà fait, gardé seulement le temps de refaire l'écran à la nouvelle taille de la fenêtre (PC) */
let dernier = null, repris = null, tFen = 0;
const retiens1 = (p) => (FIL ? FIL.note(p) : (dernier = p)), reprise = () => (FIL ? FIL.p : repris);
/* PC : pendant qu'on tire le bord de la fenêtre, la scène change seulement d'échelle, rien ne bouge ni ne recommence. Une fois la fenêtre
   posée, on la refait une seule fois à sa vraie taille, si elle a vraiment changé de forme et que rien n'est en main ni en train de passer */
const suitFenetre = () => {
  S = mesure(S.H);
  CAL.hote.style.setProperty("--vw", innerWidth / 100 + "px"); scene.style.transform = `translate(${S.x}px,${S.y}px) scale(${S.s})`; clearTimeout(tFen); tFen = setTimeout(refait, 260);
};
const refait = () => {
  if (!enCours || !couche || couche.fixe) return; const n = mesure(), f = couche.forme; if (Math.abs(f[0] - n.W) < 3 && Math.abs(f[1] - n.H) < 3) return;
  if (vic.classList.contains("vu") || RAC.querySelector(".voilef.vu,.voile.vu")) return; // un panneau est ouvert, ou une fin se joue (couche.fixe) : l'écran suivant aura la bonne taille
  if (PAS || tenu !== null) return void (tFen = setTimeout(refait, 260));
  repris = dernier; const o = JEUX[enCours].garde1 && JEUX[enCours].garde1(); try { ouvre(enCours); } finally { dernier = repris; repris = null; } JEUX[enCours].remet1 && o !== undefined && JEUX[enCours].remet1(o);
};
addEventListener("resize", () => { if (!enCours || !couche) return; if (PC) return suitFenetre(); if (innerWidth !== lw) { lw = innerWidth; ouvre(enCours); } else taille(); });
/* la barre d'état paraît ou disparaît pendant qu'on joue : même chose, la scène se refait à sa nouvelle place */
window.VOIRBARRES = window.ResizeObserver && new ResizeObserver(() => { if (enCours && couche && couche.isConnected && (Math.abs(hautE() - S.y) > 1 || Math.abs(basE() - S.B * S.s) > 1)) suitFenetre(); });
["#hautm", "#basm"].forEach((x) => window.VOIRBARRES && VOIRBARRES.observe($(x)));

/* ---------- la souris ----------
   Seul le bouton gauche joue ; le navigateur n'emporte jamais une image ; un bouton relâché sans qu'on l'ait su (hors de la fenêtre, un autre
   logiciel passé devant) lâche l'objet ; la molette parcourt la ville et les pièces (JEUX[écran].molette) */
let tenu = null;
{
  const j = $("#jeu"), lache1 = (e) => { tenu = null; const o = { bubbles: true, pointerId: e.pointerId, pointerType: "mouse", clientX: e.clientX, clientY: e.clientY }; (sur && sur.isConnected ? sur : scene).dispatchEvent(new PointerEvent("pointercancel", o)); }; let sur = null;
  j.addEventListener("dragstart", (e) => e.preventDefault());
  j.addEventListener("pointerdown", (e) => { if (!estSouris(e)) return; if (e.button) { e.stopPropagation(); return void e.preventDefault(); } tenu = e.pointerId; sur = e.target; }, true);
  j.addEventListener("pointermove", (e) => { if (!estSouris(e)) return; if (tenu === e.pointerId && !(e.buttons & 1)) lache1(e); }, true);
  for (const t of ["pointerup", "pointercancel"]) j.addEventListener(t, (e) => { if (estSouris(e)) tenu = null; }, true);
  let cumul = 0, tMol = 0;
  j.addEventListener("wheel", (e) => {
    if (e.ctrlKey || PAS || tenu !== null || !enCours) return; const J = JEUX[enCours], u = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1, dx = e.deltaX * u, dy = e.deltaY * u;
    for (let n = e.target; n && n !== j; n = n.parentElement) { const o = getComputedStyle(n); if (/auto|scroll/.test(o.overflowY) && n.scrollHeight - n.clientHeight > 2) return; if (/auto|scroll/.test(o.overflowX) && n.scrollWidth - n.clientWidth > 2) return void (dx || (n.scrollLeft += dy)); }
    if (e.target.closest(".voilef,.voile") || !J || !J.molette) return; if (!J.crans) return J.molette((dx || dy) / S.s);
    /* une pièce à la fois : un cran de molette, ou un vrai geste au pavé tactile, puis un temps mort */
    const t = performance.now(), d = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (t - tMol < 480) return (cumul = 0); cumul = cumul * d < 0 ? d : cumul + d; if (Math.abs(cumul) < 60) return; tMol = t; cumul = 0; J.molette(Math.abs(dx) > Math.abs(dy) ? Math.sign(d) : 0, Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(d));
  }, { passive: true });
}

/* fonds d'eau et de sable, étirés à tout l'écran */
const eau = (haut, bas, plus = "") => `<svg preserveAspectRatio="xMidYMax slice" viewBox="0 0 400 800"><defs><linearGradient id="fe" x2="0" y2="1"><stop stop-color="${haut[0]}"/><stop offset=".55" stop-color="${haut[1]}"/><stop offset="1" stop-color="${haut[2]}"/></linearGradient><linearGradient id="fs" x2="0" y2="1"><stop stop-color="${bas[0]}"/><stop offset="1" stop-color="${bas[1]}"/></linearGradient></defs><rect x="-1200" y="-800" width="2800" height="1700" fill="url(#fe)"/>${plus}</svg>`;
