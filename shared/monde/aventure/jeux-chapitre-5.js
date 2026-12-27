/* Aventure, les jeux du chapitre 5 : trois nouveaux (la murène qui dort, la balance, les chatouilles), et les trois balançoires.
   Les autres retours sont dans leur jeu, avec une option (opt) : les ombres (geant), à l'unisson (petit), la chaîne des coquilles
   (quatre), la marée (portes), le poulpe caméléon (nuances). */
/* La murène qui dort : garder le doigt posé pour avancer, le lever quand son œil s'ouvre. Prévenu trois quarts de seconde avant */
JEUX.soleil = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.74, 1),
    fx = FX(),
    PT = [
      [62, 0.8],
      [150, 0.79],
      [260, 0.775],
      [334, 0.71],
      [330, 0.625],
      [220, 0.6],
      [110, 0.585],
      [56, 0.5],
      [70, 0.375],
      [80, 0.255],
      [150, 0.17],
      [212, 0.145],
    ].map(([x, y]) => ({ x: o.feinte ? 400 - x : x, y: Math.max(y * H, 236 - x * 0.6) })) /* sur un petit écran, l'étoile reste sous le titre */,
    CH = [],
    /* o.feinte : elle est de l'autre côté, et parfois elle bouge sans ouvrir l'œil */
    SE = o.feinte ? -1 : 1,
    ME = { x: o.feinte ? 164 : 236, y: H * 0.385 },
    /* o.nuit : pas de murène, une méduse-lanterne qui s'endort sans cesse. Quand sa lumière s'éteint, Zeni se repose aussi */
    NU = !!o.nuit,
    DO = NU ? [1.4, 1.3, 2, 1.5, 1.8] : o.feinte ? [2.4, 1.9, 2.6, 1.6, 2.3] : [1.3, 1.2, 1.7, 1.3, 1.6] /* combien de temps elle dort, chaque fois */,
    FE = [0, 1, 0, 1, 1];
  for (let i = 0; i < PT.length - 1; i++) {
    const a = PT[Math.max(0, i - 1)],
      b = PT[i],
      c = PT[i + 1],
      d = PT[Math.min(PT.length - 1, i + 2)],
      f = (u, A, B, C, D) => 0.5 * (2 * B + (C - A) * u + (2 * A - 5 * B + 4 * C - D) * u * u + (3 * B - A - 3 * C + D) * u * u * u);
    for (let k = 0; k < 24; k++) CH.push({ x: f(k / 24, a.x, b.x, c.x, d.x), y: f(k / 24, a.y, b.y, c.y, d.y) });
  }
  CH.push(PT[PT.length - 1]);
  let lo = 0;
  CH.forEach((e, i) => {
    if (i) lo += dist(e, CH[i - 1]);
    e.l = lo;
  });
  const en = (s) => {
    s = cl(s, 0, lo);
    let i = 1;
    while (i < CH.length - 1 && CH[i].l < s) i++;
    const a = CH[i - 1],
      b = CH[i],
      u = (s - a.l) / (b.l - a.l || 1);
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
  };
  let s = 0,
    on = false,
    ph = "dort",
    ti = 0,
    n = 0,
    oeil = 0,
    rec = 0,
    pas = 0,
    grace = 0,
    feint = 0,
    ouf = 0 /* il souffle quand elle se rendort */,
    la1 = 0 /* depuis combien de temps il est là */,
    ami = o.amitie ? 1 : 0; /* ce que l'étoile fait pour lui, dit une seule fois */
  const g = {
      z: { x: PT[0].x, y: PT[0].y - 6, s: 1.3 * q, f: "n", r: 0 },
      star: { x: PT[11].x + 34 * SE, y: PT[11].y - 6, r: 17, vie: 1, rassure: ami },
      gagne: false,
    },
    B2 = BOND(g, 0.6),
    TN = Tenue(NU ? T("Avance dans la lumière. Repose-toi dans le noir.") : T("Avance quand elle dort. Arrête-toi dès que son œil s’ouvre."), 1.3);
  /* o.nuit : la lumière de la lanterne ; combien de cycles la main guide encore (la première murène et la lanterne) ; le doigt, posé ou non, et où ; le repos de Zeni ;
     jusqu'où le chemin s'est rallumé ; où il s'est arrêté, et où il revient s'il s'est perdu */
  let lum = 1,
    gd = o.feinte ? 0 : 2,
    pose = false,
    lache = false /* l'a-t-il levé depuis que la lanterne s'est éteinte */,
    ou = null,
    rep = 0,
    re = 1e9,
    arret = 0,
    retour = 0,
    perdu = 0,
    main = null; /* la main qui guide : { m: "pose" ou "leve", t, x, y } */
  /* elle se met là où le doigt du joueur ne la cache pas */
  const placeMain = () => {
    const b = perdu ? en(retour) : { x: g.z.x, y: g.z.y },
      L = [
        [66 * SE, 14],
        [-88 * SE, 14],
        [66, -92],
        [-88, -92],
        [66, 104],
      ]
        .map(([x, y]) => ({ x: cl(b.x + x, 52, 330), y: b.y + y }))
        .filter((e) => dist(e, b) > 58 && dist(e, g.z) > 58)
        /* jamais sur la tête de la murène : c'est son œil qui dit quand lever le doigt */
        .filter((e) => NU || e.x + 78 < ME.x - 72 * q || e.x - 46 > ME.x + 70 * q || e.y - 74 > ME.y + 46 * q || e.y + 94 < ME.y - 52 * q),
      loin = (e) => (ou && pose ? dist(e, ou) : 999);
    return L.find((e) => loin(e) > 120) || L.sort((a, b) => loin(b) - loin(a))[0] || { x: cl(b.x + 80, 52, 330), y: b.y + 14 };
  };
  const guide = (dt) => {
    const m = gd && ph === "dort" && !on ? "pose" : ph === "ouvre" && pose && (gd || perdu) ? "leve" : "";
    if (!m) main = main && main.fin < 1 ? { ...main, fin: main.fin + dt * 6 } : null;
    else if (!main || main.m !== m || main.fin) main = { m, t: 0, fin: 0, ...placeMain() };
    else main.t += dt;
    /* la main ne suffit pas : une phrase le dit aussi */
    if (main && !main.fin && main.t > (m === "pose" ? 7 : 3.4))
      g.mot = NU ? T("Avance dans la lumière. Repose-toi dans le noir.") : T("Avance quand elle dort. Arrête-toi dès que son œil s’ouvre.");
  };
  if (NU) g.garde = [[0, ME.y - 90 * q, 400, ME.y + 66 * q]]; /* la phrase du conte laisse la lanterne bien visible */
  g.demo = () => TN.actif || !!main;
  Object.defineProperty(g, "tenue", { get: () => (ph === "dort" && !B2.on ? TN : null) });
  g.av = () => Math.floor(s / 60);
  g.dort = () => ph === "dort";
  g.bas = (d) => {
    on = pose = true;
    ou = d && d.x != null ? { x: d.x, y: d.y } : null;
    grace = 0;
    TN.bas(d);
  };
  g.bouge = (d) => {
    if (d && d.x != null) ou = { x: d.x, y: d.y };
    if (!on && !rec && !(!o.feinte && ph === "ouvre")) g.bas(d);
  };
  g.haut = () => {
    pose = false;
    TN.haut(TN.duree < 0.25 && ph === "dort");
    if (TN.mot()) g.mot = TN.mot();
    on = false;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    TN.maj(dt);
    B2.maj(dt);
    if (B2.on) {
      oeil = vers(oeil, 0, 4, dt);
      return;
    }
    if (!on) lache = true;
    if (g.ici !== false) la1 += dt;
    if (g.motY && la1 > 0) g.motY = "";
    /* guidé, le jeu attend le bon geste : la lumière reste tant que le doigt n'est pas posé, le noir tant qu'il n'est pas levé */
    if (g.ici !== false && !(gd && ((ph === "dort" && !on) || (ph === "ouvre" && !lache)))) ti += dt;
    if (ph === "dort" && ti > DO[n % 5]) {
      ph = "bouge";
      ti = 0;
      Son.note(1, 0.05, 0.6);
    } else if (ph === "bouge" && ti > 0.75) {
      if (o.feinte && FE[n % 5] && !feint) {
        /* fausse alerte : elle ronfle encore un petit moment */
        feint = 1;
        ph = "dort";
        ti = DO[n % 5] - 0.95;
        Son.note(2, 0.03, 0.4);
        return;
      }
      feint = 0;
      ph = "ouvre";
      ti = perdu = 0;
      lache = false;
      arret = s;
      if (ami && la1 > 6) {
        /* la phrase d'entrée est lue, et il a eu peur une première fois */
        ami = 0;
        la1 = -0.3;
        g.motY = "68%"; /* sous Zeni : l'œil et l'étoile restent bien visibles */
        g.mot = T("Quand Zeni avait peur, l’étoile brillait un peu plus fort.");
      }
    } else if (ph === "ouvre" && ti > 1.5 && !rec) {
      ph = "dort";
      ti = 0;
      n++;
      ouf = 1;
      gd = Math.max(0, gd - 1);
      if (pose && !o.feinte) on = true; /* un doigt resté posé repart */
      if (NU) {
        /* la lumière revient : le chemin se rallume depuis lui, et il se relève */
        re = 0;
      } else reagit(g, "souffle", 0.95);
      Son.note(3, 0.03, 0.5);
    }
    ouf = Math.max(0, ouf - dt / 0.95);
    if (NU) {
      re += dt * 620;
      rep = vers(rep, ph === "ouvre" && !on && !rec ? 1 : 0, ph === "ouvre" ? 6 : 9, dt);
    }
    guide(dt);
    if (NU)
      lum = vers(
        lum,
        ph === "ouvre" ? 0.04 : ph === "bouge" ? 0.6 + (CALME ? 0 : 0.26 * Math.sin(t * 19) * Math.sin(t * 7)) : 1,
        ph === "ouvre" ? 9 : ph === "bouge" ? 12 : 5,
        dt,
      );
    oeil = vers(oeil, ph === "ouvre" ? 1 : ph === "bouge" ? 0.16 + (CALME ? 0 : 0.1 * Math.sin(t * 22)) : 0, ph === "ouvre" ? 11 : 8, dt);
    if (rec) {
      rec += dt;
      /* perdu dans le noir, il tourne un peu sur lui-même, puis revient au dernier point resté allumé */
      s = NU ? (rec < 0.4 ? s : vers(s, retour, 7, dt)) : Math.max(0, s - dt * 130);
      if (rec > (NU ? 1.05 : 0.65)) {
        rec = 0;
        on = false;
      }
    } else if (on && ph !== "ouvre") {
      s += dt * (NU ? 116 : o.feinte ? 168 : 120) * q; /* guidé deux fois, il va plus lentement : il en reste deux à passer seul */
      grace = 0;
      pas += dt;
      if (pas > 0.34) {
        pas = 0;
        Son.note(Math.floor(s / 60) % 5, 0.035, 0.4);
      }
    } else if (on && !gd) {
      grace += dt;
      if (NU && grace > 0.3) s = Math.min(lo - 20, s + dt * 70); /* sans lumière, il avance à tâtons */
      if (grace > (NU ? 0.75 : 0.42)) {
        rec = 0.001;
        retour = Math.max(0, arret - 84);
        if (NU && !perdu) g.mot = T("Avance dans la lumière. Repose-toi dans le noir.");
        perdu = NU ? 1 : 0; /* dans le noir, la main revient montrer le geste manqué */
        Son.note(0, 0.09, 0.9);
      }
    }
    const e = en(s),
      f = en(s + 14),
      va = on && !rec && ph !== "ouvre";
    /* un, deux, trois, soleil : elle regarde, il se fige et tremble de peur */
    const fige = ph === "ouvre" && !CALME && !NU ? 1 : 0;
    g.z.x = e.x + fige * Math.sin(t * 46) * 1.5;
    g.z.y = fige ? e.y - 6 : e.y - 8 + (va ? Math.abs(Math.sin(t * 9)) * -5 : Math.sin(t * 1.7) * 2);
    if (NU) {
      /* il s'assoit dans sa petite lueur et respire lentement ; au retour de la lumière, il se relève d'un petit bond */
      const so = CALME ? 0 : Math.sin(t * 2.2);
      if (!va) g.z.y += rep * (12 - 1.2 * so) - (ph === "dort" && ti < 0.4 && !rec ? Math.sin((ti / 0.4) * PI) * 9 : 0);
      g.z.sx = 1 + rep * (0.08 - 0.012 * so);
      g.z.sy = 1 - rep * (0.11 - 0.018 * so);
    }
    g.z.r = NU && rec ? (rec < 0.4 && !CALME ? Math.sin(rec * 31) * 0.24 : g.z.r * 0.9) : vers(g.z.r, va ? cl((f.x - e.x) * 0.016, -0.2, 0.2) : 0, 8, dt);
    g.z.f = NU
      ? rec
        ? "oups"
        : ph === "ouvre"
          ? on
            ? "oh"
            : "c"
          : ph === "bouge"
            ? "n"
            : "n"
      : rec || ph === "ouvre"
        ? "peur"
        : ph === "bouge"
          ? "oh"
          : "n";
    if (ph === "ouvre" || on) g.emT = 0;
    if (s > lo - 16) B2.go(V);
  };
  /* son trou : un rocher contre la paroi de droite */
  g.fixe = (c) => {
    const col = mix(p.r, p.t, 0.2);
    if (NU) {
      /* quelques pierres plates sous son chemin */
      for (const [d, w] of [
        [0.06, 70],
        [0.36, 62],
        [0.62, 66],
        [0.95, 58],
      ]) {
        const e = en(lo * d);
        rocher(c, e.x, e.y + 46 * q, w * q, 17 * q, mix(col, p.b, 0.3), Math.round(d * 30));
      }
      return;
    }
    /* un éperon qui sort de la paroi, plus épais contre elle */
    const R = (o.feinte ? 400 - V.L : V.R) + 40,
      m = lerp(320, R, 0.5),
      y = (k) => ME.y + k * q;
    c.save();
    if (o.feinte) {
      c.translate(400, 0);
      c.scale(-1, 1);
    }
    c.beginPath();
    c.moveTo(280, y(-76));
    c.bezierCurveTo(lerp(320, m, 0.5), y(-96), m, y(-70), lerp(m, R, 0.4), y(-92));
    c.quadraticCurveTo(lerp(m, R, 0.8), y(-104), R, y(-150));
    c.lineTo(R, y(190));
    c.bezierCurveTo(lerp(m, R, 0.7), y(120), m, y(128), lerp(320, m, 0.6), y(96));
    c.quadraticCurveTo(320, y(92), 280, y(80));
    c.closePath();
    P(c, mix(col, NUIT, 0.1), y(-150), y(190), { nr: 1 });
    rocher(c, 300, ME.y + 2, 138, 92 * q, col, 7);
    ell(c, 292, ME.y + 4, 92, 62 * q);
    c.fillStyle = "#0a0d36";
    c.fill();
    c.restore();
  };
  /* une grande méduse douce, pleine de lumière ; ses paupières tombent, elle s'éteint, puis elle se rallume */
  const lanterne = (c, t) => {
    const T0 = CALME ? 0 : t,
      x = ME.x - 26,
      y = ME.y - 8 * q + Math.sin(T0 * 0.8) * 7 + (1 - lum) * 12,
      r = 54 * q;
    halo(c, x, y, r * 4.4, "#ffe9a0", 0.62 * lum);
    halo(c, x, y - r * 0.2, r * 1.9, "#fff6cf", 0.9 * lum);
    meduse(c, x, y, r, mix("#6f78b8", "#ffd98a", Math.round(lum * 12) / 12), T0 * 0.7, 1);
    halo(c, x, y - r * 0.3, r * 1.1, "#fffbe0", 0.8 * lum);
    mineF(c, x, y - r * 0.24, 15 * q, 6.4 * q, lum > 0.45 ? 1 : 0, 6.4 * q, 15 * q);
  };
  g.dessin = (c, t) => {
    const vt = CALME ? 0 : t;
    c.lineCap = "round";
    for (let d = 12; d < lo; d += 25) {
      const e = en(d),
        f = d < s,
        /* la nuit, le chemin s'éteint avec la lanterne, et se rallume point par point */
        k = NU ? cl((lum - 0.12) / 0.6) * cl((re - Math.abs(d - s)) / 60) : 1;
      if (k < 0.02) continue;
      rond(c, e.x, e.y + 24 * q, f ? 2.6 : 4);
      c.fillStyle = f ? `rgba(255,255,255,${0.2 * k})` : `rgba(255,240,196,${0.78 * k})`;
      c.fill();
    }
    if (NU) lanterne(c, t);
    else {
      /* la murène : elle ronfle, tremble de l'œil, puis regarde */
      const b = Math.sin(vt * 1.5) * (ph === "dort" ? 1 : 0.2);
      c.save();
      c.translate(ME.x, ME.y + b * 2);
      c.scale(q * SE, q);
      /* son corps tient dans le trou, et s'enfonce dans le noir : l'ombre suit le bord du trou, et mange aussi le contour */
      const trou = () => {
        c.beginPath();
        c.ellipse(56, 4 / q - (b * 2) / q, 92 / q, 62, 0, 0, TAU);
      };
      c.save();
      trou();
      c.rect(-120, -120, 142, 240);
      c.clip();
      const corps = (c) => {
        c.beginPath();
        c.moveTo(200, -44);
        c.bezierCurveTo(100, -52 - (ST === "laine" ? b * 1.4 : 0), 14, -61, -46, -22);
        c.bezierCurveTo(-68, -4, -56, 16, -30, 20);
        c.bezierCurveTo(20, 40, 100, 54, 200, 46);
        c.closePath();
      };
      if (ST !== "laine") peau(c, "murene", "#8fbf6a", [-66, -66, 266, 120], (c) => (corps(c), murenePeau(c, "#8fbf6a", [-66, -66, 266, 120])));
      else {
        corps(c);
        P(c, "#8fbf6a", -64, 50, { b: [-66, -72, 266, 126] });
        c.fillStyle = "rgba(255,255,255,.2)";
        for (const [x, y, r] of [
          [58, -30, 8],
          [92, 6, 10],
          [112, -30, 7],
          [68, 25, 6],
          [34, -39, 5],
        ]) {
          rond(c, x, y, r);
          c.fill();
        }
      }
      c.restore();
      c.save();
      trou();
      c.clip();
      const om = c.createRadialGradient(-34, 2, 62, -34, 2, 176);
      for (const [k, a] of [
        [0, 0],
        [0.2, 0.06],
        [0.4, 0.26],
        [0.6, 0.58],
        [0.8, 0.87],
        [1, 1],
      ])
        om.addColorStop(k, `rgba(10,13,54,${a})`);
      c.fillStyle = om;
      c.fillRect(10, -90, 260, 190);
      c.restore();
      c.lineCap = "round";
      c.lineWidth = 4;
      c.strokeStyle = "#23405a";
      c.beginPath();
      c.moveTo(-54, 6);
      c.quadraticCurveTo(-24, rec ? 22 : 14, 18, 8);
      c.stroke();
      const ox = -4,
        oy = -22;
      if (oeil > 0.1) {
        c.save();
        ell(c, ox, oy, 15, 15 * oeil);
        c.fillStyle = "#fff6d8";
        c.fill();
        c.clip();
        const a = Math.atan2(g.z.y - ME.y - oy, (g.z.x - ME.x) * SE - ox),
          x = ox + Math.cos(a) * 5.4,
          y = oy + Math.sin(a) * 5.4;
        rond(c, x, y, 6.8);
        c.fillStyle = "#1b1440";
        c.fill();
        rond(c, x + 2, y - 2, 2.1);
        c.fillStyle = "#fff";
        c.fill();
        c.restore();
      }
      if (oeil < 0.6) {
        c.beginPath();
        c.arc(ox, oy - 5, 13, 0.35, PI - 0.35);
        c.lineWidth = 4;
        c.strokeStyle = `rgba(27,42,73,${1 - oeil})`;
        c.stroke();
      }
      c.restore();
      if (ph === "dort")
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.36 + i / 3) % 1;
          bulle(c, ME.x - (62 * q + k * 24) * SE + Math.sin(k * 9 + i) * 6, ME.y - 6 - k * 74, 4 + k * 9, 0.9 * Math.min(1, (1 - k) * 3));
        }
      if (ph === "bouge") halo(c, ME.x - 4 * q * SE, ME.y - 22 * q, 40, "#ffd98a", 0.9);
      if (oeil > 0.6) halo(c, ME.x - 4 * q * SE, ME.y - 22 * q, 62, "#fff3c8", 0.7);
    }
    if (ouf > 0 && ouf < 1 && !NU) {
      const k = 1 - ouf;
      for (const [d, x, r] of [
        [0, 16, 5],
        [0.22, 24, 3.4],
      ]) {
        const u = cl((k - d) / 0.75);
        if (u > 0 && u < 1) bulle(c, g.z.x + x + u * 16, g.z.y - 16 - u * 30, r * (0.5 + u), 0.9 * Math.sin(u * PI));
      }
    }
    if (rec) {
      c.lineWidth = 3;
      c.strokeStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 3; i++) {
        const a = -PI / 2 + (i - 1) * 0.6,
          x = g.z.x,
          y = g.z.y - 18;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * 58 * q, y + Math.sin(a) * 58 * q);
        c.lineTo(x + Math.cos(a) * 70 * q, y + Math.sin(a) * 70 * q);
        c.stroke();
      }
    }
    fx.dessin(c);
    if (NU && lum < 0.97 && !SOLIDE) {
      /* le noir tombe en douceur ; il reste un peu de clarté autour de lui */
      const f = c.createRadialGradient(g.z.x, g.z.y, 20, g.z.x, g.z.y, 330),
        k = 1 - lum;
      f.addColorStop(0, `rgba(10,22,40,${0.12 * k})`);
      f.addColorStop(0.3, `rgba(10,22,40,${0.56 * k})`);
      f.addColorStop(1, `rgba(8,16,36,${0.8 * k})`);
      c.fillStyle = f;
      c.fillRect(V.L - 10, -V.BL, V.R - V.L + 20, H + V.BL * 2);
      /* une petite lueur reste sous lui : c'est là qu'il se repose, et là qu'il revient s'il s'est perdu */
      const li = ph === "ouvre" ? cl(ti * 4 || (gd ? 1 : 0)) : k,
        e = en(rec || perdu ? retour : ph === "ouvre" ? arret : s),
        y = e.y + 24 * q,
        pu = rec && !CALME ? 1 + 0.18 * Math.sin(rec * 16) : 1;
      halo(c, e.x, y, 62 * pu, "#ffe9a0", 0.62 * li);
      halo(c, e.x, y, 26 * pu, "#fff6cf", 0.8 * li);
      if (rep > 0.3 && !rec)
        for (let i = 0; i < 2; i++) {
          const u = (ti * 0.75 + i * 0.5) % 1;
          bulle(c, g.z.x + 18 + u * 16, g.z.y - 18 - u * 34, 3 + u * 5, 0.8 * Math.sin(u * PI));
        }
      if (rec && rec < 0.95) {
        /* il a la tête qui tourne : une petite spirale au-dessus de lui */
        const a = Math.min(1, rec * 6, (0.95 - rec) * 5),
          x = g.z.x,
          y0 = g.z.y - 62 * q;
        c.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40,
            b = u * TAU * 2.1 + (CALME ? 0 : rec * 7),
            d = 2 + u * 13;
          c.lineTo(x + Math.cos(b) * d, y0 + Math.sin(b) * d * 0.62);
        }
        c.lineCap = c.lineJoin = "round";
        c.lineWidth = 3;
        c.strokeStyle = `rgba(255,240,196,${0.9 * a})`;
        c.stroke();
      }
    }
  };
  g.avant = (c) => {
    if (main && !B2.on) {
      /* la main fait le geste : posée tant que la lanterne brille, levée dès qu'il fait noir */
      const po = main.m === "pose",
        le = po ? 2.3 : 1.5,
        u = (main.t % le) / le,
        a = Math.min(1, u * 9, (1 - u) * 9) * (1 - main.fin),
        p = po ? cl((u - 0.12) * 9) : 1 - cl((u - 0.2) * 7),
        { x, y } = main;
      if (a <= 0.01) return;
      c.save();
      c.globalAlpha *= a;
      c.lineCap = "round";
      if (po) {
        halo(c, x, y, 74, "#ffe9a0", 0.55 * p);
        rond(c, x, y, 40);
        c.lineWidth = 5;
        c.strokeStyle = al("#ffe08a", 0.95 * p);
        c.stroke();
      } else {
        const v = 1 - p;
        rond(c, x, y, 40 + v * 26 * cl((u - 0.2) * 2.4));
        c.lineWidth = 5;
        c.strokeStyle = al("#9ff2c4", 0.95 * (1 - cl((u - 0.55) * 3)));
        c.stroke();
      }
      doigt(c, x + (1 - p) * 9, y + (po ? 1 : -1) * (1 - p) * (po ? -26 : 30), p, a);
      c.restore();
      return;
    }
    if (on || !TN.actif || B2.on) return;
    TN.main(c, cl(g.z.x + 60 * SE, 70, 330), g.z.y + 14);
  };
  g.indice = () => (B2.on ? null : { x: cl(g.z.x + 52 * SE, 60, 340), y: g.z.y + 14, p: ph === "dort" ? 1 : 0 });
  return g;
};

/* La balance : poser des galets jusqu'à ce que la planche soit droite. Tout se corrige, rien ne tombe */
JEUX.balance = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 760, 0.78, 1),
    fx = FX(),
    Y0 = H * (o.bulles ? 0.6 : 0.56),
    LO = 140,
    RY = (w) => (12 + w * 6.4) * q,
    /* le dessus du grand rocher où attendent les galets */
    sol = (x) => H * 0.95 - 44 * Math.sqrt(Math.max(0.05, 1 - ((x - 200) / 236) ** 2)),
    /* o.bulles : une ancre pend au bout de la planche. Des bulles, plus légères que l'eau, la soulèvent */
    BU = !!o.bulles,
    G = (
      BU
        ? [
            [4, 66],
            [1, 150],
            [3, 236],
            [2, 332],
          ]
        : [
            [3, 62],
            [1, 142],
            [2, 252],
            [2, 336],
          ]
    ).map(([w, x], i) => {
      const r = RY(w),
        y = BU ? H * 0.235 + (i % 2) * 26 * q : sol(x) - r * 0.72;
      return { w, r, hx: x, hy: y, x, y, cote: 0, i, col: ["#c3b0d8", "#ffc6a8", "#9fd6cc", "#f2d08a"][i] };
    }),
    F0 = BU ? { w: 6, r: 30 * q, d: 104 } : { w: o.pelote ? 3 : 4, r: RY(o.pelote ? 3 : 4), d: 100 },
    /* o.pelote : au premier équilibre, Filou laisse tomber une pelote de plus sur la pierre */
    F1 = o.pelote ? { w: 2, r: RY(2) * 0.92, k: -1 } : null;
  let Y = Y0,
    leve = 0 /* à la fin, les bulles emportent la planche */,
    eq = 0,
    a = 0.26,
    va = 0,
    pris = null,
    sx = 40,
    vs = 0,
    stable = 0,
    but = null;
  const g = { z: { x: 200, y: Y0 - 34, s: 1.3 * q, f: "n", r: 0 }, star: { x: 240, y: Y0, r: 14, vie: 1 }, gagne: false },
    B2 = BOND(g, 0.6),
    cote = (s) => G.filter((e) => e.cote === s && e !== pris),
    poids = (s) => cote(s).reduce((m, e) => m + e.w, 0),
    ecart = () => F0.w + (F1 && F1.k >= 1 ? F1.w : 0) + (BU ? -1 : 1) * (poids(1) - poids(-1)),
    /* sa place sur la planche : les galets se rangent du bout vers le milieu */
    lieu = (e) => {
      const L = cote(e.cote),
        n = L.indexOf(e);
      let d = 118;
      for (let i = 0; i < n; i++) d -= (L[i].r + L[i + 1].r) * 0.96;
      if (e.cote > 0 && !BU) d = F0.d - F0.r - e.r - 2 - (118 - d);
      return e.cote * d;
    },
    sur = (d, h) => ({ x: 200 + Math.cos(a) * d + Math.sin(a) * h, y: Y + Math.sin(a) * d - Math.cos(a) * h });
  /* la grande roche et le sable derrière elle ferment le fond : on plonge derrière */
  g.sol = (x) => Math.min(solDe("sable", V).y(x), H * 0.95 + 8 - 46 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 240) ** 2)));
  g.fixe = (c) => {
    if (!SOLIDE) rocher(c, 200, H * 0.95 + 6, 240, 50, mix(p.r, p.t, 0.25), 3);
    const y0 = H * 0.93,
      n = 5,
      h = (y0 - Y0 - 10) / n;
    for (let i = 0; i < n; i++)
      rocher(c, 200 + [0, 5, -6, 4, 0][i], y0 - h * (i + 0.5), 62 - i * 10.5, h * 0.62, mix(p.r, p.a, 0.12 + i * 0.07), i * 2 + 4);
  };
  g.av = () => poids(-1) * 10 + poids(1) + (F1 && F1.k >= 1 ? 100 : 0);
  g.poids = ecart;
  g.bas = (d) => {
    let m = 44,
      n = null;
    for (const e of G) {
      const l = dist(d, e) - e.r;
      if (l < m) {
        m = l;
        n = e;
      }
    }
    if (n && !B2.on) {
      pris = n;
      n.cote = 0;
      but = d;
      Son.ploc();
    }
  };
  g.bouge = (d) => {
    but = d;
  };
  g.haut = () => {
    if (!pris) return;
    const e = pris,
      x = but ? but.x : e.x,
      y = but ? but.y - 62 : e.y /* où le doigt l'a lâché, même si le galet n'a pas fini de suivre */,
      l = Y + Math.sin(a) * (x - 200);
    pris = null;
    but = null;
    if (Math.abs(x - 200) < LO + 44 && y < l + 60 && (!BU || y > l - 150 * q)) {
      e.cote = x < 200 ? -1 : 1;
      G.push(G.splice(G.indexOf(e), 1)[0]);
      Son.note(e.cote < 0 ? 2 : 1, 0.1, 0.8);
    }
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    const D = ecart(),
      ta = cl(D * 0.075, -0.3, 0.3);
    va += ((ta - a) * 34 - va * 4.6) * dt;
    a += va * dt;
    eq = vers(eq, Math.abs(a) < 0.05 && D === 0 ? 1 : 0, 5, dt);
    for (const e of G) {
      if (e === pris && but) {
        e.x = vers(e.x, but.x, 22, dt);
        e.y = vers(e.y, but.y - 62, 22, dt); /* au-dessus du doigt : on le voit toujours */
        continue;
      }
      const w = e.cote ? sur(lieu(e), e.r + (BU ? 40 * q : 5)) : { x: e.hx, y: e.hy + (BU && !CALME ? Math.sin(t * 1.2 + e.i * 1.8) * 6 : 0) };
      e.x = vers(e.x, w.x, 13, dt);
      e.y = vers(e.y, w.y, 13, dt);
    }
    if (F1 && F1.k >= 0 && F1.k < 1) {
      F1.k = Math.min(1, F1.k + dt / 0.75);
      if (F1.k >= 1) {
        va += 1.5;
        stable = 0;
        Son.ploc();
        Son.note(0, 0.1, 0.8);
        const w = sur(F0.d, F0.r * 1.7);
        fx.pop(w.x, w.y, 9, 90, 5);
        reagit(g, "oh", 0.9);
        g.mot = T("Filou en a lâché une de plus !");
      }
    }
    if (B2.on) return;
    if (leve) {
      /* tout s'envole : la planche, Zeni, l'étoile, et l'ancre avec eux */
      leve += dt;
      Y = Y0 - 78 * q * doux(leve / 1.5);
      if (leve > 1.35) B2.go(V);
    }
    const gauche = BU ? -LO + 14 : cote(-1).reduce((m, e) => Math.max(m, lieu(e) + e.r + 16), -LO + 14),
      droite = BU ? LO - 14 : cote(1).reduce((m, e) => Math.min(m, lieu(e) - e.r - 16), F0.d - F0.r - 16);
    if (D === 0 && Math.abs(a) < 0.045) {
      sx = vers(sx, 0, 2.6, dt);
      vs = 0;
      stable += dt;
      if (stable > 0.4) g.z.f = "ok";
      if (F1 && F1.k < 0) {
        if (stable > 0.9) F1.k = 0;
      } else if (stable > 1.3 && !(F1 && F1.k < 1)) {
        if (BU) {
          if (!leve) {
            leve = 0.001;
            fx.pop(200, Y - 30, 12, 110, 5);
            Son.note(5, 0.12, 1.4);
          }
        } else {
          fx.pop(200, Y - 30, 9, 80, 5);
          B2.go(V);
        }
      }
    } else {
      stable = 0;
      g.z.f = Math.abs(a) > 0.13 ? "oh" : "n";
      vs += Math.sin(a) * 620 * dt;
      vs *= 1 - dt * 0.8;
      sx += vs * dt;
      if (sx < gauche) {
        sx = gauche;
        vs = Math.abs(vs) * 0.25;
      }
      if (sx > droite) {
        sx = droite;
        vs = -Math.abs(vs) * 0.25;
      }
    }
    const e = sur(sx, 19),
      z = sur(0, 38 * q);
    g.star.x = e.x;
    g.star.y = e.y;
    g.z.x = z.x;
    g.z.y = z.y;
    g.z.r = a * 0.8;
  };
  g.dessin = (c, tb) => {
    halo(c, 200, Y, 170, "#ffe9a6", 0.45 * eq);
    c.save();
    c.translate(200, Y);
    c.rotate(a);
    c.beginPath();
    c.roundRect(-LO - 8, -5, LO * 2 + 16, 13, 6);
    P(c, "#e0a878", -5, 8, { b: [-LO - 8, -5, LO * 2 + 16, 13] });
    if (!BU) rocher(c, F0.d, -F0.r * 0.86 - 4, F0.r, F0.r * 0.9, "#8fa9c4", 3);
    c.restore();
    if (BU) {
      /* l'ancre pend au bout de sa chaîne, toujours droite */
      const w = sur(F0.d, -4),
        lg = 34 * q,
        ba = CALME ? 0 : Math.sin(tb * 1.3) * 0.05 - va * 0.12;
      c.save();
      c.translate(w.x, w.y);
      c.rotate(ba);
      for (let i = 0; i < 4; i++) {
        ell(c, 0, 6 + i * (lg / 4), i % 2 ? 2.4 : 5, 6);
        c.lineWidth = 3;
        c.strokeStyle = teinter("#a9b4cc");
        c.stroke();
      }
      c.translate(0, lg + 78 * q * 0.92);
      c.scale(0.86 * q, 0.86 * q);
      ancreF(c, 0);
      c.restore();
    }
    if (F1 && F1.k >= 0) {
      const w = sur(F0.d, F0.r * 1.7 + F1.r * 0.8),
        k = F1.k;
      if (SOLIDE) (rond(c, w.x, w.y, F1.r), P(c, "#fff", 0, 1));
      else boule(c, w.x, lerp(-60, w.y, k * k), F1.r, 1, a + (1 - k) * 4);
    }
    if (BU)
      for (const e of [...G].sort((m, n) => (m === pris) - (n === pris))) {
        /* une bulle d'air, une lueur dedans, et son brin noué à la planche */
        const t0 = CALME ? 0 : tb,
          s = e.cote ? sur(lieu(e), 2) : { x: e.x + Math.sin(t0 * 1.6 + e.i) * 4, y: e.y + e.r + 30 * q };
        c.lineCap = "round";
        c.lineWidth = 2.4;
        c.strokeStyle = "rgba(255,246,214,.75)";
        c.beginPath();
        c.moveTo(e.x, e.y + e.r - 1);
        c.quadraticCurveTo(e.x + (e.cote ? 0 : Math.sin(t0 * 1.6 + e.i + 1) * 7), (e.y + e.r + s.y) / 2, s.x, s.y);
        c.stroke();
        if (e === pris) halo(c, e.x, e.y, e.r + 40, "#fff", 0.5);
        halo(c, e.x, e.y, e.r * 1.5, e.col, 0.5);
        bulle(c, e.x, e.y, e.r * (e === pris ? 1.06 : 1), 1);
        halo(c, e.x, e.y + e.r * 0.1, e.r * 0.7, "#fff2b8", 0.75);
        for (let i = 0; i < e.w; i++) lueur(c, e.x + (i - (e.w - 1) / 2) * 11 * q, e.y + e.r * 0.12, 2.6 * q, "#fff6cc", 0.95);
      }
    else for (const e of G) if (e !== pris) rocher(c, e.x, e.y, e.r, e.r * 0.9, e.col, e.i * 3 + 5);
    if (pris && !BU) {
      halo(c, pris.x, pris.y, 70, "#fff", 0.55);
      rocher(c, pris.x, pris.y, pris.r * 1.06, pris.r * 0.96, pris.col, pris.i * 3 + 5);
    }
    fx.dessin(c);
  };
  g.indice = (k) => {
    const u = doux((k - 0.2) / 0.5),
      d = ecart(),
      p = k > 0.12 && k < 0.82 ? 1 : 0;
    if ((d === 0 && !pris) || B2.on) return null;
    if (BU) {
      const e =
        pris || (d > 0 ? G.filter((s) => !s.cote && s.w <= d).sort((x, y) => y.w - x.w)[0] : null) || G.filter((s) => s.cote).sort((x, y) => x.w - y.w)[0];
      if (!e) return null;
      const pose = pris ? d >= pris.w || d > 0 : d > 0 && !e.cote,
        A = pris ? { x: e.hx, y: e.hy } : e,
        C = pose ? { x: 292, y: Y + 4 } : { x: e.hx, y: e.hy + 40 };
      return { x: lerp(A.x, C.x, u), y: lerp(A.y, C.y, u), p };
    }
    const e =
      pris ||
      (d > 0
        ? G.filter((s) => !s.cote && s.w <= d).sort((x, y) => y.w - x.w)[0] || G.find((s) => s.cote > 0) || G.find((s) => s.cote < 0)
        : G.filter((s) => s.cote < 0).sort((x, y) => x.w - y.w)[0]);
    if (!e) return null;
    const haut = d > 0,
      A = pris ? { x: e.hx, y: e.hy } : e,
      C = haut ? { x: 104, y: Y - 10 } : { x: e.hx, y: e.hy + 30 };
    return { x: lerp(A.x, C.x, u), y: lerp(A.y, C.y, u), p };
  };
  return g;
};

/* Les chatouilles : la baleine a avalé l'étoile. On la gratte là où ça brille, elle rit, et l'étoile ressort */
/* Chaque endroit a son propre temps : gratter très vite ne le raccourcit pas (cr). Entre deux, elle rit un bon coup, et l'endroit change.
   o.fuit : l'endroit se promène sur son ventre, et avant l'étoile elle rend cinq choses, de plus en plus grosses */
JEUX.chatouilles = (V, o = {}) => {
  const H = V.H,
    q = cl(H / 760, 0.8, 1),
    fx = FX(),
    E = 1.06 * q /* la taille de la baleine : elle tient en entier sur l'écran */,
    /* o.monte : elle est trop fatiguée pour remonter respirer. Chaque fou rire la soulève, avec Zeni sur son dos */
    MO = !!o.monte,
    YB = [0.63, 0.55, 0.46, 0.37, 0.29].map((k) => H * k),
    B = { x: 174, y: MO ? YB[0] : H * 0.42 },
    PO = (
      MO
        ? [
            [30, 30],
            [-30, 42],
            [86, -4],
            [4, 36],
          ]
        : [
            [34, 34],
            [-34, 46],
            [92, -14],
          ]
    ).map(([x, y]) => ({ x: x * q, y: y * q })),
    /* les six endroits d'o.fuit : où, de combien ils se promènent, et à quelle vitesse */
    LX = [
      [26, 34, 30, 8, 0.9],
      [-20, 40, 46, 10, 1.1],
      [84, 6, 34, 16, 1.2],
      [-64, -26, 40, 20, 1.3],
      [34, -20, 62, 20, 1.5],
      [10, 24, 72, 22, 1.7],
    ],
    FIN = MO ? 4 : o.fuit ? LX.length : 3,
    DUR = MO
      ? [1.5, 1.6, 1.75, 2.1]
      : o.fuit
        ? [1.3, 1.4, 1.5, 1.65, 1.8, 2.3]
        : [1.7, 1.9, 2.3] /* le plus vite qu'on puisse la faire rire, en secondes */,
    BO = [B.x - 120 * E, B.y + 14 * E] /* sa bouche */,
    ZB = [46 * E, -73 * E]; /* o.monte : où Zeni est assis */
  let i = 0,
    r = 0,
    but = null,
    exc = 0,
    son = 0,
    crache = 0,
    joue = 0,
    pa = 1,
    ha = 0,
    mo = 1,
    tt = 0,
    pouf = 0,
    cr = 0.1,
    rep = 0; /* elle rit, et l'endroit change : gratter la fait rire encore, mais ne compte pas */
  const DON = [] /* ce qu'elle a déjà rendu */,
    ou = () => {
      if (!o.fuit) return PO[i];
      const [x, y, dx, dy, w] = LX[i],
        m = CALME ? 0 : 1;
      return { x: (x + Math.sin(tt * w + i * 2) * dx * m) * q, y: (y + Math.cos(tt * w * 1.4 + i) * dy * m) * q };
    };
  let yb = B.y,
    vb = 0;
  const g = {
      z: MO ? { x: B.x + ZB[0], y: B.y + ZB[1], s: 1.3 * q, f: "n", r: 0 } : { x: 96, y: H * 0.82, s: 1.42, f: "n", r: 0 },
      star: { x: 90, y: B.y, r: 17, vie: 0, voile: 1 },
      gagne: false,
    },
    /* gratter ailleurs marche aussi, moins vite */
    gratte = (d, l) => {
      if (crache) return;
      const s = ou(),
        m = Math.hypot(d.x - B.x - s.x, d.y - B.y - s.y);
      if (Math.hypot((d.x - B.x) / 170, (d.y - B.y) / 105) > 1) return;
      const v = rep > 0 ? 0 : Math.min((l / 420) * (m < 66 ? 1 : 0.4), cr);
      cr -= v;
      r += v;
      exc = Math.min(1, exc + l / 130);
      son += l;
      if (son > 70) {
        son = 0;
        Son.note(3 + Math.floor(Math.random() * 4), 0.06, 0.35);
        fx.pop(B.x - 20, B.y - 86 * q, 2, 70, 4);
      }
      if (r < 1) return;
      r = 0;
      i++;
      Son.note((o.fuit ? 2 : 4) + i, 0.13);
      fx.pop(d.x, d.y, 8, 90, 5);
      if (i >= FIN) {
        i = FIN - 1;
        crache = 0.001;
        return;
      }
      rep = o.fuit ? 1 + i * 0.05 : 0.95;
      exc = 1;
      if (o.fuit) {
        DON.push({ i, k: 0 });
        pouf = 1;
        Son.ploc();
        fx.pop(...BO, 8 + i * 3, 100 + i * 16, 4 + i);
      } else fx.pop(B.x - 20, B.y - 86 * q, 9, 100, 6);
    };
  g.av = () => i * 10 + Math.floor(r * 6);
  let vu = null;
  g.point = () => ({ x: B.x + ou().x, y: B.y + ou().y });
  g.bas = (d) => {
    but = d;
    gratte(d, 26);
  };
  g.bouge = (d) => {
    if (but) gratte(d, Math.min(60, dist(d, but)));
    but = d;
  };
  g.haut = () => {
    but = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    tt += dt;
    pouf = Math.max(0, pouf - dt * 1.6);
    cr = Math.min(0.1, cr + dt / DUR[i]);
    if (rep > 0) {
      rep = Math.max(0, rep - dt);
      exc = Math.max(exc, cl(rep * 1.6));
    }
    for (const e of DON) e.k = Math.min(1, e.k + dt / 1.1);
    exc = vers(exc, 0, 2.6, dt);
    pa = vers(pa, crache || rep > 0.25 ? 0 : 1, rep > 0.25 ? 14 : 6, dt);
    mo = vers(mo, crache ? 0.4 : 1, 6, dt);
    ha = vers(ha, cl(exc * mo * 1.8 - 0.35) + (crache ? 0.8 : 0), 9, dt);
    joue = vers(joue, crache ? (crache < 0.7 ? 1.4 : 0) : pouf > 0.6 ? 0 : (i + r) / FIN, 6, dt);
    if (MO) {
      /* elle monte d'un étage à chaque rire, et ne redescend plus */
      const y1 = crache ? YB[4] : lerp(YB[i], YB[i + 1], rep > 0 ? 0 : 0.3 * r);
      vb += ((y1 - yb) * 9 - vb * 4.6) * dt;
      yb += vb * dt;
      B.y = yb;
      BO[1] = B.y - 62 * E;
      BO[0] = B.x - 24 * E;
      g.z.x = B.x + ZB[0];
      g.z.y = B.y + ZB[1] + Math.sin(t * 1.2) * 4 - Math.abs(Math.sin(t * 13)) * 7 * exc;
      g.z.r = Math.sin(t * 21) * 0.05 * exc;
    } else g.z.y = H * 0.82 + Math.sin(t * 1.7) * 3;
    g.z.f = exc > 0.3 || crache ? "ok" : "n";
    if (!crache) return;
    crache += dt;
    if (crache > 0.7) {
      const k = cl((crache - 0.75) / 0.95),
        [X, Y] = BO;
      if (!g.star.vie) {
        Son.ploc();
        fx.pop(X, Y, 14, 130, 7);
      }
      g.star.vie = 1;
      g.star.x = lerp(X, g.z.x, doux(k));
      g.star.y = lerp(Y, g.z.y - (MO ? 66 * q : 92), k) - Math.sin(PI * k) * (MO ? 96 : 150) * q;
    }
    if (crache > 1.9) g.gagne = true;
  };
  g.dessin = (c, t) => {
    const e = (CALME ? 0.4 : 1) * exc * mo * (1 + (0.45 * i) / FIN),
      w = Math.sin(t * 27) * 5 * e;
    if (MO && !SOLIDE) {
      /* la surface, tout en haut : de plus en plus de lumière à mesure qu'elle approche */
      const k = cl((YB[0] - B.y) / (YB[0] - YB[4])),
        h0 = V.BL * 0.95,
        f = c.createLinearGradient(0, -h0, 0, H * 0.42);
      /* au-dessus de l'écran elle s'efface : en y descendant, on ne voit pas où elle commence */
      f.addColorStop(0, "rgba(255,248,206,0)");
      f.addColorStop(h0 / (h0 + H * 0.42), `rgba(255,248,206,${0.21 + 0.45 * k})`);
      f.addColorStop(1, "rgba(255,248,206,0)");
      c.fillStyle = f;
      c.fillRect(V.L - (V.R - V.L) * 1.3, -V.BL, (V.R - V.L) * 3.6, H * 0.42 + V.BL); /* plus large que l'écran : pas de bord pendant un passage */
      /* son souffle : un jet de bulles qui part de son dos */
      if (crache > 0.6)
        for (let j = 0; j < 12; j++) {
          const u = ((t * 1.3 + j / 12) % 1) * cl((crache - 0.6) * 2),
            s = (rnd(j) - 0.5) * 2;
          bulle(c, BO[0] + s * 46 * u * q, BO[1] - (1 - (1 - u) ** 2) * 130 * q, (3 + rnd(j + 4) * 7) * (0.5 + u), 0.9 * (1 - u * 0.8));
        }
    }
    c.save();
    c.translate(B.x + w, B.y + Math.sin(t * 1.2) * 4 - Math.abs(Math.sin(t * 13)) * 6 * e);
    c.rotate(Math.sin(t * 21) * 0.045 * e + (MO ? 0.07 * (1 - (i + r) / FIN) : 0));
    c.scale(1 + joue * 0.05, 1 + joue * 0.11);
    baleine(c, 0, 0, E, CALME ? 0 : t, MO ? cl(0.25 + 0.75 * ((i + r) / FIN) + exc + (crache ? 1 : 0)) : 1);
    /* sa joue se gonfle : l'étoile brille à travers */
    {
      const x = -60 * E,
        y = 21 * E,
        r1 = (17 + joue * 16) * E,
        f1 = c.createRadialGradient(x, y, 0, x, y, r1);
      f1.addColorStop(0, `rgba(255,150,184,${0.62 + joue * 0.2})`);
      f1.addColorStop(0.5, `rgba(255,150,184,${0.46 + joue * 0.16})`);
      f1.addColorStop(1, "rgba(255,150,184,0)");
      ell(c, x, y, r1, r1 * 0.82);
      c.fillStyle = SOLIDE ? "#ff9fc0" : f1;
    }
    c.fill();
    halo(c, -60 * E, 21 * E, 60 * q * (0.35 + joue), "#ffe49a", (0.35 + 0.65 * cl(joue)) * 0.8 * (crache > 0.7 ? 0 : 1));
    c.restore();
    if (!crache || pa > 0.03) {
      const s = rep > 0.25 && vu ? vu : (vu = g.point()),
        plein = rep > 0.25 ? 1 : r,
        a = CALME ? 0.6 : 0.5 + 0.5 * Math.sin(t * 4);
      c.save();
      c.globalAlpha *= pa;
      halo(c, s.x + w, s.y, 62, "#ffe9a6", 0.4 + 0.4 * a);
      c.lineCap = "round";
      c.lineWidth = 7;
      c.strokeStyle = "rgba(20,26,80,.35)";
      rond(c, s.x + w, s.y, 58);
      c.stroke();
      c.lineWidth = 5.5;
      c.strokeStyle = "#ffe08a";
      c.beginPath();
      c.arc(s.x + w, s.y, 58, -PI / 2, -PI / 2 + TAU * Math.max(0.002, plein));
      c.stroke();
      if (!but) {
        c.lineWidth = 3.4;
        c.strokeStyle = "rgba(255,255,255,.8)";
        for (const m of [-1, 0, 1]) {
          c.beginPath();
          c.moveTo(s.x + w - 13 + m * 4, s.y + m * 11 + 3);
          c.quadraticCurveTo(s.x + w, s.y + m * 11 - 5, s.x + w + 13 + m * 4, s.y + m * 11 - 1);
          c.stroke();
        }
      }
      c.restore();
    }
    if (ha > 0.03) {
      c.save();
      c.globalAlpha *= cl(ha);
      const n = o.fuit ? i : 0,
        [h1, h2] = n < 2 ? [T("hi hi"), T("hi")] : n < 4 ? [T("ha ha"), T("ha")] : [T("ho ho ho"), T("ho")];
      c.font = `600 ${Math.round((22 + n * 2.4) * q)}px Fraunces,Georgia,serif`;
      c.fillStyle = "#ffffff";
      c.textAlign = "center";
      c.fillText(h1, B.x - 96 * q + Math.sin(t * 9) * 3, B.y - 74 * q);
      c.fillText(h2, B.x - (52 - n * 6) * q, B.y - (100 + n * 3) * q + Math.sin(t * 11) * 3);
      c.restore();
    }
    /* un poisson, une vieille coquille, un crabe étourdi, une lanterne encore allumée, puis une barque avec son passager */
    for (const e of [...DON].sort((a, b) => (b.i === 5) - (a.i === 5))) {
      const k = e.k,
        n = e.i,
        x1 = [0, 176, 180, 226, 274, 330][n],
        sol = dunes(V, 1, 7.5)(x1),
        nage = n === 1 && k >= 1 && !CALME ? Math.sin(t * 0.7) : 0,
        y1 = n === 1 ? H * 0.7 : sol - [0, 0, 11, 9, 24, 14][n] * q,
        x = lerp(BO[0], x1, doux(k)) + nage * 40,
        y = lerp(BO[1], y1, k * k) - Math.sin(PI * k) * 120 * q;
      c.save();
      c.translate(x, y + (k >= 1 && !CALME ? Math.sin(t * 2 + n) * 2 : 0));
      c.rotate((1 - doux(k)) * -5);
      const s = q * (0.4 + 0.6 * Math.min(1, k * 2));
      c.scale(s, s);
      if (n === 1) poisson(c, 0, 0, 1.5, "#ffc76b", Math.cos(t * 0.7) > 0 || k < 1 ? 0 : PI, t);
      else if (n === 2) coquille(c, 0, 0, 20, "#ffc9b0", 0.2);
      else if (n === 3) BETES.crabe(c, k < 1 ? 1 : 0.4, t * 0.6);
      else if (n === 4) {
        c.rotate(0.12);
        c.scale(1.35, 1.35);
        lampion(c, 1);
      } else {
        c.save();
        c.translate(0, -17);
        c.scale(0.94, 0.94);
        BETES.poulpe(c, 1, t);
        c.restore();
        c.beginPath();
        c.moveTo(-60, -11);
        c.quadraticCurveTo(0, 42, 60, -11);
        c.closePath();
        P(c, "#e0a878", -12, 24);
      }
      c.restore();
    }
    fx.dessin(c);
  };
  g.indice = (k) => {
    if (crache || rep > 0) return null;
    const s = g.point();
    return { x: s.x + Math.sin(k * 34) * 25, y: s.y + 6 + Math.cos(k * 17) * 8, p: k > 0.1 && k < 0.92 ? 1 : 0 };
  };
  return g;
};

/* Les trois balançoires : pousser au bon moment, comme au chapitre 1. Assez haut, Zeni saute sur la suivante. Plus la corde est
   courte, plus elle va vite : trois rythmes à trouver */
JEUX.trapeze = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 760, 0.76, 1),
    fx = FX(),
    S = [
      [165, 0.56, 0.2, 4.6, 0.85],
      [285, 0.38, 0.17, 7.5, -0.88],
      [150, 0.235, 0.14, 11.5, 0.92],
    ].map(([x, y, l, w, but], i) => ({
      x,
      y: y * H,
      L: l * H,
      w /* son rythme */,
      but /* jusqu'où monter */,
      i,
      a: 0,
      v: i ? 0 : 0.35,
      br: 0,
      pe: [0.34, 0.56, 0.78].map((u) => ({ a: u * but, ok: 0, l: 0 })),
    })),
    pos = (s, a = s.a, r = s.L) => ({ x: s.x + Math.sin(a) * r, y: s.y + Math.cos(a) * r }),
    /* hors de portée de la dernière balançoire : il faut s'envoler */
    E1 = { x: 308, y: Math.max(140, H * 0.186) },
    g = { z: { ...pos(S[0]), s: 1.3 * q, f: "n", r: 0 }, star: { ...E1, r: 17, vie: 1 }, gagne: false };
  let i = 0,
    att = 0,
    vol = 0,
    de = null,
    en = 0 /* le grand saut, de 0 à 1 */,
    tour = 0 /* puis il tourne avec elle */,
    nt = 0;
  /* il part dans le sens de la balançoire, monte plus haut qu'elle, et redescend dans ses bras */
  const arc = (u) => {
    const v = 1 - u,
      A = de,
      B = { x: A.x + Math.cos(de.a) * 74 * q, y: Math.max(66, A.y - Math.sin(de.a) * 128 * q) },
      D = { x: E1.x - 20 * q, y: E1.y - 74 * q },
      F = { x: E1.x - 17 * q, y: E1.y + 8 * q };
    return {
      x: v * v * v * A.x + 3 * v * v * u * B.x + 3 * v * u * u * D.x + u * u * u * F.x,
      y: v * v * v * A.y + 3 * v * v * u * B.y + 3 * v * u * u * D.y + u * u * u * F.y,
    };
  };
  g.fixe = (k) => {
    k.lineCap = "round";
    for (const s of S) {
      const d = s.x < 200 ? 1 : -1,
        x0 = d > 0 ? V.L - 16 : V.R + 16;
      for (const m of [0, 1]) {
        k.strokeStyle = m ? filet(p.a2) : mix(teinter(p.a2), NUIT, 0.5);
        k.lineWidth = m ? 3 : 19 * q;
        k.beginPath();
        k.moveTo(x0, s.y + 30 * q - m * 5);
        k.quadraticCurveTo(lerp(x0, s.x, 0.6), s.y - 16 * q - m * 5, s.x + d * 30 * q, s.y - 4 * q - m * 5);
        k.stroke();
      }
    }
  };
  g.av = () => i * 10 + S[i].pe.filter((e) => e.ok).length;
  g.bas = () => {
    if (g.gagne || vol || en) return;
    const s = S[i],
      e = Math.cos(Math.atan2(s.a * Math.sqrt(s.w), s.v)) ** 2;
    s.v += (s.v >= 0 ? 1 : -1) * (0.15 + 0.36 * e) * (att > 0 ? 0.3 : 1) * Math.sqrt(s.w / 5.4);
    att = 0.6 / Math.sqrt(s.w);
    fx.pop(g.z.x - Math.sign(s.v) * 26, g.z.y + 8, 5, 50, 4);
    Son.note(e > 0.6 ? 2 + i : i, 0.05 + e * 0.04, 0.5);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    att -= dt;
    for (const s of S) {
      const moi = s.i === i && !vol && !g.gagne && !en,
        n = Math.max(1, Math.ceil(dt / 0.008));
      for (let k = 0; k < n; k++) {
        s.v += -s.w * Math.sin(s.a) * (dt / n);
        s.v *= 1 - (moi ? 0.05 : en && s.i === 2 ? 0.25 : 0.9) * (dt / n);
        s.a += s.v * (dt / n);
      }
      if (Math.abs(s.a) > 1.04) {
        s.a = Math.sign(s.a) * 1.04;
        s.v *= 0.5;
      }
      if (moi && Math.abs(s.a) < 0.05 && Math.abs(s.v) < 0.3) s.v = 0.3 * (Math.sign(s.v) || 1);
      s.br = vers(s.br, s.i === i + 1 && s.i < 3 ? 1 : 0, 4, dt);
      for (const e of s.pe) {
        if (moi && !e.ok && s.a * Math.sign(e.a) > Math.abs(e.a) - 0.03) {
          e.ok = 1;
          Son.note(1 + s.i + s.pe.filter((f) => f.ok).length, 0.1);
        }
        e.l = vers(e.l, e.ok, 6, dt);
      }
    }
    if (tour) {
      /* ils tournent ensemble dans sa lumière, de plus en plus doucement */
      tour = Math.min(1, tour + dt / 1.25);
      const w = -PI / 2 - 0.4 + TAU * 1.0 * (1 - (1 - tour) ** 2.2),
        e = doux((tour - 0.55) / 0.45),
        r = lerp(19, 24, e) * q;
      g.star.x = E1.x + (Math.cos(w) + 0.39) * r;
      g.star.y = E1.y + (Math.sin(w) + 0.92) * r;
      g.z.x = E1.x - 17 * q - (Math.cos(w) + 0.39) * r * 0.6;
      g.z.y = E1.y + 8 * q - (Math.sin(w) + 0.92) * r * 0.6;
      g.z.r = Math.sin(tour * PI) * 0.22;
      return;
    }
    if (en) {
      /* presque arrêté tout en haut, le temps d'un battement */
      en = Math.min(1, en + (dt / 1.02) * (CALME ? 1 : 1 - 0.62 * Math.exp(-(((en - 0.6) / 0.1) ** 2))));
      const b = arc(en);
      g.z.x = b.x;
      g.z.y = b.y;
      g.z.r = CALME ? lerp(de.r, 0, en) : lerp(de.r, TAU, doux(en * 1.04)) - (en >= 1 ? TAU : 0);
      g.z.f = en < 0.86 ? "oh" : "ok";
      if (en * 6 > nt + 1) Son.note(3 + ++nt, 0.07 + nt * 0.012, 0.8);
      if (en > 0.12 && en < 0.95 && !CALME) fx.pop(g.z.x, g.z.y + 8, 1, 26, 2.4);
      if (en >= 1) {
        tour = 0.001;
        g.gagne = true;
        g.long = 1.75;
        g.z.f = "ok";
        g.z.r = 0;
        fx.pop(E1.x, E1.y, 16, 120, 5);
      }
      return;
    }
    if (g.gagne) return;
    if (vol) {
      vol = Math.min(1, vol + dt / 0.6);
      const u = doux(vol),
        b = pos(S[i + 1]);
      g.z.x = lerp(de.x, b.x, u);
      g.z.y = lerp(de.y, b.y, u) - Math.sin(PI * vol) * 46 * q;
      g.z.r = lerp(de.r, -S[i + 1].a, u);
      g.z.f = "ok";
      if (vol >= 1) {
        vol = 0;
        i++;
        S[i].v = Math.sign(S[i].but) * -0.32 * Math.sqrt(S[i].w);
        Son.ploc();
        fx.pop(g.z.x, g.z.y + 26 * q, 7, 60, 4);
      }
      return;
    }
    const s = S[i];
    Object.assign(g.z, pos(s));
    g.z.r = -s.a;
    g.z.f = Math.abs(s.v) > 0.62 * Math.sqrt(s.w) ? "ok" : "n";
    if (s.a * Math.sign(s.but) < Math.abs(s.but) - 0.08) return;
    if (i === 2) {
      en = 0.001;
      de = { x: g.z.x, y: g.z.y, r: g.z.r, a: s.a };
      Son.note(3, 0.12);
      fx.pop(g.z.x, g.z.y + 20, 8, 70, 4);
    } else {
      vol = 0.001;
      de = { x: g.z.x, y: g.z.y, r: g.z.r };
      Son.note(4 + i, 0.12);
      reagit(g, "ok", 0.8);
    }
  };
  g.dessin = (c, t) => {
    if (en || tour)
      halo(c, g.star.x, g.star.y, 90 + 70 * Math.sin(cl(tour * 1.2) * PI), "#ffe49a", 0.35 + 0.55 * Math.max(en * 0.6, Math.sin(cl(tour * 1.2) * PI)));
    for (const s of S) {
      /* les perles montrent jusqu'où monter */
      const a1 = s.i === i ? 1 : s.i > i ? 0.45 : 0.25;
      c.save();
      c.globalAlpha *= a1;
      for (const e of s.pe) {
        const b = pos(s, e.a, s.L + 40 * q);
        halo(c, b.x, b.y, 22, "#ffe39a", 0.9 * e.l);
        perle(c, b.x, b.y, (4.5 + 2 * e.l) * q, e.ok ? "#ffe39a" : "#dfeee6");
      }
      c.restore();
      const b = pos(s),
        r = -s.a,
        ux = Math.cos(r),
        uy = Math.sin(r);
      if (s.br > 0.02) halo(c, b.x, b.y + 24 * q, 66 * q, "#fff0b8", s.br * (0.6 + (CALME ? 0 : 0.2 * Math.sin(t * 3))));
      c.strokeStyle = teinter(clair(p.v, 0.25));
      c.lineWidth = 3.4;
      c.lineCap = "round";
      for (const e of [-1, 1]) {
        c.beginPath();
        c.moveTo(s.x + e * 12 * q, s.y - 4 * q);
        c.lineTo(b.x + ux * e * 27 * q - uy * 20 * q, b.y + uy * e * 27 * q + ux * 20 * q);
        c.stroke();
      }
      c.save();
      c.translate(b.x, b.y);
      c.rotate(r);
      c.scale(q * 0.92, q * 0.92);
      c.beginPath();
      c.moveTo(-34, 21);
      c.quadraticCurveTo(0, 41, 34, 21);
      c.quadraticCurveTo(0, 28, -34, 21);
      P(c, "#f7c6a8", 20, 38);
      c.restore();
    }
    fx.dessin(c);
  };
  g.indice = () => (vol || en || g.gagne ? null : { x: g.z.x - Math.sign(S[i].v || 1) * 32, y: g.z.y + 20, p: Math.abs(S[i].a) < 0.17 ? 1 : 0 });
  return g;
};
