// Simulation du rythme des cartes à collectionner (étape 1). node scripts/simuler-cartes.js [parties=400] [jours=365]
// Profils de joueurs : niveaux joués par jour, jours joués, niveaux d'aquarium par semaine, dons reçus, Kiosque.
const D = require("../shared/cartes/donnees.js");
const T = require("../shared/cartes/tirage.js");
const N = +process.argv[2] || 400,
  JOURS = +process.argv[3] || 365;
const DEBUT = new Date(2026, 11, 14); // lundi

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const PROFILS = [
  { nom: "Petit joueur", niv: [3, 8], pJour: 0.7, aqSem: 1, dons: 0, kiosque: true },
  { nom: "Joueur moyen", niv: [8, 16], pJour: 0.85, aqSem: 2.5, dons: 0.3, kiosque: true },
  { nom: "Assidu", niv: [18, 30], pJour: 0.97, aqSem: 4, dons: 0.8, kiosque: true },
  { nom: "Moyen sans Kiosque ni dons", niv: [8, 16], pJour: 0.85, aqSem: 2.5, dons: 0, kiosque: false },
];
const PERM = D.COLL.filter((c) => !c.fin && !c.h);

function partie(P, graine) {
  const rng = mulberry(graine),
    e = T.nouvelEtat();
  let reserve = 0,
    aqNiv = 1,
    aqXp = 0,
    filet = 0,
    bout = 0,
    cartes = 0,
    achats = 0,
    bulles = 0;
  const parR = [0, 0, 0, 0, 0],
    fini = {},
    srcs = { jeu: 0, jour: 0, aq: 0, coffre: 0 };
  let toutPerm = null;
  const recoit = (c, s, jour) => {
    const f0 = e.f;
    const b = T.recevoir(e, c, s, { rng, jour, t: 0 });
    if (!b) return;
    bout++;
    srcs[s]++;
    if (f0 >= D.REGLES.filet && e.f === 0) filet++;
  };
  for (let d = 0; d < JOURS; d++) {
    const dt = new Date(DEBUT.getTime() + d * 864e5),
      jour = T.jourDe(dt),
      dim = dt.getDay() === 0,
      sam = dt.getDay() === 6;
    reserve = Math.min(D.REGLES.reserve, reserve + 1);
    if (rng() > P.pJour) continue;
    // Cadeau du jour (réserve de 3 jours ; on suppose les jours de réserve en petites).
    for (; reserve > 0; reserve--) recoit(reserve === 1 && dim ? "v" : "p", "jour", jour);
    // En jouant.
    const niv = P.niv[0] + Math.floor(rng() * (P.niv[1] - P.niv[0] + 1));
    // En jouant : compteur gardé d'un jour à l'autre (T.jouer).
    for (let i = 0; i < niv; i++) {
      const f0 = e.f,
        b = T.jouer(e, jour, { rng, t: 1 });
      if (b) bout++, srcs.jeu++, f0 >= D.REGLES.filet && e.f === 0 && filet++;
    }
    // Aquarium.
    aqXp += P.aqSem / 7 / P.pJour;
    while (aqXp >= 1) {
      aqXp--;
      aqNiv++;
      recoit(aqNiv === 50 ? "o" : aqNiv % 10 === 0 ? "m" : aqNiv % 5 === 0 ? "b" : "v", "aq", jour);
    }
    // Ouvre tout.
    while (e.b.length) {
      const r = T.ouvrir(e, e.b[0].i, { rng });
      bulles += r.bulles;
      for (const c of r.cartes) cartes++, parR[D.CARTES[c.id].r]++;
      for (const id of r.finies) fini[id] = d + 1; // le coffre (bouteille) est reçu par T.ouvrir
    }
    // Dons d'amis : une carte manquante de « Je cherche » (épiques et légendaires le samedi seulement).
    if (rng() < P.dons) {
      const m = Object.keys(D.CARTES).filter((id) => !D.CARTES[id].h && !e.n[id] && T.parRarete(jour)[D.CARTES[id].r].includes(id) && (D.CARTES[id].r < 3 || sam));
      if (m.length) {
        m.sort((a, b) => D.CARTES[a].r - D.CARTES[b].r);
        const id = m[Math.floor(rng() * Math.min(3, m.length))];
        e.n[id] = 1;
        cartes++;
        parR[D.CARTES[id].r]++;
      }
    }
    // Kiosque : achète les cartes manquantes de la vitrine, paie avec les doublons les moins rares.
    if (P.kiosque)
      for (const id of T.kiosque({ rng, jour })) {
        const prix = D.KIOSQUE.prix[D.CARTES[id].r];
        if (e.n[id] || T.doublons(e) < prix) continue;
        let reste = prix;
        const ds = Object.keys(e.n)
          .filter((x) => e.n[x] > 1)
          .sort((a, b) => D.CARTES[a].r - D.CARTES[b].r);
        for (const x of ds) while (reste && e.n[x] > 1) e.n[x]--, reste--;
        e.n[id] = 1;
        achats++;
      }
    for (const c of D.COLL) if (!fini[c.id] && c.ids.every((id) => e.n[id])) fini[c.id] = d + 1;
    if (!toutPerm && PERM.every((c) => fini[c.id])) toutPerm = d + 1;
  }
  return { bulles, bout, cartes, parR, fini, toutPerm, filet, achats, srcs, doublons: T.doublons(e), poss: T.possedees(e) };
}

const med = (a) => {
  const s = a.filter((x) => x != null).sort((x, y) => x - y);
  return s.length < a.length / 2 ? null : s[Math.floor(a.length / 2)];
};
const j = (x) => (x == null ? "> " + JOURS + " j" : x + " j");
for (const P of PROFILS) {
  const R = Array.from({ length: N }, (_, i) => partie(P, 1234 + i * 7919));
  const moy = (f) => R.reduce((s, r) => s + f(r), 0) / N;
  const sem = JOURS / 7;
  console.log(`\n== ${P.nom} (${P.niv.join("–")} niveaux/jour, ${Math.round(P.pJour * 100)} % des jours, aquarium ${P.aqSem} niv./sem.)`);
  console.log(`bouteilles/sem. ${(moy((r) => r.bout) / sem).toFixed(1)} (jeu ${(moy((r) => r.srcs.jeu) / sem).toFixed(1)}, jour ${(moy((r) => r.srcs.jour) / sem).toFixed(1)}, aquarium ${(moy((r) => r.srcs.aq) / sem).toFixed(1)}, coffres ${(moy((r) => r.srcs.coffre) / sem).toFixed(1)}) · cartes/sem. ${(moy((r) => r.cartes) / sem).toFixed(1)}`);
  const tot = moy((r) => r.cartes);
  console.log("raretés reçues : " + D.RAR.slice(0, 5).map((x, i) => `${x.nom} ${((100 * moy((r) => r.parR[i])) / tot).toFixed(1)} %`).join(", "));
  console.log(`filet : ${((100 * moy((r) => r.filet)) / moy((r) => r.bout)).toFixed(1)} bouteilles sur 100 · achats au Kiosque ${moy((r) => r.achats).toFixed(1)} · doublons restants ${moy((r) => r.doublons).toFixed(0)} · bulles du surplus ${(moy((r) => r.bulles) / sem).toFixed(0)}/sem. · cartes possédées à la fin ${moy((r) => r.poss).toFixed(1)}/90`);
  for (const c of D.COLL) {
    const t = R.map((r) => r.fini[c.id]);
    const pct = (100 * t.filter((x) => x).length) / N;
    console.log(`  ${D.RAR[c.r].nom.padEnd(12)} ${c.nom.padEnd(30)} médiane ${j(med(t)).padStart(9)} · terminée par ${pct.toFixed(0)} %`);
  }
  console.log(`  toutes les permanentes : médiane ${j(med(R.map((r) => r.toutPerm)))}`);
}

// Fusion entre deux appareils (étape 2) : réceptions et ouvertures au hasard, synchro de temps en temps.
// Vérifie : mêmes états après synchro, aucune bouteille perdue ni revenue, aucune carte perdue.
(function fusion() {
  let erreurs = 0,
    doubles = 0;
  const E = {};
  const err = (k) => (erreurs++, (E[k] = (E[k] || 0) + 1));
  for (let p = 0; p < 300; p++) {
    const rng = mulberry(99 + p * 31);
    let A = T.nouvelEtat(),
      B = T.nouvelEtat();
    const recues = new Set(),
      ouvertes = new Set(),
      maxN = {};
    const cols = Object.keys(D.BOUT);
    for (let k = 0; k < 400; k++) {
      const e = rng() < 0.5 ? A : B,
        x = rng();
      if (x < 0.45) {
        const b = T.recevoir(e, cols[Math.floor(rng() * cols.length)], "jeu", { rng, t: 1e12 + k });
        if (b) recues.add(b.i);
      } else if (x < 0.85 && e.b.length) {
        const b = e.b[Math.floor(rng() * e.b.length)];
        if (ouvertes.has(b.i)) doubles++; // ouverte sur les 2 appareils avant une synchro (normal hors ligne)
        ouvertes.add(b.i);
        T.ouvrir(e, b.i);
      } else {
        const m = T.fusionner(A, B);
        A = JSON.parse(JSON.stringify(m));
        B = JSON.parse(JSON.stringify(m));
      }
      for (const s of [A, B]) for (const id in s.n) maxN[id] = Math.max(maxN[id] || 0, s.n[id]);
    }
    const M = T.fusionner(A, B);
    if (!T.egal(M, T.fusionner(B, A))) err("ordre");
    const fermees = M.b.map((b) => b.i);
    if (new Set(fermees).size !== fermees.length) err("double");
    for (const i of fermees) if (ouvertes.has(i)) err("revenue");
    for (const i of recues) if (!ouvertes.has(i) && !fermees.includes(i) ) err("perdue");
    for (const id in maxN) if ((M.n[id] || 0) < maxN[id]) err("carte");
  }
  console.log(`\n== Fusion entre 2 appareils : 300 parties, ${erreurs ? "ERREURS " + JSON.stringify(E) : "aucune perte ni bouteille revenue"} · bouteille ouverte sur les 2 avant synchro : ${doubles}`);
  if (erreurs) process.exitCode = 1;
})();

// Compteur des niveaux joués (retouches, étape 1) : gardé d'un jour à l'autre, plafond par jour, synchro entre appareils.
(function compteur() {
  const R = D.REGLES,
    E = {};
  let erreurs = 0;
  const err = (k) => (erreurs++, (E[k] = (E[k] || 0) + 1));
  const jourN = (n) => T.jourDe(new Date(2026, 11, 14 + n, 12));
  const jouerN = (e, d, n, rng) => {
    let b = 0;
    for (let i = 0; i < n; i++) if (T.jouer(e, d, { rng, t: 1 })) b++;
    return b;
  };
  // Cas demandé : 4 niveaux hier → il en reste 2 aujourd'hui ; 2 de plus → une bouteille.
  let e = T.nouvelEtat(),
    rng = mulberry(7);
  jouerN(e, jourN(0), R.jeuPas - 2, rng);
  if (T.prochaine(e, jourN(0)) !== 2) err("hier");
  if (T.prochaine(e, jourN(1)) !== 2) err("gardé");
  if (jouerN(e, jourN(1), 2, rng) !== 1 || T.prochaine(e, jourN(1)) !== R.jeuPas) err("bouteille");
  // Plafond : 40 niveaux = jeuMax bouteilles, les suivants ne comptent pas, le lendemain reprend où il s'était arrêté.
  e = T.nouvelEtat();
  if (jouerN(e, jourN(0), 40, rng) !== R.jeuMax || T.prochaine(e, jourN(0)) !== 0) err("plafond");
  const p0 = JSON.stringify(e.p);
  jouerN(e, jourN(0), 10, rng);
  if (JSON.stringify(e.p) !== p0) err("après plafond");
  if (T.prochaine(e, jourN(1)) !== R.jeuPas || jouerN(e, jourN(1), R.jeuPas, rng) !== 1) err("lendemain");
  // Plafond atteint avec un reste de la veille : 3 la veille → la 1re bouteille du jour après 3 niveaux.
  e = T.nouvelEtat();
  jouerN(e, jourN(0), 3, rng);
  if (jouerN(e, jourN(1), 3, rng) !== 1) err("reste");
  // Marée pleine : bouteille perdue (comme avant), le compteur repart quand même.
  e = T.nouvelEtat();
  for (let i = 0; i < R.max; i++) T.recevoir(e, "p", "jour", { rng, t: 1 });
  if (jouerN(e, jourN(0), R.jeuPas, rng) !== 0 || e.p.n !== 0 || e.p.g !== 0) err("pleine");
  // Au hasard : 2 000 parties de 120 jours, niveaux et jours sautés au hasard, comparées à un modèle simple.
  for (let p = 0; p < 2000; p++) {
    rng = mulberry(500 + p * 13);
    e = T.nouvelEtat();
    let n = 0,
      tot = 0;
    for (let d = 0; d < 120; d++) {
      if (rng() < 0.3) continue;
      const niv = Math.floor(rng() * 40),
        j = jourN(d);
      let g = 0;
      for (let i = 0; i < niv && g < R.jeuMax; i++) if (++n === R.jeuPas) (n = 0), g++;
      const b = jouerN(e, j, niv, rng);
      tot += b;
      if (b !== g) err("modèle");
      if (b > R.jeuMax) err("max");
      if (T.prochaine(e, j) !== (g >= R.jeuMax ? 0 : R.jeuPas - n)) err("prochaine");
      if (((T.propre(e).p || {}).n | 0) !== n) err("propre");
      while (e.b.length) T.ouvrir(e, e.b[0].i, { rng });
    }
  }
  // Deux appareils (téléphone, tablette) : synchro de temps en temps ; la fusion garde le compteur le plus récent, sans
  // dépendre de l'ordre, et un appareil synchronisé reprend le compte de l'autre.
  for (let p = 0; p < 500; p++) {
    rng = mulberry(77 + p * 101);
    let A = T.nouvelEtat(),
      B = T.nouvelEtat(),
      d = 0;
    for (let k = 0; k < 300; k++) {
      if (rng() < 0.05) d++;
      const x = rng();
      if (x < 0.8) T.jouer(rng() < 0.5 ? A : B, jourN(d), { rng, t: 1 });
      else {
        const m = T.fusionner(A, B);
        if (!T.egal(m, T.fusionner(B, A))) err("ordre");
        const reste = T.prochaine(m, jourN(d));
        A = JSON.parse(JSON.stringify(m));
        B = JSON.parse(JSON.stringify(m));
        if (T.prochaine(A, jourN(d + 1)) !== (m.p ? R.jeuPas - m.p.n : R.jeuPas)) err("synchro lendemain");
        if (reste && T.prochaine(B, jourN(d)) !== reste) err("synchro");
      }
      for (const s of [A, B]) if (s.p && s.p.g > R.jeuMax) err("max 2");
    }
  }
  console.log(`\n== Compteur des niveaux (gardé d'un jour à l'autre, ${R.jeuMax} par jour, synchro) : ${erreurs ? "ERREURS " + JSON.stringify(E) : "tout est juste"}`);
  if (erreurs) process.exitCode = 1;
})();
