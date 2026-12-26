// Pêche, monde Mer de nuages (wd 5) : on pêche depuis une montgolfière. Gestes choisis par l'utilisateur dans une maquette :
//   1. toucher une ombre : la plume se pose devant le poisson, qui vient toujours ;
//   2. « Glisser » : il monte tout seul ; quand il tire, un petit coup de doigt dans le sens des flèches (souris et flèches du clavier aussi).
// La difficulté vient de la rareté (DEFI) : plus de flèches à la suite, plus vite, des feintes pour les épiques. Une erreur fait
// s'envoler une plume du fil ; sans plume, il lâche et l'ombre reste là pour retenter. Le légendaire et le coffre ne se perdent jamais.
// Ombres : épiques mauves, légendaire aux couleurs de son dessin (fondu), coffre bronze, les autres bleues.
// L'écran, la prise, le panier, l'almanach et les coffres sont ceux de jeu.js : PEPR.prise(poisson). Ici : le décor et la remontée,
// dans un seul canevas posé dans #pesc. Dessins : poissons-nuages.js (PENUD). Musique : musique-nuages.js. Tutoriel : à la fin.
// Sauvegarde : pe:nu = les 7 ombres à l'écran (sortir et revenir ne les rejoue pas), pe:nuh = ce que le joueur a déjà appris.
(() => {
  if (typeof PEF === "undefined" || !window.PENUD) return;
  let cv = null,
    cx = null,
    DEC = null;
  const PI2 = Math.PI * 2;
  const borne = (x, a, b) => (x < a ? a : x > b ? b : x),
    mix = (a, b, t) => a + (b - a) * t,
    doux = (t) => ((t = borne(t, 0, 1)), t * t * (3 - 2 * t)),
    vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)),
    alea = (a, b) => a + Math.random() * (b - a);
  const E = { W: 384, H: 780, u: 1, dpr: 1, t: 0, calme: false };
  /* ce que le joueur a déjà appris : les premiers gestes laissent plus de temps */
  const hint = { lance: 0, suit: 0, aide: 0, chemin: 0, feinte: 0, plume: 0 };
  const retenir = () => st.set("pe:nuh", { suit: hint.suit, chemin: hint.chemin, feinte: hint.feinte, plume: hint.plume });

  /* ---------- images : chaque dessin est tracé une fois à la bonne taille ---------- */
  const toile = (l, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(l));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  function image(src, l, h) {
    const o = { l, h, c: null };
    o.p = new Promise((ok) => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(3, E.dpr * 1.1);
        o.c = toile(l * k, h * k);
        o.c.getContext("2d").drawImage(im, 0, 0, o.c.width, o.c.height);
        ok(o);
      };
      im.onerror = () => ok(o);
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    });
    return o;
  }
  const poisson = (e) => {
    const l = e.l * E.u * 1.3225;
    return image(e.svg, l, l * e.asp);
  };
  /* les éclats : mauves pour les épiques, aux couleurs du dragon pour le légendaire */
  const ECLAT = { e: ["#d9a6ff", "#b56cf0"], l: ["#ffc65c", "#ff9d7a", "#ff9ccb", "#7fe3d4", "#b79bff"] },
    eclat = (r) => (ECLAT[r] ? ECLAT[r][Math.floor(Math.random() * ECLAT[r].length)] : "#ffe9a0");
  /* k : l'ombre n'a pas besoin de toute la finesse du dessin */
  const teinte = (o, couleur, k = 1) => {
    const c = toile(o.c.width * k, o.c.height * k),
      x = c.getContext("2d");
    x.drawImage(o.c, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = couleur;
    x.fillRect(0, 0, c.width, c.height);
    return { l: o.l, h: o.h, c };
  };
  /* l'ombre du légendaire : son propre dessin, réduit à quelques points puis agrandi ; il n'en reste que ses couleurs, fondues */
  const fondu = (o, base, k = 1) => {
    const s = teinte(o, base, k),
      x = s.c.getContext("2d"),
      p = toile(20, 20 * (o.c.height / o.c.width)),
      q = p.getContext("2d");
    q.imageSmoothingQuality = "high";
    q.drawImage(o.c, 0, 0, p.width, p.height);
    /* multipliées par elles-mêmes, les couleurs s'avivent ; le ventre blanc devient lilas, sinon il se perdrait dans les nuages */
    const v = toile(p.width, p.height);
    v.getContext("2d").drawImage(p, 0, 0);
    q.globalCompositeOperation = "multiply";
    q.drawImage(v, 0, 0);
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "rgba(150,110,235,.12)";
    q.fillRect(0, 0, p.width, p.height);
    x.imageSmoothingQuality = "high";
    x.globalCompositeOperation = "source-atop";
    x.globalAlpha = 0.88;
    x.drawImage(p, 0, 0, s.c.width, s.c.height);
    return s;
  };
  function halo(r, stops) {
    const k = 1,
      c = toile(r * 2 * k, r * 2 * k),
      x = c.getContext("2d"),
      g = x.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([o, s]) => g.addColorStop(o, s));
    x.fillStyle = g;
    x.fillRect(0, 0, r * 2, r * 2);
    return { l: r * 2, h: r * 2, c };
  }
  const pose = (o, x, y, s = 1, a = 1, r = 0, sy = s) => {
    if (!o.c || a <= 0) return;
    const q = cx.globalAlpha;
    cx.globalAlpha = q * a;
    if (r || s < 0 || sy < 0) {
      cx.save();
      cx.translate(x, y);
      r && cx.rotate(r);
      cx.scale(s, sy);
      cx.drawImage(o.c, -o.l / 2, -o.h / 2, o.l, o.h);
      cx.restore();
    } else cx.drawImage(o.c, x - (o.l * s) / 2, y - (o.h * sy) / 2, o.l * s, o.h * sy);
    cx.globalAlpha = q;
  };
  /* un dessin à demi transparent ne peut pas être coupé en tranches (les raccords se verraient) : on prépare 16 poses entières */
  function film(o, amp = 1, raide = 0.25) {
    const N = 16,
      n = 28,
      m = o.c.height * 0.14,
      A = [];
    for (let k = 0; k < N; k++) {
      const c = toile(o.c.width, o.c.height + 2 * m),
        x = c.getContext("2d"),
        ph = (k / N) * PI2;
      for (let i = 0; i < n; i++) {
        const a = Math.round((o.c.width * i) / n),
          b = Math.round((o.c.width * (i + 1)) / n),
          t = i / n,
          arr = Math.max(0, 1 - t - raide) / (1 - raide);
        x.drawImage(o.c, a, 0, b - a, o.c.height, a, m + Math.sin(ph + t * 4.2) * arr * arr * amp * o.c.width * 0.075, b - a, o.c.height);
      }
      A.push(c);
    }
    return { l: o.l, h: (o.h * (o.c.height + 2 * m)) / o.c.height, A };
  }
  function joue(f, x, y, { s = 1, sens = 1, ph = 0, a = 1, sy = 1, rot = 0 } = {}) {
    const c = f.A[((Math.floor((ph / PI2) * 16) % 16) + 16) % 16],
      q = cx.globalAlpha;
    cx.save();
    cx.globalAlpha = q * a;
    cx.translate(x, y);
    rot && cx.rotate(rot);
    cx.scale((Math.abs(sens) < 0.12 ? 0.12 * (sens < 0 ? -1 : 1) : sens) * s, s * sy);
    cx.drawImage(c, -f.l / 2, -f.h / 2, f.l, f.h);
    cx.restore();
  }
  /* La nage : le dessin est coupé en tranches, une onde part de la tête et grandit vers la queue. */
  function nage(o, x, y, { s = 1, sens = 1, rot = 0, ph = 0, amp = 1, a = 1, raide = 0.3, sy = 1, arc = 0 } = {}) {
    if (!o.c || a <= 0) return;
    const N = 16,
      L = o.l * s,
      H = o.h * s * sy,
      q = cx.globalAlpha;
    cx.save();
    cx.globalAlpha = q * a;
    cx.translate(x, y);
    rot && cx.rotate(rot);
    cx.scale(Math.abs(sens) < 0.12 ? 0.12 * (sens < 0 ? -1 : 1) : sens, 1);
    if (!amp) cx.drawImage(o.c, -L / 2, -H / 2, L, H);
    else {
      /* chaque tranche est inclinée pour rejoindre la suivante : la courbe du corps reste lisse */
      const pli = (t) => {
        const arr = Math.max(0, 1 - t - raide) / (1 - raide);
        return Math.sin(ph + t * 4.2) * arr * arr * amp * L * 0.075 + arc * L * ((2 * t - 0.94) ** 2 - 0.33);
      };
      for (let i = 0, a0 = pli(0); i < N; i++) {
        const a1 = pli((i + 1) / N),
          x0 = -L / 2 + (L * i) / N,
          k = ((a1 - a0) * N) / L,
          c = a0 - k * x0;
        cx.transform(1, k, 0, 1, 0, c);
        cx.drawImage(o.c, (o.c.width * i) / N, 0, o.c.width / N, o.c.height, x0, -H / 2, L / N + 0.7, H);
        cx.transform(1, -k, 0, 1, 0, -c);
        a0 = a1;
      }
    }
    cx.restore();
  }

  /* ---------- particules ---------- */
  let P = [];
  const souffle = (n, x, y, o = {}) => {
    if (P.length > 160) return;
    for (let i = 0; i < n; i++) {
      const an = o.an == null ? alea(0, PI2) : o.an + alea(-1, 1) * (o.ou || 0.6),
        v = alea(0.4, 1) * (o.v || 60) * E.u;
      P.push({
        x: x + alea(-1, 1) * (o.dx || 4),
        y: y + alea(-1, 1) * (o.dy || 4),
        vx: Math.cos(an) * v,
        vy: Math.sin(an) * v,
        g: (o.g || 0) * E.u,
        r: alea(0.5, 1) * (o.r || 5) * E.u,
        gr: o.gr || 0,
        c: o.c || "#fff",
        v: 0,
        d: alea(0.7, 1) * (o.d || 0.8),
        f: o.f || "rond",
        a: o.a || 1,
      });
    }
  };
  function particules(dt) {
    let k = 0;
    for (const p of P) {
      p.v += dt;
      if (p.v >= p.d) continue;
      P[k++] = p;
      p.vy += p.g * dt;
      p.vx *= 1 - 1.2 * dt;
      p.vy *= 1 - 1.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const f = p.v / p.d,
        r = p.r * (1 + p.gr * f);
      cx.globalAlpha = p.a * (1 - f * f);
      if (p.f === "bulle") {
        cx.strokeStyle = p.c;
        cx.lineWidth = 1.3 * E.u;
        cx.beginPath();
        cx.arc(p.x, p.y, r, 0, PI2);
        cx.stroke();
        cx.beginPath();
        cx.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.22, 0, PI2);
        cx.fillStyle = p.c;
        cx.fill();
      } else if (p.f === "etoile") {
        cx.fillStyle = p.c;
        cx.save();
        cx.translate(p.x, p.y);
        cx.rotate(p.v * 2);
        cx.beginPath();
        for (let i = 0; i < 8; i++) {
          const q = i % 2 ? r * 0.36 : r,
            b = (i * Math.PI) / 4;
          cx.lineTo(Math.cos(b) * q, Math.sin(b) * q);
        }
        cx.fill();
        cx.restore();
      } else {
        cx.fillStyle = p.c;
        cx.beginPath();
        cx.arc(p.x, p.y, r, 0, PI2);
        cx.fill();
      }
    }
    P.length = k;
    cx.globalAlpha = 1;
  }

  /* ---------- sons : une note douce, toujours dans le ton de la musique ---------- */
  let bus = null,
    echo = null;
  const sonne = () => {
    if (typeof AC === "undefined" || !AC || typeof mg === "undefined" || !mg || AC.state !== "running" || !prefs().sfx) return false;
    if (!bus || bus.context !== AC) {
      bus = AC.createGain();
      bus.gain.value = 1.6;
      bus.connect(mg);
      const d = AC.createDelay(1),
        f = AC.createGain(),
        l = AC.createBiquadFilter();
      d.delayTime.value = 0.29;
      f.gain.value = 0.3;
      l.type = "lowpass";
      l.frequency.value = 1700;
      echo = AC.createGain();
      echo.gain.value = 0.35;
      echo.connect(d);
      d.connect(l);
      l.connect(f);
      f.connect(d);
      l.connect(bus);
    }
    return true;
  };
  function note(m, v = 0.1, sorte = "harpe", quand = 0) {
    if (!sonne()) return;
    const t = AC.currentTime + quand,
      f = 440 * 2 ** ((m - 69) / 12),
      g = AC.createGain(),
      d = sorte === "bois" ? 0.28 : 1.1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + (sorte === "bois" ? 0.004 : 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(bus);
    g.connect(echo);
    [
      [1, 1],
      [2, sorte === "bois" ? 0.1 : 0.26],
      [3, sorte === "harpe" ? 0.09 : 0.03],
    ].forEach(([k, a]) => {
      const o = AC.createOscillator(),
        h = AC.createGain();
      o.frequency.value = f * k;
      h.gain.value = a;
      o.connect(h);
      h.connect(g);
      o.start(t);
      o.stop(t + d + 0.05);
    });
  }
  function plouf(v = 0.09, f0 = 420, f1 = 170) {
    if (!sonne()) return;
    const t = AC.currentTime,
      o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + 0.13);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(g);
    g.connect(bus);
    g.connect(echo);
    o.start(t);
    o.stop(t + 0.3);
  }
  const vibre = (p) => vib(p);

  /* ---------- une seule phrase à la fois : pendant le tutoriel, c'est Zeni qui parle ---------- */
  const guide = (i) => {
    const e = window.GUIDE && GUIDE.occupe() && GUIDE.etat();
    return !!e && e.id === "peche-nuages" && !e.fin && (i == null || e.i === i);
  };
  const dis = (t) => {
    const m = document.getElementById("m");
    if (!m || !cv || !cv.isConnected) return;
    const x = guide() ? "" : t;
    x && (m.textContent = T(x));
    m.classList.toggle("vide", !x);
  };
  const ouverte = () => {
    const e = document.getElementById("peov");
    return !e || !e.hidden;
  };
  let mainImg = null;
  function main(x, y, a = 1, appui = 0) {
    mainImg = mainImg || image(DEC.doigt, 44, 54);
    if (!mainImg.c) return;
    const u = E.u;
    if (appui > 0) {
      cx.globalAlpha = a * 0.5 * (1 - appui);
      cx.strokeStyle = "#fff";
      cx.lineWidth = 3 * u;
      cx.beginPath();
      cx.arc(x, y, (10 + 26 * appui) * u, 0, PI2);
      cx.stroke();
      cx.globalAlpha = 1;
    }
    pose(mainImg, x + 2 * u, y + 24 * u, u, a);
  }

  /* ---------- le monde ---------- */
  const GAMME = [65, 69, 72, 74, 77, 79, 81, 84, 86, 89, 93];
  let S = {},
    R = [],
    ciel,
    F = [],
    etat,
    L,
    bx,
    bvx,
    by,
    bs,
    pris,
    t0,
    G = null,
    envol = [],
    vent = [],
    echecs = 0,
    sc = null,
    tour = 0,
    choisi = null,
    faits = 0;
  const graine = (n) => () => ((n = (n * 16807) % 2147483647), n / 2147483647);
  const ECH = [0.4, 0.52, 0.68, 0.86, 1.15];
  /* une rangée de nuages : des grappes de boules peintes en trois tons, lumière en haut à gauche ; le dessin se répète sur les côtés */
  function rangee(k, W, u, dpr) {
    const s = ECH[k],
      g = graine(77 + k * 31),
      Tw = Math.round(W * 1.5),
      h = 250 * u,
      c = toile(Tw * dpr, h * dpr),
      x = c.getContext("2d");
    x.scale(dpr, dpr);
    const T = [
      ["#f3d6dc", "#fbe7e2", "#fff5ec"],
      ["#dccfec", "#f0e3f1", "#fff6f1"],
      ["#c6c6ee", "#e3e1f7", "#fffbfa"],
      ["#b3bfeb", "#d9e0f8", "#ffffff"],
      ["#a3b4e8", "#cfdaf7", "#ffffff"],
    ][k];
    const base = 60 * s * u,
      gr = x.createLinearGradient(0, base + 26 * s * u, 0, base + 150 * s * u);
    gr.addColorStop(0, T[1]);
    gr.addColorStop(1, T[0]);
    x.fillStyle = gr;
    x.fillRect(0, base, Tw, h);
    const G = [];
    let px = 0,
      n = 0;
    while (px < Tw - 20 * s * u) {
      const l = mix(70, 130, g()) * s * u,
        hh = mix(0.75, 1.2, g()),
        B = [];
      for (let i = 0; i < 6; i++) {
        const q = i / 5;
        B.push([
          px + l * (q - 0.5) * 1.25,
          base + (4 - Math.sin(Math.PI * q) * 20 * hh + mix(-4, 4, g())) * s * u,
          mix(15, 21, g()) * (0.72 + 0.55 * Math.sin(Math.PI * q)) * hh * s * u,
        ]);
      }
      G.push([n++ % 2, B]);
      px += l * mix(0.8, 1.0, g());
    }
    G.sort((a, b) => a[0] - b[0]).forEach(([, B]) => {
      [
        [1, 0, 0],
        [0.93, -0.1, -0.16],
        [0.76, -0.2, -0.36],
      ].forEach(([q, dx, dy], i) => {
        x.fillStyle = T[i];
        for (const d of [0, -Tw, Tw]) {
          x.beginPath();
          B.forEach(([X, Y, r]) => {
            x.moveTo(X + d + dx * r + r * q, Y + dy * r);
            x.arc(X + d + dx * r, Y + dy * r, r * q, 0, PI2);
          });
          x.fill();
        }
      });
    });
    /* le bas des grappes se fond dans la nappe */
    const f = x.createLinearGradient(0, base - 4 * s * u, 0, base + 26 * s * u);
    f.addColorStop(0, T[1] + "00");
    f.addColorStop(1, T[1]);
    x.fillStyle = f;
    x.fillRect(0, base - 4 * s * u, Tw, 30 * s * u);
    x.fillStyle = gr;
    x.fillRect(0, base + 25.5 * s * u, Tw, h);
    /* rides de la nappe */
    x.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const X = g() * Tw,
        Y = base + mix(34, 92, g()) * s * u,
        l = mix(16, 40, g()) * s * u;
      x.strokeStyle = T[2];
      x.globalAlpha = 0.6;
      x.lineWidth = 3.4 * s * u;
      for (const d of [0, -Tw, Tw]) {
        x.beginPath();
        x.moveTo(X + d - l, Y);
        x.quadraticCurveTo(X + d, Y - 6 * s * u, X + d + l, Y);
        x.stroke();
      }
      x.globalAlpha = 1;
    }
    return { c, l: Tw, h, s, base, v: [2, 3.4, 5, 7, 10][k] };
  }
  function peindreCiel(W, H, u, dpr) {
    const c = toile(W * dpr, H * dpr),
      x = c.getContext("2d");
    x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, 0, H * 0.56);
    [
      ["0", "#2f8fd0"],
      ["0.4", "#74c1e6"],
      ["0.72", "#c9e6ec"],
      ["0.9", "#ffe9cf"],
      ["1", "#ffd9c4"],
    ].forEach(([o, k]) => g.addColorStop(+o, k));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    /* soleil du matin, sans rayons */
    const sx = W * 0.82,
      sy = H * 0.43;
    const q = x.createRadialGradient(sx, sy, 0, sx, sy, 120 * u);
    q.addColorStop(0, "rgba(255,244,205,.95)");
    q.addColorStop(0.28, "rgba(255,238,196,.5)");
    q.addColorStop(1, "rgba(255,238,196,0)");
    x.fillStyle = q;
    x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff8e0";
    x.beginPath();
    x.arc(sx, sy, 26 * u, 0, PI2);
    x.fill();
    /* tours de nuages au loin */
    const r = graine(9),
      tour = (X, Y, k, T) => {
        const B = [
          [0, 0, 30],
          [-26, 10, 24],
          [28, 12, 22],
          [-8, -26, 24],
          [14, -22, 20],
          [2, -46, 17],
          [-48, 20, 18],
          [50, 22, 17],
          [-20, -10, 24],
        ];
        for (let p = 0; p < 3; p++)
          B.forEach(([a, b, q]) => {
            x.fillStyle = T[p];
            x.beginPath();
            x.arc(X + (a - p * 3.4) * k * u, Y + (b - p * 5) * k * u, q * k * u * (1 - p * 0.13), 0, PI2);
            x.fill();
          });
      };
    tour(W * 0.1, H * 0.445, 1.15, ["#e6d3e6", "#f7e6ea", "#fff6ee"]);
    tour(W * 0.62, H * 0.47, 0.72, ["#ecd6e2", "#fae8e6", "#fff8f0"]);
    tour(W * 1.0, H * 0.475, 0.85, ["#ecd2d8", "#fbe6de", "#fff6ea"]);
    /* fins voiles dans le haut du ciel */
    x.fillStyle = "#fff";
    for (let i = 0; i < 7; i++) {
      x.globalAlpha = 0.16 + r() * 0.12;
      const X = r() * W,
        Y = H * (0.06 + r() * 0.26),
        l = mix(40, 100, r()) * u;
      x.beginPath();
      x.ellipse(X, Y, l, 3.4 * u, -0.05, 0, PI2);
      x.ellipse(X + l * 0.4, Y + 8 * u, l * 0.6, 2.6 * u, -0.05, 0, PI2);
      x.fill();
    }
    x.globalAlpha = 1;
    return { c, l: W, h: H };
  }
  const yR = (k) => E.H * [0.485, 0.555, 0.665, 0.8, 0.965][k];
  const milieu = (k) => yR(k) + (yR(k + 1) - 38 * ECH[k + 1] * E.u - yR(k)) * 0.52 + 4 * E.u;
  const nacelle = () => [bx + 82 * bs, by + (262 - 173) * bs];
  /* une espèce prête pour la scène : celle de PEF et son dessin ; « coffre » = un coffre à deux ailes, 2 % comme ailleurs */
  const ESP = {};
  function espece(id) {
    if (ESP[id]) return ESP[id];
    if (id === "coffre")
      return (ESP[id] = {
        id,
        r: "r",
        coffre: 1,
        l: 70,
        asp: 100 / 120,
        aile: "plume",
        svg: (typeof PECSVG === "string" ? PECSVG : "<svg viewBox='0 0 120 100'></svg>").replace(
          "<svg ",
          '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="100" ',
        ),
      });
    const f = PEF.find((x) => x.id === id && x.wd === 5);
    return f ? (ESP[id] = Object.assign({ id, r: f.r, f }, PENUD.fiche(f))) : null;
  }
  /* une nouvelle ombre : mêmes chances qu'une prise des autres mondes (peRoll), sans doublon à l'écran */
  function tirer(r) {
    if (!r && Math.random() < 0.02 && !F.some((f) => f.e.coffre)) return espece("coffre");
    const p = r ? { r } : peRoll(),
      L = PEF.filter((f) => f.wd === 5 && f.r === p.r),
      M = L.filter((f) => !F.some((x) => x.e.id === f.id));
    return espece((M.length ? M : L)[Math.floor(Math.random() * (M.length || L.length))].id);
  }
  /* les ombres restent les mêmes d'une visite à l'autre : sortir et revenir ne les rejoue pas */
  const garder = () =>
    st.set(
      "pe:nu",
      F.concat(pris ? [pris.f] : []).map((f) => f.e.id),
    );
  /* les dessins se préparent au besoin (cent espèces d’avance rempliraient la mémoire) ; on ne garde que les dernières vues */
  function prep(e) {
    const N = S;
    if (N.f[e.id]) return N.f[e.id].tout;
    const u = E.u,
      im = (N.f[e.id] = poisson(e));
    N.ordre.push(e.id);
    if (N.ordre.length > 11) {
      const v = N.ordre.findIndex((id) => !F.some((f) => f.e.id === id) && !(pris && pris.f.e.id === id) && id !== e.id);
      if (v >= 0) {
        const [id] = N.ordre.splice(v, 1);
        delete N.f[id];
        delete N.o[id];
        delete N.a[id];
      }
    }
    return (im.tout = im.p.then(async () => {
      if (e.aile && !e.droit && !e.long) {
        const al = image(DEC.ailes[e.aile], e.l * u * 0.62, e.l * u * 0.65);
        await al.p;
        N.a[e.id] = al;
      }
      if (im.c)
        N.o[e.id] = film(
          e.r === "l" ? fondu(im, "#5a3fc0", 0.6) : teinte(im, e.r === "e" ? "#a02fc4" : e.coffre ? "#b9782c" : "#5560ae", 0.6),
          e.droit ? 0.5 : e.coffre ? 0.25 : 1.3,
        );
    }));
  }
  function creer(e, i) {
    prep(e);
    const r = 1 + (i % 3);
    return {
      e,
      r,
      x: alea(0, E.W),
      y: 0,
      d: Math.random() < 0.5 ? -1 : 1,
      sens: 0,
      v: alea(17, 27) * (e.r === "l" ? 1.25 : 1),
      ph: alea(0, 6),
      at: 0,
      peur: 0,
      saut: alea(3, 14),
      sy: 0,
    };
  }
  const M = {
    async charge() {
      const moi = tour,
        { W, H, u, dpr } = E;
      ciel = peindreCiel(W, H, u, dpr);
      R = [0, 1, 2, 3, 4].map((k) => rangee(k, W, u, dpr));
      bs = Math.min(0.74 * u, (H * 0.315) / 346);
      const N = {
        ballon: image(DEC.ballon, 200 * bs, 346 * bs),
        plume: image(DEC.plume, 22 * u, 33 * u),
        b1: image(DEC.petitBallon("#2e8fa3", "#fff1d6"), 24 * u, 36 * u),
        b2: image(DEC.petitBallon("#e5669a", "#fff1d6"), 15 * u, 22.5 * u),
        f: {},
        o: {},
        a: {},
        ordre: [],
      };
      await Promise.all([N.ballon.p, N.plume.p, N.b1.p, N.b2.p]);
      if (moi !== tour) return;
      N.lueur = halo(Math.round(60 * u), [
        [0, "rgba(255,226,140,.75)"],
        [0.5, "rgba(255,214,110,.28)"],
        [1, "rgba(255,214,110,0)"],
      ]);
      S = N;
      F.forEach((f) => prep(f.e));
      pris && prep(pris.f.e);
    },
    debut() {
      etat = "chasse";
      L = null;
      pris = null;
      echecs = 0;
      G = null;
      envol = [];
      bx = E.W * 0.36;
      bvx = 0;
      by = E.H * 0.09 + 173 * bs + 34 * E.u;
      F = [];
      t0 = 0;
      const g = st.get("pe:nu", null),
        l = (Array.isArray(g) ? g : []).slice(0, 7).map(espece).filter(Boolean);
      /* tout premier lancer : des ombres faciles d'abord, aucune épique */
      if (!l.length) ["c", "u", "c", "c", "r", "c", "u"].forEach((r, i) => F.push(creer(tirer(r), i)));
      else for (let i = 0; i < 7; i++) F.push(creer(l[i] || tirer(), i));
      F.forEach((f, i) => {
        f.x = E.W * (0.12 + ((i * 0.37) % 0.8));
      });
      vent = [...Array(7)].map(() => ({ x: alea(0, E.W), y: alea(0.34, 0.8) * E.H, l: alea(26, 60), v: alea(0.6, 1.2) }));
      garder();
      dis("Touche une ombre pour lancer ta plume.");
    },
    bouge(x, y) {
      trait(x, y);
    },
    haut(x, y) {
      trait(x, y, 1);
      G = null;
    },
    bas(x, y) {
      if (ouverte()) return;
      if (etat === "monte") {
        G = { x, y, d: null, n: 0 };
        return;
      }
      if (etat === "chasse" || etat === "attend") {
        if (y < yR(0) + 10 * E.u) {
          dis("Touche les nuages, plus bas.");
          return;
        }
        let k = 1;
        for (let i = 1; i < 4; i++) if (y > yR(i) - 8 * E.u) k = i;
        const [nx, ny] = nacelle();
        L = { x: borne(x, 26 * E.u, E.W - 26 * E.u), y: borne(y, milieu(1) - 6 * E.u, milieu(3) + 14 * E.u), k, x0: nx, y0: ny, t: 0 };
        /* le doigt vise l’ombre : la plume se pose toute seule juste devant elle, et c’est ce poisson-là qui vient */
        const c = F.filter((f) => !f.bond && S.o[f.e.id])
          .map((f) => [f, Math.hypot(f.x - x, (f.y - y) * 1.15)])
          .sort((a, b) => a[1] - b[1])[0];
        if (c && c[1] < 92 * E.u) {
          const f = c[0];
          let d = f.d;
          if (f.x + d * 60 * E.u < 30 * E.u || f.x + d * 60 * E.u > E.W - 30 * E.u) d = f.x < E.W / 2 ? 1 : -1;
          f.d = d;
          L.elu = f;
          L.k = f.r;
          L.x = borne(f.x + d * (Math.min(f.e.l, 110) * 0.5 + 26) * E.u, 26 * E.u, E.W - 26 * E.u);
          L.y = f.y;
          f.vu = 1;
          f.at = 0.9;
          f.saut = Math.max(f.saut, 5);
        }
        etat = "vol";
        note(77, 0.05);
        dis("");
      }
    },
    maj(dt) {
      const { W, H, u } = E;
      t0 += dt;
      sc && sc.classList.toggle("numonte", etat === "monte");
      /* pendant la remontée, la montgolfière suit son poisson, avec du poids */
      const dec = 82 * bs,
        cible = etat === "monte" ? borne(mix(W * 0.45, pris.x, 0.62), 30 * u, W - 20 * u) - dec : W * 0.36 + Math.sin(E.t * 0.35) * 16 * u;
      const k = etat === "monte" ? 13 : 3,
        am = etat === "monte" ? 6 : 3.2;
      bvx += ((cible - bx) * k - bvx * am) * dt;
      bx += bvx * dt;
      for (let i = envol.length; i--;) {
        const p = envol[i];
        p.t += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 26 * u * dt;
        p.vx *= 1 - 0.8 * dt;
        if (p.t > 1.7) envol.splice(i, 1);
      }
      const boY = E.H * 0.09 + 173 * bs + 34 * u + Math.sin(E.t * 0.9) * 4 * u;
      by = vers(by, boY, 4, dt);
      for (const f of F) {
        if (f.bond) {
          bondit(f, dt);
          continue;
        }
        f.ph += dt * (5 + f.v * 0.09);
        f.sens = vers(f.sens, f.d, 3.4, dt);
        f.at = Math.max(0, f.at - dt);
        f.peur = Math.max(0, f.peur - dt);
        const s = ECH[f.r] + 0.14;
        let v = f.v * s * u * (f.peur ? 3.4 : 1),
          ty = 0;
        if ((etat === "vol" && L.elu === f) || (choisi === f && guide(0))) v *= 0.25; /* il ralentit et regarde la plume arriver */
        else if (etat === "attend" && L.k && (L.elu ? L.elu === f : Math.abs(f.r - L.k) <= 1)) {
          const dx = (L.x - f.x) * f.d,
            pres = Math.abs(L.x - f.x);
          if ((dx > 0 && dx < 190 * u) || f.vu) {
            if (!f.vu) {
              f.vu = 1;
              f.at = 0.9;
              note(81, 0.045);
            }
            f.d = Math.sign(L.x - f.x) || 1;
            v = Math.max(v * 1.9, 62 * u);
            ty = L.y - milieu(f.r);
            if (pres < 16 * u && Math.abs(f.y - L.y) < 24 * u) {
              mord(f);
              break;
            }
          } else if (L.a > 1.6 && !F.some((g) => g.vu)) {
            const g = F.filter((g) => Math.abs(g.r - L.k) <= 1).sort((a, b) => Math.abs(a.x - L.x) - Math.abs(b.x - L.x))[0];
            if (g) {
              g.vu = 1;
              g.at = 0.9;
            }
          }
        } else if (!(etat === "vol" && L.elu === f)) f.vu = 0;
        f.sy = vers(f.sy, ty, 2.4, dt);
        f.x += f.d * v * dt;
        f.y = milieu(f.r) + f.sy + Math.sin(E.t * 0.6 + f.ph * 0.1) * 5 * s * u;
        const m = 60 * u;
        if (f.x < -m) {
          f.d = 1;
          f.x = -m;
        }
        if (f.x > W + m) {
          f.d = -1;
          f.x = W + m;
        }
        /* de temps en temps, un poisson saute hors des nuages */
        f.saut -= dt;
        if (f.saut < 0) elan(f, s);
        if (f.vu || f.peur) f.saut = Math.max(f.saut, 4);
      }
      if (etat === "vol") {
        L.t += dt / 0.55;
        if (L.t >= 1) {
          etat = "attend";
          L.a = 0;
          ouate(L.x, L.y, 1, 9);
          plouf(0.05, 300, 180);
          dis("Il vient voir ta plume…");
        }
      } else if (etat === "attend") L.a += dt;
      else if (etat === "monte") monte(dt);
      vent.forEach((v) => {
        v.x += (etat === "monte" ? pris.vv * 1.1 + Math.sign(pris.vv || 1) * 26 * u : 24 * u) * v.v * dt;
        if (v.x > W + 80 * u) v.x = -70 * u;
        if (v.x < -80 * u) v.x = W + 70 * u;
      });
    },
    dessine() {
      const { W, H, u, t } = E;
      pose(ciel, W / 2, H / 2);
      pose(S.b1, ((W * 0.86 + t * 2.2 * u) % (W + 80)) - 20, H * 0.29 + Math.sin(t * 0.5) * 3);
      pose(S.b2, W * 0.2 + ((t * 1.3 * u) % (W * 0.9)), H * 0.385 + Math.sin(t * 0.4 + 2) * 2);
      const par = (bx - W * 0.36) * -0.1;
      for (let k = 0; k < 5; k++) {
        const r = R[k],
          d = (((t * r.v * (E.calme ? 0 : 1) * u - par * r.s) % r.l) + r.l) % r.l,
          y = yR(k) - r.base;
        for (let x = d - r.l; x < W; x += r.l) if (x + r.l > 0) cx.drawImage(r.c, x, y, r.l, r.h);
        for (const f of F) if (f.r === k) ombre(f, r.s + 0.14);
        if (L && L.k === k && etat === "attend")
          pose(S.plume, L.x + Math.sin(t * 2) * 1.5, L.y - 13 * u + Math.sin(t * 2.6) * 2 * u, 1, 1, Math.sin(t * 1.7) * 0.12);
      }
      cx.lineCap = "round";
      if (etat === "monte") {
        cx.strokeStyle = "#fff";
        vent.forEach((v, i) => {
          cx.globalAlpha = 0.42;
          cx.lineWidth = 2 * u;
          const s = Math.sign(pris.vv || 1);
          cx.beginPath();
          cx.moveTo(v.x, v.y);
          cx.quadraticCurveTo(v.x + s * v.l * 0.5 * u, v.y - 5 * u, v.x + s * v.l * u, v.y);
          cx.stroke();
        });
        cx.globalAlpha = 1;
      }
      /* ligne et montgolfière */
      const [nx] = nacelle(),
        pen = borne(bvx * 0.0006, -0.11, 0.11) + Math.sin(t * 0.8) * 0.012,
        tx = bx + (82 * Math.cos(pen) - 209 * Math.sin(pen)) * bs,
        ny = by + (-120 + 82 * Math.sin(pen) + 209 * Math.cos(pen)) * bs;
      if (etat !== "chasse" || pris) {
        let x,
          y,
          sag = 26 * u,
          or = 0;
        if (etat === "vol") {
          const q = doux(L.t);
          x = mix(L.x0, L.x, q);
          y = mix(L.y0, L.y, q) - Math.sin(Math.PI * q) * 54 * u;
          L.cx = x;
          L.cy = y;
          sag = -10 * u;
        } else if (etat === "attend") {
          x = L.x;
          y = L.y - 28 * u;
        } else if (pris) {
          x = pris.x;
          y = pris.y - 6 * u;
          sag = pris.mode === "fleche" ? 2 : 14 * u + Math.sin(t * 9) * 5 * u * pris.onde;
          or = pris.or;
        }
        if (x != null) {
          cx.strokeStyle = or > 0.5 ? "#ffe08a" : "#ffffff";
          cx.globalAlpha = 0.9;
          cx.lineWidth = (or > 0.5 ? 2.4 : 1.6) * u;
          cx.beginPath();
          cx.moveTo(tx, ny);
          const mx = (tx + x) / 2,
            my = Math.max(ny, mix(ny, y, 0.6)) + sag;
          cx.quadraticCurveTo(mx, my, x, y);
          cx.stroke();
          cx.globalAlpha = 1;
          if (pris) plumes(tx, ny, mx, my, x, y);
        }
      }
      if (etat === "vol") pose(S.plume, L.cx, L.cy, 1, 1, L.t * 5);
      cx.save();
      cx.translate(bx, by - 120 * bs);
      cx.rotate(pen);
      pose(S.ballon, 0, 120 * bs);
      cx.restore();
      envol.forEach((p) => pose(S.plume, p.x, p.y, 0.95, Math.min(1, (1.7 - p.t) * 2), Math.sin(p.t * 4 + p.x) * 0.7));
      if (pris) {
        const P = pris,
          tr = P.mode === "fleche" && !E.calme ? Math.sin(t * 46) * 1.1 * u : 0;
        P.or > 0.05 && pose(S.lueur, P.x, P.y, 0.9 + P.or * 0.4, P.or * 0.85);
        vole(P.f.e, P.x + tr, P.y, P.sens, P.ph, P.rot, 1, { amp: P.mode === "fleche" ? 1.25 : 1 + P.or * 0.5 });
        fleches();
      }
    },
    dessus() {
      const { u, t, W, H } = E;
      if (!hint.lance && etat === "chasse" && t0 > 1.2 && !guide() && !ouverte()) {
        const f = F.filter((f) => !f.bond && f.r > 1 && f.x > 70 * u && f.x < W - 70 * u && f.sens * f.d > 0.8).sort((a, b) => a.e.l - b.e.l)[0];
        if (f) {
          const c = (t0 % 2.4) / 2.4,
            x = f.x;
          hint.x = vers(hint.x || x, x, 5, 0.016);
          hint.y = vers(hint.y || f.y, f.y, 5, 0.016);
          main(hint.x, hint.y - 6 * u + (c < 0.3 ? (0.3 - c) * 40 * u : 0), Math.min(1, c * 5, (1 - c) * 5), c > 0.3 ? (c - 0.3) / 0.7 : 0);
        }
      }
      /* la main montre le glissement tant qu’il n’est pas compris */
      if (etat === "monte" && pris.mode === "fleche" && !pris.faux && (hint.suit < 2 || hint.aide) && !guide()) {
        const P = pris,
          v = DIRS[P.q[P.i]],
          c = (P.at % 1.15) / 1.15,
          q = doux((c - 0.18) / 0.5),
          l = 52 * u;
        main(
          borne(P.x, 110 * u, W - 110 * u) + v[0] * (q - 0.5) * 2 * l,
          Math.min(H * 0.84, Math.max(H * 0.66, P.y + 120 * u)) + v[1] * (q - 0.5) * 2 * l,
          Math.min(1, c * 7, (1 - c) * 4),
          c > 0.12 && c < 0.75 ? 0.05 : 0,
        );
      }
    },
  };
  const DIRS = { g: [-1, 0], d: [1, 0], h: [0, -1], b: [0, 1] },
    demi = (e, v) => (v[0] ? Math.min(e.l * 0.62, 92) : Math.min(e.l * (e.asp || 0.64) * 0.62, 62)) * E.u;
  /* ce que le fil peut encore supporter : autant de plumes accrochées près du poisson */
  function plumes(x0, y0, x1, y1, x2, y2) {
    const u = E.u,
      P = pris,
      n = P.plumes;
    if (!n) return;
    const L = Math.hypot(x2 - x0, y2 - y0),
      e = Math.min(23 * u, (L * 0.72) / n),
      d0 = Math.min(L * 0.3, demi(P.f.e, [0, 1]) + 14 * u);
    for (let i = 0; i < n; i++) {
      const t = borne(1 - (d0 + i * e) / Math.max(1, L), 0.04, 0.98),
        a = (1 - t) * (1 - t),
        b = 2 * t * (1 - t),
        c = t * t;
      pose(S.plume, a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2 + 8 * u, 0.92, 1, Math.sin(E.t * 2.4 + i * 1.3) * 0.16 + (i % 2 ? 0.5 : -0.5));
    }
  }
  /* les flèches : les grandes, dorées, disent le geste à faire ; la petite blanche annonce la suivante */
  function chevron(x, y, v, z, l, c, a) {
    cx.globalAlpha = a;
    const [vx, vy] = v,
      px = -vy,
      py = vx;
    for (const [w, k] of [
      [l + 6 * E.u, "#35478f"],
      [l, c],
    ]) {
      cx.lineWidth = w;
      cx.strokeStyle = k;
      cx.beginPath();
      cx.moveTo(x - vx * z * 0.72 + px * z, y - vy * z * 0.72 + py * z);
      cx.lineTo(x, y);
      cx.lineTo(x - vx * z * 0.72 - px * z, y - vy * z * 0.72 - py * z);
      cx.stroke();
    }
  }
  function fleches() {
    const u = E.u,
      P = pris;
    if (P.mode !== "fleche") return;
    cx.lineCap = cx.lineJoin = "round";
    const faux = P.faux > 0,
      d0 = faux && P.feinte ? P.feinte : P.q[P.i],
      v = DIRS[d0],
      q = P.libre ? 0 : P.at / P.tps,
      presse = borne((q - 0.5) / 0.5, 0, 1),
      pop = doux(P.at / 0.12),
      dep = demi(P.f.e, v) + 24 * u,
      pas = 24 * u,
      z = 18 * u * (0.62 + 0.38 * pop) * (1 + 0.1 * presse * Math.sin(E.t * 24)),
      va = E.calme ? 0 : Math.sin(E.t * 9) * 3 * u;
    const c = faux ? "#efe8ff" : presse > 0.02 ? melange("#ffd964", "#ff8f5e", presse) : "#ffd964";
    for (let i = 0; i < (faux ? 1 : 3); i++) {
      const k = (((E.t * 2.2 - i * 0.33) % 1) + 1) % 1,
        D = dep + i * pas + va;
      chevron(P.x + v[0] * D, P.y + v[1] * D, v, z, 8 * u, c, faux ? 0.7 : i === Math.floor((E.t * 6.6) % 3) ? 1 : 0.82 + 0.1 * (1 - k));
    }
    const n = !faux && P.q[P.i + 1];
    if (n) {
      const w = DIRS[n],
        D = dep + 2 * pas + (w[0] === v[0] && w[1] === v[1] ? 6 : 14) * u;
      for (let i = 0; i < 2; i++) {
        const K = (i + 1) * 17 * u + (w[0] === v[0] && w[1] === v[1] ? 0 : 8 * u);
        chevron(P.x + v[0] * D + w[0] * K, P.y + v[1] * D + w[1] * K, w, 9.5 * u, 4.6 * u, "#ffffff", 0.95);
      }
    }
    cx.globalAlpha = 1;
  }
  const melange = (a, b, q) => {
    const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
      A = f(a),
      B = f(b);
    return `rgb(${A.map((x, i) => Math.round(mix(x, B[i], q))).join()})`;
  };

  function ouate(x, y, s, n) {
    souffle(n, x, y, { an: -Math.PI / 2, ou: 1.5, v: 46 * s, r: 9 * s, gr: 0.7, d: 0.75, dx: 10 * s, a: 0.9 });
  }
  /* ---------- le saut : l’ombre prend son élan et passe derrière le nuage de devant, le poisson en jaillit, suit un vrai arc et replonge derrière lui ---------- */
  const taille = (f, s) => s * (f.e.long ? 0.78 : f.e.id === "trio" ? 1.02 : 1.12);
  const longueur = (f, s) => f.e.l * 1.3225 * E.u * taille(f, s),
    crete = (f) => yR(f.r + 1) - 17 * ECH[f.r + 1] * E.u;
  const nagey = (f, s) => milieu(f.r) + f.sy + Math.sin(E.t * 0.6 + f.ph * 0.1) * 5 * s * E.u;
  function elan(f, s) {
    const u = E.u,
      W = E.W,
      len = longueur(f, s),
      place = f.d > 0 ? W - 26 * u - f.x : f.x - 26 * u,
      haut = Math.min(1.5, Math.max(0.75, len / (95 * u)));
    f.saut = alea(9, 22);
    if (E.calme || f.x < 20 * u || f.x > W - 20 * u) return;
    const y0 = yR(f.r + 1) + len * 0.5,
      H = y0 - (crete(f) - len * (f.e.long ? 0.3 : 0.44) - (14 + alea(0, 20)) * u * s * 1.4),
      D = Math.min(H * alea(1.35, 1.75), place - 34 * u);
    if (D < H * 0.75) {
      f.saut = alea(1.5, 4);
      return;
    }
    const T = 1.06 + 0.3 * haut + alea(-0.04, 0.08),
      g = (8 * H) / (T * T);
    f.bond = {
      ph: "elan",
      t: 0,
      te: 0.46 + 0.1 * haut,
      y0,
      ya: f.y,
      vx: (f.d * D) / T,
      v: f.v * s * u,
      g,
      v0: (g * T) / 2,
      vy: 0,
      rot: 0,
      len,
      s,
      arc: borne(((len * g * T * T) / (D * D)) * 0.045, 0.02, f.e.long ? 0.05 : 0.085),
    };
  }
  function bondit(f, dt) {
    const b = f.bond,
      u = E.u,
      yc = crete(f);
    b.t += dt;
    f.sens = vers(f.sens, f.d, 8, dt);
    if (b.ph === "elan") {
      /* il accélère et s’enfonce derrière le nuage */
      const q = Math.min(1, b.t / b.te);
      f.ph += dt * (9 + 14 * q);
      f.x += (f.d * b.v * (1 + q * 1.5) + b.vx * 0.35 * q * q) * dt;
      f.y = mix(b.ya, b.y0, q * q * (1.6 - 0.6 * q));
      b.rot = f.d * 0.5 * Math.sin(Math.PI * Math.min(1, q * 1.1)) * (1 - q * 0.4);
      if (b.t > b.te + 0.09) {
        b.ph = "air";
        b.t = 0;
        b.vy = -b.v0;
        f.y = b.y0;
        b.rot = f.d * Math.atan2(b.vy, Math.abs(b.vx));
        b.dehors = 0;
      }
    } else if (b.ph === "air") {
      /* un vrai arc : une vitesse au départ, puis la gravité */
      f.x += b.vx * dt;
      f.y += b.vy * dt + 0.5 * b.g * dt * dt;
      b.vy += b.g * dt;
      const a = f.d * Math.atan2(b.vy, Math.abs(b.vx) + 1);
      b.rot = vers(b.rot, a * 0.94, 15, dt);
      f.ph += dt * (6 + 13 * Math.max(0, -b.vy / b.v0) + 5 * Math.max(0, b.vy / b.v0));
      const nez = f.y + Math.sin(a * f.d) * b.len * 0.38;
      if (!b.dehors && nez < yc) {
        b.dehors = 1;
        gerbe(f.x + f.d * b.len * 0.2, yc, b.s, b.vx * 0.25, 9);
      }
      if (b.dehors === 1) {
        b.gt = (b.gt || 0) - dt;
        if (b.vy < 0 && f.y > yc - b.len * 0.5 && b.gt <= 0) {
          b.gt = 0.035;
          souffle(1, f.x - f.d * b.len * 0.3, Math.min(yc, f.y + b.len * 0.25), {
            an: -Math.PI / 2,
            ou: 0.7,
            v: 34 * b.s,
            r: 5.5 * b.s,
            gr: 1.1,
            d: 0.5,
            dx: 7 * b.s * u,
            a: 0.85,
          });
        }
      }
      if (b.dehors && b.dehors < 2 && b.vy > 0 && nez > yc) {
        b.dehors = 2;
        gerbe(f.x + f.d * b.len * 0.3, yc, b.s, b.vx * 0.18, 11);
      }
      if (b.vy > 0 && f.y >= b.y0) {
        b.ph = "retour";
        b.t = 0;
        f.sy = 0;
      }
    } else {
      /* l’ombre ressort doucement du nuage et reprend sa nage */
      const q = Math.min(1, b.t / 0.75),
        z = 1 - (1 - q) * (1 - q);
      f.ph += dt * (12 - 6 * q);
      f.x += mix(b.vx * 0.55, f.d * b.v, doux(q * 1.3)) * dt;
      f.y = mix(b.y0, nagey(f, b.s), z);
      b.rot = -f.d * 0.42 * Math.sin(Math.PI * q) * (1 - q * 0.5);
      if (q >= 1) f.bond = null;
    }
  }
  /* bouffée de nuage au passage : elle s’ouvre des deux côtés et suit un peu l’élan */
  function gerbe(x, y, s, vx, n) {
    const u = E.u;
    for (let i = 0; i < n; i++) {
      const k = (i / (n - 1)) * 2 - 1;
      souffle(1, x + k * 9 * s * u, y + 3 * s * u, {
        an: -Math.PI / 2 + k * 1.05 + (vx / (400 * u)) * 0.5,
        ou: 0.25,
        v: (62 - 20 * Math.abs(k)) * s,
        r: (10 - 3 * Math.abs(k)) * s,
        gr: 0.8,
        d: 0.62,
        dx: 4 * s * u,
        a: 0.92,
      });
    }
  }
  function ombre(f, s) {
    const u = E.u,
      e = f.e,
      b = f.bond;
    if (!S.o[e.id]) {
      prep(e);
      return;
    }
    if (b && b.ph === "air") {
      const a = Math.min(1, b.t / 0.18),
        z = b.vy / b.v0;
      vole(e, f.x, f.y, f.sens, f.ph, b.rot, taille(f, s), {
        amp: 0.65 + 1.1 * Math.max(0, -z) * (1.2 - a * 0.2) + 0.5 * Math.max(0, z),
        arc: b.arc * (1 - Math.min(1, Math.abs(z)) * 0.55),
      });
      return;
    }
    joue(S.o[e.id], f.x, f.y, { s: taille(f, s), rot: b ? b.rot : 0, sens: e.droit ? 1 : f.sens, ph: f.ph, a: (f.vu ? 0.72 : 0.5) + (e.r === "l" ? 0.22 : 0), sy: 0.74 });
    if ((e.r === "l" || e.r === "e") && Math.sin(f.ph * 0.3) > 0.7)
      souffle(1, f.x, f.y, { f: "etoile", c: eclat(e.r), r: 4 * s, v: 12, d: 0.8, dx: 16 * u });
    if (f.at > 0) {
      const k = Math.min(1, (0.9 - f.at) * 6);
      cx.globalAlpha = Math.min(1, f.at * 4);
      cx.fillStyle = "#ff8a5c";
      cx.font = `900 ${24 * k * u}px "Nunito Sans", system-ui, sans-serif`;
      cx.textAlign = "center";
      cx.fillText("!", f.x, f.y - 20 * s * u);
      cx.globalAlpha = 1;
    }
  }
  function vole(e, x, y, sens, ph, rot, s, o = {}) {
    if (!S.f[e.id] || !S.f[e.id].c) {
      prep(e);
      return;
    }
    const u = E.u,
      al = S.a[e.id],
      bat = Math.sin(ph * 1.15),
      p = e.l * u * 1.15 * s,
      dc = p * 0.045 * sens;
    const aile = (k, a) => {
      cx.save();
      cx.globalAlpha *= a;
      cx.translate(x, y);
      cx.rotate(rot);
      cx.translate(dc, 0);
      cx.scale(sens * s, s * k);
      cx.drawImage(al.c, -al.l * 0.92, -al.h * 0.93, al.l, al.h);
      cx.restore();
    };
    /* lettres et trio : on doit pouvoir les lire, ils ne se retournent jamais */
    if (e.droit) {
      nage(S.f[e.id], x, y + Math.sin(ph * 0.5) * 1.6 * u, {
        s,
        sens: 1,
        rot: rot * 0.3 + Math.sin(ph * 0.35) * 0.05,
        ph: ph * 0.7,
        amp: 0.55,
        raide: 0.05,
      });
      return;
    }
    const A = o.amp || 1,
      arc = o.arc || 0;
    if (e.long) {
      nage(S.f[e.id], x, y, { s, sens, rot: rot * 0.6, ph: ph * 0.6, amp: 1.9 * (o.amp ? 0.5 + 0.5 * A : 1), raide: 0.12, arc });
      Math.random() < 0.3 &&
        souffle(1, x - sens * p * 0.4, y, {
          f: "etoile",
          c: ["#ffe9a0", "#ffb8dc", "#b9d0ff"][Math.floor(Math.random() * 3)],
          r: 6,
          v: 16,
          d: 1.1,
          dx: p * 0.3,
          dy: 14,
        });
      return;
    }
    al && aile(0.72 + 0.34 * bat, 0.7);
    nage(S.f[e.id], x, y, { s, sens, rot, ph, amp: 1.1 * A, arc });
    al && aile(-0.12 + 0.98 * bat, 0.96);
  }
  /* ---------- la remontée : le poisson monte tout seul ; quand il tire, un petit coup de doigt dans le sens des flèches ----------
     t : secondes pour monter sans aide · pause : entre deux tirages · temps : pour répondre · sens : directions possibles · suite : chances d’un chemin de 1, 2 ou 3 flèches
     elan : ce qu’un bon coup fait gagner · recul : ce qu’une erreur fait perdre · feinte : chances que la première flèche mente */
  const DEFI = {
    c: [{ t: 13, pause: [0.85, 1.35], temps: 1.36, sens: "gd", suite: [1], elan: 0.12, recul: 0.04 }],
    u: [{ t: 16, pause: [0.8, 1.25], temps: 0.89, sens: "gdh", suite: [0.7, 0.3], elan: 0.0745, recul: 0.05 }],
    r: [{ t: 22, pause: [0.75, 1.2], temps: 0.74, sens: "gdhb", suite: [0.36, 0.44, 0.2], elan: 0.051, recul: 0.06 }],
    e: [{ t: 30, pause: [0.7, 1.15], temps: 0.68, sens: "gdhb", suite: [0.22, 0.43, 0.35], elan: 0.033, recul: 0.05, feinte: 0.42 }],
    l: [
      { t: 58, pause: [0.75, 1.2], temps: 0.81, sens: "gdhb", suite: [0.5, 0.5], elan: 0.024, recul: 0.03 },
      { t: 58, pause: [0.65, 1.05], temps: 0.74, sens: "gdhb", suite: [0.2, 0.42, 0.38], elan: 0.02, recul: 0.03 },
      { t: 58, pause: [0.65, 1.05], temps: 0.7, sens: "gdhb", suite: [0.28, 0.4, 0.32], elan: 0.02, recul: 0.03, feinte: 0.4 },
    ],
    /* le coffre : un cran au-dessus des épiques, et une erreur le fait bien redescendre ; il ne se perd jamais */
    coffre: [{ t: 38, pause: [0.65, 1.05], temps: 0.66, sens: "gdhb", suite: [0.2, 0.42, 0.38], elan: 0.028, recul: 0.07, feinte: 0.42 }],
  };
  const PLUMES = { c: 5, u: 4, r: 3, e: 3, l: 0 };
  const MOT = {
    c: "Glisse ton doigt dans le sens des flèches.",
    u: "Les flèches vont aussi vers le haut.",
    r: "Suis le chemin, une flèche après l’autre.",
    e: "Attention, il fait des feintes.",
    l: "Le légendaire ! Ton fil ne lâchera jamais.",
  };
  function mord(f) {
    const u = E.u,
      r = f.e.r;
    etat = "monte";
    ouate(f.x, f.y, 1.2, 14);
    plouf(0.08, 360, 200);
    vibre(30);
    note(72, 0.08);
    note(77, 0.07, "harpe", 0.08);
    r === "l" && [84, 89, 93].forEach((m, i) => note(m, 0.07, "harpe", 0.2 + i * 0.12));
    pris = {
      f,
      x: f.x,
      y: f.y,
      x0: f.x,
      y0: f.y,
      p: 0,
      pv: 0,
      or: 0,
      onde: 0,
      sens: f.sens,
      ph: f.ph,
      rot: 0,
      t: 0,
      pas: 0,
      vv: 0,
      oy: 0,
      toy: 0,
      D: DEFI[f.e.coffre ? "coffre" : r],
      k: 0,
      c: borne(f.x, 60 * u, E.W - 60 * u),
      mode: "monte",
      mt: 0,
      evt: 1.15,
      q: [],
      i: 0,
      at: 0,
      tps: 1,
      faux: 0,
      feinte: null,
      plumes: f.e.coffre ? 0 : PLUMES[r],
      serie: 0,
      lib: 0,
      ratees: 0,
      aide: 1 + 0.07 * Math.min(5, echecs) /* après une fuite, un peu plus de temps pour répondre */,
    };
    F.splice(F.indexOf(f), 1);
    L = null;
    G = null;
    hint.aide = 0;
    dis(f.e.coffre ? "Un coffre ! Il est lourd, mais ton fil ne lâchera pas." : !hint.suit ? MOT.c : MOT[r]);
    pris.dit = E.t;
  }
  const parle = (t, d = 2.2) => {
    dis(t);
    pris.dit = E.t;
    pris.dure = d;
  };
  /* sur un grand écran, le poisson garde le même terrain que sur un téléphone */
  const terrain = () => {
    const l = Math.min(E.W, 396 * E.u);
    return [(E.W - l) / 2, (E.W + l) / 2, l];
  };
  /* il tire : un chemin d’une à trois flèches, toujours dans l’écran, jamais un aller-retour */
  function tire(P, d) {
    const u = E.u,
      [Ga, Dr] = terrain(),
      [, ny] = nacelle(),
      n =
        guide(1) || hint.suit < 2
          ? 1
          : 1 +
            d.suite.findIndex(
              (
                (a) => (x) =>
                  (a -= x) < 0
              )(Math.random()),
            ),
      CONTRE = { g: "d", d: "g", h: "b", b: "h" };
    P.q = [];
    const libreVers = (k, x, y) => {
      const v = DIRS[k],
        m = demi(P.f.e, v) + 82 * u;
      return v[0] ? x + v[0] * m > Ga + 4 * u && x + v[0] * m < Dr - 4 * u : k === "h" ? y - m > ny + 26 * u : y + m < E.H * 0.93;
    };
    for (let j = 0, x = P.x, y = P.y; j < Math.max(1, n); j++) {
      const a = P.q[j - 1];
      let C = [...(hint.suit ? d.sens : "gd")].filter((k) => (j ? k !== CONTRE[a] && (k !== a || Math.random() < 0.3) : libreVers(k, x, y)));
      if (!C.length) {
        if (j) break;
        C = [P.x > E.W / 2 ? "g" : "d"];
      }
      if (!j && P.der && C.length > 1) C = C.filter((k) => k !== P.der || Math.random() < 0.45).concat(C.filter((k) => k !== P.der).slice(0, 1));
      const k = C[Math.floor(Math.random() * C.length)],
        v = DIRS[k];
      P.q.push(k);
      const m = j ? 46 * u : demi(P.f.e, v) + 30 * u;
      x += v[0] * m;
      y += v[1] * m;
    }
    P.der = P.q[0];
    P.i = 0;
    P.at = 0;
    P.mode = "fleche";
    P.libre = !hint.suit || guide(1);
    P.tps = temps(P, d);
    P.faux = 0;
    P.feinte = null;
    if (d.feinte && !P.libre) {
      P.faux = 0.3;
      if (Math.random() < d.feinte) {
        const v = CONTRE[P.q[0]],
          C = [v, ...d.sens].filter((k) => k !== P.q[0] && libreVers(k, P.x, P.y));
        if (C.length) P.feinte = C[0];
      }
    }
    note({ g: 77, d: 81, h: 84, b: 72 }[P.feinte || P.q[0]], 0.05, "bois");
    if (P.q.length > 1 && !hint.chemin) {
      hint.chemin = 1;
      parle("Suis le chemin, une flèche après l’autre.");
    }
  }
  /* le légendaire se fatigue un peu à chaque erreur : le temps pour répondre s’allonge */
  const temps = (P, d) =>
    d.temps *
    P.aide *
    (1 + 0.05 * Math.min(8, P.lib)) *
    (P.q.length > 1 && !(hint.chemin >= 3) ? 1.35 : 1) *
    (hint.suit < 4 ? 2.2 - 0.3 * hint.suit : 1); /* les tout premiers gestes : on prend son temps */
  /* le doigt : on lit le trait dès les premiers pixels ; sans lever, un nouveau trait compte s’il change de sens */
  function trait(x, y, fin) {
    if (!G || etat !== "monte") return;
    const u = E.u,
      dx = x - G.x,
      dy = y - G.y,
      l = Math.hypot(dx, dy);
    if (l < 1) return;
    if (!G.d) {
      if (l < (fin ? 9 : 15) * u) return;
      G.d = [dx / l, dy / l];
      G.n = 1;
      G.x = x;
      G.y = y;
      coup(dx / l, dy / l, 1);
      return;
    }
    if ((dx * G.d[0] + dy * G.d[1]) / l > 0.6) {
      G.x = x;
      G.y = y;
      return;
    }
    if (l > 20 * u) {
      G.d = [dx / l, dy / l];
      G.n++;
      G.x = x;
      G.y = y;
      coup(dx / l, dy / l, 0);
    }
  }
  function coup(dx, dy, franc) {
    const P = pris;
    if (!P || etat !== "monte") return;
    P.onde = 1;
    if (P.mode !== "fleche") return;
    const vise = (k) => dx * DIRS[k][0] + dy * DIRS[k][1] >= 0.57; /* un angle approximatif suffit */
    if (P.faux > 0) {
      if (!P.feinte && vise(P.q[0])) P.faux = 0;
      else {
        if (P.feinte && vise(P.feinte) && P.at > 0.12) {
          P.faux = 0;
          P.at = P.tps * 0.42;
          P.feinte = null;
          vrai(P);
        }
        return;
      }
    }
    if (vise(P.q[P.i])) bon(P);
    else if (franc && !P.libre && P.at > 0.2) faute(P, 1);
  }
  const vrai = (P) => {
    note({ g: 78, d: 82, h: 86, b: 74 }[P.q[0]], 0.055, "bois");
    if (!hint.feinte) {
      hint.feinte = 1;
      parle("Une feinte ! Attends la flèche dorée.", 2);
      P.tps *= 1.5;
    }
  };
  function bon(P) {
    const u = E.u,
      d = P.D[P.k],
      v = DIRS[P.q[P.i]],
      [Ga, Dr] = terrain(),
      vite = P.at < P.tps * 0.5,
      haut = (P.k + 1) / P.D.length;
    P.p = Math.min(haut, P.p + d.elan * (vite ? 1.25 : 1));
    P.or = 1;
    P.i++;
    P.ratees = 0;
    hint.suit = Math.min(9, hint.suit + 1);
    faits++;
    vibre(12);
    P.c = borne(P.x + v[0] * 76 * u, Ga + 48 * u, Dr - 48 * u);
    P.toy = borne(P.toy + v[1] * 52 * u, -70 * u, 70 * u);
    if (v[0]) P.vv += v[0] * 260 * u;
    note(GAMME[Math.min(10, Math.floor(P.p * 7) + P.i)], 0.085);
    souffle(vite ? 9 : 5, P.x - v[0] * 26 * u, P.y - v[1] * 20 * u, {
      f: "etoile",
      c: "#fff0b0",
      r: vite ? 7.5 : 6,
      v: 90,
      an: Math.atan2(-v[1], -v[0]),
      ou: 0.7,
      d: 0.65,
    });
    souffle(4, P.x, P.y, { v: 60, r: 7, gr: 0.8, d: 0.45, a: 0.8 });
    if (P.i < P.q.length) {
      P.at = 0;
      P.tps = temps(P, d) * 0.9;
      return;
    }
    if (P.q.length > 1) {
      hint.chemin = Math.min(9, (hint.chemin || 0) + 1);
      [0, 2].forEach((k, i) => note(GAMME[Math.min(10, Math.floor(P.p * 7) + P.i + k)], 0.06, "harpe", 0.08 + i * 0.07));
    }
    P.mode = "monte";
    P.evt = alea(d.pause[0], d.pause[1]);
    P.serie++;
    if (hint.suit > 1) hint.aide = 0;
    if (P.serie >= (P.f.e.r === "e" ? 8 : 6) && P.plumes && P.plumes < PLUMES[P.f.e.r]) {
      P.plumes++;
      P.serie = 0;
      note(86, 0.06, "harpe", 0.2);
      parle("Une plume revient !", 1.4);
    }
  }
  /* mauvais sens, ou trop tard : il se dégage, redescend un peu et une plume s’envole */
  function faute(P, sens) {
    const u = E.u,
      d = P.D[P.k],
      v = DIRS[P.q[P.i]],
      l = P.f.e.r === "l" || !!P.f.e.coffre;
    P.p = Math.max(P.k / P.D.length, P.p - d.recul);
    P.mode = "rate";
    P.mt = 0.62;
    P.serie = 0;
    P.ratees++;
    P.toy = 34 * u;
    P.c = borne(P.x + v[0] * 40 * u, 60 * u, E.W - 60 * u);
    note(65, 0.05, "bois");
    note(62, 0.04, "bois", 0.09);
    vibre(30);
    souffle(6, P.x, P.y, { f: "bulle", c: "#ffffff", r: 7, v: 90, d: 0.6 });
    if (P.ratees >= 2) hint.aide = 1;
    if (l) {
      P.lib++;
      parle(P.lib % 2 ? "Il se dégage, mais ton fil tient bon." : sens ? "Dans le sens des flèches." : "Il se fatigue, continue.", 1.8);
      return;
    }
    P.plumes--;
    envol.push({ x: P.x + 6 * u, y: P.y - 40 * u, vx: alea(-70, 70) * u, vy: -58 * u, t: 0 });
    if (P.plumes <= 0) return perdu();
    if (P.plumes === 1) parle("Dernière plume !", 1.8);
    else if (!hint.plume) {
      hint.plume = 1;
      retenir();
      parle("Une plume s’envole. Sans plume, le fil lâche.", 2.6);
    } else parle(sens ? "Dans le sens des flèches." : "Un peu plus vite.", 1.4);
  }
  function monte(dt) {
    const { W, H, u } = E,
      P = pris,
      [, ny] = nacelle(),
      [Ga, Dr, La] = terrain(),
      r = P.f.e.r,
      d = P.D[P.k],
      fl = P.mode === "fleche";
    P.t += dt;
    P.mt -= dt;
    P.ph += dt * (fl ? 15 : 9 + 9 * P.or);
    P.or = vers(P.or, 0, 2.6, dt);
    P.onde = vers(P.onde, 0, 3, dt);
    if (P.mode === "monte") {
      P.p = Math.min((P.k + 1) / P.D.length, P.p + dt / d.t);
      P.evt -= dt;
      if (P.evt <= 0 && P.p < 0.985) tire(P, d);
    } else if (fl) {
      P.at += dt;
      if (P.faux > 0) {
        P.faux -= dt;
        if (P.faux <= 0) {
          P.at = 0;
          if (P.feinte) {
            P.feinte = null;
            vrai(P);
          }
        }
      } else if (!P.libre && P.at > P.tps) return faute(P, 0);
    } else if (P.mt <= 0) {
      P.evt = P.mode === "repos" ? 0.6 : alea(d.pause[0], d.pause[1]) * 0.7;
      P.mode = "monte";
    }
    /* ---- son chemin : il file là où il tirait, puis revient doucement vers le milieu ---- */
    if (!fl) {
      P.toy = vers(P.toy, 0, 2.6, dt);
      if (P.or < 0.3) P.c = vers(P.c, W / 2, 0.55, dt);
    }
    const but = borne(P.c + (fl ? 0 : Math.sin(P.t * 1.3) * 0.05 * La), Ga + 44 * u, Dr - 44 * u),
      vm = (P.or > 0.25 ? 430 : P.mode === "rate" ? 240 : 95) * u * doux(P.t / 0.8);
    P.vv = vers(P.vv, borne((but - P.x) * 6.5, -vm, vm), 11, dt);
    P.x = borne(P.x + P.vv * dt, 26 * u, W - 26 * u);
    P.oy = vers(P.oy, P.toy, 8, dt);
    P.pv = vers(P.pv, P.p, 5, dt);
    const v = fl ? DIRS[P.faux > 0 && P.feinte ? P.feinte : P.q[P.i]] : null,
      reg = v && v[0] ? v[0] : Math.abs(P.vv) > 20 * u ? Math.sign(P.vv) : Math.sign(P.sens) || 1;
    P.sens = vers(P.sens, reg, P.f.e.long ? 9 : 11, dt);
    const s = Math.sign(P.sens) || 1;
    P.rot = vers(P.rot, v ? (v[1] ? v[1] * s * 0.55 : -s * 0.12) : borne((P.toy - P.oy) / (40 * u), -1, 1) * s * 0.8 - s * 0.24, 8, dt);
    /* ---- la hauteur ---- */
    const fin = ny + 34 * u,
      saut = P.t < 0.9 ? Math.sin((Math.PI * P.t) / 0.9) * 50 * u : 0;
    P.y = Math.min(
      H * 0.92,
      Math.max(ny + 26 * u, mix(P.y0 - 26 * u * Math.min(1, P.t), fin, doux(P.pv) * 0.4 + P.pv * 0.6) - saut + Math.sin(P.t * 2.2) * 4 * u + P.oy),
    );
    if (P.dit && E.t - P.dit > (P.dure || 2.6)) ((P.dit = 0), dis(""));
    /* le légendaire se bat en trois temps ; entre deux, il souffle et ne redescend plus */
    if (P.k < P.D.length - 1 && P.p >= (P.k + 1) / P.D.length - 1e-6 && P.mode === "monte") {
      P.k++;
      P.mode = "repos";
      P.mt = 1.5;
      ouate(P.x, P.y + 10 * u, 1.5, 16);
      [77, 81, 84].forEach((m, i) => note(m + P.k * 5, 0.07, "harpe", i * 0.1));
      parle(P.k === 1 ? "Il souffle. Les chemins vont s’allonger !" : "Dernier effort : attention aux feintes !", 2.4);
    }
    if (P.p >= 1 - 1e-6 && P.mode === "monte" && P.pv > 0.965) {
      hint.lance = 1;
      echecs = 0;
      const e = P.f.e;
      for (let i = 0, n = e.r === "l" ? 34 : 14; i < n; i++)
        souffle(1, P.x, P.y, { f: "etoile", c: eclat(e.r), r: 8, v: e.r === "l" ? 170 : 110, d: 0.9 });
      [77, 81, 84, 89].concat(e.r === "l" ? [93, 96, 101] : []).forEach((m, i) => note(m, 0.08, "harpe", i * 0.09));
      pris = null;
      etat = "chasse";
      t0 = 0;
      F.push(Object.assign(creer(tirer(), Math.floor(alea(0, 3))), { x: Math.random() < 0.5 ? -50 * u : W + 50 * u }));
      garder();
      retenir();
      dis("");
      PEPR.prise(e.coffre ? { id: "*chest", r: "r", n: "Coffre", chest: 1 } : e.f);
    }
  }
  /* plus de plume : le fil lâche, il replonge, et son ombre reste là pour retenter */
  function perdu() {
    const u = E.u,
      P = pris;
    [77, 74, 69].forEach((m, i) => note(m, 0.06, "harpe", i * 0.13));
    vibre(40);
    const f = P.f;
    f.x = borne(P.x, 40 * u, E.W - 40 * u);
    f.saut = alea(6, 12);
    f.vu = 0;
    f.at = 0;
    f.peur = 1.2;
    f.sens = P.sens;
    f.d = P.sens < 0 ? -1 : 1;
    f.ph = P.ph;
    f.sy = 0;
    f.y = P.y;
    const s = ECH[f.r] + 0.14,
      len = longueur(f, s);
    f.bond = {
      ph: "air",
      t: 0.3,
      y0: yR(f.r + 1) + len * 0.5,
      vx: borne(P.vv * 0.4, -60 * u, 60 * u),
      v: f.v * s * u,
      g: 620 * u,
      v0: 300 * u,
      vy: -70 * u,
      rot: P.rot,
      len,
      s,
      arc: 0.03,
      dehors: 1,
      gt: 9,
    };
    F.push(f);
    echecs++;
    pris = null;
    garder();
    retenir();
    etat = "chasse";
    t0 = 0;
    dis("Il a replongé. Son ombre est encore là.");
  }

  /* ---------- l'écran : un canevas dans #pesc, le doigt, la boucle ---------- */
  const doigt = { x: 0, y: 0, bas: false };
  let pret = 0,
    dernier = 0,
    moy = 12,
    lent = 0,
    plaf = 2.6,
    arrets = [];
  function mesure() {
    E.W = Math.max(280, sc.clientWidth);
    E.H = Math.max(380, sc.clientHeight);
    E.u = Math.min(E.W / 384, E.H / 690, 1.6);
    E.dpr = Math.min(plaf, window.devicePixelRatio || 1);
    E.calme = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    cv.width = Math.round(E.W * E.dpr);
    cv.height = Math.round(E.H * E.dpr);
    mainImg = null;
  }
  /* écran tourné ou fenêtre changée : tout garde sa place, le lancer en cours est repris */
  async function retaille() {
    const w = E.W,
      h = E.H;
    mesure();
    const kx = E.W / w,
      ky = E.H / h;
    await M.charge();
    F.forEach((f) => {
      f.x *= kx;
      f.bond = null;
    });
    if (pris) (["x", "x0", "c"].forEach((k) => (pris[k] *= kx)), ["y", "y0"].forEach((k) => (pris[k] *= ky)));
    bx *= kx;
    by *= ky;
    if (etat === "vol" || etat === "attend") {
      etat = "chasse";
      L = null;
      dis("Touche une ombre pour lancer ta plume.");
    }
  }
  const lieu = (e) => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) * E.W) / r.width, ((e.clientY - r.top) * E.H) / r.height];
  };
  function boucle(ts) {
    if (!cv) return;
    if (!cv.isConnected) return fermer();
    requestAnimationFrame(boucle);
    const brut = (ts - dernier) / 1000;
    dernier = ts;
    if (!pret || document.hidden) return;
    const dt = Math.min(0.04, Math.max(0.001, brut));
    E.t += dt;
    /* téléphone qui peine : on allège l'image plutôt que de saccader */
    if (brut < 0.2) {
      moy = moy * 0.97 + brut * 1000 * 0.03;
      if (moy > 24) lent += dt;
      else lent = 0;
      if (lent > 2 && plaf > 1.3) {
        plaf = Math.max(1.3, Math.min(plaf, E.dpr) - 0.6);
        lent = -3;
        retaille();
      }
    }
    cx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    M.maj(dt);
    M.dessine(dt);
    particules(dt);
    M.dessus(dt);
  }
  /* écran quitté : plus rien n'écoute, et la mémoire des dessins est rendue */
  function fermer() {
    arrets.splice(0).forEach((f) => f());
    tour++;
    pret = 0;
    cv = cx = sc = null;
    S = { f: {}, o: {}, a: {}, ordre: [] };
    R = [];
    ciel = null;
    F = [];
    P = [];
    pris = L = G = choisi = null;
    mainImg = null;
    for (const k in ESP) delete ESP[k];
  }
  function monter(ou) {
    cv && fermer();
    sc = ou;
    const moi = ++tour,
      page = document.getElementById("peg");
    sc.classList.add("pewd5");
    page && page.classList.add("pewd5");
    [".pepi", ".pelmp", ".pesh", ".pebg"].forEach((s) => {
      const e = sc.querySelector(s);
      e && e.remove();
    });
    cv = document.createElement("canvas");
    cv.className = "nuc";
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", T("La mer de nuages, à toucher"));
    sc.prepend(cv);
    cx = cv.getContext("2d");
    Object.assign(hint, { lance: 0, aide: 0, suit: 0, chemin: 0, feinte: 0, plume: 0 }, st.get("pe:nuh", null) || {});
    hint.suit > 3 && (hint.lance = 1);
    DEC = PENUD.decor();
    P = [];
    plaf = 2.6;
    lent = 0;
    moy = 12;
    dernier = performance.now();
    mesure();
    PEPR.dort();
    let pid = null;
    const sien = (e) => !(e.target.closest && e.target.closest("button"));
    const ici = (i) => {
      [doigt.x, doigt.y] = lieu(i.evt);
    };
    arrets = [
      Input.sur(
        "toucher",
        (a, i) => {
          if (!sien(i.evt) || (pid !== null && pid !== i.evt.pointerId)) return;
          i.evt.preventDefault();
          pid = i.evt.pointerId;
          try {
            sc.setPointerCapture(pid);
          } catch (x) {}
          ici(i);
          doigt.bas = true;
          pret && M.bas(doigt.x, doigt.y);
        },
        { cible: sc },
      ),
      Input.sur(
        "glisser",
        (a, i) => {
          if (i.evt.pointerId !== pid || !doigt.bas) return;
          ici(i);
          pret && M.bouge(doigt.x, doigt.y);
        },
        { cible: sc },
      ),
      Input.sur(
        "lacher",
        (a, i) => {
          if (i.evt.pointerId !== pid) return;
          i.evt.type === "pointerup" && ici(i);
          pid = null;
          doigt.bas = false;
          pret && M.haut(doigt.x, doigt.y);
        },
        { cible: sc, annulation: true },
      ),
      Input.sur(
        ["bougerGauche", "bougerDroite", "monter", "descendre"],
        (a, i) => {
          if (!pret || etat !== "monte" || ouverte()) return;
          i.evt.preventDefault();
          i.repeat || coup(...DIRS[{ bougerGauche: "g", bougerDroite: "d", monter: "h", descendre: "b" }[a]], 1);
        },
        { sources: ["clavier"], actif: () => !!cv && cv.isConnected },
      ),
    ];
    if (window.ResizeObserver) {
      let rt;
      const ro = new ResizeObserver(() => {
        clearTimeout(rt);
        rt = setTimeout(
          () => cv && sc && (Math.abs(sc.clientWidth - E.W) > 1 || Math.abs(sc.clientHeight - E.H) > 1) && sc.clientWidth > 1 && retaille(),
          160,
        );
      });
      ro.observe(sc);
      arrets.push(() => ro.disconnect());
    }
    /* Espace (jeu.js) : la plume part vers une ombre bien en vue */
    act.peAct = () => {
      if (!pret || etat !== "chasse" || ouverte()) return;
      const f = visee();
      f ? M.bas(f.x, f.y) : M.bas(E.W * alea(0.3, 0.8), milieu(2));
    };
    M.charge().then(() => {
      if (moi !== tour) return;
      M.debut();
      pret = 1;
      sc.classList.add("nupret");
    });
    requestAnimationFrame(boucle);
  }
  /* une ombre facile à montrer : bien dans l'écran, pas trop grosse, hors des boutons */
  function visee() {
    const u = E.u,
      L = F.filter((f) => !f.bond && S.o[f.e.id] && f.x > 70 * u && f.x < E.W - 70 * u && f.y < E.H * 0.84);
    return (choisi = L.includes(choisi)
      ? choisi
      : L.sort((a, b) => "curel".indexOf(a.e.r) - "curel".indexOf(b.e.r) || Math.abs(a.x - E.W / 2) - Math.abs(b.x - E.W / 2))[0] || null);
  }
  const page = (x, y) => {
    const r = cv.getBoundingClientRect();
    return [r.left + (x * r.width) / E.W, r.top + (y * r.height) / E.H];
  };

  /* ---------- la fiche de prise et l'almanach ---------- */
  const noms = (f) => `<div class="nunoms">${f.noms.map(([n, x]) => `<b style="left:${x * 100}%">${n}</b>`).join("")}</div>`;
  window.PENU = {
    bg: () => '<svg class="pebg" aria-hidden="true"></svg>',
    monter,
    /* carte de prise : le dessin en grand ; le trio porte ses trois noms sous lui */
    prise: (f) =>
      `<div class="pefi nufi${f.noms ? " trio" : ""}">${PENUD.grand(f)}${f.noms ? noms(f) : ""}</div>${f.noms ? "" : `<h2>${f.n}</h2>`}${f.lat ? `<i class="nulat">${f.lat}</i>` : ""}`,
    /* almanach : le trio prend toute la largeur */
    trio: (f, g, c) =>
      `<div class="pebki nutrio${g ? "" : " no"}"${g ? ` style="box-shadow:inset 0 0 0 1.5px ${c}"` : ""}><span>${PENUD.grand(f)}</span>${g ? noms(f) : "<small>???</small>"}</div>`,
    /* pour le tutoriel et les essais */
    etat: () => (cv && pret ? { etat, pris, F, hint, E, tire: pris && pris.mode === "fleche" ? pris.q[pris.i] : null } : null),
    essai: { monde: M, DEFI, PLUMES, mord: (f) => mord(f), espece, creer, poser: (L) => ((F = L), garder()), coup: (k) => coup(...DIRS[k], 1) },
  };

  /* ---------- Zeni te montre : lancer, puis glisser ---------- */
  if (window.TJ) {
    const q = (s) => document.querySelector(s),
      ici = () => cur === "peche" && !!q("#pesc.pewd5"),
      e = () => PENU.etat() || {};
    let bons = 0;
    TJ.ajouter("peche-nuages", {
      ecran: () => ici() && e().etat === "chasse" && ouverte() === false,
      garde: ici,
      evite: ".petr",
      etapes: [
        {
          t: "Touche une <b>ombre</b> : ta plume se pose devant elle.",
          pc: "Clique sur une <b>ombre</b>, ou appuie sur Espace.",
          avant: () => dis(""),
          cible: () => {
            const f = pret && visee();
            return f ? page(f.x, f.y) : null;
          },
          jusqua: () => e().etat && e().etat !== "chasse",
        },
        {
          t: "Quand il tire, <b>glisse</b> dans le sens des flèches.",
          pc: "Quand il tire, <b>glisse</b> dans le sens des flèches, ou utilise celles du clavier.",
          quand: () => e().tire || e().etat === "chasse",
          saute: () => e().etat === "chasse",
          avant: () => (bons = faits),
          trajet: () => {
            const x = e();
            if (!x.tire) return null;
            const v = DIRS[x.tire],
              p = x.pris,
              u = E.u,
              a = borne(p.x, 100 * u, E.W - 100 * u),
              b = borne(p.y + 110 * u, E.H * 0.45, E.H * 0.7),
              l = 48 * u;
            return [page(a - v[0] * l, b - v[1] * l), page(a + v[0] * l, b + v[1] * l)];
          },
          jusqua: () => faits >= bons + 2 || e().etat === "chasse",
        },
      ],
      fin: () => "Continue comme ça : chaque bon geste le fait <b>monter</b>.",
    });
  }
})();
