// Bouchons au ponton (id « canal ») : décors. Un décor = palette (ciel, eau, berges) + accessoires tirés au hasard avec une graine
// + couleur musicale (utilisée à l'étape musique). Un palier = 5 niveaux dans le même décor ; les décors tournent sans jamais
// se répéter deux fois de suite. Le décor ne touche JAMAIS la logique du jeu : aucun lien avec niveaux.js.
// Pour enrichir : ajouter une entrée dans DECORS (palette + liste d'accessoires), sans nouveau code de dessin.
// Utilisable dans la page (window.CanalDecors) et sous Node (scripts/verifier-decors.js).
(function (racine) {
  'use strict';
  const PALIER = 5; // niveaux par palier

  // ciel [haut, bas], eau [haut, bas], ecume, berge [clair, ombre], herbe, rocher [clair, sombre], pilier, accent (lanternes/toits)
  // acc = accessoires possibles (le décor en tire 5 à 8 selon la graine du palier) ; nen = nénuphars sur l'eau (0 à 1)
  // mu = couleur musicale : tonique (demi-tons au-dessus du la), mode, et mélange cordes / harpe / piano / nappe (0 à 1)
  const DECORS = [
    { id: 'port', nom: 'Le port', ciel: ['#cfe6ee', '#f1ead2'], eau: ['#7cc4c0', '#4f9fae'], ecume: '#eaf7f4', berge: ['#f1e8cf', '#d8c9a0'], herbe: '#a9c79a', roc: ['#a9bdb6', '#6d8782'], pilier: '#cdbf96', accent: '#e7a96b',
      acc: ['bouee', 'lanterne', 'barque', 'phare', 'cabane', 'pont'], nen: 0, mu: { ton: 0, mode: 'maj', cordes: 0.9, harpe: 0.3, piano: 0.5, nappe: 0.6 } },
    { id: 'marais', nom: 'Le marais', ciel: ['#d7e6d6', '#eef0d8'], eau: ['#6fb39a', '#4a8f86'], ecume: '#e3f1e2', berge: ['#e6e2c0', '#c3bf90'], herbe: '#8fb686', roc: ['#9fb59a', '#667f68'], pilier: '#c2bb8e', accent: '#d9a85c',
      acc: ['roseaux', 'roseaux', 'rocherMousse', 'nenuphar', 'barque', 'lanterne'], nen: 1, mu: { ton: 3, mode: 'min', cordes: 0.3, harpe: 0.9, piano: 0.3, nappe: 0.8 } },
    { id: 'lagune', nom: 'La lagune', ciel: ['#c8ecf0', '#f6f0d6'], eau: ['#74d0c9', '#3fa7ba'], ecume: '#f2fbf8', berge: ['#f6ecce', '#dccd9f'], herbe: '#b5d6a0', roc: ['#b4c9c2', '#789590'], pilier: '#d6c89c', accent: '#f0a98a',
      acc: ['bouee', 'barque', 'roseaux', 'cabane', 'phare', 'nenuphar'], nen: 1, mu: { ton: 5, mode: 'maj', cordes: 0.4, harpe: 0.8, piano: 0.4, nappe: 0.7 } },
    { id: 'crepuscule', nom: 'Le canal au crépuscule', ciel: ['#e7c9b4', '#f0dcc0'], eau: ['#6aa5b5', '#3f7b95'], ecume: '#f3e6d6', berge: ['#eadcc0', '#c9b58d'], herbe: '#a6b88c', roc: ['#a3a9a6', '#6a7676'], pilier: '#c8b48a', accent: '#f2b25c',
      acc: ['lanterne', 'lanterne', 'pont', 'barque', 'cabane', 'bouee'], nen: 0, mu: { ton: 2, mode: 'min', cordes: 0.8, harpe: 0.4, piano: 0.7, nappe: 0.5 } },
    { id: 'ruines', nom: 'Les ruines englouties', ciel: ['#d3dfe0', '#ece6cf'], eau: ['#78b7b3', '#4c8c95'], ecume: '#e6f0ec', berge: ['#ece3cb', '#c8bd9a'], herbe: '#9fbd93', roc: ['#aab7b0', '#6f827e'], pilier: '#bfb48e', accent: '#c9a96a',
      acc: ['ruine', 'ruine', 'rocherMousse', 'roseaux', 'pont', 'lanterne'], nen: 1, mu: { ton: 7, mode: 'min', cordes: 0.6, harpe: 0.5, piano: 0.8, nappe: 0.9 } },
    { id: 'etang', nom: 'L’étang aux nénuphars', ciel: ['#dcebe0', '#f3efd5'], eau: ['#6cbaa8', '#4a9690'], ecume: '#e9f5ea', berge: ['#eee6c6', '#cfc496'], herbe: '#93c08a', roc: ['#a5bda6', '#6a876f'], pilier: '#c9c092', accent: '#e59a9a',
      acc: ['nenuphar', 'nenuphar', 'roseaux', 'rocherMousse', 'pont', 'barque'], nen: 1, mu: { ton: 4, mode: 'maj', cordes: 0.3, harpe: 0.9, piano: 0.5, nappe: 0.6 } },
    { id: 'phare', nom: 'Le phare de la baie', ciel: ['#bfe0ee', '#eef0e0'], eau: ['#6bb6cf', '#3b8aae'], ecume: '#eef8fa', berge: ['#f3ead0', '#d6c8a0'], herbe: '#a8c898', roc: ['#adbfc0', '#71868a'], pilier: '#d2c49a', accent: '#e8838a',
      acc: ['phare', 'phare', 'bouee', 'bouee', 'barque', 'rocherMousse'], nen: 0, mu: { ton: 0, mode: 'maj', cordes: 0.8, harpe: 0.3, piano: 0.6, nappe: 0.7 } },
    { id: 'cabanes', nom: 'Le village de cabanes', ciel: ['#d6e4ea', '#f2e8cd'], eau: ['#74b9bd', '#4b8fa0'], ecume: '#ecf5f0', berge: ['#efe2c2', '#cdb98d'], herbe: '#a2c08f', roc: ['#aab9b0', '#6e847d'], pilier: '#c7b68a', accent: '#d98f6a',
      acc: ['cabane', 'cabane', 'pont', 'barque', 'lanterne', 'bouee'], nen: 0, mu: { ton: 9, mode: 'maj', cordes: 0.6, harpe: 0.5, piano: 0.7, nappe: 0.4 } },
    { id: 'roseliere', nom: 'La roselière dorée', ciel: ['#efe3c4', '#f6ecd0'], eau: ['#7bb9aa', '#559287'], ecume: '#f1f1de', berge: ['#f0e3b8', '#d2bf84'], herbe: '#c0bd7c', roc: ['#b3b49b', '#7a7d68'], pilier: '#cfbd86', accent: '#e0a24f',
      acc: ['roseaux', 'roseaux', 'roseaux', 'barque', 'lanterne', 'rocherMousse'], nen: 0, mu: { ton: 10, mode: 'min', cordes: 0.5, harpe: 0.7, piano: 0.4, nappe: 0.8 } },
    { id: 'lune', nom: 'La crique lunaire', ciel: ['#a9c3d8', '#d5dfe4'], eau: ['#5f9fb8', '#3a6f95'], ecume: '#dbe9ee', berge: ['#dcdcc8', '#b3b4a0'], herbe: '#8fae9a', roc: ['#9aa9ae', '#62767e'], pilier: '#b4b49c', accent: '#f1dc8e',
      acc: ['lanterne', 'lanterne', 'bouee', 'ruine', 'roseaux', 'barque'], nen: 1, mu: { ton: 1, mode: 'min', cordes: 0.5, harpe: 0.6, piano: 0.9, nappe: 0.9 } },
    { id: 'jardin', nom: 'Le jardin d’eau', ciel: ['#d4ebe2', '#f4f0d8'], eau: ['#72c2b0', '#46998f'], ecume: '#eaf6ee', berge: ['#f2ebcc', '#d3c99b'], herbe: '#9ccb8f', roc: ['#abc4b0', '#6d8c78'], pilier: '#cdc395', accent: '#e8a0b4',
      acc: ['pont', 'pont', 'nenuphar', 'lanterne', 'rocherMousse', 'roseaux'], nen: 1, mu: { ton: 7, mode: 'maj', cordes: 0.4, harpe: 0.8, piano: 0.6, nappe: 0.6 } },
    { id: 'automne', nom: 'La brume d’automne', ciel: ['#e3d6c4', '#efe4cd'], eau: ['#79aeb0', '#4f8590'], ecume: '#efe9dc', berge: ['#ecdcb6', '#c9b07f'], herbe: '#c0ae78', roc: ['#aea99a', '#756f66'], pilier: '#c6ae80', accent: '#d9855a',
      acc: ['cabane', 'lanterne', 'barque', 'roseaux', 'ruine', 'rocherMousse'], nen: 0, mu: { ton: 5, mode: 'min', cordes: 0.7, harpe: 0.5, piano: 0.6, nappe: 0.7 } },
  ];
  // Type de rive du lieu (bords du bassin) : quai (margelle, ponton, bittes, cordages), pierre (murets moussus, anneaux),
  // roseaux (rive naturelle, boue, roseaux, piquets), sable (plage, écume, ligne de bouées)
  const RIVE = { port: 'quai', phare: 'quai', cabanes: 'quai', marais: 'roseaux', roseliere: 'roseaux', etang: 'roseaux', automne: 'roseaux', lagune: 'sable', lune: 'sable', ruines: 'pierre', jardin: 'pierre', crepuscule: 'pierre' };
  DECORS.forEach((d) => (d.rive = d.rive || RIVE[d.id] || 'pierre'));
  const K = DECORS.length;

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
  // Ordre des décors pour le tour r : permutation fixée par la graine du tour ; le premier du tour n'est jamais
  // le dernier du tour précédent (on l'échange avec le suivant).
  const TOURS = new Map();
  function tour(r) {
    if (TOURS.has(r)) return TOURS.get(r);
    const a = alea(0x5ca1ab1e + r * 7919),
      p = DECORS.map((_, i) => i);
    for (let i = K - 1; i > 0; i--) {
      const j = Math.floor(a() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    if (r > 0 && p[0] === tour(r - 1)[K - 1]) [p[0], p[1]] = [p[1], p[0]];
    TOURS.size > 64 && TOURS.clear();
    TOURS.set(r, p);
    return p;
  }
  const palier = (n) => Math.floor((Math.max(1, Math.floor(n)) - 1) / PALIER);
  function decor(n) {
    const p = palier(n),
      i = tour(Math.floor(p / K))[p % K],
      d = DECORS[i];
    return { index: i, palier: p, graine: (p * 2654435761 + i * 40503) >>> 0, ...d };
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

  // Ce que chaque type de rive pose sur ses berges et autour du bassin (en plus des accessoires du décor)
  const BORD = {
    quai: ['tonneau', 'caisse', 'cordage', 'lanterne', 'bouee'],
    pierre: ['lanterne', 'rocherMousse', 'arbre', 'ruine'],
    roseaux: ['roseaux', 'roseaux', 'piquet', 'arbre', 'rocherMousse'],
    sable: ['coquillage', 'bouee', 'barque', 'coquillage'],
  };

  // Scène complète, dessinée UNE fois par décor et par taille d'écran : ciel, lointain, sol, bassin, berges, écluse,
  // accessoires. Le plateau est l'eau du bassin : ses bords sont les berges du lieu, l'écluse est un ouvrage de pierre.
  // o = { S, M, CS, T, LIGNE, W, H, OX, OY } : (OX, OY) = coin du plateau dans la scène (W × H) ; renvoie le canvas.
  function dessiner(creer, d, o) {
    const { S, M, CS, T, LIGNE } = o,
      W = o.W || S,
      H = o.H || S,
      OX = o.OX || 0,
      OY = o.OY || 0,
      [c, g] = creer(W, H),
      w = CS * T,
      bx = OX + M,
      by = OY + M,
      y0 = by + LIGNE * CS,
      a = alea(d.graine),
      R = d.rive || 'pierre',
      nat = R === 'roseaux' || R === 'sable',
      k = M * 0.32, // margelle
      mg = nat ? M * 0.26 : 0, // eau visible au-delà de la grille (rive naturelle)
      lx = bx + w - CS * 0.08, // murs de l'écluse
      lw = M * 1.6,
      yh = Math.max(H * 0.05, OY - Math.max(M * 0.6, OY * 0.4)); // ligne d'horizon

    // 1. Ciel et nuages
    const ci = g.createLinearGradient(0, 0, 0, yh + M);
    ci.addColorStop(0, mel(d.ciel[0], '#5f8fb0', 0.12));
    ci.addColorStop(1, d.ciel[1]);
    g.fillStyle = ci;
    g.fillRect(0, 0, W, yh + M);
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

    // 2. Lointain : collines, puis selon le lieu la mer, des toits, une rangée d'arbres ou des tours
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
    if (R === 'quai' || R === 'sable') {
      const me = g.createLinearGradient(0, yh - 2, 0, yh + M * 0.45);
      me.addColorStop(0, mel(d.eau[0], d.ciel[1], 0.45));
      me.addColorStop(1, mel(d.eau[0], d.ciel[1], 0.15));
      g.fillStyle = me;
      g.fillRect(0, yh - 2, W, M * 0.5);
      g.fillStyle = 'rgba(255,255,255,.45)';
      for (let i = 0; i < W / 30; i++) g.fillRect(a() * W, yh + a() * M * 0.4, M * (0.1 + a() * 0.3), 1);
      if (R === 'quai')
        for (let x = a() * 40, i = 0; x < W; x += M * (0.5 + a() * 0.9), i++) {
          if (a() < 0.45) continue;
          const hh = M * (0.25 + a() * 0.35),
            ww = M * (0.3 + a() * 0.3),
            yb = yh + M * 0.05;
          g.fillStyle = mel(d.berge[1], d.ciel[1], 0.35);
          g.fillRect(x, yb - hh, ww, hh);
          g.fillStyle = mel(d.accent, d.ciel[1], 0.4);
          g.beginPath();
          g.moveTo(x - 2, yb - hh);
          g.lineTo(x + ww / 2, yb - hh - ww * 0.45);
          g.lineTo(x + ww + 2, yb - hh);
          g.fill();
        }
    } else {
      const cb = mel(d.herbe, '#2c4a3a', R === 'roseaux' ? 0.3 : 0.15);
      g.fillStyle = mel(cb, d.ciel[1], 0.35);
      for (let x = -10; x < W + 20; x += M * (0.3 + a() * 0.25)) {
        const r = M * (0.25 + a() * 0.25);
        ell(g, x, yh + M * 0.15 - r * 0.6, r, r * 0.85);
        g.fill();
      }
      if (R === 'pierre')
        for (let i = 0; i < 2; i++) {
          const x = W * (0.15 + a() * 0.7),
            hh = M * (0.7 + a() * 0.5);
          g.fillStyle = mel(d.pilier, d.ciel[1], 0.4);
          g.fillRect(x, yh - hh, M * 0.32, hh + M * 0.2);
          g.fillRect(x - M * 0.05, yh - hh - M * 0.08, M * 0.42, M * 0.12);
        }
    }

    // 3. Sol (herbe, sable ou pavés selon le lieu), avec une ombre douce sous l'horizon
    const yg = yh + (R === 'quai' || R === 'sable' ? M * 0.42 : M * 0.12);
    const tSol = R === 'roseaux' ? 0.4 : R === 'pierre' ? 0.25 : R === 'sable' ? 0 : 0.08;
    const so = g.createLinearGradient(0, yg, 0, H);
    so.addColorStop(0, mel(mel(d.berge[0], d.herbe, tSol), d.ciel[1], 0.15));
    so.addColorStop(0.35, mel(d.berge[0], d.herbe, tSol));
    so.addColorStop(1, mel(d.berge[1], d.herbe, tSol * 0.8));
    g.fillStyle = so;
    g.fillRect(0, yg, W, H - yg);

    // zones à garder libres (bassin et canal) pour les textures et les accessoires
    const marge = nat ? mg + M * 0.3 : k + M * 0.08;
    const libre = (x, y, r) =>
      !(x > bx - marge - r && x < bx + w + marge + r && y > by - marge - r && y < by + w + marge + r) &&
      !(x > bx + w - r && y > y0 - M * 1.05 - r && y < y0 + CS + M * 1.05 + r) &&
      y > yg + r * 0.5;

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
    // touffes, cailloux, coquillages : texture légère du sol
    const nbT = Math.min(380, ((W * (H - yg)) / (M * M)) * 0.6);
    for (let i = 0; i < nbT; i++) {
      const x = a() * W,
        y = yg + a() * (H - yg);
      if (!libre(x, y, M * 0.1)) continue;
      const s = M * (0.08 + a() * 0.1) * (0.7 + (0.5 * (y - yg)) / Math.max(1, H - yg));
      if (R === 'sable' || (R === 'quai' && a() < 0.6)) {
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

    // 4. Canal aval (après l'écluse, jusqu'au bord de l'écran) : eau plus basse, bords de pierre, chemin de halage
    const xa = lx + lw * 0.6;
    if (xa < W) {
      g.fillStyle = mel(d.berge[0], d.pilier, 0.25);
      g.fillRect(xa, y0 - M * 0.55, W - xa, CS + M * 1.1);
      const ca = g.createLinearGradient(0, y0, 0, y0 + CS);
      ca.addColorStop(0, mel(d.eau[1], '#10303a', 0.18));
      ca.addColorStop(1, mel(d.eau[1], '#10303a', 0.32));
      g.fillStyle = ca;
      g.fillRect(xa, y0, W - xa, CS);
      g.fillStyle = d.pilier;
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

    // 5. Bassin : rive (margelle ou rive naturelle), puis l'eau
    const bords = (r, col) => {
      // rive naturelle : rectangle + festons irréguliers le long des bords (jamais vers l'intérieur de la grille)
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
      // berge humide (boue ou sable mouillé), écume, puis l'eau
      bords(mg + M * 0.3, mel(d.berge[1], R === 'roseaux' ? '#5a4a30' : '#b59a6a', 0.3));
      bords(mg + M * 0.1, mel(d.eau[0], '#ffffff', R === 'sable' ? 0.55 : 0.2));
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
        // mousse sur la margelle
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
    // reflets du ciel : larges bandes claires très douces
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
      // nénuphars : petits, le long des bords, sous les bateaux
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

    // 6. Berges : ponton de bois (port), cordages et bittes, piquets, ligne de bouées, roseaux…
    if (R === 'quai') {
      // ponton de bois le long du quai du haut, sur pilotis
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
      // bittes sur la margelle, cordage tendu de l'une à l'autre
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
      // pneus de défense contre la margelle (à gauche)
      for (let t = 0.35; t < 1; t += 0.3) {
        g.fillStyle = '#2f3436';
        rr(g, bx - k * 0.45, by + t * w - M * 0.18, k * 0.5, M * 0.36, k * 0.2);
        g.fill();
      }
    } else if (R === 'pierre') {
      // anneaux d'amarrage dans la margelle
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
      // ligne de bouées le long de la plage du bas, et coquillages sur le sable mouillé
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
    }

    // 7. Écluse : murs de pierre du sas, poutres d'équilibre des portes, anneaux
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

    // 8. Accessoires : sur les berges du bassin (petits) et sur le sol autour (plus grands, de l'arrière vers l'avant)
    // sur le sol : seulement ce qui y a sa place ; au bord de l'eau : barques tirées au sec, bouées, cordages, roseaux
    const SOL = ['lanterne', 'cabane', 'phare', 'ruine', 'rocherMousse'],
      choixSol = d.acc.filter((x) => SOL.includes(x)).concat(['arbre', 'arbre'], BORD[R].filter((x) => x !== 'bouee' && x !== 'barque')),
      choixBord = BORD[R].concat(d.acc.filter((x) => x === 'barque' || x === 'bouee' || x === 'lanterne'));
    let choix = choixBord;
    const pose = [],
      MAX = { phare: 1, cabane: 2, ruine: 3, lanterne: 3, barque: 2 }, // les grands objets restent rares
      nb = {};
    const tente = (n, zone, u0) => {
      for (let i = 0, ok = 0; i < n * 6 && ok < n; i++) {
        const [x, y] = zone(),
          u = u0 * (0.85 + (0.35 * (y - yh)) / Math.max(1, H - yh)),
          q = choix[Math.floor(a() * choix.length)];
        if ((nb[q] || 0) >= (MAX[q] || 99)) continue;
        if (!libre(x, y, u * 0.5) || pose.some((p) => Math.hypot(p.x - x, p.y - y) < (p.u + u) * 0.55)) continue;
        pose.push({ x, y, u, k: q });
        nb[q] = (nb[q] || 0) + 1;
        ok++;
      }
    };
    // berges : bandes de largeur M autour du bassin (y compris sur petit écran)
    const bande = M * 0.62;
    tente(3, () => [bx + a() * w, by + w + marge + bande * (0.3 + a() * 0.4)], M * 0.85);
    tente(2, () => [bx - marge - bande * (0.3 + a() * 0.4), by + a() * w], M * 0.85);
    // sol libre autour : côtés, devant, et entre l'horizon et le quai du haut
    choix = choixSol;
    const aire = W * (H - yg) - (S + M) * (S + M);
    tente(Math.max(3, Math.min(22, aire / (M * M * 14))), () => [a() * W, yg + a() * (H - yg)], M * 1.1);
    pose.sort((p, q) => p.y - q.y);
    for (const p of pose) {
      g.save();
      ACC[p.k](g, p.x, p.y, p.u, a, d, 1);
      g.restore();
    }
    // roseaux au bord de l'eau (rives naturelles) : devant tout, penchés vers l'eau sans couvrir les cases
    if (R === 'roseaux')
      for (let i = 0; i < 9; i++) {
        const s = Math.floor(a() * 3),
          t = 0.05 + a() * 0.9;
        const [x, y] = [
          [bx + t * w, by - mg - M * 0.08],
          [bx - mg - M * 0.1, by + t * w],
          [bx + t * w, by + w + mg + M * 0.42],
        ][s];
        g.save();
        ACC.roseaux(g, x, y, M * (s === 2 ? 0.55 : 0.8), a, d);
        g.restore();
      }
    return c;
  }

  const API = { PALIER, DECORS, K, nombre: K, palier, decor, dessiner, tour };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else racine.CanalDecors = API;
})(this);
