/* Aquarium 3D — étape 1 (déc. 2026, d'après le prototype validé).
   Three.js r128 chargé à la demande (vendor/three-r128.min.js, sinon cdnjs).
   Deux toiles WebGL dans #tank :
   - .aq3b (fond, derrière les décors 2D) : eau, sable en relief, reflets de lumière, rayons, particules, bulles ;
   - .aq3f (devant les poissons 2D) : animaux 3D, leurs ombres sur le sable, la nourriture, les bulles d'émotion.
   Une espèce passe en 3D dès qu'elle est enregistrée dans AQ3.especes[id] (voir especes-3d.js) :
   son poisson 2D (.fx) reçoit la classe x3 et disparaît quand la 3D tourne. Les autres restent en 2D.
   Mode calme / mouvement réduit : le fond ne bouge plus (une seule image), les animaux nagent toujours. */
const AQ3 = (() => {
  const A = { especes: {}, anim: {}, ok: 0, ko: 0, p: null };
  let T, V3, K, RB, RF, C, SB, SF, BG, tank = null, cvB, cvF, tint, labs, raf = 0, last = 0, fr = 0;
  let W = 0, H = 0, wId = null, dirtyB = 1, sale = 0, frontOn = 0, hung = {};
  const crs = [], hits = [], emos = [], TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const B = { x: 2, y0: -1.5, y1: 2, sy: -2.45 };
  const Gt = { value: 0 };
  const calme = () => document.body.classList.contains("calm") || (typeof wRM !== "undefined" && !!wRM);

  /* ---------- chargement ---------- */
  function charger() {
    if (window.THREE) return Promise.resolve();
    if (A.p) return A.p;
    const s = (src) =>
      new Promise((ok, ko) => {
        const e = document.createElement("script");
        e.src = src;
        e.onload = ok;
        e.onerror = () => (e.remove(), ko());
        document.head.appendChild(e);
      });
    return (A.p = s("vendor/three-r128.min.js")
      .catch(() => s("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"))
      .then(() => {
        if (!window.THREE) throw 0;
      })
      .catch((e) => {
        A.p = null;
        throw e;
      }));
  }

  /* ---------- outils (prototype) ---------- */
  function tex(w, h, f) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    return t;
  }
  function caustTex(n, sz, lw) {
    return tex(sz, sz, (g, w, h) => {
      const P = [];
      for (let i = 0; i < n; i++) P.push([Math.random() * w, Math.random() * h]);
      const im = g.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let d1 = 1e9, d2 = 1e9;
          for (const q of P) {
            let dx = Math.abs(x - q[0]), dy = Math.abs(y - q[1]);
            dx = Math.min(dx, w - dx);
            dy = Math.min(dy, h - dy);
            const d = dx * dx + dy * dy;
            if (d < d1) (d2 = d1), (d1 = d);
            else if (d < d2) d2 = d;
          }
          const v = Math.max(0, 1 - (Math.sqrt(d2) - Math.sqrt(d1)) / (w * lw)), i = (y * w + x) * 4;
          im.data[i] = 235;
          im.data[i + 1] = 253;
          im.data[i + 2] = 255;
          im.data[i + 3] = v * v * 255;
        }
      g.putImageData(im, 0, 0);
    });
  }
  const dune = (x, z) => 0.18 * Math.sin(x * 0.7) * Math.cos(-(z + 4) * 1.1) + 0.08 * Math.sin(x * 1.9 + z);

  /* ---------- thèmes : couleurs de l'eau (WATER) et sable ---------- */
  const PAL = {
    noel: { c1: "#2c6d8c", c2: "#0c2742", s: "noel" },
    polaire: { s: "neige" },
    spatial: { s: "etoile" },
  };
  const SAND = {
    def: { b: "#c6a675", d: "rgba(190,155,100,.55)", l: "rgba(245,228,190,.8)", h: "rgba(240,215,165,.4)", m: [0.62, 0.6, 0.6], k: 1 },
    neige: { b: "#dce9f2", d: "rgba(160,190,214,.5)", l: "rgba(255,255,255,.95)", h: "rgba(255,255,255,.45)", m: [0.74, 0.76, 0.8], k: 0.8 },
    noel: { b: "#dce9f2", d: "rgba(160,190,214,.5)", l: "rgba(255,255,255,.95)", h: "rgba(255,255,255,.45)", m: [0.74, 0.76, 0.8], k: 0.8, dots: ["#d94a4a", "#3f9e5a", "#e8c25a"] },
    etoile: { b: "#3b2f70", d: "rgba(18,12,48,.6)", l: "rgba(190,180,255,.6)", h: "rgba(120,100,220,.35)", m: [0.95, 0.92, 1], k: 0.7, stars: 1 },
  };
  /* texture de sable raccordable : tout ce qui touche un bord est redessiné du côté opposé (±largeur, ±hauteur) */
  function sandTex(S) {
    const t = tex(256, 256, (g, w, h) => {
      const wrap = (x, y, r, f) => {
        for (const dx of [-w, 0, w])
          for (const dy of [-h, 0, h]) {
            const X = x + dx, Y = y + dy;
            if (X + r < 0 || X - r > w || Y + r < 0 || Y - r > h) continue;
            f(X, Y);
          }
      };
      const dot = (x, y, r, col) =>
        wrap(x, y, r, (X, Y) => {
          g.fillStyle = col;
          g.beginPath();
          g.arc(X, Y, r, 0, TAU);
          g.fill();
        });
      const glow = (x, y, r0, r, a, b, c) =>
        wrap(x, y, r, (X, Y) => {
          const q = g.createRadialGradient(X, Y, r0, X, Y, r);
          q.addColorStop(0, a);
          if (c) q.addColorStop(0.3, c);
          q.addColorStop(1, b);
          g.fillStyle = q;
          g.fillRect(X - r, Y - r, 2 * r, 2 * r);
        });
      g.fillStyle = S.b;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) glow(Math.random() * w, Math.random() * h, 2, 50, S.h, "rgba(0,0,0,0)");
      for (let i = 0; i < 500; i++) dot(Math.random() * w, Math.random() * h, Math.random() * 1.6 + 0.6, Math.random() < 0.55 ? S.d : S.l);
      if (S.dots) for (let i = 0; i < 46; i++) dot(Math.random() * w, Math.random() * h, 1.4 + Math.random() * 1.4, S.dots[i % 3]);
      if (S.stars)
        for (let i = 0; i < 70; i++) {
          const r = 1 + Math.random() * 2.2;
          glow(Math.random() * w, Math.random() * h, 0, r * 3, "rgba(255,250,220,1)", "rgba(255,240,200,0)", "rgba(255,240,200,.6)");
        }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(9.33, 4.5);
    /* décalage : aucune jonction de tuile au centre de l'écran (x = 0) */
    t.offset.set(0.37, 0.21);
    return t;
  }
  function farTex(col, hi) {
    return tex(1024, 256, (g, w, h) => {
      g.fillStyle = col;
      let x = 0;
      g.beginPath();
      g.moveTo(0, h);
      while (x < w) {
        const bw = 80 + Math.random() * 160, bh = 25 + Math.random() * 70;
        g.quadraticCurveTo(x + bw / 2, h - bh * 1.6, x + bw, h - Math.random() * 30);
        x += bw;
      }
      g.lineTo(w, h);
      g.closePath();
      g.fill();
      for (let i = 0; i < 14; i++) {
        const cx = Math.random() * w, ch = 40 + Math.random() * 90, sw = (Math.random() - 0.5) * 50;
        g.strokeStyle = col;
        g.lineCap = "round";
        g.lineWidth = 3 + Math.random() * 3;
        g.beginPath();
        g.moveTo(cx, h);
        g.bezierCurveTo(cx + sw, h - ch * 0.35, cx - sw, h - ch * 0.7, cx + sw * 0.5, h - ch);
        g.stroke();
      }
      g.globalCompositeOperation = "source-atop";
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, hi);
      gr.addColorStop(0.6, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
  }
  const css = (c) => "#" + c.getHexString();
  const rgba = (c, a) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
  let sandM, farM = [], causM = [];
  function theme(id) {
    wId = id;
    const L = typeof WATER !== "undefined" ? WATER : [],
      w = L.find((x) => x.id === id) || L[0] || { c1: "#2f56a8", c2: "#0f2552" },
      P = PAL[id] || {},
      S = SAND[P.s || "def"],
      c1 = new T.Color(P.c1 || w.c1),
      c2 = new T.Color(P.c2 || w.c2),
      wh = new T.Color("#fff"),
      Lp = (a, b, k) => a.clone().lerp(b, k),
      top = Lp(c1, wh, 0.42), mid = Lp(c1, wh, 0.08), low = Lp(c1, c2, 0.55), bot = Lp(c2, c1, 0.15), fog = Lp(c1, c2, 0.3);
    if (SB.background) SB.background.dispose();
    SB.background = tex(4, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, css(top));
      gr.addColorStop(0.35, css(mid));
      gr.addColorStop(0.75, css(low));
      gr.addColorStop(1, css(bot));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
    SB.fog.color.copy(fog);
    const f1 = Lp(fog, c2, 0.1), f2 = Lp(fog, wh, 0.05);
    [f1, f2].forEach((c, i) => {
      const m = farM[i];
      m.map && m.map.dispose();
      m.map = farTex(css(c), rgba(Lp(top, wh, 0.2), 0.38));
      m.needsUpdate = true;
    });
    sandM.map && sandM.map.dispose();
    sandM.map = sandTex(S);
    sandM.color.setRGB(S.m[0], S.m[1], S.m[2]);
    sandM.needsUpdate = true;
    causM.forEach((m, i) => (m.opacity = [0.12, 0.08][i] * S.k));
    dirtyB = 1;
  }

  /* ---------- scène ---------- */
  let cA, cB, surfT, rays = [], NB = 90, bp, bv, bG, NM = 140, mp, mph, mG, moteM, surf, lightsF = [];
  function init() {
    T = THREE;
    V3 = T.Vector3;
    try {
      RB = new T.WebGLRenderer({ antialias: false });
      RF = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      A.ko = 1;
      return !1;
    }
    RB.outputEncoding = RF.outputEncoding = T.sRGBEncoding;
    RF.setClearColor(0, 0);
    cvB = RB.domElement;
    cvF = RF.domElement;
    cvB.className = "aq3 aq3b";
    cvF.className = "aq3 aq3f";
    cvB.setAttribute("aria-hidden", "true");
    cvF.setAttribute("aria-hidden", "true");
    tint = document.createElement("div");
    tint.className = "aq3t";
    labs = document.createElement("div");
    labs.className = "a3l";
    C = new T.PerspectiveCamera(45, 1, 0.1, 60);
    C.position.set(0, 2.2, 10);
    C.lookAt(0, -0.4, 0);
    SB = new T.Scene();
    SF = new T.Scene();
    SB.fog = SF.fog = new T.Fog(0x2b80a8, 8, 26);
    const lights = (S) => {
      const a = new T.HemisphereLight(0xd6f2ff, 0x4a6a58, 0.85), s = new T.DirectionalLight(0xfff4e2, 1.05), r = new T.DirectionalLight(0x9fdcff, 0.45);
      s.position.set(2, 7, 5);
      r.position.set(-4, 3, -5);
      S.add(a, s, r);
      return [a, s, r];
    };
    lights(SB);
    lightsF = lights(SF).map((l) => [l, l.intensity]);
    const GM = (() => {
      const t = new T.DataTexture(new Uint8Array([110, 110, 110, 160, 160, 160, 205, 205, 205, 230, 230, 230]), 4, 1, T.RGBFormat);
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    })();
    BG = new T.Group();
    SB.add(BG);
    cA = caustTex(26, 256, 0.04);
    cB = caustTex(14, 256, 0.05);
    [cA, cB].forEach((t) => (t.wrapS = t.wrapT = T.RepeatWrapping));
    const sandG = new T.PlaneGeometry(70, 36, 90, 44);
    {
      const p = sandG.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = -p.getY(i) - 4;
        p.setZ(i, dune(x, z));
      }
      sandG.computeVertexNormals();
    }
    sandM = new T.MeshToonMaterial({ gradientMap: GM, color: new T.Color(0.62, 0.6, 0.6) });
    const sand = new T.Mesh(sandG, sandM);
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, -2.45, -4);
    BG.add(sand);
    [[cA, 5, 2, 0.12], [cB, 3.2, 1.3, 0.08]].forEach((c) => {
      c[0].repeat.set(c[1], c[2]);
      c[0].offset.set(0.29, 0.13);
      const m = new T.MeshBasicMaterial({ map: c[0], transparent: !0, opacity: c[3], blending: T.AdditiveBlending, depthWrite: !1 }),
        me = new T.Mesh(sandG, m);
      me.rotation.x = -Math.PI / 2;
      me.position.set(0, -2.42, -4);
      BG.add(me);
      causM.push(m);
    });
    surfT = caustTex(18, 256, 0.05);
    surfT.wrapS = surfT.wrapT = T.RepeatWrapping;
    surfT.repeat.set(4, 2);
    surfT.offset.set(0.31, 0.17);
    surf = new T.Mesh(
      new T.PlaneGeometry(60, 30),
      new T.MeshBasicMaterial({ map: surfT, transparent: !0, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: !1, side: T.DoubleSide, fog: !1 }),
    );
    surf.rotation.x = Math.PI / 2;
    surf.position.set(0, 5.4, -4);
    SB.add(surf);
    [[44, 5, -13], [34, 3.2, -8.5]].forEach((l) => {
      const m = new T.MeshBasicMaterial({ transparent: !0, alphaTest: 0.3 });
      farM.push(m);
      const me = new T.Mesh(new T.PlaneGeometry(l[0], l[1]).translate(0, l[1] / 2, 0), m);
      me.position.set(0, -2.6, l[2]);
      BG.add(me);
    });
    const rayT = tex(64, 256, (g, w, h) => {
      const a = g.createLinearGradient(0, 0, w, 0);
      a.addColorStop(0, "rgba(255,255,255,0)");
      a.addColorStop(0.5, "rgba(255,255,255,1)");
      a.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "destination-in";
      const b = g.createLinearGradient(0, 0, 0, h);
      b.addColorStop(0, "rgba(0,0,0,1)");
      b.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = b;
      g.fillRect(0, 0, w, h);
    });
    [[-2.2, 0.9], [-0.4, 1.3], [1.6, 1], [3.4, 0.8]].forEach((r, i) => {
      const m = new T.Mesh(new T.PlaneGeometry(r[1], 14), new T.MeshBasicMaterial({ map: rayT, transparent: !0, opacity: 0.1, blending: T.AdditiveBlending, depthWrite: !1 }));
      m.position.set(r[0], 3.5, -6);
      m.rotation.z = -0.22;
      SB.add(m);
      rays.push({ m, ph: i * 1.9 });
    });
    const bubT = tex(64, 64, (g) => {
      g.strokeStyle = "rgba(255,255,255,.85)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(32, 32, 26, 0, TAU);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,.9)";
      g.beginPath();
      g.arc(23, 22, 6, 0, TAU);
      g.fill();
    });
    bp = new Float32Array(NB * 3);
    bv = [];
    for (let i = 0; i < NB; i++) (bp[i * 3] = rnd(-4, 4)), (bp[i * 3 + 1] = rnd(-2.4, 4)), (bp[i * 3 + 2] = rnd(-4, 1)), bv.push({ s: rnd(0.4, 0.9), w: rnd(0, TAU) });
    bG = new T.BufferGeometry();
    bG.setAttribute("position", new T.BufferAttribute(bp, 3));
    SB.add(new T.Points(bG, new T.PointsMaterial({ size: 0.13, map: bubT, transparent: !0, depthWrite: !1, opacity: 0.75 })));
    mp = new Float32Array(NM * 3);
    mph = [];
    for (let i = 0; i < NM; i++) (mp[i * 3] = rnd(-6, 6)), (mp[i * 3 + 1] = rnd(-2.3, 4.5)), (mp[i * 3 + 2] = rnd(-7, 2.5)), mph.push(rnd(0, TAU));
    mG = new T.BufferGeometry();
    mG.setAttribute("position", new T.BufferAttribute(mp, 3));
    moteM = new T.PointsMaterial({
      size: 0.07,
      map: tex(32, 32, (g) => {
        const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        r.addColorStop(0, "rgba(255,255,255,1)");
        r.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 32, 32);
      }),
      transparent: !0,
      depthWrite: !1,
      blending: T.AdditiveBlending,
      opacity: 0.7,
      color: 0xc4f4ff,
    });
    SB.add(new T.Points(mG, moteM));
    K = boite(GM, bubT);
    A.C = C; /* tests : caméra */
    A.ok = 1;
    return !0;
  }

  /* ---------- boîte à outils des espèces (vie, caractère, émotions) ---------- */
  function boite(GM, bubT) {
    const shT = tex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      r.addColorStop(0, "rgba(0,20,30,.62)");
      r.addColorStop(1, "rgba(0,20,30,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
    });
    /* bulles de jeu (toucher, lancer) : devant, avec les animaux */
    const NF = 50, fp = new Float32Array(NF * 3).fill(-99), fv = [];
    for (let i = 0; i < NF; i++) fv.push({ s: 0, t: 0 });
    const fG = new T.BufferGeometry();
    fG.setAttribute("position", new T.BufferAttribute(fp, 3));
    SF.add(new T.Points(fG, new T.PointsMaterial({ size: 0.11, map: bubT, transparent: !0, depthWrite: !1, opacity: 0.85 })));
    let fi = 0;
    const burst = (p, n) => {
      for (let k = 0; k < n; k++) {
        const i = fi++ % NF;
        fp[i * 3] = p.x + rnd(-0.06, 0.06);
        fp[i * 3 + 1] = p.y + rnd(-0.04, 0.04);
        fp[i * 3 + 2] = p.z + rnd(-0.06, 0.06);
        fv[i].s = rnd(0.7, 1.3);
        fv[i].t = 3;
      }
    };
    const burstUpd = (dt) => {
      let any = 0;
      for (let i = 0; i < NF; i++) {
        const b = fv[i];
        if (b.t <= 0) continue;
        any = 1;
        b.t -= dt;
        fp[i * 3 + 1] += b.s * dt;
        fp[i * 3] += Math.sin(Gt.value * 2 + i) * 0.003;
        if (b.t <= 0 || fp[i * 3 + 1] > B.y1 + 2) (fp[i * 3 + 1] = -99), (b.t = 0);
      }
      fG.attributes.position.needsUpdate = !0;
      return any;
    };
    /* nourriture : flocons qui coulent doucement */
    const NN = 40, np = new Float32Array(NN * 3).fill(-99), food = [];
    const nG = new T.BufferGeometry();
    nG.setAttribute("position", new T.BufferAttribute(np, 3));
    const flT = tex(32, 32, (g) => {
      g.fillStyle = "#e8913f";
      g.beginPath();
      g.ellipse(16, 16, 11, 8, 0.5, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,225,170,.9)";
      g.beginPath();
      g.ellipse(13, 13, 4, 2.5, 0.5, 0, TAU);
      g.fill();
    });
    SF.add(new T.Points(nG, new T.PointsMaterial({ size: 0.12, map: flT, transparent: !0, depthWrite: !1 })));
    const EG = { bead: new T.SphereGeometry(0.072, 28, 18), hl: new T.SphereGeometry(0.024, 12, 10), hs: new T.SphereGeometry(0.011, 8, 6) };
    const EM = { bead: new T.MeshBasicMaterial({ color: 0x17141d }), hl: new T.MeshBasicMaterial({ color: 0xffffff }) };
    function eye(sd, x = 0.46, y = 0.08, z = 0.17) {
      const g = new T.Group();
      g.position.set(x, y, sd * z);
      const add = (geo, m, x, y, z) => {
        const me = new T.Mesh(geo, m);
        me.position.set(x, y, sd * z);
        g.add(me);
        return me;
      };
      const p = add(EG.bead, EM.bead, 0, 0, 0);
      add(EG.hl, EM.hl, -0.012, 0.03, 0.06);
      add(EG.hs, EM.hl, 0.028, -0.018, 0.064);
      return { g, p };
    }
    const CHEEK_G = new T.SphereGeometry(1, 12, 8), CHEEK_M = new T.MeshBasicMaterial({ color: 0xff9fb0, transparent: !0, opacity: 0.55 });
    const SMILE_G = new T.TorusGeometry(0.03, 0.008, 6, 16, Math.PI * 0.7);
    SMILE_G.rotateZ(Math.PI * 1.15);
    const SMILE_M = new T.MeshBasicMaterial({ color: 0x3e5a34 });
    [CHEEK_M, SMILE_M, EM.bead].forEach((m) => m.color.convertSRGBToLinear());
    function addRim(m, c, k) {
      const prev = m.onBeforeCompile, pk = m.customProgramCacheKey.bind(m);
      m.onBeforeCompile = (s, r) => {
        prev.call(m, s, r);
        s.fragmentShader = s.fragmentShader.replace(
          "#include <output_fragment>",
          "outgoingLight+=vec3(" + c + ")*" + k + "*pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.4);\n#include <output_fragment>",
        );
      };
      m.customProgramCacheKey = () => pk() + "rim" + k;
    }
    const EMO = {
      heart: tex(128, 128, (g) => {
        g.fillStyle = "#ff6f91";
        g.beginPath();
        g.moveTo(64, 106);
        g.bezierCurveTo(8, 70, 14, 20, 44, 20);
        g.bezierCurveTo(56, 20, 64, 30, 64, 40);
        g.bezierCurveTo(64, 30, 72, 20, 84, 20);
        g.bezierCurveTo(114, 20, 120, 70, 64, 106);
        g.fill();
        g.fillStyle = "rgba(255,255,255,.75)";
        g.beginPath();
        g.ellipse(42, 40, 10, 6, -0.6, 0, TAU);
        g.fill();
      }),
      note: tex(128, 128, (g) => {
        g.fillStyle = "#ffd34d";
        g.beginPath();
        g.ellipse(46, 96, 20, 15, -0.4, 0, TAU);
        g.fill();
        g.fillRect(60, 24, 10, 74);
        g.beginPath();
        g.moveTo(70, 24);
        g.quadraticCurveTo(110, 34, 100, 66);
        g.quadraticCurveTo(96, 46, 70, 44);
        g.fill();
      }),
      zzz: tex(128, 128, (g) => {
        g.fillStyle = "#eaf7ff";
        g.font = "bold 54px sans-serif";
        g.fillText("z", 14, 104);
        g.font = "bold 42px sans-serif";
        g.fillText("z", 56, 68);
        g.font = "bold 32px sans-serif";
        g.fillText("z", 90, 36);
      }),
      bang: tex(128, 128, (g) => {
        g.fillStyle = "#fff09a";
        g.beginPath();
        g.roundRect ? g.roundRect(54, 14, 22, 70, 10) : g.rect(54, 14, 22, 70);
        g.fill();
        g.beginPath();
        g.arc(65, 104, 12, 0, TAU);
        g.fill();
      }),
      star: tex(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 2, 64, 64, 60);
        r.addColorStop(0, "rgba(255,255,230,1)");
        r.addColorStop(0.25, "rgba(255,240,170,.8)");
        r.addColorStop(1, "rgba(255,240,170,0)");
        g.fillStyle = r;
        g.beginPath();
        g.moveTo(64, 4);
        g.quadraticCurveTo(70, 58, 124, 64);
        g.quadraticCurveTo(70, 70, 64, 124);
        g.quadraticCurveTo(58, 70, 4, 64);
        g.quadraticCurveTo(58, 58, 64, 4);
        g.fill();
      }),
    };
    function emote(f, k) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: EMO[k], transparent: !0, depthWrite: !1, fog: !1 }));
      sp.position.copy(f.g.localToWorld(new V3(f.emo[0], f.emo[1], 0)));
      sp.scale.setScalar(0.01);
      SF.add(sp);
      emos.push({ sp, t: 0, dx: rnd(-0.15, 0.15) });
    }
    function pickT(f) {
      f.tgt.set(rnd(-B.x, B.x), rnd(B.y0, B.y1), rnd(-2.6, 1));
    }
    function face(f, dt, ty, turn) {
      let dy = Math.atan2(Math.sin(ty - f.yaw), Math.cos(ty - f.yaw));
      f.yr = f.yr || 0;
      if (Math.abs(dy) > 2.6 && Math.abs(f.yr) > 0.05) dy = Math.sign(f.yr) * Math.abs(dy);
      const want = T.MathUtils.clamp(dy * turn, -1.8, 1.8), k = Math.min(1, dt * 3);
      f.yr += (want - f.yr) * k;
      f.yaw += f.yr * dt;
      const hz = Math.hypot(f.vel.x, f.vel.z);
      f.bank = (f.bank || 0) + (T.MathUtils.clamp(-f.yr * 0.28, -0.42, 0.42) - (f.bank || 0)) * k;
      f.pitch = (f.pitch || 0) + (Math.atan2(f.vel.y, Math.max(hz, 0.15)) * 0.55 - (f.pitch || 0)) * k;
      return f.yr;
    }
    function steer(f, dt, turn) {
      const d = f.tgt.clone().sub(f.pos), dist = d.length();
      if (dist < 0.35 && f.boost <= 0 && !f.mange) pickT(f);
      const sp = f.spd * (f.boost > 0 ? 1.8 : 1);
      f.boost = Math.max(0, f.boost - dt);
      if (dist > 0.01) f.vel.lerp(d.normalize().multiplyScalar(sp), 1 - Math.exp(-dt * 1.1));
      f.pos.addScaledVector(f.vel, dt);
      f.pos.y = T.MathUtils.clamp(f.pos.y, B.y0 - 0.2, B.y1 + 0.4);
      if (Math.hypot(f.vel.x, f.vel.z) > 0.05) f.ty = Math.atan2(-f.vel.z, f.vel.x);
      return face(f, dt, f.ty === undefined ? f.yaw : f.ty, turn);
    }
    function rollAng(f, dt) {
      f.rollT -= dt;
      if (f.rollT < 0 && f.roll <= 0 && !f.mode && !f.mange) {
        f.roll = 1.4;
        f.rollT = f.playful ? rnd(6, 12) : rnd(12, 24);
        emote(f, f.emoRoll || "note");
      }
      if (f.roll > 0) {
        f.roll = Math.max(0, f.roll - dt);
        const q = 1 - f.roll / 1.4;
        return f.roll > 0 ? TAU * (q * q * (3 - 2 * q)) : 0;
      }
      return 0;
    }
    function blinkUpd(f, dt, sc) {
      f.blink -= dt;
      const bs = f.blink < 0 ? Math.max(0.15, Math.abs(f.blink + 0.07) / 0.07) : 1;
      if (f.blink < -0.14) f.blink = rnd(3, 7);
      f.eyes.forEach((e) => {
        e.g.scale.set(sc, sc * bs, sc);
        e.p.scale.setScalar(1 + f.joy * 0.18);
      });
    }
    function shadowUpd(f) {
      const y = B.sy + 0.15;
      f.sh.position.set(f.pos.x, y, f.pos.z);
      f.sh.rotation.z = f.yaw;
      f.sh.material.opacity = T.MathUtils.clamp(1.1 - (f.pos.y - y) * 0.22, 0.12, 0.85);
    }
    /* repas : la nourriture la plus proche devient la cible ; renvoie vrai quand l'animal mange */
    function manger(f, dt) {
      if (!f.mange) return;
      let best = null, bd = 1e9;
      for (const n of food) {
        if (n.wait > 0 || n.eat) continue;
        const d = n.p.distanceTo(f.pos);
        if (d < bd) (bd = d), (best = n);
      }
      if (!best) {
        f.mange = 0;
        pickT(f);
        return;
      }
      f.tgt.copy(best.p);
      f.boost = Math.max(f.boost, 0.2);
      if (f.mode) (f.mode = null), (f.rest = !1);
      if (bd < f.bouche) {
        best.eat = 1;
        f.faim--;
        f.joy = 1;
        f.wig = 0.5;
        burst(best.p, 3);
        if (f.lab) (f.lab = 0), etiquette(f);
        if (f.faim <= 0) (f.mange = 0), emote(f, "heart"), pickT(f);
      }
    }
    function behave(f, dt) {
      f.bt = (f.bt === undefined ? rnd(5, 12) : f.bt) - dt;
      if (f.mange) return !1;
      if (f.mode === "hold") {
        f.hold -= dt;
        if (f.rest && (f.zt = (f.zt || 0) - dt) < 0) (f.zt = 2.2), emote(f, "zzz");
        if (f.hold <= 0) (f.mode = null), (f.rest = !1), pickT(f);
        return !0;
      }
      if (f.mode === "go" && f.pos.distanceTo(f.tgt) < 0.45) {
        f.mode = "hold";
        f.hold = f.rest ? 8 : 3.4;
        f.zt = 0;
        if (!f.rest) emote(f, Math.random() < 0.5 ? "heart" : "note");
        return !0;
      }
      if (!f.mode && f.bt < 0) {
        f.bt = f.curious ? rnd(10, 18) : rnd(18, 32);
        f.mode = "go";
        if (f.sieste && Math.random() < f.sieste) (f.rest = !0), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x, B.x), B.y0 - 0.35, rnd(-1.5, 0.5));
        else f.tgt.set(rnd(-B.x * 0.6, B.x * 0.6), rnd(B.y0 + 0.9, Math.max(B.y0 + 1, B.y1 - 1)), 2.4);
      }
      return !1;
    }
    function act(f, dt, turn) {
      manger(f, dt);
      if (behave(f, dt)) {
        f.vel.multiplyScalar(Math.exp(-dt * 3));
        f.pos.addScaledVector(f.vel, dt);
        return face(f, dt, f.rest ? f.yaw : -Math.PI / 2, 1.5);
      }
      return steer(f, dt, turn);
    }
    function place(f, sc, sw, sh) {
      f.g.scale.setScalar(sc);
      f.sc = sc;
      f.sh = new T.Mesh(new T.PlaneGeometry(sw * sc, sh * sc), new T.MeshBasicMaterial({ map: shT, transparent: !0, depthWrite: !1 }));
      f.sh.rotation.x = -Math.PI / 2;
      SF.add(f.sh);
      Object.assign(f, {
        pos: new V3(rnd(-B.x, B.x), rnd(B.y0, B.y1), rnd(-2, 0.5)),
        vel: new V3(rnd(-0.3, 0.3), 0, 0),
        tgt: new V3(),
        yaw: 0,
        boost: 0,
        roll: 0,
        rollT: rnd(8, 18),
        joy: 0,
        wig: 0,
        blink: rnd(2, 5),
        curious: Math.random() < 0.5,
        playful: Math.random() < 0.4,
        emo: f.emo || [0.35, 0.45],
        bouche: f.bouche || 0.32,
      });
      pickT(f);
      f.g.position.copy(f.pos);
      SF.add(f.g);
      crs.push(f);
    }
    const hitOn = (m, f) => ((m.userData.c = f), hits.push(m));
    return {
      T, V3, tex, GM, rnd, TAU, G: Gt, B, eye, EG, EM, CHEEK_G, CHEEK_M, SMILE_G, SMILE_M, addRim, emote, burst, burstUpd,
      act, steer, face, pickT, rollAng, blinkUpd, shadowUpd, place, hitOn, food, np, nG, NN,
    };
  }

  /* ---------- animaux : synchronisés avec l'aquarium (catalogue inchangé) ---------- */
  function sync(e) {
    const on = new Set(aqOn(e).map((x) => x.id).filter((id) => A.especes[id]));
    for (const id in A.anim)
      if (!on.has(id)) {
        const f = A.anim[id];
        SF.remove(f.g);
        SF.remove(f.sh);
        for (let i = hits.length - 1; i >= 0; i--) if (hits[i].userData.c === f) hits.splice(i, 1);
        crs.splice(crs.indexOf(f), 1);
        delete A.anim[id];
      }
    on.forEach((id) => {
      if (A.anim[id]) return;
      try {
        const f = A.especes[id](K);
        f.cid = id;
        A.anim[id] = f;
      } catch (x) {
        console.warn("AQ3", id, x);
      }
    });
    hung = {};
    try {
      const h = aqHg(e), g = aqGain(e, h).g;
      h.forEach((x, i) => A.anim[x.id] && (hung[x.id] = g[i]));
    } catch (x) {}
    labs.innerHTML = Object.keys(hung)
      .map((id) => `<span class="a3hg" data-id="${id}"><i>+${hung[id]} 🫧</i></span>`)
      .join("");
  }
  const proj = (p) => {
    const v = p.clone().project(C);
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z];
  };
  function etiquette(f) {
    if (window.aqGainShow || !tank) return;
    const [x, y] = proj(f.g.localToWorld(new V3(f.emo[0], f.emo[1] * 0.6, 0))),
      o = document.createElement("span");
    o.className = "fp";
    o.textContent = "+" + ((typeof AQG !== "undefined" && AQG[f.cid]) ?? 1) + " 🫧";
    o.style.left = x + "px";
    o.style.top = y + "px";
    tank.appendChild(o);
    setTimeout(() => o.remove(), 1900);
  }

  /* ---------- mise en page : le sable arrive là où les décors 2D sont posés ---------- */
  function fit() {
    const w = tank.clientWidth, h = tank.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    const dpr = window.devicePixelRatio || 1;
    RB.setPixelRatio(Math.min(dpr, 1.25));
    RB.setSize(w, h, !1);
    RF.setPixelRatio(Math.min(dpr, 2));
    RF.setSize(w, h, !1);
    C.aspect = w / h;
    /* écran large (tablette en paysage) : on resserre le champ pour que les animaux gardent leur taille */
    C.fov = C.aspect > 1 ? 45 / Math.min(1.7, Math.sqrt(C.aspect)) : 45;
    C.updateProjectionMatrix();
    C.updateMatrixWorld();
    const at = (nx, ny, z) => {
      const d = new V3(nx, ny, 0.5).unproject(C).sub(C.position).normalize(), t = (z - C.position.z) / d.z;
      return C.position.clone().addScaledVector(d, t);
    };
    const sb = tank.closest(".aqfs") ? 0.14 * innerHeight : 0,
      hf = Math.min(0.55, 0.16 + sb / h),
      sy = at(0, -1 + 2 * hf, -8.5).y - 0.02;
    BG.position.y = sy + 2.45;
    B.sy = sy;
    B.x = Math.max(0.5, at(1, 0, 0).x - 0.6);
    B.y0 = sy + 0.55;
    B.y1 = Math.max(B.y0 + 1, at(0, 1 - (2 * Math.min(230, h * 0.27)) / h, 0).y - 0.35);
    surf.position.y = Math.max(sy + 6, at(0, 1, -6).y + 0.4);
    if (!A.bq) {
      A.bq = 1;
      for (let i = 0; i < NB; i++) bp[i * 3 + 1] = rnd(sy, sy + 7);
    }
    crs.forEach((f) => {
      f.pos.x = T.MathUtils.clamp(f.pos.x, -B.x, B.x);
      f.pos.y = T.MathUtils.clamp(f.pos.y, B.y0, B.y1);
    });
    dirtyB = 1;
  }
  let jour = -1;
  function lumiere() {
    const g = typeof GS === "number" ? GS : 1;
    if (Math.abs(g - jour) < 0.01) return;
    jour = g;
    const br = 0.6 + 0.4 * g;
    lightsF.forEach(([l, i]) => (l.intensity = i * br));
  }

  /* ---------- branchement sur #tank (survit aux rafraîchissements de l'aquarium) ---------- */
  function attach(t) {
    tank = t;
    t.classList.add("g3");
    t.prepend(tint);
    t.prepend(cvB);
    t.insertBefore(cvF, t.querySelector(".aqm-haze"));
    t.insertBefore(labs, cvF.nextSibling);
    t.querySelectorAll(".fx.x3").forEach((x) => x.remove());
    t.addEventListener("pointerdown", down, !0);
    const e = aqRead();
    (e.w || "nuit") !== wId && theme(e.w || "nuit");
    sync(e);
    sale = !!t.querySelector("#aqstw");
    t.classList.toggle("a3sale", sale);
    fit();
    jour = -1;
    lumiere();
    dirtyB = 1;
    requestAnimationFrame(() => t.classList.add("g3on"));
  }
  function start() {
    const t = document.getElementById("tank");
    if (!t || !A.ok) return;
    t !== tank && attach(t);
    raf || (last = 0, (raf = requestAnimationFrame(loop)));
  }
  A.ouvrir = () => {
    if (A.ko) return;
    charger()
      .then(() => (A.ok || init()) && start())
      .catch(() => {});
  };

  /* ---------- toucher : réaction, appel en glissant le doigt ---------- */
  const rc = { r: null, n: null };
  let drag = 0, lastCall = null;
  function ray(e) {
    const r = tank.getBoundingClientRect();
    rc.n.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rc.r.setFromCamera(rc.n, C);
  }
  function call() {
    const pl = new T.Plane(new V3(0, 0, 1), 0), hit = new V3();
    if (!rc.r.ray.intersectPlane(pl, hit)) return;
    let best = null, bd = 1e9;
    crs.forEach((f) => {
      const d = f.pos.distanceTo(hit);
      if (d < bd) (bd = d), (best = f);
    });
    if (!best) return;
    if (best !== lastCall) (lastCall = best), K.emote(best, "bang"), (best.mode = null), (best.rest = !1);
    best.tgt.set(T.MathUtils.clamp(hit.x, -B.x, B.x), T.MathUtils.clamp(hit.y, B.y0, B.y1), 0);
    best.boost = 1.5;
  }
  const mv = (e) => drag && tank && (ray(e), call());
  const up = () => {
    drag = 0;
    lastCall = null;
    removeEventListener("pointermove", mv);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
  };
  function down(e) {
    if (!tank || !crs.length || sale || (typeof aqEd !== "undefined" && aqEd) || tank.closest(".gdn")) return;
    if (e.target.closest("button,a,input,.aqstw")) return;
    rc.r = rc.r || new T.Raycaster();
    rc.n = rc.n || new T.Vector2();
    ray(e);
    const hs = rc.r.intersectObjects(hits, !1);
    if (hs.length) {
      e.stopPropagation();
      e.preventDefault();
      const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
      addEventListener("click", sw, { capture: !0, once: !0 });
      setTimeout(() => removeEventListener("click", sw, !0), 700);
      const f = hs[0].object.userData.c;
      f.tap();
      try {
        sfx(560 + (hs_(f.cid) % 9) * 70, 0.18);
        vib(10);
      } catch (x) {}
      return;
    }
    if (e.target.closest(".dc,.fx,.pl")) return;
    drag = 1;
    call();
    addEventListener("pointermove", mv);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  }
  const hs_ = (s) => (typeof hs === "function" ? hs(s) : 0);

  /* ---------- nourrissage 3D (le bouton Nourrir passe par aqFeed → aqFx) ---------- */
  A.vivant = (id) => !!(tank && A.anim[id]);
  A.nourrir = (ids, fed) => {
    const L = ids.map((id) => A.anim[id]).filter(Boolean);
    if (!L.length) return;
    L.forEach((f) => {
      f.lab = fed.includes(f.cid);
      if (f.lab) delete hung[f.cid], labs.querySelector('.a3hg[data-id="' + f.cid + '"]')?.remove();
    });
    if (calme()) return void L.forEach((f) => (K.emote(f, "heart"), f.lab && ((f.lab = 0), etiquette(f))));
    const cx = T.MathUtils.clamp(L.reduce((a, f) => a + f.pos.x, 0) / L.length, -B.x * 0.7, B.x * 0.7),
      n = Math.min(K.NN - K.food.length, 4 * L.length + 2);
    for (let i = 0; i < n; i++)
      K.food.push({ p: new V3(cx + rnd(-1.1, 1.1), B.y1 + rnd(0.5, 0.9), rnd(-1.6, 0.8)), v: rnd(0.22, 0.34), w: rnd(0, TAU), wait: i * 0.09 + rnd(0, 0.2), eat: 0, sol: 0 });
    L.forEach((f) => {
      f.mange = 1;
      f.faim = 3;
      f.mode = null;
      f.rest = !1;
    });
  };
  function foodUpd(dt) {
    const F = K.food, np = K.np;
    for (let i = F.length - 1; i >= 0; i--) {
      const n = F[i];
      if (n.wait > 0) {
        n.wait -= dt;
        continue;
      }
      if (n.eat || (n.sol += n.p.y <= B.sy + 0.12 ? dt : 0) > 7) {
        F.splice(i, 1);
        continue;
      }
      if (n.p.y > B.sy + 0.12) {
        n.p.y -= n.v * dt;
        n.p.x += Math.sin(Gt.value * 1.3 + n.w) * 0.12 * dt;
      }
    }
    np.fill(-99);
    F.forEach((n, i) => n.wait <= 0 && ((np[i * 3] = n.p.x), (np[i * 3 + 1] = n.p.y), (np[i * 3 + 2] = n.p.z)));
    K.nG.attributes.position.needsUpdate = !0;
    return F.length;
  }
  function emoUpd(dt) {
    for (let i = emos.length - 1; i >= 0; i--) {
      const e = emos[i];
      e.t += dt;
      const k = e.t / 1.9;
      e.sp.position.y += dt * 0.32;
      e.sp.position.x += e.dx * dt;
      e.sp.scale.setScalar(0.36 * Math.min(1, e.t * 5) * (1 + 0.12 * Math.sin(e.t * 9) * (1 - k)));
      e.sp.material.opacity = 1 - Math.max(0, (k - 0.6) / 0.4);
      if (k >= 1) SF.remove(e.sp), e.sp.material.dispose(), emos.splice(i, 1);
    }
  }

  /* ---------- boucle ---------- */
  function loop(now) {
    raf = 0;
    const t = document.getElementById("tank");
    if (!t) return void (tank = null);
    if (t !== tank) attach(t);
    raf = requestAnimationFrame(loop);
    if (document.hidden || t.closest(".gdn")) return void (last = 0);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    fr++;
    if (t.clientWidth !== W || t.clientHeight !== H) fit();
    if (fr % 15 === 0) {
      const s = !!t.querySelector("#aqstw");
      s !== sale && ((sale = s), t.classList.toggle("a3sale", s));
      lumiere();
    }
    Gt.value += dt;
    const anim = !calme();
    if (anim) {
      const g = Gt.value;
      cA.offset.x += dt * 0.012;
      cA.offset.y += dt * 0.007;
      cB.offset.x -= dt * 0.009;
      cB.offset.y += dt * 0.005;
      surfT.offset.x += dt * 0.01;
      surfT.offset.y -= dt * 0.006;
      rays.forEach((r) => ((r.m.material.opacity = 0.07 + 0.05 * Math.sin(g * 0.4 + r.ph)), (r.m.rotation.z = -0.22 + 0.04 * Math.sin(g * 0.15 + r.ph))));
      for (let i = 0; i < NM; i++) (mp[i * 3] += Math.sin(g * 0.3 + mph[i]) * 0.0025), (mp[i * 3 + 1] += Math.sin(g * 0.22 + mph[i] * 1.3) * 0.002);
      mG.attributes.position.needsUpdate = !0;
      moteM.opacity = 0.55 + 0.25 * Math.sin(g * 0.7);
      for (let i = 0; i < NB; i++) {
        const b = bv[i];
        bp[i * 3 + 1] += b.s * dt;
        bp[i * 3] += Math.sin(g * 2 + b.w) * 0.003;
        if (bp[i * 3 + 1] > B.sy + 7) (bp[i * 3 + 1] = B.sy + 0.1), (bp[i * 3] = rnd(-4, 4)), (bp[i * 3 + 2] = rnd(-4, 1)), (b.s = rnd(0.4, 0.9));
      }
      bG.attributes.position.needsUpdate = !0;
    }
    if (anim ? fr % 2 === 0 : dirtyB) RB.render(SB, C), (dirtyB = 0);
    /* devant : seulement s'il y a quelque chose à montrer */
    if (sale) return void (frontOn && (RF.clear(), (frontOn = 0)));
    crs.forEach((f) => f.update(dt));
    emoUpd(dt);
    const busy = K.burstUpd(dt) + foodUpd(dt);
    if (crs.length || emos.length || busy) {
      RF.render(SF, C);
      frontOn = 1;
      if (labs.firstChild)
        labs.querySelectorAll(".a3hg").forEach((s) => {
          const f = A.anim[s.dataset.id];
          if (!f) return;
          const [x, y] = proj(f.g.localToWorld(new V3(f.emo[0] * 0.4, f.emo[1] + 0.25, 0)));
          s.style.transform = `translate(${x.toFixed(1)}px,${(y - 8).toFixed(1)}px)`;
        });
    } else if (frontOn) RF.clear(), (frontOn = 0);
  }

  /* ---------- raccords avec l'aquarium existant ---------- */
  {
    const th = tankHTML;
    tankHTML = function () {
      let h = th.apply(this, arguments);
      for (const id in A.especes) h = h.replace(new RegExp('<div class="fx ([^"]*)" data-id="' + id + '"'), '<div class="fx x3 $1" data-id="' + id + '"');
      return h;
    };
    const as = aquaScreen;
    aquaScreen = function () {
      const r = as.apply(this, arguments);
      A.ouvrir();
      return r;
    };
    const ar = aquaRefresh;
    aquaRefresh = function () {
      const r = ar.apply(this, arguments);
      A.ok && start();
      return r;
    };
    const fx = aqFx;
    aqFx = function (e, t) {
      const d = (e || []).filter(A.vivant);
      if (d.length) {
        A.nourrir(d, (t || e).filter((id) => d.includes(id)));
        e = e.filter((id) => !d.includes(id));
        t = t && t.filter((id) => !d.includes(id));
        if (!e.length) return;
      }
      return fx.call(this, e, t);
    };
  }
  return A;
})();
