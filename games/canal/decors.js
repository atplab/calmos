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

  // Fond complet : ciel, berges, eau, grille légère, vaguelettes, accessoires. o = { S, M, CS, T, LIGNE, dpr } ; renvoie le canvas.
  function dessiner(creer, d, o) {
    const { S, M, CS, T, LIGNE } = o,
      [c, g] = creer(S, S),
      w = CS * T,
      y0 = M + LIGNE * CS,
      a = alea(d.graine);
    g.save();
    rr(g, 0, 0, S, S, M * 1.2);
    g.clip();
    // ciel (seul le haut est visible) puis berges
    const ci = g.createLinearGradient(0, 0, 0, M * 1.2);
    ci.addColorStop(0, d.ciel[0]);
    ci.addColorStop(1, d.ciel[1]);
    g.fillStyle = ci;
    g.fillRect(0, 0, S, S);
    g.fillStyle = d.herbe; // collines lointaines dans le ciel
    g.globalAlpha = 0.5;
    g.beginPath();
    g.moveTo(0, M * 0.8);
    for (let x = 0; x <= S; x += S / 12) g.lineTo(x, M * (0.5 + 0.22 * Math.sin(x * 0.03 + d.graine % 7) + a() * 0.08));
    g.lineTo(S, M * 0.9);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    const bg = g.createLinearGradient(0, M * 0.5, 0, S);
    bg.addColorStop(0, d.berge[0]);
    bg.addColorStop(1, d.berge[1]);
    g.fillStyle = bg;
    rr(g, 0, M * 0.55, S, S - M * 0.55, M * 0.9);
    g.fill();
    g.fillStyle = d.herbe; // liseré d'herbe en haut de la berge
    g.globalAlpha = 0.55;
    rr(g, M * 0.3, M * 0.6, S - M * 0.6, M * 0.22, M * 0.1);
    g.fill();
    g.globalAlpha = 1;
    g.restore();

    // accessoires sur les berges (derrière l'eau : ils ne gênent jamais les bateaux)
    const fentes = [];
    const nb = 5 + Math.floor(a() * 4);
    for (let i = 0; i < nb; i++) {
      const cote = [0, 1, 2, 3][Math.floor(a() * 4)],
        t = 0.1 + a() * 0.8;
      let x, y;
      if (cote === 0) (x = M + t * w), (y = M * 0.78);
      else if (cote === 1) (x = M + t * w), (y = S - M * 0.5);
      else if (cote === 2) (x = M * 0.5), (y = M + t * w);
      else {
        x = S - M * 0.48;
        y = M + t * w;
        if (y > y0 - M * 0.9 && y < y0 + CS + M * 0.9) y = a() < 0.5 ? M + a() * (y0 - M - M) : y0 + CS + M + a() * (S - y0 - CS - 3 * M);
      }
      fentes.push({ x, y, cote });
    }
    fentes.sort((p, q) => p.y - q.y);
    fentes.forEach((f) => {
      const k = d.acc[Math.floor(a() * d.acc.length)];
      if (k === 'nenuphar') return; // les nénuphars vont sur l'eau
      g.save();
      ACC[k](g, f.x, f.y, M * (k === 'pont' ? 1.1 : 1.05), a, d, f.cote);
      g.restore();
    });

    // eau
    const ea = g.createLinearGradient(0, M, 0, M + w);
    ea.addColorStop(0, d.eau[0]);
    ea.addColorStop(1, d.eau[1]);
    g.fillStyle = ea;
    rr(g, M, M, w, w, CS * 0.12);
    g.fill();
    g.save();
    rr(g, M, M, w, w, CS * 0.12);
    g.clip();
    g.strokeStyle = d.ecume; // vaguelettes très discrètes
    g.lineWidth = Math.max(1, CS * 0.025);
    g.globalAlpha = 0.16;
    for (let i = 0; i < 26; i++) {
      const x = M + a() * w,
        y = M + a() * w,
        l = CS * (0.25 + a() * 0.3);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + l / 2, y - CS * 0.07, x + l, y);
      g.stroke();
    }
    g.globalAlpha = 1;
    if (d.nen) {
      // nénuphars sur l'eau : tout petits, en bordure des cases, sous les bateaux
      g.globalAlpha = 0.55;
      const n = 3 + Math.floor(a() * 4);
      for (let i = 0; i < n; i++) ACC.nenuphar(g, M + (0.15 + a() * 0.7) * w, M + (0.1 + a() * 0.8) * w, CS * 0.5, a, d);
      g.globalAlpha = 1;
    }
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.1)';
    g.lineWidth = 1;
    for (let i = 1; i < T; i++) {
      g.beginPath();
      g.moveTo(M + i * CS, M + 4);
      g.lineTo(M + i * CS, M + w - 4);
      g.moveTo(M + 4, M + i * CS);
      g.lineTo(M + w - 4, M + i * CS);
      g.stroke();
    }
    // biseau du bord de l'eau : ombre en haut-gauche, lumière en bas-droite (l'eau est creusée dans la berge)
    g.lineWidth = Math.max(2, M * 0.1);
    g.strokeStyle = 'rgba(70,60,30,.22)';
    g.beginPath();
    g.moveTo(M, M + w);
    g.lineTo(M, M);
    g.lineTo(M + w, M);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.45)';
    g.beginPath();
    g.moveTo(M, M + w);
    g.lineTo(M + w, M + w);
    g.lineTo(M + w, y0 + CS);
    g.stroke();
    // l'eau passe par l'écluse
    g.fillStyle = d.eau[1];
    g.fillRect(M + w - CS * 0.2, y0 + 1, M + CS * 0.3, CS - 2);
    // piliers de l'écluse
    g.fillStyle = d.pilier;
    rr(g, M + w - CS * 0.08, y0 - M * 0.9, M * 1.6, M * 0.9 + 2, M * 0.3);
    g.fill();
    rr(g, M + w - CS * 0.08, y0 + CS - 2, M * 1.6, M * 0.9 + 2, M * 0.3);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect(M + w - CS * 0.04, y0 - M * 0.85, M * 0.5, 2);
    g.fillRect(M + w - CS * 0.04, y0 + CS, M * 0.5, 2);
    return c;
  }

  const API = { PALIER, DECORS, K, nombre: K, palier, decor, dessiner, tour };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else racine.CanalDecors = API;
})(this);
