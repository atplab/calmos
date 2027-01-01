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
  let T, V3, K, RB, RF, C, SB, SF, BG, tank = null, cvB, cvF, tint, labs, fenL, raf = 0, last = 0, fr = 0;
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
  /* lum = lumières [ciel, soleil, contre-jour] (couleur c, intensité k × la valeur de base) ; mote = particules ;
     caus = reflets au sol ; glow = halo des animaux ; scint = sable qui scintille ; banc = bancs de poissons au loin ;
     font = fontaine au premier plan */
  const PAL = {
    noel: { c1: "#2c6d8c", c2: "#0c2742", s: "noel" },
    spatial: { s: "etoile" },
    lagon: { s: "lagon", ray: 0 },
    atlantide: { s: "atl", ray: 0, lum: { c: ["#cfeee6", "#eef6dc", "#8fd6cc"], k: [0.95, 0.95, 0.55] }, mote: "#d2f6e8", font: 1 },
    zen: { s: "zen", ray: 0, lum: { c: ["#fff4f0", "#fff0dc", "#f0ccd6"], k: [0.95, 1, 0.45] }, mote: "#ffffff" },
    abysses: { s: "abys", ray: 0, caus: 1.3, lum: { c: ["#6f97d8", "#9ab8ff", "#56f0da"], k: [0.6, 0.5, 1.2] }, mote: "#c8fff8", moteK: 1.6, glow: "#62f2e2" },
    recif: { s: "recif", ray: 0, lum: { c: ["#d6f6ff", "#fff2d8", "#94e2ff"], k: [1, 1.05, 0.5] }, mote: "#dafaff", banc: 1 },
    etoiles: { s: "etoile", ray: 0.3, caus: 0.35, lum: { c: ["#bdb4ff", "#f4e4ff", "#93a4ff"], k: [0.85, 0.85, 0.9] }, mote: "#fff0c0", moteK: 1.4, scint: 1 },
    mangrove: { s: "zen", ray: 0.7, lum: { c: ["#ffe0c4", "#ffe6b8", "#ff9f86"], k: [0.95, 1, 0.6] }, mote: "#ffe6b0", moteK: 1.3 },
    polaire: { c1: "#68b4e2", c2: "#154c80", s: "neige", ray: 1.1, lum: { c: ["#e8f6ff", "#f4fbff", "#aee2ff"], k: [1, 0.95, 0.55] }, mote: "#ffffff" },
  };
  const SAND = {
    def: { b: "#c6a675", d: "rgba(190,155,100,.55)", l: "rgba(245,228,190,.8)", h: "rgba(240,215,165,.4)", m: [0.62, 0.6, 0.6], k: 1 },
    neige: { b: "#dce9f2", d: "rgba(160,190,214,.5)", l: "rgba(255,255,255,.95)", h: "rgba(255,255,255,.45)", m: [0.8, 0.87, 0.96], k: 0.9 },
    noel: { b: "#dce9f2", d: "rgba(160,190,214,.5)", l: "rgba(255,255,255,.95)", h: "rgba(255,255,255,.45)", m: [0.74, 0.76, 0.8], k: 0.8, dots: ["#d94a4a", "#3f9e5a", "#e8c25a"] },
    lagon: { b: "#f1e6cd", d: "rgba(214,190,150,.45)", l: "rgba(255,255,255,.95)", h: "rgba(255,250,230,.55)", m: [0.9, 0.89, 0.85], k: 1.2, dots: ["#f4a9a0", "#ffffff", "#f3cf8f"], shells: 1 },
    atl: { b: "#e2dcc6", d: "rgba(170,160,130,.45)", l: "rgba(255,255,245,.9)", h: "rgba(245,240,220,.45)", m: [0.82, 0.84, 0.82], k: 1.1 },
    zen: { b: "#cfc9b6", d: "rgba(130,125,110,.45)", l: "rgba(250,248,236,.8)", h: "rgba(235,230,210,.4)", m: [0.8, 0.83, 0.78], k: 0.9 },
    abys: { b: "#2b3550", d: "rgba(10,16,34,.5)", l: "rgba(120,200,220,.5)", h: "rgba(80,140,180,.3)", m: [1.13, 1.13, 1.13], k: 0.4 },
    recif: { b: "#f4e2c2", d: "rgba(220,180,130,.45)", l: "rgba(255,255,250,.9)", h: "rgba(255,240,210,.5)", m: [0.92, 0.9, 0.85], k: 1.25 },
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
      /* lagon : petits coquillages en éventail et éclats de corail (loin des bords : pas de raccord à faire) */
      if (S.shells)
        for (let i = 0; i < 9; i++) {
          const x = 24 + Math.random() * (w - 48), y = 24 + Math.random() * (h - 48), sz = 5 + Math.random() * 4, a = Math.random() * 6.28;
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.fillStyle = ["#fbe3d6", "#f6c6b4", "#fff4e4"][i % 3];
          g.beginPath();
          g.moveTo(0, sz * 0.5);
          g.arc(0, sz * 0.5, sz, -Math.PI * 0.85, -Math.PI * 0.15);
          g.closePath();
          g.fill();
          g.strokeStyle = "rgba(200,150,130,.55)";
          g.lineWidth = 0.7;
          for (let k = -2; k <= 2; k++) {
            const t = -Math.PI / 2 + k * 0.26;
            g.beginPath();
            g.moveTo(0, sz * 0.5);
            g.lineTo(Math.cos(t) * sz * 0.95, sz * 0.5 + Math.sin(t) * sz * 0.95);
            g.stroke();
          }
          g.restore();
        }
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
  const rgb = (c) => [c.r * 255, c.g * 255, c.b * 255];
  function canTex(c) {
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = Math.min(4, RB.capabilities.getMaxAnisotropy());
    return t;
  }
  function tuileTex(c) {
    const t = canTex(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(9.33, 4.5);
    t.offset.set(0.37, 0.21);
    return t;
  }
  /* décor de fond peint du thème (fonds-3d.js) : plans lointains, massifs des côtés, sol détaillé, rochers 3D, soleil */
  let fondNuit = [];
  function fondTheme(F) {
    if (fondG) {
      BG.remove(fondG);
      fondG.traverse((o) => {
        if (o.material) o.material.map && o.material.map.dispose(), o.material.dispose();
        o.geometry && o.geometry.dispose();
      });
    }
    fondG = null;
    grotte = null;
    ecran = null;
    fondCotes = [];
    fondLoin = [];
    fondNuit = [];
    farMe.forEach((m) => (m.visible = !F));
    surf && (surf.visible = !(F && (F.grotte || F.ecran))); /* une caverne : pas de surface de l'eau, pas de rayons ; décors d'écran : la leur est peinte */
    if (!F) return;
    fondG = new T.Group();
    BG.add(fondG);
    if (F.grotte) grotte = { F: F.grotte, G: null, asp: 0, M: [] }; /* peinte par placeGrotte, une fois l'écran mesuré */
    if (F.ecran) ecran = { D: F.ecran, G: null, asp: 0, M: [], n: -1 }; /* idem, placeEcran */
    const plan = (c, w, h, ordre, o = {}) => {
      const m = new T.MeshBasicMaterial({ map: canTex(c), transparent: !0, depthWrite: !1, fog: !1, side: T.DoubleSide, ...o }),
        me = new T.Mesh(new T.PlaneGeometry(w, h).translate(0, h / 2, 0), m);
      me.renderOrder = ordre;
      fondG.add(me);
      return me;
    };
    /* le sol peint (F.sol, en unités de toile) est posé juste sous le sable : le bord bas de la toile reste caché */
    const pied = (k) => -2.55 - (F.sol || 0) * k;
    F.plans.forEach((P) => {
      const k = P.k || 1, w = P.w * k, me = plan(P.c, w, P.h * k, P.ordre), g = me.geometry;
      me.position.set(0, pied(k), P.z);
      /* suite de la toile à droite, en miroir autour de 96 % de sa largeur (bords raccordés) : vue seulement au coin jardin */
      for (const i of [1, 3]) g.attributes.position.setX(i, w * 0.46), g.attributes.uv.setX(i, 0.96);
      const mi = me.clone();
      mi.scale.x = -1;
      mi.position.x = w * 0.92;
      fondG.add(mi);
      fondLoin.push([me, 0], [mi, w * 0.92]);
      /* plan.nuit : un autre dessin au même endroit, en fondu avec le premier quand la nuit tombe (lune de la Mangrove) */
      if (P.nuit) {
        const mn = plan(P.nuit, w, P.h * k, P.ordre + 0.1);
        mn.position.copy(me.position);
        mn.visible = !1;
        fondLoin.push([mn, 0]);
        fondNuit.push([me.material, mn]);
      }
    });
    (F.cotes || []).forEach((c, i) => {
      const me = plan(c, 4, 3.4, -2);
      me.position.set(0, pied(1), F.cz - i * 0.35);
      me.userData.cote = i ? 1 : -1;
      me.userData.sol = F.sol || 0;
      fondCotes.push(me);
    });
    if (F.macro) {
      const g = new T.PlaneGeometry(28, 30, 56, 60), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, dune(p.getX(i), -p.getY(i) - 8));
      const me = new T.Mesh(g, new T.MeshBasicMaterial({ map: canTex(F.macro), transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      me.rotation.x = -Math.PI / 2;
      me.position.set(0, -2.44, -8);
      me.renderOrder = -10; /* avant les plans peints (qui n'écrivent pas la profondeur) */
      fondG.add(me);
    }
    (F.roches || []).forEach(([x, z, k, col], i) => {
      const g = new T.SphereGeometry(1, 22, 14), p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const vx = p.getX(j), vy = p.getY(j), vz = p.getZ(j),
          n = 1 + 0.16 * Math.sin(vx * 3.1 + i) * Math.cos(vz * 2.7 + i * 2) + 0.08 * Math.sin(vy * 5.3 + vx * 2 + i * 3);
        p.setXYZ(j, vx * n, Math.max(-0.35, vy * n), vz * n);
      }
      g.computeVertexNormals();
      /* couleurs par sommet : dessus clair, dessous dans l'ombre, taches d'algues et de corail encroûtant */
      const base = new T.Color(col).convertSRGBToLinear(), nn = g.attributes.normal, cols = new Float32Array(p.count * 3),
        haut = base.clone().lerp(new T.Color(1, 0.98, 0.92), 0.35), bas = base.clone().multiplyScalar(0.55),
        algue = new T.Color("#7fae86").convertSRGBToLinear(), rose = new T.Color("#e2a2b4").convertSRGBToLinear();
      for (let j = 0; j < p.count; j++) {
        const ny = nn.getY(j), c = ny > 0 ? base.clone().lerp(haut, ny) : base.clone().lerp(bas, -ny),
          t = Math.sin(p.getX(j) * 4.1 + i) * Math.sin(p.getZ(j) * 3.7 + i * 2) * Math.sin(p.getY(j) * 2.3);
        if (ny > 0.35 && t > 0.25) c.lerp(algue, 0.55);
        else if (t < -0.42) c.lerp(rose, 0.5);
        cols.set([c.r, c.g, c.b], j * 3);
      }
      g.setAttribute("color", new T.BufferAttribute(cols, 3));
      const me = new T.Mesh(g, new T.MeshToonMaterial({ gradientMap: GMt, vertexColors: !0 }));
      me.scale.set(k * 1.25, k * 0.72, k * 0.95);
      me.rotation.y = i * 1.3;
      me.position.set(x, -2.45 + dune(x, z) + k * 0.12, z);
      fondG.add(me);
    });
    if (F.soleil) {
      const st = tex(256, 256, (g, w, h) => {
        const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        q.addColorStop(0, "rgba(255,252,225,.9)");
        q.addColorStop(0.25, "rgba(255,248,215,.45)");
        q.addColorStop(1, "rgba(255,248,215,0)");
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
      });
      const me = new T.Mesh(new T.PlaneGeometry(26, 14), new T.MeshBasicMaterial({ map: st, transparent: !0, depthWrite: !1, fog: !1, blending: T.AdditiveBlending, opacity: 0.55 }));
      me.position.set(2.2, 10.5, -21.5);
      me.renderOrder = -5;
      fondG.add(me);
    }
    placeCotes();
  }
  /* Grotte abyssale (fonds-grotte.js) : chaque plan est peint en unités d'écran, puis posé à sa profondeur pour se superposer
     exactement à l'écran au repos (at = point du monde vu en (x, y) à la profondeur z). Repeint seulement si le format de l'écran
     change, jamais quand le clavier s'ouvre. */
  let grotte = null;
  /* couleur lue sans le noir des pixels vides voisins : pas de liseré sombre au bord des roches */
  const bordNet = (s) =>
    (s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      "vec4 px = texture2D( map, vUv ); vec3 k = px.rgb / max( px.a, 0.004 ); diffuseColor *= vec4( k * ( k * ( k * 0.305306011 + 0.682171111 ) + 0.012522878 ), px.a );",
    ));
  const clavier = () => /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "");
  function placeGrotte(at) {
    const R = grotte, asp = W / H;
    if (!R || (R.G && (Math.abs(asp / R.asp - 1) < 0.03 || (W === R.W && (clavier() || Math.abs(asp / R.asp - 1) < 0.12))))) return;
    if (R.G) {
      fondG.remove(R.G);
      R.G.traverse((o) => o.material && (o.material.map && o.material.map.dispose(), o.material.dispose(), o.geometry.dispose()));
      fondLoin = [];
    }
    const G = (R.G = new T.Group()), by = BG.position.y, pt = (x, y, z) => at(x * 2 - 1, 1 - y * 2, z),
      sol = (z) => (1 - new V3(0, B.sy, z).project(C).y) / 2,
      /* bord du sable à l'écran, devant un plan posé à z0 : le plus haut des creux et des bosses entre lui et nous */
      dos = (x, z0) => {
        let y = 1;
        for (let z = z0; z < Math.min(z0 + 12, 0); z += 0.6) y = Math.min(y, (1 - new V3(0, B.sy + dune(pt(x, 0.5, z).x, z), z).project(C).y) / 2);
        return y;
      },
      D = R.F.peindre(asp, sol, Math.min(1.25, window.devicePixelRatio || 1) * Math.min(1, H / 783), 1, dos);
    Object.assign(R, { asp, W, M: [] });
    D.plans.forEach((P, i) => {
      const { nx, ny, plein } = P, v = [], uv = [], ix = []; /* les cases vides (l'ouverture) ne sont pas dessinées : bien moins de pixels à remplir */
      for (let y = 0; y <= ny; y++)
        for (let x = 0; x <= nx; x++) {
          const p = pt(P.x0 + ((P.x1 - P.x0) * x) / nx, P.y0 + ((P.y1 - P.y0) * y) / ny, P.z);
          v.push(p.x, p.y - by, p.z);
          uv.push(x / nx, 1 - y / ny);
          if (x < nx && y < ny && plein(x, y)) {
            const k = y * (nx + 1) + x;
            ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
          }
        }
      const geo = new T.BufferGeometry(), t = canTex(P.c);
      t.generateMipmaps = !1;
      t.minFilter = T.LinearFilter;
      t.encoding = T.LinearEncoding; /* décodée dans bordNet */
      t.premultiplyAlpha = !0;
      geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(ix);
      const me = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, transparent: !0, depthWrite: !1, depthTest: !i, fog: !1, side: T.DoubleSide })); /* l'eau du dehors reste derrière le sol */
      me.material.onBeforeCompile = bordNet;
      me.renderOrder = -20 + i;
      me.frustumCulled = !1;
      G.add(me);
      fondLoin.push([me, 0, 1]);
      R.M.push([me.material, new T.Color(...P.teinte)]);
    });
    /* lumière de l'ouverture posée sur le sol */
    const tl = tex(64, 64, (g) => {
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        [[0, 0.8], [0.3, 0.5], [0.6, 0.16], [1, 0]].forEach(([p, k]) => r.addColorStop(p, `rgba(255,255,255,${k})`));
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
      }),
      flaque = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tl, color: new T.Color(R.F.eau), transparent: !0, depthWrite: !1, depthTest: !1, fog: !1, blending: T.AdditiveBlending, opacity: 0.3 })),
      fc = pt(D.lumiere[0], sol(-9.5), -9.5);
    flaque.rotation.x = -Math.PI / 2;
    flaque.scale.set(Math.min(11, U.w * 1.1), 9, 1);
    flaque.position.set(fc.x, B.sy - by + 0.05, -9.5);
    flaque.renderOrder = -21;
    G.add(flaque);
    fondLoin.push([flaque, fc.x, 1]);
    R.M.push([flaque.material, new T.Color(0.3, 0.32, 0.8)]);
    /* petites vies lumineuses : des points, plus vifs la nuit ; le plancton n'apparaît que la nuit */
    [0, 1].forEach((nuit) => {
      const L = D.lueurs.filter((l) => l[5] === nuit), pos = [], col = [], c = new T.Color();
      L.forEach(([x, y, z, s, h]) => {
        const p = pt(x, y, z);
        pos.push(p.x, p.y - by, p.z);
        c.set(h);
        const k = 0.45 + s * 0.4;
        col.push(c.r * k, c.g * k, c.b * k);
      });
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      const m = new T.PointsMaterial({
          size: nuit ? 0.34 : 0.5,
          map: tex(64, 64, (g) => {
            const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            [[0, 1], [0.09, 1], [0.15, 0.55], [0.32, 0.24], [0.62, 0.08], [1, 0]].forEach(([p, k]) => r.addColorStop(p, `rgba(255,255,255,${k})`));
            g.fillStyle = r;
            g.fillRect(0, 0, 64, 64);
          }),
          vertexColors: !0, transparent: !0, depthWrite: !1, fog: !1, blending: T.AdditiveBlending,
        }),
        me = new T.Points(geo, m);
      me.renderOrder = -14;
      me.frustumCulled = !1;
      G.add(me);
      fondLoin.push([me, 0, 1]);
      R.M.push([m, null, nuit ? 0 : 0.62, nuit ? 0.8 : 1, me]);
    });
    fondG.add(G);
    decC = 1e9; /* calerCote les replacera */
    jour = -1;
    nuitB && lumiere(); /* repeinte la nuit (écran tourné) : tout de suite à la bonne teinte */
  }
  /* Lagon, Atlantide, Grand récif (fonds-ecran.js) : même pose que la grotte, mais deux peintures par plan, jour et nuit, mélangées
     dans le shader (nuit : 0 à 1). La seconde n'est peinte que lorsqu'elle sert : d'un coup si on bascule, sinon un plan à la fois. */
  let ecran = null;
  const melange = (m, P) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, P.u);
      s.fragmentShader =
        "uniform sampler2D carteN; uniform float nuit;\n" +
        s.fragmentShader.replace(
          "#include <map_fragment>",
          "vec4 px = nuit <= 0.0 ? texture2D( map, vUv ) : nuit >= 1.0 ? texture2D( carteN, vUv ) : mix( texture2D( map, vUv ), texture2D( carteN, vUv ), nuit ); vec3 k = px.rgb / max( px.a, 0.004 ); diffuseColor *= vec4( k * ( k * ( k * 0.305306011 + 0.682171111 ) + 0.012522878 ), px.a );",
        );
    };
    m.customProgramCacheKey = () => "ecran";
  };
  const EX = 12, EY = 20; /* cases d'une toile : les vides ne sont pas dessinées */
  function peintEcran(P, N) {
    if (P.t[N]) return;
    const c = P.D.peint(N), t = (P.t[N] = canTex(c)), e = 4, h = document.createElement("canvas");
    t.generateMipmaps = !1;
    t.minFilter = T.LinearFilter;
    t.encoding = T.LinearEncoding; /* décodée dans le shader */
    t.premultiplyAlpha = !0;
    N ? (P.u.carteN.value = t) : ((P.m.map = t), (P.m.needsUpdate = !0));
    P.t[1 - N] || (N ? ((P.m.map = t), (P.m.needsUpdate = !0)) : (P.u.carteN.value = t));
    h.width = EX * e;
    h.height = EY * e;
    const g = h.getContext("2d", { willReadFrequently: !0 });
    g.drawImage(c, 0, 0, h.width, h.height);
    const A = g.getImageData(0, 0, h.width, h.height).data, ix = [];
    for (let y = 0; y < EY; y++)
      for (let x = 0; x < EX; x++) {
        const k = y * EX + x;
        for (let j = Math.max(0, y * e - 1); !P.pl[k] && j < Math.min(h.height, (y + 1) * e + 1); j++)
          for (let i = Math.max(0, x * e - 1); i < Math.min(h.width, (x + 1) * e + 1); i++) if (A[(j * h.width + i) * 4 + 3]) P.pl[k] = 1;
        const a = y * (EX + 1) + x;
        P.pl[k] && ix.push(a, a + EX + 1, a + 1, a + 1, a + EX + 1, a + EX + 2);
      }
    P.geo.setIndex(ix);
  }
  function nuitEcran(n) {
    const R = ecran, manque = (N) => R.M.filter((P) => !P.t[N]), tout = R.n < 0 || Math.abs(n - R.n) > 0.4;
    for (const N of [0, 1]) {
      if (N ? !(n > 0) : !(n < 1)) continue;
      const L = manque(N);
      if (!L.length) continue;
      if (avance) return void (R.n = -1); /* préparé d'avance : un plan par étape, voir preparer() */
      if (tout) L.forEach((P) => peintEcran(P, N));
      else {
        /* la nuit tombe doucement : on attend que tous les plans soient peints */
        R.att || (R.att = setTimeout(() => {
          R.att = 0;
          if (ecran !== R) return;
          peintEcran(L[0], N);
          jour = -1;
        }, 180));
        return;
      }
    }
    R.n = n;
    R.M.forEach((P) => (P.u.nuit.value = n));
    R.vie && R.vie(0, n);
    SB.fog.color.set(R.D.brume).lerp(new T.Color(R.D.brumeNuit), n);
  }
  /* branches qui se balancent : les coins des cases bougent, la peinture suit (fonds-ecran.js, O.plan … bouge) */
  function balance(P, pt) {
    const { x0, x1, y0, y1, z, bouge } = P.D, a = P.geo.attributes.position, v = a.array, v0 = v.slice(), L = [], e = 0.01;
    for (let y = 0, i = 0; y <= EY; y++)
      for (let x = 0; x <= EX; x++, i += 3) {
        const X = x0 + ((x1 - x0) * x) / EX, Y = y0 + ((y1 - y0) * y) / EY, m = bouge(X, Y);
        if (!m[0] && !m[2]) continue;
        const o = pt(X, Y, z), dx = pt(X + e, Y, z).sub(o), dy = pt(X, Y + e, z).sub(o);
        L.push([i, m, dx.x / e, dy.x / e, dy.y / e]);
      }
    return (ph) => {
      L.forEach(([i, m, xx, yx, yy]) => {
        const X = m[0] * Math.sin(m[4] * ph + m[1]), Y = m[2] * Math.sin(m[4] * ph + m[3]);
        v[i] = v0[i] + X * xx + Y * yx;
        v[i + 1] = v0[i + 1] + Y * yy;
      });
      a.needsUpdate = !0;
    };
  }
  /* petites images qui bougent (pétales, ronds dans l'eau, reflets) : une seule géométrie, un seul dessin. Placées comme les plans :
     (x, y) en unités de l'écran au repos, à la profondeur z ; la vue peut ensuite se déplacer */
  function vieEcran(V, by, sol, G) {
    const Q = AQECRAN.cadre(W / H), n = V.n, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Float32Array(n * 16), ix = [], geo = new T.BufferGeometry(),
      o = C.position.clone(), f = C.getWorldDirection(new V3()), h = new V3().setFromMatrixColumn(C.matrixWorld, 1), t = Math.tan((C.fov * Math.PI) / 360),
      te = V.teinte.map((c) => new T.Color(c).convertSRGBToLinear()), c = new T.Color(), pas = V.creer({ ...Q, sol: (z) => sol(z) * Q.H });
    for (let i = 0; i < n; i++) ix.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 2, 4 * i + 1, 4 * i + 3);
    geo.setIndex(ix);
    [["position", pos, 3], ["uv", uv, 2], ["color", col, 4]].forEach(([k, a, m]) => geo.setAttribute(k, new T.BufferAttribute(a, m).setUsage(T.DynamicDrawUsage)));
    const pose = (i, im, x, y, z, w, l, rx, ry, rz, al) => {
      const ny = 1 - (2 * y) / Q.H, k = (z - o.z) / (f.z + ny * t * h.z), X = o.x + ((2 * (x + Q.ex)) / Q.LG - 1) * t * C.aspect * k, Y = o.y + (f.y + ny * t * h.y) * k - by, e = (t * k) / Q.H,
        cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
      for (let j = 0; j < 4; j++) {
        const a = (j & 1 ? 1 : -1) * w * e, b = (j & 2 ? 1 : -1) * l * e, x1 = a * cz - b * sz, y1 = a * sz + b * cz, p = (4 * i + j) * 3, q = (4 * i + j) * 4;
        pos[p] = X + x1 * cy;
        pos[p + 1] = Y + y1 * cx + x1 * sy * sx;
        pos[p + 2] = z + y1 * sx - x1 * sy * cx;
        uv[(4 * i + j) * 2] = (im + (j & 1)) / 8;
        uv[(4 * i + j) * 2 + 1] = j & 2 ? 1 : 0;
        col[q] = c.r;
        col[q + 1] = c.g;
        col[q + 2] = c.b;
        col[q + 3] = al;
      }
    };
    const map = tex(512, 64, V.images), m = new T.MeshBasicMaterial({ map, vertexColors: !0, transparent: !0, depthWrite: !1, depthTest: !1, fog: !1, side: T.DoubleSide }), me = new T.Mesh(geo, m);
    me.renderOrder = -10;
    me.frustumCulled = !1;
    G.add(me);
    fondLoin.push([me, 0, 1]);
    const vie = (dt, nuit) => {
      c.copy(te[0]).lerp(te[1], nuit);
      pas(dt, nuit, pose);
      ["position", "uv", "color"].forEach((k) => (geo.attributes[k].needsUpdate = !0));
    };
    vie.fin = () => (geo.dispose(), m.dispose(), map.dispose());
    return vie;
  }
  /* appelé avant chaque image du fond, sauf en mode calme */
  function bougeEcran(dt) {
    const R = ecran, n = Math.max(0, R.n), B = R.D.balance;
    if (R.bal.length) (R.ph += (TAU * dt) / (B[0] + (B[1] - B[0]) * n)), R.bal.forEach((f) => f(R.ph));
    R.vie && R.vie(dt, n);
  }
  function placeEcran(at) {
    const R = ecran, asp = W / H;
    if (!R || (R.G && (Math.abs(asp / R.asp - 1) < 0.03 || (W === R.W && (clavier() || Math.abs(asp / R.asp - 1) < 0.12))))) return;
    if (R.G) {
      fondG.remove(R.G);
      R.M.forEach((P) => (P.t.forEach((t) => t && t.dispose()), P.m.dispose(), P.geo.dispose()));
      R.vie && R.vie.fin();
      fondLoin = [];
    }
    const G = (R.G = new T.Group()), by = BG.position.y, pt = (x, y, z) => at(x * 2 - 1, 1 - y * 2, z),
      sol = (z) => (1 - new V3(0, B.sy, z).project(C).y) / 2,
      /* bord du sable à l'écran, devant un plan posé à z0 : le plus haut des creux et des bosses entre lui et nous */
      dos = (x, z0) => {
        let y = 1;
        for (let z = z0; z < Math.min(z0 + 12, 0); z += 0.6) y = Math.min(y, (1 - new V3(0, B.sy + dune(pt(x, 0.5, z).x, z), z).project(C).y) / 2);
        return y;
      },
      net = Math.min(asp > 0.9 ? 1.3 : 1.8, window.devicePixelRatio || 1) * Math.min(1, H / 783) * Math.min(1, 2400 / (H * asp * 1.6)),
      tl = (window.AQVUE && AQVUE.taille()) || [1, 1];
    Object.assign(R, { asp, W, n: -1, bal: [], ph: R.ph || 0, vie: null });
    R.M = AQECRAN.preparer(R.D, asp, sol, net, Math.min(1, 0.35 + (tl[0] - 1) * 1.7), dos, [(tl[0] - 1) / 2 + 0.03, tl[1] - 1 + 0.03]).map((D, i) => {
      const v = [], uv = [], geo = new T.BufferGeometry(), P = { D, geo, t: [null, null], pl: [], u: { carteN: { value: null }, nuit: { value: 0 } } };
      for (let y = 0; y <= EY; y++)
        for (let x = 0; x <= EX; x++) {
          const p = pt(D.x0 + ((D.x1 - D.x0) * x) / EX, D.y0 + ((D.y1 - D.y0) * y) / EY, D.z);
          v.push(p.x, p.y - by, p.z);
          uv.push(x / EX, 1 - y / EY);
        }
      geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      P.m = new T.MeshBasicMaterial({ transparent: !0, depthWrite: !1, depthTest: !i, fog: !1, side: T.DoubleSide });
      melange(P.m, P);
      const me = new T.Mesh(geo, P.m);
      me.renderOrder = -20 + i;
      me.frustumCulled = !1;
      G.add(me);
      fondLoin.push([me, 0, 1]);
      D.bouge && R.bal.push(balance(P, pt));
      return P;
    });
    R.vie = R.D.vie ? vieEcran(R.D.vie, by, sol, G) : null;
    fondG.add(G);
    decC = 1e9;
    jour = -1;
    nuitB && lumiere();
  }
  /* massifs des côtés calés sur les bords de l'écran (leur masse peinte est du côté extérieur) */
  function placeCotes() {
    if (!fondCotes.length || !W) return;
    decC = 0;
    fondCotes.forEach((me) => {
      const s = me.userData.cote, z = me.position.z, d = new V3(s, -0.6, 0.5).unproject(C).sub(C.position).normalize(),
        t = (z - C.position.z) / d.z, xb = C.position.x + d.x * t,
        k = Math.max(0.42, Math.min(1.25, Math.abs(xb) * 0.11)); /* étroit en portrait, plein en paysage */
      me.scale.set(s > 0 ? -k : k, k, k);
      me.position.y = -2.55 - (me.userData.sol || 0) * k;
      me.position.x = xb + s * 0.3 * k - s * 2 * k;
    });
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
    const f1 = Lp(fog, top, 0.22), f2 = Lp(fog, top, 0.34); /* reliefs lointains : un peu plus clairs que la brume (v1672) */
    [f1, f2].forEach((c, i) => {
      const m = farM[i];
      m.map && m.map.dispose();
      m.map = farTex(css(c), rgba(Lp(top, wh, 0.2), 0.38));
      m.needsUpdate = true;
    });
    sandM.map && sandM.map.dispose();
    const F = window.AQFOND && AQFOND[id] ? AQFOND[id]({ eau: rgb(fog), haut: rgb(top), bas: rgb(c2) }) : null;
    sandM.map = F && F.tuile ? tuileTex(F.tuile) : sandTex(S);
    fondTheme(F);
    [SB.fog, SF.fog].forEach((f) => (f.userData = { b: F && F.brouillard ? F.brouillard : [8, 26] }));
    brouillard();
    sandM.color.setRGB(S.m[0], S.m[1], S.m[2]).multiplyScalar(0.84); /* sable moins éblouissant (v2009, demandé) */
    sandM.needsUpdate = true;
    causM.forEach((m, i) => (m.opacity = [0.066, 0.044][i] * S.k * (P.caus == null ? 1 : P.caus)));
    rayK = P.ray == null ? 1 : P.ray;
    rays.forEach((r) => (r.m.visible = rayK > 0));
    lumTheme(P.lum);
    moteM.color.set(P.mote || 0xc4f4ff);
    moteK = P.moteK || 1;
    glowC = P.glow || null;
    halos();
    scintTheme(!!P.scint);
    bancTheme(!!P.banc);
    fontTheme(!!P.font);
    /* couleurs du jour, à partir desquelles lumiere() teinte la nuit */
    nuitB = { s: sandM.color.clone(), c: causM.map((m) => m.opacity), m: moteM.color.clone() };
    jour = -1;
    dirtyB = 1;
  }
  /* ---------- particularités des thèmes ---------- */
  const LUM0 = ["#d6f2ff", "#fff4e2", "#9fdcff"];
  let lightsB = [], lightsF0 = [], jour = -1, nuitB = null, voileN = null, luneN = null, moteK = 1, glowC = null, haloT = null, haloL = [], scintP = [], bancs = [], font = null, fontT = 0;
  function lumTheme(L) {
    const c = (k) => (L && L.c ? L.c[k] : LUM0[k]), q = (k) => (L && L.k ? L.k[k] : 1);
    lightsB.forEach(([l, i], k) => (l.color.set(c(k)), (l.intensity = i * q(k))));
    lightsF = lightsF0.map(([l, i], k) => (l.color.set(c(k)), (l.userData.jour = l.color.clone()), [l, i * q(k)]));
    jour = -1;
  }
  /* grotte abyssale : chaque animal brille doucement (halo qui le suit) */
  function halos(garder) {
    haloL = haloL.filter((h) => {
      if (garder && garder(h)) return !0;
      SF.remove(h.sp);
      h.sp.material.dispose();
      h.f.halo = null;
      return !1;
    });
  }
  function haloUpd() {
    if (haloL.length) halos((h) => glowC && crs.includes(h.f));
    if (!glowC) return;
    haloT =
      haloT ||
      tex(64, 64, (g) => {
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "rgba(255,255,255,.75)");
        r.addColorStop(0.35, "rgba(255,255,255,.28)");
        r.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
      });
    const g = Gt.value;
    crs.forEach((f, i) => {
      if (!f.halo) {
        f.halo = new T.Sprite(new T.SpriteMaterial({ map: haloT, color: new T.Color(glowC), transparent: !0, depthWrite: !1, blending: T.AdditiveBlending, opacity: 0.5 }));
        f.halo.renderOrder = -2;
        SF.add(f.halo);
        haloL.push({ f, sp: f.halo });
      }
      f.halo.position.copy(f.pos);
      f.halo.scale.setScalar(1.25 * (f.sz || 1));
      f.halo.material.opacity = calme() ? 0.42 : 0.36 + 0.12 * Math.sin(g * 1.3 + i * 1.7);
    });
  }
  /* aquarium des étoiles : poussière d'étoile qui scintille sur le sable */
  function scintTheme(on) {
    scintP.forEach((p) => (BG.remove(p), p.geometry.dispose(), p.material.dispose()));
    scintP = [];
    if (!on) return;
    const st = tex(32, 32, (g) => {
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.25, "rgba(255,246,214,.7)");
      r.addColorStop(1, "rgba(255,240,200,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 32, 32);
      g.fillStyle = "rgba(255,255,255,.9)";
      g.fillRect(15, 3, 2, 26);
      g.fillRect(3, 15, 26, 2);
    });
    for (let k = 0; k < 2; k++) {
      const n = 160, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const x = rnd(-15, 15), z = rnd(-15, 3);
        p.set([x, -2.43 + dune(x, z) + 0.03, z], i * 3);
      }
      const ge = new T.BufferGeometry();
      ge.setAttribute("position", new T.BufferAttribute(p, 3));
      const me = new T.Points(ge, new T.PointsMaterial({ size: 0.11, map: st, transparent: !0, depthWrite: !1, blending: T.AdditiveBlending, opacity: 0.6, color: k ? 0xfff0c8 : 0xd8d0ff }));
      me.userData.ph = k * Math.PI;
      BG.add(me);
      scintP.push(me);
    }
  }
  /* grand récif : bancs de petits poissons au loin (silhouettes douces) */
  function bancTheme(on) {
    bancs.forEach((b) => (SB.remove(b.g), b.g.children.forEach((m) => m.material.dispose())));
    bancs = [];
    if (!on) return;
    const pt = tex(64, 32, (g) => {
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(58, 16);
      g.quadraticCurveTo(44, 3, 20, 10);
      g.lineTo(6, 3);
      g.lineTo(11, 16);
      g.lineTo(6, 29);
      g.lineTo(20, 22);
      g.quadraticCurveTo(44, 29, 58, 16);
      g.fill();
    });
    const geo = new T.PlaneGeometry(0.46, 0.23);
    [["#ffe08a", -10.5, 0.9, 22, 0.05], ["#a9e9ff", -12.5, 2.3, 26, 0.04], ["#ffb3a8", -9, 3.4, 16, 0.065]].forEach(([c, z, y, n, w], j) => {
      const g = new T.Group(), col = new T.Color(c).lerp(new T.Color("#7fcfe6"), 0.35), L = [];
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: pt, color: col, transparent: !0, depthWrite: !1, opacity: 0.92, fog: !1 }));
        const o = [rnd(-1.1, 1.1), rnd(-0.45, 0.45), rnd(-0.5, 0.5)];
        m.position.set(...o);
        m.scale.setScalar(rnd(0.75, 1.15));
        g.add(m);
        L.push({ m, o, ph: rnd(0, TAU) });
      }
      SB.add(g);
      bancs.push({ g, L, z, y, w, ph: j * 2.1, d: 1 });
    });
  }
  function bancUpd(g) {
    bancs.forEach((b) => {
      const A = B.x * 0.85 + 1, t = g * b.w + b.ph, x = A * Math.sin(t), vx = Math.cos(t), y = B.sy + b.y + 0.5 * Math.sin(t * 2.3), d = vx >= 0 ? 1 : -1;
      b.g.position.set(x, y, b.z);
      b.L.forEach((f) => {
        f.m.position.set(f.o[0] + 0.12 * Math.sin(g * 1.1 + f.ph), f.o[1] + 0.08 * Math.sin(g * 1.7 + f.ph), f.o[2]);
        f.m.scale.x = Math.abs(f.m.scale.y) * d * (1 + 0.06 * Math.sin(g * 9 + f.ph));
      });
    });
  }
  /* Atlantide : fontaine de marbre au premier plan (fontaine.js), à la place de la grande arche. Dessinée avec le fond, donc
     DERRIÈRE toutes les décorations : elle n'en cache aucune. Deux images superposées, jour et nuit (nuit : fondu, voir lumiere) */
  function fontTheme(on) {
    if (font) [font.j, font.n].forEach((m) => (SB.remove(m), m.material.map.dispose(), m.material.dispose()));
    font && font.j.geometry.dispose();
    font = null;
    if (!on || !window.AQFONTAINE) return;
    const geo = new T.PlaneGeometry(3.5, 3.5).translate(0, 1.75, 0),
      mk = (nuit) => {
        const t = tex(512, 512, (g, w, h) => AQFONTAINE(g, w, h, nuit)),
          m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: t, transparent: !0, depthWrite: !1, opacity: nuit ? 0 : 1 }));
        SB.add(m);
        return m;
      };
    font = { j: mk(0), n: mk(1), z: -1.7 };
    jour = -1;
    placeFont(1);
  }
  function placeFont(neuf) {
    if (!font) return;
    font.x = Math.min(B.x - 1.6, 1.1);
    font.y = B.sy - 0.12;
    font.j.position.set(font.x, font.y, font.z);
    font.n.position.set(font.x, font.y, font.z + 0.002);
    /* une bulle du fond sur cinq sort du bouton d'or (jet) */
    if (neuf) for (let i = 0; i < NB; i += 5) jet(i, rnd(0, 4.5));
  }
  const jet = (i, d) => ((bp[i * 3] = font.x + rnd(-0.05, 0.05)), (bp[i * 3 + 1] = font.y + 2.1 + d), (bp[i * 3 + 2] = font.z + 0.05));
  /* de temps en temps, un poisson libre vient nager dans les bulles, au-dessus et devant la fontaine */
  function fontUpd(dt) {
    if (!font || (fontT -= dt) > 0) return;
    fontT = rnd(7, 12);
    const L = crs.filter((f) => !f.suit && !f.vis && !f.mange && !(f.pause > 0) && !(f.busy > 0) && !f.mode && f.tgt && Math.abs(f.pos.x - font.x) < 3.2);
    if (!L.length) return;
    const f = L[Math.floor(Math.random() * L.length)];
    f.tgt.set(font.x + rnd(-0.5, 0.5), B.sy + rnd(2, 3.2), font.z + rnd(0.6, 1.4));
    f.bt = rnd(7, 10);
  }

  /* ---------- scène ---------- */
  let GMt, SG, farMe = [], fondG = null, fondCotes = [], rayK = 1, cA, cB, surfT, rays = [], NB = 90, bp, bv, bG, NM = 140, mp, mph, mG, moteM, surf, lightsF = [];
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
    /* calque « fenêtre » : ce qui est collé à la vitre (ondes, cartes, gains) suit l'écran, pas le bassin agrandi */
    fenL = document.createElement("div");
    fenL.className = "a3fen";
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
    lightsB = lights(SB).map((l) => [l, l.intensity]);
    lightsF0 = lightsF = lights(SF).map((l) => [l, l.intensity]);
    const GM = (() => {
      const t = new T.DataTexture(new Uint8Array([110, 110, 110, 160, 160, 160, 205, 205, 205, 230, 230, 230]), 4, 1, T.RGBFormat);
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    })();
    BG = new T.Group();
    SB.add(BG);
    GMt = GM;
    cA = caustTex(26, 256, 0.04);
    cB = caustTex(14, 256, 0.05);
    [cA, cB].forEach((t) => (t.wrapS = t.wrapT = T.RepeatWrapping));
    const sandG = new T.PlaneGeometry(70, 36, 60, 24);
    {
      const p = sandG.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = -p.getY(i) - 4;
        p.setZ(i, dune(x, z));
      }
      sandG.computeVertexNormals();
    }
    SG = sandG;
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
      farMe.push(me);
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
      g.fillStyle = "rgba(255,255,255,.004)"; /* blanc invisible : sans lui, le bord des bulles grisonne sur un fond clair */
      g.fillRect(0, 0, 64, 64);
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
    /* nuit en couleur (v2043) : deux rectangles plein écran peints en dernier, le voile (multiplie) puis le clair de lune
       (éclaircit). Dans la toile de l'eau plutôt qu'en couches de la page : bien moins coûteux sur téléphone. */
    {
      const VS = "varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy*2.0,0.0,1.0);}", geo = new T.PlaneGeometry(1, 1),
        plein = (uniforms, fragmentShader, src, dst, o) => {
          const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, transparent: !0, depthTest: !1, depthWrite: !1, fog: !1, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: src, blendDst: dst }));
          m.frustumCulled = !1;
          m.renderOrder = o;
          m.visible = !1;
          SB.add(m);
          return m;
        };
      voileN = plein(
        { n: { value: 0 }, v: { value: [0, 0, 0, 0].map(() => new T.Color(1, 1, 1)) } },
        "varying vec2 q;uniform float n;uniform vec3 v[4];void main(){float y=1.0-q.y;vec3 c=y<0.32?mix(v[0],v[1],y/0.32):y<0.66?mix(v[1],v[2],(y-0.32)/0.34):mix(v[2],v[3],(y-0.66)/0.34);gl_FragColor=vec4(mix(vec3(1.0),c,n),1.0);}",
        T.DstColorFactor, T.ZeroFactor, 9998,
      );
      luneN = {
        cle: "",
        m: plein(
          { n: { value: 0 }, t: { value: null } },
          "varying vec2 q;uniform float n;uniform sampler2D t;void main(){vec4 c=texture2D(t,q);gl_FragColor=vec4(c.rgb*c.a*n,1.0);}",
          T.OneMinusDstColorFactor, T.OneFactor, 9999,
        ),
      };
    }
    K = A.K = boite(GM, bubT);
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
    const NN = 64, np = new Float32Array(NN * 3).fill(-99), food = [];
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
    {
      /* les flocons bougent : pas de découpe par la sphère englobante calculée au départ (tous à -99) */
      const pts = new T.Points(nG, new T.PointsMaterial({ size: 0.16, map: flT, transparent: !0, depthWrite: !1 }));
      pts.frustumCulled = !1;
      SF.add(pts);
    }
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
    /* v1782 (demandé) : la nage libre évite le bas de l'écran caché par les boutons et la barre de navigation
       (1 fois sur 10 seulement) ; les visites de décors, les repas et les animaux du fond ne passent pas par ici. */
    /* v2008 : vie de l'aquarium (bancs, poursuites, décors, rythme de la journée, reflets, bulles, sable) */
    const VIE = { k: 1, nuit: 0, matin: 0, rt: 0, jt: 22, jeu: null, refl: [] };
    let zbY = 0, zbT = -1e9;
    const zbP = new V3();
    /* vue d'ensemble : les boutons sont cachés, le bassin est à eux jusqu'au bas de l'écran (demandé, 31 déc. 2026) */
    const ensemble = () => !!(window.AQVUE && AQVUE.etat() && AQVUE.etat().z === 1);
    let ensV = !1;
    const zoneBas = () => {
      const n = performance.now();
      if (ensV !== ensemble()) {
        ensV = !ensV;
        zbT = pteT = -1e9;
        crs.forEach((f) => !f.suit && libre(f) && pickT(f));
      }
      if (n - zbT > 1500) {
        zbT = n;
        let y = innerHeight;
        [".aqfs .aqbar", "#nav"].forEach((q) => {
          const e = document.querySelector(q), r = e && e.getBoundingClientRect();
          if (r && r.height > 0 && r.top > innerHeight * 0.4 && r.top < innerHeight && !ensemble() && +getComputedStyle(e).opacity > 0.3) y = Math.min(y, r.top);
        });
        zbY = y - (y < innerHeight ? 24 : 4);
      }
      return zbY;
    };
    const rx = (f, k = 1) => [-B.x * k, B.x * k];
    /* bas de l'écran (v2250, demandé : « les poissons sont toujours cachés en bas ») : B.y0 est le sol peint, loin derrière ; plus près de la
       vitre, la même hauteur est SOUS l'écran. bord(z) = hauteur, à cette profondeur, du bas visible (au-dessus des boutons), bassin vu
       du bas ; plancher(f, z) = le plus bas où l'animal reste entier (demi = ce qui dépasse sous son centre, nageoires comprises). */
    const pente = () => { const R = fenR(), m = T.MathUtils.clamp((R.bottom - zoneBas()) / (R.height || 1), 0.02, 0.3), b = B.vue; return b ? (b.fy + (2 * m - 1) * b.t * b.hy) / -(b.fz + (2 * m - 1) * b.t * b.hz) : 0; };
    /* boutons cachés : le bas visible est le bas du bassin, relu 4 fois par seconde */
    let pte = 0, pteT = -1e9, oeilB = null;
    const eF = new V3(), eH = new V3();
    const bord = (z) => {
      const n = performance.now(), e = ensemble();
      if (e !== ensV) zoneBas();
      if (n - pteT > (e ? 250 : 1500)) {
        pteT = n;
        if (e) {
          C.getWorldDirection(eF), eH.setFromMatrixColumn(C.matrixWorld, 1);
          const k = -0.985 * Math.tan((C.fov * Math.PI) / 360);
          (oeilB = { y: C.position.y, z: C.position.z }), (pte = (eF.y + k * eH.y) / -(eF.z + k * eH.z));
        } else (oeilB = B.vue), (pte = pente());
      }
      return oeilB ? oeilB.y + pte * (oeilB.z - z) : -99;
    };
    /* relu toutes les 1,5 s environ : à sa création, l'animal n'a pas encore toutes ses nageoires (la tortue dépassait) */
    const dB = new T.Box3();
    const demi = (f) => {
      const n = performance.now();
      if (!f.g || !f.sc) return 0.4;
      if (!(f.demiT > n)) {
        f.demiT = n + rnd(1200, 1900);
        f.g.updateMatrixWorld(!0);
        const d = T.MathUtils.clamp(f.g.position.y - dB.setFromObject(f.g).min.y + 0.06, 0.15, 1.2);
        f.demi = Math.max(d, (f.demi || 0) * 0.93);
      }
      return f.demi;
    };
    const plancher = (f, z = f.pos.z) => Math.min(Math.max(B.y0 - 0.2, bord(z) + demi(f)), Math.max(B.y0, B.y1 - 0.3));
    /* but trop bas : il vise plus haut ; s'il doit toucher le sable (sieste, geste au sol), il y va plus loin, là où on le voit */
    const visible = (f) => {
      const g = f.tgt, h = plancher(f, g.z);
      if (g.y >= h || f.mange || f.lave) return;
      if ((f.rest || f.mode === "sig") && pte < 0) g.z = Math.max(-5.5, Math.min(g.z, oeilB.z - (g.y - demi(f) - oeilB.y) / pte));
      else g.y = h;
    };
    /* ---------- chacun sa place (demandé, 31 déc. 2026 : « ils se traversent et restent collés ») ----------
       Un animal = un trait de la queue au museau, avec une épaisseur (rz) et une demi-hauteur (ry). presse(a, b) < 1 : ils se touchent.
       ecarter(dt), une fois par image : chaque paire est regardée maintenant, puis là où elle sera dans 0,8 et 1,6 s ; chacun glisse un
       peu de côté (surtout en profondeur, le chemin le plus court), à vitesse limitée et lissée (f.ev). Jamais de saut ni de coup de
       nageoire. Un animal occupé (visite, sieste, geste) garde sa place : c'est l'autre qui le contourne. */
    const gM = new T.Matrix4(), gN = new T.Matrix4(), gB = new T.Box3(), gU = new T.Box3();
    function gabarit(f) {
      if (f.gab) return f.gab;
      f.g.updateMatrixWorld(!0);
      gM.copy(f.g.matrixWorld).invert();
      gU.makeEmpty();
      f.g.traverse((m) => {
        if (!m.isMesh || !m.visible || !m.geometry || !m.geometry.attributes.position) return;
        m.geometry.boundingBox || m.geometry.computeBoundingBox();
        gU.union(gB.copy(m.geometry.boundingBox).applyMatrix4(gN.multiplyMatrices(gM, m.matrixWorld)));
      });
      const s = f.sc || 1, c = T.MathUtils.clamp;
      if (gU.isEmpty() || !isFinite(gU.min.x + gU.max.x)) return (f.gab = { av: 0.4 * s, ar: 0.4 * s, ry: 0.3 * s, rz: 0.2 * s });
      const rz = c(0.5 * (gU.max.z - gU.min.z), 0.14, 0.34) * s;
      return (f.gab = { av: Math.max(0.05, c(gU.max.x, 0.1, 1.5) * s - rz), ar: Math.max(0.05, c(-gU.min.x, 0.1, 1.7) * s - rz), ry: c(0.42 * (gU.max.y - gU.min.y), 0.14, 0.75) * s, rz });
    }
    const PR = { m: 9, x: 0, y: 0, z: 0 }, AX = new V3();
    const axe = (f) => { AX.set(1, 0, 0).applyQuaternion(f.g.quaternion); const h = Math.hypot(AX.x, AX.z) || 1; f.ux = AX.x / h; f.uz = AX.z / h; };
    /* q = dans combien de secondes ; PR : m = serrés ou non, (x, y, z) = de b vers a au point le plus proche */
    function presse(a, b, q = 0) {
      const A = gabarit(a), D = gabarit(b), k = a.suit === b || b.suit === a || (a.suit && a.suit === b.suit) ? 0.6 : 1, RZ = (A.rz + D.rz) * k, RY = (A.ry + D.ry) * k,
        dx = a.pos.x - b.pos.x + (a.vel.x - b.vel.x) * q, dy = a.pos.y - b.pos.y + (a.vel.y - b.vel.y) * q, dz = a.pos.z - b.pos.z + (a.vel.z - b.vel.z) * q;
      let bd = 1e9, bx = 0, bz = 0;
      for (let i = 0; i < 6; i++) {
        const t = -A.ar + ((A.ar + A.av) * i) / 5, x = dx + a.ux * t, z = dz + a.uz * t, v = T.MathUtils.clamp(x * b.ux + z * b.uz, -D.ar, D.av), ex = x - b.ux * v, ez = z - b.uz * v, d = ex * ex + ez * ez;
        if (d < bd) (bd = d), (bx = ex), (bz = ez);
      }
      PR.x = bx / RZ; PR.y = dy / RY; PR.z = bz / RZ;
      return (PR.m = Math.hypot(PR.x, PR.y, PR.z));
    }
    /* il garde sa place */
    const fixe = (f) => !!(f.vis || f.mene || f.couche || f.lave || f.busy > 0 || f.pause > 0);
    const ancre = (f) => !!(f.vis || f.mene || f.couche || f.lave);
    const QUAND = [[0, 1], [0.8, 0.8], [1.6, 0.5]], EV = new V3();
    function ecarter(dt) {
      const L = crs, n = L.length;
      if (n < 2) return void L.forEach((f) => f.ev && f.ev.set(0, 0, 0));
      for (const f of L) (f.ev = f.ev || new V3()), (f.evB = f.evB || new V3()).set(0, 0, 0), axe(f), (f.serre = 0);
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const a = L[i], b = L[j], A = gabarit(a), D = gabarit(b);
          if (Math.abs(a.pos.y - b.pos.y) > (A.ry + D.ry) * 1.5 + 1 || Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) > A.av + A.ar + D.av + D.ar + 1) continue;
          let f = 0;
          for (const [q, w] of QUAND) {
            const m = presse(a, b, q), k = T.MathUtils.clamp((1.5 - m) / 0.7, 0, 1) * w;
            if (!q && m < 1) (a.serre = 1), (b.serre = 1);
            if (k > f) (f = k), EV.set(PR.x, PR.y, PR.z);
          }
          if (!f) continue;
          const fa = fixe(a), fb = fixe(b), ka = fa ? (fb && !ancre(a) ? 0.4 : 0) : fb ? 1 : 0.6, kb = fb ? (fa && !ancre(b) ? 0.4 : 0) : fa ? 1 : 0.6; /* deux gestes au même endroit : ils s'écartent un peu quand même */
          /* face à face ou pile l'un sur l'autre : aucun côté ne s'impose, l'un passe devant, l'autre derrière */
          const cz = a.pos.z - b.pos.z, c = Math.abs(cz) > 0.04 ? Math.sign(cz) : a.pos.x + a.pos.y > b.pos.x + b.pos.y ? 1 : -1;
          for (const [o, k, s] of [[a, ka, 1], [b, kb, -1]]) {
            if (!k) continue;
            let x = EV.x * s, y = EV.y * s, z = EV.z * s;
            const u = 0.8 * (x * o.ux + z * o.uz);
            (x -= u * o.ux), (z -= u * o.uz);
            z += c * s * 0.45;
            const h = Math.hypot(x, y, z) || 1, v = (f * k * 0.62) / h;
            (o.evB.x += x * v), (o.evB.y += y * v), (o.evB.z += z * v);
          }
        }
      for (const f of L) {
        const e = f.evB, h = plancher(f);
        if (f.mange) e.multiplyScalar(0.35);
        e.clampLength(0, 0.55);
        /* au bord du bassin, il ne se laisse pas pousser dehors */
        if ((f.pos.x > B.x && e.x > 0) || (f.pos.x < -B.x && e.x < 0)) e.x = 0;
        if ((f.pos.y > B.y1 && e.y > 0) || (f.pos.y < h + 0.02 && e.y < 0)) e.y = 0;
        if ((f.pos.z > 1.3 && e.z > 0) || (f.pos.z < -3.4 && e.z < 0)) e.z = 0;
        f.ev.lerp(e, 1 - Math.exp(-dt * 2.6));
        if (!ancre(f)) f.pos.addScaledVector(f.ev, dt);
        /* ils visent le même coin : l'un des deux change d'avis au lieu de pousser */
        f.colle = Math.max(0, (f.colle || 0) + (f.serre ? dt : -2 * dt));
        if (f.colle > 1.6 && !f.suit && !f.mange && !fixe(f) && (!f.mode || (f.mode === "go" && !f.rest))) (f.colle = 0), (f.mode = null), (f.deco = null), pickT(f);
      }
    }
    /* place libre autour d'un point : distance au plus proche voisin (là où il est, et là où il va) */
    function place0(f, p) {
      let d = 9;
      for (const o of crs) if (o !== f && o.suit !== f && o.pos) d = Math.min(d, Math.hypot(p.x - o.pos.x, p.y - o.pos.y, 0.8 * (p.z - o.pos.z)), o.tgt && !o.suit ? Math.hypot(p.x - o.tgt.x, p.y - o.tgt.y, 0.8 * (p.z - o.tgt.z)) : 9);
      return d;
    }
    const pkP = new V3();
    /* parmi quelques endroits au hasard, celui où il y a le plus de place */
    function pickT(f) {
      let d = -1;
      for (let i = 0; i < 5; i++) {
        pick1(f);
        if (f.aime) f.aime(f.tgt), (f.tgt.y = Math.min(B.y1, Math.max(f.tgt.y, plancher(f, f.tgt.z)))); /* lavis : l'endroit qu'il préfère (vivre) */
        const e = Math.min(1.8, place0(f, f.tgt));
        if (e > d) (d = e), pkP.copy(f.tgt);
        if (d >= 1.8) break;
      }
      f.tgt.copy(pkP);
    }
    function pick1(f) {
      const lim = zoneBas();
      let y0 = B.y0;
      for (let i = 0; i < 8; i++) {
        const z = rnd(-2.6, 1);
        f.tgt.set(rnd(...rx(f)), rnd(Math.max(y0, Math.min(plancher(f, z), B.y1)), B.y1), z);
        if (!lim || !C) return;
        const r = fenR();
        zbP.copy(f.tgt).project(C);
        if (r.top + ((1 - zbP.y) / 2) * r.height < lim) return;
        y0 = Math.min(B.y1, y0 + (B.y1 - B.y0) * 0.15);
      }
    }
    function face(f, dt, ty, turn) {
      let dy = Math.atan2(Math.sin(ty - f.yaw), Math.cos(ty - f.yaw));
      f.yr = f.yr || 0;
      if (Math.abs(dy) > 2.6 && Math.abs(f.yr) > 0.05) dy = Math.sign(f.yr) * Math.abs(dy);
      const h = f.hate || 1 /* hâte : panique du poisson rouge */, want = T.MathUtils.clamp(dy * turn * h, -1.8 * h, 1.8 * h), k = Math.min(1, dt * 3 * h);
      f.yr += (want - f.yr) * k;
      f.yaw += f.yr * dt;
      const hz = Math.hypot(f.vel.x, f.vel.z);
      f.bank = (f.bank || 0) + (T.MathUtils.clamp(-f.yr * 0.28, -0.42, 0.42) - (f.bank || 0)) * k;
      f.pitch = (f.pitch || 0) + (Math.atan2(f.vel.y, Math.max(hz, 0.15)) * 0.55 - (f.pitch || 0)) * k;
      return f.yr;
    }
    function steer(f, dt, turn) {
      visible(f);
      const d = f.tgt.clone().sub(f.pos), dist = d.length();
      if (dist < 0.35 && f.boost <= 0 && !f.mange && f.mode !== "sig") pickT(f);
      /* repas : sprint, puis élan final sur le flocon */
      const fon = f.mange && dist < 0.7, sp = f.depl > 0 ? f.depl : f.spd * (f.boost > 0 ? (f.mange ? (fon ? 3.4 : 2.5) : 1.8) : 1) * (f.mange ? 1 : VIE.k);
      f.boost = Math.max(0, f.boost - dt);
      if (f.depl && (dist < 1.2 || f.mange)) f.depl = 0;
      if (dist > 0.01) f.vel.lerp(d.normalize().multiplyScalar(sp), 1 - Math.exp(-dt * (f.mange ? (fon ? 5 : 2.2) : 1.1 * (f.hate || 1))));
      f.pos.addScaledVector(f.vel, dt);
      /* sorti des limites (fin de visite, sieste, geste) : il y revient en nageant, sans sauter */
      f.pos.y += T.MathUtils.clamp(T.MathUtils.clamp(f.pos.y, f.lave ? B.sy + 0.25 : f.mange ? Math.max(B.y0 - 0.2, Math.min(plancher(f), f.tgt.y)) : plancher(f), B.y1 + 0.4) - f.pos.y, -0.7 * dt, 0.7 * dt);
      if (Math.hypot(f.vel.x, f.vel.z) > 0.05) f.ty = Math.atan2(-f.vel.z - (f.ev ? 0.4 * f.ev.z : 0), f.vel.x);
      return face(f, dt, f.ty === undefined ? f.yaw : f.ty, turn);
    }
    function rollAng(f, dt) {
      f.rollT -= dt;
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
    /* point par lequel l'animal mange (bouche, ou f.gueule si la bouche de visite est ailleurs) */
    const MO = new V3(), OFF = new V3();
    function bouchePt(f, out) {
      const b = f.gueule || f.bec;
      if (f.bpos || !b || !f.g) return out.copy(f.pos);
      return f.g.localToWorld(out.set(b[0], b[1], b[2]));
    }
    /* un flocon est « à moi » s'il m'est réservé, ou s'il n'a plus de propriétaire qui mange */
    const aMoi = (f, n) => !n.own || n.own === f || !n.own.mange || !A.anim[n.own.cid];
    function manger(f, dt) {
      if (!f.mange) return;
      /* chaque animal mange sa portion : les flocons lâchés au-dessus de lui */
      const mo = bouchePt(f, MO);
      const pr = f.prise ? f.g.localToWorld(OFF.set(f.prise[0], f.prise[1], f.prise[2])) : OFF.copy(mo);
      pr.sub(f.pos);
      let best = null, bd = 1e9, att = null, ad = 1e9;
      for (const n of food) {
        if (n.eat || !aMoi(f, n)) continue;
        const d = n.p.distanceTo(mo) + (n.own === f ? 0 : 0.6);
        if (n.wait > 0) {
          if (d < ad) (ad = d), (att = n);
          continue;
        }
        if (d < bd) (bd = d), (best = n);
      }
      if (f.cible && !f.cible.eat && f.cible.wait <= 0 && food.includes(f.cible)) best = f.cible;
      if (!best && att) {
        /* ses flocons tombent encore : il file dessous en les attendant */
        f.tgt.set(att.p.x, Math.min(att.p.y, B.y1), att.p.z).sub(pr);
        f.boost = Math.max(f.boost, 0.3);
        return;
      }
      if (!best) {
        f.mange = 0;
        pickT(f);
        return;
      }
      f.vise = best;
      bd = best.p.distanceTo(mo);
      /* on vise pour que la bouche (ou les tentacules) arrive sur le flocon */
      f.tgt.copy(best.p).sub(pr);
      (f.tgt.x = T.MathUtils.clamp(f.tgt.x, -B.x - 1, B.x + 1)), (f.tgt.z = T.MathUtils.clamp(f.tgt.z, -5.5, 3.6)); /* jamais hors du bassin en poursuivant un flocon */
      f.boost = Math.max(f.boost, 0.3);
      if (f.mode) (f.mode = null), (f.rest = !1);
      if (bd < (f.mord || 0.17)) {
        best.eat = 1;
        f.faim--;
        f.joy = 1;
        f.wig = 0.8;
        f.popT = Gt.value;
        burst(mo, 4);
        miam(mo, f);
        f.repas && f.repas(best);
        if (f.lab) (f.lab = 0), etiquette(f);
        if (f.faim <= 0) (f.mange = 0), (f.vise = null), f.repasFin ? f.repasFin() : emote(f, "heart"), pickT(f);
      }
    }
    /* bouchée : éclair doré et étincelles qui jaillissent */
    function miam(p, f) {
      const fl = lueur("#ffe7a0");
      fl.position.copy(p);
      SF.add(fl);
      fxs.push({ sp: fl, t: 0, L: 0.5, d: new V3(), s: 1.0, o: 1 });
      for (let i = 0; i < 7; i++) {
        const sp = lueur(i % 2 ? "#fff3c4" : "#ffc56a");
        sp.position.copy(p);
        SF.add(sp);
        const a = (i / 7) * TAU + rnd(-0.3, 0.3), b = rnd(-0.6, 0.6);
        fxs.push({ sp, t: 0, L: rnd(0.5, 0.8), d: new V3(Math.cos(a) * Math.cos(b), Math.sin(b) + 0.3, Math.sin(a) * Math.cos(b)).multiplyScalar(rnd(0.7, 1.1)), s: rnd(0.11, 0.17), o: 1 });
      }
      try {
        /* f.gestes : poisson au lavis ; les autres gardent leur son tant qu'ils ne sont pas redessinés (demandé, 1er janv. 2027) */
        f.gestes ? SONEAU("bulles", { v: 0.45, h: rnd(1, 1.3) }) : sfx(700 + rnd(0, 260), 0.035);
      } catch (x) {}
    }
    function behave(f, dt) {
      f.bt = (f.bt === undefined ? rnd(5, 12) : f.bt) - dt;
      if (f.mange) return !1;
      if (f.mode === "hold") {
        f.hold -= dt;
        if (f.rest && (f.zt = (f.zt || 0) - dt) < 0) (f.zt = VIE.nuit ? 3 : 2.2), emote(f, "zzz");
        if (f.deco === "anemone" && (f.wt = (f.wt || 0) - dt) < 0) (f.wt = rnd(1.2, 2.2)), (f.wig = Math.max(f.wig || 0, 0.6));
        if (f.hold <= 0) (f.mode = null), (f.rest = !1), (f.deco = null), pickT(f);
        return !0;
      }
      if (f.mode === "go" && f.pos.distanceTo(f.tgt) < 0.45) {
        f.mode = "hold";
        f.hold = f.rest ? (VIE.nuit ? 14 : 8) * (f.longue || 1) : f.deco === "anemone" ? 10 : f.deco === "plante" ? 6 : f.deco === "cache" ? 3.5 : 3.4;
        f.zt = 0;
        if (f.deco === "cache" || (f.rest && f.pos.y - B.sy < 0.9)) poussiere(new V3(f.pos.x, B.sy + 0.12, f.pos.z), 5);
        if (f.deco === "anemone") emote(f, "heart");
        else if (!f.rest && !f.deco) emote(f, Math.random() < 0.5 ? "heart" : "note");
        return !0;
      }
      if (!f.mode && f.bt < 0) {
        f.bt = VIE.nuit ? rnd(8, 16) : f.curious ? rnd(10, 18) : rnd(18, 32);
        f.mode = "go";
        f.deco = null;
        const s0 = f.sieste !== undefined ? f.sieste : f.cid === "tortue" ? 0.5 : 0, ss = VIE.nuit ? Math.max(s0, 0.65) : s0;
        let dc = nageur(f) && Math.random() < (VIE.nuit ? 0.45 : 0.5) ? decoCible(f) : null;
        if (dc && place0(f, dc.p) < 0.9) dc = null; /* déjà pris : il ira une autre fois */
        if (dc) f.tgt.copy(dc.p), (f.deco = dc.k), (f.rest = VIE.nuit && dc.k !== "cache");
        else if (ss && Math.random() < ss) (f.rest = !0), f.tgt.set(T.MathUtils.clamp(f.pos.x, ...rx(f)), B.y0 - 0.35, rnd(-1.5, 0.5)), place0(f, f.tgt) < 0.9 && (f.tgt.x = rnd(...rx(f)));
        else f.tgt.set(rnd(...rx(f, 0.6)), rnd(B.y0 + 0.9, Math.max(B.y0 + 1, B.y1 - 1)), 2.4);
      }
      return !1;
    }
    /* nageurs : poissons qui jouent et visitent les décors (pas les animaux lents ou du fond) */
    const LENT = new Set(["tortue", "meduse", "hippo", "bhippo", "lamantin", "requinb", "crabe", "homard", "etoile", "limace", "bernard", "crevette", "cory", "ancistrus", "pieuvre", "seiche", "axolotl", "kombucha", "urano", "dragonf", "regalec", "cachalot"]);
    const nageur = (f) => !f.suit && (f.spd || 0) >= 0.22 && !LENT.has(f.cid);
    const DPL = new Set(["olivier", "papyrus", "erable", "glycine", "lanternefleur", "fougerelune", "algues", "anubias", "cabomba", "caulerpa", "corail", "cornecerf", "dulse", "eponge", "fougere", "gorgone", "halimeda", "laminaire", "plume", "posidonie", "sargasse", "ulve", "vallis", "zostere", "zoanthe", "cerveau", "cuir", "foret", "roseaulum"]);
    const DCA = new Set(["rocher", "chateau", "coffre", "coffremarais", "ancre", "coquillage", "champi", "igloo", "pontonpeche", "paillote", "phare", "the", "camping", "fossile", "repaire", "hydravion", "immeuble"]);
    /* un décor 2D visible devient un point du bassin 3D : se reposer près d'une plante, fouiller au pied d'un rocher, se blottir dans l'anémone */
    function decoCible(f) {
      if (!tank || !C) return null;
      const R = fenR(), lim = zoneBas(), L = [];
      tank.querySelectorAll(".dc[data-id]").forEach((el) => {
        const id = el.dataset.id, k = id === "anemone" ? "anemone" : DPL.has(id) ? "plante" : DCA.has(id) ? "cache" : null;
        if (!k) return;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.right < R.left + 20 || r.left > R.right - 20 || r.top > lim || r.bottom < R.top) return;
        L.push({ k, r });
      });
      if (!L.length) return null;
      const cl = f.cid === "clown" || f.cid === "bclown", an = L.filter((d) => d.k === "anemone");
      const d = cl && an.length && Math.random() < 0.75 ? an[Math.floor(Math.random() * an.length)] : (L.filter((d) => d.k !== "anemone").sort(() => Math.random() - 0.5)[0] || null);
      if (!d) return null;
      const x = d.r.left + d.r.width * (0.5 + rnd(-0.15, 0.15)), y = Math.min(lim - 10, d.r.top + d.r.height * (d.k === "cache" ? 0.78 : d.k === "anemone" ? 0.42 : rnd(0.3, 0.55)));
      const nx = ((x - R.left) / R.width) * 2 - 1, ny = -((y - R.top) / R.height) * 2 + 1;
      const dv = new V3(nx, ny, 0.5).unproject(C).sub(C.position).normalize(), z = rnd(-1.3, 0.2), p = C.position.clone().addScaledVector(dv, (z - C.position.z) / dv.z);
      p.x = T.MathUtils.clamp(p.x, ...rx(f));
      p.y = T.MathUtils.clamp(p.y, B.sy + 0.3, B.y1);
      return { k: d.k, p };
    }
    /* banc : les compagnons suivent le meneur, se resserrent et s'écartent doucement */
    const SLOT = [[-0.62, 0.2, 0.42], [-0.66, -0.18, -0.44], [-1.15, 0.05, 0.03], [-1.3, 0.3, -0.42], [-1.45, -0.26, 0.38]], YA = new V3(0, 1, 0), vS = new V3(), vD = new V3();
    function suivre(f, dt, turn) {
      const L = f.suit;
      if (!L || !crs.includes(L)) return (f.suit = null), steer(f, dt, turn);
      const t = Gt.value, s = L.sc || 1, j = f.slot || 0, occ = L.mode || L.vis || L.mange || L.pause > 0 || L.busy > 0;
      if (occ) {
        const a = t * (L.rest ? 0.15 : 0.35) + (j * TAU) / Math.max(3, (L.banc || []).length), rr = (L.rest ? 0.45 : 0.7) * (j > 2 ? 1.35 : 1);
        f.tgt.set(L.pos.x + Math.cos(a) * rr * s, L.pos.y + (L.rest ? 0.04 : 0.14) * Math.sin(t * 0.6 + j), L.pos.z + Math.sin(a) * rr * 0.8 * s - (L.vis ? 0.7 : 0));
      } else {
        const sl = SLOT[j % 5], br = 1 + 0.28 * Math.sin(t * 0.45 + j * 1.7);
        vS.set(sl[0], sl[1] + 0.05 * Math.sin(t * 0.9 + j), sl[2] * br).applyAxisAngle(YA, L.yaw || 0).multiplyScalar(s * br);
        f.tgt.copy(L.pos).add(vS);
      }
      vD.copy(f.tgt).sub(f.pos).multiplyScalar(1.4);
      if (!occ) vD.addScaledVector(L.vel, 0.9);
      for (const o of [L, ...(L.banc || [])]) {
        if (o === f) continue;
        vS.copy(f.pos).sub(o.pos);
        const d = vS.length(), m = 0.34 * s;
        if (d > 0.001 && d < m) vD.addScaledVector(vS, ((m - d) / d) * 3);
      }
      const mx = (f.spd || 0.3) * 2.2 * (L.mange ? 1.4 : VIE.k);
      if (vD.length() > mx) vD.setLength(mx);
      f.vel.lerp(vD, 1 - Math.exp(-dt * 2.2));
      f.pos.addScaledVector(f.vel, dt);
      f.pos.y += T.MathUtils.clamp(T.MathUtils.clamp(f.pos.y, plancher(f), B.y1 + 0.4) - f.pos.y, -1.2 * dt, 1.2 * dt);
      if (Math.hypot(f.vel.x, f.vel.z) > 0.05) f.ty = Math.atan2(-f.vel.z - (f.ev ? 0.4 * f.ev.z : 0), f.vel.x);
      return face(f, dt, f.ty === undefined ? f.yaw : f.ty, turn);
    }
    const okJeu = (f) => crs.includes(f) && !f.vis && !f.mange && !f.mode && !(f.busy > 0) && !(f.pause > 0);
    const bubM = new T.SpriteMaterial({ map: bubT, transparent: !0, depthWrite: !1, opacity: 0.8 });
    const FWD = new V3(), PT = new V3();
    function vieUpd(dt, anim) {
      /* rythme de la journée (heure réelle et ciel choisi) : vifs le matin, plus lents le soir, endormis la nuit */
      if ((VIE.rt -= dt) < 0) {
        VIE.rt = 2;
        let s = { s: 1, h: 12 };
        try {
          typeof aqSky === "function" && (s = aqSky());
        } catch (x) {}
        VIE.nuit = s.s < 0.25 ? 1 : 0;
        VIE.matin = !VIE.nuit && s.h >= 5 && s.h < 11 ? 1 : 0;
        VIE.cible = VIE.nuit ? 0.62 : VIE.matin ? 1.1 : s.h >= 16 ? 0.85 : 1;
      }
      VIE.k += ((VIE.cible || 1) - VIE.k) * Math.min(1, dt * 0.4);
      if (!anim) return;
      /* poursuite joueuse : l'un suit l'autre, l'autre file, puis ils échangent les rôles */
      const J = VIE.jeu;
      if (J) {
        J.t += dt;
        if (!okJeu(J.a) || !okJeu(J.b) || J.t > J.L) {
          okJeu(J.a) && emote(J.a, "note");
          okJeu(J.b) && emote(J.b, "heart");
          VIE.jeu = null;
        } else {
          if (!J.sw && J.t > J.L / 2) (J.sw = 1), ([J.a, J.b] = [J.b, J.a]), (J.a.boost = 0.8), pickT(J.a);
          const a = J.a, b = J.b;
          a.bt = Math.max(a.bt || 0, 3);
          b.bt = Math.max(b.bt || 0, 3);
          FWD.copy(a.vel);
          FWD.lengthSq() < 0.01 ? FWD.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw)) : FWD.normalize();
          b.tgt.copy(a.pos).addScaledVector(FWD, -(gabarit(a).ar + gabarit(b).av + 0.45)); /* dans son sillage, sans le toucher */
          b.boost = Math.max(b.boost, 0.25);
          if ((J.esq -= dt) < 0 && b.pos.distanceTo(a.pos) < gabarit(a).ar + gabarit(b).av + 0.6) (J.esq = 1.4), (a.boost = 0.7), pickT(a);
        }
      } else if ((VIE.jt -= dt) < 0) {
        VIE.jt = VIE.matin ? rnd(18, 30) : rnd(30, 55);
        if (!VIE.nuit) {
          const L = crs.filter((f) => nageur(f) && libre(f));
          if (L.length > 1) {
            const a = L[Math.floor(Math.random() * L.length)];
            let b = null, bd = 3.5;
            L.forEach((o) => {
              const d = o !== a ? o.pos.distanceTo(a.pos) : 1e9;
              if (d < bd) (bd = d), (b = o);
            });
            if (b) VIE.jeu = { a, b, t: 0, L: rnd(7, 10), esq: 0, sw: 0 }, emote(b, "note");
          }
          /* personne de libre pour jouer : on réessaie un peu plus tard */
          if (!VIE.jeu) VIE.jt = rnd(3, 6);
        }
      }
      /* petits détails : bulles quand on accélère, sable qui se soulève, reflets de lumière sur les écailles */
      const jourK = typeof GS === "number" ? GS : 1;
      for (const f of crs) {
        if (!f.g || f.vis) continue;
        const v = f.vel.length(), sc = f.sc || 1;
        if (v > (f.spd || 0.3) * 1.45 && v > 0.3 && fxs.length < 110 && (f.bbT = (f.bbT || 0) - dt) < 0) {
          f.bbT = 0.1;
          FWD.copy(f.vel).normalize();
          const sp = new T.Sprite(bubM.clone());
          sp.position.copy(f.pos).addScaledVector(FWD, -(f.avant || 0.6) * sc * 0.9);
          sp.scale.setScalar(0.02);
          SF.add(sp);
          fxs.push({ sp, t: 0, L: rnd(0.9, 1.4), d: new V3(rnd(-0.06, 0.06), rnd(0.35, 0.6), rnd(-0.04, 0.04)), s: rnd(0.05, 0.085), o: 0.8 });
        }
        if (f.pos.y - B.sy < 0.8 && v > 0.15 && fxs.length < 110 && (f.ssT = (f.ssT || 0) - dt) < 0) (f.ssT = 0.7), poussiere(PT.set(f.pos.x, B.sy + 0.12, f.pos.z), 3);
        if (jourK > 0.35 && (f.rfT = f.rfT === undefined ? rnd(2, 9) : f.rfT - dt) < 0) {
          f.rfT = rnd(6, 13);
          if (VIE.refl.length < 6) {
            const sp = lueur("#fff6dc");
            SF.add(sp);
            VIE.refl.push({ f, sp, t: 0, L: 0.9, a: (f.avant || 0.6) * 0.55, s: 0.32 * sc, o: 0.45 * jourK });
          }
        }
      }
      for (let i = VIE.refl.length - 1; i >= 0; i--) {
        const q = VIE.refl[i];
        q.t += dt;
        const k = q.t / q.L;
        if (k >= 1 || !q.f.g.parent) {
          SF.remove(q.sp), q.sp.material.dispose(), VIE.refl.splice(i, 1);
          continue;
        }
        q.sp.position.copy(q.f.g.localToWorld(PT.set(q.a * (1 - 2 * k), 0.14 + 0.04 * Math.sin(k * Math.PI), 0.12)));
        q.sp.scale.set(q.s * 0.7, q.s * 0.32, 1);
        q.sp.material.opacity = q.o * Math.sin(k * Math.PI);
      }
    }
    function act(f, dt, turn) {
      if (f.vis) return visUpd(f, dt);
      if (f.mene) return f.mene(f, dt); /* un geste le fait nager lui-même, seul ou avec son banc (lavis/lot-3.js) */
      if (f.couche) return f.couche(f, dt); /* sieste dans le hamac (decors-2-hamac.js) */
      if (f.pause > 0) {
        f.pause -= dt;
        f.vel.multiplyScalar(Math.exp(-dt * 4));
        f.pos.addScaledVector(f.vel, dt);
        return face(f, dt, f.yaw, 1);
      }
      if (f.suit) return suivre(f, dt, turn);
      manger(f, dt);
      if (behave(f, dt)) {
        f.vel.multiplyScalar(Math.exp(-dt * 3));
        if (f.deco && f.mode === "hold") f.pos.y += Math.sin(Gt.value * 1.3 + (f.slot || 0) + f.pos.x) * 0.05 * dt;
        f.pos.addScaledVector(f.vel, dt);
        return face(f, dt, f.rest || f.deco ? f.yaw : -Math.PI / 2, 1.5);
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
      f.pos.copy(f.tgt), pickT(f); /* il arrive là où il y a de la place */
      f.g.position.copy(f.pos);
      SF.add(f.g);
      crs.push(f);
    }
    const hitOn = (m, f) => ((m.userData.c = f), hits.push(m));

    /* --- outils des gestes propres à chaque espèce --- */
    const bump = (q, a, b) => (q <= a || q >= b ? 0 : Math.sin((Math.PI * (q - a)) / (b - a)));
    const libre = (f) => !f.vis && !f.mange && !f.mode && !(f.pause > 0) && !(f.busy > 0) && !(f.roll > 0);
    /* signature au repos : vrai quand le minuteur tombe et que l'animal est libre */
    function sigPret(f, dt, a, b) {
      f.sigT = (f.sigT === undefined ? rnd(a * 0.5, b * 0.7) : f.sigT) - dt;
      if (f.sigT > 0) return !1;
      if (!libre(f)) return (f.sigT = 2), !1;
      f.sigT = rnd(a, b);
      return !0;
    }
    /* petits effets : poussière de sable, lueurs */
    const softT = (rgb) =>
      tex(64, 64, (g) => {
        const r = g.createRadialGradient(32, 32, 1, 32, 32, 31);
        r.addColorStop(0, `rgba(${rgb},.9)`);
        r.addColorStop(0.45, `rgba(${rgb},.35)`);
        r.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
      });
    const dustT = softT("232,212,170"), glowT = softT("255,255,255");
    const fxs = [];
    function poussiere(p, n = 7) {
      for (let i = 0; i < n; i++) {
        const sp = new T.Sprite(new T.SpriteMaterial({ map: dustT, transparent: !0, depthWrite: !1, opacity: 0.8 }));
        sp.position.copy(p);
        sp.scale.setScalar(0.05);
        SF.add(sp);
        fxs.push({ sp, t: 0, L: 1.7, d: new V3(rnd(-0.45, 0.45), rnd(0.12, 0.45), rnd(-0.3, 0.3)), s: rnd(0.16, 0.3), o: 0.8 });
      }
    }
    function lueur(col, add = !0) {
      const c = new T.Color(col);
      c.convertSRGBToLinear();
      return new T.Sprite(new T.SpriteMaterial({ map: glowT, color: c, transparent: !0, depthWrite: !1, blending: add ? T.AdditiveBlending : T.NormalBlending, opacity: 0 }));
    }
    /* gestes des poissons au lavis : traînée de lumière ou d'étoiles, bulles qui montent (dans la fiche d'adoption et la galerie aussi) */
    function trace(p, col, sz = 0.2, L = 1.5, o = {}) {
      if (fxs.length > 150) return;
      const sp = o.etoile ? new T.Sprite(new T.SpriteMaterial({ map: EMO.star, transparent: !0, depthWrite: !1, fog: !1, opacity: 0 })) : lueur(col, !1); /* couleur posée, pas ajoutée : sinon tout devient blanc devant les fonds clairs */
      if (o.etoile && col) sp.material.color.set(col).convertSRGBToLinear();
      sp.position.copy(p);
      sp.scale.setScalar(0.01);
      (PV ? PV.S : SF).add(sp);
      fxs.push({ sp, t: 0, L, d: new V3(rnd(-0.05, 0.05), o.vy === undefined ? rnd(-0.1, 0.04) : o.vy, rnd(-0.04, 0.04)), s: sz, o: o.o || 1 });
    }
    /* bulle au bord bleuté : elle se voit devant les fonds clairs comme devant les foncés */
    let bulT = null;
    const bulleT = () => bulT || (bulT = tex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 20, 64, 64, 60);
      r.addColorStop(0, "rgba(235,250,255,.16)"); r.addColorStop(0.72, "rgba(205,238,255,.34)"); r.addColorStop(0.9, "rgba(120,190,232,.85)"); r.addColorStop(0.96, "rgba(240,252,255,.95)"); r.addColorStop(1, "rgba(200,235,255,0)");
      g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(44, 40, 13, 8, -0.6, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,196,236,.5)"; g.beginPath(); g.ellipse(84, 88, 14, 6, -0.6, 0, TAU); g.fill();
    }));
    function bulle(p, sz = 0.1, L = 1.8, vy = 0.35) {
      if (fxs.length > 150 && vy >= 0.05) return; /* une bulle posée par un geste (vy nul) n'est jamais refusée : le geste la tient */
      const sp = new T.Sprite(new T.SpriteMaterial({ map: bulleT(), transparent: !0, depthWrite: !1, fog: !1, opacity: 0 }));
      sp.position.copy(p);
      sp.scale.setScalar(0.01);
      (PV ? PV.S : SF).add(sp);
      fxs.push({ sp, t: 0, L, d: new V3(vy < 0.05 ? 0 : rnd(-0.04, 0.04), vy, 0), s: sz, o: 1, h: 1 });
      return fxs[fxs.length - 1];
    }
    /* petit objet d'un geste (balle, souvenir…) : la fiche le déplace elle-même (q.sp.position, q.s) ; il disparaît tout seul après L secondes */
    function objet(map, p, sz, L) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map, transparent: !0, depthWrite: !1, fog: !1, opacity: 0 })), q = { sp, t: 0, L, d: new V3(), s: sz, o: 1, h: 1 };
      sp.position.copy(p);
      sp.scale.setScalar(0.01);
      (PV ? PV.S : SF).add(sp);
      fxs.push(q);
      return q;
    }
    function fxUpd(dt) {
      for (let i = fxs.length - 1; i >= 0; i--) {
        const q = fxs[i];
        q.t += dt;
        const k = q.t / q.L;
        q.sp.position.addScaledVector(q.d, dt * (1 - k));
        q.sp.scale.setScalar(q.h ? q.s * Math.min(1, 0.25 + q.t * 1.6) : q.s * (0.3 + k));
        q.sp.material.opacity = q.fin ? q.o * Math.max(0, Math.min(1, (q.fin - q.t) / 0.3)) : q.h ? q.o * Math.min(1, (1 - k) * 6) : q.o * (1 - k); /* h : une bulle garde sa taille, puis éclate */
        if (k >= 1) q.sp.parent && q.sp.parent.remove(q.sp), q.sp.material.dispose(), fxs.splice(i, 1);
      }
      return fxs.length + (vb ? 1 : 0);
    }
    /* onde sur la vitre, au point (local à l'animal) qui la touche */
    function onde(f, lp, k = 1, c) {
      if (!tank) return;
      const [x, y] = proj(f.g.localToWorld(new V3(lp[0], lp[1], lp[2])));
      const o = document.createElement("i");
      o.className = "a3onde";
      o.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--k:${k}` + (c ? `;--c:${c}` : "");
      fenL.appendChild(o);
      setTimeout(() => o.remove(), 1400);
      try {
        f.gestes ? SONEAU("goutte", { v: 0.5 }) : sfx(880, 0.05);
      } catch (x) {}
    }

    /* rond propre laissé sur la vitre (algues raclées) */
    function propre(f, lp, r = 34) {
      if (!tank) return;
      const [x, y] = proj(f.g.localToWorld(new V3(lp[0], lp[1], lp[2])));
      const o = document.createElement("i");
      o.className = "a3propre";
      o.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--r:${r}px`;
      fenL.appendChild(o);
      setTimeout(() => o.remove(), 9000);
    }
    /* marque laissée sur la vitre (empreinte de patte…) */
    function marque(f, lp, cls, ms = 5000) {
      if (!tank) return;
      const [x, y] = proj(f.g.localToWorld(new V3(lp[0], lp[1], lp[2])));
      const o = document.createElement("i");
      o.className = cls;
      o.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--d:${ms}ms`;
      fenL.appendChild(o);
      setTimeout(() => o.remove(), ms);
    }
    /* --- visite-citation : arrivée, toc toc, bulle → carte, lecture mot par mot, départ ---
       Variantes par espèce (toutes facultatives) : f.avant (distance centre → avant), f.bec (point de la bouche),
       f.vToc(q, v) (pose le toc, appelle onde), f.vTocD (durée), f.vSouffle(q), f.vLire(k), f.vAdieu(q),
       f.vTour(q, v) (arrivée face à la vitre), f.vVit (vitesse d'arrivée), f.ancH (hauteur de la carte au-dessus de la bouche). */
    const ZV = 4.3;
    let vb = null;
    const vbT = tex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 30, 64, 64, 62);
      r.addColorStop(0, "rgba(255,255,255,.08)");
      r.addColorStop(0.8, "rgba(220,245,255,.35)");
      r.addColorStop(1, "rgba(255,255,255,.9)");
      g.fillStyle = r;
      g.beginPath();
      g.arc(64, 64, 62, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.95)";
      g.beginPath();
      g.ellipse(44, 40, 13, 8, -0.6, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,210,250,.35)";
      g.beginPath();
      g.ellipse(82, 90, 16, 6, -0.6, 0, TAU);
      g.fill();
    });
    function visite(f, txt) {
      if (f.vis) return;
      const cl = calme(), sc = f.sc || 1;
      f.mode = null;
      f.rest = !1;
      f.pause = 0;
      f.busy = 0;
      f.roll = 0;
      /* point visé : sous le milieu de l'écran, contre la vitre (la carte aura la place au-dessus) */
      const zt = ZV - (f.avant || 0.7) * sc, d = new V3(rnd(-0.25, 0.25), -0.2, 0.5).unproject(C).sub(C.position).normalize();
      const p = C.position.clone().addScaledVector(d, (zt - C.position.z) / d.z);
      f.vis = { ph: "arr", t: 0, p, txt, cl, k: 0, wt: 0.4, dz: 0, dy: 0, ang: p.x > 0 ? -0.42 : 0.42 };
    }
    function bec(f) {
      const b = f.bec || [f.avant || 0.7, -0.03, 0];
      return f.g.localToWorld(new V3(b[0], b[1], b[2]));
    }
    function carte(f, v) {
      if (!tank) return;
      const el = document.createElement("div"), mots = v.txt.split(/\s+/).filter(Boolean);
      el.className = "aqb a3q";
      if (v.txt.length > 90) el.style.fontSize = "13px";
      mots.forEach((m, i) => {
        const s = document.createElement("span");
        s.textContent = m;
        el.appendChild(s);
        i < mots.length - 1 && el.appendChild(document.createTextNode(" "));
      });
      fenL.appendChild(el);
      window.AQCIT && AQCIT.orner(el, f.cid);
      const [x, y] = proj(v.anc), cw = el.offsetWidth, L = T.MathUtils.clamp(x, cw / 2 + 8, Math.max(cw / 2 + 8, W - cw / 2 - 8));
      el.style.left = L.toFixed(1) + "px";
      el.style.bottom = (H - y + 10).toFixed(1) + "px";
      el.style.setProperty("--tl", (x - L).toFixed(1) + "px");
      el.style.transformOrigin = `calc(50% + ${(x - L).toFixed(1)}px) calc(100% + 12px)`;
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        e.preventDefault();
        f.vis && f.vis.ph === "lire" && depart(f);
      });
      v.el = el;
      v.sp = [...el.querySelectorAll("span")];
      /* le texte entier apparaît avec la bulle (plus de lecture mot par mot, demandé) */
      v.sp.forEach((s) => s.classList.add("v")), (v.k = v.sp.length);
      if (!v.cl) el.classList.add("grow");
      requestAnimationFrame(() => el.classList.add("on"));
      v.fin = Math.max(8, mots.length * 0.55) + (v.cl ? 2 : 0);
      window.AQCIT && AQCIT.cote(el);
    }
    function depart(f) {
      const v = f.vis;
      if (!v || v.ph === "dep") return;
      if (v.el) {
        const el = v.el;
        el.classList.add("pop");
        setTimeout(() => el.remove(), 380);
        v.el = null;
        v.anc && !v.cl && burst(v.anc, 10);
      }
      v.ph = "dep";
      v.t = 0;
    }
    function finVis(f) {
      const v = f.vis;
      if (!v) return;
      v.el && v.el.remove();
      if (v.bub) SF.remove(v.bub), v.bub.material.dispose(), (vb = null);
      f.vis = null;
      f.vz = 0;
    }
    function visUpd(f, dt) {
      const v = f.vis, go = (ph) => ((v.ph = ph), (v.t = 0));
      v.t += dt;
      if (v.ph === "arr") {
        const d = v.p.clone().sub(f.pos), dist = d.length(), sp = Math.max(0.32, f.spd || 0.3) * 1.25 * (f.vVit || 1) * Math.min(1, 0.3 + dist);
        f.vel.lerp(d.normalize().multiplyScalar(sp), 1 - Math.exp(-dt * 1.6));
        f.pos.addScaledVector(f.vel, dt);
        if (Math.hypot(f.vel.x, f.vel.z) > 0.05) f.ty = Math.atan2(-f.vel.z - (f.ev ? 0.4 * f.ev.z : 0), f.vel.x);
        if (dist < 0.14 || v.t > 16) (v.b = f.pos.clone()), go("tour");
        return face(f, dt, f.ty === undefined ? f.yaw : f.ty, 2);
      }
      /* sur place, face à la vitre : la base revient doucement vers le point visé ; dz/dy = gestes */
      vS.copy(v.p).sub(v.b).multiplyScalar(1 - Math.exp(-dt * 1.5)), v.b.add(vS.clampLength(0, 0.9 * dt)); /* encore loin : il finit d'arriver en nageant */
      f.vel.set(0, 0, 0);
      const yr = face(f, dt, -Math.PI / 2 + v.ang, 2.4);
      f.pitch += ((v.ph === "lire" ? 0.06 * Math.sin(v.t * 2.2) : 0) - f.pitch) * Math.min(1, dt * 5);
      v.dz = v.dy = v.dx = 0;
      if (v.ph === "tour") {
        f.vTour && f.vTour(Math.min(1, v.t / 1.2), v);
        if (v.t > 1.2) (f.blink = 0), go(v.cl ? "bulle" : "toc");
      } else if (v.ph === "toc") {
        const D = f.vTocD || 1.3, q = Math.min(1, v.t / D);
        if (f.vToc) f.vToc(q, v);
        else {
          v.dz = 0.15 * bump(q, 0.2, 0.7);
          if (!v.o1 && q > 0.45) (v.o1 = 1), onde(f, [f.avant || 0.7, 0, 0]);
        }
        if (q >= 1) go("souffle");
      } else if (v.ph === "souffle") {
        const q = Math.min(1, v.t / 1.25), m = bec(f);
        if (!v.bub) {
          vb = v.bub = new T.Sprite(new T.SpriteMaterial({ map: vbT, transparent: !0, depthWrite: !1, fog: !1 }));
          SF.add(vb);
        }
        v.anc = m.clone().add(new V3(0, f.ancH || 0.42 * (f.sc || 1) + 0.28, 0));
        const e = q * q * (3 - 2 * q);
        v.bub.position.copy(m).lerp(v.anc, e);
        v.bub.scale.setScalar(0.03 + 0.3 * e);
        v.bub.material.opacity = 0.95;
        f.vSouffle && f.vSouffle(q, v);
        if (q >= 1) carte(f, v), go("bulle");
      } else if (v.ph === "bulle") {
        if (!v.el) v.anc = v.anc || bec(f).add(new V3(0, f.ancH || 0.42 * (f.sc || 1) + 0.28, 0)), carte(f, v);
        if (v.bub) {
          const q = Math.min(1, v.t / 0.35);
          v.bub.scale.setScalar(0.33 + 0.25 * q);
          v.bub.material.opacity = 0.95 * (1 - q);
          if (q >= 1) SF.remove(v.bub), v.bub.material.dispose(), (v.bub = vb = null);
        }
        if (v.t > 0.3) go("lire");
      } else if (v.ph === "lire") {
        if (v.k < v.sp.length) {
          v.wt -= dt;
          if (v.wt <= 0) {
            const s = v.sp[v.k++];
            s.classList.add("v");
            v.wt = 0.24 + 0.028 * s.textContent.length;
            f.vLire && f.vLire(v.k);
            if (Math.random() < 0.12) f.blink = 0;
          }
        } else if ((v.fin -= dt) <= 0) depart(f);
      } else if (v.ph === "dep") {
        const q = Math.min(1, v.t / 1.4);
        if (f.vAdieu) f.vAdieu(q, v);
        else f.bank = 0.4 * Math.sin(q * TAU * 2) * (1 - q);
        if (q >= 1) {
          finVis(f);
          f.tgt.set(Math.sign(f.pos.x || 1) * B.x * rnd(0.6, 1), rnd(B.y0 + 0.4, B.y1), rnd(-2.4, -0.6));
          f.boost = 1;
          f.bt = rnd(12, 22);
          return yr;
        }
      }
      f.pos.copy(v.b);
      f.pos.x += v.dx;
      f.pos.z += v.dz;
      f.pos.y += v.dy;
      return yr;
    }
    return {
      bord, plancher, nageur, ecarter, presse, axe, ensemble, /* station de lavage (decors-2-lavage.js) */
      T, V3, tex, GM, rnd, TAU, G: Gt, B, eye, EG, EM, CHEEK_G, CHEEK_M, SMILE_G, SMILE_M, addRim, emote, burst, burstUpd,
      act, steer, face, pickT, rollAng, blinkUpd, shadowUpd, place, hitOn, food, np, nG, NN,
      trace, bulle, objet, bump, libre, sigPret, bouchePt, aMoi, poussiere, lueur, fxUpd, vieUpd, VIE, onde, propre, marque, visite, visUpd, depart, finVis, bec, SF, calme,
    };
  }

  /* ---------- animaux : synchronisés avec l'aquarium (catalogue inchangé) ---------- */
  const BANC = { neon: 4, cardinal: 3, danio: 3, rasbora: 5, hachette: 3, galaxie: 2 }; /* nombre de compagnons du meneur */
  /* qui nage ici : les poissons du joueur ; dans Calmos copie, plus ou moins ceux mis ou retirés pour essayer (galerie.js).
     L'essai est noté à part (aq:essai) : les vrais poissons, leurs repas et leurs noms ne changent pas. */
  A.voulus = (e) => {
    const on = new Set(aqOn(e).map((x) => x.id).filter((id) => A.especes[id]));
    if (true === window.__artf) {
      const X = st.get("aq:essai", {}) || {};
      for (const id in X) A.especes[id] && (X[id] ? on.add(id) : on.delete(id));
    }
    return on;
  };
  A.refaire = () => tank && sync(aqRead());
  const creer = (id) => {
    if (A.anim[id]) return;
    try {
      const f = A.especes[id](K);
      f.cid = id;
      A.anim[id] = f;
      /* v2008 : bancs, deux ou trois compagnons nagent avec le meneur */
      if (BANC[id]) {
        f.banc = [];
        for (let j = 0; j < BANC[id]; j++) {
          const s = A.especes[id](K);
          Object.assign(s, { cid: id, suit: f, slot: j, curious: !1 });
          s.sc = (s.sc || 1) * 0.88;
          s.g.scale.multiplyScalar(0.88);
          s.pos.copy(f.pos).add(new V3(rnd(-0.5, 0.5), rnd(-0.3, 0.3), rnd(-0.4, 0.4)));
          f.banc.push(s);
        }
      }
    } catch (x) {
      console.warn("AQ3", id, x);
    }
  };
  function sync(e) {
    const on = A.voulus(e);
    for (const id in A.anim)
      if (!on.has(id)) {
        const f = A.anim[id];
        [f, ...(f.banc || [])].forEach((f) => {
          K.finVis(f);
          f.dispose && f.dispose();
          SF.remove(f.g);
          SF.remove(f.sh);
          for (let i = hits.length - 1; i >= 0; i--) if (hits[i].userData.c === f) hits.splice(i, 1);
          const i = crs.indexOf(f);
          i >= 0 && crs.splice(i, 1);
        });
        delete A.anim[id];
      }
    const pas = [];
    /* poissons au lavis (lavis/) : peints par petites étapes, une par image, pour ouvrir l'aquarium sans à-coup */
    on.forEach((id) => {
      const E = A.especes[id];
      if (A.anim[id] || !E.etapes || E.pret) return creer(id);
      pas.push(() => E.pret || pas.unshift(...E.etapes(K)), () => (creer(id), A.anim[id] && (A.anim[id].popT = Gt.value), faims()));
    });
    const faims = () => {
      hung = {};
      try {
        const h = aqHg(e), g = aqGain(e, h).g;
        h.forEach((x, i) => A.anim[x.id] && (hung[x.id] = g[i]));
      } catch (x) {}
      labs.innerHTML = Object.keys(hung)
        .map((id) => `<span class="a3hg" data-id="${id}"><i>+${hung[id]} 🫧</i></span>`)
        .join("");
    };
    faims();
    const tour = (A.tourS = (A.tourS || 0) + 1);
    const suite = () => {
      if (tour !== A.tourS || !pas.length) return;
      try {
        pas.shift()();
      } catch (x) {
        console.warn("AQ3 lavis", x);
      }
      requestAnimationFrame(suite);
    };
    pas.length && requestAnimationFrame(suite);
  }
  /* point du monde (profondeur z) sous un point de l'écran (px CSS) ; bornes de nage (décor Patinoire) */
  A.monde = (x, y, z = 0) => {
    if (!tank || !C) return null;
    const r = fenR(),
      d = new V3(((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1), 0.5).unproject(C).sub(C.position).normalize();
    return C.position.clone().addScaledVector(d, (z - C.position.z) / d.z);
  };
  A.bornes = () => B;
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
    fenL.appendChild(o);
    setTimeout(() => o.remove(), 1900);
  }

  /* ---------- mise en page : le sable arrive là où les décors 2D sont posés ---------- */
  let avance = null; /* [largeur, hauteur] : préparation en cours, avant que le bassin soit à l'écran */
  const tailleFen = () => {
    if (avance) return avance;
    const v = window.AQVUE && AQVUE.fen(tank);
    return v ? [v.w, v.h] : [tank.clientWidth, tank.clientHeight];
  };
  /* vue : caméra de base (fenêtre au repos, en bas au centre) ; camVue() déplace ensuite son image */
  const CAM0 = [0, 2.2, 10], VISE0 = [0, -0.4, 0], ZP = -8.5; /* ZP : plan du pied des décors */
  let U = { w: 1, h: 1 }, fov0 = 45;
  function brouillard() {
    [SB.fog, SF.fog].forEach((f) => {
      const b = (f.userData && f.userData.b) || [8, 26];
      f.near = b[0];
      f.far = b[1];
    });
  }
  function camBase() {
    C.position.set(...CAM0);
    C.lookAt(...VISE0);
    C.updateMatrixWorld();
  }
  /* coin jardin : le massif de droite, très loin, reste au bord de l'écran quand on passe au jardin (sinon on voit où il s'arrête) */
  let decC = 0;
  function calerCote(d) {
    if (Math.abs(d - decC) < 1e-4) return;
    fondCotes.forEach((me) => me.userData.cote > 0 && (me.position.x += d - decC));
    /* les toiles du fond, très loin, bougent à peine : le jardin garde le beau milieu du paysage (k = 1 : la grotte suit l'écran) */
    fondLoin.forEach(([me, x, k]) => (me.position.x = x + d * (k || 0.8)));
    decC = d;
  }
  /* se promener et voir de loin (v2270, signalé le 1er janv. 2027 : « ça déplace un peu nos décors ») : la caméra ne bouge plus, c'est son IMAGE
     qui glisse et rétrécit, d'un bloc, exactement comme le bassin 2D (style() de vue.js). Avant, la caméra avançait de côté : le sable
     proche de la vitre défilait jusqu'à 1,8 fois plus vite que les décors posés dessus, qui avaient l'air de glisser. */
  function camVue() {
    const v = (window.AQVUE && AQVUE.etat()) || { ox: 0, oy: 0, s: 1 }, s = v.s || 1;
    camBase();
    C.fov = fov0;
    C.updateProjectionMatrix();
    calerCote(0);
    const e = C.projectionMatrix.elements;
    for (let c = 0; c < 16; c += 4) (e[c] = s * (e[c] - 2 * v.ox * e[c + 3])), (e[c + 1] = s * (e[c + 1] - 2 * v.oy * e[c + 3]));
    C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
    dirtyB = 1;
  }
  function fit() {
    const [w, h] = tailleFen();
    if (!w || !h) return;
    W = w;
    H = h;
    const dpr = window.devicePixelRatio || 1;
    RB.setPixelRatio(Math.min(dpr, 1.25));
    RB.setSize(w, h, !1);
    RF.setPixelRatio(Math.min(dpr, window.CalmosIPS ? CalmosIPS.net() : 2));
    RF.setSize(w, h, !1);
    C.aspect = w / h;
    /* écran large (tablette en paysage) : on resserre le champ pour que les animaux gardent leur taille */
    C.fov = fov0 = C.aspect > 1 ? 45 / Math.min(1.7, Math.sqrt(C.aspect)) : 45;
    C.updateProjectionMatrix();
    camBase();
    const at = (nx, ny, z) => {
      const d = new V3(nx, ny, 0.5).unproject(C).sub(C.position).normalize(), t = (z - C.position.z) / d.z;
      return C.position.clone().addScaledVector(d, t);
    };
    const sb = !tank || avance || tank.closest(".aqfs") ? 0.14 * innerHeight : 0,
      hf = Math.min(0.55, 0.16 + sb / h),
      sy = at(0, -1 + 2 * hf, -8.5).y - 0.02;
    BG.position.y = sy + 2.45;
    B.sy = sy;
    { const F = C.getWorldDirection(new V3()), h = new V3().setFromMatrixColumn(C.matrixWorld, 1); B.vue = { y: C.position.y, z: C.position.z, fy: F.y, fz: F.z, hy: h.y, hz: h.z, t: Math.tan((C.fov * Math.PI) / 360) }; } /* caméra de base, pour bord(z) */
    /* bassin agrandi (AQVUE.taille) : la nage couvre tout le bassin, pas seulement l'écran ; haut = haut du bassin, en unités de l'écran */
    const tl = (window.AQVUE && AQVUE.taille()) || [1, 1], haut = 2 * tl[1] - 1;
    U = { w: 2 * at(1, 0, ZP).x, h: at(0, 1, ZP).y - at(0, -1, ZP).y };
    B.x = Math.max(0.5, at(tl[0], 0, 0).x - 0.6);
    B.y0 = sy + 0.55;
    placeCotes();
    placeFont();
    placeGrotte(at);
    placeEcran(at);
    B.y1 = Math.max(B.y0 + 1, at(0, haut - (2 * Math.min(230, h * 0.27)) / h, 0).y - 0.35);
    if (ecran && ecran.D.haut) B.y1 = Math.max(B.y0 + 1, Math.min(B.y1, at(0, 1 - 2 * ecran.D.haut, 0).y)); /* sous la ligne d'eau peinte */
    surf.position.y = Math.max(sy + 6, at(0, haut, -6).y + 0.4, at(0, haut - 0.1 * tl[1], -19).y); /* -19 : bord du fond, juste sous le haut du bassin */
    if (!A.bq) {
      A.bq = 1;
      for (let i = 0; i < NB; i++) bp[i * 3 + 1] = rnd(sy, sy + 7);
      placeFont(1);
    }
    crs.forEach((f) => {
      f.pos.x = T.MathUtils.clamp(f.pos.x, -B.x, B.x);
      f.pos.y = T.MathUtils.clamp(f.pos.y, B.y0, B.y1);
    });
    camVue();
    dirtyB = 1;
  }
  A.vue = () => C && tank && camVue();
  A.refit = () => C && tank && fit();
  A.lacher = () => drag && up();
  function lumiere() {
    const g = typeof GS === "number" ? GS : 1;
    const lu = AQNUIT.maj(tank, wId, g, W, H);
    if (lu && luneN && lu.cle !== luneN.cle) {
      const u = luneN.m.material.uniforms, t = new T.CanvasTexture(lu.cv);
      t.minFilter = T.LinearFilter;
      t.generateMipmaps = !1;
      u.t.value && u.t.value.dispose();
      u.t.value = t;
      luneN.cle = lu.cle;
      dirtyB = 1;
    }
    if (g === jour || (g > 0 && g < 1 && Math.abs(g - jour) < 0.01)) return;
    jour = g;
    /* nuit en couleur (v2043) : lumières, sable, reflets et plancton prennent la teinte du monde (nuit.js) ; g = 1 → valeurs du jour */
    const n = 1 - g, N = AQNUIT.pal(wId), col = (c) => new T.Color(c), lin = (h) => col(h).convertSRGBToLinear();
    lightsF.forEach(([l, i], k) => {
      const j = l.userData.jour || (l.userData.jour = l.color.clone());
      l.intensity = i * (1 + (k === 2 ? 0.14 : -0.33) * n);
      l.color.copy(j).lerp(col(N.l[k]), n);
    });
    if (grotte) {
      /* une seule peinture, teintée la nuit : ni voile ni clair de lune sous terre */
      const b = col(0xffffff);
      grotte.M.forEach(([m, t, o0, o1, me]) => (t ? m.color.copy(m.userData.j || (m.userData.j = m.color.clone())).multiply(b.clone().lerp(t, n)) : ((m.opacity = o0 + (o1 - o0) * n), (me.visible = m.opacity > 0))));
      SB.fog.color.set(grotte.F.brume).lerp(col(grotte.F.brumeNuit), n);
    }
    if (ecran) nuitEcran(n);
    if (voileN) {
      voileN.visible = luneN.m.visible = n > 0 && !grotte && !ecran;
      N.v.forEach((c, k) => voileN.material.uniforms.v.value[k].set(c));
      voileN.material.uniforms.n.value = luneN.m.material.uniforms.n.value = n;
    }
    fondNuit.forEach(([m, mn]) => ((m.opacity = g), (mn.material.opacity = n), (mn.visible = n > 0)));
    if (nuitB) {
      sandM.color.setRGB(...["r", "g", "b"].map((c, k) => nuitB.s[c] * (1 + (N.sable[k] - 1) * n)));
      if (ecran) sandM.color.set(ecran.D.sol[0]).lerp(col(ecran.D.sol[1]), n);
      causM.forEach((m, k) => ((m.opacity = nuitB.c[k] * (1 + 1.24 * n)), m.color.set(0xffffff).lerp(col(`rgb(${N.lune})`), n)));
      moteM.color.copy(nuitB.m).lerp(col(N.lu[0]), n);
      moteM.size = 0.07 * (1 + 0.4 * n);
    }
    if (font) font.n.material.opacity = n;
    dirtyB = 1;
  }

  /* ---------- branchement sur #tank (survit aux rafraîchissements de l'aquarium) ---------- */
  let fenSale = 1, fenRO = null;
  function attach(t, on) {
    finPrep();
    tank = t;
    fenSale = 1;
    if (window.ResizeObserver) {
      fenRO || (fenRO = new ResizeObserver(() => (fenSale = 1)));
      fenRO.disconnect();
      const fe = t.closest(".aqfs") || t.parentElement;
      fe && fenRO.observe(fe);
    }
    t.classList.add("g3");
    /* bassin redessiné (aquaRefresh) alors que la 3D était déjà là : pas de nouveau fondu. La classe est posée AVANT les canvas :
       après, fit() avait déjà fait calculer leur opacité à 0 et le décor s'éteignait puis revenait en 0,6 s (v2085) */
    on && t.classList.add("g3on");
    const ph = t.querySelector(":scope > .aq3p");
    if (ph) ph.after(cvB, tint), setTimeout(() => ph.remove(), 900); /* la photo reste dessous le temps du fondu */
    else t.prepend(cvB, tint);
    t.insertBefore(cvF, t.querySelector(".aqm-haze"));
    t.insertBefore(labs, cvF.nextSibling);
    t.appendChild(fenL);
    t.querySelectorAll(".fx.x3").forEach((x) => x.remove());
    crs.forEach((f) => K.finVis(f));
    t.addEventListener("pointerdown", down, !0);
    t.addEventListener("pointermove", survol, { passive: !0 });
    const e = aqRead();
    (e.w || "nuit") !== wId && theme(e.w || "nuit");
    sync(e);
    sale = !!t.querySelector("#aqstw");
    t.classList.toggle("a3sale", sale);
    fit();
    jour = -1;
    lumiere();
    dirtyB = 1;
    fondFait = [wId, W, H];
    on || requestAnimationFrame(() => t.classList.add("g3on"));
  }
  function start(on) {
    const t = document.getElementById("tank");
    if (!t || !A.ok) return;
    t !== tank && attach(t, on);
    raf || (last = 0, (raf = requestAnimationFrame(loop)));
  }
  /* 3D impossible : l'ancien bassin 2D reprend sa place (le #tank avait reçu g3 dès l'ouverture) */
  const rate = () => {
    const t = document.getElementById("tank");
    t && t !== tank && t.classList.remove("g3");
  };
  /* ---------- tout préparer d'avance (signalé, 31 déc. 2026 : « il prend du temps comme à charger les trucs et bug ») ----------
     Avant, tout se faisait au moment d'ouvrir : l'écran figeait, puis les poissons arrivaient un par un, avec un à-coup chacun.
     Maintenant le même travail (moteur, décor plan par plan, poissons, programmes et textures de la carte graphique) est une file de
     petites étapes : une à la fois, au calme, pendant que la page d'accueil est affichée ; ou, si on ouvre avant la fin, quelques
     millisecondes par image, et le bassin apparaît d'un coup, poissons compris. */
  let file = null, montre = null, essai = 0, fondFait = null; /* [aquarium, largeur, hauteur] du décor prêt */
  /* ---------- photo du décor (vidéo du 1er janv. 2027 : une demi-seconde d'eau vide à l'ouverture) ----------
     Quand la scène n'est pas encore prête (app qui s'ouvre), le bassin montre la photo de sa dernière ouverture, et la vraie scène
     apparaît par-dessus, à la même place. Une seule photo gardée sur l'appareil (localStorage « aqphoto », jamais synchronisée). */
  let photoA = null, photoV; /* photoA = { t : heure de la prise, v : vue à l'ouverture } */
  const vueCle = () => {
    const v = (window.AQVUE && AQVUE.etat()) || { ox: 0, oy: 0, s: 1 };
    return v.z ? "" : [v.ox, v.oy, v.s].map((n) => (+n || 0).toFixed(3)).join();
  };
  const soleil = () => (typeof GS === "number" ? GS : 1);
  const photoLue = () => {
    if (photoV === undefined)
      try {
        photoV = JSON.parse(localStorage.getItem("aqphoto"));
      } catch (x) {
        photoV = null;
      }
    return photoV;
  };
  const photoOk = (p, w, r, g, e) => !!p && p.w === w && Math.abs(p.r / r - 1) < 0.04 && Math.abs(p.g - g) < e;
  const photoPoser = () => {
    const t = document.getElementById("tank"), p = photoLue();
    if (!t || t === tank || !t.classList.contains("g3") || t.querySelector(":scope > .aq3p")) return;
    if (!photoOk(p, aqRead().w || "nuit", innerWidth / innerHeight, soleil(), 0.12)) return;
    const i = new Image();
    i.className = "aq3 aq3p";
    i.alt = "";
    i.decoding = "sync";
    i.src = p.i;
    t.prepend(i);
  };
  /* juste après le dessin du fond, vue immobile : copie réduite, enregistrée sans bloquer */
  const photoPrendre = () => {
    const a = photoA, r = W / H, g = soleil(), w = wId;
    photoA = null;
    if (!a.v || a.v !== vueCle() || photoOk(photoLue(), w, r, g, 0.04)) return;
    try {
      const c = document.createElement("canvas");
      c.width = 360;
      c.height = Math.round(360 / r);
      c.getContext("2d").drawImage(cvB, 0, 0, c.width, c.height);
      c.toBlob((b) => {
        if (!b || b.size > 90000) return;
        const f = new FileReader();
        f.onload = () => {
          photoV = { w, r, g, i: f.result };
          try {
            localStorage.setItem("aqphoto", JSON.stringify(photoV));
          } catch (x) {}
        };
        f.readAsDataURL(b);
      }, "image/jpeg", 0.74);
    } catch (x) {}
  };
  /* dessine UN objet de la scène : sa texture et son programme partent à la carte graphique sans tout bloquer */
  const chauffer = (R, S, racine) => {
    const L = [];
    racine.traverse((o) => (o.isMesh || o.isPoints || o.isSprite) && L.push(o));
    return L.map((o) => () => {
      const v = [], fc = o.frustumCulled;
      S.traverse((q) => (q.isMesh || q.isPoints || q.isSprite) && v.push([q, q.visible]));
      const pv = [];
      for (let q = o.parent; q; q = q.parent) pv.push([q, q.visible]), (q.visible = !0);
      v.forEach(([q]) => (q.visible = q === o));
      o.frustumCulled = !1;
      try {
        R.render(S, C);
      } finally {
        o.frustumCulled = fc;
        v.forEach(([q, x]) => (q.visible = x));
        pv.forEach(([q, x]) => (q.visible = x));
      }
    });
  };
  const preparer = () => {
    /* __aqin : lire l'aquarium qui s'ouvrira (le dernier choisi), pas le premier (jardins.js) */
    const av = window.__aqin;
    window.__aqin = 1;
    try {
      return etapesPrep();
    } finally {
      window.__aqin = av;
    }
  };
  const etapesPrep = () => {
    const v = window.AQVUE && AQVUE.fen(document.getElementById("tank")), e = aqRead(), w = e.w || "nuit", cle = [w, ...(v ? [v.w, v.h] : [innerWidth, innerHeight])];
    /* décor déjà prêt (préparé à l'accueil, ou bassin déjà ouvert) : rien à refaire. À 2 % près (v2281) : la fenêtre du bassin et celle de
       l'accueil ne sont pas toujours arrondies pareil, et pour un seul pixel tout le décor était refait pendant l'ouverture */
    const pareil = !!fondFait && fondFait[0] === w && [1, 2].every((i) => Math.abs(fondFait[i] / cle[i] - 1) < 0.02);
    const fond = A.ok && w === wId && pareil ? [] : [
      () => A.ok || init() || (file = null),
      () => {
        avance = v ? [v.w, v.h] : [innerWidth, innerHeight];
        w !== wId && theme(w);
      },
      () => {
        jour = -1;
        fit();
        lumiere();
        const R = ecran;
        if (!R || !R.G || !file) return;
        const n = 1 - (typeof GS === "number" ? GS : 1);
        file.unshift(...[0, 1].flatMap((N) => ((N ? n > 0 : n < 1) ? R.M.filter((P) => !P.t[N]).map((P) => () => ecran === R && peintEcran(P, N)) : [])));
      },
      () => ((avance = null), (jour = -1), ecran && lumiere()),
      () => file && file.unshift(...chauffer(RB, SB, SB), () => (fondFait = cle)),
    ];
    const poissons = [...A.voulus(e)].flatMap((id) => {
      const E = A.especes[id];
      if (A.anim[id]) return [];
      return [
        () => A.anim[id] || !E.etapes || E.pret || (file && file.unshift(...E.etapes(K))),
        () => A.anim[id] || (creer(id), file && A.anim[id] && file.unshift(...chauffer(RF, SF, A.anim[id].g))),
      ];
    });
    return [...fond, ...poissons];
  };
  const finPrep = () => {
    file = null;
    avance = null;
  };
  const etape = () => {
    try {
      file.shift()();
    } catch (x) {
      console.warn("AQ3 préparation", x);
    }
    file && !file.length && finPrep();
  };
  /* au calme : page d'accueil affichée, pas de doigt à l'écran, une étape à la fois */
  let doigtT = 0;
  ["pointerdown", "pointermove", "touchmove", "wheel", "keydown"].forEach((t) => addEventListener(t, () => (doigtT = performance.now()), { passive: !0, capture: !0 }));
  const auCalme = () => {
    if (A.ko) return;
    if (montre) return void setTimeout(auCalme, 1500);
    const nav = document.getElementById("nav"),
      libre = !document.hidden && nav && !nav.hidden && nav.offsetHeight > 0 && !document.getElementById("tank") && !document.body.classList.contains("dbut") && performance.now() - doigtT > 450;
    if (!libre) return void setTimeout(auCalme, essai++ < 60 ? 400 : 1500);
    const pas = (temps) => {
      if (montre || A.ko) return void auCalme();
      if (!window.THREE) return void charger().then(() => setTimeout(auCalme, 60)).catch(() => {});
      if (!file) file = preparer();
      if (!file.length) {
        finPrep();
        /* ensuite les petites images de la boutique (boutique-v2.js) ; puis tout est prêt : on regarde de temps en temps (nouveau poisson, autre bassin) */
        let encore = !1;
        try {
          encore = !!(window.BQ && BQ.avancer && BQ.avancer());
        } catch (x) {}
        return void setTimeout(auCalme, encore ? 300 : 5000);
      }
      /* plusieurs étapes de suite quand l'appareil a du temps libre (v2281) */
      do etape();
      while (file && temps && temps.timeRemaining && temps.timeRemaining() > 7 && performance.now() - doigtT > 450);
      setTimeout(auCalme, file ? 45 : 1500);
    };
    window.requestIdleCallback ? requestIdleCallback(pas, { timeout: 700 }) : setTimeout(pas, 30);
  };
  const ouvert = (on) => (start(on), (photoA = { t: performance.now() + 750, v: vueCle() }));
  A.ouvrir = () => {
    SONEAU.preparer();
    if (A.ko) return rate();
    const t0 = performance.now(), moi = (montre = {});
    window.THREE || photoPoser();
    charger()
      .then(() => {
        /* au plus 1,6 s d'attente : ce qui manque encore (bassin très peuplé) arrive ensuite, un poisson à la fois */
        if (!file) file = preparer();
        if (!file.length) return finPrep(), (montre = null), ouvert(!0); /* tout est prêt : le bassin s'affiche complet, sans fondu sur de l'eau vide (v2281) */
        photoPoser();
        const suite = () => {
          if (montre !== moi) return;
          const n = performance.now();
          if (!document.getElementById("tank")) return finPrep(), void (montre = null);
          while (file && (!A.ok || performance.now() - n < 9)) etape();
          if (file && n - t0 < 1600) return void requestAnimationFrame(suite);
          finPrep();
          montre = null;
          A.ok ? ouvert() : rate();
        };
        suite();
      })
      .catch(() => ((montre = null), rate()));
  };
  /* petits téléphones (2 Go et moins) : seulement le moteur d'avance, pas la scène */
  addEventListener("load", () => setTimeout(() => (navigator.deviceMemory || 8) > 2 ? auCalme() : window.THREE || A.ko || charger().catch(() => {}), 1200));

  /* ---------- toucher : réaction, appel en glissant le doigt ---------- */
  /* Toucher un animal = voir SON geste (v2239, demandé : trop souvent, seulement des cœurs).
     Libre ou au repos : tout de suite. Déjà en plein geste : il le refait juste après. Pris par une habitude : dès qu'il a fini.
     Le cœur seul reste pour le repas et la sieste, et le geste suit s'il se libère. f.direct (moteur au lavis) : toujours prêt. */
  const geste = (f) => {
    f.tapQ = 0;
    f.tap();
    f.gesteT = Math.max(0.8, f.busy || 0, f.direct ? 0 : f.pause || 0);
  };
  A.toucher = (f) => {
    if (f.suit && f.direct && crs.includes(f.suit)) f.bond(), (f = f.suit); /* un compagnon touché : il sursaute, et c'est tout le banc qui répond */
    f.bond && f.bond(); /* moteur au lavis : quelque chose se passe TOUJOURS, tout de suite, même en plein repas ou en plein geste */
    if (f.mange || f.couche || f.vis) return void ((f.tapQ = 8), (f.joy = 1), f.vis || K.emote(f, "heart"));
    const reste = Math.max(f.busy || 0, f.pause || 0);
    if (f.gesteT > 0 && f.change && f.change()) geste(f); /* encore un clic : on passe au geste suivant, sans attendre la fin */
    else if (f.gesteT > 0) (f.tapQ = Math.max(f.gesteT, reste) + 3), (f.wig = Math.max(f.wig || 0, 0.5)), f.encore && f.encore();
    else if (reste > 0 && !f.direct) (f.tapQ = reste + 3), (f.wig = 1), (f.joy = 1);
    else geste(f);
  };
  A.apresUpdate = (f, dt) => {
    /* minuterie « occupé » : bien des espèces la posent sans jamais la redescendre. Elles restaient occupées pour toujours après
       un toucher (cœurs seulement, plus d'habitudes, bassin gardé à pleine vitesse) : si elle n'a pas bougé, on la descend ici. */
    if (f.busy > 0 && f.busy === f.busyV) f.busy = Math.max(0, f.busy - dt);
    f.busyV = f.busy;
    f.gesteT > 0 && (f.gesteT -= dt);
    if (f.tapQ > 0 && (f.tapQ -= dt) > 0 && !f.vis && !f.mange && !f.couche && !(f.gesteT > 0) && (f.direct || !(f.pause > 0 || f.busy > 0))) geste(f);
  };
  const rc = { r: null, n: null };
  let drag = 0, lastCall = null;
  const fenR = () => { const e = cvF && cvF.isConnected ? cvF : tank; return e ? e.getBoundingClientRect() : { left: 0, top: 0, right: W, bottom: H, width: W, height: H }; }; /* préparé d'avance : pas encore de bassin */
  function ray(e) {
    rc.r = rc.r || new T.Raycaster();
    rc.n = rc.n || new T.Vector2();
    const r = fenR();
    rc.n.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rc.r.setFromCamera(rc.n, C);
  }
  function call() {
    const pl = new T.Plane(new V3(0, 0, 1), 0), hit = new V3();
    if (!rc.r.ray.intersectPlane(pl, hit)) return;
    let best = null, bd = 1e9;
    crs.forEach((f) => {
      if (f.suit) return;
      const d = f.pos.distanceTo(hit);
      if (d < bd) (bd = d), (best = f);
    });
    if (!best) return;
    if (best !== lastCall) (lastCall = best), K.emote(best, "bang"), (best.mode = null), (best.rest = !1);
    best.tgt.set(T.MathUtils.clamp(hit.x, -B.x, B.x), T.MathUtils.clamp(hit.y, B.y0, B.y1), 0);
    best.boost = 1.5;
    best.appel = 2;
  }
  const mv = (e) => drag && tank && (ray(e), call());
  const up = () => {
    drag = 0;
    lastCall = null;
    removeEventListener("pointermove", mv);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
  };
  /* l'animal sous le pointeur (le corps d'abord, puis tout ce qui est assez près) */
  function trouver(e) {
    const mini = tank.classList.contains("aqov") ? 24 : 44; /* vue d'ensemble : tout est petit, il faut garder de l'eau à toucher */
    ray(e);
    let hs = rc.r.intersectObjects(hits, !1);
    if (!hs.length) {
      /* toucher généreux : un doigt posé tout près d'un animal compte aussi (bords fins, nageoires, petits poissons) */
      const r = fenR(), v = new V3(), w = new V3();
      let bf = null, bd = 1e9;
      crs.forEach((f) => {
        if (f.zone) {
          /* poissons au lavis : tout l'animal compte, du nez au bout de la queue et des voiles, là où on le VOIT */
          const Z = f.zone(), P = (q) => (v.copy(q).project(C), [(v.x * 0.5 + 0.5) * r.width + r.left, (-v.y * 0.5 + 0.5) * r.height + r.top]), a = P(Z[0]), b = P(Z[1]), h = P(Z[2]), l = P(Z[3]);
          const R = Math.max(mini, 0.6 * Math.hypot(h[0] - l[0], h[1] - l[1])), ux = b[0] - a[0], uy = b[1] - a[1], q = Math.max(0, Math.min(1, ((e.clientX - a[0]) * ux + (e.clientY - a[1]) * uy) / (ux * ux + uy * uy || 1)));
          const d = Math.hypot(e.clientX - a[0] - ux * q, e.clientY - a[1] - uy * q);
          return void (d < R && d < bd && ((bd = d), (bf = f)));
        }
        v.copy(f.pos).project(C);
        w.copy(f.pos).add(new V3(0.45 * (f.sc || 1), 0, 0)).project(C);
        const x = (v.x * 0.5 + 0.5) * r.width + r.left, y = (-v.y * 0.5 + 0.5) * r.height + r.top;
        const R = Math.max(mini, Math.abs(w.x - v.x) * 0.5 * r.width * 1.1), d = Math.hypot(e.clientX - x, e.clientY - y);
        if (v.z < 1 && d < R && d < bd) (bd = d), (bf = f);
      });
      if (bf) hs = [{ object: { userData: { c: bf } } }];
    }
    return hs.length ? hs[0].object.userData.c : null;
  }
  /* souris : la main apparaît au-dessus d'un animal, et il regarde le curseur ; on sait ainsi qu'il répond (demandé, 31 déc. 2026) */
  /* vue.js : y a-t-il un animal ici ? */
  A.sous = (e) => {
    if (!tank || !C || !crs.length || sale || tank.closest(".gdn") || e.target.closest("button,a,input,.aqstw,.a3q,.cj,.cjplg")) return null;
    ray(e);
    return trouver(e);
  };
  let svT = 0;
  function survol(e) {
    if (e.pointerType !== "mouse" || drag || !tank || !crs.length || sale || (typeof aqEd !== "undefined" && aqEd) || tank.closest(".gdn")) return;
    const n = performance.now();
    if (n - svT < 70) return;
    svT = n;
    let f = null;
    if (!e.target.closest("button,a,input,.aqstw,.a3q,.cj,.cjplg")) ray(e), (f = trouver(e));
    tank.style.cursor = f ? "pointer" : "";
    if (f && !f.vis && f.regarde) f.regarde(rc.r.ray);
  }
  function down(e) {
    if (!tank || !crs.length || sale || (typeof aqEd !== "undefined" && aqEd) || tank.closest(".gdn")) return;
    if (e.target.closest("button,a,input,.aqstw,.a3q,.cj,.cjplg")) return; /* au jardin, on ne touche pas aux poissons de l'autre côté */
    ray(e);
    const f = trouver(e);
    if (f) {
      e.stopPropagation();
      e.preventDefault();
      const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
      addEventListener("click", sw, { capture: !0, once: !0 });
      setTimeout(() => removeEventListener("click", sw, !0), 700);
      if (f.vis) return void (f.vis.ph === "lire" ? K.depart(f) : f.bond && f.bond());
      try {
        SONEAU.toucher(hs_(f.cid) % 9);
      } catch (x) {}
      A.toucher(f);
      vib(10);
      return;
    }
    if (e.target.closest(".dc,.fx,.pl,.cjp")) return;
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
    /* chaque animal reçoit sa portion, lâchée au-dessus de lui ; il la mangera en entier */
    let place = K.NN - K.food.length, i = 0;
    const por = Math.max(1, Math.min(3, Math.floor(place / Math.max(1, L.reduce((a, f) => a + (f.portion || 3) / 3, 0)))));
    L.forEach((f) => {
      /* animal qui ne mange pas de flocons (le poisson kombucha boit le sien) */
      if (f.boisson) return void (f.faim = 0);
      const k = Math.min(place, Math.round(((f.portion || 3) * por) / 3));
      f.faim = Math.max(1, k);
      for (let j = 0; j < k; j++, place--)
        K.food.push({
          p: new V3(T.MathUtils.clamp(f.pos.x + rnd(-0.5, 0.5), -B.x, B.x), Math.min(f.pos.y + 1.1, B.y1) + rnd(-0.15, 0.25), T.MathUtils.clamp(f.pos.z + rnd(-0.4, 0.4), -5.5, 1)),
          v: rnd(0.22, 0.34),
          w: rnd(0, TAU),
          wait: i++ * 0.07 + rnd(0, 0.15),
          eat: 0,
          sol: 0,
          own: f,
        });
    });
    L.forEach((f) => {
      if (f.boisson) return void f.boisson();
      f.mange = 1;
      f.mode = null;
      f.rest = !1;
      f.vise = null;
      f.wig = 1;
      f.joy = 1;
      f.boost = 0.6;
    });
  };
  /* tout ce qui est attaché au corps (bec, couronne, traînes, ailerons…) suit l'ondulation peinte dans le
     shader du corps (WAVE de especes-3d.js) : décalage + inclinaison au point d'attache, posés juste avant le
     rendu puis retirés, pour que le code des espèces garde ses propres positions. */
  let cQ, cY, cBx;
  const ondMat = (o) => {
    let w = 0;
    o.traverse((x) => x.material && x.material.userData && x.material.userData.ondule && (w = 1));
    return w;
  };
  function coller(f, on) {
    const g = f.g, U = f.U;
    if (g && f.popT !== undefined) {
      if (on) {
        const q = (Gt.value - f.popT) / 0.32;
        f.popK = q >= 0 && q < 1 ? 1 + 0.16 * Math.sin(q * Math.PI) : 1;
        g.scale.multiplyScalar(f.popK);
      } else g.scale.multiplyScalar(1 / (f.popK || 1));
    }
    if (!g || !U || !U.uA || !U.uT) return;
    if (!cQ) (cQ = new T.Quaternion()), (cY = new V3(0, 1, 0)), (cBx = new T.Box3());
    if (g.userData.vague === undefined) g.userData.vague = ondMat(g);
    if (!g.userData.vague) return;
    const uA = U.uA.value, uT = U.uT.value;
    for (const c of g.children) {
      const u = c.userData;
      if (u.ond === undefined) u.ond = ondMat(c);
      if (u.ond) continue;
      if (on) {
        if (u.dx0 === undefined) {
          g.matrixWorld.identity();
          c.updateMatrixWorld(!0);
          cBx.setFromObject(c);
          g.updateMatrixWorld(!0);
          const ok = isFinite(cBx.min.x);
          u.dx0 = ok ? cBx.min.x - c.position.x : 0;
          u.dx1 = ok ? cBx.max.x - c.position.x : 0;
        }
        const dx = Math.min(Math.max(0, u.dx0), u.dx1), xa = c.position.x + dx, kq = (1 - xa) * 0.5, ph = uT - 2.3 * (1 - xa);
        const w = uA * kq * kq * Math.sin(ph), th = -Math.atan(uA * (kq * kq * 2.3 * Math.cos(ph) - kq * Math.sin(ph)));
        cQ.setFromAxisAngle(cY, th);
        c.quaternion.premultiply(cQ);
        u.cz = w + dx * Math.sin(th);
        u.cx = -dx * (Math.cos(th) - 1);
        c.position.z += u.cz;
        c.position.x += u.cx;
        u.th = th;
      } else if (u.th !== undefined) {
        c.position.z -= u.cz;
        c.position.x -= u.cx;
        cQ.setFromAxisAngle(cY, -u.th);
        c.quaternion.premultiply(cQ);
        u.th = undefined;
      }
    }
  }
  function foodUpd(dt) {
    const F = K.food, np = K.np;
    for (let i = F.length - 1; i >= 0; i--) {
      const n = F[i];
      if (n.wait > 0) {
        n.wait -= dt;
        continue;
      }
      const bas = n.p.z < -3.6 ? B.sy + 0.12 : Math.max(B.sy + 0.12, B.y0 - 0.1, K.bord(n.p.z) + 0.35), garde = n.own && n.own.mange && A.anim[n.own.cid];
      if (n.eat || (n.sol += n.p.y <= bas && !garde ? dt : 0) > 7) {
        F.splice(i, 1);
        continue;
      }
      if (n.p.y > bas) {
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

  /* un animal de plus, qui n'entre pas dans le bassin : le geste d'un banc en a besoin dans la fiche et la galerie (lavis/lot-3.js) */
  A.figurant = (id) => {
    const avant = new Set(SF.children), f = A.especes[id](K), i = crs.indexOf(f);
    SF.children.filter((o) => !avant.has(o)).forEach((o) => SF.remove(o));
    i >= 0 && crs.splice(i, 1);
    for (let j = hits.length - 1; j >= 0; j--) if (hits[j].userData.c === f) hits.splice(j, 1);
    return f;
  };
  /* ---------- aperçu d'adoption (déc. 2026) : un seul animal, nageant sur place, dans un petit rendu à part.
     Pour chauffer le moins possible : l'aquarium (caché sous la fiche) est figé tant que l'aperçu est ouvert,
     30 images/s au plus, résolution ≤ 2×, une seule image en mode calme ; tout est libéré à la fermeture. ---------- */
  let PV = null;
  A.apercu = (cv, id) => {
    A.finApercu();
    if (!A.ok || !A.especes[id] || !cv) return !1;
    let f, R, amis = [];
    const avant = new Set(SF.children);
    try {
      f = A.especes[id](K);
      /* rasbora galaxie (demandé) : la fiche montre le petit banc, pas un poisson seul */
      const PB = { galaxie: [[-0.62, 0.4, -0.35], [-0.5, -0.42, 0.12]], neon: [[-0.44, 0.3, -0.3], [-0.4, -0.3, 0.16], [-0.86, 0.1, 0.05], [-0.98, -0.34, -0.34]], rasbora: [[-0.42, 0.34, -0.3], [-0.4, -0.34, 0.16], [-0.84, 0.06, 0.1], [-0.92, 0.46, -0.1], [-0.96, -0.38, -0.34]] }[id];
      if (PB)
        amis = PB.map((d) => {
          const a = A.especes[id](K);
          a.dec = new V3(...d);
          a.g.scale.multiplyScalar(0.88);
          a.sc *= 0.88;
          return a;
        });
      f.fiche = 1; f.cid = f.cid || id; /* il est dans la fiche ou la galerie, pas dans le bassin */
      if (PB && f.direct) f.banc = amis; /* au lavis : le geste du banc les mène aussi (f.mene) */
      /* poissons qui s'achètent ensemble (AQGRP) : tout le groupe, chacun à sa place */
      const G = aqGrN(id);
      G &&
        G.ids.forEach((k, i) => {
          if (!i) return;
          const a = A.especes[k](K), v = G.v3[i];
          a.dec = new V3(v[0], v[1], v[2]);
          a.tour = v[3] ? Math.PI : 0;
          a.gr = 1;
          amis.push(a);
        });
    } catch (x) {
      console.warn("AQ3 apercu", id, x);
      return !1;
    }
    /* l'animal ne doit pas vivre dans le bassin : on retire ce que sa création y a ajouté */
    SF.children.filter((o) => !avant.has(o)).forEach((o) => SF.remove(o));
    [f, ...amis].forEach((f) => {
      const i = crs.indexOf(f);
      i >= 0 && crs.splice(i, 1);
      for (let j = hits.length - 1; j >= 0; j--) if (hits[j].userData.c === f) hits.splice(j, 1);
    });
    try {
      R = new T.WebGLRenderer({ canvas: cv, antialias: !0, alpha: !0, powerPreference: "low-power" });
    } catch (x) {
      return !1;
    }
    R.outputEncoding = T.sRGBEncoding;
    R.setClearColor(0, 0);
    const S = new T.Scene(), Cp = new T.PerspectiveCamera(30, 1, 0.1, 80);
    const a = new T.HemisphereLight(0xd6f2ff, 0x4a6a58, 0.9), d = new T.DirectionalLight(0xfff4e2, 1.1), r = new T.DirectionalLight(0x9fdcff, 0.5);
    d.position.set(2, 7, 5);
    r.position.set(-4, 3, -5);
    S.add(a, d, r, f.g, ...amis.map((o) => o.g));
    /* cadrage : boîte de l'animal de profil, centrée, qui remplit ~70 % du cadre */
    f.pos.set(0, 0, 0);
    f.vel.set(0, 0, 0);
    f.yaw = 0;
    f.bank = f.pitch = 0;
    /* une image de mise à jour avant de mesurer (bancs : les poissons se placent dans update) */
    try {
      f.pause = 9;
      for (let k = 0; k < 90; k++) (f.vel.set(0, 0, 0), f.pos.set(0, 0, 0), f.update(0.033));
    } catch (x) {}
    f.pos.set(0, 0, 0);
    f.g.position.set(0, 0, 0);
    f.g.rotation.set(0, 0, 0);
    f.g.updateMatrixWorld(!0);
    /* les amis du banc nagent autour du meneur, chacun à son rythme */
    const suivreA = (dt, t) =>
      amis.forEach((o, i) => {
        /* pendant la joie, un poisson du groupe fait aussi son geste (moteur laissé libre) */
        if (o.mene) { try { o.update(dt); } catch (x) {} (o.pv = o.pv || new V3()).copy(o.g.position); o.ry0 = o.g.rotation.y; return void (o.ap = 1); }
        (o.gr && PV && PV.joie > 0) || ((o.pause = 9), o.vel.set(0, 0, 0), o.pos.set(0, 0, 0));
        try {
          o.update(dt);
        } catch (x) {}
        const p0 = o.ap ? (o.p0 || (o.p0 = new V3())).copy(o.pv) : null, r0 = o.ry0;
        o.g.position.copy(o.dec).applyAxisAngle(new V3(0, 1, 0), f.g.rotation.y).add(f.g.position);
        o.g.position.y += 0.025 * Math.sin(t * 1.4 + i * 2.1);
        o.g.rotation.set(f.g.rotation.x * 0.5, f.g.rotation.y * (o.tour ? -1 : 1) + (o.tour || 0) + 0.07 * Math.sin(t * 0.7 + i * 1.9), f.g.rotation.z);
        /* après un geste du banc : il regagne sa place en douceur */
        if (p0) { const q = 1 - Math.exp(-dt * 3); o.g.position.copy(p0.lerp(o.g.position, q)); const e = o.g.rotation.y - r0, d = Math.atan2(Math.sin(e), Math.cos(e)); o.g.rotation.y = r0 + d * q; if (p0.distanceTo(o.pv) < 1e-4 && Math.abs(d) < 0.02) o.ap = 0; }
        (o.pv = o.pv || new V3()).copy(o.g.position); o.ry0 = o.g.rotation.y;
      });
    suivreA(0.016, 0);
    const bx = new T.Box3().setFromObject(f.g);
    amis.forEach((o) => (o.g.updateMatrixWorld(!0), bx.expandByObject(o.g)));
    const c = bx.getCenter(new V3()), sz = bx.getSize(new V3());
    PV = { gp: new V3(), cv, R, S, Cp, f, c, sz, t: 0, last: 0, raf: 0, n: 0, w: 0, h: 0 };
    const taille = () => {
      const w = cv.clientWidth || 300, h = cv.clientHeight || 200;
      if (w === PV.w && h === PV.h) return;
      PV.w = w;
      PV.h = h;
      R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      R.setSize(w, h, !1);
      Cp.aspect = w / h;
      const fov = (Cp.fov * Math.PI) / 180, larg = Math.max(sz.x, sz.z) * (amis.some((o) => o.gr) ? 1.02 : 1.3), haut = sz.y * 1.2;
      const dist = Math.max(haut / 0.7 / (2 * Math.tan(fov / 2)), larg / 0.72 / (2 * Math.tan(fov / 2) * Cp.aspect));
      PV.k = h / dist; /* taille de l'animal à l'écran, à un facteur près */
      Cp.position.set(0, dist * 0.12, dist);
      Cp.lookAt(0, 0, 0);
      Cp.near = dist / 20;
      Cp.far = dist * 4;
      Cp.updateProjectionMatrix();
    };
    const image = (dt) => {
      const P = PV, f = P.f, lent = calme() && !(P.joie > 0);
      P.t += dt;
      /* geste du toucher : pendant ~3 s l'animal fait SON geste (moteur laissé libre), sinon il nage sur place */
      const libreT = P.joie > 0;
      if (!libreT) {
        f.pause = 9;
        f.vel.set(0, 0, 0);
        f.pos.set(0, 0, 0);
        f.mode = 0;
      }
      try {
        f.update(lent ? 0 : dt);
      } catch (x) {}
      /* nage sur place : léger balancement de profil, petite houle, un peu de trois quarts */
      const k = lent ? 0 : 1, t = P.t;
      /* toucher : joie visible quelle que soit l'espèce (petit bond + tour sur lui-même), en plus de son geste */
      /* galerie (galerie.js) : P.vue = { y, x, z } tourné, penché et grossi au doigt */
      const V = P.vue, kv = V && V.pris ? 0 : k;
      /* geste de tout un banc : la caméra recule le temps qu'il faut (f.large = largeur à voir, en unités du monde) */
      const la = f.large ? Math.min(1, (Math.max(sz.x, sz.z) * 1.3) / 0.72 / f.large) : 1, lz = (P.la = (P.la || 1) + (la - (P.la || 1)) * Math.min(1, dt * 2.5)), zo = (V ? V.z : 1) * lz;
      if (Math.abs(zo - (P.vz || 1)) > 0.001) (P.vz = zo), (Cp.zoom = zo), Cp.updateProjectionMatrix();
      const rx = 0.05 * Math.sin(t * 0.8) * kv + (V ? V.x : 0), ry = -0.32 + 0.22 * Math.sin(t * 0.45) * kv + (V ? V.y : 0), rz = 0.04 * Math.sin(t * 0.9 + 1) * k;
      /* u : 1 pendant un geste large (f.mene ou f.large) : la scène est centrée sur le cadre, chacun à sa vraie place */
      const u = (P.lu = (P.lu || 0) + ((f.mene || f.large ? 1 : 0) - (P.lu || 0)) * Math.min(1, dt * 3)), bx = -c.x * (1 - u), by = -c.y * (1 - u) + 0.04 * sz.y * Math.sin(t * 1.1) * k * (1 - u), bz = -c.z * (1 - u);
      if (libreT) {
        P.joie = Math.max(0, P.joie - dt);
        /* fondu d'entrée et de sortie (0,35 s) ; ses déplacements restent dans le cadre */
        const w = Math.min(1, (P.j0 - P.joie) / 0.35, P.joie / 0.35), L = 0.22 * Math.max(sz.x, sz.y);
        const cl = (v) => v * u + Math.max(-L, Math.min(L, v * 0.45)) * (1 - u); /* geste large : vraie place, et on recule (f.large) */
        const r = f.g.rotation;
        const gp = f.direct ? P.gp.copy(f.g.position) : f.pos;
        f.g.position.set(bx + cl(gp.x) * w, by + cl(gp.y) * w, bz + cl(gp.z) * (0.5 + 0.5 * u) * w);
        f.g.rotation.set(rx + (r.x - rx) * w, ry + (r.y - P.y0) * w, rz + (r.z - rz) * w);
        if (!P.joie) f.pos.set(0, 0, 0), P.q && ((P.q = 0), P.toucher());
      } else {
        f.g.position.set(bx, by, bz);
        f.g.rotation.set(rx, ry, rz);
      }
      suivreA(lent ? 0 : dt, t);
      if (P.fx || libreT) P.fx = K.fxUpd(dt);
      R.render(S, Cp);
    };
    const boucle = (now) => {
      if (!PV) return;
      PV.raf = requestAnimationFrame(boucle);
      if (document.hidden || !cv.isConnected) return void (PV.last = 0);
      if (now - PV.last < 32) return;
      const dt = PV.last ? Math.min(0.05, (now - PV.last) / 1000) : 0.016;
      PV.last = now;
      taille();
      image(dt);
      /* mode calme : une seule image, puis plus rien */
      if (calme() && !(PV.joie > 0) && !PV.fx && ++PV.n > 1) cancelAnimationFrame(PV.raf), (PV.raf = 0);
    };
    PV.raf = requestAnimationFrame(boucle);
    PV.caler = () => (taille(), image(0));
    PV.toucher = () => {
      if (!PV) return !1;
      /* animations réduites : rien ne bouge tout seul, mais un clic voulu joue le geste */
      if (calme() && !PV.raf) (PV.n = 0), (PV.last = 0), (PV.raf = requestAnimationFrame(boucle));
      if (PV.joie > 0.5 && !(PV.f.direct && !(PV.f.busy > 0)) && !(PV.f.change && PV.f.change())) return PV.f.bond && (PV.f.bond(), (PV.q = 1)), !1; /* le geste suivant part dès que celui-ci finit */
      const suite = PV.joie > 0; /* un geste après l'autre : pas de retour à la pose de départ entre les deux */
      PV.joie = PV.f.duree || 3; /* le temps de son geste */
      PV.j0 = PV.joie + (suite ? 1 : 0);
      /* le moteur repart de sa position et de son cap actuels */
      PV.f.pause = 0;
      PV.f.pos.set(0, 0, 0);
      PV.f.yaw = 0;
      PV.y0 = 0;
      /* son propre geste (ex. le globe gonfle) ; ce qui le ferait partir ailleurs est neutralisé à chaque image */
      try {
        PV.f.tap && PV.f.tap();
        amis.forEach((o) => o.gr && o.tap && ((o.pause = 0), (o.yaw = 0), o.tap()));
      } catch (x) {}
      return !0;
    };
    return !0;
  };
  A.ecran = (p) => { const r = fenR(), v = p.clone().project(C); return [(v.x * 0.5 + 0.5) * r.width + r.left, (-v.y * 0.5 + 0.5) * r.height + r.top]; }; /* outils/poissons */
  A.apercuVue = (v) => PV && (PV.vue = v);
  A.apercuPoisson = () => PV && PV.f;
  A.apercuPoint = (p) => { const v = PV.f.g.localToWorld(new V3(...p)).project(PV.Cp); return [(v.x + 1) / 2, (1 - v.y) / 2]; }; /* outils/poissons */
  /* photos pour la galerie : un animal seul, rendu une fois sur fond transparent, copié dans la toile c */
  let PH = null;
  A.photo = (c, id) => {
    if (!A.ok || !A.especes[id]) return !1;
    const avant = new Set(SF.children);
    try {
      const f = A.especes[id](K);
      SF.children.filter((o) => !avant.has(o)).forEach((o) => SF.remove(o));
      const i = crs.indexOf(f);
      i >= 0 && crs.splice(i, 1);
      for (let j = hits.length - 1; j >= 0; j--) if (hits[j].userData.c === f) hits.splice(j, 1);
      if (A.imgs > 0) return 2; /* son dessin arrive : la galerie redemande un peu plus tard */
      if (!PH) {
        const R = new T.WebGLRenderer({ canvas: document.createElement("canvas"), antialias: !0, alpha: !0, preserveDrawingBuffer: !0, powerPreference: "low-power" });
        R.outputEncoding = T.sRGBEncoding;
        R.setClearColor(0, 0);
        const S = new T.Scene(), d = new T.DirectionalLight(0xfff4e2, 1.1), r = new T.DirectionalLight(0x9fdcff, 0.5);
        d.position.set(2, 7, 5);
        r.position.set(-4, 3, -5);
        S.add(new T.HemisphereLight(0xd6f2ff, 0x4a6a58, 0.9), d, r);
        PH = { R, S, C: new T.PerspectiveCamera(30, 1, 0.1, 80), n: 0 };
      }
      f.yaw = f.bank = f.pitch = 0;
      f.pause = 9;
      f.blink = 9;
      for (let k = 0; k < 90; k++) f.vel.set(0, 0, 0), f.pos.set(0, 0, 0), (f.yaw = 0), f.update(0.033);
      f.g.position.set(0, 0, 0);
      f.g.rotation.set(0, 0, 0);
      f.g.updateMatrixWorld(!0);
      const { R, S, C } = PH, b = new T.Box3().setFromObject(f.g), m = b.getCenter(new V3()), z = b.getSize(new V3());
      R.setSize(c.width, c.height, !1);
      C.aspect = c.width / c.height;
      const h = 2 * Math.tan((C.fov * Math.PI) / 360), D = Math.max(z.y / 0.8 / h, Math.max(z.x, z.z * 0.8) / 0.86 / (h * C.aspect)) + z.z * 0.3;
      /* un animal plat (raie) se penche pour montrer son dos */
      f.g.rotation.set(z.y < 0.3 * Math.max(z.x, z.z) && z.z > 0.7 * z.x ? 0.75 : 0, -0.2, 0);
      f.g.position.copy(m).multiplyScalar(-1);
      C.position.set(0, D * 0.1, D);
      C.lookAt(0, 0, 0);
      C.near = D / 20;
      C.far = D * 4;
      C.updateProjectionMatrix();
      S.add(f.g);
      R.render(S, C);
      S.remove(f.g);
      const g = c.getContext("2d");
      g.clearRect(0, 0, c.width, c.height);
      g.drawImage(R.domElement, 0, 0);
      f.dispose && f.dispose();
      ++PH.n > 11 && A.finPhotos(); /* rend la mémoire des images au téléphone toutes les 12 photos */
      return !0;
    } catch (x) {
      console.warn("AQ3 photo", id, x);
      SF.children.filter((o) => !avant.has(o)).forEach((o) => SF.remove(o));
      return !1;
    }
  };
  A.finPhotos = () => {
    if (!PH) return;
    try {
      PH.R.dispose(), PH.R.forceContextLoss();
    } catch (x) {}
    PH = null;
  };
  A.toucherApercu = () => PV && PV.toucher && PV.toucher();
  /* boîte agrandie ou réduite : redessiné tout de suite, sinon l'animal est étiré jusqu'à l'image suivante (v2125) */
  A.apercuCaler = () => PV && PV.caler();
  A.apercuTaille = () => (PV && PV.k) || 1;
  A.apercuHauteur = () => (PV && PV.k ? (PV.sz.y * PV.k) / (2 * Math.tan((PV.Cp.fov * Math.PI) / 360)) : 0);
  A.finApercu = () => {
    if (!PV) return;
    const P = PV;
    PV = null;
    cancelAnimationFrame(P.raf);
    try {
      P.S.remove(P.f.g);
      P.R.dispose();
      P.R.forceContextLoss();
    } catch (x) {}
    dirtyB = 1;
  };

  /* ---------- boucle ---------- */
  /* v1789 (moins de chaleur) : au repos (aucun toucher depuis 2,5 s, ni repas, ni visite, ni effet), le bassin
     passe à 30 images par seconde ; il revient tout de suite au réglage (CalmosIPS) dès qu'il se passe quelque chose */
  let doigt = 1, actT = 0, agite = 0, fdT = 0; /* fdT : temps écoulé depuis la dernière image du fond */
  {
    const vu = () => (doigt = 1);
    ["pointerdown", "pointermove", "wheel", "keydown"].forEach((k) => addEventListener(k, vu, { capture: !0, passive: !0 }));
    addEventListener("calmos-ips", () => (W = 0));
  }
  function loop(now) {
    raf = 0;
    const t = document.getElementById("tank");
    if (!t) return void (tank = null);
    if (t !== tank) attach(t);
    raf = requestAnimationFrame(loop);
    /* aperçu d'adoption ouvert : le bassin, caché dessous, ne calcule plus rien */
    if (PV || A.fige || document.hidden || t.closest(".gdn") || document.querySelector(".clz.plein")) return void (last = 0); // v2086 : chemin des paliers
    if (doigt || agite || dirtyB) (doigt = 0), (actT = now);
    /* la coquille de Zeni s'ouvre ou se ferme (jardin/coquille.js) : l'aquarium garde, du début à la fin, son rythme de repos, animaux et fond
       compris (v2189 ; arrêter le fond puis le faire repartir donnait mal à la tête) ; il ne lit pas la mise en page en chemin */
    const plonge = !!window.COQ && COQ.actif();
    if (plonge) actT = now - 2501;
    if (last && now - actT > 2500 && now - last < 1000 / 30 - 2) return;

    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    fr++;
    /* v1790 : lire la taille de la fenêtre forçait une mise en page complète à chaque image (SVG des décors animés compris) ;
       maintenant seulement quand elle change (ResizeObserver) ou une fois par seconde par sécurité */
    if (!plonge && (fenSale || fr % 30 === 0)) {
      fenSale = 0;
      const [fw, fh] = tailleFen();
      if (fw !== W || fh !== H) fit();
    }
    if (!plonge && fr % 15 === 0) {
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
      rays.forEach((r) => ((r.m.material.opacity = (0.07 + 0.05 * Math.sin(g * 0.4 + r.ph)) * rayK), (r.m.rotation.z = -0.22 + 0.04 * Math.sin(g * 0.15 + r.ph))));
      for (let i = 0; i < NM; i++) (mp[i * 3] += Math.sin(g * 0.3 + mph[i]) * 0.0025), (mp[i * 3 + 1] += Math.sin(g * 0.22 + mph[i] * 1.3) * 0.002);
      mG.attributes.position.needsUpdate = !0;
      moteM.opacity = Math.min(1, (0.55 + 0.25 * Math.sin(g * 0.7)) * moteK);
      scintP.forEach((p) => (p.material.opacity = 0.25 + 0.55 * Math.max(0, Math.sin(g * 0.9 + p.userData.ph))));
      bancs.length && bancUpd(g);
      for (let i = 0; i < NB; i++) {
        const b = bv[i];
        bp[i * 3 + 1] += b.s * dt;
        bp[i * 3] += Math.sin(g * 2 + b.w) * 0.003;
        if (bp[i * 3 + 1] > B.sy + 7) (bp[i * 3 + 1] = B.sy + 0.1), (bp[i * 3] = rnd(-4, 4)), (bp[i * 3 + 2] = rnd(-4, 1)), (b.s = rnd(0.4, 0.9)), font && i % 5 === 0 && jet(i, 0);
      }
      bG.attributes.position.needsUpdate = !0;
    }
    /* fond : une image sur deux ; toutes, au repos (déjà ralenti), quand le décor bouge : sinon les pétales tomberaient par à-coups */
    const vit = anim && ecran && ecran.G && (ecran.vie || ecran.bal.length);
    fdT += dt;
    if (dirtyB || (anim && (plonge && COQ.lent() ? fr % 3 === 0 : fr % 2 === 0 || (vit && now - actT > 2500)))) vit && bougeEcran(fdT), (fdT = 0), RB.render(SB, C), (dirtyB = 0), photoA && now > photoA.t && photoPrendre();
    /* devant : seulement s'il y a quelque chose à montrer */
    if (sale) return void (frontOn && (RF.clear(), (frontOn = 0)));
    K.ecarter(dt);
    crs.forEach((f) => {
      f.update(dt);
      A.apresUpdate(f, dt);
    });
    emoUpd(dt);
    haloUpd();
    anim && fontUpd(dt);
    K.vieUpd(dt, anim);
    const busy = K.burstUpd(dt) + foodUpd(dt) + K.fxUpd(dt);
    agite = busy || emos.length || crs.some((f) => f.vis || f.mange || (f.mode && !f.couche) || f.busy > 0 || f.tapQ > 0);
    if (crs.length || emos.length || busy) {
      crs.forEach((f) => coller(f, 1));
      RF.render(SF, C);
      crs.forEach((f) => coller(f, 0));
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

  /* ---------- visite-citation d'un animal 3D ---------- */
  A.visite = (id, txt) => {
    const f = A.anim[id];
    if (!f || f.vis || !tank) return !1;
    if (!txt) {
      const hk = (id === "hockey" || id === "gardien") && typeof AQHK !== "undefined" && Math.random() < 0.75;
      /* citations propres à une espèce (window.AQCITE[id], ex. les bébés de la Pouponnière) */
      const pr = !hk && window.AQCITE && AQCITE[id] && Math.random() < 0.7;
      const L = hk ? AQHK : pr ? AQCITE[id] : typeof Q !== "undefined" ? Q : ["Respire. Tout va bien."];
      txt = L[Math.floor(Math.random() * L.length)];
    }
    K.visite(f, txt);
    return !0;
  };

  /* ---------- raccords avec l'aquarium existant ---------- */
  {
    /* visite-citation : un animal 3D peut être choisi comme un poisson 2D */
    if (typeof aqQuoteGo === "function") {
      const qg = aqQuoteGo;
      aqQuoteGo = function () {
        if (document.body.classList.contains("dbut")) return; // début de l'app : Zeni a la parole
        const t = document.getElementById("tank");
        if (!t || !A.ok || t !== tank || !crs.length) return qg.apply(this, arguments);
        if (document.hidden || sale || t.classList.contains("ed") || t.querySelector(".aqq,.a3q") || t.closest(".gdn")) return;
        try {
          if (aqBusy > Date.now() || (AQS && Object.values(AQS.F || {}).some((e) => "done" !== e.mode))) return;
        } catch (x) {}
        if (crs.some((f) => f.vis)) return;
        const L = crs.filter((f) => !f.mange && !(f.pause > 0) && !(f.busy > 0) && !f.mode);
        const n2 = [...t.querySelectorAll(".fx")].filter((e) => !e._dsh && !e.classList.contains("x3") && e.querySelector(".fi svg")).length;
        if (!L.length || Math.random() * (n2 + L.length) < n2) return qg.apply(this, arguments);
        A.visite(L[Math.floor(Math.random() * L.length)].cid);
      };
    }
    const th = tankHTML;
    let ouvre = 0;
    tankHTML = function () {
      let h = th.apply(this, arguments);
      /* à l'ouverture, le bassin naît en mode 3D (g3) : ni l'ancien fond 2D ni les poissons 2D ne s'affichent
         le temps que la scène se prépare ; on voit l'eau du thème, puis la 3D en fondu */
      if (ouvre && !A.ko) h = h.replace('class="tank', 'class="tank g3');
      for (const id in A.especes) h = h.replace(new RegExp('<div class="fx ([^"]*)" data-id="' + id + '"'), '<div class="fx x3 $1" data-id="' + id + '"');
      return h;
    };
    const as = aquaScreen;
    aquaScreen = function () {
      ouvre = 1;
      let r;
      try {
        r = as.apply(this, arguments);
      } finally {
        ouvre = 0;
      }
      A.ouvrir();
      return r;
    };
    const ar = aquaRefresh;
    aquaRefresh = function () {
      const on = !!(tank && tank.classList.contains("g3on"));
      const r = ar.apply(this, arguments);
      montre && photoPoser();
      A.ok && start(on);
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
