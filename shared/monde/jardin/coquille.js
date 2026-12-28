/* La coquille de Zeni (v2166, son choix du 26 déc. 2026 parmi quatre maquettes) : Zeni emporte le jardin avec lui, c'est donc le même dans
   tous les aquariums. On touche Jardin, Zeni sort sa coquille, la vue plonge dans l'ouverture ; de l'intérieur, l'autre bout de la coquille
   donne sur l'aquarium où on est. Rien n'est posé dans l'aquarium.
   - Tout le trajet est peint sur UNE toile de la taille de l'écran (jouer). La maquette agrandissait des calques jusqu'à 7 fois : le
     téléphone n'avait plus assez de mémoire graphique et en jetait des morceaux (sa vidéo du 26 déc.). Ici, aucun calque ne grandit.
   - interieur() peint la nacre, le sable et l'ouverture : sur la toile du trajet, et sur le fond fixe du jardin (coin.js). Même dessin des
     deux côtés, donc on ne voit pas l'échange à la fin. Le trou laisse voir le vrai aquarium, qui continue de vivre derrière.
   - p va de 0 (aquarium) à 1 (jardin) ; aller et retour, c'est la même route, d'un seul élan : la coquille grandit sans s'arrêter (v2167).
   - Le trajet suit l'écran (120 images par seconde s'il le peut : CalmosIPS.brut), pas la limite de l'app. Pour tenir ce rythme, une image =
     des dessins déjà prêts (deriver, instantane), sans gros trait ; et coin.js change la barre et le titre avant que ça bouge, ou une fois
     arrivé. Rien ne s'arrête en chemin (v2189) : l'aquarium garde son rythme de repos (scene-3d.js), les plantes continuent leur balancement (vivant).
     Un écran qui ne suit pas : moins de pixels, puis 60 (niveau). */
window.COQ = (() => {
  if (typeof COQIMG === "undefined") return null;
  const LEV = COQIMG.lev, borne = (v) => Math.max(0, Math.min(1, v)), lis = (a, b, x) => ((x = borne((x - a) / (b - a))), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
  /* MC, RC, RX : centre de l'ouverture, plus petit et plus grand rayon */
  const MC = [0, 1].map((i) => (Math.min(...LEV.map((q) => q[i])) + Math.max(...LEV.map((q) => q[i]))) / 2), RAY = LEV.map((q) => Math.hypot(q[0] - MC[0], q[1] - MC[1])), RC = Math.min(...RAY), RX = Math.max(...RAY);
  const toile = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };

  /* ---------- la coquille et Zeni, prêts à peindre ---------- */
  let img = null, attente = null, IM = null, imN = null, Z = null, zk = "";
  const lire = (u) => {
    const i = new Image();
    i.src = u;
    return i.decode().then(() => i);
  };
  const charger = () =>
    attente || (attente = Promise.all(Object.keys(COQIMG).filter((k) => k !== "lev").map((k) => lire("data:image/webp;base64," + COQIMG[k][1]).then((i) => [k, i]))).then((L) => (img = Object.fromEntries(L))).catch(() => (attente = null)));
  /* lumière de nuit : multipliée, pour garder le contraste, puis recoupée sur le dessin */
  const NUIT = "#98a2e4", NUITZ = "#c0c7f6"; /* Zeni reste plus clair */
  function bleuir(g, c, i, t = NUIT) {
    g.globalCompositeOperation = "multiply";
    g.fillStyle = t;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(i, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over";
  }
  /* une copie par image, bleue la nuit : le téléphone n'a plus à la décoder pendant le trajet */
  function teinter(n) {
    if (!img || (IM && imN === n)) return;
    IM = {};
    imN = n;
    for (const k in img) {
      const c = toile(img[k].naturalWidth, img[k].naturalHeight), g = c.getContext("2d");
      g.drawImage(img[k], 0, 0);
      n && bleuir(g, c, img[k]);
      IM[k] = c;
    }
    deriver(n);
    chauffer(Object.values(IM));
  }
  const tour = (g, x = 0, y = 0, u = 1) => {
    g.beginPath();
    LEV.forEach((q, i) => (i ? g.lineTo(x + q[0] * u, y + q[1] * u) : g.moveTo(x + q[0] * u, y + q[1] * u)));
    g.closePath();
  };
  /* tirées de la coquille ouverte (n) : t = trouée, m = la nacre de son ouverture seule, o = l'ombre douce sous le bord */
  function deriver(n) {
    const [bx, by, bw, bh] = COQIMG.n[0], W = IM.n.width, H = IM.n.height, z = W / bw, faire = (dessin) => {
      const c = toile(W, H), g = c.getContext("2d");
      g.setTransform(z, 0, 0, H / bh, -bx * z, (-by * H) / bh);
      dessin(g);
      return c;
    }, coq = (g) => g.drawImage(IM.n, bx, by, bw, bh);
    IM.t = faire((g) => (coq(g), (g.globalCompositeOperation = "destination-out"), tour(g), g.fill(), (g.globalCompositeOperation = "source-over"), (g.lineWidth = 8), g.save(), tour(g), g.clip(), g.stroke(), g.restore(), (g.globalCompositeOperation = "source-in"), coq(g)));
    IM.m = faire((g) => (tour(g), g.fill(), (g.globalCompositeOperation = "source-in"), coq(g)));
    IM.o = faire((g) => {
      /* beaucoup de traits très légers, sinon on voit des bandes */
      tour(g);
      g.clip();
      g.strokeStyle = `rgba(${n ? "14,14,52" : "92,70,142"},.034)`;
      for (let e = 6; e < 112; e += 8) tour(g), (g.lineWidth = e), g.stroke();
    });
  }
  /* envoie d'avance les images à la carte graphique : sinon chacune arrive au milieu du mouvement, par un à-coup */
  let CH = null;
  function chauffer(L) {
    CH = CH || toile(256, 256).getContext("2d");
    CH.clearRect(0, 0, 256, 256);
    L.forEach((c, i) => c && CH.drawImage(c, (i % 8) * 32, (i >> 3) * 32, 30, 30));
  }
  /* le Zeni du joueur, sans ce qu'il tient ni son ami : ses deux mains sont prises */
  const MAIN = /<circle cx="-?14\.8" cy="-10" r="4\.6" fill="([^"]+)" stroke="([^"]+)"[^>]*\/>/g;
  function zeni(n) {
    try {
      const l = Object.assign({}, ZJ.look(), { g: "", h: "", k: "" }), k = ZJ.pid(l) + (n ? "n" : "");
      if (k === zk) return Promise.resolve();
      let m = ["#f6f6fa", "#cbd0e0"];
      const s = ZJ.h(qzGuy0(), { look: l }).replace(MAIN, (_, a, b) => ((m = [a, b]), "")).replace(/<ellipse cx="0" cy="-1"[^>]*>/, ""), vb = (/viewBox="([^"]+)"/.exec(s) || [0, "-28 -66 56 68"])[1].split(/\s+/).map(Number);
      const h = 620, w = Math.round((h * vb[2]) / vb[3]);
      return lire("data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`))).then((i) => {
        const c = toile(w, h), g = c.getContext("2d");
        g.drawImage(i, 0, 0, w, h);
        n && bleuir(g, c, i, NUITZ);
        /* sa main, posée deux fois sur le bord ; rayon 4,7 et contour 1,1 dans son dessin */
        const mn = toile(168, 168), q = mn.getContext("2d");
        const rond = () => (q.beginPath(), q.arc(84, 84, 4.7 * 15, 0, 7));
        rond();
        q.fillStyle = m[0];
        q.fill();
        q.lineWidth = 1.1 * 15;
        q.strokeStyle = m[1];
        q.stroke();
        if (n) (q.globalCompositeOperation = "source-atop"), rond(), (q.fillStyle = NUITZ), (q.globalCompositeOperation = "multiply"), q.fill();
        chauffer([c, mn]);
        Z = { c, vb, mn };
        zk = k;
      }).catch(() => {});
    } catch (e) {
      return Promise.resolve();
    }
  }
  const preparer = (n) => Promise.all([charger().then(() => teinter(n)), zeni(n)]);

  /* ---------- l'intérieur : nacre, sable, ouverture ---------- */
  const N = {
    j: { f: ["#fffaf4", "#fbeef0", "#e9e2f6", "#d6cfec", "#bcb3de"], i: ["#ffd3e0", "#cfeee4", "#cbe4ff", "#ffe6c6", "#dccfff"], ia: 0.55, o: "118,92,160", h: "255,255,255", ha: 0.62, s: ["#f9f5e4", "#efe7cd", "#e2d6b4"], l: "#fffdf8" },
    n: { f: ["#a9b2ee", "#7f88d2", "#5a62aa", "#434a8c", "#30366e"], i: ["#a986d8", "#5fa8c4", "#6f9cf0", "#8f86d8", "#7f6fd0"], ia: 0.34, o: "18,16,58", h: "190,206,255", ha: 0.3, s: ["#3f618f", "#33537e", "#28456c"], l: "#d5dcff" },
  };
  const SABLE = { j: [238, 231, 208], n: [50, 82, 122] };
  /* l'ouverture, au-dessus des plantes et sous le haut de l'écran (PL : coin.js, plan) */
  function ouverture(PL) {
    const { w, h } = PL.W, ht = PL.ht + 8, bs = Math.max(ht + 120, PL.Y[0] - 40 * PL.k), ry = Math.min((bs - ht) / 2, h * 0.24), rx = Math.min(w * 0.41, ry * 1.55);
    return { x: w / 2, y: ht + ry + Math.max(0, (bs - ht - 2 * ry) * 0.42), rx, ry };
  }
  /* contour un peu irrégulier, comme un vrai bord de coquille ; m : 1 = l'ouverture, plus = les stries autour */
  function anneau(g, O, m, tour = 0) {
    g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2, q = 1 + (0.028 * Math.cos(2 * a + 0.7) + 0.022 * Math.cos(3 * a + 1.3 + tour)) / Math.sqrt(m), x = O.x + Math.cos(a) * O.rx * m * q + (m - 1) * O.rx * 0.05, y = O.y + Math.sin(a) * O.ry * m * q + (m - 1) * O.ry * 0.1;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath();
  }
  function interieur(g, PL, n, ex = 0, ey = 0) {
    const C = n ? N.n : N.j, { w, h } = PL.W, O = ouverture(PL), R = Math.hypot(w / 2 + ex, h * 0.62 + ey), r0 = Math.min(O.rx, O.ry), x0 = -ex, y0 = -ey, lw = w + 2 * ex, lh = h + 2 * ey;
    const plein = (s, a = 1) => ((g.globalAlpha = a), (g.fillStyle = s), g.fillRect(x0, y0, lw, lh), (g.globalAlpha = 1));
    g.save();
    let d = g.createRadialGradient(O.x, O.y, r0 * 0.8, O.x, O.y + h * 0.04, R);
    [0, 0.16, 0.42, 0.7, 1].forEach((q, i) => d.addColorStop(q, C.f[i]));
    plein(d);
    /* reflets de nacre : ils tournent autour de l'ouverture, sans bord */
    if (g.createConicGradient) {
      d = g.createConicGradient(-0.6, O.x, O.y);
      const L = [0, 1, 2, 3, 4, 1, 0];
      L.forEach((k, i) => d.addColorStop(i / (L.length - 1), C.i[k]));
      plein(d, C.ia * 0.62);
    }
    [[-0.95, -0.55, 0, 0.95], [0.9, -0.75, 2, 1], [1.05, 0.5, 3, 0.9], [-1, 0.6, 4, 0.95], [0.1, -1.5, 1, 0.8]].forEach(([a, b, k, z]) => {
      const x = O.x + a * O.rx * 1.35, y = O.y + b * O.ry * 1.35, r = z * Math.max(O.rx, O.ry) * 1.25, q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, C.i[k]);
      q.addColorStop(1, C.i[k] + "00");
      plein(q, C.ia);
    });
    /* stries de croissance : un creux doux et son reflet, de plus en plus espacés */
    g.lineJoin = "round";
    for (let i = 0, m = 1.1; m * r0 < R * 1.5 && i < 26; i++, m += 0.075 + i * 0.012) {
      const e = 1 + i * 0.22;
      anneau(g, O, m, i * 0.16);
      g.lineWidth = e * 4.5;
      g.strokeStyle = `rgba(${C.o},.045)`;
      g.stroke();
      g.lineWidth = e * 1.5;
      g.strokeStyle = `rgba(${C.o},${n ? 0.2 : 0.1})`;
      g.stroke();
      anneau(g, O, m + 0.014 + i * 0.0012, i * 0.16);
      g.lineWidth = e;
      g.strokeStyle = `rgba(${C.h},${C.ha * Math.max(0.35, 1 - i * 0.05)})`;
      g.stroke();
    }
    /* le sable, creusé dans la nacre : ombre de contact, puis la butte, plus claire sous l'ouverture */
    const ys = PL.Y[0] - 0.62 * PL.ec, by = h + ey + 40, dune = (o) => {
      g.beginPath();
      g.moveTo(x0 - 20, by);
      /* d'un bord à l'autre de la coquille, un peu plus bas aux deux bouts */
      const bo = ys + 0.024 * h * (1 + (3 * ex) / w) + o;
      g.lineTo(x0 - 20, bo);
      g.bezierCurveTo(w * 0.1 - ex * 0.5, ys + 0.008 * h + o, w * 0.28, ys - 4 + o, w * 0.5, ys - 4 + o);
      g.bezierCurveTo(w * 0.72, ys - 4 + o, w * 0.9 + ex * 0.5, ys + 0.008 * h + o, w + ex + 20, bo);
      g.lineTo(w + ex + 20, by);
      g.closePath();
    };
    [[-9, 0.05], [-5, 0.07], [-2, 0.1]].forEach(([o, a]) => (dune(o), (g.fillStyle = `rgba(${C.o},${a})`), g.fill()));
    d = g.createLinearGradient(0, ys, 0, h);
    C.s.forEach((c, i) => d.addColorStop([0, 0.35, 1][i], c));
    dune(0);
    g.fillStyle = d;
    g.fill();
    g.save();
    g.clip();
    d = g.createRadialGradient(O.x, ys, 0, O.x, ys, w * 0.5);
    d.addColorStop(0, `rgba(${C.h},${n ? 0.2 : 0.6})`);
    d.addColorStop(1, `rgba(${C.h},0)`);
    g.fillStyle = d;
    g.save();
    g.translate(0, ys);
    g.scale(1, 0.34);
    g.translate(0, -ys);
    g.fillRect(O.x - w / 2, ys - w / 2, w, w);
    g.restore();
    let s = 7;
    const al = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
    for (let i = 0; i < 110; i++) {
      g.beginPath();
      g.arc(x0 + al() * lw, ys + 6 + al() * (h - ys), 0.5 + al() * 0.9, 0, 7);
      g.fillStyle = i % 2 ? `rgba(${C.o},.16)` : `rgba(${C.h},.5)`;
      g.fill();
    }
    g.restore();
    /* le bord de l'ouverture : épais, nacré, éclairé d'en haut ; puis le trou, et son ombre à l'intérieur */
    [[26, 0.1], [17, 0.16], [10, 0.3]].forEach(([e, a]) => (anneau(g, O, 1.02), (g.lineWidth = e), (g.strokeStyle = `rgba(${C.h},${a})`), g.stroke()));
    anneau(g, O, 1.075);
    g.lineWidth = 1.6;
    g.strokeStyle = `rgba(${C.o},.22)`;
    g.stroke();
    d = g.createLinearGradient(0, O.y - O.ry, 0, O.y + O.ry);
    d.addColorStop(0, C.l);
    d.addColorStop(0.55, n ? "#a8b0e6" : "#efe4f4");
    d.addColorStop(1, n ? "#c3cbfa" : "#fff6ec");
    anneau(g, O, 1.03);
    g.lineWidth = 9;
    g.strokeStyle = d;
    g.stroke();
    g.globalCompositeOperation = "destination-out";
    anneau(g, O, 1);
    g.fill();
    g.globalCompositeOperation = "source-over";
    g.save();
    anneau(g, O, 1);
    g.clip();
    [[12, 0.05], [7, 0.08], [3, 0.16]].forEach(([e, a]) => (anneau(g, O, 1), (g.lineWidth = e), (g.strokeStyle = `rgba(${n ? "14,18,60" : "60,66,120"},${a})`), g.stroke()));
    g.restore();
    g.restore();
  }

  /* ---------- le trajet ---------- */
  /* durée de l'ouverture et de la fermeture, en ms : seul endroit à changer (1 500 lui semblait long, 800 et 650 trop rapide) */
  const ALLER = 1100, RETOUR = 900;
  let A = null; /* { cv, g, W, H, z, p, q, sens, S, O, u0, u1, u2, q1, k1, bt, ... } */
  /* l'élan : départ franc, vitesse égale, arrivée en douceur (a, b : parts du temps pour lancer et pour freiner) */
  const elan = (p, a, b) => {
    const I = 1 - (a + b) / 2;
    return (p < a ? (p * p) / (2 * a) : p < 1 - b ? p - a / 2 : I - ((1 - p) * (1 - p)) / (2 * b)) / I;
  };
  const chemin = (p, sens) => (sens > 0 ? elan(p, 0.14, 0.42) : 1 - elan(1 - p, 0.16, 0.3));
  /* où on en est sur la route (q, de 0 à 1) : taille u de la coquille (px par unité), taille k du jardin, centre (mx, my) de l'ouverture.
     u grandit toujours du même pas ; le bord grandit plus vite que l'intérieur, donc on avance vraiment dedans */
  function route(G, q) {
    const u = G.u0 * Math.pow(G.u2 / G.u0, q), t = 1 - Math.pow(1 - borne(q / (G.q1 * 1.3)), 3), arc = Math.sin(t * Math.PI), w = lis(G.q1 * 0.72, 0.98, q);
    const cx = mix(G.bt.x, G.cx, t) + arc * G.W * 0.05 + (MC[0] - G.gx) * u, cy = mix(G.bt.y, G.cy, t) - arc * G.H * 0.05 + (MC[1] - G.gy) * u;
    return { u, k: Math.pow(G.k1, (1 - q) / (1 - G.q1)), mx: mix(cx, G.O.x, w), my: mix(cy, G.fy, w) };
  }
  const bulle = (() => {
    let c = null;
    return () => {
      if (c) return c;
      c = toile(64, 64);
      const g = c.getContext("2d"), d = g.createRadialGradient(26, 22, 2, 32, 32, 30);
      d.addColorStop(0, "rgba(255,255,255,.55)");
      d.addColorStop(0.5, "rgba(220,247,255,.14)");
      d.addColorStop(0.9, "rgba(190,236,255,.42)");
      d.addColorStop(1, "rgba(255,255,255,.75)");
      g.fillStyle = d;
      g.beginPath();
      g.arc(32, 32, 30, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(23, 19, 7, 4.5, -0.6, 0, 7);
      g.fillStyle = "rgba(255,255,255,.95)";
      g.fill();
      return c;
    };
  })();
  function souffle(t, x, y, nb, e) {
    for (let i = 0; i < nb; i++) A.B.push({ t: t + Math.random() * 160, x: x + (Math.random() - 0.5) * e, y: y + (Math.random() - 0.5) * e * 0.5, v: 0.05 + Math.random() * 0.07, d: (Math.random() - 0.5) * 0.05, r: 2.5 + Math.random() * 5, f: Math.random() * 6, l: 500 + Math.random() * 450 });
  }
  /* image k de la coquille, sa boîte de 1000 posée en (x, y) à l'échelle u */
  const poser = (g, k, x, y, u) => {
    const b = COQIMG[k][0];
    g.drawImage(IM[k], x + b[0] * u, y + b[1] * u, b[2] * u, b[3] * u);
  };
  /* balancement d'une plante à l'instant t : la même courbe que coin.css (cjbal, jg-respire : ease-in-out, aller puis retour), pour que rien ne
     s'arrête ni ne reparte quand la toile remplace le vrai jardin, et l'inverse */
  const DOUX = Array.from({ length: 65 }, (_, i) => {
    let a = 0, b = 1;
    for (let j = 0; j < 20; j++) {
      const m = (a + b) / 2;
      3 * m * (1 - m) * (1 - m) * 0.42 + 3 * m * m * (1 - m) * 0.58 + m * m * m < i / 64 ? (a = m) : (b = m);
    }
    return a * a * (3 - 2 * a);
  });
  const onde = (t, d) => {
    const n = Math.max(0, t) / d, i = Math.floor(n), f = (i % 2 ? 1 - n + i : n - i) * 64, j = Math.min(63, Math.floor(f));
    return mix(DOUX[j], DOUX[j + 1], f - j);
  };
  /* le jardin vivant, à la taille k, son ouverture en (mx, my) : le fond, puis chaque plante qui se balance et les étages de sable, d'arrière en avant */
  function vivant(A, t, k, mx, my) {
    const { g, S, O, z } = A, e = z * k, X = mx - O.x * k, Y = z * (my - A.fy * k);
    g.setTransform(e, 0, 0, e, z * X, Y);
    g.drawImage(S.c, -S.ex, -S.ey, S.w, S.h);
    S.L.forEach((i) => {
      const s = i.b ? Math.tan(((2 * onde(t + i.f, i.d) - 1) * i.b * Math.PI) / 180) : 0, a = i.lu ? 0.9 * onde(t + i.f, i.lu) : 1;
      if (a < 0.01) return;
      g.globalAlpha = a;
      g.setTransform(e, 0, e * s, e, z * (X - k * s * i.oy), Y);
      g.drawImage(S.at, i.sx, i.sy, i.sw, i.sh, i.x, i.y, i.w, i.h);
    });
    g.globalAlpha = 1;
    g.setTransform(z, 0, 0, z, 0, 0);
  }
  function peindre(A, t) {
    const { g, W, H, p, O, q1 } = A, z = A.z;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, A.cv.width, A.cv.height);
    g.setTransform(z, 0, 0, z, 0, 0);
    if (p > 0 && p < 1) {
      const q = (A.q = chemin(p, A.sens)), { u, k, mx, my } = route(A, q), x = mx - MC[0] * u, y = my - MC[1] * u;
      const loin = RC * u > Math.hypot(Math.max(mx, W - mx), Math.max(my, H - my)) + 2, ouvre = q - (q1 - 0.09);
      if (loin) vivant(A, t, k, mx, my);
      else if (ouvre <= 0) {
        /* elle tourne : dix poses, fondues l'une dans l'autre */
        const f = 10 * borne(q / (q1 - 0.09)), i = Math.min(9, Math.floor(f)), r = f - i, v = lis(0, 0.05, q);
        g.globalAlpha = v * (r < 0.5 ? 1 : 2 - 2 * r);
        g.globalAlpha > 0.01 && poser(g, "p" + i, x, y, u);
        g.globalAlpha = v * Math.min(1, 2 * r);
        g.globalAlpha > 0.01 && poser(g, i < 9 ? "p" + (i + 1) : "n", x, y, u);
        g.globalAlpha = 1;
      } else {
        /* le jardin remplit l'ouverture ; par son autre bout, on voit l'aquarium. La nacre de la coquille fermée s'efface par-dessus */
        const b = COQIMG.n[0], im = (c, a) => ((g.globalAlpha = a), g.drawImage(c, x + b[0] * u, y + b[1] * u, b[2] * u, b[3] * u), (g.globalAlpha = 1)), nacre = 1 - lis(0, 0.13, ouvre), f = lis(0.75, 1, u * z);
        vivant(A, t, k, mx, my);
        g.globalCompositeOperation = "destination-in";
        tour(g, x, y, u);
        g.fillStyle = "#000";
        g.fill();
        g.globalCompositeOperation = "destination-over";
        im(IM.t, 1);
        g.globalCompositeOperation = "source-over";
        im(IM.o, 1 - 0.6 * lis(q1, 1, q));
        nacre > 0.01 && im(IM.m, nacre);
        poser(g, "f1", x, y, u);
        f > 0.01 && ((g.globalAlpha = f), poser(g, "f2", x, y, u), (g.globalAlpha = 1));
      }
      /* Zeni, devant la coquille, les deux mains sur le bord */
      if (Z && !loin) {
        const s = 6.6 * u, zx = x + 196 * u, zy = y + 906 * u, V = Z.vb, r = 5.6 * s;
        g.globalAlpha = lis(0.02, 0.2, q);
        zx + (V[0] + V[2]) * s > 0 && g.drawImage(Z.c, zx + V[0] * s, zy + V[1] * s, V[2] * s, V[3] * s);
        [A.m1, A.m2].forEach((e) => x + e[0] * u + r > 0 && g.drawImage(Z.mn, x + e[0] * u - r, y + e[1] * u - r, 2 * r, 2 * r));
        g.globalAlpha = 1;
      }
    } else if (p >= 1 && A.S) vivant(A, t, 1, O.x, A.fy);
    /* bulles : elles montent, à l'aller comme au retour */
    A.B = A.B.filter((e) => t < e.t + e.l);
    A.B.forEach((e) => {
      const d = t - e.t;
      if (d < 0) return;
      const q = d / e.l;
      g.globalAlpha = Math.min(1, d / 90) * (1 - q * q);
      g.drawImage(bulle(), e.x + e.d * d + Math.sin(d / 170 + e.f) * 4 - e.r, e.y - e.v * d - e.r, e.r * 2, e.r * 2);
    });
    g.globalAlpha = 1;
  }
  /* la route, pour un écran donné. O : l'ouverture ; fy : hauteur vers laquelle on avance ; (cx, cy) : où passe la coquille, son point
     (gx, gy) dessus ; u0, u1, u2 : sa taille sur le bouton, au milieu, puis quand son bord a dépassé les quatre coins ; q1 : moment où elle
     passe à u1 ; k1 : taille du jardin vu dans l'ouverture à ce moment ; ex, ey : marges du jardin peint, ce que l'ouverture montre au-delà
     de l'écran tant qu'il est petit */
  function geo(PL) {
    const { w: W, h: H } = PL.W, O = ouverture(PL), Y = PL.Y[Math.min(2, PL.Y.length - 1)], fy = Math.min(H * 0.5, (O.y - O.ry + Y) / 2), u0 = 0.052, u1 = Math.min((0.88 * W) / 740, (0.44 * H) / 800);
    const u2 = (Math.hypot(Math.max(O.x, W - O.x), Math.max(fy, H - fy)) / RC) * 1.22, k1 = (RC * u1) / Math.hypot(Math.min(W, H * 1.15) * 0.5, H * 0.29);
    const G = { W, H, O, fy, u0, u1, u2, k1, q1: Math.log(u1 / u0) / Math.log(u2 / u0), gx: 425, gy: 505, cx: W / 2, cy: H * 0.45, bt: { x: W * 0.86, y: H - 110 } };
    let ex = 0, ey = 0;
    for (let q = G.q1 - 0.09; q <= 1; q += 0.02) {
      const { u, k, mx, my } = route(G, q), r = RX * u;
      ex = Math.max(ex, Math.min(r, mx) / k - O.x, Math.min(r, W - mx) / k - (W - O.x));
      ey = Math.max(ey, Math.min(r, my) / k - fy, Math.min(r, H - my) / k - (H - fy));
    }
    return Object.assign(G, { ex: Math.ceil(ex + 14), ey: Math.ceil(ey + 14) });
  }
  /* niveau : 0 = toutes les images de l'écran ; 1 = moins de pixels ; 2 = 60 par seconde. Monte si le dernier trajet n'a pas tenu */
  let niveau = 0;
  const suivre = (f) => (niveau < 2 && window.CalmosIPS && CalmosIPS.brut ? CalmosIPS.brut(f) : requestAnimationFrame(f)), arreter = (id) => (niveau < 2 && window.CalmosIPS && CalmosIPS.brut ? CalmosIPS.brutStop(id) : cancelAnimationFrame(id));
  const traine = (L) => {
    const T = [...L].sort((a, b) => a - b), base = T[T.length >> 3];
    return base > 40 || L.filter((d) => d > base * 1.6).length > L.length * 0.2;
  };
  const juger = (L) => L.length >= 20 && niveau < 2 && traine(L) && niveau++;
  /* o : { dans : #tank, W, H, PL, n, photo(ex, ey) : le jardin déjà peint, avec ses marges (instantane), bt : centre du bouton, sens, p, part() : la toile couvre l'écran,
     le vrai jardin peut se cacher, fin(p) } */
  /* la toile reste dans la page, vide et cachée, d'un trajet à l'autre : y ajouter ou en retirer un élément fait recalculer le style de
     toute la page (10 000 éléments), en plein mouvement */
  let billet = 0, efface = null; /* efface : le fondu de la fin, s'il est en cours */
  const ranger = (cv) => {
    cv.style.display = "none";
    efface && efface.cancel();
    efface = null;
    cv.width = cv.height = 1;
  };
  function toileDe(dans) {
    let cv = dans.querySelector(":scope > .cjplg");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "cjplg";
      ranger(cv);
      dans.appendChild(cv);
    }
    return cv;
  }
  function jouer(o) {
    couper();
    const cv = toileDe(o.dans), { W, H, PL } = o, z = Math.min(window.devicePixelRatio || 1, niveau ? 1.5 : 2, Math.sqrt(3e6 / (W * H)));
    billet++;
    efface && efface.cancel();
    efface = null;
    cv.width = Math.round(W * z);
    cv.height = Math.round(H * z);
    A = Object.assign({}, geo(PL), o, { cv, g: cv.getContext("2d"), z, B: [], q: o.p, dts: [], niv: niveau });
    A.S = o.photo(A.ex, A.ey);
    const g0 = LEV.reduce((a, q) => (q[0] < a[0] ? q : a)), g1 = LEV.reduce((a, q) => (q[1] - q[0] > a[1] - a[0] ? q : a));
    A.m1 = [g0[0] - 12, g0[1] - 26];
    A.m2 = [g1[0] - 8, g1[1] + 14];
    const vu = document.timeline.currentTime || performance.now(), ici = () => A && A.cv === cv;
    o.sens > 0 && souffle(vu, o.bt.x, o.bt.y, 7, 34);
    peindre(A, vu);
    cv.style.cssText = `width:${W}px;height:${H}px`;
    /* deux images avant de bouger : la toile est à l'écran, puis coin.js cache le jardin ; le mouvement ne paie rien de tout ça */
    A.raf = suivre((t) => {
      if (!ici()) return;
      peindre(A, t);
      A.part && A.part();
      A.raf = suivre((t) => {
        if (!ici()) return;
        A.der = t;
        peindre(A, t);
        A.raf = suivre(boucle);
      });
    });
    clearTimeout(A.garde);
    A.garde = setTimeout(() => A && A.fige == null && finir(), 4000);
  }
  function boucle(t) {
    if (!A) return;
    if (!A.cv.isConnected) return couper();
    /* calé sur le temps ; une image en retard fait un petit pas de plus, jamais un saut */
    const d = Math.max(0, t - A.der), q0 = A.q;
    A.der = t;
    if (A.fige != null) return peindre(A, t), void (A.raf = suivre(boucle));
    A.dts.push(d);
    if (A.dts.length === 14) A.lent = traine(A.dts); /* l'écran ne suit pas : le fond de l'aquarium va moins vite, sans s'arrêter */
    A.p = borne(A.p + (A.sens * Math.min(50, d)) / (A.sens > 0 ? ALLER : RETOUR));
    peindre(A, t);
    if (A.sens > 0 && q0 < A.q1 && A.q >= A.q1) souffle(t, A.cx + 60, A.cy + 40, 6, 150);
    if (A.sens < 0 && q0 > 0.12 && A.q <= 0.12) souffle(t, A.bt.x, A.bt.y - 14, 6, 30);
    if (A.sens > 0 ? A.p >= 1 : A.p <= 0) return juger(A.dts), finir();
    A.raf = suivre(boucle);
  }
  /* demi-tour : on repart de l'endroit exact où l'on est */
  function tourner(s) {
    if (s === A.sens) return;
    let a = 0, b = 1;
    for (let i = 0; i < 18; i++) {
      const m = (a + b) / 2;
      chemin(m, s) < A.q ? (a = m) : (b = m);
    }
    A.sens = s;
    A.p = borne((a + b) / 2);
  }
  /* arrive tout de suite au bout (fin normale, page cachée, téléphone trop lent) */
  function finir() {
    if (!A) return;
    const a = A;
    A = null;
    arreter(a.raf);
    clearTimeout(a.garde);
    const but = a.sens > 0 ? 1 : 0;
    a.fin && a.fin(but);
    const n = billet, libre = () => n === billet && a.cv.isConnected; /* pas reprise par un autre trajet */
    a.cv.style.pointerEvents = "none";
    /* la toile vit jusqu'au bout : les dernières bulles finissent de monter, les plantes se balancent encore pendant qu'elle s'efface */
    a.p = but;
    const suite = (t) => {
      if (!libre()) return;
      if (!but && !a.B.length) return ranger(a.cv);
      if (a.cv.width < 2) return;
      peindre(a, t);
      suivre(suite);
    };
    suivre(suite);
    if (!but) return void setTimeout(() => libre() && ranger(a.cv), 1300);
    /* le vrai jardin est dessous, au même endroit, ses plantes au même instant de leur balancement (coin.js, accorder) : la toile s'efface */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!libre()) return;
        efface = a.cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
        efface.onfinish = () => libre() && ranger(a.cv);
      }),
    );
  }
  function couper() {
    if (!A) return;
    arreter(A.raf);
    clearTimeout(A.garde);
    billet++;
    ranger(A.cv);
    A = null;
  }
  document.addEventListener("visibilitychange", () => document.hidden && finir());

  /* le jardin peint d'avance : c'est lui qu'on voit grandir dans l'ouverture. D, d'arrière en avant une fois trié : [z, image, x, y, l, h, plante].
     Le fond (nacre et premier étage de sable) sur une image, c ; les plantes et les étages suivants découpés sur une autre, at, pour que chaque
     plante continue de se balancer (vivant). L : ces morceaux. Un étage donne aussi sa bande utile : { y0, y1 } */
  function instantane(PL, n, D, ex, ey, vieux) {
    const { w, h } = PL.W, z = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / ((w + 2 * ex) * (h + 2 * ey)))), lw = Math.round((w + 2 * ex) * z), lh = Math.round((h + 2 * ey) * z);
    const neuve = (c, a, b) => (c && c.width === a && c.height === b ? c : toile(a, b)), bon = (i) => i.complete && i.naturalWidth;
    const c = neuve(vieux && vieux.c, lw, lh), g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, lw, lh);
    g.setTransform(z, 0, 0, z, ex * z, ey * z);
    interieur(g, PL, n, ex, ey);
    D.sort((a, b) => a[0] - b[0]);
    let fond = 1, der = null;
    const L = [];
    D.forEach(([, i, x, y, l, t, o]) => {
      if (!bon(i)) return;
      if (o.b == null) {
        if (fond) return g.drawImage(i, x, y, l, t);
        /* étages qui se suivent sans plante entre eux : un seul morceau */
        if (der) der.I.push([i, x, y, l, t]), (der.y0 = Math.min(der.y0, o.y0)), (der.y1 = Math.max(der.y1, o.y1));
        else L.push((der = { I: [[i, x, y, l, t]], y0: o.y0, y1: o.y1 }));
      } else (fond = 0), (der = null), L.push(Object.assign({ i }, o));
    });
    /* rangés les uns à côté des autres, avec 2 pixels d'écart */
    let px = 0, py = 0, ph = 0;
    L.forEach((e) => {
      if (e.I) (e.x = -ex), (e.w = w + 2 * ex), (e.y = e.y0), (e.h = Math.min(e.y1, h + ey) - e.y0);
      e.sw = Math.min(lw, Math.ceil(e.w * z));
      e.sh = Math.ceil(e.h * z);
      if (px + e.sw > lw) (px = 0), (py += ph + 2), (ph = 0);
      e.sx = px;
      e.sy = py;
      px += e.sw + 2;
      ph = Math.max(ph, e.sh);
    });
    const at = neuve(vieux && vieux.at, lw, Math.max(1, py + ph)), q = at.getContext("2d");
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.clearRect(0, 0, at.width, at.height);
    L.forEach((e) => {
      q.save();
      q.beginPath();
      q.rect(e.sx, e.sy, e.sw, e.sh);
      q.clip();
      if (e.I) q.translate(e.sx, e.sy), q.scale(e.sw / e.w, e.sh / e.h), q.translate(-e.x, -e.y), e.I.forEach(([i, x, y, l, t]) => q.drawImage(i, x, y, l, t)), delete e.I;
      else q.drawImage(e.i, e.sx, e.sy, e.sw, e.sh);
      q.restore();
    });
    chauffer([c, at]);
    return { c, at, L, ex, ey, w: w + 2 * ex, h: h + 2 * ey };
  }
  /* bouton Jardin de la barre : la même coquille que celle qui en sort, le jardin dedans ; pret = une récolte attend (fleur et bulles) */
  let ni = 0;
  const icone = (pret) => {
    const u = "cqi" + ++ni, t = (d, f, x = "") => `<path d="${d}" fill="${f}"${x}/>`, bul = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6f9fc"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.22}" r="${r * 0.74}" fill="#a4dde8"/><circle cx="${x - r * 0.32}" cy="${y - r * 0.36}" r="${r * 0.3}" fill="#fff"/>`;
    const fleur = (x, y, r) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r * 0.62}" rx="${r * 0.42}" ry="${r * 0.62}" fill="${a > 90 && a < 230 ? "#e0709a" : "#ff9fc0"}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.34}" fill="#ffd25e"/>`;
    return `<svg viewBox="0 0 48 48" aria-hidden="true"><g class="cjcq"><g transform="translate(-3 0)"><ellipse cx="26" cy="46" rx="13" ry="1.900" fill="#04202e" opacity=".28"/><image href="data:image/webp;base64,${COQIMG.p5[1]}" x="9.500" y=".5" width="31.200" height="45.700"/>` +
      `<clipPath id="${u}"><ellipse cx="25.300" cy="32.300" rx="7.900" ry="12.500" transform="rotate(-8 25.300 32.300)"/></clipPath><g clip-path="url(#${u})">` + t("M14 42.500c6-3 16-3 22 0V50H14z", "#eadcb4") + t("M14 42.500c6-3 16-3 22 0v1.300c-6-2.600-16-2.600-22 0z", "#fbf3d8") + "</g>" +
      t("M22.300 43.500c-4.300-4.300 1.200-8-2.200-13.200-1.700-2.600-1.300-6.200.6-9.300.4 3.300.6 5.200 2 7.500 3.300 5.500-.6 9.300 2.300 15z", "#2f8a58") + t("M23.600 43.500c-3.400-4.800.8-8.300-2.200-13.900-1.200-2.300-1.200-5.300-.7-8.600.4 3.300.6 5.200 2 7.500 3.300 5.500-.6 9.300 2.300 15z", "#5fc98a") +
      t("M27.600 43.500c4-3.700.6-7.300 4-11.500 1.700-2.200 1.700-5 1.100-8.300 2.600 3 3.700 6.300 1.900 9.600-2.600 4.400-.8 7-4.200 10.200z", "#6f9f36") + t("M27.600 43.500c4-3.700.6-7.300 4-11.500 1.700-2.200 1.700-5 1.100-8.300 1.200 3.200 1.400 6-.3 8.800-2.700 4.400-.7 7.300-2.800 11z", "#a9d65c") +
      (pret ? fleur(26.400, 32.500, 6.200) + bul(8, 12, 4) + bul(42, 14, 3.200) : fleur(26.600, 36.500, 4)) + "</g></g></svg>";
  };
  return {
    preparer, toileDe, interieur, ouverture, geo, instantane, jouer, couper, finir, icone, SABLE,
    pret: () => !!IM,
    actif: () => !!A,
    /* essais : fige le trajet à p, ou le laisse finir (null) */
    essai: (p) => A && ((A.fige = p), p == null || (A.p = p)),
    niveau: () => niveau,
    lent: () => niveau > 0 || !!(A && A.lent),
    p: () => (A ? A.p : null),
    sens: (s) => A && (s != null && tourner(s), A.sens),
  };
})();
