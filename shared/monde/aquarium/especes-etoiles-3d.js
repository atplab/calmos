/* Aquarium des étoiles : espèces 3D des paliers 51 à 60 (la pieuvre, palier 55, est dans especes-3d.js).
   Chaque poisson reprend SON dessin (dessins-etoiles.js) : les morceaux gardés dans ZET deviennent la peau du corps
   (projetée de profil sur un volume qui suit le contour du dessin) et les nageoires. Rien n'est repeint à la main ici :
   changer le dessin change le modèle. Régalec et cachalot, courbés dans leur dessin, ont une peau redressée, plus bas.
   Mêmes règles que especes-3d.js : trois gestes par espèce (repos : K.sigPret ; toucher : f.tap ; repas : f.repas)
   et sa variante de visite (f.vToc, f.vLire, f.vAdieu). */
{
  const E = AQ3.especes;
  const { memo, ease, poisson, UU, bouche, nage, cercler, pivot, toonM, matS, sph, volants, ding, tube, solZ, fond, surf, BULLE_T, SABLE_T } = AQ3.outils;
  const moins = (v, dt) => Math.max(0, v - dt);
  const COUL = "#include <color_fragment>\n";

  /* ---------- outils : du dessin au volume ---------- */
  /* un morceau de dessin (SVG) devient une texture ; att : ce qui attend encore son image */
  const image = (K, att, defs, svg, cad, W, H, o = {}) => {
    const t = K.tex(W, H, (g) => o.fond && ((g.fillStyle = o.fond), g.fillRect(0, 0, W, H)));
    const im = new Image();
    t.anisotropy = 4;
    att.n++;
    AQ3.imgs = (AQ3.imgs || 0) + 1; /* dessins encore en chemin (photos de la galerie) */
    const fini = () => {
      t.needsUpdate = !0;
      AQ3.imgs--;
      --att.n || att.q.splice(0).forEach((f) => f());
    };
    im.onload = () => {
      const g = t.image.getContext("2d");
      /* le bord du dessin déborde un peu : ni liseré sombre ni trou au bord du volume */
      g.globalAlpha = o.fond ? 1 : 0.012;
      for (const e of o.fond ? [18, 10, 4] : [3])
        for (let a = 0; a < 8; a++) g.drawImage(im, e * Math.cos((a * Math.PI) / 4), e * Math.sin((a * Math.PI) / 4), W, H);
      g.globalAlpha = 1;
      g.drawImage(im, 0, 0, W, H);
      fini();
    };
    im.onerror = fini;
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${cad.join(" ")}" preserveAspectRatio="none">${defs}${svg}</svg>`);
    return t;
  };
  /* l'animal n'apparaît qu'une fois peint */
  const montrer = (R, g) => {
    if (!R.att.n) return;
    const L = g.children.filter((c) => c.visible);
    L.forEach((c) => (c.visible = !1));
    R.att.q.push(() => L.forEach((c) => (c.visible = !0)));
  };
  /* rep = [x, y du dessin au centre du modèle, échelle] */
  const X = (R, x) => (x - R.rep[0]) * R.rep[2], Y = (R, y) => (R.rep[1] - y) * R.rep[2];
  /* volume du corps : C = contour du dessin [x, haut, bas], du museau à la queue ; larg(u) = largeur / hauteur
     (u = 0 à la queue, 1 au museau). pose(x, y) = point de la peau sous un point du dessin. */
  const RAB = 0.3; /* la peau est un peu resserrée vers le milieu du flanc, pour ne pas s'étirer sur le dos */
  const volume = (K, R, C, cad, larg, o = {}) => {
    const { T, TAU } = K, P = [...C].reverse(), n = P.length - 1, NU = o.nu || 76, NV = o.nv || 36, e = o.e || 1;
    const cr = (i, t, j) => {
      const a = P[Math.max(0, i - 1)][j], b = P[i][j], c = P[Math.min(n, i + 1)][j], d = P[Math.min(n, i + 2)][j];
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    };
    const x0 = P[0][0], x1 = P[n][0], A = [];
    for (let k = 0; k <= NU; k++) {
      const s = (k / NU) * n, i = Math.min(n - 1, Math.floor(s)), t = s - i, h = cr(i, t, 1), b = cr(i, t, 2), x = P[i][0] + (P[i + 1][0] - P[i][0]) * t;
      A.push([x, (h + b) / 2, Math.max(0.01, (b - h) / 2)]);
    }
    const lg = (x) => larg((x - x0) / (x1 - x0));
    const L = A.map(([x, y, h]) => [x, y, h, h * lg(x)]);
    const a0 = L[0], a1 = L[NU];
    L.unshift([a0[0] - 0.12 * a0[2], a0[1], 0.001, 0.001]);
    L.push([a1[0] + 0.3 * a1[2], a1[1], 0.55 * a1[2], 0.55 * a1[3]], [a1[0] + 0.42 * a1[2], a1[1], 0.001, 0.001]);
    const pos = [], uv = [], idx = [], m = L.length;
    L.forEach(([x, y, h, z]) => {
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * TAU, c = Math.cos(v), s = Math.sin(v), th = Math.acos(Math.max(-1, Math.min(1, c)));
        pos.push(X(R, x), Y(R, y) + h * c * R.rep[2], z * R.rep[2] * Math.sign(s) * Math.pow(Math.abs(s), e));
        const q = c * (1 - RAB) + (1 - (2 * th) / Math.PI) * RAB;
        uv.push((x - cad[0]) / cad[2], 1 - (y - h * q - cad[1]) / cad[3]);
      }
    });
    for (let i = 0; i < m - 1; i++)
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j, b = a + NV + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    /* couture du dos : même lumière des deux côtés */
    const N = geo.attributes.normal;
    for (let i = 0; i < m; i++) {
      const a = i * (NV + 1), b = a + NV, v = new T.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
      N.setXYZ(a, v.x, v.y, v.z);
      N.setXYZ(b, v.x, v.y, v.z);
    }
    const pose = (x, y) => {
      let k = 0;
      while (k < A.length - 2 && A[k + 1][0] < x) k++;
      const a = A[k], b = A[k + 1], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1))), yc = a[1] + (b[1] - a[1]) * t, h = a[2] + (b[2] - a[2]) * t;
      const q = Math.max(-1, Math.min(1, (yc - y) / h));
      let lo = -1, hi = 1;
      for (let i = 0; i < 24; i++) {
        const c = (lo + hi) / 2;
        c * (1 - RAB) + (1 - (2 * Math.acos(c)) / Math.PI) * RAB < q ? (lo = c) : (hi = c);
      }
      return [X(R, x), Y(R, yc) + h * lo * R.rep[2], h * lg(x) * R.rep[2] * Math.pow(Math.sqrt(Math.max(0, 1 - lo * lo)), e)];
    };
    const demi = (x) => [pose(x, 0)[1], A.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m), A[0])[2] * R.rep[2]];
    return { geo, pose, demi };
  };
  /* profils de largeur : pédoncule mince, corps, tête */
  const mince = (w, q = 0.55, t = w) => (u) => w * (q + (1 - q) * Math.min(1, u / 0.4)) + (t - w) * Math.max(0, (u - 0.6) / 0.4);
  /* recette commune : dessin id, morceau « corps » en peau */
  const recette = (K, id, rep, C, cad, larg, o = {}) => {
    const R = { P: poisson(K), att: { n: 0, q: [] }, rep, id, lum: o.lum, FINS: [] };
    R.B = volume(K, R, C, cad, larg, o);
    R.bodyG = R.B.geo;
    R.peau = image(K, R.att, o.defs || ZET[id].defs, o.svg || ZET[id].p.corps, cad, 1024, 512, { fond: o.fond || "#888" });
    R.BODY = COUL + (o.code || "");
    return R;
  };
  /* nageoire : plan qui porte un morceau du dessin, à sa place ; att = point d'attache. o.pv : posée dans un pivot */
  const nag = (K, R, nom, cad, att, o = {}) => {
    const [, , s] = R.rep, ax = X(R, att[0]), ay = Y(R, att[1]), Z = ZET[R.id];
    const geo = new K.T.PlaneGeometry(cad[2] * s, cad[3] * s, o.nx || 16, o.ny || 10).translate(X(R, cad[0] + cad[2] / 2), Y(R, cad[1] + cad[3] / 2), 0);
    /* o.bord : seule la partie libre ondule, la base reste collée au dos */
    if (o.bord) {
      const p = geo.attributes.position, V = [];
      for (let i = 0; i < p.count; i++) {
        const [t, h] = R.B.demi(p.getX(i) / s + R.rep[0]);
        V.push(Math.max(0, Math.min(1, (Math.abs(p.getY(i) - t + h) - h) / o.bord)));
      }
      geo.setAttribute("aV", new K.T.Float32BufferAttribute(V, 1));
    }
    if (o.pv) geo.translate(-ax, -ay, 0);
    return { v: o.bord ? 1 : 0, tex: image(K, R.att, o.defs || Z.defs, o.svg || Z.p[nom], cad, o.W || (cad[2] > 26 ? 512 : 256), o.H || (cad[3] > 26 ? 512 : 256)), geo, b: o.pv ? [0, 0] : [ax, ay], a: [ax, ay], att };
  };
  const voileD = (R, g, U, fn, ox) => {
    const v = R.P.fin(g, U, fn, ox);
    v.material.color.setScalar(0.86);
    return v;
  };
  const monter = (K, R, U, rim = "0.8,0.96,1.0", rk = "0.35") => {
    const g = new K.T.Group();
    g.rotation.order = "YZX";
    const bm = new K.T.MeshToonMaterial({ map: R.peau, gradientMap: K.GM });
    bm.color.setScalar(R.lum || 0.8); /* les lumières du bassin éclaircissent : on garde les couleurs du dessin */
    R.P.bodyShader(bm, U, R.BODY);
    K.addRim(bm, rim, rk);
    const body = new K.T.Mesh(R.bodyG, bm);
    g.add(body);
    return { g, bm, body, fins: R.FINS.map((fn) => voileD(R, g, U, fn)) };
  };
  /* nageoire dans un pivot : garde l'ondulation du corps (ox), peut s'ouvrir et pencher */
  const surPivot = (K, R, g, U, fn, z = 0) => {
    const p = pivot(K, g, fn.a[0], fn.a[1], z);
    p.m = voileD(R, p, U, fn, fn.a[0]);
    return p;
  };
  /* paire de nageoires (pectorales, ventrales) posée sur la peau, écartée du corps */
  const paire = (K, R, g, U, fn, ec, rentre = 0.015) => {
    const V = { uT: U.uT, uA: { value: 0 } }, [x, y, z] = R.B.pose(fn.att[0], fn.att[1]);
    return [1, -1].map((sd) => {
      const p = pivot(K, g, x, y, sd * (z - rentre));
      p.rotation.y = sd * ec;
      p.m = voileD(R, p, V, fn);
      return p;
    });
  };
  const yeux = (K, R, g, x, y, col, dz = -0.032) => {
    const [a, b, c] = R.B.pose(x, y), e = [K.eye(1, a, b, c + dz), K.eye(-1, a, b, c + dz)];
    cercler(K, e, col);
    /* l'œil est posé à plat sur la joue : il suit la pente de la peau */
    const px = R.B.pose(x + 1.5, y)[2] - R.B.pose(x - 1.5, y)[2], py = R.B.pose(x, y - 1.5)[2] - R.B.pose(x, y + 1.5)[2], e3 = 3 * R.rep[2];
    const ry = Math.min(0.7, Math.atan(-px / e3)), rx = Math.atan(-py / e3) * 0.6;
    e.forEach((o, i) => (o.g.rotation.set(i ? rx : -rx, i ? -ry : ry, 0), g.add(o.g)));
    return e;
  };
  const poser = (K, f, dt, sc, o = {}) => {
    f.g.position.copy(f.pos);
    f.g.position.y += o.y || 0;
    f.g.position.z += o.z || 0;
    f.g.rotation.set(f.bank * (o.kb === undefined ? 1 : o.kb) + (o.r || 0), f.yaw + (o.ya || 0), f.pitch * (o.kp === undefined ? 1 : o.kp) + (o.p || 0));
    K.blinkUpd(f, dt, sc);
    K.shadowUpd(f);
  };
  /* visite : petits coups du museau contre la vitre, aux moments T de la frappe */
  const toquer = (K, f, T, force = 0.6, col, plus) =>
    (f.vToc = (q, v) => {
      let k = 0;
      T.forEach((t, i) => {
        k += K.bump(q, t - 0.12, t + 0.12);
        if (!v["o" + i] && q > t) (v["o" + i] = 1), K.onde(f, f.bec, force, col);
      });
      v.dz = 0.09 * k;
      plus && plus(q, k, v);
    });
  const fin = (f, k) => {
    const s = f.vis && f.vis.sp && f.vis.sp[k - 1];
    return !!s && /[.,!?;:…]$/.test(s.textContent);
  };
  /* coupe nette au ras du sable (U.uS = hauteur du sable dans le monde), pour les animaux enfouis */
  const coupe = (m, U) => {
    const prev = m.onBeforeCompile, pk = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (s, r) => {
      prev.call(m, s, r);
      s.uniforms.uS = U.uS;
      s.vertexShader = "varying float vYm;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvYm=(modelMatrix*vec4(transformed,1.0)).y;");
      s.fragmentShader = "uniform float uS;\nvarying float vYm;\n" + s.fragmentShader.replace("#include <map_fragment>", "if(vYm<uS)discard;\n#include <map_fragment>");
    };
    m.customProgramCacheKey = () => pk() + "sable";
  };

  /* flocon et étincelle : blanc jusqu'au bout des traits (pas de bord gris) */
  const NEIGE_T = memo((K) =>
    K.tex(64, 64, (g) => {
      g.fillStyle = "rgba(255,255,255,.012)";
      g.fillRect(0, 0, 64, 64);
      g.strokeStyle = "#fff";
      g.lineWidth = 5;
      g.lineCap = "round";
      g.translate(32, 32);
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3);
        g.beginPath();
        [[0, 0, 0, -27], [0, -15, -8, -22], [0, -15, 8, -22]].forEach(([a, b, c, d]) => (g.moveTo(a, b), g.lineTo(c, d)));
        g.stroke();
      }
    }),
  );
  const ETINC_T = memo((K) =>
    K.tex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 1, 32, 32, 31);
      r.addColorStop(0, "rgba(255,250,225,.95)");
      r.addColorStop(0.18, "rgba(255,240,190,.45)");
      r.addColorStop(1, "rgba(255,236,180,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#fffdf2";
      g.beginPath();
      g.moveTo(32, 3);
      [[34, 30, 61, 32], [34, 34, 32, 61], [30, 34, 3, 32], [30, 30, 32, 3]].forEach((q) => g.quadraticCurveTo(...q));
      g.fill();
    }),
  );

  /* =====================================================================================
     RASBORA GALAXIE (palier 51) — petit banc de trois : dos doré, flancs bleu nuit à points crème, nageoires
     rouges à bandes noires. Repos : ses étoiles s'allument une à une pendant que le banc tourne autour de lui.
     Toucher : toutes ses étoiles brillent d'un coup, et ses amis répondent. Repas : pirouette de joie.
     Visite : trois petits coups vifs ; une étoile de plus par mot ; file en scintillant.
     ===================================================================================== */
  const galaxieP = memo((K) => {
    const C = [[80.5, 28.8, 30.1], [80.2, 28.1, 30.6], [79.5, 27.1, 31.2], [78.6, 26.1, 31.8], [77.5, 25.1, 32.5], [76.1, 24, 33.2], [74.5, 23, 33.9], [72.7, 22, 34.6], [70.7, 21.1, 35.3], [68.6, 20.1, 36], [66.2, 19.2, 36.7], [63.7, 18.3, 37.3], [61, 17.5, 37.9], [58.2, 16.8, 38.3], [55.2, 16.2, 38.5], [52.1, 15.7, 38.5], [48.8, 15.5, 38.4], [45.4, 15.4, 38], [41.8, 15.7, 37.3], [38, 16.4, 36.2], [34.2, 17.4, 35], [30.2, 18.7, 33.7], [26, 20.2, 32.3], [21.8, 21.8, 31.1], [17.4, 23.4, 30.2]];
    const R = recette(K, "galaxie", [51, 27, 0.0225], C, [14, 12, 70, 32], mince(0.5, 0.5, 0.56), {
      fond: "#7a5a3a",
      code: `float lm=dot(diffuseColor.rgb,vec3(0.34));float pt=smoothstep(0.42,0.7,lm)*(1.0-smoothstep(0.24,0.32,vP.x));
float ph=h3(floor(vec3(vP.x*24.0,vP.y*24.0,sign(vP.z)*3.0)));
float fl=1.0-smoothstep(0.16,0.34,vP.x);
diffuseColor.rgb*=1.0-0.6*min(1.0,uL)*fl*(1.0-pt);
diffuseColor.rgb*=1.0-min(1.0,uL)*pt*0.75*(1.0-pow(0.5+0.5*sin(uT*0.7+ph*44.0),1.5));
diffuseColor.rgb+=pt*uL*pow(0.5+0.5*sin(uT*0.7+ph*44.0),3.0)*vec3(1.6,1.4,0.9);`,
    });
    R.FINS = [nag(K, R, "queue", [2, 12, 18, 30], [18, 27]), nag(K, R, "dors", [26, 3, 21, 20], [38, 19]), nag(K, R, "anal", [23, 28, 22, 22], [36, 34])];
    R.PEC = nag(K, R, "pec", [54, 33, 13, 9], [64.6, 35.2], { pv: 1, W: 256, H: 256, nx: 6, ny: 4 });
    R.PEL = nag(K, R, "pelv", [43, 35, 14, 13], [51.6, 36.6], { pv: 1, W: 256, H: 256, nx: 6, ny: 6 });
    return R;
  });
  E.galaxie = (K) => {
    const { rnd, TAU, bump } = K, R = galaxieP(K), U = UU(K), m = monter(K, R, U), g = m.g;
    const pecs = paire(K, R, g, U, R.PEC, 0.7), pels = paire(K, R, g, U, R.PEL, 0.32);
    const eyes = yeux(K, R, g, 71.4, 26.6, 0xe6ddb4), mo = bouche(K, g, 0xc83a26, X(R, 80.4), Y(R, 29.6));
    const base = rnd(0.36, 0.42);
    const f = { g, U, eyes, spd: base, emo: [0.3, 0.45], bouche: 0.3, avant: 0.68, bec: [0.68, -0.05, 0], ancH: 0.5 };
    K.hitOn(m.body, f);
    const vol = volants(K);
    f.dispose = () => vol.vider();
    /* une étoile s'allume sur son flanc et se détache un instant */
    const etoile = (v = 0.12, s = rnd(0.12, 0.2)) => {
      const sd = Math.cos(f.yaw) >= 0 ? 1 : -1, a = rnd(0, TAU);
      vol.add(ETINC_T(K), f.g.localToWorld(new K.V3(rnd(-0.6, 0.15), rnd(-0.14, 0.18), sd * 0.16)), new K.V3(Math.cos(a) * v, Math.abs(Math.sin(a)) * v + 0.05, 0), s, rnd(0.7, 1.1), rnd(-0.6, 0.6));
    };
    let t = 0, ciel = 0, ec = 0, pir = 0, crq = 0, mot = 0, file = 0, na = 0;
    /* le meneur entraîne ses amis : leurs étoiles répondent, l'une après l'autre */
    f.scintille = (d) => (ec = 1.6 + d);
    const banc = () => (f.banc || []).forEach((c, i) => c.scintille && c.scintille(0.25 * (i + 1)));
    f.tap = () => ((ec = 1.6), (f.busy = 1.6), banc(), K.emote(f, "star"), ding(1500), setTimeout(() => ding(1900), 90));
    f.repas = () => ((pir = 0.8), (crq = 0.3));
    f.vTocD = 1.2;
    toquer(K, f, [0.2, 0.45, 0.7], 0.5, "rgba(255,240,190,.9)");
    f.vLire = () => (mot = 1);
    f.vAdieu = (q) => q > 0.5 && (file = 1.6);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 13, 22)) (ciel = 6), (f.busy = 6), banc();
      f.spd = base * (file > 0 ? 2.4 : 1);
      file = moins(file, dt);
      nage(K, f, dt, 2.4, 1);
      const o = {};
      let L = K.VIE && K.VIE.nuit ? 0.35 : 0;
      if (ciel > 0) {
        /* repos : son petit ciel s'allume */
        ciel = moins(ciel, dt);
        f.busy = ciel;
        f.vel.multiplyScalar(Math.exp(-dt * 1.6));
        L = Math.max(L, 1.1 * bump(1 - ciel / 6, 0, 1));
        if ((na -= dt) < 0 && ciel > 0.8) (na = 0.34), etoile();
        o.r = 0.18 * Math.sin(t * 1.4) * bump(1 - ciel / 6, 0, 1);
      }
      if (ec > 0) {
        ec = moins(ec, dt);
        L = Math.max(L, 1.7 * bump(1 - Math.min(1, ec / 1.6), 0, 1));
        if (ec < 1.6 && ec > 0.9 && (na -= dt) < 0) (na = 0.07), etoile(0.55, rnd(0.14, 0.24));
      }
      if (pir > 0) (pir = moins(pir, dt)), (o.r = TAU * ease(1 - pir / 0.8)), (L = Math.max(L, 0.8));
      crq = moins(crq, dt);
      if (f.vis && f.vis.ph === "lire") (mot = Math.max(0.25, mot - dt * 1.4)), (L = Math.max(L, mot));
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 7);
      mo.scale.set(0.016, 0.013 + (crq > 0 ? 0.014 * Math.abs(Math.sin(t * 22)) : 0), 0.034);
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.75 + 0.3 * Math.sin(t * 11 + i))));
      pels.forEach((p, i) => (p.rotation.x = (i ? -1 : 1) * (0.12 + 0.08 * Math.sin(t * 2 + i))));
      vol.upd(dt);
      poser(K, f, dt, 1.12, o);
    };
    K.place(f, rnd(0.5, 0.55), 1.7, 0.6);
    return f;
  };

  /* =====================================================================================
     POISSON-ANANAS (palier 52) — armure de plaques jaunes, grandes épines penchées à gauche et à droite,
     deux petites lampes sous la mâchoire, orange le jour et bleu-vert la nuit.
     Repos : il allume ses lampes et fait un tour lent sur lui-même, comme un petit phare. Toucher : ses épines
     se dressent d'un coup sec. Repas : un éclat de lampe, puis il mâche. Visite : toc du front ; ses lampes
     battent à chaque mot ; s'en va en clignotant.
     ===================================================================================== */
  const ananasP = memo((K) => {
    const C = [[76.9, 27.5, 30.2], [76.6, 26.2, 31.3], [76.1, 24.1, 32.8], [75.3, 22, 34.4], [74.2, 19.9, 35.9], [73, 17.9, 37.5], [71.6, 15.9, 39.1], [70, 14.1, 40.8], [68.2, 12.4, 42.4], [66.3, 10.9, 43.9], [64.2, 9.5, 45.3], [62, 8.3, 46.5], [59.6, 7.3, 47.6], [57.1, 6.4, 48.4], [54.4, 5.8, 49], [51.6, 5.4, 49.4], [48.7, 5.2, 49.5], [45.7, 5.3, 49.3], [42.5, 5.9, 48.6], [39.2, 6.9, 47.6], [35.7, 8.4, 46], [32.2, 10.6, 43.9], [28.5, 13.7, 41], [24.7, 17.7, 37.2], [20.8, 23, 32.2]];
    const R = recette(K, "ananas", [49, 27.4, 0.0215], C, [17, 1, 64, 53], mince(0.58, 0.55, 0.62), { fond: "#6a4312", svg: ZET.ananas.p.corps.replace(/<path d="[^"]+" fill="none" stroke="#5a3a10" stroke-width="\.7"[^>]*>/, "") });
    R.FINS = [nag(K, R, "queue", [5, 12, 19, 31], [22, 27.4]), nag(K, R, "dors", [20, 4, 16, 18], [30, 17]), nag(K, R, "anal", [21, 34, 16, 17], [30, 40])];
    R.PEC = nag(K, R, "pec", [42, 29, 16, 11], [56.4, 32], { pv: 1, W: 256, H: 256, nx: 6, ny: 4 });
    const cone = (l, w) => new K.T.ConeGeometry(w * 0.0225, l * 0.029, 10, 4).scale(1, 1, 0.75).translate(0, l * 0.029 * 0.42, 0);
    /* [x, y, angle du dessin, longueur, largeur, côté] : les épines du dos penchent tour à tour à gauche et à droite */
    R.EP = [[57.4, 7.6, -30, 8.4, 1.8, 1], [51.6, 5.8, 8, 9.6, 1.9, -1], [45.6, 5.8, -26, 10, 1.9, 1], [39.8, 7.6, -6, 8.8, 1.8, -1], [35, 10, -44, 7.4, 1.6, 1], [51, 48.6, 212, 9.6, 2.1, 1], [51, 48.6, 212, 9.6, 2.1, -1]].map((e) => [...e, cone(e[3], e[4])]);
    R.epM = matS(K, 0xffffff, "epAnanas", COUL + "float k=smoothstep(-0.02,0.2,vS.y);vec3 c=mix(vec3(0.62,0.4,0.1),mix(vec3(0.95,0.74,0.26),vec3(1.0,0.93,0.7),smoothstep(0.5,1.0,k)),k);c*=1.0-0.18*smoothstep(0.55,0.8,abs(sin(atan(vS.z,vS.x)*2.0)));diffuseColor.rgb=pow(c,vec3(2.2));");
    return R;
  });
  E.ananas = (K) => {
    const { T, rnd, TAU, bump } = K, R = ananasP(K), U = UU(K), m = monter(K, R, U, "1.0,0.96,0.8"), g = m.g;
    const pecs = paire(K, R, g, U, R.PEC, 0.6);
    const eyes = yeux(K, R, g, 67.6, 22.8, 0x9db4c4), mo = bouche(K, g, 0x5a340e, X(R, 76.8), Y(R, 30.2));
    const ep = R.EP.map(([x, y, a, , , sd, geo]) => {
      const p = pivot(K, g, X(R, x), Y(R, y) * 0.97, (y > 30 ? 0.05 : 0.016) * sd);
      p.a = (-a * Math.PI) / 180;
      p.sd = sd;
      p.v = y > 30;
      p.add(new T.Mesh(geo, R.epM));
      return p;
    });
    const lampe = [1, -1].map((sd) => {
      const [x, y, z] = R.B.pose(69.6, 36.8), s = K.lueur("#ffb35a");
      s.position.set(x, y, sd * (z + 0.03));
      g.add(s);
      return s;
    });
    const CJ = new T.Color("#ff9a3a").convertSRGBToLinear(), CN = new T.Color("#6ff0cc").convertSRGBToLinear();
    const f = { g, U, eyes, spd: rnd(0.22, 0.26), emo: [0.25, 0.75], bouche: 0.4, avant: 0.62, bec: [0.62, -0.05, 0], ancH: 0.72 };
    K.hitOn(m.body, f);
    let t = 0, phare = 0, dres = 0, flash = 0, crq = 0, mot = 0, ad = 0, k = 0, lu = 0;
    f.tap = () => ((dres = 2), (f.busy = 2), (f.wig = 0.3), K.emote(f, "bang"), ding(520));
    f.repas = () => ((flash = 0.6), (crq = 0.9));
    f.vTocD = 1.4;
    toquer(K, f, [0.3, 0.68], 0.9, "rgba(255,214,120,.9)");
    f.vLire = () => (mot = 1);
    f.vAdieu = (q) => (ad = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 14, 24)) (phare = 7), (f.busy = 7);
      nage(K, f, dt, 1.5, 0.9);
      U.uA.value *= 0.62; /* son armure ne plie presque pas : c'est la queue qui bat */
      const o = {}, nuit = K.VIE && K.VIE.nuit;
      let L = nuit ? 0.55 : 0.12;
      if (phare > 0) {
        phare = moins(phare, dt);
        f.busy = phare;
        f.vel.multiplyScalar(Math.exp(-dt * 2));
        const q = 1 - phare / 7;
        o.ya = TAU * ease(Math.max(0, Math.min(1, (q - 0.12) / 0.76)));
        L = Math.max(L, bump(q, 0, 1) * (0.75 + 0.25 * Math.sin(t * 5)));
      }
      dres = moins(dres, dt);
      k += ((dres > 0.35 ? 1 : 0) - k) * Math.min(1, dt * (dres > 0.35 ? 18 : 4));
      if (dres > 1.5) o.r = 0.07 * Math.sin(t * 60);
      ep.forEach((p, i) => {
        const r = p.v ? p.a - 0.35 * (1 - k) : p.a + (1 - k) * 0.42;
        p.rotation.set(p.v ? -p.sd * (0.25 + 0.35 * k) : p.sd * (0.1 + 0.22 * k), 0, r + 0.02 * Math.sin(t * 1.7 + i));
        p.scale.setScalar(0.86 + 0.24 * k);
      });
      if (flash > 0) (flash = moins(flash, dt)), (L = Math.max(L, 1.3 * bump(1 - flash / 0.6, 0, 1)));
      crq = moins(crq, dt);
      if (crq > 0) o.p = 0.06 * Math.sin(t * 20);
      if (f.vis) {
        if (f.vis.ph === "lire") (mot = moins(mot, dt * 2.2)), (L = Math.max(L, 0.35 + 0.8 * mot));
        if (f.vis.ph === "dep") L = Math.max(L, (0.5 + 0.5 * Math.sin(t * 16)) * (1 - ad));
      }
      lu += (L - lu) * Math.min(1, dt * 9);
      lampe.forEach((s) => (s.material.color.lerpColors(CJ, CN, nuit ? 1 : 0), (s.material.opacity = Math.min(1, lu)), s.scale.setScalar(0.2 + 0.42 * lu)));
      mo.scale.set(0.02, 0.014 + (crq > 0 ? 0.018 * Math.abs(Math.sin(t * 18)) : 0), 0.05);
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.6 + 0.35 * Math.sin(t * 9 + i))));
      poser(K, f, dt, 1.2, o);
    };
    K.place(f, rnd(0.62, 0.67), 1.5, 0.9);
    return f;
  };

  /* =====================================================================================
     URANOSCOPE (palier 53) — grosse tête carrée, yeux tout en haut, bouche tournée vers le ciel ; vit sur le sable.
     Repos : il s'enfouit en gigotant, seuls ses yeux dépassent et regardent à gauche, à droite. Toucher : petite
     décharge électrique, tout son corps tremble. Repas : il bondit la bouche ouverte et retombe dans un nuage de
     sable. Visite : cogne doucement du menton ; ses yeux suivent les mots ; repart en rasant le sable.
     ===================================================================================== */
  /* peau du volume : les plis de l'ouïe s'arrêtent sous le dos, et la bouche passe d'une joue à l'autre par-dessus le museau */
  const URANO_3D = (s) =>
    s.replace("M57.6 11.6C55.2 17 55.4 24", "M56.4 16C55.8 20.6 56.6 26").replace("M58.5 11.6C56.2 17 56.4 24", "M57.4 17C56.8 21 57.6 26") +
    '<linearGradient id="ZuMenton" gradientUnits="userSpaceOnUse" x1="0" y1="13" x2="0" y2="27"><stop stop-color="#a97f50"/><stop offset=".45" stop-color="#cfab78" stop-opacity=".8"/><stop offset="1" stop-color="#e9d2a6" stop-opacity="0"/></linearGradient><path d="M78.9 8C79.6 15 80 20 78.6 24L76 29H86V8Z" fill="url(#ZuMenton)"/><path d="M78.6 17.4C78.2 15.4 77.2 13.4 75.9 10" stroke="#f3dcb2" stroke-width="2.6" fill="none" opacity=".7"/><path d="M78.5 17.8C78 15.4 77 13.2 75.7 10" stroke="#1c0f08" stroke-width="1.15" fill="none"/>';
  const uranoP = memo((K) => {
    const C = [[81.05, 20.8, 22.3], [80.8, 19.5, 23.4], [80.5, 17.9, 25], [79.9, 16.1, 27], [79, 14.4, 28.8], [77.8, 13.2, 30.4], [76.4, 12.4, 31.9], [74.8, 11.9, 33.1], [73, 11.7, 34.1], [71, 11.5, 34.9], [68.8, 11.3, 35.6], [66.5, 11.1, 36], [63.9, 11.1, 36.2], [61.2, 11.4, 36.2], [58.4, 11.7, 36], [55.4, 12.1, 35.7], [52.2, 12.7, 35.1], [48.9, 13.5, 34.5], [45.4, 14.5, 33.6], [41.8, 15.6, 32.5], [38, 16.9, 31.5], [34.1, 18.4, 30.5], [30.1, 20.1, 29.6], [25.9, 21.7, 29], [21.6, 23.2, 28.5], [17.2, 24.3, 27.7]];
    const R = recette(K, "urano", [48, 25, 0.0215], C, [15, 5, 68, 36], (u) => 0.36 + 0.92 * ease(Math.min(1, u / 0.72)), { fond: "#8d7a5e", e: 0.86, nv: 44, svg: URANO_3D(ZET.urano.p.corps) });
    R.FINS = [nag(K, R, "queue", [1, 10, 23, 31], [22, 26]), nag(K, R, "dors", [20, 3, 32, 22], [34, 16]), nag(K, R, "dors1", [47, 3.6, 12, 11], [53, 12]), nag(K, R, "anal", [21, 27, 31, 14], [36, 31])];
    R.PEC = nag(K, R, "pec", [32, 26, 32, 28], [60.6, 29], { pv: 1, nx: 12, ny: 10 });
    R.BOSSE_G = sph(K, 0.1, 0.075, 0.085, 0, 0, 0, 22, 14);
    R.bosse = () => matS(K, 0xffffff, "bosUrano", COUL + "vec3 c=mix(vec3(0.62,0.46,0.3),vec3(0.42,0.29,0.17),smoothstep(-0.03,0.06,vS.y));c*=0.72+0.55*vn(vS*70.0);diffuseColor.rgb=pow(c,vec3(2.2));");
    R.ECL_T = K.tex(64, 64, (g) => {
      g.fillStyle = "rgba(255,240,140,.012)";
      g.fillRect(0, 0, 64, 64);
      g.strokeStyle = "#fff3a0";
      g.lineWidth = 9;
      g.lineJoin = g.lineCap = "round";
      g.beginPath();
      [[34, 5], [20, 27], [36, 31], [24, 58]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    });
    return R;
  });
  E.urano = (K) => {
    const { T, V3, rnd, bump, B } = K, R = uranoP(K), U = UU(K);
    U.uS = { value: -99 };
    const m = monter(K, R, U, "1.0,0.95,0.85", "0.28"), g = m.g;
    const pecs = paire(K, R, g, U, R.PEC, 0.95, 0.03);
    [m.bm, ...m.fins.map((x) => x.material), ...pecs.map((p) => p.m.material)].forEach((x) => coupe(x, U));
    /* yeux dans leurs bosses, tournés vers le haut */
    const bosM = R.bosse();
    coupe(bosM, U);
    const ey = Y(R, 11.6), oeils = [1, -1].map((sd) => {
      const p = pivot(K, g, X(R, 67), ey, sd * 0.15);
      p.add(new T.Mesh(R.BOSSE_G, bosM));
      p.rotation.x = -sd * 0.75;
      return p;
    });
    const eyes = [K.eye(1, 0.012, 0.012, 0.055), K.eye(-1, 0.012, 0.012, 0.055)];
    cercler(K, eyes, 0xe6b84a);
    eyes.forEach((e, i) => oeils[i].add(e.g));
    const vol = volants(K), SAB = SABLE_T(K);
    const f = { g, U, eyes, spd: rnd(0.2, 0.24), emo: [0.35, 0.6], bouche: 0.4, avant: 0.62, bec: [0.62, 0.1, 0], gueule: [0.52, 0.28, 0], mord: 0.22, ancH: 0.6 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    const sable = (n) => {
      for (let i = 0; i < n; i++) vol.add(SAB, new V3(f.g.position.x + rnd(-0.5, 0.5), B.sy + 0.12, f.g.position.z + rnd(-0.25, 0.25)), new V3(rnd(-0.35, 0.35), rnd(0.2, 0.5), rnd(-0.1, 0.2)), rnd(0.14, 0.26), rnd(0.9, 1.6));
    };
    const FOU = 9;
    let t = 0, enf = 0, ep = 0, ch = 0, ce = 0, saut = 0, sd = 0, mot = 0, rg = 0;
    f.tap = () => {
      ch = 1.3;
      ce = 0;
      f.pause = f.busy = enf > 0 ? Math.max(enf, 1.3) : 1.3;
      ding(240);
      setTimeout(() => ding(320), 70);
    };
    f.repas = () => ((saut = 1.1), (sd = 0), (f.pause = 1.1), sable(5));
    f.vTocD = 1.5;
    toquer(K, f, [0.35, 0.72], 1.1, "rgba(255,240,190,.9)");
    f.vLire = () => (mot = mot > 0 ? -1 : 1);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 9, 16)) (enf = FOU), (ep = 0), (f.pause = f.busy = FOU);
      const o = { kp: 0.5, kb: 0.4, y: fond(K, f, dt, 0.31 * f.sc) };
      nage(K, f, dt, 1.1, 0.7);
      U.uA.value *= 0.7;
      const sol = B.sy + 0.12;
      let reg = 0, k = 0;
      if (f.vis || f.mange) enf = Math.min(enf, 0.8);
      if (enf > 0) {
        /* repos : il gigote, descend dans le sable, guette, puis ressort */
        enf = moins(enf, dt);
        const q = 1 - enf / FOU;
        k = ease(Math.min(1, q / 0.16, enf / 0.9));
        if (q < 0.17 || enf < 0.9) (o.r = 0.1 * Math.sin(t * 26)), (f.wig = Math.max(f.wig, 0.5));
        if (q > 0.05 && ep < 1) (ep = 1), sable(12);
        if (q > 0.12 && ep < 2) (ep = 2), sable(10);
        if (enf < 0.8 && ep < 3) (ep = 3), sable(12);
        if (k > 0.95) reg = 0.55 * Math.sign(Math.sin(t * 0.9)) * Math.min(1, Math.abs(Math.sin(t * 0.9)) * 6);
        o.y += (sol + 0.055 - (ey + 0.02) * f.sc - (f.pos.y + o.y)) * k;
        o.kp = 0;
      }
      /* nageoires du dos et queue couchées : seuls les yeux dépassent */
      m.fins.forEach((x) => (x.scale.y = 1 - 0.75 * k));
      U.uS.value = k > 0.02 ? sol - 0.02 : -99;
      if (ch > 0) {
        /* toucher : décharge électrique */
        ch = moins(ch, dt);
        const q = 1 - ch / 1.3;
        o.r = (o.r || 0) + 0.06 * Math.sin(t * 95) * (1 - q);
        const n = Math.floor(q * 9);
        while (ce < n) {
          ce++;
          const a = rnd(0, Math.PI), p = f.g.localToWorld(new V3(0.35 + 0.5 * Math.cos(a), 0.28 + 0.32 * Math.sin(a), rnd(-0.2, 0.35)));
          vol.add(R.ECL_T, p, new V3(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0), rnd(0.24, 0.36), 0.5, rnd(-3, 3));
        }
      }
      if (saut > 0) {
        /* repas : bond et gobe */
        saut = moins(saut, dt);
        const q = 1 - saut / 1.1;
        o.y += 0.42 * Math.sin(Math.PI * Math.min(1, q / 0.8));
        o.p = 0.55 * bump(q, 0, 0.6) - 0.12 * bump(q, 0.6, 1);
        if (q > 0.78 && !sd) (sd = 1), f.vis || sable(9);
      }
      if (f.vis && f.vis.ph === "lire") reg = 0.5 * Math.sign(mot);
      rg += (reg - rg) * Math.min(1, dt * 8);
      oeils.forEach((p, i) => ((p.rotation.y = rg), (p.position.y = ey + 0.012 * Math.sin(t * 1.3 + i) * (k > 0.9 ? 1 : 0))));
      pecs.forEach((p, i) => {
        p.rotation.y = (i ? -1 : 1) * (0.95 + 0.22 * Math.sin(t * (f.vel.length() > 0.1 ? 5 : 1.6)));
        p.rotation.x = (i ? 1 : -1) * 0.34; 
        p.rotation.z = -0.42 * (f.w || 0); /* posé, ses nageoires s'étalent sur le sable ; enfoui, elles se replient */
        p.scale.setScalar(1 - 0.85 * k);
      });
      vol.upd(dt);
      poser(K, f, dt, 0.72, o);
    };
    K.place(f, rnd(0.78, 0.84), 1.7, 1.1);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     POISSON-TROMPETTE (palier 54) — long corps jaune, museau en tube, petites épines sur le dos.
     Repos : la tête en bas, immobile, il se balance comme une branche. Toucher : il change de couleur en un
     instant (brun rayé), puis redevient jaune. Repas : vise, puis aspire le flocon d'un coup de trompette.
     Visite : tapote du bout du museau (deux notes) ; salue du museau à chaque fin de phrase ; repart à reculons.
     ===================================================================================== */
  const trompetteP = memo((K) => {
    const C = [[83.5, 26.4, 28.2], [83.2, 25.7, 28.9], [82.4, 24.8, 29.6], [81.4, 24.3, 29.8], [80.1, 24.3, 29.5], [78.5, 24.8, 29.2], [76.7, 25.1, 29.1], [74.6, 25, 29.2], [72.4, 24.5, 29.7], [69.9, 23.3, 30.5], [67.2, 22.3, 31.4], [64.4, 21.5, 32.2], [61.3, 21.1, 32.9], [58.1, 20.8, 33.4], [54.7, 20.7, 33.8], [51.1, 20.7, 34.1], [47.4, 20.7, 34.2], [43.5, 20.8, 34.1], [39.4, 21, 33.9], [35.1, 21.4, 33.5], [30.7, 22, 32.8], [26.2, 22.9, 31.8], [21.4, 23.9, 30.8], [16.6, 25, 29.9], [11.6, 25.9, 29.2]];
    const R = recette(K, "trompette", [44, 27.4, 0.0225], C, [10, 18, 76, 19], mince(0.72, 0.6, 0.78), {
      fond: "#f6c81e",
      code: `float lm=dot(diffuseColor.rgb,vec3(0.33));vec3 br=mix(vec3(0.16,0.045,0.018),vec3(0.62,0.3,0.14),smoothstep(0.1,0.62,lm));
br*=1.0-0.45*smoothstep(0.35,0.75,sin(vP.x*17.0))*(1.0-smoothstep(0.42,0.5,vP.x));float ap=smoothstep(-0.12,0.12,uL*2.4-1.1-vP.x);diffuseColor.rgb=mix(diffuseColor.rgb,br,ap*step(0.001,uL));`,
    });
    R.FINS = [nag(K, R, "queue", [-1.4, 18, 18, 19], [14, 27.4]), nag(K, R, "dors", [13, 12, 19, 15], [24, 23]), nag(K, R, "anal", [13, 28, 19, 15], [24, 32]), nag(K, R, "ep", [30, 16, 28, 8], [45, 21], { H: 256, nx: 14, ny: 2 })];
    R.PEC = nag(K, R, "pec", [48, 24, 13, 9], [59.4, 28.6], { pv: 1, W: 256, H: 256, nx: 6, ny: 4 });
    R.PEL = nag(K, R, "pelv", [34, 32, 11, 9], [41.4, 33.4], { pv: 1, W: 256, H: 256, nx: 5, ny: 4 });
    R.barb = tube(K, [[X(R, 81), Y(R, 29.4), 0], [X(R, 81.8), Y(R, 31.2), 0], [X(R, 81.2), Y(R, 33.4), 0]], 0.008);
    R.barM = toonM(K, 0xf4c526);
    return R;
  });
  E.trompette = (K) => {
    const { T, V3, rnd, bump, B } = K, R = trompetteP(K), U = UU(K), m = monter(K, R, U, "1.0,0.98,0.82"), g = m.g;
    const pecs = paire(K, R, g, U, R.PEC, 0.55, 0.008), pels = paire(K, R, g, U, R.PEL, 0.3, 0.01);
    g.add(new T.Mesh(R.barb, R.barM));
    const eyes = yeux(K, R, g, 68.6, 26, 0xf6e08a, -0.012);
    const vol = volants(K), CB = new T.Color(0.86, 0.86, 0.86), CA = new T.Color("#b06a44").convertSRGBToLinear();
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.4, 0.5], bouche: 0.6, avant: 0.94, bec: [0.9, 0, 0], mord: 0.24, ancH: 0.5 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    const PEND = 8;
    let t = 0, pend = 0, cou = 0, asp = 0, ab = 0, sal = 0, c = 0, rec = 0;
    const note = (h) => (ding(h), K.emote(f, "note"));
    f.tap = () => ((cou = 3.2), (f.busy = pend > 0 ? pend : 1), (f.wig = pend > 0 ? 0 : 0.4), ding(660));
    f.repas = () => ((asp = 0.7), (f.pause = 0.7), (ab = 0));
    f.vTocD = 1.3;
    toquer(K, f, [0.3, 0.62], 0.4, null, (q, k, v) => {
      if (!v.n1 && q > 0.3) (v.n1 = 1), ding(740);
      if (!v.n2 && q > 0.62) (v.n2 = 1), ding(990);
    });
    f.vLire = (k) => fin(f, k) && ((sal = 1), note(rnd(700, 1000)));
    f.vAdieu = (q) => (rec = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (pend = PEND), (f.pause = f.busy = PEND);
      nage(K, f, dt, 1.5, 0.9);
      U.uA.value *= 0.55;
      const o = {};
      if (f.vis || f.mange) pend = Math.min(pend, 0.6);
      if (pend > 0) {
        /* repos : tête en bas, comme une branche qui se balance ; on le voit de profil */
        pend = moins(pend, dt);
        const k = ease(Math.min(1, (PEND - pend) / 1.2, pend / 1));
        o.p = -1.35 * k + 0.07 * k * Math.sin(t * 1.1);
        o.kp = 1 - k;
        o.kb = 1 - k;
        o.y = k * Math.max(0, B.y0 + 0.55 - f.pos.y) + 0.03 * k * Math.sin(t * 0.8);
        U.uA.value *= 1 - 0.8 * k;
      }
      cou = moins(cou, dt);
      c += ((cou > 0.6 ? 1 : 0) - c) * Math.min(1, dt * 6);
      U.uL.value = c < 0.004 ? 0 : c;
      [...m.fins, ...pecs.map((p) => p.m), ...pels.map((p) => p.m)].forEach((x) => x.material.color.lerpColors(CB, CA, c));
      if (asp > 0) {
        /* repas : recule à peine, puis file en avant et aspire */
        asp = moins(asp, dt);
        const q = 1 - asp / 0.7, d = -0.06 * bump(q, 0, 0.3) + 0.14 * bump(q, 0.28, 0.75);
        o.dx = d;
        if (q > 0.35 && !ab) {
          ab = 1;
          ding(880);
          const p = f.g.localToWorld(new V3(0.92, 0, 0));
          for (let i = 0; i < 3; i++) vol.add(BULLE_T(K), p, new V3(rnd(-0.1, 0.1), rnd(0.2, 0.4), 0), rnd(0.05, 0.09), 1.3);
        }
      }
      if (sal > 0) (sal = moins(sal, dt * 1.4)), (o.p = (o.p || 0) - 0.3 * bump(1 - sal, 0, 1));
      if (f.vis && f.vis.ph === "dep") o.ya = 0.25 * Math.sin(t * 5) * (1 - rec);
      vol.upd(dt);
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.55 + 0.35 * Math.sin(t * 13))));
      poser(K, f, dt, 0.7, o);
      if (o.dx) f.g.translateX(o.dx * f.sc);
    };
    K.place(f, rnd(0.84, 0.9), 2.0, 0.5);
    return f;
  };

  /* =====================================================================================
     FLEURDELISÉ (palier 56) — le poisson inventé par l'utilisateur : corps bleu à croix de nacre, queue en fleur de
     lys. La fleur est taillée en volume (pas un voile) : on la reconnaît même de trois quarts, et la croix, peinte
     dans les écailles, est sur les deux flancs. « Quand y fait frette, c'est pas une raison d'arrêter de nager. »
     Repos : il neige sur lui, et il nage content au milieu des flocons. Toucher : un frisson, un nuage de neige, un
     cœur. Repas : sa fleur de lys s'ouvre toute grande. Visite : toc bien poli ; la croix brille à chaque mot ;
     salue de la queue et laisse quelques flocons.
     ===================================================================================== */
  /* tracé SVG (M, C, Q, L, Z en absolu) → forme pleine */
  const forme = (K, R, d) => {
    const s = new K.T.Shape(), J = d.match(/[MCQLZ]|-?\d*\.?\d+/g);
    let i = 0, c = "";
    const p = () => [X(R, +J[i++]), Y(R, +J[i++])];
    while (i < J.length) {
      if (/[A-Z]/.test(J[i])) c = J[i++];
      if (c === "Z") break;
      if (c === "M") s.moveTo(...p());
      else if (c === "L") s.lineTo(...p());
      else if (c === "Q") s.quadraticCurveTo(...p(), ...p());
      else s.bezierCurveTo(...p(), ...p(), ...p());
    }
    return s;
  };
  const fleurP = memo((K) => {
    const C = [[78.3, 27.1, 28.3], [78.1, 26.3, 29.1], [77.5, 25, 30.4], [76.8, 23.6, 31.8], [75.9, 22.1, 33.2], [74.8, 20.6, 34.6], [73.5, 19.2, 35.9], [72.1, 17.8, 37.2], [70.5, 16.5, 38.4], [68.8, 15.3, 39.6], [66.9, 14.1, 40.7], [64.9, 13.1, 41.6], [62.8, 12.3, 42.4], [60.5, 11.6, 43], [58.1, 11.2, 43.4], [55.6, 11, 43.6], [53, 11.1, 43.5], [50.3, 11.5, 43.1], [47.4, 12.4, 42.3], [44.4, 13.7, 41], [41.4, 15.3, 39.4], [38.2, 17.4, 37.3], [34.9, 19.8, 34.9], [31.5, 22.4, 32.4], [28.4, 24.6, 30.2]];
    const R = recette(K, "fleurdelise", [48, 27.4, 0.0215], C, [25, 8, 57, 39], mince(0.46, 0.55, 0.52), {
      fond: "#2456b4",
      code: `float nac=smoothstep(0.55,0.85,dot(diffuseColor.rgb,vec3(0.33)))*(1.0-smoothstep(0.3,0.36,vP.x));float irn=abs(dot(normalize(vNormal),normalize(vViewPosition)));
diffuseColor.rgb+=nac*(0.07*sin(irn*9.0+vP.x*14.0+vec3(0.0,2.1,4.2))+uL*vec3(0.45,0.5,0.6)*(0.7+0.3*sin(uT*2.0+vP.y*16.0)));`,
    });
    R.FINS = [nag(K, R, "dors", [33, -3.6, 32, 23], [52, 14]), nag(K, R, "anal", [33, 35.4, 32, 23], [52, 41])];
    R.PEC = nag(K, R, "pec", [49, 28, 18, 12], [65, 31.4], { pv: 1, W: 256, H: 256, nx: 6, ny: 4 });
    /* fleur de lys : deux volutes et un pétale, épais et arrondis sur les bords */
    const Z = ZET.fleurdelise, s = 0.0215, d1 = Z.cote.match(/ d="([^"]+)"/)[1], d2 = Z.p.petale.match(/ d="([^"]+)"/)[1];
    const cadre = [0, 0, 34, 34], ax = X(R, 30.5);
    const lame = (d, ep) => {
      const geo = new K.T.ExtrudeGeometry(forme(K, R, d), { depth: ep, bevelEnabled: !0, bevelThickness: 0.022, bevelSize: 0.008, bevelOffset: -0.006, bevelSegments: 3, curveSegments: 12, steps: 1 }).translate(0, 0, -ep / 2);
      const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / s + R.rep[0] - cadre[0]) / cadre[2], 1 - (R.rep[1] - p.getY(i) / s - cadre[1]) / cadre[3]);
      return geo.translate(-ax, 0, 0);
    };
    R.ax = ax;
    R.VOL_G = [lame(d1, 0.03), lame(d1, 0.03).scale(1, -1, 1)];
    R.VOL_G[1].computeVertexNormals();
    R.PET_G = lame(d2, 0.045);
    const trait = (d) => d.replace(/stroke-width="\.55"/g, 'stroke-width=".9"').replace(/opacity="\.7"/g, 'opacity="1"');
    R.volT = image(K, R.att, Z.defs, trait(Z.cote), cadre, 512, 512, { fond: "#dfeaff" });
    R.petT = image(K, R.att, Z.defs, trait(Z.p.petale), cadre, 512, 512, { fond: "#dfeaff" });
    /* attache de la fleur : le petit anneau qui tient les trois pétales */
    R.ANN_G = new K.T.TorusGeometry(0.062, 0.02, 10, 24).scale(1, 1.15, 0.8).rotateY(Math.PI / 2);
    return R;
  });
  E.fleurdelise = (K) => {
    const { T, V3, rnd, bump } = K, R = fleurP(K), U = UU(K), m = monter(K, R, U, "0.8,0.92,1.0"), g = m.g;
    const pecs = paire(K, R, g, U, R.PEC, 0.6);
    const lys = (map) => {
      const x = new T.MeshToonMaterial({ map, gradientMap: K.GM, side: T.DoubleSide });
      x.color.setScalar(0.78);
      R.P.finShader(x, U, 0, 0, R.ax);
      K.addRim(x, "0.85,0.93,1.0", "0.3");
      return x;
    };
    const vM = lys(R.volT), pM = lys(R.petT);
    const volu = [0, 1].map((i) => {
      const p = pivot(K, g, R.ax, 0, 0);
      p.add(new T.Mesh(R.VOL_G[i], vM));
      return p;
    });
    const pet = pivot(K, g, R.ax, 0, 0);
    pet.add(new T.Mesh(R.PET_G, pM));
    const ann = new T.Mesh(R.ANN_G, toonM(K, 0xeaf2ff));
    ann.position.set(X(R, 27.6), 0, 0);
    g.add(ann);
    const eyes = yeux(K, R, g, 70.6, 23.6, 0xf0c04a), mo = bouche(K, g, 0x16337a, X(R, 78.4), Y(R, 28.8));
    const vol = volants(K), FL = NEIGE_T(K);
    const f = { g, U, eyes, spd: rnd(0.28, 0.33), emo: [0.3, 0.7], bouche: 0.4, avant: 0.68, bec: [0.68, -0.02, 0], ancH: 0.68 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    const flocon = (p, v, s = rnd(0.07, 0.15), life = rnd(2.4, 3.6)) => vol.add(FL, p, v, s, life, rnd(-1.2, 1.2));
    const NEI = 7;
    let t = 0, nei = 0, na = 0, fri = 0, coe = 0, ouv = 0, crq = 0, mot = 0, k = 0, ad = 0;
    f.tap = () => ((fri = 1.7), (coe = 0), (f.busy = 1.7));
    f.repas = () => ((ouv = 1.5), (crq = 0.8));
    f.vTocD = 1.5;
    toquer(K, f, [0.32, 0.68], 0.8, "rgba(225,238,255,.95)");
    f.vLire = () => (mot = 1);
    f.vAdieu = (q, v) => {
      ad = q;
      if (!v.ne && q > 0.15) {
        v.ne = 1;
        for (let i = 0; i < 6; i++) flocon(f.g.localToWorld(new V3(rnd(-0.6, 0.4), rnd(-0.2, 0.5), 0.1)), new V3(rnd(-0.1, 0.1), rnd(-0.16, -0.06), 0));
      }
    };
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (nei = NEI), (f.busy = NEI), (na = 0);
      nage(K, f, dt, 1.9, 1);
      U.uA.value *= 0.85;
      const o = {};
      let L = 0, O = 0;
      if (nei > 0) {
        /* repos : il neige, et il continue de nager */
        nei = moins(nei, dt);
        f.busy = nei;
        na -= dt;
        if (na < 0 && nei > 1.6) (na = 0.16), flocon(new V3(f.pos.x + rnd(-0.9, 0.9) + f.vel.x, f.pos.y + rnd(0.65, 0.95), f.pos.z + rnd(-0.3, 0.4)), new V3(rnd(-0.2, 0.2), rnd(-1.15, -0.75), 0), rnd(0.07, 0.14), rnd(2.6, 3.4));
        const q = 1 - nei / NEI;
        L = 0.55 * bump(q, 0, 1);
        O = 0.5 * bump(q, 0, 1);
        o.r = 0.12 * Math.sin(t * 2.6) * bump(q, 0, 1);
        o.p = 0.08 * Math.sin(t * 2.1) * bump(q, 0, 1);
      }
      if (fri > 0) {
        /* toucher : brrr, puis il se secoue et repart de bonne humeur */
        fri = moins(fri, dt);
        const q = 1 - fri / 1.7;
        f.vel.multiplyScalar(Math.exp(-dt * 2.5));
        if (q < 0.55) (o.r = 0.05 * Math.sin(t * 85)), (o.ya = 0.02 * Math.sin(t * 71));
        else o.r = 0.35 * Math.sin((q - 0.55) * 28) * (1 - q) * 2;
        if (q > 0.55 && !coe) {
          coe = 1;
          f.joy = 1;
          K.emote(f, "heart");
          for (let i = 0; i < 14; i++) {
            const a = rnd(0, 6.28);
            flocon(f.g.localToWorld(new V3(rnd(-0.5, 0.5), 0.2 * Math.sin(a), 0.1)), new V3(Math.cos(a) * rnd(0.3, 0.7), Math.sin(a) * rnd(0.3, 0.6) + 0.1, rnd(0, 0.3)), rnd(0.06, 0.14), rnd(1.2, 2));
          }
        }
        O = Math.max(O, bump(q, 0.5, 1));
      }
      if (ouv > 0) (ouv = moins(ouv, dt)), (O = Math.max(O, 1.2 * bump(1 - ouv / 1.5, 0, 1))), (L = Math.max(L, 0.6 * bump(1 - ouv / 1.5, 0, 1)));
      crq = moins(crq, dt);
      if (f.vis) {
        if (f.vis.ph === "lire") (mot = moins(mot, dt * 1.8)), (L = Math.max(L, 0.2 + 0.7 * mot)), (O = Math.max(O, 0.35));
        if (f.vis.ph === "dep") (o.ya = 0.3 * Math.sin(t * 8) * (1 - ad)), (O = 0.8);
      }
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 6);
      k += (O - k) * Math.min(1, dt * 7);
      volu.forEach((p, i) => {
        const sd = i ? -1 : 1;
        p.rotation.z = -sd * (0.03 + 0.24 * k + 0.025 * Math.sin(t * 2.4 + i));
        p.scale.setScalar(1 + 0.07 * k);
      });
      pet.scale.set(1 + 0.1 * k, 1, 1);
      mo.scale.set(0.016, 0.012 + (crq > 0 ? 0.016 * Math.abs(Math.sin(t * 18)) : 0), 0.036);
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.62 + 0.3 * Math.sin(t * 6.5 + i))));
      vol.upd(dt);
      poser(K, f, dt, 1.05, o);
    };
    K.place(f, rnd(0.76, 0.82), 1.8, 0.8);
    return f;
  };

  /* =====================================================================================
     DRAGON DE MER FEUILLU (palier 57) — corps d'or annelé, voiles en feuilles d'algue sur le dos et le ventre.
     Repos : il se laisse porter comme une algue, tous ses voiles ondulent. Toucher : ses voiles s'ouvrent et il
     tourne doucement sur lui-même. Repas : un petit coup de museau vers le haut, et hop, aspiré. Visite : effleure
     la vitre du museau ; un voile frémit par mot ; repart en se balançant.
     Les feuilles sont réunies en deux maillages (un par couleur) : deux tracés pour toute la parure.
     ===================================================================================== */
  const dragonP = memo((K) => {
    const { T, TAU } = K, Z = ZET.dragonf, s = 0.0205;
    const TETE = [[83, 21.1, 22.6], [82.9, 20.9, 22.9], [82.6, 20.5, 23.4], [82.3, 20.2, 23.7], [81.9, 19.9, 24], [81.4, 19.6, 24.1], [80.8, 19.3, 24.1], [80.1, 18.8, 23.8], [79.4, 18.4, 23.1], [78.6, 17.8, 22.2], [77.8, 17.2, 21.5], [76.8, 16.6, 20.9], [75.9, 15.9, 20.3], [74.8, 15.2, 19.6], [73.7, 14.4, 19], [72.6, 12.8, 18.3], [71.4, 11, 17.7], [70.1, 9.2, 17.1], [68.8, 7.9, 16.9], [67.4, 7.1, 17], [66, 6.6, 16.8], [64.6, 6.3, 16.4], [63, 6.3, 15.7], [61.5, 6.6, 14.5], [59.9, 7.6, 12]];
    const cad = [6, 2, 79, 47];
    const R = recette(K, "dragonf", [45, 24, s], TETE, cad, (u) => 0.72 + 0.1 * Math.sin(u * 3), { fond: "#e2992a", nu: 60, nv: 28 });
    /* corps : tube qui suit la colonne du dessin (nuque, dos rond, longue queue enroulée) */
    const S = Z.S, NU = 84, NV = 22, pos = [], uv = [], idx = [];
    const cu = new T.CatmullRomCurve3(S.map((p) => new T.Vector3(p[0], p[1], 0))), tg = new T.Vector3(), pt = new T.Vector3();
    const ray = (t) => {
      const q = t * (S.length - 1), i = Math.min(S.length - 2, Math.floor(q));
      return S[i][2] + (S[i + 1][2] - S[i][2]) * ease(q - i);
    };
    for (let i = 0; i <= NU; i++) {
      const t = i / NU, r = i === NU ? 0.02 : ray(t);
      cu.getPoint(t, pt);
      cu.getTangent(t, tg);
      for (let j = 0; j <= NV; j++) {
        const a = (j / NV) * TAU, c = Math.cos(a) * r, z = Math.sin(a) * r * 0.86, x = pt.x - tg.y * c, y = pt.y + tg.x * c;
        pos.push((x - 45) * s, (24 - y) * s, z * s);
        uv.push((x - cad[0]) / cad[2], 1 - (y - cad[1]) / cad[3]);
      }
    }
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j, b = a + NV + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    R.CORPS_G = geo;
    /* feuillage : [x, y, angle du dessin, taille, penché] ; chaque branche existe des deux côtés */
    const H = (i, e, a, k) => [...Z.at(i, e).slice(0, 2), a, k], FE = [
      H(14, -1, -118, 0.86), H(27, -1, -142, 0.92), H(44, -1, -108, 1.02), H(58, -1, -100, 0.94), H(72, -1, -124, 0.82), H(36, 1, 74, 0.86), H(52, 1, 96, 0.95), H(68, 1, 104, 0.86), H(82, 1, 158, 0.62), [63, 7.6, -82, 0.92], [67.6, 8.4, -44, 0.6], [35, 28, -84, 0.7], [44, 31, 84, 0.7],
    ];
    const cb = [-2, -13.6, 28, 24], NX = 9, NY = 5;
    R.FEU = [0, 1].map((c) => {
      const p = [], u = [], b = [], v = [], ix = [];
      FE.forEach(([x, y, a, k], n) =>
        [1, -1].forEach((sd) => {
          if ((n + (sd > 0 ? 0 : 1)) % 2 !== c) return;
          const o = p.length / 3, an = (a * Math.PI) / 180, ca = Math.cos(an), sa = Math.sin(an), K1 = k * (sd > 0 ? 1 : 0.88), pe = sd * (0.3 + 0.14 * (n % 3)), ph = n * 1.7 + sd;
          for (let j = 0; j <= NY; j++)
            for (let i = 0; i <= NX; i++) {
              const lx = cb[0] + (cb[2] * i) / NX, ly = cb[1] + (cb[3] * j) / NY, d = Math.hypot(lx, ly) / 25;
              const dx = (lx * ca - ly * sa) * K1, dy = (lx * sa + ly * ca) * K1;
              p.push((x + dx - 45) * s, (24 - y - dy * Math.cos(pe)) * s, sd * 1.2 * s + Math.sin(pe) * Math.abs(dy) * s + sd * 0.02 * d);
              u.push(i / NX, 1 - j / NY);
              b.push((x - 45) * s, (24 - y) * s, sd * 1.2 * s);
              v.push(d, ph);
            }
          for (let j = 0; j < NY; j++)
            for (let i = 0; i < NX; i++) {
              const q = o + j * (NX + 1) + i;
              ix.push(q, q + NX + 1, q + 1, q + 1, q + NX + 1, q + NX + 2);
            }
        }),
      );
      const ge = new T.BufferGeometry();
      ge.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      ge.setAttribute("uv", new T.Float32BufferAttribute(u, 2));
      ge.setAttribute("aB", new T.Float32BufferAttribute(b, 3));
      ge.setAttribute("aV", new T.Float32BufferAttribute(v, 2));
      ge.setIndex(ix);
      ge.computeVertexNormals();
      return { geo: ge, tex: image(K, R.att, Z.defs, Z.branche(c), cb, 512, 512) };
    });
    R.PEC = nag(K, R, "pec", [47, 10, 8, 6], [53.8, 13.6], { pv: 1, W: 128, H: 128, nx: 4, ny: 3 });
    return R;
  });
  E.dragonf = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = dragonP(K), U = UU(K);
    U.uE = { value: 0 };
    U.uV = { value: 1 };
    const m = monter(K, R, U, "1.0,0.95,0.75", "0.3"), g = m.g;
    const corps = new T.Mesh(R.CORPS_G, m.bm);
    g.add(corps);
    const feu = R.FEU.map(({ geo, tex }) => {
      const x = new T.MeshToonMaterial({ map: tex, gradientMap: K.GM, transparent: !0, depthWrite: !1, side: T.DoubleSide });
      x.customProgramCacheKey = () => "feuDragon";
      x.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { uT: U.uT, uE: U.uE, uV: U.uV });
        s.vertexShader = "uniform float uT;\nuniform float uE;\nuniform float uV;\nattribute vec3 aB;\nattribute vec2 aV;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
transformed=aB+(position-aB)*(1.0+uE*0.14);
float dv=aV.x*aV.x;
transformed.z+=uV*dv*0.12*sin(uT*0.55+aV.y+aV.x*2.4)+sign(position.z-0.0001)*uE*dv*0.1;
transformed.x+=uV*dv*0.07*sin(uT*0.42+aV.y*1.7+aV.x*1.5);
transformed.y+=uV*dv*0.035*sin(uT*0.5+aV.y*0.8);`);
      };
      const me = new T.Mesh(geo, x);
      me.userData.nage = 1;
      g.add(me);
      return me;
    });
    const V = { uT: U.uT, uA: { value: 0 } };
    const pecs = [1, -1].map((sd) => {
      const p = pivot(K, g, R.PEC.a[0], R.PEC.a[1], sd * 0.045);
      p.add(R.P.fin(p, V, R.PEC));
      return p;
    });
    const eyes = yeux(K, R, g, 68.4, 11.8, 0xf0c04a, -0.014);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.13, 0.17), emo: [0.45, 0.6], bouche: 0.6, avant: 0.82, bec: [0.8, 0.045, 0], mord: 0.24, ancH: 0.85 };
    K.hitOn(corps, f);
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    const PORT = 9;
    let t = 0, port = 0, vir = 0, asp = 0, ab = 0, mot = 0, k = 0, vv = 1, ad = 0;
    f.tap = () => ((vir = 2.6), (f.busy = 2.6), K.emote(f, "heart"));
    f.repas = () => ((asp = 0.8), (f.pause = 0.8), (ab = 0));
    f.vTocD = 1.7;
    toquer(K, f, [0.4, 0.78], 0.45, "rgba(255,226,150,.9)");
    f.vLire = () => (mot = 1);
    f.vAdieu = (q) => (ad = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 10, 18)) (port = PORT), (f.pause = f.busy = PORT);
      nage(K, f, dt, 0.9, 0.8);
      U.uA.value = 0.012 + f.vel.length() * 0.03;
      const o = { kp: 0.5, kb: 0.5, y: 0.03 * Math.sin(t * 0.7) };
      let O = 0, W = 1;
      if (f.vis || f.mange) port = Math.min(port, 0.8);
      if (port > 0) {
        /* repos : une algue qui se laisse porter */
        port = moins(port, dt);
        const q = ease(Math.min(1, (PORT - port) / 1.5, port / 1.5));
        o.p = 0.24 * q * Math.sin(t * 0.75);
        o.r = 0.2 * q * Math.sin(t * 0.6 + 1);
        o.y += 0.1 * q * Math.sin(t * 0.5);
        W = 1 + 1.1 * q;
      }
      if (vir > 0) {
        vir = moins(vir, dt);
        const q = 1 - vir / 2.6;
        f.vel.multiplyScalar(Math.exp(-dt * 2));
        o.ya = TAU * ease(q);
        O = bump(q, 0, 1);
      }
      if (asp > 0) {
        asp = moins(asp, dt);
        const q = 1 - asp / 0.8;
        o.p = -0.1 * bump(q, 0, 0.3) + 0.26 * bump(q, 0.25, 0.7);
        if (q > 0.35 && !ab) (ab = 1), vol.add(BULLE_T(K), f.g.localToWorld(new V3(0.82, 0.07, 0)), new V3(0, 0.3, 0), 0.07, 1.4), ding(1250);
      }
      if (f.vis) {
        if (f.vis.ph === "lire") (mot = moins(mot, dt * 1.6)), (O = Math.max(O, 0.7 * mot));
        if (f.vis.ph === "dep") o.r = 0.25 * Math.sin(t * 3) * (1 - ad);
      }
      k += (O - k) * Math.min(1, dt * 5);
      vv += (W - vv) * Math.min(1, dt * 2);
      U.uE.value = k;
      U.uV.value = vv;
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.7 + 0.25 * Math.sin(t * 26))));
      vol.upd(dt);
      poser(K, f, dt, 0.78, o);
    };
    K.place(f, rnd(0.88, 0.94), 1.7, 0.6);
    return f;
  };

  /* =====================================================================================
     BETTA COURONNE (palier 58) — corps bleu nuit pailleté, tête orangée, nageoires turquoise dont les rayons
     dépassent en pointes corail : une couronne. Chaque grande nageoire est UNE texture (pas un trait par rayon) :
     cinq voiles à tracer, quel que soit le nombre de rayons.
     Repos : monte à la surface prendre une bouffée d'air et redescend avec sa bulle. Toucher : il déploie sa
     couronne, fier. Repas : pirouette, les voiles en spirale. Visite : toc du front ; ses rayons s'allument à
     chaque mot ; s'en va en révérence.
     ===================================================================================== */
  const bettaP = memo((K) => {
    const C = [[78.5, 25.1, 26.2], [78.3, 24.6, 26.8], [77.8, 23.8, 27.6], [77.2, 22.9, 28.5], [76.3, 21.9, 29.2], [75.3, 21, 30], [74.2, 20.2, 30.8], [72.9, 19.4, 31.5], [71.5, 18.8, 32.2], [69.9, 18.2, 32.9], [68.2, 17.8, 33.5], [66.4, 17.4, 34.1], [64.5, 17.2, 34.6], [62.5, 17, 34.9], [60.3, 16.9, 35.2], [58.1, 16.9, 35.4], [55.7, 17, 35.5], [53.3, 17.3, 35.5], [50.7, 17.6, 35.4], [48, 18.1, 35.1], [45.2, 18.8, 34.6], [42.4, 19.7, 34], [39.4, 20.8, 33.1], [36.3, 22, 31.9], [33.1, 23.3, 30.7]];
    const R = recette(K, "bettagal", [52, 26.6, 0.0215], C, [30, 12, 52, 28], mince(0.52, 0.5, 0.58), {
      fond: "#26387a",
      code: `float ln=dot(diffuseColor.rgb,vec3(0.2,0.4,0.4));float pl=smoothstep(0.22,0.5,ln)*(1.0-smoothstep(0.26,0.32,vP.x));float irb=abs(dot(normalize(vNormal),normalize(vViewPosition)));
diffuseColor.rgb+=pl*(0.2+uL*0.6)*mix(vec3(0.0,0.6,0.7),vec3(0.3,0.9,0.6),irb)*(0.6+0.4*sin(uT*1.1+vP.x*40.0));`,
    });
    R.QUE = nag(K, R, "queue", [0, -3.6, 36, 59.2], [33, 27], { pv: 1, W: 512, H: 1024, nx: 18, ny: 16 });
    R.DOR = nag(K, R, "dors", [24, -7.4, 35, 29], [50, 19], { pv: 1, W: 512, H: 512, nx: 14, ny: 12 });
    R.ANA = nag(K, R, "anal", [22, 29.6, 43, 27], [54, 34], { pv: 1, W: 512, H: 512, nx: 16, ny: 12 });
    R.RUB = nag(K, R, "ruban", [53, 32, 18, 21], [66.4, 33.8], { pv: 1, W: 256, H: 256, nx: 6, ny: 10 });
    R.PEC = nag(K, R, "pec", [51, 24, 15, 10], [63.4, 28.2], { pv: 1, W: 256, H: 256, nx: 6, ny: 4 });
    return R;
  });
  E.bettagal = (K) => {
    const { V3, rnd, TAU, bump, B } = K, R = bettaP(K), U = UU(K), m = monter(K, R, U, "0.7,0.95,1.0"), g = m.g;
    const que = surPivot(K, R, g, U, R.QUE), dor = surPivot(K, R, g, U, R.DOR), ana = surPivot(K, R, g, U, R.ANA);
    const rubs = paire(K, R, g, U, R.RUB, 0.18, 0.03), pecs = paire(K, R, g, U, R.PEC, 0.65);
    const eyes = yeux(K, R, g, 72, 25.4, 0xe8b440), mo = bouche(K, g, 0x8a2a1a, X(R, 78.4), Y(R, 26));
    const vol = volants(K), base = rnd(0.24, 0.28);
    const f = { g, U, eyes, spd: base, emo: [0.35, 0.7], bouche: 0.35, avant: 0.62, bec: [0.61, 0.01, 0], ancH: 0.8 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, air = 0, bu = 0, fier = 0, pir = 0, crq = 0, mot = 0, k = 0, ad = 0;
    f.tap = () => ((fier = 2.4), (f.busy = 2.4), K.emote(f, "star"), ding(880));
    f.repas = () => ((pir = 1.1), (crq = 0.4));
    f.vTocD = 1.4;
    toquer(K, f, [0.32, 0.7], 0.6, "rgba(130,240,235,.9)");
    f.vLire = () => (mot = 1);
    f.vAdieu = (q) => (ad = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 14, 24)) (air = 9), (bu = 0), (f.mode = "sig"), f.tgt.set(f.pos.x + rnd(-0.4, 0.4), B.y1 + 0.3, f.pos.z);
      nage(K, f, dt, 1.7, 0.85);
      U.uA.value *= 0.9;
      const o = {};
      let O = 0.12 * Math.sin(t * 0.9), L = 0;
      if (f.mode !== "sig") air = 0;
      if (air > 0) {
        /* repos : monte respirer à la surface */
        air = moins(air, dt);
        o.p = 0.3;
        if (!bu && (f.pos.distanceTo(f.tgt) < 0.45 || air < 2)) {
          bu = 1;
          air = 1.4;
          crq = 0.5;
          ding(1050);
          const p = f.g.localToWorld(new V3(0.62, 0.05, 0));
          for (let i = 0; i < 4; i++) vol.add(BULLE_T(K), p, new V3(rnd(-0.12, 0.12), rnd(0.15, 0.4), rnd(0, 0.1)), rnd(0.06, 0.12), rnd(1.2, 2));
        }
        if (!air) (f.mode = null), K.pickT(f);
      }
      if (fier > 0) {
        /* toucher : il déploie sa couronne, bien de profil */
        fier = moins(fier, dt);
        const q = 1 - fier / 2.4;
        f.vel.multiplyScalar(Math.exp(-dt * 3));
        O = 1.1 * ease(Math.min(1, q / 0.2, (1 - q) / 0.25));
        L = 0.8 * O;
        o.r = 0.05 * Math.sin(t * 24) * bump(q, 0.15, 0.8);
      }
      if (pir > 0) (pir = moins(pir, dt)), (o.r = TAU * ease(1 - pir / 1.1)), (O = -0.3 * bump(1 - pir / 1.1, 0, 1));
      crq = moins(crq, dt);
      if (f.vis) {
        if (f.vis.ph === "lire") (mot = moins(mot, dt * 1.6)), (L = Math.max(L, 0.25 + 0.75 * mot)), (O = 0.35 + 0.4 * mot);
        if (f.vis.ph === "dep") (o.p = -0.35 * bump(ad, 0, 0.6)), (O = 0.6);
      }
      k += (O - k) * Math.min(1, dt * 6);
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 6);
      que.scale.set(1 + 0.08 * k, 1 + 0.16 * k + 0.02 * Math.sin(t * 1.6), 1);
      dor.scale.set(1, 1 + 0.2 * k, 1);
      dor.rotation.z = -0.12 * k + 0.02 * Math.sin(t * 1.3);
      ana.scale.set(1, 1 + 0.18 * k, 1);
      ana.rotation.z = 0.08 * k + 0.02 * Math.sin(t * 1.2 + 1);
      [que, dor, ana].forEach((p) => p.m.material.color.setScalar(0.88 + 0.35 * U.uL.value));
      rubs.forEach((p, i) => (p.rotation.x = (i ? 1 : -1) * (0.12 + 0.1 * Math.sin(t * 1.5 + i))));
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.65 + 0.35 * Math.sin(t * 10 + i))));
      mo.scale.set(0.014, 0.011 + (crq > 0 ? 0.018 * Math.abs(Math.sin(t * 16)) : 0), 0.032);
      vol.upd(dt);
      poser(K, f, dt, 0.98, o);
    };
    K.place(f, rnd(0.72, 0.78), 1.9, 0.8);
    return f;
  };

  /* =====================================================================================
     RÉGALEC (palier 59) — long ruban d'argent, crête rouge d'un bout à l'autre, trois plumes sur la tête et
     deux longs filaments. Repos : il se tient debout dans l'eau, tête en haut, et seule sa crête ondule.
     Toucher : ses plumes s'ouvrent et une lueur court le long du ruban. Repas : une grande boucle de serpent
     de mer. Visite : incline la tête et touche la vitre ; la lueur avance à chaque mot ; repart en grande vague.
     ===================================================================================== */
  const REG = (() => {
    const C = [[119, 25.2, 28], [118.4, 24.2, 29.2], [117, 23, 30.4], [115, 22, 31.6], [112.4, 21.2, 32.4], [109, 20.6, 32.8], [105, 20.6, 32.8], [100, 21, 32.6], [94, 21.2, 32.6], [86, 21.4, 32.4], [77, 21.6, 32.2], [67, 21.9, 31.9], [56, 22.4, 31.4], [45, 23, 30.8], [34, 23.7, 30.1], [23, 24.5, 29.3], [12, 25.4, 28.4], [0, 26.4, 27.4]];
    const haut = (x) => {
      let i = 0;
      while (i < C.length - 2 && C[i + 1][0] > x) i++;
      const a = C[i], b = C[i + 1];
      return a[1] + ((b[1] - a[1]) * (a[0] - x)) / (a[0] - b[0]);
    };
    const f1 = (n) => +n.toFixed(2);
    const D = `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ea6c0"/><stop offset=".22" stop-color="#c4d5e2"/><stop offset=".5" stop-color="#eef6fb"/><stop offset=".8" stop-color="#c0d1df"/><stop offset="1" stop-color="#9ab0c8"/></linearGradient><linearGradient id="b" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="27"><stop offset="0" stop-color="#ff7a5c"/><stop offset=".6" stop-color="#f0503c"/><stop offset="1" stop-color="#d63a2a"/></linearGradient></defs>`;
    let ta = "", cr = `M2 ${f1(haut(2) + 1)}`, ra = "";
    for (let i = 0; i < 19; i++) {
      const x = 12 + i * 5.1, h = 2.2 + i * 0.09, y = 27 + (i % 2 ? 1.6 : -1.6) * (0.4 + i / 28);
      ta += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(h * 0.42)}" ry="${f1(h * 0.78)}" transform="rotate(34 ${f1(x)} ${f1(y)})"/>`;
    }
    for (let i = 0; i <= 58; i++) {
      const x = 2 + i * 1.8, h = (2.1 + 3.6 * Math.min(1, i / 34)) * (i % 2 ? 1 : 0.72);
      cr += `L${f1(x)} ${f1(haut(x) - h)}`;
      ra += `M${f1(x + 0.9)} ${f1(haut(x) + 0.4)}L${f1(x)} ${f1(haut(x) - h + 0.4)}`;
    }
    cr += `L107.6 ${f1(haut(107) + 1)}Z`;
    const peau = `<rect x="-4" y="19" width="128" height="16" fill="url(#a)"/><path d="M0 27Q50 26.2 104 26.8" stroke="#fff" stroke-width="1" fill="none" opacity=".75"/><g fill="#4f6c8e" opacity=".7">${ta}</g><path d="M106.6 20Q104.2 27 107 33.4" stroke="#5f7896" stroke-width=".9" fill="none" opacity=".75" stroke-linecap="round"/><path d="M107 19H122V25Q114 22.6 107 23.6Z" fill="#7f99b4" opacity=".55"/><path d="M119 28.4Q116.4 30.2 113.6 29.4" stroke="#41566f" stroke-width=".8" fill="none" stroke-linecap="round"/><ellipse cx="110" cy="29.6" rx="1.8" ry="1" fill="#ff9fb0" opacity=".35"/>`;
    return { C, D, peau, crete: `<path d="${cr}" fill="url(#b)"/><path d="${ra}" stroke="#a8241a" stroke-width=".45" opacity=".5" fill="none"/>` };
  })();
  const regalecP = memo((K) => {
    const { T } = K, cad = [-2, 18, 124, 18];
    const R = recette(K, "regalec", [80, 27, 0.0215], REG.C, cad, mince(0.4, 0.7, 0.62), {
      defs: REG.D, svg: REG.peau, fond: "#b9ccdc", lum: 0.68, nu: 120, nv: 24,
      code: "float irr=abs(dot(normalize(vNormal),normalize(vViewPosition)));diffuseColor.rgb+=0.05*sin(irr*8.0+vP.x*7.0+vec3(0.0,2.1,4.2));\nfloat ond=exp(-pow((vP.x-uW)/0.16,2.0));diffuseColor.rgb+=ond*uL*vec3(0.5,0.75,0.9);",
    });
    R.FINS = [nag(K, R, "crete", [-2, 13, 112, 14], [54, 24], { defs: REG.D, svg: REG.crete, W: 1024, H: 128, nx: 70, ny: 6, bord: 0.12 })];
    R.pM = toonM(K, 0xf0503c);
    R.boM = toonM(K, 0xff8a6a);
    /* plumes de la tête, filaments sous la gorge : [points], bout */
    const s = 0.0215, plu = (L) => ({ geo: tube(K, L, 0.013), p: L[L.length - 1] });
    R.PLU = [[-0.02, 0.24, -0.14, 0.44], [-0.01, 0.27, -0.05, 0.52], [0.0, 0.26, 0.04, 0.5]].map(([a, b, c, d]) => plu([[0, 0, 0], [a, b * 0.6, 0], [(a + c) / 2, (b + d) / 2, 0], [c - 0.06, d, 0]]));
    R.FIL = plu([[0, 0, 0], [-0.04, -0.2, 0], [-0.12, -0.42, 0], [-0.24, -0.62, 0]]);
    R.BOUT_G = new T.SphereGeometry(1, 14, 10).scale(0.045, 0.026, 0.026);
    return R;
  });
  /* le ruban serpente aussi de haut en bas : même courbe pour la peau, la crête et ce qui tient à la tête */
  const houle = (m, U) => {
    const prev = m.onBeforeCompile, pk = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (s, r) => {
      prev.call(m, s, r);
      s.uniforms.uY = U.uY;
      s.uniforms.uH = U.uH;
      s.vertexShader = "uniform float uY;\nuniform float uH;\n" + s.vertexShader.replace("#include <project_vertex>", "transformed.y+=uY*(0.3+0.7*smoothstep(0.9,-0.4,position.x))*sin(uH-2.7*(1.0-position.x));\n#include <project_vertex>");
    };
    m.customProgramCacheKey = () => pk() + "houle";
  };
  E.regalec = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = regalecP(K), U = UU(K);
    U.uY = { value: 0.12 };
    U.uH = { value: rnd(0, 6) };
    const m = monter(K, R, U, "0.9,0.97,1.0", "0.4"), g = m.g;
    [m.bm, m.fins[0].material].forEach((x) => houle(x, U));
    const brin = (o, x, y, z) => {
      const p = pivot(K, g, x, y, z), b = new T.Mesh(R.BOUT_G, R.boM);
      b.position.set(...o.p);
      p.add(new T.Mesh(o.geo, R.pM), b);
      return p;
    };
    const plu = R.PLU.map((o, i) => brin(o, X(R, 104.5 + i * 2.2), Y(R, 21), 0));
    const fil = [1, -1].map((sd) => brin(R.FIL, X(R, 106), Y(R, 32), sd * 0.05));
    const eyes = yeux(K, R, g, 111.4, 25.4, 0xa8c4d8, -0.02);
    const y0 = { e: eyes[0].g.position.y, p: Y(R, 21), f: Y(R, 32) };
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.6, 0.5], bouche: 0.6, avant: 0.88, bec: [0.85, 0.0, 0], mord: 0.24, ancH: 0.7 };
    K.hitOn(m.body, f);
    const DEB = 10;
    let t = 0, deb = 0, ecl = 0, bou = 0, bd = 1, k = 0, mot = -1.8, crq = 0, ad = 0;
    const off = new V3();
    f.tap = () => ((ecl = 2), (f.busy = deb > 0 ? deb : 2), K.emote(f, "star"), [0, 1, 2].forEach((i) => setTimeout(() => ding(520 + i * 160), i * 90)));
    f.repas = () => ((bou = 2.2), (crq = 0.5));
    f.vTocD = 1.7;
    toquer(K, f, [0.42, 0.8], 0.8, "rgba(255,170,150,.9)");
    f.vLire = () => (mot = mot > 0.8 ? -1.7 : mot + 0.22);
    f.vAdieu = (q) => (ad = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (deb = DEB), (f.pause = f.busy = DEB);
      nage(K, f, dt, 1.1, 0.75);
      U.uA.value = 0.075 + Math.min(0.05, f.vel.length() * 0.08);
      const o = { kp: 0.8, kb: 0.6 };
      let O = 0.1, L = 0, W = U.uW.value, S = 0.12;
      off.set(0, 0, 0);
      if (f.vis || f.mange) deb = Math.min(deb, 0.8);
      if (deb > 0) {
        /* repos : debout, tête en haut */
        deb = moins(deb, dt);
        const q = ease(Math.min(1, (DEB - deb) / 1.8, deb / 1.6));
        o.p = 1.42 * q;
        o.kp = 0.8 * (1 - q);
        o.kb = 0.6 * (1 - q);
        /* le milieu du ruban reste au milieu de l'eau */
        off.y = ((B.y0 + B.y1) / 2 + 0.55 - f.pos.y) * q + 0.05 * q * Math.sin(t * 0.7);
        U.uA.value *= 1 - 0.62 * q;
        S = 0.12 - 0.075 * q;
        O = 0.35 * q;
      }
      if (ecl > 0) {
        ecl = moins(ecl, dt);
        const q = 1 - ecl / 2;
        O = Math.max(O, 1.2 * bump(q, 0, 1));
        L = 1.2;
        W = 0.9 - 2.8 * ease(q);
      }
      if (bou > 0) {
        /* repas : grande boucle */
        bou = moins(bou, dt);
        const q = ease(1 - bou / 2.2), a = TAU * q, r = 0.34;
        o.p = (o.p || 0) + a;
        off.x += Math.cos(f.yaw) * Math.sin(a) * r;
        off.y += (1 - Math.cos(a)) * r;
        off.z -= Math.sin(f.yaw) * Math.sin(a) * r;
        S = 0.12 + 0.1 * bump(1 - bou / 2.2, 0, 1);
      }
      crq = moins(crq, dt);
      if (f.vis) {
        if (f.vis.ph === "lire") (L = 1), (W += (mot - W) * Math.min(1, dt * 5)), (O = 0.4);
        if (f.vis.ph === "dep") (U.uA.value *= 1.5), (O = 0.8 * (1 - ad));
      } else mot = -1.8;
      U.uW.value = W;
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 7);
      k += (O - k) * Math.min(1, dt * 5);
      /* la tête suit la même onde que le ruban : plumes et filaments restent attachés */
      U.uY.value += (S - U.uY.value) * Math.min(1, dt * 3);
      U.uH.value += dt * (1.1 + f.vel.length() * 3);
      const yy = (x) => U.uY.value * (0.3 + 0.7 * T.MathUtils.smoothstep(0.9 - x, 0, 1.3)) * Math.sin(U.uH.value - 2.7 * (1 - x));
      eyes.forEach((e) => (e.g.position.y = y0.e + yy(e.g.position.x)));
      const zz = (x) => U.uA.value * Math.pow((1 - x) * 0.5, 2) * Math.sin(U.uT.value - 2.3 * (1 - x));
      plu.forEach((p, i) => {
        p.position.z = zz(p.position.x);
        p.position.y = y0.p + yy(p.position.x);
        p.rotation.set(0.1 * Math.sin(t * 1.1 + i) + (i - 1) * 0.3 * k, 0, 0.62 - 0.4 * k - (i - 1) * 0.3 * k + 0.07 * Math.sin(t * 1.4 + i * 0.8));
      });
      fil.forEach((p, i) => {
        p.position.z = (i ? -0.05 : 0.05) + zz(p.position.x);
        p.position.y = y0.f + yy(p.position.x);
        p.rotation.set((i ? 1 : -1) * (0.14 + 0.1 * Math.sin(t * 0.9 + i)), 0, -0.25 + 0.16 * Math.sin(t * 1.0 + i * 0.7) - f.vel.length() * 0.6);
      });
      poser(K, f, dt, 0.72, o);
      f.g.position.add(off);
    };
    K.place(f, rnd(0.86, 0.92), 2.8, 0.5);
    f.pos.y = (B.y0 + B.y1) / 2;
    return f;
  };

  /* =====================================================================================
     BÉBÉ CACHALOT (palier 60) — grosse tête carrée, petite mâchoire claire, peau plissée derrière la tête,
     grande caudale à plat. Repos : il dort debout dans l'eau, comme les vrais, avec des « zzz ». Toucher : il
     souffle un jet de bulles et fait ses « clics ». Repas : ouvre sa petite mâchoire et engloutit, un coup de
     queue. Visite : pose doucement son grand front ; un clic à chaque fin de phrase ; salue de la caudale.
     ===================================================================================== */
  const cachalotP = memo((K) => {
    const { T } = K;
    const C = [[81.6, 17, 28], [81.5, 15.4, 29.4], [81.2, 13.6, 30.8], [80.6, 12, 32], [79.6, 10.8, 32.8], [78, 9.8, 33.4], [75.6, 9.1, 33.9], [72.4, 8.7, 34.3], [68.6, 8.6, 34.8], [64.4, 8.7, 35.6], [60, 9, 37.4], [55.6, 9.5, 40], [51, 10.2, 41.6], [46, 11.2, 42], [41, 12.4, 41.6], [36, 13.8, 40.4], [31, 15.4, 38.6], [26, 17.2, 36.2], [21, 19.2, 33.6], [16, 21.2, 31.2], [11, 22.8, 29.4], [6, 23.8, 28.4]];
    const ri = (d) => `<path d="${d}"/>`;
    const peau = `<rect x="0" y="6" width="90" height="38" fill="url(#Zc2B)"/><path d="M4 28Q30 40 60 38V46H4Z" fill="#d5dee6" opacity=".35"/><g stroke="#46566e" stroke-width=".9" fill="none" opacity=".34" stroke-linecap="round">${["M20 24Q30 22 42 24", "M17 27.6Q30 26.4 45 28.4", "M22 31Q33 30.4 47 32.6", "M28 34.8Q38 34.6 47 36.6", "M27 20.4Q35 18.4 44 19.6", "M35 16.4Q42 14.8 48 15.6"].map(ri).join("")}</g><path d="M58 30.6Q70 32.6 84 27V46H56Z" fill="#e8eef0" opacity=".42"/><g fill="#eef4f8" opacity=".6"><circle cx="70" cy="13" r="1.1"/><circle cx="75" cy="17.4" r=".7"/><circle cx="66" cy="19" r=".8"/><circle cx="58" cy="12.8" r=".9"/><circle cx="77.6" cy="23" r=".9"/><circle cx="49" cy="14" r=".7"/><path d="M71 22.6Q74 21 77.4 21.8" stroke="#eef4f8" stroke-width=".5" fill="none"/></g><path d="M83 32.6Q70 34.6 60 36.6Q56.4 36.4 55 33.6" stroke="#33425a" stroke-width="1.3" fill="none" stroke-linecap="round"/><ellipse cx="54.4" cy="31.6" rx="2.6" ry="1.5" fill="#f0a0a8" opacity=".5"/><path d="M54 22.8Q57.4 21 61 23" stroke="#46566e" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/>`;
    const R = recette(K, "cachalot", [47, 25, 0.0235], C, [2, 5, 82, 40], (u) => 0.62 + 0.3 * ease(Math.min(1, u / 0.5)) - 0.1 * Math.max(0, (u - 0.8) / 0.2), { svg: peau, fond: "#74869d", e: 0.9, nv: 44, nu: 84 });
    R.MAC = volume(K, { rep: [57, 35.4, 0.0235] }, [[76.4, 33.6, 34.6], [75.8, 33, 35.4], [74, 32.8, 36.2], [71, 33, 37], [67, 33.4, 38], [62, 33.8, 39.4], [57, 34.4, 40.6], [52, 36, 40.8]], [50, 30, 30, 12], (u) => 2.1 - 1.05 * u, { nu: 26, nv: 22 }).geo;
    R.macM = matS(K, 0xffffff, "macCach", COUL + "vec3 c=mix(vec3(0.72,0.78,0.83),vec3(0.6,0.67,0.74),smoothstep(0.0,0.05,vS.y));diffuseColor.rgb=pow(c,vec3(2.2))*0.82;", null, null, "0.8,0.9,1.0", "0.25");
    R.sombM = matS(K, 0xffffff, "nagCach", COUL + "vec3 c=mix(vec3(0.28,0.34,0.43),vec3(0.4,0.47,0.56),smoothstep(-0.3,0.25,vS.z*vS.z*4.0-abs(vS.x)));diffuseColor.rgb=pow(c,vec3(2.2));", null, null, "0.7,0.85,1.0", "0.3");
    /* caudale à plat : deux grands lobes et l'échancrure du milieu */
    const c = new T.Shape();
    c.moveTo(0.06, 0.03);
    c.bezierCurveTo(-0.02, 0.05, -0.05, 0.2, -0.16, 0.33);
    c.bezierCurveTo(-0.2, 0.38, -0.27, 0.41, -0.33, 0.4);
    c.bezierCurveTo(-0.27, 0.3, -0.24, 0.14, -0.2, 0.0);
    c.bezierCurveTo(-0.24, -0.14, -0.27, -0.3, -0.33, -0.4);
    c.bezierCurveTo(-0.27, -0.41, -0.2, -0.38, -0.16, -0.33);
    c.bezierCurveTo(-0.05, -0.2, -0.02, -0.05, 0.06, -0.03);
    const plat = (s, ep) => new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: !0, bevelThickness: 0.014, bevelSize: 0.012, bevelOffset: -0.006, bevelSegments: 3, curveSegments: 14, steps: 1 }).translate(0, 0, -ep / 2).rotateX(-Math.PI / 2);
    R.CAU_G = plat(c, 0.012);
    /* pectorale : petite palette ronde */
    const p = new T.Shape();
    p.moveTo(0.05, 0);
    p.bezierCurveTo(0.03, 0.1, -0.04, 0.24, -0.14, 0.3);
    p.bezierCurveTo(-0.2, 0.31, -0.2, 0.24, -0.17, 0.16);
    p.bezierCurveTo(-0.14, 0.08, -0.12, 0.04, -0.1, 0);
    R.PEC_G = [plat(p, 0.014).rotateX(Math.PI), plat(p, 0.014)];
    R.BOS_G = sph(K, 0.12, 0.05, 0.035, 0, 0, 0, 20, 12);
    return R;
  });
  E.cachalot = (K) => {
    const { T, V3, rnd, bump, B } = K, R = cachalotP(K), U = UU(K), m = monter(K, R, U, "0.8,0.9,1.0", "0.35"), g = m.g;
    const mac = pivot(K, g, X(R, 57), Y(R, 35.4), 0);
    mac.add(new T.Mesh(R.MAC, R.macM));
    const cau = pivot(K, g, X(R, 7), Y(R, 26.1), 0);
    cau.add(new T.Mesh(R.CAU_G, R.sombM));
    const bos = new T.Mesh(R.BOS_G, R.sombM);
    bos.position.set(X(R, 29), Y(R, 16.4), 0);
    bos.rotation.z = 0.32;
    g.add(bos);
    const [px, py, pz] = R.B.pose(48, 36);
    const pecs = [1, -1].map((sd, i) => {
      const p = pivot(K, g, px, py, sd * (pz - 0.04));
      p.add(new T.Mesh(R.PEC_G[i], R.sombM));
      return p;
    });
    const eyes = yeux(K, R, g, 57, 27, 0x4a5568, -0.03);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.2, 0.24), emo: [0.4, 0.75], bouche: 0.6, avant: 0.86, bec: [0.84, 0.05, 0], gueule: [0.6, -0.26, 0], mord: 0.26, ancH: 0.8, sieste: 0 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    const DOD = 11;
    let t = 0, dod = 0, zt = 0, jet = 0, jn = 0, gob = 0, cq = 0, sal = 0, ad = 0, y0 = 0;
    const clics = (n, h = 1500) => {
      for (let i = 0; i < n; i++) setTimeout(() => ding(h - i * 60), i * 75);
    };
    const souffle = (n) => {
      const p = f.g.localToWorld(new V3(0.7, 0.4, 0.05));
      for (let i = 0; i < n; i++) vol.add(BULLE_T(K), p.clone().add(new V3(rnd(-0.03, 0.03), 0, 0)), new V3(rnd(0.0, 0.35), rnd(0.55, 1.1), rnd(-0.12, 0.12)), rnd(0.05, 0.13), rnd(1, 1.7));
    };
    f.tap = () => ((jet = 1.4), (jn = 0), (f.busy = dod > 0 ? Math.max(dod, 1.4) : 1.4), clics(5), K.emote(f, "note"));
    f.repas = () => ((gob = 1.2), (cq = 1.2), (f.pause = 0.7));
    f.vTocD = 1.8;
    toquer(K, f, [0.5], 1.4, "rgba(200,225,245,.95)");
    f.vLire = (k) => fin(f, k) && ((sal = 0.8), clics(3, 1700));
    f.vAdieu = (q) => (ad = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 15, 26)) (dod = DOD), (f.pause = f.busy = DOD), (zt = 1.6), (y0 = f.pos.y);
      nage(K, f, dt, 0.95, 0.55);
      U.uA.value *= 0.16;
      const v = f.vel.length(), w = 1.7 + v * 3.4, o = { kp: 0.7, kb: 0.7 };
      let am = 0.26, mo = 0.05, ferm = 1;
      if (f.vis || f.mange) dod = Math.min(dod, 1);
      if (dod > 0) {
        /* repos : sieste debout, tête vers la surface */
        dod = moins(dod, dt);
        const q = ease(Math.min(1, (DOD - dod) / 2, dod / 2));
        o.p = 1.46 * q + 0.03 * q * Math.sin(t * 0.6);
        o.kp = 0.7 * (1 - q);
        o.kb = 0.7 * (1 - q);
        o.y = ((B.y0 + B.y1) / 2 - 0.1 - f.pos.y) * q * 0.85 + 0.06 * q * Math.sin(t * 0.7);
        am *= 1 - 0.8 * q;
        ferm = 1 - 0.9 * q;
        if (q > 0.9 && (zt -= dt) < 0) (zt = 2.2), K.emote(f, "zzz");
      }
      if (jet > 0) {
        jet = moins(jet, dt);
        const q = 1 - jet / 1.4, n = Math.floor(Math.min(1, q / 0.55) * 7);
        while (jn < n) jn++, souffle(3);
        if (!dod) o.p = 0.14 * bump(q, 0, 0.8);
      }
      if (gob > 0) (gob = moins(gob, dt)), (mo = 0.05 + 0.62 * bump(1 - gob / 1.2, 0, 0.55));
      if (cq > 0) (cq = moins(cq, dt)), (am = 0.26 + 0.35 * bump(1 - cq / 1.2, 0.4, 1));
      if (sal > 0) (sal = moins(sal, dt)), (o.p = (o.p || 0) - 0.12 * bump(1 - sal / 0.8, 0, 1));
      if (f.vis && f.vis.ph === "dep") am = 0.26 + 0.5 * (1 - ad);
      const b = Math.sin(t * w);
      cau.rotation.z = am * b;
      cau.position.y = Y(R, 26.1) + 0.03 * Math.sin(t * w + 0.9);
      mac.rotation.z = -mo;
      pecs.forEach((p, i) => p.rotation.set((i ? -1 : 1) * (0.55 + 0.12 * Math.sin(t * 1.3 + i)), 0, -0.25 + 0.1 * Math.sin(t * 1.1)));
      vol.upd(dt);
      o.p = (o.p || 0) + 0.035 * Math.sin(t * w - 1) * ferm;
      poser(K, f, dt, 0.82, o);
      /* paupières closes : un simple trait, sans reflet */
      const dort = ferm < 0.5;
      f.eyes.forEach((e) => {
        dort && (e.g.scale.y = 0.82 * 0.16);
        e.g.children[1].visible = e.g.children[2].visible = !dort;
      });
    };
    K.place(f, rnd(0.98, 1.05), 2.3, 1.0);
    return f;
  };

  /* =====================================================================================
     POISSON SAVON (palier 47, idée de l'utilisateur) — un pain de savon rose gravé d'une coquille, nageoires en film
     de savon, mousse sur le dos. Repos : il souffle une grosse bulle irisée, la regarde monter. Toucher : il se couvre
     de mousse, puis glisse entre les doigts en laissant des bulles. Repas : une bulle avale le flocon, il la gobe et
     garde une barbe de mousse, qu'il souffle. Visite : toc du museau ; une petite bulle à chaque mot ; part en mousse.
     ===================================================================================== */
  /* bulle de savon : bord irisé, reflet en virgule */
  const SAVON_T = memo((K) =>
    K.tex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 8, 64, 64, 61);
      [[0, "rgba(255,255,255,.05)"], [0.62, "rgba(226,244,255,.16)"], [0.8, "rgba(255,196,238,.42)"], [0.9, "rgba(186,214,255,.6)"], [0.97, "rgba(190,255,236,.85)"], [1, "rgba(255,255,255,0)"]].forEach(([k, c]) => r.addColorStop(k, c));
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      g.lineCap = "round";
      [[0.55, 2.3, "rgba(255,243,176,.7)", 5, 52], [2.7, 4.1, "rgba(255,170,226,.6)", 5, 52], [3.45, 4.45, "rgba(255,255,255,.98)", 9, 43]].forEach(([a, b, c, w, q]) => ((g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), g.arc(64, 64, q, a, b), g.stroke()));
      g.fillStyle = "rgba(255,255,255,.95)";
      g.beginPath();
      g.arc(92, 96, 5, 0, 7);
      g.fill();
    }),
  );
  const savonP = memo((K) => {
    const { T, TAU } = K, C = [[77.58, 25.3, 27.9], [77.33, 22.5, 30.9], [76.72, 19.6, 33.9], [75.75, 17.1, 36.6], [74.43, 15, 38.8], [72.79, 13.5, 40.5], [70.84, 12.4, 41.6], [68.62, 11.8, 42.2], [66.16, 11.3, 42.7], [63.49, 11, 43], [60.64, 10.8, 43.2], [57.67, 10.7, 43.3], [54.61, 10.6, 43.4], [51.5, 10.6, 43.4], [48.39, 10.7, 43.3], [45.33, 10.9, 43.1], [42.36, 11.2, 42.8], [39.51, 11.6, 42.4], [36.84, 12.1, 41.9], [34.38, 12.9, 41.1], [32.16, 14, 40], [30.21, 15.5, 38.5], [28.57, 17.2, 36.8], [27.25, 19.3, 34.7], [26.28, 21.6, 32.4], [25.67, 24.2, 29.8], [25.42, 26.4, 27.6]];
    const larg = () => 0.56, EX = 0.62;
    const R = recette(K, "savon", [51, 27, 0.0205], C, [23, 7, 57, 39], larg, { fond: "#f4a4ba", e: EX, nv: 48, lum: 0.68, svg: ZET.savon.p.corps + '<path d="M78.4 30.3Q75.2 31.8 72.6 30.8" stroke="#a03a62" stroke-width=".95" fill="none" stroke-linecap="round"/>' });
    R.FINS = [nag(K, R, "queue", [-1, 6, 31, 42], [27, 27]), nag(K, R, "dors", [30, -7, 33, 22], [50, 13]), nag(K, R, "anal", [31, 39, 27, 15], [47, 41])];
    R.PEC = nag(K, R, "pec", [47, 29, 20, 14], [64, 32], { pv: 1, W: 256, H: 256, nx: 8, ny: 6 });
    /* mousse : des boules réunies en un seul maillage ; chacune gonfle depuis son centre (uM) avec son retard (aD) */
    const hasard = (n) => () => ((n = (n * 9301 + 49297) % 233280) / 233280);
    const boules = (L) => {
      const S = new T.SphereGeometry(1, 10, 7), sp = S.attributes.position, sn = S.attributes.normal, si = S.index.array, pos = [], nor = [], cen = [], ret = [], uv = [], idx = [];
      L.forEach(([x, y, z, r, d], k) => {
        const o = k * sp.count;
        for (let i = 0; i < sp.count; i++) pos.push(x + sp.getX(i) * r, y + sp.getY(i) * r, z + sp.getZ(i) * r), nor.push(sn.getX(i), sn.getY(i), sn.getZ(i)), cen.push(x, y, z), ret.push(d), uv.push(0, 0);
        for (const q of si) idx.push(o + q);
      });
      const g = new T.BufferGeometry();
      [["position", pos, 3], ["normal", nor, 3], ["aC", cen, 3], ["aD", ret, 1], ["uv", uv, 2]].forEach(([n, a, s]) => g.setAttribute(n, new T.Float32BufferAttribute(a, s)));
      g.setIndex(idx);
      return g;
    };
    /* point de la peau : x du dessin, angle v autour du corps (0 = dos), h = hauteur au-dessus de la peau */
    const peau = (x, v, h) => {
      const [ty, hh] = R.B.demi(x), c = Math.cos(v), s = Math.sin(v);
      return [X(R, x) + 0, ty - hh + (hh + h) * c, (hh * 0.56 + h) * Math.sign(s) * Math.pow(Math.abs(s), EX)];
    };
    const semer = (g, n, tir, serre) => {
      const A = hasard(g), L = [];
      for (let i = 0; i < 9000 && L.length < n; i++) {
        const b = tir(A, L.length / n);
        !b || L.some((q) => Math.hypot(q[0] - b[0], q[1] - b[1], q[2] - b[2]) < (q[3] + b[3]) * serre) || L.push(b);
      }
      return L;
    };
    /* crête : épaisse au milieu du dos, elle retombe un peu sur les flancs */
    R.CRETE = boules(semer(7, 120, (A, q) => {
      const t = A(), so = Math.pow(Math.sin(Math.PI * t), 0.6), v = (A() + A() - 1) * (0.62 + 0.5 * so), u = q < 0.45 ? 0.3 * A() : A(), c = Math.cos(v);
      return [...peau(37 + 32 * t, v, 0.004 + 0.17 * so * u * c * c * c), (0.026 + 0.036 * A()) * (0.45 + 0.55 * so) * (1 - 0.3 * u) * (0.55 + 0.45 * c), A() * 6.28];
    }, 0.46));
    /* manteau : tout le corps, sauf les yeux et la bouche */
    R.MANT = boules(semer(23, 210, (A) => {
      const x = 27 + 48 * A(), v = A() * TAU, yeux = Math.abs(x - 68) < 5.6 && Math.abs(Math.cos(v) - 0.27) < 0.36, bec = x > 72 && Math.cos(v) < 0.4;
      return yeux || bec ? null : [...peau(x, v, 0.01), 0.036 + 0.044 * A(), 0.75 * (x - 27) / 48 + 0.25 * A()];
    }, 0.62));
    /* barbe : autour du menton */
    R.BARBE = boules(semer(41, 34, (A) => {
      const a = (A() - 0.5) * 2.7, h = A();
      return [X(R, 77) - 0.09 * h - 0.05 * Math.abs(Math.sin(a)), Y(R, 34) - 0.15 * h * Math.cos(a) + 0.02, 0.16 * Math.sin(a), 0.032 + 0.028 * A(), h];
    }, 0.55));
    R.mousse = (U) =>
      matS(K, 0xffffff, "mousseSavon", COUL + IRISM_V + "diffuseColor.rgb=mix(vec3(0.24,0.38,0.7),vec3(0.8,0.85,0.93),smoothstep(0.0,0.8,irs))*(0.86+0.14*normalize(vNormal).y);", U, "float gM=clamp(uM*1.6-aD*uE,0.0,1.0);gM=gM*gM*(3.0-2.0*gM);gM*=1.0+0.07*sin(uT*2.0+aD*(7.0-6.0*uE)+aC.x*9.0);transformed=aC+(position-aC)*gM;", "0.75,0.88,1.0", "0.12");
    return R;
  });
  const IRISM_V = "float irs=abs(dot(normalize(vNormal),normalize(vViewPosition)));";
  E.savon = (K) => {
    const { T, V3, rnd, bump } = K, R = savonP(K), U = UU(K), m = monter(K, R, U, "1.0,0.92,0.97", "0.3"), g = m.g;
    const pecs = paire(K, R, g, U, R.PEC, 0.5);
    const eyes = yeux(K, R, g, 68, 23, 0x3fa9d8, -0.037), mo = bouche(K, g, 0x8e2f55, X(R, 77.7), Y(R, 30.4));
    /* aC et aD : centre et retard de chaque boule */
    const tas = (geo, e) => {
      const u = { uT: U.uT, uM: { value: 0 }, uE: { value: e } }, mt = R.mousse(u), av = mt.onBeforeCompile;
      mt.onBeforeCompile = (s, r) => (av(s, r), (s.vertexShader = "attribute vec3 aC;\nattribute float aD;\n" + s.vertexShader));
      const o = new T.Mesh(geo, mt);
      o.frustumCulled = !1;
      g.add(o);
      return { o, u: u.uM };
    };
    const crete = tas(R.CRETE, 0), mant = tas(R.MANT, 0.6), barbe = tas(R.BARBE, 0.6);
    crete.u.value = 1;
    mant.o.visible = barbe.o.visible = !1;
    const vol = volants(K), ST = SAVON_T(K);
    const bul = new T.Sprite(new T.SpriteMaterial({ map: ST, transparent: !0, depthWrite: !1 }));
    bul.visible = !1;
    g.add(bul);
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.3, 0.75], bouche: 0.4, avant: 0.6, bec: [0.57, -0.07, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    const P = new V3(), monde = (x, y, z) => f.g.localToWorld(P.set(x, y, z)).clone();
    const bulle = (p, r, v = 0.35, life = 1.8) => vol.add(ST, p, new V3(rnd(-0.12, 0.12), rnd(0.8, 1.2) * v, rnd(-0.05, 0.1)), r * f.sc, life);
    let t = 0, sou = 0, lache = 0, mo1 = 0, tr = 0, gob = 0, bar = 0, mot = 0, pec = 0;
    f.tap = () => {
      mo1 = 3;
      tr = 0;
      f.pause = 0.75;
      f.busy = 3;
      f.wig = 0.6;
      ding(740);
      setTimeout(() => ding(988), 90);
    };
    f.repas = () => ((gob = 0.8), (bar = 3.2), (f.pause = 0.8));
    f.vTocD = 1.4;
    toquer(K, f, [0.3, 0.7], 0.8, "rgba(255,196,232,.9)", (q, k) => (pec = k));
    f.vLire = () => ((mot = 1), bulle(monde(0.6, -0.05, 0), rnd(0.08, 0.13), 0.4, 1.5));
    f.vAdieu = (q) => ((mant.o.visible = q > 0.02), (mant.u.value = 0.8 * Math.min(1, q * 1.6)), rnd(0, 1) < 0.2 && bulle(monde(rnd(-0.6, 0), rnd(-0.1, 0.3), 0), rnd(0.06, 0.12)));
    const SOU = 6;
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 21)) (sou = SOU), (lache = 0), (f.busy = SOU);
      const o = {};
      let joue = 0, ouv = 0;
      nage(K, f, dt, 1.5, 0.85);
      U.uA.value *= 0.55; /* un savon ne plie pas : la queue bat */
      if (sou > 0 && (f.vis || f.mange || mo1 > 0)) (sou = 0), (bul.visible = !1);
      if (sou > 0) {
        /* repos : trois souffles gonflent la bulle, puis elle se détache */
        sou = moins(sou, dt);
        f.busy = sou;
        f.vel.multiplyScalar(Math.exp(-dt * 2.2));
        const q = 1 - sou / SOU, k = Math.min(1, q / 0.62), s3 = (Math.floor(k * 3) + ease(Math.min(1, ((k * 3) % 1) * 1.7))) / 3;
        if (q < 0.62) {
          const r = 0.04 + 0.42 * Math.min(1, s3), w = 0.05 * Math.sin(t * 7);
          joue = 0.5 + 0.5 * Math.sin(k * 3 * 6.283 - 1.2);
          ouv = 1;
          bul.visible = !0;
          bul.scale.set(r * (1 + w), r * (1 - w), 1);
          bul.position.set(0.56 + r * 0.46, -0.05 + r * 0.12, 0);
          o.p = 0.1 * k;
        } else if (!lache) {
          lache = 1;
          bul.visible = !1;
          const p = monde(0.56 + 0.21, 0, 0);
          vol.add(ST, p, new V3(0.04, 0.42, 0.04), 0.46 * f.sc, 2.6);
          for (let i = 0; i < 3; i++) bulle(p, rnd(0.06, 0.1), 0.5, 1.6);
          ding(660);
        }
        /* il la suit des yeux, le nez en l'air */
        if (q >= 0.62) o.p = 0.34 * bump((q - 0.62) / 0.38, 0, 1);
      }
      if (mo1 > 0) {
        /* toucher : la mousse monte de la queue à la tête, puis il glisse d'un coup */
        mo1 = moins(mo1, dt);
        const q = 3 - mo1;
        mant.o.visible = !0;
        mant.u.value = q < 0.7 ? q / 0.7 : Math.max(0, 1 - Math.max(0, q - 1.1) / 1.6);
        if (q < 0.75) o.r = 0.12 * Math.sin(t * 34) * (1 - q);
        else {
          if (!tr) (tr = 1), f.vis || (f.vel.x = 1.9 * (Math.cos(f.yaw) < 0 ? -1 : 1)), (f.vel.y = 0.15), ding(1175);
          const k = Math.min(1, (q - 0.75) / 0.85);
          o.r = Math.PI * 2 * ease(k);
          const n = 1 + Math.floor((q - 0.75) / 0.09);
          while (tr < n && n < 20) tr++, bulle(monde(rnd(-0.55, 0.1), rnd(-0.25, 0.35), rnd(-0.2, 0.2)), rnd(0.07, 0.17));
        }
        if (!mo1) mant.o.visible = !1;
      } else if (!(f.vis && f.vis.ph === "dep")) mant.o.visible = !1;
      if (gob > 0) {
        /* repas : la bulle entoure le flocon, puis file dans la bouche */
        gob = moins(gob, dt);
        const q = 1 - gob / 0.8, r = 0.3 * Math.min(1, q * 5) * (1 - ease(Math.max(0, (q - 0.45) / 0.55)));
        bul.visible = r > 0.02;
        bul.scale.set(r, r, 1);
        bul.position.set(0.55 + r * 0.42, -0.07, 0);
        ouv = q < 0.9 ? 1 : 0;
      }
      if (bar > 0) {
        /* barbe de mousse, soufflée à la fin */
        bar = moins(bar, dt);
        const q = 3.2 - bar;
        barbe.o.visible = q > 0.7;
        barbe.u.value = q < 1.2 ? Math.max(0, (q - 0.7) / 0.5) : Math.min(1, bar / 0.3);
        if (q > 0.9 && q < 2.4) o.p = 0.05 * Math.sin(t * 16);
        if (bar < 0.45) (joue = 1), (ouv = 1);
        if (bar < 0.3 && bar + dt >= 0.3) for (let i = 0; i < 5; i++) bulle(monde(0.62, rnd(-0.2, 0), rnd(-0.1, 0.1)), rnd(0.05, 0.09), 0.3, 1.2);
        if (!bar) barbe.o.visible = !1;
      }
      mot = moins(mot, dt * 3);
      ouv = Math.max(ouv, mot);
      mo.scale.set(0.02, 0.012 + 0.024 * ouv, 0.045 - 0.012 * ouv);
      m.body.scale.z = 1 + 0.07 * joue;
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.55 + 0.3 * Math.sin(t * 6 + i * 0.4) + 0.5 * pec)));
      pec = moins(pec, dt * 3);
      vol.upd(dt);
      poser(K, f, dt, 1.12, o);
    };
    K.place(f, rnd(0.45, 0.6), 1.7, 0.6);
    return f;
  };
}
