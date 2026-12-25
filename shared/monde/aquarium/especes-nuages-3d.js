/* DRAGON GÉANT DU CIEL (légendaire de la Mer de nuages) — corps de nuit étoilée, crinière et nageoires d'aurore, ventre et
   pattes en nuages, cornes d'or. Il reprend les couleurs du dessin de pêche ; assez court (2 unités) pour un bassin de téléphone.
   Repos : il fait une grande boucle lente en semant des étoiles. Toucher : ses étoiles s'allument, sa crinière s'ouvre et il
   souffle un petit nuage. Repas : il gonfle les joues, avale, et un nuage lui sort du nez. Visite : toc du museau dans un
   rond de nuage ; une étoile par mot ; repart en ondulant.
   Tout le corps (peau, ventre, crinière, queue, pattes) est plié par la même courbe, calculée dans le shader (PLI) et refaite
   ici en JS (cy, cz) pour la tête et les nageoires. */
{
  const E = AQ3.especes,
    { memo, ease, nage, cercler, pivot, toonM, sph, volants, ding, tube } = AQ3.outils;
  const moins = (v, dt) => Math.max(0, v - dt),
    X0 = -1.0,
    X1 = 0.52,
    KY = 4.0;
  const rayon = (x) => {
    const u = Math.max(0, Math.min(1, (x - X0) / (X1 - X0)));
    return 0.02 + 0.165 * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5), 0.85) - 0.028 * Math.max(0, (u - 0.8) / 0.2);
  };
  const PLI_T = `uniform float uT;
uniform float uA;
uniform float uY;
uniform float uH;
uniform float uE;
attribute float aV;
float plA(float x){return 0.2+0.8*smoothstep(0.8,-0.35,x);}
`;
  /* angle du pli au point x : la peau tourne autour de la colonne, elle ne s'écrase pas */
  const PLI_N = `float ph1=uH-${KY.toFixed(1)}*(1.0-position.x);
float pan=atan(uY*plA(position.x)*${KY.toFixed(1)}*cos(ph1));
float pc=cos(pan),ps=sin(pan);
objectNormal=vec3(objectNormal.x*pc-objectNormal.y*ps,objectNormal.x*ps+objectNormal.y*pc,objectNormal.z);
`;
  const PLI_P = `float vv=aV*aV;
transformed.z+=vv*(0.035*sin(uT*0.55+position.x*8.0+aV*2.0)+sign(position.z+0.0001)*0.09*uE);
transformed.x+=vv*0.03*sin(uT*0.45+position.x*7.0)-vv*0.05*uE;
transformed.y+=vv*0.05*uE;
float kq=(1.0-position.x)*0.5;
transformed=vec3(position.x+(transformed.x-position.x)-transformed.y*ps,uY*plA(position.x)*sin(ph1)+transformed.y*pc,transformed.z+uA*kq*kq*sin(uT-2.3*(1.0-position.x)));
`;
  const plier = (m, U, cle, frag) => {
    m.customProgramCacheKey = () => "ciel" + cle;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uT: U.uT, uA: U.uA, uY: U.uY, uH: U.uH, uE: U.uE, uL: U.uL });
      s.vertexShader =
        PLI_T +
        s.vertexShader
          .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n" + PLI_N)
          .replace("#include <begin_vertex>", "#include <begin_vertex>\n" + PLI_P);
      if (frag)
        s.fragmentShader =
          "uniform float uT;\nuniform float uL;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + frag);
    };
    return m;
  };
  /* plusieurs petites formes réunies en un seul maillage (un seul tracé) */
  const reunir = (K, L) => {
    const p = [],
      n = [],
      v = [],
      c = [],
      u = [],
      ix = [];
    L.forEach(({ g, col, av }) => {
      const o = p.length / 3,
        P = g.attributes.position,
        N = g.attributes.normal,
        V = g.attributes.aV;
      for (let i = 0; i < P.count; i++) {
        p.push(P.getX(i), P.getY(i), P.getZ(i));
        n.push(N.getX(i), N.getY(i), N.getZ(i));
        v.push(V ? V.getX(i) : av || 0);
        const q = typeof col === "function" ? col(P.getX(i), P.getY(i), V ? V.getX(i) : 0) : col;
        q && c.push(q.r, q.g, q.b);
      }
      const I = g.index;
      for (let i = 0; i < I.count; i++) ix.push(o + I.getX(i));
    });
    const g = new K.T.BufferGeometry();
    g.setAttribute("position", new K.T.Float32BufferAttribute(p, 3));
    g.setAttribute("normal", new K.T.Float32BufferAttribute(n, 3));
    g.setAttribute("aV", new K.T.Float32BufferAttribute(v, 1));
    c.length && g.setAttribute("color", new K.T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    return g;
  };
  const AUR = ["#5fd8c6", "#6f9cff", "#a884ff", "#ff86c6", "#ffa06a", "#ffd257"];
  const cielP = memo((K) => {
    const { T, TAU } = K,
      R = {},
      lin = (h) => new T.Color(h).convertSRGBToLinear();
    const aur = (u, bl = 0) => {
      const q = Math.max(0, Math.min(4.999, u * 5)),
        i = Math.floor(q);
      return lin(AUR[i])
        .lerp(lin(AUR[i + 1]), q - i)
        .lerp(lin("#ffffff"), bl);
    };
    /* ---- peau : nuit étoilée ---- */
    {
      const NU = 64,
        NV = 22,
        p = [],
        uv = [],
        ix = [],
        av = [];
      for (let i = 0; i <= NU; i++) {
        const x = X0 + ((X1 - X0) * i) / NU,
          r = i === 0 ? 0.001 : rayon(x);
        for (let j = 0; j <= NV; j++) {
          const a = (j / NV) * TAU,
            c = Math.cos(a),
            s = Math.sin(a);
          p.push(x, r * c, r * 0.92 * s);
          uv.push(i / NU, 1 - Math.acos(Math.max(-1, Math.min(1, c))) / Math.PI);
          av.push(0);
        }
      }
      for (let i = 0; i < NU; i++)
        for (let j = 0; j < NV; j++) {
          const a = i * (NV + 1) + j,
            b = a + NV + 1;
          ix.push(a, a + 1, b, b, a + 1, b + 1);
        }
      const g = (R.CORPS = new T.BufferGeometry());
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setAttribute("aV", new T.Float32BufferAttribute(av, 1));
      g.setIndex(ix);
      g.computeVertexNormals();
      R.PEAU = K.tex(1024, 256, (c, w, h) => {
        const q = c.createLinearGradient(0, 0, w, 0);
        [
          [0, "#9a8cf0"],
          [0.3, "#5a5cd0"],
          [0.68, "#3340a8"],
          [1, "#4455c4"],
        ].forEach(([o, k]) => q.addColorStop(o, k));
        c.fillStyle = q;
        c.fillRect(0, 0, w, h);
        const d = c.createLinearGradient(0, 0, 0, h);
        d.addColorStop(0, "rgba(150,165,255,.5)");
        d.addColorStop(0.3, "rgba(120,135,255,.12)");
        d.addColorStop(0.7, "rgba(20,24,90,.18)");
        d.addColorStop(1, "rgba(220,228,255,.55)");
        c.fillStyle = d;
        c.fillRect(0, 0, w, h);
        /* voie lactée au milieu du flanc */
        let s = 7;
        const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 26; i++) {
          const x = 60 + al() * 940,
            y = 84 + al() * 62,
            r = 26 + al() * 44,
            g2 = c.createRadialGradient(x, y, 0, x, y, r);
          g2.addColorStop(0, ["rgba(196,150,255,.26)", "rgba(120,190,255,.24)", "rgba(255,170,220,.18)"][i % 3]);
          g2.addColorStop(1, "rgba(150,150,255,0)");
          c.fillStyle = g2;
          c.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        c.strokeStyle = "rgba(196,206,255,.3)";
        c.lineWidth = 2.4;
        c.lineCap = "round";
        for (let i = 6; i < 46; i++)
          for (let j = 0; j < 4; j++) {
            const x = i * 22 + (j % 2) * 11,
              y = 30 + j * 24;
            c.beginPath();
            c.arc(x, y, 10, -1.1, 1.1);
            c.stroke();
          }
        for (let i = 0; i < 120; i++) {
          c.fillStyle = `rgba(255,255,255,${0.45 + al() * 0.5})`;
          c.beginPath();
          c.arc(50 + al() * 960, 24 + al() * 150, 1 + al() * 2.1, 0, TAU);
          c.fill();
        }
        c.fillStyle = "#fff6cf";
        [
          [150, 88, 8],
          [236, 66, 11],
          [300, 118, 7],
          [372, 82, 13],
          [450, 120, 9],
          [520, 64, 10],
          [596, 104, 15],
          [676, 70, 9],
          [740, 122, 11],
          [812, 84, 14],
          [892, 118, 9],
          [956, 76, 11],
        ].forEach(([x, y, r]) => {
          c.beginPath();
          for (let i = 0; i < 8; i++) {
            const k = i % 2 ? r * 0.36 : r * 1.25,
              a = (i * Math.PI) / 4 - Math.PI / 2;
            c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
          }
          c.fill();
        });
      });
      R.PEAU.anisotropy = 4;
    }
    /* ---- ventre et pattes : boules de nuage ---- */
    {
      const L = [],
        b = (x, y, z, r) => L.push({ g: new T.SphereGeometry(r, 9, 7).translate(x, y, z) });
      let i = 0;
      for (let x = -0.84; x < 0.5; x += 0.062, i++) {
        const r = rayon(x);
        [
          [0, -0.86, 0.42],
          [0.5, -0.72, 0.37],
          [-0.5, -0.72, 0.37],
        ].forEach(([z, y, k], j) => b(x + (j ? 0.03 * (j === 1 ? 1 : -1) : 0), r * y, r * z, r * (k + 0.08 * Math.sin(i * 2.3 + j))));
      }
      const gr = [];
      const patte = (x, sd, k) => {
        const r = rayon(x),
          y = -r * 0.95,
          z = sd * r * 0.72;
        [
          [0, -0.05, 0.02, 0.062],
          [0.055, -0.035, 0.03, 0.046],
          [-0.052, -0.03, 0.03, 0.048],
          [0.005, 0, 0.05, 0.05],
          [0.02, -0.075, 0.03, 0.045],
        ].forEach(([a, c, d, q]) => b(x + a * k, y + c * k, z + sd * d * k, q * k));
        [-0.034, 0.008, 0.05].forEach((a) =>
          gr.push({
            g: new T.ConeGeometry(0.0125 * k, 0.06 * k, 8)
              .rotateX(Math.PI)
              .rotateZ(0.35)
              .translate(x + (a + 0.02) * k, y - 0.13 * k, z + sd * 0.035 * k),
          }),
        );
      };
      [1, -1].forEach((sd) => (patte(-0.44, sd, 0.86), patte(0.2, sd, 1.1)));
      R.NUA = reunir(K, L);
      R.GRI = reunir(K, gr);
    }
    /* ---- mèches : feuille courbe de la base (0) au bout (1) ---- */
    const meche = (x, y, z, L, l, an, pe, courbe = 0.5, plat = 0) => {
      const N = 6,
        p = [],
        v = [],
        ix = [],
        ca = Math.cos(an),
        sa = Math.sin(an);
      for (let i = 0; i <= N; i++) {
        const t = i / N,
          w = l * Math.pow(Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * t)), 0.8) * (t > 0.98 ? 0.02 : 1),
          cx = L * t,
          cy = -courbe * L * t * t * 0.45;
        for (const s of [-1, 0, 1]) {
          const ax = cx,
            ay = cy + s * w,
            dx = ax * ca - ay * sa,
            dy = ax * sa + ay * ca;
          plat
            ? p.push(x + cx * ca - cy * sa, y + cx * sa + cy * ca + (s === 0 ? 0.014 * (1 - t) : 0), z + s * w)
            : p.push(x + dx, y + dy * Math.cos(pe), z + dy * Math.sin(pe) + (s === 0 ? 0.012 * (pe >= 0 ? 1 : -1) * (1 - t) : 0));
          v.push(t);
        }
      }
      for (let i = 0; i < N; i++)
        for (let j = 0; j < 2; j++) {
          const a = i * 3 + j;
          ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("aV", new T.Float32BufferAttribute(v, 1));
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    };
    {
      const L = [];
      let i = 0;
      for (let x = -0.93; x < 0.5; x += 0.052, i++) {
        const u = (x - X0) / (X1 - X0),
          r = rayon(x),
          h = 0.075 + 0.165 * u + 0.025 * Math.sin(i * 2.1);
        [
          [0, 1],
          [1, 0.86],
          [-1, 0.86],
        ].forEach(([sd, k]) =>
          L.push({
            g: meche(
              x + (sd ? 0.02 : 0),
              r * (sd ? 0.9 : 0.94),
              sd * r * 0.36,
              h * k,
              0.026 + 0.026 * u,
              Math.PI - (sd ? 0.86 : 0.8) - 0.06 * Math.sin(i),
              sd * 0.42,
              0.34,
            ),
            col: (a, b, t) => aur(u, 0.3 * t * (sd ? 0.55 : 1)),
          }),
        );
      }
      /* queue en éventail : trois grands voiles */
      [
        [2.35, 0.34, 0.066, "#5fd8c6"],
        [2.85, 0.4, 0.076, "#6f9cff"],
        [3.45, 0.42, 0.078, "#8d86ff"],
        [4.0, 0.34, 0.066, "#c08cff"],
      ].forEach(([a, l, w, c], k) =>
        L.push({
          g: meche(X0 + 0.05, 0, 0, l, w, a, 0.12 * (k - 1.5), k < 2 ? 0.5 : -0.5),
          col: (x, y, t) => lin(c).lerp(lin("#ffffff"), 0.04 + 0.4 * t),
        }),
      );
      R.CRI = reunir(K, L);
    }
    /* ---- tête (rigide), origine au cou ---- */
    R.CRA = reunir(K, [
      {
        g: sph(K, 0.2, 0.172, 0.168, 0.1, 0.03, 0, 32, 22),
        col: (x, y) => lin("#4353c2").lerp(lin("#8795f2"), Math.max(0, Math.min(1, (y - 0.06) * 6))),
      },
      {
        g: sph(K, 0.17, 0.088, 0.112, 0.272, -0.012, 0, 28, 18),
        col: (x, y) => lin("#4353c2").lerp(lin("#7d8cf0"), Math.max(0, Math.min(1, (y + 0.01) * 9))),
      },
      { g: sph(K, 0.05, 0.044, 0.05, 0.4, 0.012, 0.042, 14, 10), col: lin("#5a69d8") },
      { g: sph(K, 0.05, 0.044, 0.05, 0.4, 0.012, -0.042, 14, 10), col: lin("#5a69d8") },
    ]);
    R.MAC = reunir(K, [{ g: sph(K, 0.155, 0.062, 0.1, 0.255, -0.082, 0, 26, 16) }, { g: sph(K, 0.12, 0.1, 0.125, 0.11, -0.075, 0, 22, 14) }]);
    R.NAR = sph(K, 0.013, 0.01, 0.009, 0, 0, 0, 10, 8);
    R.LEV = [1, -1].map((sd) =>
      tube(
        K,
        [
          [0.425, -0.04, sd * 0.03],
          [0.37, -0.058, sd * 0.09],
          [0.28, -0.06, sd * 0.114],
          [0.2, -0.045, sd * 0.128],
        ],
        0.0065,
      ),
    );
    const corne = (P, r, NT = P.length > 5 ? 30 : 16) => {
      const c = new T.CatmullRomCurve3(P.map((q) => new K.V3(...q))),
        g = new T.TubeGeometry(c, NT, r, 9),
        p = g.attributes.position,
        m = new K.V3();
      for (let i = 0; i <= NT; i++) {
        c.getPointAt(i / NT, m);
        const k = Math.max(0.05, 1 - Math.pow(i / NT, 1.4));
        for (let j = 0; j <= 9; j++) {
          const q = i * 10 + j;
          p.setXYZ(q, m.x + (p.getX(q) - m.x) * k, m.y + (p.getY(q) - m.y) * k, m.z + (p.getZ(q) - m.z) * k);
        }
      }
      g.computeVertexNormals();
      return g;
    };
    R.COR = reunir(
      K,
      [1, -1].flatMap((sd) => [
        {
          g: corne(
            [
              [0.05, 0.15, sd * 0.075],
              [0.0, 0.26, sd * 0.1],
              [-0.1, 0.33, sd * 0.125],
              [-0.17, 0.42, sd * 0.13],
            ],
            0.032,
          ),
        },
        {
          g: corne(
            [
              [-0.01, 0.255, sd * 0.1],
              [0.015, 0.33, sd * 0.115],
              [0.01, 0.4, sd * 0.125],
            ],
            0.02,
          ),
        },
      ]),
    );
    R.SOU = [1, -1].map((sd) =>
      tube(
        K,
        [
          [0.09, 0.155, sd * 0.125],
          [0.15, 0.178, sd * 0.13],
          [0.22, 0.152, sd * 0.112],
        ],
        0.0125,
      ),
    );
    /* collerette : mèches couchées vers l'arrière, tout autour du cou */
    {
      const L = [];
      [0, 1].forEach((k) => {
        for (let i = 0; i < 15; i++) {
          const a = -2.4 + (4.8 * i) / 14 + (k ? 0.17 : 0),
            q = Math.abs(a) / 2.4,
            g = meche(0, 0, 0, (0.27 - 0.05 * q) * (k ? 0.72 : 1), 0.046, Math.PI - 0.42 - 0.16 * k, 0, -0.25, 1);
          g.translate(0, 0.15 - 0.012 * k, 0)
            .rotateX(a)
            .translate(0.03 + 0.05 * k, 0.012, 0);
          L.push({ g, col: (x, y, t) => aur(1 - 0.72 * q, 0.03 + 0.28 * t + 0.12 * k) });
        }
      });
      R.COL = reunir(K, L);
    }
    R.BAR = reunir(
      K,
      [
        [0.27, -0.15, 0, 0.046],
        [0.225, -0.15, 0.04, 0.04],
        [0.225, -0.15, -0.04, 0.04],
        [0.32, -0.138, 0.012, 0.034],
        [0.25, -0.196, 0, 0.032],
      ].map(([x, y, z, r]) => ({ g: new T.SphereGeometry(r, 12, 9).translate(x, y, z) })),
    );
    /* moustaches : longues, en brume */
    R.MOU = [
      corne(
        [
          [0, 0, 0],
          [0.07, 0.03, 0.055],
          [0.075, 0.0, 0.12],
          [0.01, -0.07, 0.17],
          [-0.12, -0.13, 0.19],
          [-0.27, -0.14, 0.2],
          [-0.4, -0.21, 0.23],
        ],
        0.0165,
      ),
    ];
    /* nageoires : grandes ailes d'aurore */
    R.NAG_T = K.tex(256, 256, (c, w, h) => {
      c.beginPath();
      c.moveTo(250, 104);
      c.bezierCurveTo(200, 30, 90, 0, 8, 26);
      c.bezierCurveTo(34, 56, 26, 76, 14, 96);
      c.bezierCurveTo(44, 112, 44, 136, 34, 158);
      c.bezierCurveTo(70, 166, 82, 186, 84, 214);
      c.bezierCurveTo(150, 226, 222, 196, 250, 150);
      c.closePath();
      c.save();
      c.clip();
      const q = c.createLinearGradient(250, 0, 0, 40);
      [
        [0, "#ffd257"],
        [0.3, "#ff9f86"],
        [0.55, "#ff8fcf"],
        [0.8, "#b592ff"],
        [1, "#8fc0ff"],
      ].forEach(([o, k]) => q.addColorStop(o, k));
      c.fillStyle = q;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,.62)";
      c.lineCap = "round";
      c.lineWidth = 4.5;
      [
        [8, 30],
        [12, 92],
        [34, 154],
        [84, 208],
        [60, 14],
        [22, 60],
        [30, 124],
        [58, 184],
      ].forEach(([x, y], i) => {
        c.lineWidth = i < 4 ? 5 : 2.6;
        c.beginPath();
        c.moveTo(250, 126);
        c.quadraticCurveTo((250 + x) / 2, (126 + y) / 2 - 14, x, y);
        c.stroke();
      });
      c.restore();
    });
    R.NAG = new T.PlaneGeometry(0.44, 0.4, 10, 6).translate(-0.215, -0.01, 0);
    /* petit nuage soufflé */
    R.NU_T = K.tex(96, 96, (c) => {
      [
        [34, 56, 20],
        [58, 58, 22],
        [46, 40, 20],
        [70, 50, 14],
        [22, 60, 13],
      ].forEach(([x, y, r]) => {
        const g = c.createRadialGradient(x, y, r * 0.4, x, y, r);
        g.addColorStop(0, "rgba(255,255,255,.95)");
        g.addColorStop(0.75, "rgba(248,248,255,.8)");
        g.addColorStop(1, "rgba(240,240,255,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
      });
    });
    R.ET_T = K.tex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 1, 32, 32, 31);
      r.addColorStop(0, "rgba(255,250,225,.95)");
      r.addColorStop(0.18, "rgba(255,240,190,.45)");
      r.addColorStop(1, "rgba(255,236,180,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = "#fffdf2";
      g.beginPath();
      g.moveTo(32, 5);
      [
        [34, 30, 59, 32],
        [34, 34, 32, 59],
        [30, 34, 5, 32],
        [30, 30, 32, 5],
      ].forEach((q) => g.quadraticCurveTo(...q));
      g.fill();
    });
    return R;
  });
  E.mn70 = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K,
      R = cielP(K);
    const U = { uT: { value: rnd(0, 9) }, uA: { value: 0.1 }, uY: { value: 0.1 }, uH: { value: rnd(0, 6) }, uE: { value: 0 }, uL: { value: 0 } };
    const g = new T.Group();
    g.rotation.order = "YZX";
    g.userData.vague = 0; /* le pli est fait ici, pas par coller() */
    const bas = (geo, m) => {
      const me = new T.Mesh(geo, m);
      me.frustumCulled = !1;
      g.add(me);
      return me;
    };
    const mc = new T.MeshToonMaterial({ map: R.PEAU, gradientMap: K.GM });
    mc.color.setScalar(0.92);
    plier(
      mc,
      U,
      "peau",
      "float lm=dot(diffuseColor.rgb,vec3(0.33));float pt=smoothstep(0.5,0.85,lm);diffuseColor.rgb+=pt*(0.18+0.9*uL)*(0.5+0.5*sin(uT*0.7+vUv.x*60.0+vUv.y*31.0))*vec3(1.0,0.92,0.62);diffuseColor.rgb+=uL*0.05*vec3(0.6,0.6,1.0);",
    );
    K.addRim(mc, "0.72,0.78,1.0", "0.5");
    const blanc = (cle) => {
      const m = toonM(K, 0xf3f5ff);
      plier(m, U, cle);
      K.addRim(m, "0.75,0.82,1.0", "0.25");
      return m;
    };
    const corps = bas(R.CORPS, mc),
      ven = bas(R.NUA, blanc("nua")),
      or = toonM(K, 0xffc64a),
      gri = bas(R.GRI, plier(toonM(K, 0xffc64a), U, "or"));
    const mch = (o) => {
      const m = new T.MeshToonMaterial({ vertexColors: !0, gradientMap: K.GM, side: T.DoubleSide });
      m.color.setScalar(0.96);
      return m;
    };
    const cri = bas(R.CRI, plier(mch(), U, "cri"));
    /* tête */
    const H = pivot(K, g, X1, 0, 0),
      ajout = (geo, m, p = H) => {
        const me = new T.Mesh(geo, m);
        p.add(me);
        return me;
      };
    const mt = new T.MeshToonMaterial({ vertexColors: !0, gradientMap: K.GM });
    mt.color.setScalar(0.96);
    K.addRim(mt, "0.72,0.78,1.0", "0.45");
    const mb = toonM(K, 0xf3f5ff);
    K.addRim(mb, "0.75,0.82,1.0", "0.25");
    K.addRim(or, "1.0,0.95,0.7", "0.4");
    const cra = ajout(R.CRA, mt),
      mac = pivot(K, H, 0, 0, 0);
    ajout(R.MAC, mb, mac);
    const bar = ajout(R.BAR, mb, mac);
    ajout(R.COR, or);
    R.SOU.forEach((s) => ajout(s, or));
    const encre = new T.MeshBasicMaterial({ color: 0x232c78 });
    encre.color.convertSRGBToLinear();
    [1, -1].forEach((sd, i) => {
      const n = ajout(R.NAR, encre);
      n.position.set(0.437, 0.022, sd * 0.052);
      ajout(R.LEV[i], encre);
      const j = ajout(K.CHEEK_G, K.CHEEK_M);
      j.position.set(0.19, -0.035, sd * 0.138);
      j.scale.set(0.036, 0.024, 0.014);
    });
    const eyes = [K.eye(1, 0.165, 0.068, 0.137), K.eye(-1, 0.165, 0.068, 0.137)];
    cercler(K, eyes, 0xffbe3c);
    eyes.forEach((e, i) => {
      e.g.scale.setScalar(0.94);
      e.g.rotation.y = (i ? -1 : 1) * 0.36;
      H.add(e.g);
    });
    /* la collerette bouge comme la crinière, sans le pli du corps */
    const ucol = { uT: U.uT, uE: U.uE },
      mcol = mch();
    mcol.customProgramCacheKey = () => "cielcol";
    mcol.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, ucol);
      s.vertexShader =
        "uniform float uT;\nuniform float uE;\nattribute float aV;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nfloat vv=aV*aV;transformed.x+=vv*(0.02*sin(uT*0.5+position.y*9.0+position.z*7.0)+0.07*uE);transformed.yz*=1.0+vv*(0.05*sin(uT*0.6+position.z*8.0)+0.42*uE);",
        );
    };
    ajout(R.COL, mcol);
    const mm = toonM(K, 0xeaf1ff);
    const mou = [1, -1].flatMap((sd) =>
      R.MOU.map((geo, k) => {
        const p = pivot(K, H, 0.385, -0.005, sd * 0.07);
        p.scale.z = sd;
        ajout(geo, mm, p);
        p.k = k;
        p.sd = sd;
        return p;
      }),
    );
    /* nageoires */
    const nags = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.3, 0, 0),
        m = new T.MeshToonMaterial({ map: R.NAG_T, gradientMap: K.GM, transparent: !0, side: T.DoubleSide, alphaTest: 0.35 });
      m.color.setScalar(0.96);
      p.rotation.order = "YXZ";
      ajout(R.NAG, m, p);
      p.sd = sd;
      return p;
    });
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.24, 0.3), emo: [0.75, 0.55], bouche: 0.7, avant: 0.92, bec: [0.97, 0.0, 0], mord: 0.24, ancH: 0.8, sz: 1.6 };
    [corps, ven, cra, cri].forEach((m) => K.hitOn(m, f));
    f.dispose = () => vol.vider();
    const ampl = (x) => 0.2 + 0.8 * (1 - T.MathUtils.smoothstep(x, -0.35, 0.8));
    const cy = (x) => U.uY.value * ampl(x) * Math.sin(U.uH.value - KY * (1 - x)),
      pen = (x) => Math.atan(U.uY.value * ampl(x) * KY * Math.cos(U.uH.value - KY * (1 - x)));
    const cz = (x) => U.uA.value * Math.pow((1 - x) * 0.5, 2) * Math.sin(U.uT.value - 2.3 * (1 - x));
    const souffler = (n, k = 1) => {
      for (let i = 0; i < n; i++)
        vol.add(
          R.NU_T,
          g.localToWorld(new V3(1.0, 0.0, rnd(-0.05, 0.05))),
          new V3(Math.cos(f.yaw) * rnd(0.25, 0.5) * k, rnd(0.05, 0.22), -Math.sin(f.yaw) * rnd(0.25, 0.5) * k),
          rnd(0.2, 0.36),
          rnd(1.3, 2),
        );
    };
    const etoile = (x) =>
      vol.add(
        R.ET_T,
        g.localToWorld(new V3(x, cy(x) + rnd(-0.12, 0.2), rnd(-0.12, 0.12))),
        new V3(rnd(-0.05, 0.05), rnd(-0.12, 0.05), 0),
        rnd(0.1, 0.2),
        rnd(1, 1.8),
        rnd(-1, 1),
      );
    const BOU = 5.4;
    let t = 0,
      bou = 0,
      ecl = 0,
      rep = 0,
      ner = 0,
      k = 0,
      se = 0,
      ad = 0,
      mot = 0,
      ouv = 0;
    const off = new V3();
    f.tap = () => (
      (ecl = 2.4),
      (f.busy = Math.max(f.busy || 0, 2.4)),
      K.emote(f, "star"),
      setTimeout(() => g.parent && souffler(5, 1.3), 420),
      setTimeout(() => g.parent && souffler(4, 1), 760),
      [0, 1, 2, 3].forEach((i) => setTimeout(() => ding([523, 659, 784, 1047][i]), i * 95))
    );
    f.repas = () => ((rep = 1.5), (f.pause = 0.7), (ner = 0));
    f.vTocD = 1.7;
    f.vToc = (q, v) => {
      let s = 0;
      [0.4, 0.78].forEach((a, i) => {
        s += bump(q, a - 0.12, a + 0.12);
        if (!v["o" + i] && q > a) ((v["o" + i] = 1), K.onde(f, f.bec, 0.8, "rgba(255,255,255,.95)"), souffler(2, 0.4));
      });
      v.dz = 0.09 * s;
    };
    f.vLire = () => ((mot = 1), etoile(rnd(-0.6, 0.4)));
    f.vAdieu = (q) => (ad = q);
    f.demo = (n) => (n === "boucle" ? ((bou = BOU), (f.pause = f.busy = BOU)) : 0);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 11, 18)) ((bou = BOU), (f.pause = f.busy = BOU));
      nage(K, f, dt, 1.05, 0.62);
      const v = f.vel.length(),
        o = { kp: 0.7, kb: 0.6, p: 0, y: 0.03 * Math.sin(t * 0.8) };
      let O = 0,
        L = 0,
        Yc = 0.085 + Math.min(0.04, v * 0.05);
      off.set(0, 0, 0);
      U.uA.value = 0.12 + Math.min(0.08, v * 0.12) + f.wig * 0.08;
      if (f.vis || f.mange) bou = Math.min(bou, 0.01);
      if (bou > 0) {
        /* repos : grande boucle lente, il sème des étoiles */
        bou = moins(bou, dt);
        const q = ease(1 - bou / BOU),
          a = TAU * q,
          r = 0.6;
        o.p += a;
        o.kp = 0.2;
        off.x = Math.cos(f.yaw) * Math.sin(a) * r;
        off.z = -Math.sin(f.yaw) * Math.sin(a) * r;
        off.y = (1 - Math.cos(a)) * r - r * 0.6 * bump(1 - bou / BOU, 0, 1);
        O = 0.45;
        L = 0.6;
        Yc = 0.12;
        if ((se -= dt) <= 0) ((se = 0.09), etoile(rnd(-1.1, 0.1)));
      }
      if (ecl > 0) {
        ecl = moins(ecl, dt);
        const q = 1 - ecl / 2.4;
        f.vel.multiplyScalar(Math.exp(-dt * 2));
        O = Math.max(O, 1.5 * Math.min(1, bump(q, 0, 1) * 1.5));
        L = 1.5;
        o.p += 0.16 * bump(q, 0, 0.45) - 0.05 * bump(q, 0.4, 0.8);
        if ((se -= dt) <= 0) ((se = 0.05), etoile(rnd(-1.0, 0.7)));
      }
      let gonf = 0,
        mach = 0;
      if (rep > 0) {
        rep = moins(rep, dt);
        const q = 1 - rep / 1.5;
        mach = bump(q, 0, 0.3);
        gonf = bump(q, 0.2, 0.65);
        if (q > 0.62 && !ner) ((ner = 1), souffler(3, 0.7), ding(700));
      }
      if (f.vis) {
        if (f.vis.ph === "lire") ((mot = moins(mot, dt * 1.5)), (L = 0.35 + 0.65 * mot), (O = 0.3 * mot));
        if (f.vis.ph === "dep") ((Yc = 0.13), (o.r = 0.18 * Math.sin(t * 4) * (1 - ad)));
      }
      k += (O - k) * Math.min(1, dt * 4.5);
      U.uE.value = k;
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 5);
      U.uY.value += (Yc - U.uY.value) * Math.min(1, dt * 2.5);
      U.uH.value += dt * (1.15 + v * 2.6 + f.wig * 2);
      /* la tête et les nageoires suivent la courbe du corps */
      H.position.set(X1 - 0.02, cy(X1), cz(X1));
      H.rotation.z = pen(X1) * 0.55 + 0.03 * Math.sin(t * 0.9);
      H.rotation.y = 0.07 * Math.sin(t * 0.6);
      cra.scale.set(1, 1 + 0.05 * gonf, 1 + 0.12 * gonf);
      mac.rotation.z = -0.02 - 0.3 * mach;
      mac.scale.z = 1 + 0.16 * gonf;
      mou.forEach((p, i) =>
        p.rotation.set(0.1 * Math.sin(t * 0.8 + i), p.sd * 0.08 * Math.sin(t * 0.9 + i), 0.16 * Math.sin(t * 1.1 + i * 1.3) - Math.min(0.2, v * 0.4)),
      );
      nags.forEach((p) => {
        const x = 0.3,
          a = pen(x),
          r = rayon(x);
        p.position.set(x + r * 0.15 * Math.sin(a), cy(x) - r * 0.18, p.sd * r * 0.8 + cz(x));
        p.rotation.set(
          p.sd * (-0.62 - 0.16 * k + (0.2 + 0.2 * k) * Math.sin(t * (1.7 + v * 1.5))),
          p.sd * (0.62 + 0.3 * k + 0.12 * Math.sin(t * 1.7 + 0.8)),
          a + 0.12,
        );
      });
      vol.upd(dt);
      g.position.copy(f.pos).add(off);
      g.position.y += o.y;
      g.rotation.set(f.bank * o.kb + (o.r || 0), f.yaw, f.pitch * o.kp + o.p);
      K.blinkUpd(f, dt, 0.94);
      K.shadowUpd(f);
    };
    K.place(f, rnd(1.42, 1.48), 2.1, 0.7);
    return f;
  };
}
