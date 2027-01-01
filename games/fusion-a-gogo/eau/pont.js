/* Fusion à gogo, Sous l'eau : ce que les scènes (scene.js) partagent avec le bocal (../jeu.js : niveaux 21 à 60, infini) et le salon.
   Les outils de dessin viennent de l'aventure (même bloc de code) : ils ont un état commun, posé par outils() et rendu par rends(). */
let AVANT = null;
function outils() {
  AVANT = AVANT || [K, ST, DEC, NUE, EV];
  if (ST !== "lueurs") matiere("lueurs");
  K = FIN;
  DEC = 0;
  EV = 1;
}
function rends() {
  if (!AVANT) return;
  const [k, s, d, n, e] = AVANT;
  AVANT = null;
  matiere(s);
  [K, DEC, NUE, EV] = [k, d, n, e];
}
/* f = pixels par unité ; les pièces peintes à une autre finesse sont oubliées */
function reglage(f) {
  if (f !== FIN) {
    PIECES.clear();
    SIL.clear();
    FORMES.clear();
  }
  FIN = K = f;
}
/* toutes les pièces sont peintes d'avance : rien à préparer pendant le jeu. Leurs silhouettes de lumière (il faut relire l'image,
   donc attendre la carte graphique) viennent ensuite, une à la fois : appelle(), à chaque image de la boucle */
let FILE = [],
  tourF = 0;
function prepare(n = OBJ.length) {
  const t = toile(4, 4).getContext("2d");
  FILE = [];
  for (let k = 0; k < n; k++) {
    dessineObjet(t, k, 0, 0);
    k && k < 11 && FILE.push([k - 1, OBJ[k].lueur], [k, OBJ[k].lueur]);
  }
}
function appelle() {
  if (FILE.length && ++tourF % 4 === 0) silhouette(...FILE.shift());
}
const SIL = new Map(),
  FORMES = new Map();
/* la forme pleine d'un objet, sans les lueurs autour : on relit l'image une seule fois par objet */
const forme = (k) => {
  let A = FORMES.get(k);
  if (A) return A;
  const px = Math.min(2, FIN),
    n = OBJ[k].r * 3.4,
    z = OBJ[k].r / 50;
  A = toile(n * px, n * px);
  const a = A.getContext("2d", { willReadFrequently: true });
  a.scale(px, px);
  a.translate(n / 2, n / 2);
  a.scale(z, z);
  if (OBJ[k].derriere) OBJ[k].derriere(a, REPOS);
  OBJ[k].corps(a, REPOS);
  const D = a.getImageData(0, 0, A.width, A.height),
    d = D.data;
  for (let i = 3; i < d.length; i += 4) d[i] = k ? Math.max(0, Math.min(255, (d[i] - 105) * 2.4)) : d[i] > 12 ? 255 : 0;
  a.putImageData(D, 0, 0);
  FORMES.set(k, A);
  return A;
};
/* la silhouette d'un objet, toute en lumière : deux silhouettes qui se touchent n'en font qu'une */
const silhouette = (k, l) => {
  const cle = k + "|" + l;
  let I = SIL.get(cle);
  if (!I) {
    const A = forme(k);
    I = toile(A.width, A.height);
    const q = I.getContext("2d");
    q.drawImage(A, 0, 0);
    q.globalCompositeOperation = "source-in";
    q.fillStyle = clair(l, 0.58);
    q.fillRect(0, 0, I.width, I.height);
    SIL.set(cle, I);
  }
  return I;
};
/* le pont de gelée entre les deux */
const pont = (c, x1, y1, x2, y2, r, g) => {
  const d = Math.hypot(x2 - x1, y2 - y1) || 0.01,
    w = r * g;
  c.save();
  c.translate(x1, y1);
  c.rotate(Math.atan2(y2 - y1, x2 - x1));
  c.beginPath();
  c.moveTo(0, -r);
  c.bezierCurveTo(d * 0.34, -r, d * 0.4, -w, d * 0.5, -w);
  c.bezierCurveTo(d * 0.6, -w, d * 0.66, -r, d, -r);
  c.lineTo(d, r);
  c.bezierCurveTo(d * 0.66, r, d * 0.6, w, d * 0.5, w);
  c.bezierCurveTo(d * 0.4, w, d * 0.34, r, 0, r);
  c.closePath();
  c.restore();
};
/* la lumière d'une fusion, qui s'étend */
let ONDE = null;
function ondeL(c, x, y, R, t) {
  if (!ONDE) {
    ONDE = toile(256, 256);
    const q = ONDE.getContext("2d"),
      g = q.createRadialGradient(128, 128, 30, 128, 128, 127);
    g.addColorStop(0, "rgba(255,252,232,0)");
    g.addColorStop(0.7, "rgba(255,248,214,.16)");
    g.addColorStop(0.93, "rgba(255,250,226,.62)");
    g.addColorStop(1, "rgba(255,250,226,0)");
    q.fillStyle = g;
    q.fillRect(0, 0, 256, 256);
  }
  const u = cl(t / 0.6),
    r = R * (1 - (1 - u) ** 2) * 1.05,
    a = c.globalAlpha;
  c.globalAlpha = 0.9 * (1 - doux(t));
  c.drawImage(ONDE, x - r, y - r, r * 2, r * 2);
  c.globalAlpha = a;
}

/* ---------- pour le bocal et le salon ---------- */
/* un objet peint au rayon t (plItem) : une image à part, sans toucher aux pièces d'une scène ouverte */
function objetBocal(c, k, t) {
  const m = c.getTransform(),
    P0 = PIECES,
    F0 = FIN,
    A0 = AVANT;
  AVANT = null;
  PIECES = new Map();
  FIN = Math.max(0.2, (Math.hypot(m.a, m.b) * t) / OBJ[k].r);
  outils();
  try {
    dessineObjet(c, k, 0, 0, t / OBJ[k].r, { ...REPOS, t: 1.2 });
  } finally {
    rends();
    PIECES = P0;
    FIN = F0;
    AVANT = A0;
  }
}
/* une fusion dans le bocal : les deux fondent en lumière, le nouveau sort. f = { k, n (le nouveau, ou -1), x, y, dx, dy, r, rn, t en s } ;
   pose(c, k, x, y, r, a) dessine un objet du bocal. Rend faux quand c'est fini */
const DUREE_B = 0.57;
function fondBocal(c, f, pose) {
  const u = f.t / DUREE_B;
  if (u >= 1) return false;
  const O = OBJ[f.k],
    l = OBJ[f.n < 0 ? f.k : f.n].lueur,
    p = doux(u / 0.42),
    n = doux((u - 0.3) / 0.34),
    e = 1 - 0.78 * p,
    sil = (k, x, y, r, a) => {
      if (a <= 0) return;
      const w = r * 3.4;
      c.globalAlpha = a;
      c.drawImage(silhouette(k, l), x - w / 2, y - w / 2, w, w);
      c.globalAlpha = 1;
    };
  halo(c, f.x, f.y, f.r * 3.2, l, 0.75 * Math.sin(u * PI));
  if (n < 1) {
    const z = 1 - 0.34 * n,
      a = (1 - doux((n - 0.5) / 0.5)) * doux(p * 1.5),
      [x1, y1, x2, y2] = [f.x + f.dx * e, f.y + f.dy * e, f.x - f.dx * e, f.y - f.dy * e];
    if (p < 0.7) {
      pose(f.k, x1, y1, f.r);
      pose(f.k, x2, y2, f.r);
    }
    c.globalAlpha = a * doux((p - 0.45) / 0.4);
    pont(c, x1, y1, x2, y2, f.r * 0.62 * z, 0.2 + 0.8 * p);
    c.fillStyle = clair(l, 0.58);
    c.fill();
    c.globalAlpha = 1;
    sil(f.k, x1, y1, f.r * z, a);
    sil(f.k, x2, y2, f.r * z, a);
  }
  if (n > 0 && f.n >= 0) {
    const q = cl((u - 0.3) / 0.7),
      s = 0.66 + 0.34 * n + 0.08 * Math.sin(q * PI),
      v = doux((q - 0.42) / 0.5);
    v > 0 && pose(f.n, f.x, f.y, f.rn * s);
    v < 1 && sil(f.n, f.x, f.y, f.rn * s, n * (1 - v));
  }
  return true;
}

/* ---------- les vignettes du choix des niveaux : les vrais dessins, peints une fois, teintés comme le niveau ---------- */
const VIGNETTES = new Map();
function vignette(n, j = 0) {
  const N = j ? niveauV(n) : niveauE(n),
    cle = j ? "v" + [N.s, N.star, N.saison].join() : N.s + "|" + (N.star || "") + "|" + (N.air || "") + "|" + (N.teinte || 0);
  if (VIGNETTES.has(cle)) return VIGNETTES.get(cle);
  const FONDS = [["#6fc4ee", "#1d4fa8"], ["#3a3f9c", "#151a58"], ["#a58be8", "#3c2888"], ["#4fc0c8", "#145684"], ["#2f55a8", "#0c1650"], 0, ["#5ccbd6", "#14507e"], ["#a8a0ea", "#3c2f86"], ["#7fd0f0", "#1a4f9c"], ["#6fd0f0", "#123a86"], ["#74dcd2", "#175a70"], ["#a6b8f8", "#34449c"], ["#7fb4ee", "#ffb79c"], ["#86d6c8", "#20607c"]];
  const V = [
    (q, star) => {
      q.scale(2, 2);
      membre(q, courbe(-62, -44, -50, 0, -44, 20, -18, 30), 8, 4, "#3fae8c");
      membre(q, courbe(62, -44, 50, 0, 44, 20, 18, 30), 8, 4, "#3fae8c");
      star ? vedette(q, star, 0, 5, 1.05, "inquiet", 0, 1) : zeni(q, 0, 5, 1.05, "inquiet");
      ZL.length = 0;
      bulle(q, 0, 0, 38);
    },
    (q) => {
      q.scale(2.1, 2.1);
      lanterne(q, 1, 0.9, 7, 7, (c) => {
        dessineObjet(c, 3, -8, -2, 0.34, REPOS);
        dessineObjet(c, 3, 9, 5, 0.3, REPOS);
      });
    },
    (q) => {
      q.translate(-6, 12);
      q.scale(1.55, 1.55);
      pieuvreG(q, { t: 1.2, rv: 0, lib: 0 });
    },
    (q) => {
      q.translate(0, 26);
      q.scale(1.9, 1.9);
      halo(q, 0, -20, 60, "#ffe9a6", 0.5);
      coffreG(q, 1, 0);
      q.translate(0, -9);
      cadenasG(q, 2, 0, 1, 0);
    },
    (q) => {
      halo(q, 60, -30, 110, "#ffd98a", 0.7);
      [[-62, 34, 1.5, "#ffb45c"], [-18, 48, 1.3, "#ff8fae"], [-34, 0, 1.3, "#ffd86a"], [22, 14, 1.5, "#ffb45c"], [58, -22, 1.3, "#ff8fae"]].forEach(([x, y, s, k], i) => petitV(q, x, y, s * 1.25, k, 1, -0.35, i));
    },
    null,
    (q, star) => {
      algueC(q, 34, 58, 150, 0.7, 1, 2);
      algueC(q, 10, 60, 96, 0.7, 1.6, 5);
      anemoneC(q, -58, 62, 1, 0.7, 1, "#ff9fc6", 0.4);
      anemoneC(q, 74, 62, 1, 0.7, 2, "#ffc27a", 0.4);
      star ? vedette(q, star, -14, 4, 2, "n", 0.08, 1) : zeni(q, -14, 0, 1.7, "n");
      ZL.length = 0;
    },
    (q) => {
      dessineObjet(q, 11, 0, 10, 2.5, { ...REPOS, ouv: 1, offre: 0, t: 1 });
    },
    (q, star) => {
      rocher(q, 0, 78, 100, 34, "#90a0ee", 4);
      recif(q, 1, [["lustre", -52, 58, 84, "#ff8fa4", 4], ["ombrelles", 56, 58, 80, "#b98cff", 3]]);
      star ? vedette(q, star, 0, -6, 1.9, "ok", 0, 1) : zeni(q, 0, -4, 1.7, "ok");
      ZL.length = 0;
    },
    (q) => {
      dessineObjet(q, 9, 0, 6, 0.98, { ...REPOS, t: 1, joie: 1 });
    },
    (q, star) => {
      q.lineCap = "round";
      q.strokeStyle = "rgba(230,255,251,.6)";
      for (let i = 0; i < 6; i++) {
        q.lineWidth = i % 2 ? 4 : 6;
        q.beginPath();
        for (let j = 0; j <= 16; j++) {
          const a = i * 1.05 + j * 0.085,
            r = 58 + (i % 2) * 20 + j * 0.9;
          q.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        q.stroke();
      }
      star ? vedette(q, star, 0, 2, 1.35, "oh", 0.1, 1) : zeni(q, 0, 3, 1.35, "oh");
      ZL.length = 0;
      bulle(q, 0, 0, 47);
    },
    (q) => {
      halo(q, 0, 0, 100, "#dff6ff", 0.5);
      dessineObjet(q, 1, -28, 16, 0.95, REPOS);
      dessineObjet(q, 5, 22, 20, 0.8, REPOS);
      dessineObjet(q, 0, 0, -24, 1.1, REPOS);
      bulle(q, 0, 0, 70);
    },
    (q, star) => {
      halo(q, 44, -34, 80, "#fff2c4", 0.9);
      rond(q, 44, -34, 17);
      q.fillStyle = "#fffbe4";
      q.fill();
      barqueG(q, -8, 8, 0.05, () => {
        q.scale(1.9, 1.9);
        star ? vedette(q, star, 0, -3, 0.85, "n", 0, 1) : zeni(q, 0, -3, 0.72, "ok");
      }, 1.9);
      ZL.length = 0;
      q.beginPath();
      q.moveTo(-120, 40);
      for (let x = -120; x <= 120; x += 6) q.lineTo(x, 40 + Math.sin(x / 15) * 3);
      q.lineTo(120, 120);
      q.lineTo(-120, 120);
      const g = q.createLinearGradient(0, 36, 0, 110);
      g.addColorStop(0, "#6fc8f0");
      g.addColorStop(1, "#1f56a4");
      q.fillStyle = g;
      q.fill();
    },
    (q) => {
      vedette(q, "hermite", 14, 22, 2.5, "n", 0, 1);
      ZL.length = 0;
      q.fillStyle = "#f4fbff";
      rond(q, -28, -24, 5);
      q.fill();
      rond(q, -50, -48, 26);
      q.fill();
      dessineObjet(q, 4, -50, -48, 18 / OBJ[4].r, { ...REPOS, joie: 1 });
    },
  ];
  const h = 132,
    v = toile(h, h),
    q = v.getContext("2d"),
    P0 = PIECES,
    F0 = FIN;
  PIECES = new Map();
  FIN = 1.4;
  outils();
  j && univers(1);
  try {
    q.scale(h / 180, h / 180);
    if (j) {
      q.translate(90, 90);
      q.scale(0.86, 0.86);
      vignetteV(q, N);
      VIGNETTES.set(cle, v);
      return v;
    }
    const g = q.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, FONDS[N.s][0]);
    g.addColorStop(1, FONDS[N.s][1]);
    q.fillStyle = g;
    q.fillRect(0, 0, 180, 180);
    q.save();
    q.translate(90, 90);
    q.scale(0.86, 0.86);
    V[N.s](q, N.star);
    q.restore();
    if (N.teinte) {
      q.globalCompositeOperation = "soft-light";
      q.fillStyle = `hsla(${(215 + N.teinte + 360) % 360},85%,62%,.55)`;
      q.fillRect(0, 0, 180, 180);
      q.globalCompositeOperation = "source-over";
    }
    if (N.air) {
      q.globalCompositeOperation = "soft-light";
      q.fillStyle = al(N.air, 0.5);
      q.fillRect(0, 0, 180, 180);
    }
  } finally {
    ZL.length = 0;
    j && univers(0);
    rends();
    PIECES = P0;
    FIN = F0;
  }
  VIGNETTES.set(cle, v);
  return v;
}

window.FGE = {
  N: 1e9, /* sans fin */
  niveau: niveauE,
  /* le niveau n, ou "inf" (le mode infini), dans le cadre de jeu de l'app ; appelé par pPlan (../jeu.js) */
  niveauV,
  jouer(n, jardin = 0) {
    snap = n === "inf" ? null : () => ({}); /* la partie en cours a sa propre clé (fge:p) : p:planetes:<n> est commune aux quatre modes */
    frame(
      `<div class="fge"><canvas class="fg-nuit" aria-hidden="true"></canvas><canvas class="fg-jour" aria-hidden="true"></canvas><canvas class="fg-jeu" aria-label="${T(jardin ? "Verger : glisse puis lâche pour faire tomber un fruit" : "Grotte sous-marine : glisse puis lâche pour lancer un objet")}"></canvas>${n === "inf" ? '<p class="fg-pts" aria-live="off"></p>' : ""}<p class="fg-mot" role="status"></p><p class="fg-aide" role="status"></p><div class="ttov" id="plov" hidden><div><b>${T(jardin ? "Le verger déborde" : "La grotte est pleine")}</b><p>${T("Laisse partir ce qui dépasse, et continue.")}</p><button class="btn" data-a="plCont">Continuer · 1 🫧</button><button class="btn alt" data-a="plRe">Recommencer</button></div></div></div>`,
      1,
    );
    const f = document.getElementById("plbgc");
    f && f.remove();
    CALME = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
    ouvreScene(n, jardin);
  },
  objet: objetBocal,
  essai(c, f) {
    outils();
    f(c, { OBJ, REPOS, dessineObjet, petitV });
    rends();
  },
  /* une surprise, peinte dans son petit <canvas data-o> (panneau « Surprises » du salon) */
  surprise(e, j = 0) {
    const P0 = PIECES,
      F0 = FIN,
      c = e.getContext("2d"),
      t = 1.1;
    PIECES = new Map();
    FIN = 3;
    outils();
    j && univers(1);
    c.save();
    c.translate(e.width / 2, e.height / 2);
    c.scale(e.width / 72, e.height / 72);
    ({
      etoile: () => dessineObjet(c, 10, 0, 1, 1.15, { ...REPOS, t }),
      cadeau: () => (dessineObjet(c, 2, 0, 0, 0.74, { ...REPOS, t }), bulle(c, 0, 0, 27)),
      huitre: () => dessineObjet(c, 11, 0, 4, 1.05, { ...REPOS, t, ouv: 1, offre: 0 }),
      ami: () => {
        vedette(c, "tortue", 7, 9, 0.86, "n", 0, t);
        c.fillStyle = "#f4fbff";
        rond(c, -9, -4, 2);
        c.fill();
        rond(c, -18, -15, 13);
        c.fill();
        dessineObjet(c, 4, -18, -15, 9 / OBJ[4].r, { ...REPOS, t });
      },
      papillon: () => {
        vedette(c, "papillon", 6, 6, 0.95, "n", 0, t);
        c.fillStyle = "#fffdf4";
        rond(c, -13, -8, 2);
        c.fill();
        rond(c, -21, -18, 12);
        c.fill();
        dessineObjet(c, 3, -21, -18, 8.6 / OBJ[3].r, { ...REPOS, t });
      },
      fleur: () => dessineObjet(c, 10, 0, 1, 1.15, { ...REPOS, t }),
      glacon: () => dessineObjet(c, 11, 0, 1, 0.92, { ...REPOS, t, fond: 1 }),
      abeille: () => vedette(c, "abeille", 0, 3, 1.15, "ok", 0, t),
      nuage: () => {
        const D = suiteDuVerger({ c, scene: 25, E: () => ({ t, jg: { coup: 0 } }) }, {}, {}).dessins,
          y = BRANCHE.y;
        BRANCHE.y = -36;
        for (let i = 0; i < 5; i++) trait(c, [-20 + i * 10, 14 + (i % 2) * 6, -20 + i * 10, 18, -20 + i * 10, 21 + (i % 2) * 6], 2.4, "#8fd0f8");
        c.scale(0.8, 0.8);
        D.nuage({ t, nu: { x: 0, t: 0, p: 0.6 } });
        BRANCHE.y = y;
      },
      raie: () => (c.translate(0, -2), c.scale(0.42, 0.42), raieD(c, 1.6, REPOS)),
    })[e.dataset.o]();
    c.restore();
    j && univers(0);
    rends();
    PIECES = P0;
    FIN = F0;
  },
  /* une vedette toute seule (essais) */
  vedette(c, qui, x, y, s, f, r, t) {
    outils();
    vedette(c, qui, x, y, s, f, r, t);
    rends();
  },
  regle(f) {
    outils();
    reglage(f);
    prepare(10);
    rends();
  },
  appelle() {
    if (!FILE.length) return;
    outils();
    appelle();
    rends();
  },
  fond(c, f, pose) {
    outils();
    const v = fondBocal(c, f, pose);
    rends();
    return v;
  },
  onde: ondeL,
  /* peint les vignettes d'un groupe de <canvas data-n> ; Zeni d'abord, puis une par image de temps pour ne rien bloquer */
  vignettes(L, vus, j = 0) {
    /* seulement celles qu'on voit, les autres en défilant */
    if (!vus && window.IntersectionObserver && L.length > 30) {
      const O = new IntersectionObserver((E) => {
        const V = E.filter((e) => e.isIntersecting).map((e) => e.target);
        V.forEach((v) => O.unobserve(v));
        V.length && FGE.vignettes(V, 1, j);
      }, { rootMargin: "300px" });
      return void L.forEach((v) => O.observe(v));
    }
    zeniPret().then(() => {
      const cle = ZJ.pid(ZJ.look());
      if (vignette.zeni !== cle) VIGNETTES.clear();
      vignette.zeni = cle;
      const F = [...L],
        suite = () => {
          const e = F.shift();
          if (!e || !e.isConnected) return;
          const v = vignette(+e.dataset.n, j);
          e.width = e.height = v.width;
          e.getContext("2d").drawImage(v, 0, 0);
          requestAnimationFrame(suite);
        };
      suite();
    });
  },
};
