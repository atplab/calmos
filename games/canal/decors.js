// Bouchons au ponton (id « canal ») : décors. Un décor = un lieu (palette ciel / eau / berges, type de rive, lointain,
// accessoires tirés au hasard avec une graine, couleur musicale). Un palier = 5 niveaux dans le même lieu.
// Les lieux sont reliés en CHAÎNE, comme les mondes de Galacfish : l'ordre du voyage est fixe (DECORS, de la source
// à la mer et retour), le palier p est l'étape p % K, et le tour de boucle ajoute un chiffre au nom (« Le port II »).
// Du coup la scène montre d'où l'on vient et où l'on va : l'eau arrive de l'amont (teinte du lieu précédent),
// repart par l'écluse vers l'aval (teinte du lieu suivant), et un chemin de halage traverse le décor d'un bout à l'autre.
// Le décor ne touche JAMAIS la logique du jeu : aucun lien avec niveaux.js.
// Dessin en COUCHES (COUCHES) : ciel, lointain, sol, chemin, bassin, berges, écluse, accessoires. Chaque couche a sa
// propre graine (graine du décor + rang de la couche) : on peut en redessiner une sans décaler les autres.
// Pour enrichir : ajouter une entrée dans DECORS (palette + rive + lointain + accessoires), sans nouveau code de dessin.
// Utilisable dans la page (window.CanalDecors) et sous Node (scripts/verifier-decors.js).
(function (racine) {
  'use strict';
  const PALIER = 5; // niveaux par palier

  // ciel [haut, bas], eau [haut, bas], ecume, berge [clair, ombre], herbe, rocher [clair, sombre], pilier, accent (lanternes/toits)
  // rive = bords du bassin : quai, pierre, roseaux, sable, galet ; loin = lointain : montagnes, foret, arbres, tours, mer, toits
  // acc = accessoires possibles (le décor en tire 5 à 8 selon la graine du palier) ; nen = nénuphars sur l'eau (0 à 1)
  // mu = couleur musicale : tonique (demi-tons au-dessus du la), mode, et mélange cordes / harpe / piano / nappe (0 à 1)
  // L'ORDRE DE CE TABLEAU EST L'ORDRE DU VOYAGE (chaîne des paliers) : ruisseau de montagne → lac → eaux douces →
  // marais → ruines → canal → village → port → mer → nuit → automne, puis retour à la source.
  const DECORS = [
    { id: 'ruisseau', nom: 'Le ruisseau', ciel: ['#d8ead2', '#f0f2dc'], eau: ['#86c6b4', '#58a08f'], ecume: '#f0f8ee', berge: ['#dfd9bc', '#b8b292'], herbe: '#7fae77', roc: ['#a8ab9c', '#6b7064'], pilier: '#bcb595', accent: '#c6d06a',
      rive: 'galet', loin: 'foret', acc: ['fougere', 'rocherMousse', 'pont', 'galets', 'roseaux', 'nenuphar'], nen: 1, mu: { ton: 6, mode: 'maj', cordes: 0.4, harpe: 0.7, piano: 0.5, nappe: 0.7 } },
    { id: 'lac', nom: 'Le lac de montagne', ciel: ['#bcd9ee', '#e8f1f0'], eau: ['#5fb0cd', '#2f7d9e'], ecume: '#eaf6fb', berge: ['#e4e6dc', '#bfc2b2'], herbe: '#8fb891', roc: ['#9fb0b4', '#657a80'], pilier: '#c3c3ad', accent: '#7fb8c9',
      rive: 'galet', loin: 'montagnes', acc: ['pin', 'rocherMousse', 'barque', 'galets', 'cabane', 'bouee'], nen: 0, mu: { ton: 8, mode: 'maj', cordes: 0.7, harpe: 0.4, piano: 0.6, nappe: 0.8 } },
    { id: 'etang', nom: 'L’étang aux nénuphars', ciel: ['#dcebe0', '#f3efd5'], eau: ['#6cbaa8', '#4a9690'], ecume: '#e9f5ea', berge: ['#eee6c6', '#cfc496'], herbe: '#93c08a', roc: ['#a5bda6', '#6a876f'], pilier: '#c9c092', accent: '#e59a9a',
      acc: ['nenuphar', 'nenuphar', 'roseaux', 'rocherMousse', 'pont', 'barque'], nen: 1, mu: { ton: 4, mode: 'maj', cordes: 0.3, harpe: 0.9, piano: 0.5, nappe: 0.6 } },
    { id: 'jardin', nom: 'Le jardin d’eau', ciel: ['#d4ebe2', '#f4f0d8'], eau: ['#72c2b0', '#46998f'], ecume: '#eaf6ee', berge: ['#f2ebcc', '#d3c99b'], herbe: '#9ccb8f', roc: ['#abc4b0', '#6d8c78'], pilier: '#cdc395', accent: '#e8a0b4',
      acc: ['pont', 'pont', 'nenuphar', 'lanterne', 'rocherMousse', 'roseaux'], nen: 1, mu: { ton: 7, mode: 'maj', cordes: 0.4, harpe: 0.8, piano: 0.6, nappe: 0.6 } },
    { id: 'marais', nom: 'Le marais', ciel: ['#d7e6d6', '#eef0d8'], eau: ['#6fb39a', '#4a8f86'], ecume: '#e3f1e2', berge: ['#e6e2c0', '#c3bf90'], herbe: '#8fb686', roc: ['#9fb59a', '#667f68'], pilier: '#c2bb8e', accent: '#d9a85c',
      acc: ['roseaux', 'roseaux', 'rocherMousse', 'nenuphar', 'barque', 'lanterne'], nen: 1, mu: { ton: 3, mode: 'min', cordes: 0.3, harpe: 0.9, piano: 0.3, nappe: 0.8 } },
    { id: 'roseliere', nom: 'La roselière dorée', ciel: ['#efe3c4', '#f6ecd0'], eau: ['#7bb9aa', '#559287'], ecume: '#f1f1de', berge: ['#f0e3b8', '#d2bf84'], herbe: '#c0bd7c', roc: ['#b3b49b', '#7a7d68'], pilier: '#cfbd86', accent: '#e0a24f',
      acc: ['roseaux', 'roseaux', 'roseaux', 'barque', 'lanterne', 'rocherMousse'], nen: 0, mu: { ton: 10, mode: 'min', cordes: 0.5, harpe: 0.7, piano: 0.4, nappe: 0.8 } },
    { id: 'ruines', nom: 'Les ruines englouties', ciel: ['#d3dfe0', '#ece6cf'], eau: ['#78b7b3', '#4c8c95'], ecume: '#e6f0ec', berge: ['#ece3cb', '#c8bd9a'], herbe: '#9fbd93', roc: ['#aab7b0', '#6f827e'], pilier: '#bfb48e', accent: '#c9a96a',
      acc: ['ruine', 'ruine', 'rocherMousse', 'roseaux', 'pont', 'lanterne'], nen: 1, mu: { ton: 7, mode: 'min', cordes: 0.6, harpe: 0.5, piano: 0.8, nappe: 0.9 } },
    { id: 'crepuscule', nom: 'Le canal au crépuscule', ciel: ['#e7c9b4', '#f0dcc0'], eau: ['#6aa5b5', '#3f7b95'], ecume: '#f3e6d6', berge: ['#eadcc0', '#c9b58d'], herbe: '#a6b88c', roc: ['#a3a9a6', '#6a7676'], pilier: '#c8b48a', accent: '#f2b25c',
      acc: ['lanterne', 'lanterne', 'pont', 'barque', 'cabane', 'bouee'], nen: 0, mu: { ton: 2, mode: 'min', cordes: 0.8, harpe: 0.4, piano: 0.7, nappe: 0.5 } },
    { id: 'cabanes', nom: 'Le village de cabanes', ciel: ['#d6e4ea', '#f2e8cd'], eau: ['#74b9bd', '#4b8fa0'], ecume: '#ecf5f0', berge: ['#efe2c2', '#cdb98d'], herbe: '#a2c08f', roc: ['#aab9b0', '#6e847d'], pilier: '#c7b68a', accent: '#d98f6a',
      acc: ['cabane', 'cabane', 'pont', 'barque', 'lanterne', 'bouee'], nen: 0, mu: { ton: 9, mode: 'maj', cordes: 0.6, harpe: 0.5, piano: 0.7, nappe: 0.4 } },
    { id: 'port', nom: 'Le port', ciel: ['#cfe6ee', '#f1ead2'], eau: ['#7cc4c0', '#4f9fae'], ecume: '#eaf7f4', berge: ['#f1e8cf', '#d8c9a0'], herbe: '#a9c79a', roc: ['#a9bdb6', '#6d8782'], pilier: '#cdbf96', accent: '#e7a96b',
      acc: ['bouee', 'lanterne', 'barque', 'phare', 'cabane', 'pont'], nen: 0, mu: { ton: 0, mode: 'maj', cordes: 0.9, harpe: 0.3, piano: 0.5, nappe: 0.6 } },
    { id: 'phare', nom: 'Le phare de la baie', ciel: ['#bfe0ee', '#eef0e0'], eau: ['#6bb6cf', '#3b8aae'], ecume: '#eef8fa', berge: ['#f3ead0', '#d6c8a0'], herbe: '#a8c898', roc: ['#adbfc0', '#71868a'], pilier: '#d2c49a', accent: '#e8838a',
      acc: ['phare', 'phare', 'bouee', 'bouee', 'barque', 'rocherMousse'], nen: 0, mu: { ton: 0, mode: 'maj', cordes: 0.8, harpe: 0.3, piano: 0.6, nappe: 0.7 } },
    { id: 'lagune', nom: 'La lagune', ciel: ['#c8ecf0', '#f6f0d6'], eau: ['#74d0c9', '#3fa7ba'], ecume: '#f2fbf8', berge: ['#f6ecce', '#dccd9f'], herbe: '#b5d6a0', roc: ['#b4c9c2', '#789590'], pilier: '#d6c89c', accent: '#f0a98a',
      acc: ['bouee', 'barque', 'roseaux', 'cabane', 'phare', 'nenuphar'], nen: 1, mu: { ton: 5, mode: 'maj', cordes: 0.4, harpe: 0.8, piano: 0.4, nappe: 0.7 } },
    { id: 'lune', nom: 'La crique lunaire', ciel: ['#a9c3d8', '#d5dfe4'], eau: ['#5f9fb8', '#3a6f95'], ecume: '#dbe9ee', berge: ['#dcdcc8', '#b3b4a0'], herbe: '#8fae9a', roc: ['#9aa9ae', '#62767e'], pilier: '#b4b49c', accent: '#f1dc8e',
      acc: ['lanterne', 'lanterne', 'bouee', 'ruine', 'roseaux', 'barque'], nen: 1, mu: { ton: 1, mode: 'min', cordes: 0.5, harpe: 0.6, piano: 0.9, nappe: 0.9 } },
    { id: 'automne', nom: 'La brume d’automne', ciel: ['#e3d6c4', '#efe4cd'], eau: ['#79aeb0', '#4f8590'], ecume: '#efe9dc', berge: ['#ecdcb6', '#c9b07f'], herbe: '#c0ae78', roc: ['#aea99a', '#756f66'], pilier: '#c6ae80', accent: '#d9855a',
      acc: ['cabane', 'lanterne', 'barque', 'roseaux', 'ruine', 'rocherMousse'], nen: 0, mu: { ton: 5, mode: 'min', cordes: 0.7, harpe: 0.5, piano: 0.6, nappe: 0.7 } },
  ];
  // Type de rive du lieu (bords du bassin) : quai (margelle, ponton, bittes, cordages), pierre (murets moussus, anneaux),
  // roseaux (rive naturelle, boue, roseaux, piquets), sable (plage, écume, ligne de bouées), galet (grève de galets,
  // pierres moussues, fougères, bois flotté)
  const RIVE = { port: 'quai', phare: 'quai', cabanes: 'quai', marais: 'roseaux', roseliere: 'roseaux', etang: 'roseaux', automne: 'roseaux', lagune: 'sable', lune: 'sable', ruines: 'pierre', jardin: 'pierre', crepuscule: 'pierre' };
  // Lointain par défaut, déduit de la rive (les lieux peuvent l'imposer par leur champ « loin »)
  const LOIN = { quai: 'toits', sable: 'mer', pierre: 'tours', roseaux: 'arbres', galet: 'foret' };
  DECORS.forEach((d) => {
    d.rive = d.rive || RIVE[d.id] || 'pierre';
    d.loin = d.loin || LOIN[d.rive] || 'arbres';
  });
  const K = DECORS.length;
  const ROM = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII'];

  // --- Aléa déterministe (indépendant de niveaux.js : le décor ne peut pas changer les niveaux) ---
  function alea(graine) {
    let s = graine >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Chaîne du voyage : l'ordre de DECORS, parcouru en boucle (comme les mondes de Galacfish).
  // tour(r) reste dans l'API (ordre des décors du tour r) mais ne mélange plus rien : le voyage est toujours le même.
  const CHAINE = DECORS.map((_, i) => i);
  const tour = () => CHAINE;
  const palier = (n) => Math.floor((Math.max(1, Math.floor(n)) - 1) / PALIER);
  const etape = (p) => CHAINE[((p % K) + K) % K];
  function decor(n) {
    const p = palier(n),
      i = etape(p),
      b = Math.floor(p / K), // tour de boucle : on repasse par les mêmes lieux
      d = DECORS[i];
    return {
      ...d,
      index: i,
      palier: p,
      boucle: b,
      nom: d.nom + (ROM[b] || (b ? ' ' + (b + 1) : '')),
      etape: (p % K) + 1,
      etapes: K,
      prec: p > 0 ? DECORS[etape(p - 1)] : null, // lieu d'où l'eau arrive (amont) ; aucun avant la source
      suiv: DECORS[etape(p + 1)], // lieu où l'eau repart (aval, après l'écluse)
      graine: (p * 2654435761 + i * 40503) >>> 0,
    };
  }

  // --- Dessin (canvas 2D, pré-rendu une fois par décor / palier) ---
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  }
  const ell = (g, x, y, a, b, rot) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), rot || 0, 0, 7);
  };
  // Mélange de deux couleurs « #rrggbb » (t = 0 → c1, t = 1 → c2)
  const mel = (c1, c2, t) => {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const A = p(c1),
      B = p(c2);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const ombreSol = (g, x, y, rx, ry) => {
    g.fillStyle = 'rgba(40,45,30,.17)';
    ell(g, x, y, rx, ry);
    g.fill();
  };
  // Accessoires : dessinés centrés en (x, y) sur la berge, taille u (≈ épaisseur de la berge), côté c (0 haut, 1 bas, 2 gauche, 3 droite)
  const ACC = {
    roseaux(g, x, y, u, a, d) {
      g.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const dx = (i - 2) * u * 0.14 + (a() - 0.5) * u * 0.08,
          h = u * (0.6 + a() * 0.5),
          pen = (a() - 0.5) * u * 0.25;
        g.strokeStyle = d.herbe;
        g.lineWidth = Math.max(1.4, u * 0.06);
        g.beginPath();
        g.moveTo(x + dx, y + u * 0.3);
        g.quadraticCurveTo(x + dx + pen * 0.4, y - h * 0.3, x + dx + pen, y - h * 0.55);
        g.stroke();
        g.fillStyle = '#9b7a52';
        ell(g, x + dx + pen, y - h * 0.62, u * 0.05, u * 0.16, pen * 0.02);
        g.fill();
      }
    },
    nenuphar(g, x, y, u, a, d) {
      g.fillStyle = d.herbe;
      ell(g, x, y, u * 0.34, u * 0.22);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.2)';
      ell(g, x - u * 0.06, y - u * 0.05, u * 0.18, u * 0.09);
      g.fill();
      g.fillStyle = d.accent;
      ell(g, x + u * 0.1, y - u * 0.1, u * 0.09, u * 0.07);
      g.fill();
    },
    bouee(g, x, y, u, a, d) {
      g.lineWidth = u * 0.17;
      g.strokeStyle = '#fbf3df';
      ell(g, x, y, u * 0.27, u * 0.2);
      g.stroke();
      g.strokeStyle = d.accent;
      g.setLineDash([u * 0.22, u * 0.22]);
      ell(g, x, y, u * 0.27, u * 0.2);
      g.stroke();
      g.setLineDash([]);
    },
    lanterne(g, x, y, u, a, d) {
      g.fillStyle = '#8a7a52';
      g.fillRect(x - u * 0.03, y - u * 0.5, u * 0.06, u * 0.8);
      const rg = g.createRadialGradient(x, y - u * 0.55, 0, x, y - u * 0.55, u * 0.6);
      rg.addColorStop(0, 'rgba(255,238,190,.85)');
      rg.addColorStop(1, 'rgba(255,238,190,0)');
      g.fillStyle = rg;
      g.fillRect(x - u * 0.6, y - u * 1.15, u * 1.2, u * 1.2);
      g.fillStyle = d.accent;
      rr(g, x - u * 0.1, y - u * 0.68, u * 0.2, u * 0.26, u * 0.05);
      g.fill();
      g.fillStyle = '#fff4cf';
      g.fillRect(x - u * 0.05, y - u * 0.62, u * 0.1, u * 0.14);
    },
    cabane(g, x, y, u, a, d) {
      const w = u * 0.95,
        h = u * 0.6;
      g.fillStyle = 'rgba(60,50,30,.16)';
      ell(g, x + u * 0.05, y + u * 0.3, w * 0.58, u * 0.1);
      g.fill();
      g.fillStyle = '#e6d3a8';
      rr(g, x - w / 2, y - h * 0.5, w, h, u * 0.06);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(x - w / 2 + 1, y - h * 0.5, w * 0.4, h);
      g.fillStyle = d.accent;
      g.beginPath();
      g.moveTo(x - w * 0.62, y - h * 0.46);
      g.lineTo(x, y - h * 1.08);
      g.lineTo(x + w * 0.62, y - h * 0.46);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(70,45,25,.55)';
      rr(g, x - u * 0.09, y - h * 0.05, u * 0.18, h * 0.55, u * 0.04);
      g.fill();
      g.fillStyle = '#fff1c9';
      g.fillRect(x + w * 0.22, y - h * 0.3, u * 0.14, u * 0.14);
    },
    phare(g, x, y, u, a, d) {
      const w = u * 0.5,
        h = u * 1.25;
      g.fillStyle = 'rgba(60,50,30,.16)';
      ell(g, x + u * 0.05, y + u * 0.3, w * 0.8, u * 0.09);
      g.fill();
      g.fillStyle = '#fbf3df';
      g.beginPath();
      g.moveTo(x - w * 0.5, y + u * 0.3);
      g.lineTo(x - w * 0.32, y - h * 0.6);
      g.lineTo(x + w * 0.32, y - h * 0.6);
      g.lineTo(x + w * 0.5, y + u * 0.3);
      g.closePath();
      g.fill();
      g.fillStyle = d.accent;
      g.beginPath();
      g.moveTo(x - w * 0.46, y - h * 0.12);
      g.lineTo(x - w * 0.4, y - h * 0.32);
      g.lineTo(x + w * 0.4, y - h * 0.32);
      g.lineTo(x + w * 0.46, y - h * 0.12);
      g.closePath();
      g.fill();
      g.fillStyle = '#fff1c9';
      g.fillRect(x - w * 0.22, y - h * 0.78, w * 0.44, h * 0.18);
      g.fillStyle = d.accent;
      g.beginPath();
      g.moveTo(x - w * 0.36, y - h * 0.78);
      g.lineTo(x, y - h * 0.98);
      g.lineTo(x + w * 0.36, y - h * 0.78);
      g.closePath();
      g.fill();
    },
    barque(g, x, y, u, a, d) {
      g.fillStyle = 'rgba(60,50,30,.16)';
      ell(g, x, y + u * 0.18, u * 0.5, u * 0.07);
      g.fill();
      g.fillStyle = '#b98f62';
      g.beginPath();
      g.moveTo(x - u * 0.5, y - u * 0.08);
      g.quadraticCurveTo(x, y + u * 0.3, x + u * 0.5, y - u * 0.08);
      g.lineTo(x + u * 0.4, y - u * 0.12);
      g.lineTo(x - u * 0.4, y - u * 0.12);
      g.closePath();
      g.fill();
      g.strokeStyle = d.accent;
      g.lineWidth = Math.max(1.2, u * 0.05);
      g.beginPath();
      g.moveTo(x - u * 0.44, y - u * 0.1);
      g.lineTo(x + u * 0.44, y - u * 0.1);
      g.stroke();
    },
    rocherMousse(g, x, y, u, a, d) {
      g.fillStyle = 'rgba(60,50,30,.16)';
      ell(g, x + u * 0.04, y + u * 0.22, u * 0.42, u * 0.08);
      g.fill();
      const gr = g.createLinearGradient(x, y - u * 0.3, x, y + u * 0.25);
      gr.addColorStop(0, d.roc[0]);
      gr.addColorStop(1, d.roc[1]);
      g.fillStyle = gr;
      rr(g, x - u * 0.38, y - u * 0.25, u * 0.76, u * 0.5, u * 0.22);
      g.fill();
      g.fillStyle = d.herbe;
      ell(g, x - u * 0.1, y - u * 0.22, u * 0.26, u * 0.1);
      g.fill();
      ell(g, x + u * 0.18, y - u * 0.18, u * 0.12, u * 0.07);
      g.fill();
    },
    ruine(g, x, y, u, a, d) {
      g.fillStyle = 'rgba(60,50,30,.16)';
      ell(g, x + u * 0.04, y + u * 0.3, u * 0.5, u * 0.08);
      g.fill();
      const gr = g.createLinearGradient(x - u * 0.4, 0, x + u * 0.4, 0);
      gr.addColorStop(0, d.roc[0]);
      gr.addColorStop(1, d.roc[1]);
      g.fillStyle = gr;
      rr(g, x - u * 0.4, y - u * 0.05, u * 0.34, u * 0.35, u * 0.04);
      g.fill();
      rr(g, x + u * 0.1, y - u * 0.35, u * 0.3, u * 0.65, u * 0.04);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(x + u * 0.1, y - u * 0.35, u * 0.07, u * 0.65);
      g.fillStyle = d.herbe;
      ell(g, x + u * 0.25, y - u * 0.35, u * 0.17, u * 0.06);
      g.fill();
    },
    pont(g, x, y, u, a, d, c) {
      // passerelle en bois posée sur la berge, dans le sens de la berge
      const l = u * 1.5,
        h = c < 2 ? u * 0.4 : l,
        w = c < 2 ? l : u * 0.4;
      g.fillStyle = 'rgba(60,50,30,.15)';
      rr(g, x - w / 2 + 1.5, y - h / 2 + 2, w, h, u * 0.05);
      g.fill();
      g.fillStyle = '#c4a272';
      rr(g, x - w / 2, y - h / 2, w, h, u * 0.05);
      g.fill();
      g.strokeStyle = 'rgba(90,60,30,.4)';
      g.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        g.beginPath();
        if (c < 2) {
          g.moveTo(x - w / 2 + (w * i) / 6, y - h / 2);
          g.lineTo(x - w / 2 + (w * i) / 6, y + h / 2);
        } else {
          g.moveTo(x - w / 2, y - h / 2 + (h * i) / 6);
          g.lineTo(x + w / 2, y - h / 2 + (h * i) / 6);
        }
        g.stroke();
      }
    },
  };
  // Accessoires de rive (posés sur les quais, les berges ou le sol autour du bassin)
  Object.assign(ACC, {
    arbre(g, x, y, u, a, d) {
      const r = u * (0.42 + a() * 0.18),
        f = mel(d.herbe, '#1f3d2c', 0.38);
      ombreSol(g, x + u * 0.14, y + u * 0.26, r * 1.15, r * 0.34);
      g.fillStyle = '#7a5a3a';
      rr(g, x - u * 0.05, y - u * 0.12, u * 0.1, u * 0.42, u * 0.03);
      g.fill();
      for (const [dx, dy, k, t] of [
        [0.1, -0.5, 0.78, 0],
        [-0.38, -0.62, 0.72, 0.08],
        [0.4, -0.72, 0.68, 0.12],
        [-0.05, -1.0, 0.8, 0.2],
      ]) {
        g.fillStyle = mel(f, '#ffffff', t);
        ell(g, x + dx * r, y + dy * r * 1.1 - u * 0.12, r * k, r * k * 0.9);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.18)';
      ell(g, x - r * 0.25, y - r * 1.35 - u * 0.12, r * 0.32, r * 0.2);
      g.fill();
    },
    bitte(g, x, y, u) {
      ombreSol(g, x + u * 0.05, y + u * 0.07, u * 0.15, u * 0.08);
      g.fillStyle = '#39454a';
      ell(g, x, y, u * 0.12, u * 0.12);
      g.fill();
      g.fillStyle = '#5c6b71';
      ell(g, x, y - u * 0.04, u * 0.1, u * 0.085);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.4)';
      ell(g, x - u * 0.035, y - u * 0.07, u * 0.035, u * 0.022);
      g.fill();
    },
    cordage(g, x, y, u) {
      ombreSol(g, x + u * 0.03, y + u * 0.05, u * 0.22, u * 0.12);
      g.lineWidth = Math.max(1, u * 0.05);
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = i % 2 ? '#c9ad7c' : '#b2935f';
        ell(g, x, y - i * u * 0.012, u * (0.2 - i * 0.045), u * (0.13 - i * 0.03));
        g.stroke();
      }
    },
    tonneau(g, x, y, u) {
      ombreSol(g, x + u * 0.06, y + u * 0.2, u * 0.22, u * 0.08);
      const gr = g.createLinearGradient(x - u * 0.18, 0, x + u * 0.18, 0);
      gr.addColorStop(0, '#8f6238');
      gr.addColorStop(0.45, '#c08a55');
      gr.addColorStop(1, '#7a5230');
      g.fillStyle = gr;
      rr(g, x - u * 0.18, y - u * 0.3, u * 0.36, u * 0.48, u * 0.1);
      g.fill();
      g.strokeStyle = '#4b3a2c';
      g.lineWidth = Math.max(1, u * 0.035);
      for (const k of [-0.2, 0.08]) {
        g.beginPath();
        g.moveTo(x - u * 0.18, y + k * u);
        g.lineTo(x + u * 0.18, y + k * u);
        g.stroke();
      }
      g.fillStyle = '#d2a571';
      ell(g, x, y - u * 0.3, u * 0.17, u * 0.06);
      g.fill();
    },
    caisse(g, x, y, u) {
      const s = u * 0.36;
      ombreSol(g, x + u * 0.07, y + s * 0.62, s * 0.75, s * 0.22);
      g.fillStyle = '#b38a57';
      g.fillRect(x - s / 2, y - s * 0.2, s, s * 0.72);
      g.fillStyle = '#d8b47e';
      g.fillRect(x - s / 2, y - s * 0.5, s, s * 0.32);
      g.strokeStyle = 'rgba(80,55,30,.45)';
      g.lineWidth = 1;
      g.strokeRect(x - s / 2 + 0.5, y - s * 0.5 + 0.5, s - 1, s * 1.02 - 1);
      g.beginPath();
      g.moveTo(x - s / 2, y - s * 0.2);
      g.lineTo(x + s / 2, y + s * 0.52);
      g.moveTo(x - s / 2, y + s * 0.15);
      g.lineTo(x + s / 2, y + s * 0.15);
      g.stroke();
    },
    coquillage(g, x, y, u, a) {
      g.fillStyle = a() < 0.5 ? '#f6e3d3' : '#f2d2c0';
      ell(g, x, y, u * 0.08, u * 0.06);
      g.fill();
      g.strokeStyle = 'rgba(150,100,80,.4)';
      g.lineWidth = 0.8;
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(x, y + u * 0.05);
        g.lineTo(x + i * u * 0.05, y - u * 0.05);
        g.stroke();
      }
    },
    piquet(g, x, y, u) {
      ombreSol(g, x + u * 0.04, y + u * 0.05, u * 0.08, u * 0.04);
      g.fillStyle = '#8a6a46';
      rr(g, x - u * 0.045, y - u * 0.42, u * 0.09, u * 0.46, u * 0.02);
      g.fill();
      g.fillStyle = '#a5845c';
      ell(g, x, y - u * 0.42, u * 0.045, u * 0.02);
      g.fill();
    },
  });

  // Accessoires du sol autour du bassin (grands écrans : le sol ne doit jamais rester vide) et du chemin de halage
  Object.assign(ACC, {
    pin(g, x, y, u, a, d) {
      const h = u * (1.1 + a() * 0.5),
        r = u * (0.3 + a() * 0.1),
        f = mel(d.herbe, '#14402f', 0.55);
      ombreSol(g, x + u * 0.16, y + u * 0.2, r * 1.2, r * 0.3);
      g.fillStyle = '#6b4f33';
      rr(g, x - u * 0.045, y - u * 0.05, u * 0.09, u * 0.28, u * 0.03);
      g.fill();
      for (let i = 0; i < 4; i++) {
        const t = i / 3,
          yb = y - u * 0.04 - h * 0.26 * i,
          rw = r * (1 - t * 0.62);
        g.fillStyle = mel(f, '#ffffff', 0.04 + t * 0.14);
        g.beginPath();
        g.moveTo(x - rw, yb);
        g.lineTo(x, yb - h * 0.42);
        g.lineTo(x + rw, yb);
        g.closePath();
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.14)';
      g.beginPath();
      g.moveTo(x - r * 0.2, y - u * 0.1);
      g.lineTo(x, y - h * 0.5);
      g.lineTo(x + r * 0.1, y - u * 0.1);
      g.fill();
    },
    buisson(g, x, y, u, a, d) {
      const r = u * (0.22 + a() * 0.12),
        f = mel(d.herbe, '#2a5038', 0.35);
      ombreSol(g, x + u * 0.07, y + r * 0.5, r * 1.3, r * 0.3);
      for (const [dx, dy, k, t] of [
        [-0.55, 0.1, 0.72, 0],
        [0.55, 0.12, 0.7, 0.05],
        [0, -0.28, 0.95, 0.14],
      ]) {
        g.fillStyle = mel(f, '#ffffff', t);
        ell(g, x + dx * r, y + dy * r, r * k, r * k * 0.8);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.16)';
      ell(g, x - r * 0.25, y - r * 0.55, r * 0.4, r * 0.2);
      g.fill();
    },
    fougere(g, x, y, u, a, d) {
      g.lineCap = 'round';
      const n = 5 + Math.floor(a() * 3);
      for (let i = 0; i < n; i++) {
        const an = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.5,
          l = u * (0.32 + a() * 0.2),
          xe = x + Math.cos(an) * l,
          ye = y + Math.sin(an) * l;
        g.strokeStyle = mel(d.herbe, '#1f4530', 0.25 + a() * 0.25);
        g.lineWidth = Math.max(1, u * 0.035);
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(an) * l * 0.5, y + Math.sin(an) * l * 0.42, xe, ye);
        g.stroke();
        g.lineWidth = Math.max(0.8, u * 0.022);
        for (let j = 1; j <= 3; j++) {
          const t = j / 4,
            px = x + (xe - x) * t,
            py = y + (ye - y) * t + Math.sin(an) * l * 0.04;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(px - Math.sin(an) * u * 0.08, py + Math.cos(an) * u * 0.08);
          g.moveTo(px, py);
          g.lineTo(px + Math.sin(an) * u * 0.08, py - Math.cos(an) * u * 0.08);
          g.stroke();
        }
      }
    },
    fleurs(g, x, y, u, a, d) {
      const n = 5 + Math.floor(a() * 4);
      for (let i = 0; i < n; i++) {
        const dx = (a() - 0.5) * u * 0.6,
          dy = (a() - 0.5) * u * 0.22,
          h = u * (0.14 + a() * 0.12);
        g.strokeStyle = mel(d.herbe, '#2a5038', 0.3);
        g.lineWidth = Math.max(1, u * 0.02);
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.lineTo(x + dx, y + dy - h);
        g.stroke();
        g.fillStyle = mel(d.accent, '#ffffff', 0.15 + a() * 0.35);
        ell(g, x + dx, y + dy - h, u * 0.045, u * 0.04);
        g.fill();
      }
    },
    souche(g, x, y, u, a, d) {
      const r = u * 0.2;
      ombreSol(g, x + u * 0.06, y + r * 0.42, r * 1.15, r * 0.3);
      const gr = g.createLinearGradient(x - r, 0, x + r, 0);
      gr.addColorStop(0, '#7d5c3c');
      gr.addColorStop(0.5, '#a07a52');
      gr.addColorStop(1, '#6d4f34');
      g.fillStyle = gr;
      rr(g, x - r, y - r * 0.6, r * 2, r * 1.1, r * 0.2);
      g.fill();
      g.fillStyle = '#c0996c';
      ell(g, x, y - r * 0.6, r, r * 0.3);
      g.fill();
      g.strokeStyle = 'rgba(90,65,40,.5)';
      g.lineWidth = Math.max(0.8, r * 0.1);
      ell(g, x, y - r * 0.6, r * 0.52, r * 0.16);
      g.stroke();
      g.fillStyle = mel(d.herbe, '#2f5a3a', 0.2);
      ell(g, x - r * 0.5, y - r * 0.62, r * 0.3, r * 0.12);
      g.fill();
    },
    galets(g, x, y, u, a, d) {
      const n = 4 + Math.floor(a() * 4);
      for (let i = 0; i < n; i++) {
        const dx = (a() - 0.5) * u * 0.7,
          dy = (a() - 0.5) * u * 0.26,
          s = u * (0.06 + a() * 0.07);
        g.fillStyle = mel(d.roc[a() < 0.5 ? 0 : 1], '#ffffff', a() * 0.3);
        ell(g, x + dx, y + dy, s, s * 0.68, (a() - 0.5) * 1.2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.22)';
        ell(g, x + dx - s * 0.2, y + dy - s * 0.2, s * 0.4, s * 0.2);
        g.fill();
      }
    },
    barriere(g, x, y, u, a, d) {
      const l = u * (0.85 + a() * 0.4),
        h = u * 0.3;
      ombreSol(g, x + u * 0.05, y + h * 0.2, l * 0.55, h * 0.16);
      g.strokeStyle = '#9c7b52';
      g.lineWidth = Math.max(1.4, u * 0.055);
      g.lineCap = 'round';
      for (const t of [0.35, 0.72]) {
        g.beginPath();
        g.moveTo(x - l / 2, y - h * t);
        g.lineTo(x + l / 2, y - h * t - h * 0.08);
        g.stroke();
      }
      g.strokeStyle = '#86673f';
      g.lineWidth = Math.max(1.6, u * 0.06);
      for (const t of [-0.5, 0, 0.5]) {
        g.beginPath();
        g.moveTo(x + t * l, y + h * 0.1);
        g.lineTo(x + t * l, y - h * 0.9);
        g.stroke();
      }
    },
    banc(g, x, y, u, a, d) {
      const l = u * 0.6,
        h = u * 0.26;
      ombreSol(g, x + u * 0.05, y + h * 0.3, l * 0.6, h * 0.2);
      g.fillStyle = '#5d6a6b';
      for (const t of [-0.38, 0.38]) g.fillRect(x + t * l - u * 0.02, y - h * 0.35, u * 0.04, h * 0.6);
      g.fillStyle = '#b98f5e';
      rr(g, x - l / 2, y - h * 0.45, l, h * 0.14, h * 0.05);
      g.fill();
      g.fillStyle = '#a97f52';
      rr(g, x - l / 2, y - h * 0.82, l, h * 0.12, h * 0.05);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(x - l / 2, y - h * 0.45, l, 1);
    },
    // Borne du chemin : marque le lieu voisin (sa couleur d'accent) vers lequel le chemin repart
    borne(g, x, y, u, a, d, c, col) {
      const h = u * 0.46,
        w = u * 0.16;
      ombreSol(g, x + u * 0.04, y + u * 0.04, w * 0.9, u * 0.05);
      g.fillStyle = mel(d.pilier, '#ffffff', 0.18);
      rr(g, x - w / 2, y - h, w, h, w * 0.3);
      g.fill();
      g.fillStyle = 'rgba(60,55,40,.22)';
      g.fillRect(x - w / 2, y - h * 0.28, w, h * 0.06);
      g.fillStyle = col || d.accent;
      ell(g, x, y - h * 0.86, w * 0.42, w * 0.42);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.4)';
      ell(g, x - w * 0.12, y - h * 0.94, w * 0.16, w * 0.12);
      g.fill();
    },
    // Panneau du chemin : deux plaquettes, le lieu d'où l'on vient et celui où l'on va
    panneau(g, x, y, u, a, d, c, cols) {
      const h = u * 0.72,
        w = u * 0.44,
        C = cols || [d.prec ? d.prec.accent : d.accent, d.suiv ? d.suiv.accent : d.accent];
      ombreSol(g, x + u * 0.05, y + u * 0.05, w * 0.4, u * 0.05);
      g.fillStyle = '#8a6a46';
      rr(g, x - u * 0.035, y - h, u * 0.07, h, u * 0.025);
      g.fill();
      for (let i = 0; i < 2; i++) {
        const yy = y - h + u * (0.1 + i * 0.26),
          s = i ? 1 : -1;
        g.fillStyle = 'rgba(60,50,30,.2)';
        rr(g, x + (s < 0 ? -w : 0) + 1.5, yy + 2, w, u * 0.19, u * 0.04);
        g.fill();
        g.fillStyle = mel(C[i] || d.accent, '#fdf6e4', 0.45);
        rr(g, x + (s < 0 ? -w : 0), yy, w, u * 0.19, u * 0.04);
        g.fill();
        g.fillStyle = C[i] || d.accent;
        g.beginPath();
        if (s < 0) {
          g.moveTo(x - w, yy);
          g.lineTo(x - w - u * 0.11, yy + u * 0.095);
          g.lineTo(x - w, yy + u * 0.19);
        } else {
          g.moveTo(x + w, yy);
          g.lineTo(x + w + u * 0.11, yy + u * 0.095);
          g.lineTo(x + w, yy + u * 0.19);
        }
        g.closePath();
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)';
        g.fillRect(x + (s < 0 ? -w : 0) + u * 0.04, yy + u * 0.04, w * 0.5, 1.4);
      }
    },
  });

  // Ce que chaque type de rive pose sur ses berges et autour du bassin (en plus des accessoires du décor)
  const BORD = {
    quai: ['tonneau', 'caisse', 'cordage', 'lanterne', 'bouee', 'banc', 'barriere'],
    pierre: ['lanterne', 'rocherMousse', 'arbre', 'ruine', 'buisson', 'fleurs', 'banc'],
    roseaux: ['roseaux', 'roseaux', 'piquet', 'arbre', 'rocherMousse', 'fougere', 'buisson'],
    sable: ['coquillage', 'bouee', 'barque', 'coquillage', 'galets', 'buisson'],
    galet: ['galets', 'galets', 'rocherMousse', 'pin', 'fougere', 'piquet', 'souche'],
  };
  // Ce qui peut pousser ou se poser sur le sol, loin de l'eau (en plus des accessoires du lieu)
  const SOLS = {
    quai: ['caisse', 'tonneau', 'barriere', 'banc', 'arbre', 'buisson', 'fleurs'],
    pierre: ['arbre', 'buisson', 'fleurs', 'banc', 'ruine', 'barriere', 'souche'],
    roseaux: ['arbre', 'buisson', 'fougere', 'fleurs', 'souche', 'piquet'],
    sable: ['buisson', 'galets', 'arbre', 'barriere', 'banc'],
    galet: ['pin', 'pin', 'arbre', 'fougere', 'souche', 'galets', 'buisson'],
  };

  // --- Géométrie commune aux couches -----------------------------------------------------------
  // o = { S, M, CS, T, LIGNE, W, H, OX, OY } : (OX, OY) = coin du plateau dans la scène (W × H).
  // Le plateau EST l'eau du bassin : ses bords sont les berges du lieu, l'écluse est un ouvrage de pierre.
  function geo(d, o) {
    const { S, M, CS, T, LIGNE } = o,
      W = o.W || S,
      H = o.H || S,
      OX = o.OX || 0,
      OY = o.OY || 0,
      w = CS * T,
      bx = OX + M,
      by = OY + M,
      y0 = by + LIGNE * CS,
      R = d.rive || 'pierre',
      nat = R === 'roseaux' || R === 'sable' || R === 'galet',
      k = M * 0.32, // margelle
      mg = nat ? M * 0.26 : 0, // eau visible au-delà de la grille (rive naturelle)
      lx = bx + w - CS * 0.08, // murs de l'écluse
      lw = M * 1.6,
      L = d.loin || 'arbres',
      mer = L === 'mer' || L === 'toits',
      yh = Math.max(H * 0.05, OY - Math.max(M * 0.6, OY * 0.4)), // ligne d'horizon
      yg = yh + (mer ? M * 0.42 : M * 0.12), // début du sol
      xa = lx + lw * 0.6, // départ du canal aval (vers le lieu suivant)
      xm = bx - k, // fin du bief amont (il arrive du lieu précédent et s'arrête contre le bassin)
      yc = y0 + CS * 0.19,
      hc = CS * 0.62, // bief amont : plus étroit que le sas, pour ne pas se confondre avec la sortie
      marge = nat ? mg + M * 0.3 : k + M * 0.08;
    // Chemin de halage : il traverse toute la scène et relie le lieu précédent au suivant. Il passe derrière le
    // bassin, au-dessus s'il y a la place, sinon en dessous ; s'il n'y a de place ni d'un côté ni de l'autre, pas de chemin.
    const pw = Math.min(M * 0.8, Math.max(M * 0.4, S * 0.05)),
      hautLibre = by - marge - yg,
      basLibre = H - (by + w + marge);
    let yp = 0;
    if (hautLibre >= pw * 1.3) yp = yg + Math.max(pw * 0.15, (hautLibre - pw) * 0.45);
    else if (basLibre >= pw * 1.4) yp = by + w + marge + Math.max(pw * 0.2, (basLibre - pw) * 0.3);
    // bande des boutons (sous le plateau, en DOM) : on n'y pose rien de haut, sinon l'objet passe derrière l'interface
    const ui = { x0: OX - M * 0.3, x1: OX + S + M * 0.3, y: OY + S + M * 0.1, y2: OY + S + M * 2.7 };
    // zone aval (après l'écluse) : le décor y devient peu à peu celui du lieu suivant, de xs à xs + tw
    const xs = lx + lw,
      tw = Math.max(M * 1.6, (W - xs) * 0.45);
    const G = { S, M, CS, T, LIGNE, W, H, OX, OY, w, bx, by, y0, R, nat, k, mg, lx, lw, L, mer, yh, yg, xa, xm, yc, hc, marge, pw, yp, ui, xs, tw };
    // zones à garder libres (bassin, biefs, chemin) pour les textures et les accessoires
    G.libre = (x, y, r) =>
      !(x > bx - marge - r && x < bx + w + marge + r && y > by - marge - r && y < by + w + marge + r) &&
      !(x > bx + w - r && y > y0 - M * 1.05 - r && y < y0 + CS + M * 1.05 + r) &&
      !(x < xm + r && y > yc - M * 0.7 - r && y < yc + hc + M * 0.7 + r) &&
      !(yp && y > yp - r * 0.6 && y < yp + pw + r * 0.6) &&
      y > yg + r * 0.5;
    // même test, mais le chemin est permis : c'est là que se posent bancs, barrières et buissons de bord de chemin
    G.libreBord = (x, y, r) =>
      !(x > bx - marge - r && x < bx + w + marge + r && y > by - marge - r && y < by + w + marge + r) &&
      !(x > bx + w - r && y > y0 - M * 1.05 - r && y < y0 + CS + M * 1.05 + r) &&
      !(x < xm + r && y > yc - M * 0.7 - r && y < yc + hc + M * 0.7 + r) &&
      y > yg + r * 0.5;
    return G;
  }
  // courbe douce du chemin (même formule au dessin et au placement)
  const vague = (x, yp, G) => yp + Math.sin(x * 0.0042 + 1.3) * G.pw * 0.22;

  // --- Couche 1 : ciel, nuages, et teinte des lieux voisins sur les bords ----------------------
  function ciel(g, d, o, G, a) {
    const { W, H, M, yh } = G;
    const ci = g.createLinearGradient(0, 0, 0, yh + M);
    ci.addColorStop(0, mel(d.ciel[0], '#5f8fb0', 0.12));
    ci.addColorStop(1, d.ciel[1]);
    g.fillStyle = ci;
    g.fillRect(0, 0, W, yh + M);
    // le ciel du lieu précédent (à gauche, l'amont) et du suivant (à droite, l'aval) se devinent aux bords
    for (const [v, x0, x1] of [
      [d.prec, 0, W * 0.42],
      [d.suiv, W, W * 0.58],
    ]) {
      if (!v) continue;
      const gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, mel(v.ciel[0], v.ciel[1], 0.4));
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 0.3;
      g.fillStyle = gr;
      g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), yh + M);
      g.globalAlpha = 1;
    }
    g.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0, n = Math.ceil(W / 170) + 1; i < n; i++) {
      const cx = a() * W,
        cy = yh * (0.2 + a() * 0.5),
        r = Math.max(8, M * (0.4 + a() * 0.5));
      for (let j = 0; j < 4; j++) {
        ell(g, cx + (j - 1.5) * r * 0.75, cy + (a() - 0.5) * r * 0.3, r * (0.55 + a() * 0.4), r * 0.32);
        g.fill();
      }
    }
  }

  // Motif du lointain d'un lieu (dd) entre x0 et x1 ; loin = 0 (le lieu d'ici) à 1 (un voisin, estompé vers le ciel de d)
  const fabMotif = (g, d, G, a) => (kind, x0, x1, loin, dd) => {
    const { H, M, yh } = G;
    const al = 1 - loin * 0.62,
      fo = 0.3 * loin;
    g.save();
    g.beginPath();
    g.rect(x0, 0, x1 - x0, H);
    g.clip();
    g.globalAlpha = al;
    if (kind === 'mer' || kind === 'toits') {
      const me = g.createLinearGradient(0, yh - 2, 0, yh + M * 0.45);
      me.addColorStop(0, mel(mel(dd.eau[0], dd.ciel[1], 0.45), d.ciel[1], fo));
      me.addColorStop(1, mel(mel(dd.eau[0], dd.ciel[1], 0.15), d.ciel[1], fo));
      g.fillStyle = me;
      g.fillRect(x0 - 4, yh - 2, x1 - x0 + 8, M * 0.5);
      g.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = 0; i < (x1 - x0) / 30; i++) g.fillRect(x0 + a() * (x1 - x0), yh + a() * M * 0.4, M * (0.1 + a() * 0.3), 1);
      if (kind === 'toits')
        for (let x = x0 + a() * 40; x < x1; x += M * (0.5 + a() * 0.9)) {
          if (a() < 0.45) continue;
          const hh = M * (0.25 + a() * 0.35),
            ww = M * (0.3 + a() * 0.3),
            yb = yh + M * 0.05;
          g.fillStyle = mel(mel(dd.berge[1], dd.ciel[1], 0.35), d.ciel[1], fo);
          g.fillRect(x, yb - hh, ww, hh);
          g.fillStyle = mel(mel(dd.accent, dd.ciel[1], 0.4), d.ciel[1], fo);
          g.beginPath();
          g.moveTo(x - 2, yb - hh);
          g.lineTo(x + ww / 2, yb - hh - ww * 0.45);
          g.lineTo(x + ww + 2, yb - hh);
          g.fill();
        }
    } else if (kind === 'montagnes') {
      // deux crêtes, les plus hautes enneigées
      for (const [rec, amp] of [
        [0.55, 2.3],
        [1, 1.5],
      ]) {
        const col = mel(mel(dd.roc[rec < 1 ? 0 : 1], dd.ciel[1], 0.55 - rec * 0.2), d.ciel[1], fo);
        let x = x0 - M;
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(x, yh + M * 0.3);
        const pics = [];
        while (x < x1 + M) {
          const ww = M * (0.7 + a() * 0.8),
            hh = M * amp * (0.45 + a() * 0.55);
          g.lineTo(x + ww * 0.5, yh + M * 0.2 - hh);
          g.lineTo(x + ww, yh + M * 0.3);
          pics.push([x + ww * 0.5, yh + M * 0.2 - hh, ww]);
          x += ww;
        }
        g.lineTo(x, yh + M * 0.5);
        g.lineTo(x0 - M, yh + M * 0.5);
        g.fill();
        if (rec >= 1) {
          g.fillStyle = mel('#f6fbff', d.ciel[1], 0.2 + fo);
          for (const [px, py, ww] of pics) {
            if (py > yh - M * 0.55) continue;
            g.beginPath();
            g.moveTo(px - ww * 0.17, py + ww * 0.25);
            g.lineTo(px, py);
            g.lineTo(px + ww * 0.17, py + ww * 0.25);
            g.quadraticCurveTo(px, py + ww * 0.12, px - ww * 0.17, py + ww * 0.25);
            g.fill();
          }
        }
      }
    } else if (kind === 'foret') {
      // mur de sapins serrés, deux rangs
      for (const [rec, t] of [
        [0.55, 0.5],
        [1, 0.22],
      ]) {
        g.fillStyle = mel(mel(dd.herbe, '#1b3d2c', 0.45 + rec * 0.2), d.ciel[1], t + fo);
        for (let x = x0 - M; x < x1 + M; x += M * (0.17 + a() * 0.12)) {
          const hh = M * (0.5 + a() * 0.75) * rec,
            ww = M * (0.16 + a() * 0.1);
          g.beginPath();
          g.moveTo(x - ww, yh + M * 0.22);
          g.lineTo(x, yh + M * 0.2 - hh);
          g.lineTo(x + ww, yh + M * 0.22);
          g.closePath();
          g.fill();
        }
      }
    } else {
      const cb = mel(dd.herbe, '#2c4a3a', kind === 'arbres' ? 0.3 : 0.15);
      g.fillStyle = mel(mel(cb, dd.ciel[1], 0.35), d.ciel[1], fo);
      for (let x = x0 - 10; x < x1 + 20; x += M * (0.3 + a() * 0.25)) {
        const r = M * (0.25 + a() * 0.25);
        ell(g, x, yh + M * 0.15 - r * 0.6, r, r * 0.85);
        g.fill();
      }
      if (kind === 'tours')
        for (let i = 0; i < 2; i++) {
          const x = x0 + (x1 - x0) * (0.15 + a() * 0.7),
            hh = M * (0.7 + a() * 0.5);
          g.fillStyle = mel(mel(dd.pilier, dd.ciel[1], 0.4), d.ciel[1], fo);
          g.fillRect(x, yh - hh, M * 0.32, hh + M * 0.2);
          g.fillRect(x - M * 0.05, yh - hh - M * 0.08, M * 0.42, M * 0.12);
        }
    }
    g.globalAlpha = 1;
    g.restore();
  };

  // --- Couche 2 : lointain (collines, puis le motif du lieu) et aperçu des lieux voisins -------
  // Un seul vocabulaire : mer, toits (mer + village), arbres, tours (arbres + tours), montagnes, foret.
  function lointain(g, d, o, G, a) {
    const { W, H, M, yh, L } = G;
    const ph = a() * 6;
    const colline = (base, amp, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 24; x += 24)
        g.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(x * 0.006 + ph)) * (0.75 + 0.25 * Math.sin(x * 0.021 + ph * 2)));
      g.lineTo(W + 24, H);
      g.fill();
    };
    const brume = mel(d.herbe, d.ciel[1], 0.55);
    colline(yh, Math.max(10, M * 0.9), brume);
    const motif = fabMotif(g, d, G, a);
    // le lieu d'ici occupe le milieu ; aux deux bords, on aperçoit d'où l'on vient et où l'on va
    const bord = Math.min(W * 0.26, Math.max(M * 1.6, W * 0.14));
    motif(L, 0, W, 0, d);
    if (d.prec && d.prec.id !== d.id) motif(d.prec.loin, 0, bord, 1, d.prec);
    if (d.suiv && d.suiv.id !== d.id) motif(d.suiv.loin, W - bord, W, 1, d.suiv);
  }

  // --- Couche 3 : sol (herbe, sable, galets ou pavés selon le lieu) ----------------------------
  function sol(g, d, o, G, a) {
    const { W, H, M, S, CS, R, yh, yg, bx, by, w, libre } = G;
    const tSol = R === 'roseaux' ? 0.4 : R === 'pierre' ? 0.25 : R === 'sable' ? 0 : R === 'galet' ? 0.12 : 0.08;
    const so = g.createLinearGradient(0, yg, 0, H);
    so.addColorStop(0, mel(mel(d.berge[0], d.herbe, tSol), d.ciel[1], 0.15));
    so.addColorStop(0.35, mel(d.berge[0], d.herbe, tSol));
    so.addColorStop(1, mel(d.berge[1], d.herbe, tSol * 0.8));
    g.fillStyle = so;
    g.fillRect(0, yg, W, H - yg);
    // pavés du port autour du bassin
    if (R === 'quai') {
      const pv = M * 0.95;
      g.fillStyle = mel(d.berge[0], d.pilier, 0.35);
      rr(g, bx - pv, by - pv, w + 2 * pv, w + 2 * pv, M * 0.3);
      g.fill();
      g.strokeStyle = 'rgba(90,80,60,.16)';
      g.lineWidth = 1;
      const pas = Math.max(6, M * 0.24);
      for (let y = by - pv; y < by + w + pv; y += pas) {
        g.beginPath();
        g.moveTo(bx - pv, y);
        g.lineTo(bx + w + pv, y);
        g.stroke();
        for (let x = bx - pv + ((y / pas) % 2) * pas * 0.7; x < bx + w + pv; x += pas * 1.4) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, y + pas);
          g.stroke();
        }
      }
    }
    // taches de terrain : larges nappes douces, pour que le sol ne soit pas uni sur grand écran
    for (let i = 0, n = Math.min(26, 6 + (W * (H - yg)) / (M * M * 26)); i < n; i++) {
      const x = a() * W,
        y = yg + a() * (H - yg),
        r = M * (0.8 + a() * 1.6);
      g.globalAlpha = 0.14;
      g.fillStyle = mel(mel(d.berge[0], d.herbe, tSol), a() < 0.5 ? d.herbe : d.berge[1], 0.5 + a() * 0.4);
      ell(g, x, y, r, r * 0.42, (a() - 0.5) * 0.5);
      g.fill();
      g.globalAlpha = 1;
    }
    // touffes, cailloux, coquillages : texture fine du sol
    const nbT = Math.min(620, ((W * (H - yg)) / (M * M)) * 1.1);
    for (let i = 0; i < nbT; i++) {
      const x = a() * W,
        y = yg + a() * (H - yg);
      if (!libre(x, y, M * 0.1)) continue;
      const s = M * (0.08 + a() * 0.1) * (0.7 + (0.5 * (y - yg)) / Math.max(1, H - yg));
      if (R === 'sable' || R === 'galet' || (R === 'quai' && a() < 0.6)) {
        g.fillStyle = a() < 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(120,100,70,.16)';
        ell(g, x, y, s * 0.4, s * 0.25);
        g.fill();
      } else {
        g.strokeStyle = mel(d.herbe, '#1f3d2c', 0.2 + a() * 0.3);
        g.lineWidth = Math.max(1, s * 0.18);
        g.lineCap = 'round';
        g.beginPath();
        for (let j = -1; j <= 1; j++) {
          g.moveTo(x + j * s * 0.25, y);
          g.lineTo(x + j * s * 0.55, y - s * (0.8 + a() * 0.4));
        }
        g.stroke();
      }
    }
  }

  // --- Couche 4 : le chemin d'un lieu à l'autre (chemin de halage) -----------------------------
  // Il entre par le bord gauche (on vient du lieu précédent), passe derrière le bassin et repart par le bord droit
  // (vers le lieu suivant) : la progression se voit. Bornes aux deux bouts, panneau au départ de l'aval.
  function chemin(g, d, o, G, a) {
    const { W, H, M, pw, yp, R, yg } = G;
    if (!yp) return;
    const bande = (dy, h, st) => {
      g.beginPath();
      g.moveTo(0, vague(0, yp, G) + dy);
      for (let x = 0; x <= W; x += 18) g.lineTo(x, vague(x, yp, G) + dy);
      for (let x = W; x >= 0; x -= 18) g.lineTo(x, vague(x, yp, G) + dy + h);
      g.closePath();
      g.fillStyle = st;
      g.fill();
    };
    bande(2.5, pw, 'rgba(60,55,35,.13)');
    bande(0, pw, mel(d.berge[0], R === 'quai' ? d.pilier : '#9c8158', R === 'quai' ? 0.5 : 0.42));
    bande(0, pw * 0.1, 'rgba(255,255,255,.3)');
    bande(pw * 0.9, pw * 0.1, 'rgba(60,50,30,.12)');
    // ornières et gravier
    g.strokeStyle = 'rgba(90,75,45,.16)';
    g.lineWidth = Math.max(1, pw * 0.055);
    for (const t of [0.3, 0.62]) {
      g.beginPath();
      for (let x = 0; x <= W; x += 16) g.lineTo(x, vague(x, yp, G) + pw * t);
      g.stroke();
    }
    for (let i = 0, n = W / 9; i < n; i++) {
      const x = a() * W,
        y = vague(x, yp, G) + pw * (0.1 + a() * 0.8);
      g.fillStyle = a() < 0.5 ? 'rgba(255,255,255,.26)' : 'rgba(95,80,55,.2)';
      ell(g, x, y, pw * (0.03 + a() * 0.05), pw * 0.03);
      g.fill();
    }
    // bornes : à gauche la couleur du lieu d'où l'on vient, à droite celle du lieu où l'on va
    const yb = (x) => vague(x, yp, G) + pw * 1.02;
    if (d.prec) ACC.borne(g, M * 0.75, yb(M * 0.75), M, a, d, 0, d.prec.accent);
    if (d.suiv) ACC.borne(g, W - M * 0.75, yb(W - M * 0.75), M, a, d, 0, d.suiv.accent);
    // panneau : les deux plaquettes montrent l'amont et l'aval
    const xp = Math.min(W - M * 2.2, Math.max(M * 2.2, W * 0.78));
    ACC.panneau(g, xp, yb(xp) + pw * 0.1, M * 1.05, a, d, 0, [d.prec ? d.prec.accent : d.accent, d.suiv ? d.suiv.accent : d.accent]);
  }

  // --- Couche 5 : les eaux (bief amont, canal aval, bassin) ------------------------------------
  // L'eau arrive du lieu précédent par le bief de gauche (vanne fermée contre le bassin) et repart vers le lieu
  // suivant par le canal d'aval, après l'écluse : les deux portent la teinte du voisin.
  function eaux(g, d, o, G, a) {
    const { W, H, M, CS, T, S, R, nat, k, mg, bx, by, w, y0, lx, lw, xa, xm, yc, hc } = G;
    const teinte = (v, t) => (v ? mel(d.eau[1], v.eau[1], t) : d.eau[1]);
    // bief amont
    if (xm > 2) {
      g.fillStyle = mel(d.berge[0], d.pilier, 0.25);
      g.fillRect(0, yc - M * 0.45, xm, hc + M * 0.9);
      const cm = g.createLinearGradient(0, 0, Math.max(4, xm), 0);
      cm.addColorStop(0, mel(teinte(d.prec, 0.5), '#10303a', 0.16));
      cm.addColorStop(1, mel(d.eau[1], '#10303a', 0.3));
      g.fillStyle = cm;
      g.fillRect(0, yc, xm, hc);
      g.fillStyle = d.pilier;
      g.fillRect(0, yc - k * 0.6, xm, k * 0.6);
      g.fillRect(0, yc + hc, xm, k * 0.6);
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(0, yc - k * 0.6, xm, 1.5);
      g.fillRect(0, yc + hc, xm, 1.5);
      g.strokeStyle = 'rgba(255,255,255,.15)';
      g.lineWidth = 1;
      for (let i = 0; i < xm / 24; i++) {
        const x = a() * xm,
          y = yc + hc * (0.2 + a() * 0.6);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + CS * 0.22, y);
        g.stroke();
      }
    }
    // canal aval : vers le lieu suivant
    if (xa < W) {
      const vs = d.suiv || d,
        hz = (c0, c1) => {
          const q = g.createLinearGradient(xa, 0, W, 0);
          q.addColorStop(0, c0);
          q.addColorStop(1, c1);
          return q;
        };
      g.fillStyle = hz(mel(d.berge[0], d.pilier, 0.25), mel(vs.berge[0], vs.pilier, 0.25));
      g.fillRect(xa, y0 - M * 0.55, W - xa, CS + M * 1.1);
      const ca = g.createLinearGradient(xa, y0, W, y0 + CS);
      ca.addColorStop(0, mel(d.eau[1], '#10303a', 0.18));
      ca.addColorStop(1, mel(teinte(d.suiv, 0.9), '#10303a', 0.24));
      g.fillStyle = ca;
      g.fillRect(xa, y0, W - xa, CS);
      g.fillStyle = hz(d.pilier, vs.pilier);
      g.fillRect(xa, y0 - k * 0.7, W - xa, k * 0.7);
      g.fillRect(xa, y0 + CS, W - xa, k * 0.7);
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(xa, y0 - k * 0.7, W - xa, 1.5);
      g.fillRect(xa, y0 + CS, W - xa, 1.5);
      g.strokeStyle = 'rgba(255,255,255,.14)';
      g.lineWidth = 1;
      for (let i = 0; i < (W - xa) / 30; i++) {
        const x = xa + a() * (W - xa),
          y = y0 + CS * (0.2 + a() * 0.6);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + CS * 0.3, y);
        g.stroke();
      }
    }
    // bassin : rive (margelle ou rive naturelle), puis l'eau
    const bords = (r, col) => {
      g.fillStyle = col;
      rr(g, bx - r * 0.6, by - r * 0.6, w + r * 1.2, w + r * 1.2, r);
      g.fill();
      const pas = CS * 0.42;
      for (let t = 0; t <= w; t += pas) {
        const j = () => r * (0.75 + a() * 0.5);
        ell(g, bx + t, by - r * 0.2, pas * 0.75, j());
        g.fill();
        ell(g, bx + t, by + w + r * 0.2, pas * 0.75, j());
        g.fill();
        ell(g, bx - r * 0.2, by + t, j(), pas * 0.75);
        g.fill();
        if (by + t < y0 - M || by + t > y0 + CS + M) {
          ell(g, bx + w + r * 0.2, by + t, j(), pas * 0.75);
          g.fill();
        }
      }
    };
    const eauG = () => {
      const e = g.createLinearGradient(0, by - mg, 0, by + w + mg);
      e.addColorStop(0, d.eau[0]);
      e.addColorStop(1, d.eau[1]);
      return e;
    };
    if (nat) {
      // berge humide (boue, sable mouillé ou galets), écume, puis l'eau
      bords(mg + M * 0.3, mel(d.berge[1], R === 'roseaux' ? '#5a4a30' : R === 'galet' ? '#8a8577' : '#b59a6a', 0.3));
      bords(mg + M * 0.1, mel(d.eau[0], '#ffffff', R === 'sable' ? 0.55 : R === 'galet' ? 0.34 : 0.2));
      bords(mg, eauG());
    } else {
      // margelle de pierre : blocs alternés, liseré clair, ombre sur le sol
      g.fillStyle = 'rgba(40,40,30,.18)';
      rr(g, bx - k + 2, by - k + 3, w + 2 * k, w + 2 * k, k * 0.5);
      g.fill();
      g.fillStyle = mel(d.pilier, '#3a3a30', 0.2);
      rr(g, bx - k, by - k, w + 2 * k, w + 2 * k, k * 0.5);
      g.fill();
      const bloc = (x, y, ww, hh) => {
        g.fillStyle = mel(d.pilier, a() < 0.5 ? '#ffffff' : '#7a7560', a() * 0.18);
        rr(g, x + 0.6, y + 0.6, ww - 1.2, hh - 1.2, Math.min(ww, hh) * 0.18);
        g.fill();
      };
      for (let x = bx - k; x < bx + w + k - 1; ) {
        const l = Math.min(bx + w + k - x, CS * (0.42 + a() * 0.3));
        bloc(x, by - k, l, k);
        bloc(x, by + w, l, k);
        x += l;
      }
      for (let y = by; y < by + w - 1; ) {
        const l = Math.min(by + w - y, CS * (0.42 + a() * 0.3));
        bloc(bx - k, y, k, l);
        bloc(bx + w, y, k, l);
        y += l;
      }
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(bx - k, by - k, w + 2 * k, 1.5);
      if (R === 'pierre') {
        g.fillStyle = mel(d.herbe, '#2f5a3a', 0.25);
        for (let i = 0; i < 14; i++) {
          const t = a() * w,
            s = a() < 0.5;
          const [x, y] = [
            [bx + t, by - k * 0.1],
            [bx + t, by + w + k * 0.1],
            [bx - k * 0.1, by + t],
            [bx - k * 0.1, by + t],
          ][Math.floor(a() * 4)];
          g.globalAlpha = 0.6;
          ell(g, x, y, k * (s ? 0.7 : 0.45), k * 0.28);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      g.fillStyle = eauG();
      rr(g, bx, by, w, w, CS * 0.05);
      g.fill();
    }
    // eau de l'écluse (sas) : relie le bassin au canal aval
    g.fillStyle = d.eau[1];
    g.fillRect(bx + w - CS * 0.2, y0 + 1, lw + CS * 0.3, CS - 2);

    // détails de l'eau (dans le bassin) : ombre des berges, profondeur, reflets du ciel, vaguelettes
    g.save();
    g.beginPath();
    g.rect(bx - mg, by - mg, w + 2 * mg, w + 2 * mg);
    g.clip();
    const om = g.createLinearGradient(0, by - mg, 0, by + M * 0.5);
    om.addColorStop(0, 'rgba(20,50,45,.24)');
    om.addColorStop(1, 'rgba(20,50,45,0)');
    g.fillStyle = om;
    g.fillRect(bx - mg, by - mg, w + 2 * mg, M * 0.5 + mg);
    const om2 = g.createLinearGradient(bx - mg, 0, bx + M * 0.35, 0);
    om2.addColorStop(0, 'rgba(20,50,45,.14)');
    om2.addColorStop(1, 'rgba(20,50,45,0)');
    g.fillStyle = om2;
    g.fillRect(bx - mg, by - mg, M * 0.35 + mg, w + 2 * mg);
    const pr = g.createRadialGradient(bx + w * 0.55, by + w * 0.6, 0, bx + w * 0.55, by + w * 0.6, w * 0.7);
    pr.addColorStop(0, 'rgba(0,40,60,.1)');
    pr.addColorStop(1, 'rgba(0,40,60,0)');
    g.fillStyle = pr;
    g.fillRect(bx - mg, by - mg, w + 2 * mg, w + 2 * mg);
    g.globalAlpha = 0.09;
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      ell(g, bx + a() * w, by + a() * w, CS * (0.8 + a()), CS * (0.12 + a() * 0.1), -0.08);
      g.fill();
    }
    g.globalAlpha = 0.16;
    g.strokeStyle = d.ecume;
    g.lineWidth = Math.max(1, CS * 0.022);
    for (let i = 0; i < 30; i++) {
      const x = bx + a() * w,
        y = by + a() * w,
        l = CS * (0.2 + a() * 0.3);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + l / 2, y - CS * 0.06, x + l, y);
      g.stroke();
    }
    g.globalAlpha = 1;
    if (d.nen) {
      g.globalAlpha = 0.7;
      const n = 4 + Math.floor(a() * 4);
      for (let i = 0; i < n; i++) {
        const s = Math.floor(a() * 4),
          t = 0.08 + a() * 0.84,
          e = CS * 0.12;
        const [x, y] = [
          [bx + t * w, by + e],
          [bx + t * w, by + w - e],
          [bx + e, by + t * w],
          [bx + e, by + t * w],
        ][s];
        ACC.nenuphar(g, x, y, CS * 0.42, a, d);
      }
      g.globalAlpha = 1;
    }
    g.restore();
    // repères de la grille : très discrets (lisibilité sans cadre)
    g.strokeStyle = 'rgba(255,255,255,.09)';
    g.lineWidth = 1;
    for (let i = 1; i < T; i++) {
      g.beginPath();
      g.moveTo(bx + i * CS, by + 4);
      g.lineTo(bx + i * CS, by + w - 4);
      g.moveTo(bx + 4, by + i * CS);
      g.lineTo(bx + w - 4, by + i * CS);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.2)';
    for (let i = 1; i < T; i++) for (let j = 1; j < T; j++) g.fillRect(bx + i * CS - 1.5, by + j * CS - 1.5, 3, 3);
    // vanne du bief amont : l'eau du lieu précédent entre ici, par-dessus les planches
    if (xm > 2) {
      const vw = Math.max(4, k * 0.9);
      g.fillStyle = 'rgba(30,40,35,.3)';
      g.fillRect(xm - vw * 0.25, yc - k * 0.3, vw + k * 0.5, hc + k * 0.6);
      g.fillStyle = '#7b6240';
      g.fillRect(xm - vw * 0.1, yc - k * 0.15, vw + k * 0.2, hc + k * 0.3);
      g.strokeStyle = 'rgba(50,38,22,.5)';
      g.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(xm - vw * 0.1, yc + (hc * i) / 4);
        g.lineTo(xm + vw * 1.1 + k * 0.1, yc + (hc * i) / 4);
        g.stroke();
      }
      g.fillStyle = 'rgba(255,245,220,.35)';
      g.fillRect(xm - vw * 0.1, yc - k * 0.15, vw + k * 0.2, 1.5);
      g.globalAlpha = 0.3;
      g.fillStyle = d.ecume;
      for (let i = 0; i < 6; i++) {
        const y = yc + hc * (0.1 + a() * 0.8);
        ell(g, bx + CS * (0.04 + a() * 0.2), y, CS * (0.04 + a() * 0.07), CS * 0.035);
        g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  // --- Couche 6 : berges du bassin (ponton, bittes, cordages, anneaux, bouées, bois flotté) ----
  function berges(g, d, o, G, a) {
    const { M, CS, R, k, mg, bx, by, w, y0 } = G;
    if (R === 'quai') {
      const py = by - k - M * 0.5,
        ph2 = M * 0.5;
      g.fillStyle = 'rgba(40,40,30,.2)';
      g.fillRect(bx + 3, py + 4, w, ph2);
      g.fillStyle = '#b48a5a';
      g.fillRect(bx, py, w, ph2);
      g.strokeStyle = 'rgba(80,50,25,.4)';
      g.lineWidth = 1;
      for (let x = bx; x < bx + w; x += M * 0.22) {
        g.beginPath();
        g.moveTo(x, py);
        g.lineTo(x, py + ph2);
        g.stroke();
      }
      g.fillStyle = 'rgba(255,240,210,.35)';
      g.fillRect(bx, py, w, 1.5);
      const bt = [];
      for (let t = 0.12; t < 1; t += 0.25) bt.push([bx + t * w, by - k * 0.5], [bx + t * w, by + w + k * 0.5]);
      for (let t = 0.2; t < 1; t += 0.3) bt.push([bx - k * 0.5, by + t * w]);
      g.strokeStyle = '#b89a6a';
      g.lineWidth = Math.max(1, M * 0.05);
      for (let i = 0; i + 2 < bt.length; i += 2) {
        const [x1, y1] = bt[i],
          [x2, y2] = bt[i + 2];
        if (y1 !== y2) continue;
        g.beginPath();
        g.moveTo(x1, y1);
        g.quadraticCurveTo((x1 + x2) / 2, y1 + k * 0.35, x2, y2);
        g.stroke();
      }
      bt.forEach(([x, y]) => ACC.bitte(g, x, y, M, a, d));
      for (let t = 0.35; t < 1; t += 0.3) {
        g.fillStyle = '#2f3436';
        rr(g, bx - k * 0.45, by + t * w - M * 0.18, k * 0.5, M * 0.36, k * 0.2);
        g.fill();
      }
    } else if (R === 'pierre') {
      g.strokeStyle = '#4d5458';
      g.lineWidth = Math.max(1, M * 0.05);
      for (let t = 0.2; t < 1; t += 0.3)
        for (const [x, y] of [
          [bx + t * w, by - k * 0.5],
          [bx + t * w, by + w + k * 0.5],
        ]) {
          ell(g, x, y, M * 0.09, M * 0.07);
          g.stroke();
        }
    } else if (R === 'sable') {
      const yb = by + w + mg * 0.55;
      g.strokeStyle = 'rgba(250,245,230,.8)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(bx, yb);
      for (let x = bx; x <= bx + w; x += CS * 0.5) g.quadraticCurveTo(x + CS * 0.25, yb + 2, x + CS * 0.5, yb);
      g.stroke();
      for (let x = bx + CS * 0.25; x < bx + w; x += CS * 0.5) {
        g.fillStyle = (x / CS) % 1 < 0.5 ? d.accent : '#fbf3df';
        ell(g, x, yb, mg * 0.28, mg * 0.22);
        g.fill();
      }
    } else if (R === 'galet') {
      // grève : galets le long de la rive et deux bois flottés échoués
      for (let i = 0, n = 10 + Math.floor(a() * 6); i < n; i++) {
        const s = Math.floor(a() * 3),
          t = 0.04 + a() * 0.92;
        const [x, y] = [
          [bx + t * w, by - mg - M * 0.1],
          [bx + t * w, by + w + mg + M * 0.12],
          [bx - mg - M * 0.12, by + t * w],
        ][s];
        ACC.galets(g, x, y, M * 0.6, a, d);
      }
      for (let i = 0; i < 2; i++) {
        const t = 0.2 + a() * 0.6,
          x = i ? bx + t * w : bx - mg - M * 0.2,
          y = i ? by + w + mg + M * 0.2 : by + t * w,
          l = M * (0.5 + a() * 0.4),
          an = i ? 0.12 : 1.5;
        g.save();
        g.translate(x, y);
        g.rotate(an + (a() - 0.5) * 0.3);
        ombreSol(g, 2, M * 0.07, l * 0.52, M * 0.05);
        g.fillStyle = '#a89377';
        rr(g, -l / 2, -M * 0.045, l, M * 0.09, M * 0.045);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.3)';
        g.fillRect(-l / 2, -M * 0.045, l, 1.2);
        g.restore();
      }
    }
  }

  // --- Couche 7 : écluse (murs du sas, poutres d'équilibre, anneaux) ---------------------------
  function ecluse(g, d, o, G, a) {
    const { M, CS, bx, by, w, y0, lx, lw } = G;
    const mur = (y, hh) => {
      g.fillStyle = 'rgba(40,40,30,.2)';
      rr(g, lx + 2, y + 3, lw, hh, M * 0.2);
      g.fill();
      g.fillStyle = mel(d.pilier, '#3a3a30', 0.15);
      rr(g, lx, y, lw, hh, M * 0.2);
      g.fill();
      for (let i = 0; i < 3; i++) {
        g.fillStyle = mel(d.pilier, i % 2 ? '#ffffff' : '#7a7560', 0.1);
        rr(g, lx + (lw / 3) * i + 0.8, y + 0.8, lw / 3 - 1.6, hh - 1.6, M * 0.08);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(lx + M * 0.1, y + 1, lw - M * 0.2, 1.5);
    };
    mur(y0 - M * 0.95, M * 0.95 + 2);
    mur(y0 + CS - 2, M * 0.95 + 2);
    const gx = bx + w + M * 0.35;
    g.lineCap = 'round';
    for (const [yy, s] of [
      [y0 - M * 0.12, -1],
      [y0 + CS + M * 0.12, 1],
    ]) {
      g.strokeStyle = 'rgba(40,30,20,.25)';
      g.lineWidth = M * 0.16;
      g.beginPath();
      g.moveTo(gx + 2, yy + 3);
      g.lineTo(gx + M * 1.05 + 2, yy + s * M * 0.6 + 3);
      g.stroke();
      g.strokeStyle = '#8f6c45';
      g.lineWidth = M * 0.13;
      g.beginPath();
      g.moveTo(gx, yy);
      g.lineTo(gx + M * 1.05, yy + s * M * 0.6);
      g.stroke();
      g.fillStyle = '#39454a';
      ell(g, gx, yy, M * 0.08, M * 0.08);
      g.fill();
    }
  }

  // --- Couche 8 : accessoires (berges du bassin, bords du chemin, sol libre, roseaux de devant) -
  function accessoires(g, d, o, G, a) {
    const { W, H, M, S, R, yg, yh, bx, by, w, CS, marge, pw, yp, libre, libreBord, xa, ui } = G;
    // un objet ne doit jamais être coupé par le bas de l'écran ni caché derrière les boutons :
    // sous le plateau, seules les touches plates (galets, fleurs, coquillages, cordages) sont posées.
    const PLAT = ['galets', 'fleurs', 'coquillage', 'cordage'];
    const placeOk = (x, y, u, q) =>
      y + u * 0.42 < H && !(x > ui.x0 && x < ui.x1 && y > ui.y && y < ui.y2 && PLAT.indexOf(q) < 0);
    const SOL = ['lanterne', 'cabane', 'phare', 'ruine', 'rocherMousse', 'pin'],
      choixSol = d.acc.filter((x) => SOL.includes(x)).concat(['arbre'], SOLS[R] || []),
      choixBord = (BORD[R] || []).concat(d.acc.filter((x) => x === 'barque' || x === 'bouee' || x === 'lanterne'));
    // après l'écluse, le sol libre se peuple déjà des objets du lieu suivant (à ses couleurs)
    const ds = lieuAval(d),
      choixSolS = ds && ds.acc.filter((x) => SOL.includes(x)).concat(['arbre'], SOLS[ds.rive] || []);
    let choix = choixBord;
    const pose = [],
      MAX = { phare: 1, cabane: 2, ruine: 3, lanterne: 4, barque: 2, banc: 2, souche: 3, barriere: 4, pin: 8, arbre: 8, cordage: 3, tonneau: 4, caisse: 4 },
      nb = {};
    const tente = (n, zone, u0, place) => {
      const ok0 = place || libre;
      for (let i = 0, ok = 0; i < n * 7 && ok < n; i++) {
        const [x, y] = zone(),
          u = u0 * (0.85 + (0.35 * (y - yh)) / Math.max(1, H - yh)),
          av = ds && choix === choixSol && x > G.xs + G.tw * 0.35,
          ch = av ? choixSolS : choix,
          q = ch[Math.floor(a() * ch.length)];
        if (!q || (nb[q] || 0) >= (MAX[q] || 99)) continue;
        if (x < -u || x > W + u || y < yg) continue;
        if (!placeOk(x, y, u, q) || !ok0(x, y, u * 0.5)) continue;
        if (pose.some((p) => Math.hypot(p.x - x, p.y - y) < (p.u + u) * 0.55)) continue;
        pose.push({ x, y, u, k: q, d: av ? ds : d });
        nb[q] = (nb[q] || 0) + 1;
        ok++;
      }
    };
    // berges : bandes de largeur M autour du bassin (y compris sur petit écran)
    const bande = M * 0.62;
    tente(3, () => [bx + a() * w, by + w + marge + bande * (0.3 + a() * 0.4)], M * 0.85);
    tente(2, () => [bx - marge - bande * (0.3 + a() * 0.4), by + a() * w], M * 0.85);
    // bords du chemin : mobilier qui longe le chemin de halage (bancs, barrières, buissons)
    if (yp) {
      choix = ['banc', 'barriere', 'buisson', 'fleurs'].concat(SOLS[R] || []);
      tente(Math.max(2, Math.min(7, W / (M * 5))), () => {
        const x = M + a() * (W - 2 * M),
          h = a() < 0.5;
        return [x, vague(x, yp, G) + (h ? -pw * 0.34 : pw * 1.4)];
      }, M * 0.75, libreBord);
    }
    // sol libre autour : côtés, devant, derrière, et au-delà de l'écluse
    choix = choixSol;
    const aire = Math.max(0, W * (H - yg) - (S + M) * (S + M));
    const cible = Math.max(4, Math.min(46, aire / (M * M * 6.5)));
    tente(cible, () => [a() * W, yg + a() * (H - yg)], M * 1.05);
    // une passe de plus dans les coins souvent vides : au-dessus du bassin et à droite de l'écluse
    if (by - marge - yg > M * 0.8) tente(Math.max(2, Math.min(10, W / (M * 3.5))), () => [a() * W, yg + a() * (by - marge - yg)], M * 0.8);
    if (W - xa > M * 1.5) tente(Math.max(2, Math.min(8, (W - xa) / (M * 1.4))), () => [xa + a() * (W - xa), yg + a() * (H - yg)], M * 0.9);
    // du fond vers l'avant, et jamais sur l'eau ni sur le chemin
    pose.sort((p, q) => p.y - q.y);
    for (const p of pose) {
      g.save();
      ACC[p.k](g, p.x, p.y, p.u, a, p.d, 1);
      g.restore();
    }
    // roseaux au bord de l'eau (rives naturelles) : devant tout, penchés vers l'eau sans couvrir les cases
    if (R === 'roseaux')
      for (let i = 0; i < 9; i++) {
        const s = Math.floor(a() * 3),
          t = 0.05 + a() * 0.9,
          mg = G.mg;
        const [x, y] = [
          [bx + t * w, by - mg - M * 0.08],
          [bx - mg - M * 0.1, by + t * w],
          [bx + t * w, by + w + mg + M * 0.42],
        ][s];
        g.save();
        ACC.roseaux(g, x, y, M * (s === 2 ? 0.55 : 0.8), a, d);
        g.restore();
      }
    // fougères au ras de l'eau (ruisseau, lac) : même rôle que les roseaux
    if (R === 'galet')
      for (let i = 0; i < 7; i++) {
        const s = Math.floor(a() * 3),
          t = 0.06 + a() * 0.88,
          mg = G.mg;
        const [x, y] = [
          [bx + t * w, by - mg - M * 0.1],
          [bx - mg - M * 0.12, by + t * w],
          [bx + t * w, by + w + mg + M * 0.4],
        ][s];
        g.save();
        ACC.fougere(g, x, y, M * (s === 2 ? 0.6 : 0.78), a, d);
        g.restore();
      }
  }

  // Couches du fond, dans l'ordre de dessin. Chaque couche a sa propre graine (graine du décor + son rang) :
  // on peut en redessiner une seule sans décaler le hasard des autres.
  const COUCHES = [
    { id: 'ciel', nom: 'Ciel', f: ciel },
    { id: 'lointain', nom: 'Lointain', f: lointain },
    { id: 'sol', nom: 'Sol', f: sol },
    { id: 'chemin', nom: 'Chemin', f: chemin },
    { id: 'eaux', nom: 'Eaux', f: eaux },
    { id: 'berges', nom: 'Berges', f: berges },
    { id: 'ecluse', nom: 'Écluse', f: ecluse },
    { id: 'accessoires', nom: 'Accessoires', f: accessoires },
  ];
  const grainesCouche = (d, i) => (d.graine + (i + 1) * 0x9e3779b1) >>> 0;

  // Scène complète, dessinée UNE fois par décor et par taille d'écran. creer(w, h) → [canvas, contexte].
  // ids = couches à dessiner (par défaut toutes) ; renvoie le canvas.
  function dessiner(creer, d, o, ids) {
    const W = o.W || o.S,
      H = o.H || o.S,
      [c, g] = creer(W, H),
      G = geo(d, o);
    COUCHES.forEach((cc, i) => {
      if (ids && ids.indexOf(cc.id) < 0) return;
      g.save();
      cc.f(g, d, o, G, alea(grainesCouche(d, i)));
      g.restore();
      if (cc.id === 'sol') aval(creer, g, d, o, G, ids);
    });
    return c;
  }
  // Lieu suivant tel qu'il se dessine dans la zone aval (ni voisins, graine à lui)
  const lieuAval = (d) => (d.suiv && d.suiv.id !== d.id ? { ...d.suiv, prec: null, suiv: null, graine: (d.graine ^ 0x5bd1e995) >>> 0 } : null);
  // L'aval ANNONCE le lieu suivant : ciel, lointain et sol de ce lieu, dessinés à part puis fondus par-dessus ceux
  // d'ici, à partir de l'écluse pour le sol (xs) et des 60 % de l'écran pour le ciel et l'horizon (visible même en portrait).
  function aval(creer, g, d, o, G, ids) {
    const ds = lieuAval(d);
    if (!ds) return;
    const { W, H, xs, tw, yg } = G,
      xh = Math.min(xs, W * 0.6),
      G2 = geo(ds, o),
      [c, g2] = creer(W, H),
      [m, gm] = creer(W, H);
    COUCHES.forEach((cc, i) => {
      if (i > 2 || (ids && ids.indexOf(cc.id) < 0)) return;
      g2.save();
      cc.f(g2, ds, o, G2, alea(grainesCouche(ds, i)));
      g2.restore();
    });
    const bande = (x0, x1, y0, y1) => {
      const q = gm.createLinearGradient(x0, 0, x1, 0);
      q.addColorStop(0, 'rgba(0,0,0,0)');
      q.addColorStop(1, '#000');
      gm.fillStyle = q;
      gm.fillRect(0, y0, W, y1 - y0);
    };
    bande(xh, Math.min(W, xh + Math.max(tw, W * 0.3)), 0, yg);
    xs < W && bande(xs, Math.min(W + 1, xs + tw), yg, H);
    g2.globalCompositeOperation = 'destination-in';
    g2.drawImage(m, 0, 0, W, H);
    g.drawImage(c, 0, 0, W, H);
  }

  // --- Voyage d'un ponton à l'autre (transition « Niveau suivant », dessinée par jeu.js) ----------------------
  // Bande du lointain qui défile pendant le voyage : collines, motif du lieu de départ (d0) puis de celui d'arrivée (d1),
  // et la rive d'en face (berge, roseaux, galets, quai ou sable selon le lieu). o = { W, M, yh, lg } : largeur de l'écran,
  // unité, horizon (haut de l'eau), longueur de la bande. Le passage d'un lieu à l'autre se fait en x = o.xb, dans une brume.
  function voyageFond(creer, d0, d1, o) {
    const { W, M, yh } = o,
      lg = Math.max(W, o.lg),
      H = yh + M * 0.55,
      xb = o.xb == null ? lg / 2 : o.xb,
      [c, g] = creer(lg, H),
      a = alea((d0.graine ^ (d1.graine * 3)) >>> 0),
      G = { W: lg, H, M, yh: yh - M * 0.12 };
    const hz = (f) => {
      const q = g.createLinearGradient(xb - W * 0.3, 0, xb + W * 0.3, 0);
      q.addColorStop(0, f(d0));
      q.addColorStop(1, f(d1));
      return q;
    };
    // rive d'en face (plus bas) : rien du lointain ne descend sous elle
    const yr = yh - M * 0.14,
      hr = M * 0.2;
    g.save();
    g.beginPath();
    g.rect(0, 0, lg, yr);
    g.clip();
    // collines douces (couleur qui passe d'un lieu à l'autre)
    const ph = a() * 6;
    g.fillStyle = hz((d) => mel(d.herbe, d.ciel[1], 0.55));
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= lg + 24; x += 24)
      g.lineTo(x, G.yh - M * 0.9 * (0.55 + 0.45 * Math.sin(x * 0.006 + ph)) * (0.75 + 0.25 * Math.sin(x * 0.021 + ph * 2)));
    g.lineTo(lg + 24, H);
    g.fill();
    // motif de chaque lieu, puis une brume au passage de l'un à l'autre
    fabMotif(g, d0, G, a)(d0.loin, 0, xb, 0, d0);
    fabMotif(g, d1, G, a)(d1.loin, xb, lg, 0, d1);
    const b = mel(d0.ciel[1], d1.ciel[1], 0.5),
      lb = W * 0.3,
      q = g.createLinearGradient(xb - lb, 0, xb + lb, 0);
    q.addColorStop(0, b + '00');
    q.addColorStop(0.5, b + (d0.id === d1.id ? '00' : 'f0'));
    q.addColorStop(1, b + '00');
    g.fillStyle = q;
    g.fillRect(xb - lb, 0, 2 * lb, G.yh + M * 0.1);
    g.restore();
    // rive d'en face : bande de berge et ses détails, propres à chaque lieu
    g.fillStyle = hz((d) => d.berge[1]);
    g.fillRect(0, yr - hr * 0.5, lg, hr);
    g.fillStyle = hz((d) => d.berge[0]);
    g.fillRect(0, yr - hr * 0.5, lg, hr * 0.45);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect(0, yr - hr * 0.5, lg, 1);
    g.fillStyle = 'rgba(20,50,60,.16)';
    g.fillRect(0, yr + hr * 0.5, lg, Math.max(1.5, M * 0.05)); // ombre portée sur l'eau
    for (const [d, x0, x1] of [
      [d0, 0, xb],
      [d1, xb, lg],
    ]) {
      const R = d.rive;
      for (let x = x0 + a() * M; x < x1; x += M * (0.35 + a() * 0.5)) {
        if (R === 'roseaux' || R === 'galet') {
          if (a() < 0.35) continue;
          g.save();
          R === 'roseaux' ? ACC.roseaux(g, x, yr - hr * 0.1, M * 0.5, a, d) : ACC.galets(g, x, yr, M * 0.45, a, d);
          g.restore();
        } else if (R === 'quai') {
          g.fillStyle = mel(d.pilier, '#5a4a36', 0.45);
          g.fillRect(x, yr - hr * 0.5, M * 0.08, hr * 1.25);
          a() < 0.3 && (ACC.bouee(g, x + M * 0.2, yr + hr * 0.1, M * 0.38, a, d), g.setLineDash([]));
        } else if (R === 'pierre') {
          g.fillStyle = 'rgba(70,60,40,.16)';
          g.fillRect(x, yr - hr * 0.5, 1, hr);
        } else if (R === 'sable' && a() < 0.35) {
          g.fillStyle = 'rgba(255,255,255,.55)';
          ell(g, x, yr + hr * 0.45, M * (0.2 + a() * 0.3), M * 0.03);
          g.fill();
        }
      }
    }
    return c;
  }
  // Ce qui flotte sur l'eau d'un lieu pendant le voyage : nénuphars, bouées, feuilles d'automne (liste de types)
  const flottants = (d) =>
    [].concat(d.nen ? ['nenuphar', 'nenuphar'] : [], d.acc.includes('bouee') ? ['bouee'] : [], /automne|roseliere/.test(d.id) ? ['feuille', 'feuille'] : []);
  function flottant(g, k, x, y, u, a, d) {
    g.save();
    if (k === 'feuille') {
      g.translate(x, y);
      g.rotate(a() * 6.28);
      g.fillStyle = 'rgba(20,50,60,.15)';
      ell(g, u * 0.04, u * 0.05, u * 0.18, u * 0.09);
      g.fill();
      g.fillStyle = mel(d.accent, ['#c9662f', '#e0a24f', '#b8483a'][Math.floor(a() * 3)], 0.5);
      ell(g, 0, 0, u * 0.18, u * 0.09);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-u * 0.15, 0);
      g.lineTo(u * 0.15, 0);
      g.stroke();
    } else {
      g.fillStyle = 'rgba(20,50,60,.15)';
      ell(g, x + u * 0.05, y + u * 0.07, u * 0.33, u * 0.2);
      g.fill();
      ACC[k](g, x, y, u, a, d);
    }
    g.restore();
  }

  const API = { PALIER, DECORS, K, nombre: K, palier, decor, dessiner, tour, COUCHES, geo, CHAINE, etape, RIVE, BORD, SOLS, voyageFond, flottants, flottant, alea, mel };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else racine.CanalDecors = API;
})(this);
