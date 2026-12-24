/* Espèces de l'aquarium en 3D (style « toon » doux du prototype validé).
   Pour passer une espèce du catalogue en 3D : AQ3.especes[id] = (K) => animal, où K est la boîte à outils
   de scene-3d.js. L'animal fournit g (groupe), eyes, update(dt) et tap(), puis appelle K.place(f, échelle, ombreL, ombreH).
   Chaque espèce a ses trois gestes à elle (fiches « Calmos — Fiches des espèces 3D ») :
   - au repos : déclenché par K.sigPret(f, dt, min, max) ;
   - au toucher : f.tap() ;
   - repas : f.repas(flocon) à chaque bouchée (f.pause fige la nage le temps du geste), f.repasFin() à la fin ;
   et sa variante de visite-citation : f.avant, f.bec, f.vToc(q, v), f.vTocD, f.vSouffle(q, v), f.vLire(k), f.vAdieu(q, v).
   Les autres espèces restent en 2D tant qu'elles ne sont pas enregistrées ici. */
{
  const E = AQ3.especes;
  /* nouvelles espèces (leurs dessins 2D viendront avec la nouvelle boutique) */
  const NV = [
    { id: "rasbora", n: "Rasbora arlequin", p: 120, sh: "zn_rasbora", b: "#e8875a", f: "#2a1a2e", sz: 0.7 },
    { id: "cory", n: "Corydoras", p: 150, sh: "zn_cory", b: "#c9b48a", f: "#3a3024", sz: 0.8 },
    { id: "ancistrus", n: "Ancistrus", p: 190, sh: "zn_ancistrus", b: "#5a4a3a", f: "#d8c8a0", sz: 0.9 },
    { id: "archer", n: "Poisson archer", p: 230, sh: "zn_archer", b: "#e8e8e0", f: "#1a1a1a", sz: 1 },
    { id: "hachette", n: "Poisson-hachette", p: 170, sh: "zn_hachette", b: "#d8dde4", f: "#30343a", sz: 0.8 },
    { id: "perroquet", n: "Poisson-perroquet", p: 420, sh: "zn_perroquet", b: "#3fc8b0", f: "#ff8a80", sz: 1.1 },
    { id: "coffre", n: "Poisson-coffre jaune", p: 330, sh: "zn_coffre", b: "#ffd020", f: "#1a1a1a", sz: 0.8 },
    { id: "rascasse", n: "Rascasse volante", p: 560, sh: "zn_rascasse", b: "#a8382a", f: "#fbe8da", sz: 1.1 },
    { id: "chirurgien", n: "Chirurgien bleu", p: 380, sh: "zn_chirurgien", b: "#2050e0", f: "#ffd030", sz: 1 },
    { id: "gramma", n: "Gramma royal", p: 260, sh: "zn_gramma", b: "#b02ab8", f: "#ffd020", sz: 0.8 },
    { id: "papillon", n: "Poisson-papillon", p: 300, sh: "zn_papillon", b: "#ffd21a", f: "#111111", sz: 0.9 },
    { id: "volant", n: "Poisson volant", p: 480, sh: "zn_volant", b: "#1a3a80", f: "#dfe8ff", sz: 1 },
    { id: "pieuvre", n: "Pieuvre", p: 760, sh: "zo_pieuvre", b: "#e8603a", f: "#ffd8c8", sz: 1.2, mar: 1 },
    { id: "lamantin", n: "Lamantin", p: 900, sh: "zn_lamantin", b: "#7a7268", f: "#b8b0a4", sz: 1.3, mar: 1 },
    { id: "requinb", n: "Bébé requin-baleine", p: 1100, sh: "zn_requinb", b: "#3a5a78", f: "#e8f0f8", sz: 1.3, mar: 1 },
    { id: "seiche", n: "Seiche", p: 820, sh: "zn_seiche", b: "#8a5a50", f: "#e8d8c8", sz: 1.1, mar: 1 },
    { id: "crabe", n: "Crabe", p: 210, sh: "zv_clown", b: "#e05a2a", f: "#fbe8d8", sz: 0.9 , pack: "crustaces" },
    { id: "crevette", n: "Crevette nettoyeuse", p: 250, sh: "zv_hippo", b: "#ffc890", f: "#d8302a", sz: 0.8 , pack: "crustaces" },
    { id: "bernard", n: "Bernard-l'ermite", p: 280, sh: "zv_globe", b: "#f2e6d0", f: "#d83a24", sz: 0.9 , pack: "crustaces" },
    { id: "homard", n: "Homard", p: 520, sh: "zv_lune", b: "#6b5228", f: "#d8582a", sz: 1.1 , pack: "crustaces" },
    { id: "flowerhorn", n: "Flowerhorn", p: 640, sh: "zn_flowerhorn", b: "#e8485a", f: "#ffe0e0", sz: 1.1 },
    { id: "channa", n: "Channa aristonei", p: 700, sh: "zn_channa", b: "#2a6ab0", f: "#ff8a30", sz: 1.1 },
    { id: "mainrouge", n: "Poisson à main rouge", p: 360, sh: "zn_mainrouge", b: "#e8505c", f: "#ffd0d0", sz: 0.8 },
    { id: "kombucha", n: "Poisson kombucha", p: 580, sh: "zn_kombucha", b: "#e0962e", f: "#ffe0a0", sz: 0.9 },
    { id: "limace", n: "Poisson-limace bosselé", p: 270, sh: "zn_limace", b: "#f4a0b0", f: "#ffd8e0", sz: 0.75 },
    { id: "levres", n: "Poisson-chauve-souris à lèvres rouges", p: 440, sh: "zn_levres", b: "#8e7260", f: "#e82838", sz: 0.85 },
    { id: "pompidou", n: "Pompidou", p: 620, sh: "zn_pompidou", b: "#d9a060", f: "#26201e", sz: 0.9 },
    { id: "scie", n: "Poisson-scie", p: 740, sh: "zn_scie", b: "#6a7e8c", f: "#f0ece0", sz: 1.2 },
    { id: "napoleon", n: "Napoléon", p: 1150, sh: "zn_napoleon", b: "#2f8f86", f: "#8fd0b4", sz: 1.2 },
    /* Aquarium des étoiles, paliers 51 à 60 : dessins-etoiles.js, especes-etoiles-3d.js */
    { id: "galaxie", n: "Rasbora galaxie", p: 780, sh: "zo_galaxie", b: "#26407e", f: "#e23a28", sz: 0.7 },
    { id: "ananas", n: "Poisson-ananas", p: 800, sh: "zo_ananas", b: "#f6bd34", f: "#ffeec0", sz: 0.9 },
    { id: "urano", n: "Uranoscope", p: 820, sh: "zo_urano", b: "#9a744e", f: "#e2c196", sz: 1 },
    { id: "trompette", n: "Poisson-trompette", p: 840, sh: "zo_trompette", b: "#f6c81e", f: "#fff3b0", sz: 1.1 },
    { id: "savon", n: "Poisson savon", p: 640, sh: "zo_savon", b: "#f7a1b8", f: "#bfe9ff", sz: 0.95 }, /* palier 47 (idée de l'utilisateur) */
    { id: "fleurdelise", n: "Fleurdelisé", p: 880, sh: "zo_fleurdelise", b: "#2456b4", f: "#ffffff", sz: 1 },
    { id: "dragonf", n: "Dragon de mer feuillu", p: 900, sh: "zo_dragonf", b: "#eaa52c", f: "#a8b04a", sz: 1.1 },
    { id: "bettagal", n: "Betta couronne", p: 920, sh: "zo_bettagal", b: "#26387a", f: "#4cc4c6", sz: 1 },
    { id: "regalec", n: "Régalec", p: 1200, sh: "zo_regalec", b: "#c8d8e4", f: "#f0503c", sz: 1.3 },
    { id: "cachalot", n: "Bébé cachalot", p: 1300, sh: "zo_cachalot", b: "#74869d", f: "#dfe6ea", sz: 1.3, mar: 1 },
  ].map((e) => ({ ...e, nv: 1 }));
  /* étape 5 : les nouvelles espèces sont dans la progression (AQPAL) ; Pack Crustacés seulement en mode illimité */
  AQ3.nv = () =>
    NV.forEach(
      (e) => (e.pack && !(typeof UNL === "function" && UNL())) || FISH.some((x) => x.id === e.id) || FISH.push(e),
    );
  try {
    AQ3.nv();
  } catch (x) {}
  /* fin de la vitrine temporaire de l'artifact : le kombucha ajouté d'office est retiré (hors mode illimité) */
  if (window.top !== window && !st.get("aq:vitk", 0))
    setTimeout(() => {
      try {
        const e = aqRead();
        if (!UNL() && e.f.kombucha) delete e.f.kombucha, st.set("aq", e);
        st.set("aq:vitk", 1);
      } catch (x) {}
    }, 0);
  const memo = (f) => {
    let v;
    return (K) => v || (v = f(K));
  };
  const hash = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return h.toString(36);
  };
  const ease = (q) => q * q * (3 - 2 * q);
  /* point d'attache de la nourriture aspirée, bouche, etc. : position monde d'un point local */
  const monde = (K, f, x, y, z) => f.g.localToWorld(new K.V3(x, y, z));

  /* --- corps de poisson et nageoires peints dans le shader (base commune) --- */
  const HV = "uniform float uT;\nuniform float uA;\n";
  const WAVE = (ox) => {
    const px = ox ? "(position.x+(" + ox.toFixed(3) + "))" : "position.x";
    return "\nfloat kq=(1.0-" + px + ")*0.5;\ntransformed.z+=uA*kq*kq*sin(uT-2.3*(1.0-" + px + "));\n";
  };
  const NOISE = `uniform float uSeed;
float h3(vec3 p){p=fract(p*0.3183099+vec3(0.1,0.2,0.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return 0.6*vn(p)+0.3*vn(p*2.1)+0.1*vn(p*4.3);}
`;
  const poisson = memo((K) => {
    const { T, TAU } = K;
    /* ox : décalage de l'axe quand la nageoire tourne autour d'un pivot (queue en éventail) */
    function finShader(m, U, bx, by, ox = 0, av = !1) {
      const Bv = { value: new T.Vector2(bx, by) }, w = WAVE(ox);
      m.userData.ondule = 1;
      m.customProgramCacheKey = () => "fin" + ox.toFixed(3) + (av ? "v" : "");
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = U.uT;
        s.uniforms.uA = U.uA;
        s.uniforms.uB = Bv;
        s.uniforms.uE = U.uE || { value: 0 };
        s.vertexShader =
          HV +
          "uniform vec2 uB;\n" +
          (av ? "attribute float aV;\nuniform float uE;\n" : "") +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>" +
              w +
              (av
                ? "transformed.z+=0.06*aV*aV*sin(uT*0.7+position.x*6.0+aV*3.0);transformed.y+=sign(position.y)*aV*uE;\n"
                : "float fd=length(position.xy-uB);transformed.z+=0.05*sin(uT*0.7+fd*7.0)*smoothstep(0.0,0.5,fd);\n"),
          );
      };
    }
    function bodyShader(m, U, code) {
      const key = "b" + hash(code);
      m.userData.ondule = 1;
      m.customProgramCacheKey = () => key;
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = U.uT;
        s.uniforms.uA = U.uA;
        s.uniforms.uSeed = U.uSeed;
        s.uniforms.uL = U.uL || { value: 0 };
        s.uniforms.uW = U.uW || { value: -9 };
        s.uniforms.uC = U.uC || { value: 0 };
        s.vertexShader = HV + "varying vec3 vP;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;" + WAVE(0));
        s.fragmentShader = "uniform float uT;\nuniform float uL;\nuniform float uW;\nuniform float uC;\nvarying vec3 vP;\n" + NOISE + s.fragmentShader.replace("#include <color_fragment>", code);
      };
    }
    function bodyGeo(x0 = -0.85, x1 = 0.7, xc = 0.08, H = 0.34, pf = 2.0, pb = 1.5, wz = 0.9, NU = 110, NV = 44) {
      const pos = [], idx = [];
      const prof = (x) => {
        const f = x >= xc, u = Math.min(1, Math.abs(x - xc) / (f ? x1 - xc : xc - x0)), p = f ? pf : pb;
        return H * Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
      };
      for (let i = 0; i <= NU; i++) {
        const x = x0 + ((x1 - x0) * i) / NU, hy = prof(x), hz = hy * wz;
        for (let j = 0; j <= NV; j++) {
          const v = (j / NV) * TAU, c = Math.cos(v), s = Math.sin(v);
          pos.push(x, hy * c * (c < 0 ? 0.92 : 1), hz * s);
        }
      }
      for (let i = 0; i < NU; i++)
        for (let j = 0; j < NV; j++) {
          const a = i * (NV + 1) + j, b = a + NV + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    const PAL0 = ["rgba(255,253,250,.97)", "rgba(255,214,196,.62)", "rgba(235,170,150,.35)"];
    function finT(draw, ax, ay, a0, a1, spot, pal = PAL0) {
      return K.tex(256, 256, (g, w, h) => {
        g.save();
        g.beginPath();
        draw(g);
        g.closePath();
        g.clip();
        const r = g.createRadialGradient(ax, ay, 10, ax, ay, 330);
        r.addColorStop(0, pal[0]);
        r.addColorStop(1, pal[1]);
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
        if (spot) {
          const o = g.createRadialGradient(spot[0], spot[1], 2, spot[0], spot[1], spot[2]);
          o.addColorStop(0, spot[3] || "rgba(255,120,60,.9)");
          o.addColorStop(1, "rgba(255,120,60,0)");
          g.fillStyle = o;
          g.fillRect(0, 0, w, h);
        }
        g.strokeStyle = pal[2];
        g.lineWidth = 3;
        g.lineCap = "round";
        for (let i = 1; i < 9; i++) {
          const a = a0 + ((a1 - a0) * i) / 9, c = Math.cos(a), sn = Math.sin(a);
          g.beginPath();
          g.moveTo(ax + c * 70, ay + sn * 70);
          g.quadraticCurveTo(ax + c * 180 - sn * 12, ay + sn * 180 + c * 12, ax + c * 400, ay + sn * 400);
          g.stroke();
        }
        g.restore();
      });
    }
    function fin(g, U, fn, ox = 0) {
      const m = new T.MeshToonMaterial({ map: fn.tex, gradientMap: K.GM, transparent: !0, depthWrite: !1, side: T.DoubleSide });
      finShader(m, U, fn.b[0], fn.b[1], ox, !!fn.v);
      const me = new T.Mesh(fn.geo, m);
      g.add(me);
      return me;
    }
    /* formes de nageoires communes (dessin dans une toile 256 × 256, base à droite) */
    const SH = {
      queue: (g) => {
        g.moveTo(256, 110);
        g.bezierCurveTo(200, 80, 110, 0, 40, 10);
        g.bezierCurveTo(0, 30, 40, 100, 100, 128);
        g.bezierCurveTo(40, 156, 0, 226, 40, 246);
        g.bezierCurveTo(110, 256, 200, 176, 256, 146);
      },
      dorsale: (g) => {
        g.moveTo(0, 256);
        g.bezierCurveTo(60, 240, 140, 150, 200, 40);
        g.bezierCurveTo(215, 10, 250, 30, 256, 256);
      },
      anale: (g) => {
        g.moveTo(40, 0);
        g.bezierCurveTo(60, 120, 140, 240, 200, 230);
        g.bezierCurveTo(240, 220, 250, 120, 256, 0);
      },
      pecto: (g) => {
        g.moveTo(256, 90);
        g.bezierCurveTo(180, 40, 40, 40, 10, 128);
        g.bezierCurveTo(40, 220, 180, 216, 256, 166);
      },
    };
    /* profil du corps (même formule que bodyGeo) */
    const profil = (x0, x1, xc, H, pf, pb) => (x) => {
      if (x < x0 || x > x1) return 0;
      const f = x >= xc, u = Math.min(1, Math.abs(x - xc) / (f ? x1 - xc : xc - x0)), p = f ? pf : pb;
      return H * Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
    };
    /* nageoire dont la base épouse le dos (bas = 0) ou le ventre (bas = 1), de xa (arrière) à xb (avant) ;
       h(u) = hauteur libre, u = 0 à l'arrière, 1 à l'avant. Haut de la toile = bord libre. */
    function finCorps(prof, xa, xb, h, bas, rentre = 0.78) {
      const g = new T.PlaneGeometry(1, 1, 28, 6), p = g.attributes.position, V = [];
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, X = xa + u * (xb - xa), base = prof(X) * (bas ? 0.92 : 1) * rentre;
        const Y = base + v * h(u);
        p.setXYZ(i, X, bas ? -Y : Y, 0);
        V.push(v);
      }
      g.setAttribute("aV", new T.Float32BufferAttribute(V, 1));
      g.computeVertexNormals();
      return g;
    }
    return { finShader, bodyShader, bodyGeo, finT, fin, SH, profil, finCorps };
  });
  /* tube fin (barbillon) défini par des points relatifs */
  const tube = (K, pts, r) => new K.T.TubeGeometry(new K.T.CatmullRomCurve3(pts.map((p) => new K.V3(p[0], p[1], p[2]))), 10, r, 6);

  /* =====================================================================================
     TORTUE DE MER — écailles polygonales, bec clair et narines, lignes de croissance.
     Repos : sieste sur le sable, yeux fermés. Toucher : rentre la tête puis ressort avec un cœur.
     Repas : une feuille dans le bec, trois bouchées puis mâchouille. Visite : toc de la nageoire avant.
     ===================================================================================== */
  const tortue = memo((K) => {
    const { T, GM, TAU } = K;
    const VOR = `varying vec3 vS;
vec2 hh(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float vor(vec2 x){vec2 n=floor(x),f=fract(x);float m1=8.0,m2=8.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=hh(n+g)*0.7+0.15;vec2 r=g+o-f;float d=dot(r,r);if(d<m1){m2=m1;m1=d;}else if(d<m2){m2=d;}}return sqrt(m2)-sqrt(m1);}
`;
    const vs = (s) => (s.vertexShader = "varying vec3 vS;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=position;"));
    const mat = (col, key, frag) => {
      const m = new T.MeshToonMaterial({ gradientMap: GM });
      if (col !== null) m.color.set(col).convertSRGBToLinear();
      m.customProgramCacheKey = () => key;
      m.onBeforeCompile = (s) => {
        vs(s);
        s.fragmentShader = VOR + s.fragmentShader.replace("#include <color_fragment>", frag);
      };
      return m;
    };
    const SHELL_G = new T.SphereGeometry(1, 48, 24, 0, TAU, 0, Math.PI / 2);
    SHELL_G.scale(0.55, 0.26, 0.45);
    const BELLY_G = new T.SphereGeometry(1, 40, 20);
    BELLY_G.scale(0.52, 0.12, 0.42);
    BELLY_G.translate(0, -0.02, 0);
    /* plaques de carapace + lignes de croissance + bord clair */
    const SHELL_M = mat(
      null,
      "tShell",
      "float vv=vor(vS.xz*vec2(5.0,5.5));vec3 sc=mix(vec3(0.42,0.56,0.27),vec3(0.68,0.8,0.45),smoothstep(0.05,0.55,vv));sc*=1.0-0.09*smoothstep(0.6,1.0,sin(vv*34.0))*smoothstep(0.1,0.2,vv);sc=mix(vec3(0.3,0.4,0.2),sc,smoothstep(0.02,0.07,vv));sc=mix(sc,vec3(0.88,0.82,0.56),(1.0-smoothstep(0.02,0.07,vS.y))*0.85);diffuseColor.rgb=pow(sc,vec3(2.2));",
    );
    /* ventre : plastron en plaques */
    const BELLY_M = mat(
      0xe6cf86,
      "tBelly",
      "#include <color_fragment>\nfloat pl=min(abs(fract(vS.x*5.0)-0.5),abs(vS.z)*3.0);diffuseColor.rgb*=1.0-0.12*(1.0-smoothstep(0.02,0.05,pl));",
    );
    /* nageoires et queue : écailles polygonales */
    const SKIN_M = mat(
      0x4f9f45,
      "tSkin",
      "#include <color_fragment>\nfloat vv=vor(vec2(vS.x*16.0+vS.y*9.0,vS.z*16.0));diffuseColor.rgb*=(0.93+0.12*smoothstep(0.1,0.45,vv))*(1.0-0.3*(1.0-smoothstep(0.03,0.08,vv)));",
    );
    /* tête : écailles, bec clair, narines */
    const HEAD_M = mat(
      0x4f9f45,
      "tHead",
      "#include <color_fragment>\nfloat vv=vor(vec2(vS.x*26.0+vS.z*13.0,vS.y*28.0));diffuseColor.rgb*=(0.93+0.12*smoothstep(0.1,0.45,vv))*(1.0-0.3*(1.0-smoothstep(0.03,0.08,vv))*step(vS.x,0.15));float bk=smoothstep(0.15,0.17,vS.x)*(1.0-smoothstep(0.0,0.03,vS.y));diffuseColor.rgb=mix(diffuseColor.rgb,pow(vec3(0.88,0.84,0.62),vec3(2.2)),bk);float ns=1.0-smoothstep(0.008,0.013,length(vS-vec3(0.195,0.045,0.03*sign(vS.z))));diffuseColor.rgb*=1.0-0.7*ns;",
    );
    const HEAD_G = new T.SphereGeometry(0.17, 32, 20);
    HEAD_G.scale(1.2, 0.95, 1);
    const FL_G = [1, -1].map((sd) => {
      const g = new T.SphereGeometry(1, 24, 12);
      g.scale(0.14, 0.035, 0.42);
      g.translate(0, 0, sd * 0.38);
      g.rotateY(-sd * 0.5);
      return g;
    });
    const FR_G = [1, -1].map((sd) => {
      const g = new T.SphereGeometry(1, 16, 10);
      g.scale(0.1, 0.03, 0.2);
      g.translate(0, 0, sd * 0.18);
      g.rotateY(-sd * 0.9);
      return g;
    });
    const TAIL_G = new T.ConeGeometry(0.05, 0.16, 10);
    TAIL_G.rotateZ(Math.PI / 2);
    /* feuille du repas : limbe peint avec nervures */
    const LEAF_G = new T.SphereGeometry(1, 16, 8);
    LEAF_G.scale(0.11, 0.014, 0.06);
    const LEAF_M = mat(0xa6e27e, "tLeaf", "#include <color_fragment>\ndiffuseColor.rgb*=1.0-0.3*(1.0-smoothstep(0.002,0.006,abs(vS.z)));");
    K.addRim(SHELL_M, "0.8,0.97,1.0", "0.4");
    K.addRim(SKIN_M, "0.8,0.97,1.0", "0.5");
    K.addRim(HEAD_M, "0.8,0.97,1.0", "0.5");
    K.addRim(BELLY_M, "0.8,0.97,1.0", "0.4");
    return { SHELL_G, BELLY_G, SHELL_M, BELLY_M, SKIN_M, HEAD_M, HEAD_G, FL_G, FR_G, TAIL_G, LEAF_G, LEAF_M };
  });
  E.tortue = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = tortue(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const shell = new T.Mesh(R.SHELL_G, R.SHELL_M), belly = new T.Mesh(R.BELLY_G, R.BELLY_M);
    g.add(shell, belly);
    /* la tête et son visage bougent ensemble (rentrer dans la carapace, mâcher) */
    const hg = new T.Group();
    hg.position.set(0.62, 0.04, 0);
    g.add(hg);
    const head = new T.Mesh(R.HEAD_G, R.HEAD_M);
    hg.add(head);
    const fl = [], fr = [];
    [1, -1].forEach((sd, i) => {
      const pv = new T.Group();
      pv.position.set(0.28, -0.04, sd * 0.3);
      pv.add(new T.Mesh(R.FL_G[i], R.SKIN_M));
      g.add(pv);
      fl.push(pv);
      const pr = new T.Group();
      pr.position.set(-0.4, -0.05, sd * 0.25);
      pr.add(new T.Mesh(R.FR_G[i], R.SKIN_M));
      g.add(pr);
      fr.push(pr);
      const ck = new T.Mesh(K.CHEEK_G, K.CHEEK_M);
      ck.scale.set(0.035, 0.022, 0.01);
      ck.position.set(0.09, -0.05, sd * 0.152);
      hg.add(ck);
      const sm = new T.Mesh(K.SMILE_G, K.SMILE_M);
      sm.position.set(0.135, -0.08, sd * 0.088);
      sm.rotation.y = sd * 0.6;
      hg.add(sm);
    });
    const tail = new T.Mesh(R.TAIL_G, R.SKIN_M);
    tail.position.set(-0.58, -0.03, 0);
    g.add(tail);
    const eyes = [K.eye(1, 0.07, 0.06, 0.12), K.eye(-1, 0.07, 0.06, 0.12)];
    eyes.forEach((e) => hg.add(e.g));
    const leaf = new T.Mesh(R.LEAF_G, R.LEAF_M);
    leaf.position.set(0.25, -0.05, 0.07);
    leaf.rotation.set(0.35, 0.6, -0.15);
    leaf.visible = !1;
    hg.add(leaf);
    const f = { g, eyes, spd: rnd(0.26, 0.34), ph: rnd(0, TAU), sieste: 0.55, emo: [0.35, 0.45], bouche: 0.36, avant: 0.8, bec: [0.84, -0.04, 0] };
    K.hitOn(shell, f);
    K.hitOn(head, f);
    let cache = 0, croq = 0, bi = 0, toc = 0, adieu = -1, coeur = 0, br = 0, brD = 1;
    /* visite de l'Herbier des tortues (decors-peints-xp.js) : broute pendant d secondes, tête vers les feuilles */
    f.broute = (d = 7.5) => {
      brD = br = d;
      f.mode = null;
      f.pause = f.busy = d;
    };
    f.tap = () => {
      cache = 2;
      f.pause = 2;
      f.mode = null;
      f.rest = !1;
      coeur = 0;
    };
    f.repas = () => {
      croq = 2.4;
      f.pause = 2.4;
      bi = 0;
      leaf.visible = !0;
      leaf.scale.setScalar(1);
    };
    f.vTocD = 1.7;
    f.vToc = (q, v) => {
      toc = bump(q, 0.06, 0.42) + bump(q, 0.5, 0.86);
      v.dz = 0.05 * toc;
      if (!v.o1 && q > 0.24) (v.o1 = 1), K.onde(f, [0.66, -0.02, 0.52]);
      if (!v.o2 && q > 0.68) (v.o2 = 1), K.onde(f, [0.66, -0.02, 0.52], 0.8);
    };
    f.vAdieu = (q) => (adieu = q);
    f.update = (dt) => {
      K.act(f, dt, 1.4);
      const v = f.vel.length(), dort = f.rest && f.mode === "hold";
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch);
      f.ph += dt * (dort ? 0.3 : 1.5 + v * 3 + f.joy * 5);
      /* toucher : la tête rentre, attend, ressort avec un petit rebond et un cœur */
      let hk = 0;
      if (cache > 0) {
        cache = Math.max(0, cache - dt);
        const q = 1 - cache / 2;
        hk = q < 0.18 ? ease(q / 0.18) : q < 0.6 ? 1 : q < 0.78 ? 1 - 1.12 * ease((q - 0.6) / 0.18) : -0.12 * (1 - (q - 0.78) / 0.22);
        if (q > 0.66 && !coeur) (coeur = 1), K.emote(f, "heart"), (f.joy = 1);
      }
      hg.position.x = 0.62 - 0.21 * hk;
      hg.scale.setScalar(1 - 0.24 * Math.max(0, hk));
      const tuck = 1 - 0.75 * Math.max(0, hk), a = (0.42 * Math.sin(f.ph) + 0.08) * tuck;
      fl.forEach((pv, i) => {
        const sd = i ? -1 : 1;
        pv.rotation.x = -sd * a;
        pv.rotation.y = sd * 0.18 * Math.cos(f.ph);
      });
      fr.forEach((pr, i) => (pr.rotation.x = -(i ? -1 : 1) * 0.2 * Math.sin(f.ph + 1.2) * tuck));
      /* visite : la nageoire avant tape la vitre, puis fait un signe lent au départ */
      if (f.vis) {
        if (f.vis.ph === "toc") (fl[0].rotation.y += 1.15 * toc), (fl[0].rotation.x = -0.25 * toc);
        else if (f.vis.ph === "dep" && adieu >= 0) (fl[0].rotation.y += 0.7), (fl[0].rotation.x = -0.35 - 0.6 * Math.sin(adieu * TAU * 2.5) * (1 - adieu));
        else if (f.vis.ph === "lire") hg.rotation.y = 0.12 * Math.sin(f.vis.t * 0.9);
      } else (toc = 0), (adieu = -1), (hg.rotation.y *= 0.9);
      if (br > 0) {
        br = Math.max(0, br - dt);
        f.busy = br;
        if (croq <= 0 && br > 1.6) (croq = 2.4), (bi = 0), (leaf.visible = !0), leaf.scale.setScalar(1);
        f.g.rotation.z -= 0.4 * Math.min(1, (brD - br) / 0.6, br / 0.6);
      }
      /* repas : trois bouchées dans la feuille, puis mâchouille */
      hg.rotation.z = 0.06 * Math.sin(f.ph * 0.5);
      if (croq > 0) {
        croq = Math.max(0, croq - dt);
        const q = 1 - croq / 2.4, B3 = [0.14, 0.33, 0.52];
        while (bi < 3 && q > B3[bi]) {
          bi++;
          leaf.scale.setScalar(Math.max(0.01, 1 - bi / 3));
          K.burst(hg.localToWorld(new V3(0.22, -0.05, 0)), 1);
        }
        if (bi >= 3) leaf.visible = !1;
        const jaw = B3.reduce((s, b) => s + bump(q, b - 0.08, b + 0.05), 0);
        hg.scale.y *= 1 - 0.14 * jaw;
        hg.rotation.z = 0.14 * jaw + (q > 0.56 ? 0.07 * Math.sin(q * 70) * (1 - q) * 2 : 0);
        if (croq <= 0) leaf.visible = !1;
      } else leaf.visible && (leaf.visible = !1);
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.8);
      /* sieste (ou caché dans la carapace) : yeux fermés */
      if (dort || hk > 0.5) eyes.forEach((e) => (e.g.scale.y *= 0.12));
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.85, 1), 1.6, 1.3);
    return f;
  };

  /* =====================================================================================
     MÉDUSE — quatre anneaux sur le dessus, couronne de points, bras ondulés en volants.
     Repos : pulse et s'illumine en rythme. Toucher : s'illumine et monte en spirale.
     Repas : englobe le flocon, qui brille en doré à travers la cloche. Visite : la cloche touche la vitre.
     ===================================================================================== */
  const meduse = memo((K) => {
    const { T, TAU } = K;
    function strips(n, w, len, rad, y0, o) {
      const P = [], N = [], UV = [], I = [], A = [];
      let off = 0;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + o, g = new T.PlaneGeometry(w, len, 1, 20);
        g.translate(0, -len / 2, 0);
        g.rotateY(a + Math.PI / 2);
        g.translate(Math.cos(a) * rad, y0, Math.sin(a) * rad);
        const p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++) P.push(p.getX(i), p.getY(i), p.getZ(i)), N.push(nn.getX(i), nn.getY(i), nn.getZ(i)), UV.push(uv.getX(i), uv.getY(i)), A.push(k * 1.7 + o);
        g.index.array.forEach((v) => I.push(v + off));
        off += p.count;
      }
      const r = new T.BufferGeometry();
      r.setAttribute("position", new T.Float32BufferAttribute(P, 3));
      r.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
      r.setAttribute("uv", new T.Float32BufferAttribute(UV, 2));
      r.setAttribute("aPh", new T.Float32BufferAttribute(A, 1));
      r.setIndex(I);
      return r;
    }
    const TENT_G = strips(10, 0.026, 1.0, 0.29, -0.06, 0), ARM_G = strips(4, 0.15, 0.72, 0.07, -0.03, 0.4);
    /* bras en volants : bords ondulés */
    const armT = K.tex(64, 256, (g, w, h) => {
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(w / 2, 0);
      for (let y = 0; y <= h; y += 4) g.lineTo(w / 2 + w * 0.42 * (1 - (y / h) * 0.5) + Math.sin(y * 0.25) * 5, y);
      for (let y = h; y >= 0; y -= 4) g.lineTo(w / 2 - w * 0.42 * (1 - (y / h) * 0.5) + Math.sin(y * 0.25 + 1) * 5, y);
      g.closePath();
      g.fill();
      g.fillStyle = "rgba(0,0,0,.18)";
      g.fillRect(w / 2 - 2, 0, 4, h);
    });
    const DOT_G = new T.SphereGeometry(0.014, 8, 6);
    const BELL_G = new T.SphereGeometry(0.35, 40, 20, 0, TAU, 0, Math.PI * 0.56);
    BELL_G.scale(1, 0.85, 1);
    const INNER_G = new T.SphereGeometry(0.23, 32, 16, 0, TAU, 0, Math.PI * 0.5);
    INNER_G.scale(1, 0.8, 1);
    const RIM_G = new T.TorusGeometry(0.338, 0.022, 8, 56);
    RIM_G.rotateX(Math.PI / 2);
    RIM_G.translate(0, -0.056, 0);
    /* quatre anneaux (gonades) peints sur le dessus */
    const CLOVER = `float cl=0.0;for(int k=0;k<4;k++){float a=float(k)*1.5708+0.785;vec2 c=vec2(cos(a),sin(a))*0.09;cl=max(cl,1.0-smoothstep(0.008,0.02,abs(length(vS.xz-c)-0.045)));}diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*0.6,cl);diffuseColor.a=max(diffuseColor.a,cl*0.85);`;
    return { TENT_G, ARM_G, BELL_G, INNER_G, RIM_G, armT, DOT_G, CLOVER };
  });
  E.meduse = (K) => {
    const { T, V3, GM, rnd, TAU, B, bump } = K, R = meduse(K);
    function tentMat(col, op, U, map) {
      const m = new T.MeshToonMaterial({ color: col, gradientMap: GM, transparent: !0, opacity: op, side: T.DoubleSide, depthWrite: !1, emissive: col, emissiveIntensity: 0 });
      if (map) (m.map = map), (m.alphaTest = 0.3);
      m.customProgramCacheKey = () => "mTent" + (map ? 1 : 0);
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = U.uT;
        s.uniforms.uC = U.uC;
        s.vertexShader =
          "attribute float aPh;\nuniform float uT;\nuniform float uC;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nfloat ty=max(0.0,-position.y-0.04);transformed.y-=ty*0.15*uC;transformed.x+=sin(uT*1.4+ty*5.0+aPh)*0.08*ty;transformed.z+=cos(uT*1.1+ty*4.0+aPh)*0.07*ty;",
          );
      };
      return m;
    }
    const g = new T.Group(), bell = new T.Group();
    g.add(bell);
    const hue = 0.9,
      c1 = new T.Color().setHSL(hue, 0.85, 0.68),
      c2 = new T.Color().setHSL(hue, 0.85, 0.8),
      c3 = new T.Color().setHSL(hue, 0.75, 0.58),
      or = new T.Color("#ffc65a");
    [c1, c2, c3, or].forEach((c) => c.convertSRGBToLinear());
    const bm = new T.MeshToonMaterial({ color: c1, emissive: c3.clone(), emissiveIntensity: 0.2, gradientMap: GM, transparent: !0, opacity: 0.74, side: T.DoubleSide, depthWrite: !1 });
    K.addRim(bm, "1.0,0.9,1.0", "0.7");
    const top = new T.Mesh(R.BELL_G, bm);
    bell.add(top);
    const im = new T.MeshToonMaterial({ color: c2, gradientMap: GM, transparent: !0, opacity: 0.5, depthWrite: !1 });
    im.customProgramCacheKey = () => "mInner";
    im.onBeforeCompile = (s) => {
      s.vertexShader = "varying vec3 vS;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=position;");
      s.fragmentShader = "varying vec3 vS;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + R.CLOVER);
    };
    bell.add(new T.Mesh(R.INNER_G, im));
    /* couronne de points sur le bord */
    const dm = new T.MeshToonMaterial({ color: c2, gradientMap: GM, emissive: c2, emissiveIntensity: 0 });
    const dots = new T.InstancedMesh(R.DOT_G, dm, 28), mx = new T.Matrix4();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      mx.makeTranslation(Math.cos(a) * 0.34, -0.07, Math.sin(a) * 0.34);
      dots.setMatrixAt(i, mx);
    }
    bell.add(dots);
    bell.add(new T.Mesh(R.RIM_G, new T.MeshToonMaterial({ color: c3, gradientMap: GM, transparent: !0, opacity: 0.85 })));
    const eyes = [K.eye(1, -0.1, 0.06, 0.3), K.eye(1, 0.1, 0.06, 0.3)];
    eyes.forEach((e) => bell.add(e.g));
    [-1, 1].forEach((sd) => {
      const ck = new T.Mesh(K.CHEEK_G, K.CHEEK_M);
      ck.scale.set(0.04, 0.025, 0.01);
      ck.position.set(sd * 0.18, -0.005, 0.285);
      bell.add(ck);
    });
    const smM = new T.MeshBasicMaterial({ color: 0x7a3a5a });
    smM.color.convertSRGBToLinear();
    const sm = new T.Mesh(K.SMILE_G, smM);
    sm.position.set(0, -0.01, 0.33);
    bell.add(sm);
    /* lueur dorée du repas, à l'intérieur de la cloche */
    const lu = K.lueur("#ffd27a");
    lu.position.set(0, 0.08, 0);
    lu.scale.setScalar(0.4);
    bell.add(lu);
    const U = { uT: { value: rnd(0, 10) }, uC: { value: 0 } }, tm = tentMat(c3, 0.6, U), am = tentMat(c2, 0.75, U, R.armT);
    g.add(new T.Mesh(R.TENT_G, tm), new T.Mesh(R.ARM_G, am));
    const f = { g, eyes, ph: rnd(0, TAU), spin: rnd(0, TAU), spd: 0, emo: [0, 0.55], bouche: 0.45, avant: 0.34, bec: [0, -0.1, 0.24], gueule: [0, -0.1, 0], prise: [0, -0.5, 0], mord: 0.2 };
    K.hitOn(top, f);
    let lum = 0, spir = 0, c0 = null, engl = 0, kick = 0, tilt = 0, vag = 0, gr = 0, gn = null;
    const g0 = new V3();
    f.tap = () => {
      spir = 2.8;
      f.busy = 2.8;
      c0 = f.pos.clone();
      f.joy = 1;
      K.emote(f, "star");
    };
    f.repas = () => (engl = 2.8);
    f.vToc = (q, v) => {
      const b = bump(q, 0.18, 0.78);
      v.dz = 0.13 * b;
      tilt = 0.5 * b;
      if (!v.o1 && q > 0.46) (v.o1 = 1), K.onde(f, [0, 0.22, 0.3]);
    };
    f.vLire = () => (kick = 1);
    f.vAdieu = (q, v) => ((v.dy = -0.55 * q * q), (vag = 1 - q));
    f.update = (dt) => {
      if (K.sigPret(f, dt, 14, 24)) lum = 3.8;
      f.ph += dt * (1.1 + f.joy * 2.4 + (f.mange ? 0.8 : 0) + (lum > 0 ? 1.3 : 0));
      let c = Math.pow(Math.max(0, Math.sin(f.ph)), 2);
      if (f.vis) {
        /* une pulsation par mot pendant la lecture */
        c = Math.max(c * 0.3, kick * kick);
        kick = Math.max(0, kick - dt * 2.4);
      }
      bell.scale.set(1 - 0.13 * c, 1 + 0.09 * c, 1 - 0.13 * c);
      U.uC.value = c;
      U.uT.value += dt * (1 + c * 1.5 + vag * 4);
      if (f.vis) {
        K.act(f, dt, 1);
        f.g.position.copy(f.pos);
        f.spin *= Math.exp(-dt * 3);
        if (f.vis && f.vis.ph !== "toc") tilt *= Math.exp(-dt * 4);
        f.g.rotation.set(tilt, 0, 0);
      } else if (spir > 0) {
        /* toucher : monte en spirale en s'illuminant */
        spir = Math.max(0, spir - dt);
        const q = 1 - spir / 2.8, a = q * TAU * 1.6, r = 0.38 * Math.sin(Math.PI * q);
        f.pos.set(c0.x + Math.cos(a) * r, c0.y + 0.7 * ease(q), c0.z + Math.sin(a) * r);
        f.pos.y = Math.min(f.pos.y, B.y1 + 0.3);
        if (Math.random() < dt * 8) K.burst(f.g.localToWorld(new V3(0, -0.1, 0)), 1);
        f.g.position.copy(f.pos);
        f.spin += dt * 5 * Math.sin(Math.PI * q);
        f.g.rotation.set(0, f.spin, 0.25 * Math.sin(Math.PI * q));
        f.joy = 1;
        if (spir <= 0) f.vel.set(0, 0.1, 0);
      } else {
        tilt = 0;
        vag = 0;
        f.vel.y += c * dt * 1.1 - dt * 0.12;
        f.vel.multiplyScalar(Math.exp(-dt * 0.9));
        (f.mange || f.mode) && K.act(f, 0, 0);
        /* repas : les tentacules attrapent le flocon et le remontent jusqu'à la bouche, sous la cloche */
        if (f.mange && !gr)
          for (const n of K.food)
            if (n.wait <= 0 && !n.eat && K.aMoi(f, n)) {
              const r = n.p.clone().sub(f.pos), sc = f.sc || 1;
              if (r.y < 0.05 * sc && r.y > -0.95 * sc && Math.hypot(r.x, r.z) < 0.34 * sc) {
                (gr = 1.2), (gn = n), (f.cible = n), (n.v = 0), g0.copy(n.p);
                break;
              }
            }
        if (gr > 0) {
          gr = Math.max(0, gr - dt);
          const q = 1 - gr / 1.2;
          if (gn && !gn.eat) {
            const mo = K.bouchePt(f, new V3()), a = q * 5;
            gn.p.lerpVectors(g0, mo, ease(q));
            gn.p.x += Math.cos(a) * 0.05 * (1 - q);
            gn.p.z += Math.sin(a) * 0.05 * (1 - q);
          }
          U.uC.value = Math.max(U.uC.value, 2.8 * bump(q, 0, 1));
          f.vel.multiplyScalar(Math.exp(-dt * 3));
        }
        const d = f.tgt.clone().sub(f.pos);
        if (f.mange) f.vel.y += T.MathUtils.clamp(d.y, -1, 1) * dt * 2.2;
        d.y = 0;
        if (d.length() < 0.3 && f.boost <= 0 && !f.mange) K.pickT(f);
        if (d.length() > 0.01) f.vel.addScaledVector(d.normalize(), dt * 0.09 * (f.mange ? 9 : f.boost > 0 ? 3 : 1));
        f.boost = Math.max(0, f.boost - dt);
        if (f.pos.y < B.y0) f.vel.y += dt * 1.2;
        if (f.pos.y > B.y1 + 0.3) f.vel.y -= dt * 1.2;
        f.pos.addScaledVector(f.vel, dt);
        f.g.position.copy(f.pos);
        f.spin += dt * 0.25;
        f.tz = (f.tz || 0) + (T.MathUtils.clamp(-f.vel.x * 0.8, -0.3, 0.3) - (f.tz || 0)) * Math.min(1, dt * 2);
        f.g.rotation.set(0, Math.sin(f.spin) * 0.4, f.tz);
      }
      /* lumière : repos (trois vagues), toucher, repas (doré) */
      let lb = 0;
      if (lum > 0) (lum = Math.max(0, lum - dt)), (lb = 0.75 * c * Math.min(1, lum));
      bm.emissive.copy(c3);
      if (engl > 0) {
        engl = Math.max(0, engl - dt);
        const q = 1 - engl / 2.8, k = bump(q, 0, 1);
        lu.material.opacity = 0.95 * k;
        lu.scale.setScalar(0.32 + 0.1 * Math.sin(q * 18));
        bm.emissive.lerp(or, 0.7 * k);
        lb += 0.35 * k;
      } else lu.material.opacity = 0;
      bm.emissiveIntensity = 0.2 + 0.55 * f.joy + 0.12 * c + lb;
      dm.emissiveIntensity = 0.3 * f.joy + lb * 1.2;
      tm.emissiveIntensity = am.emissiveIntensity = 0.4 * f.joy + lb * 0.8;
      f.joy = Math.max(0, f.joy - dt * 0.5);
      K.blinkUpd(f, dt, 0.7);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.8, 1), 1, 1);
    return f;
  };

  /* =====================================================================================
     POISSON HOCKEYEUR — tuque tricotée en zigzag (posée sur la tête, rebord au-dessus de l'œil),
     ruban sur le bâton, liseré sur la rondelle, ligne de l'ouïe.
     Repos : feinte, la rondelle fait le tour de lui. Toucher : lancer frappé.
     Repas : avale puis lève le bâton en signe de victoire. Visite : tic tic de la palette sur la vitre.
     ===================================================================================== */
  const hockey = memo((K) => {
    const { T, GM, TAU } = K, P = poisson(K);
    const HOCK_G = P.bodyGeo(-0.85, 0.72, 0.05, 0.28, 1.9, 1.5, 0.55);
    const BODY_H = `
float kAng=vP.y/max(length(vP.yz),0.0001);float ht=kAng*0.5+0.5;
vec3 hc=mix(vec3(0.84,0.89,0.93),vec3(0.36,0.49,0.63),smoothstep(0.35,0.8,ht));
vec2 dg=vec2(vP.x*26.0,kAng*8.0);dg.y+=mod(floor(dg.x),2.0)*0.5;vec2 df=fract(dg)-0.5;
hc*=1.0-0.12*(1.0-smoothstep(0.12,0.2,length(df)))*smoothstep(0.3,0.9,ht)*(1.0-smoothstep(0.3,0.45,vP.x));
float s1=1.0-smoothstep(0.022,0.03,abs(vP.x+0.12)),s2=1.0-smoothstep(0.022,0.03,abs(vP.x+0.06)),s3=1.0-smoothstep(0.022,0.03,abs(vP.x));
hc=mix(hc,vec3(0.66,0.16,0.2),max(s1,s3));hc=mix(hc,vec3(0.97,0.95,0.92),s2);
float chx=(vP.x-0.52)/0.06,chy=(vP.y+0.05)/0.045;hc=mix(hc,vec3(1.0,0.66,0.66),0.5*exp(-(chx*chx+chy*chy)));
float mq=vP.y+0.03-7.0*(vP.x-0.62)*(vP.x-0.62);hc=mix(hc,vec3(0.2,0.25,0.35),0.8*(1.0-smoothstep(0.004,0.01,abs(mq)))*smoothstep(0.56,0.585,vP.x)*(1.0-smoothstep(0.66,0.675,vP.x)));
float gd=abs(length(vec2(vP.x-0.5,vP.y*1.1))-0.17);hc*=1.0-0.22*(1.0-smoothstep(0.004,0.011,gd))*step(vP.x,0.42)*(1.0-smoothstep(0.1,0.2,abs(vP.y)));
hc+=0.06*smoothstep(0.4,0.6,kAng)*(1.0-smoothstep(0.65,0.8,kAng));
diffuseColor.rgb=pow(hc,vec3(2.2));
`;
    const HPAL = ["rgba(214,228,240,.96)", "rgba(150,180,206,.62)", "rgba(90,120,150,.35)"];
    const HFINS = [
      {
        tex: P.finT((g) => {
          g.moveTo(256, 108);
          g.bezierCurveTo(200, 90, 90, 10, 10, 20);
          g.bezierCurveTo(60, 80, 90, 110, 120, 128);
          g.bezierCurveTo(90, 146, 60, 176, 10, 236);
          g.bezierCurveTo(90, 246, 200, 166, 256, 148);
        }, 300, 128, 2.55, 3.73, null, HPAL),
        geo: new T.PlaneGeometry(0.6, 0.7).translate(-1.02, 0, 0),
        b: [-0.72, 0],
      },
      {
        tex: P.finT((g) => {
          g.moveTo(0, 256);
          g.bezierCurveTo(30, 120, 120, 30, 180, 40);
          g.bezierCurveTo(220, 48, 250, 150, 256, 256);
        }, 200, 320, -2.6, -1.1, null, HPAL),
        geo: new T.PlaneGeometry(0.42, 0.26).translate(-0.12, 0.3, 0),
        b: [-0.1, 0.17],
      },
      { tex: P.finT(P.SH.anale, 200, -60, 1.0, 2.4, null, HPAL), geo: new T.PlaneGeometry(0.18, 0.16).translate(-0.42, -0.2, 0), b: [-0.42, -0.12] },
    ];
    const hpT = P.finT(P.SH.pecto, 300, 128, 2.6, 3.7, null, HPAL);
    [1, -1].forEach((sd) => {
      const geo = new T.PlaneGeometry(0.26, 0.16).translate(-0.13, 0, 0);
      geo.rotateZ(-0.7);
      geo.rotateY(sd * 0.6);
      geo.translate(0.24, -0.08, sd * 0.11);
      HFINS.push({ tex: hpT, geo, b: [0.24, -0.08] });
    });
    /* tuque tricotée : côtes, zigzag blanc, points, bandes */
    const tuqT = K.tex(64, 128, (g, w, h) => {
      g.fillStyle = "#2f4a78";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f4f1ea";
      g.fillRect(0, 40, w, 10);
      g.fillStyle = "#b8333d";
      g.fillRect(0, 52, w, 4);
      g.strokeStyle = "#f4f1ea";
      g.lineWidth = 2.5;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, (x / 8) % 2 ? 20 : 28);
      g.stroke();
      g.fillStyle = "#f4f1ea";
      for (let x = 4; x < w; x += 8) g.fillRect(x, 8, 2, 2);
      g.strokeStyle = "rgba(0,0,0,.18)";
      g.lineWidth = 2;
      for (let x = 0; x < w; x += 6) g.beginPath(), g.moveTo(x, 0), g.lineTo(x, 64), g.stroke();
    });
    const TUQ_G = new T.SphereGeometry(0.17, 32, 16, 0, TAU, 0, Math.PI / 2);
    TUQ_G.scale(1, 0.95, 1);
    const BRIM_G = new T.TorusGeometry(0.168, 0.032, 10, 40);
    BRIM_G.rotateX(Math.PI / 2);
    const POM_G = new T.SphereGeometry(0.055, 16, 12);
    const SHAFT_G = new T.CylinderGeometry(0.014, 0.014, 0.56, 8);
    SHAFT_G.translate(0, -0.28, 0);
    SHAFT_G.rotateZ(0.6);
    const BLADE_G = new T.BoxGeometry(0.15, 0.035, 0.03);
    BLADE_G.translate(0.3 + 0.07, -0.46, 0);
    const TAPE_G = new T.CylinderGeometry(0.017, 0.017, 0.05, 8);
    TAPE_G.translate(0, -0.47, 0);
    TAPE_G.rotateZ(0.6);
    const PUCK_G = new T.CylinderGeometry(0.045, 0.045, 0.026, 20);
    const RING_G = new T.TorusGeometry(0.04, 0.004, 6, 24);
    RING_G.rotateX(Math.PI / 2);
    RING_G.translate(0, 0.013, 0);
    const HM = {
      tuq: new T.MeshToonMaterial({ map: tuqT, gradientMap: GM }),
      brim: new T.MeshToonMaterial({ color: 0x2a4370, gradientMap: GM }),
      pom: new T.MeshToonMaterial({ color: 0xf6f3ec, gradientMap: GM }),
      wood: new T.MeshToonMaterial({ color: 0xb5824f, gradientMap: GM }),
      blk: new T.MeshToonMaterial({ color: 0x1b1c20, gradientMap: GM }),
    };
    [HM.brim, HM.pom, HM.wood, HM.blk].forEach((m) => m.color.convertSRGBToLinear());
    return { P, HOCK_G, BODY_H, HFINS, TUQ_G, BRIM_G, POM_G, SHAFT_G, BLADE_G, TAPE_G, PUCK_G, RING_G, HM };
  });
  E.hockey = (K) => {
    const { T, V3, GM, rnd, TAU, bump } = K, R = hockey(K), P = R.P;
    const U = { uT: { value: rnd(0, 10) }, uA: { value: 0.1 }, uSeed: { value: 0 } }, g = new T.Group();
    g.rotation.order = "YZX";
    const bm = new T.MeshToonMaterial({ gradientMap: GM });
    P.bodyShader(bm, U, R.BODY_H);
    K.addRim(bm, "0.85,0.95,1.0", "0.6");
    const body = new T.Mesh(R.HOCK_G, bm);
    g.add(body);
    R.HFINS.forEach((fn) => P.fin(g, U, fn));
    const eyes = [K.eye(1, 0.48, 0.06, 0.1), K.eye(-1, 0.48, 0.06, 0.1)];
    eyes.forEach((e) => g.add(e.g));
    /* tuque : même pose que le prototype (posée sur le dessus de la tête, rebord juste au-dessus de l'œil) */
    const cap = new T.Group();
    cap.position.set(0.37, 0.14, 0);
    cap.rotation.z = 0.22;
    cap.scale.set(1.1, 1.05, 0.95);
    cap.add(new T.Mesh(R.TUQ_G, R.HM.tuq), new T.Mesh(R.BRIM_G, R.HM.brim));
    const pom = new T.Mesh(R.POM_G, R.HM.pom);
    pom.position.y = 0.19;
    cap.add(pom);
    g.add(cap);
    const stick = new T.Group();
    stick.position.set(0.22, -0.08, 0.17);
    stick.add(new T.Mesh(R.SHAFT_G, R.HM.wood), new T.Mesh(R.BLADE_G, R.HM.blk), new T.Mesh(R.TAPE_G, R.HM.pom));
    g.add(stick);
    const puck = new T.Mesh(R.PUCK_G, R.HM.blk);
    puck.add(new T.Mesh(R.RING_G, R.HM.pom));
    g.add(puck);
    const f = { g, U, eyes, spd: rnd(0.34, 0.46), drb: rnd(0, TAU), shot: 0, emo: [0.35, 0.5], bouche: 0.34, avant: 0.74, bec: [0.7, -0.03, 0] };
    K.hitOn(body, f);
    let fei = 0, vict = 0, toc = 0, kick = 0, salut = 0;
    f.tap = () => {
      K.emote(f, "bang");
      f.joy = 1;
      f.wig = 0.6;
      if (f.shot <= 0) f.shot = 1.6;
    };
    f.repas = () => {
      vict = 1.9;
      f.pause = 1.5;
    };
    f.repasFin = () => {};
    f.vTocD = 1.5;
    f.vToc = (q, v) => {
      toc = bump(q, 0.08, 0.44) + bump(q, 0.5, 0.86);
      v.dz = 0.03 * toc;
      if (!v.o1 && q > 0.26) (v.o1 = 1), K.onde(f, [0.82, -0.22, 0.17], 0.7);
      if (!v.o2 && q > 0.68) (v.o2 = 1), K.onde(f, [0.82, -0.22, 0.17], 0.7);
    };
    f.vLire = () => (kick = 1);
    f.vAdieu = (q) => (salut = bump(q, 0, 1));
    f.update = (dt) => {
      if (K.sigPret(f, dt, 13, 22)) (fei = 2.4), (f.busy = 2.4);
      const dy = K.act(f, dt, 2), v = f.vel.length();
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.8, f.yaw, f.pitch);
      U.uT.value += dt * (3.2 + v * 5 + f.wig * 8);
      U.uA.value = 0.06 + Math.min(0.1, Math.abs(dy) * 0.3) + v * 0.04 + f.wig * 0.15;
      f.wig = Math.max(0, f.wig - dt);
      f.drb += dt * (2 + v * 4);
      let rz = 0.12 * Math.sin(f.drb), px = 0.7 + 0.05 * Math.sin(f.drb), pz = 0.17, pv = 1;
      if (f.shot > 0) {
        f.shot = Math.max(0, f.shot - dt);
        const q = 1 - f.shot / 1.6;
        if (q < 0.35) rz = -0.9 * (q / 0.35);
        else if (q < 0.42) rz = -0.9 + 1.4 * ((q - 0.35) / 0.07);
        else rz = 0.5 * (1 - (q - 0.42) / 0.58);
        if (q >= 0.42 && q < 0.8) px = 0.7 + (q - 0.42) * 9;
        else if (q >= 0.8) (px = 0.7), (pv = Math.min(1, (q - 0.8) / 0.2));
        if (q >= 0.42 && q - dt / 1.6 < 0.42) K.burst(f.g.localToWorld(new V3(0.75, -0.54, 0.17)), 6);
      } else if (fei > 0) {
        /* feinte : la rondelle fait le tour du poisson, le bâton la suit */
        fei = Math.max(0, fei - dt);
        f.busy = fei;
        const q = 1 - fei / 2.4, a = ease(q) * TAU;
        px = 0.2 + 0.5 * Math.cos(a);
        pz = 0.17 + 0.5 * Math.sin(a);
        rz = 0.25 * Math.sin(a) - 0.2 * Math.sin(Math.PI * q);
        if (q > 0.97 && !f.fn) (f.fn = 1), K.emote(f, "note");
        if (fei <= 0) f.fn = 0;
      } else if (vict > 0) {
        /* victoire : bâton levé, deux petits coups de poing */
        vict = Math.max(0, vict - dt);
        const q = 1 - vict / 1.9;
        rz = 2.3 * bump(q, 0, 1) + 0.25 * Math.sin(q * TAU * 3) * bump(q, 0.15, 0.85);
        if (q > 0.12 && !f.vs) (f.vs = 1), K.emote(f, "star"), (f.joy = 1);
        if (vict <= 0) f.vs = 0;
      }
      if (f.vis) {
        if (f.vis.ph === "toc") rz = 0.72 * toc;
        else if (f.vis.ph === "lire") (rz = -0.14 * kick + 0.05 * Math.sin(f.vis.t * 2)), (kick = Math.max(0, kick - dt * 3));
        else if (f.vis.ph === "dep") rz = 2.2 * salut;
        else rz = 0;
      }
      stick.rotation.z = rz;
      cap.rotation.x = 0.04 * Math.sin(f.drb * 0.5);
      puck.position.set(px, -0.55, pz);
      puck.scale.setScalar(Math.max(0.01, pv));
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.95);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.85, 0.95), 2, 0.7);
    return f;
  };

  /* =====================================================================================
     KOÏ CÉLESTE — prototype : taches rouge orangé, barbillons, ligne de l'ouïe, reflet nacré,
     écailles légères, paillettes dorées. Repos : nage en S, remonte gober une bulle.
     Toucher : pirouette et cœur. Repas : aspire de loin, joues qui gonflent. Visite : toc des barbillons.
     ===================================================================================== */
  const koi = memo((K) => {
    const { T, GM, V3 } = K, P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vP.yz),0.0001);
vec3 kq3=vec3(vP.x*2.2,vP.y*2.8,abs(vP.z)*2.8)+vec3(uSeed);
float kn=fbm(kq3)+0.1*kAng-0.02-0.16*smoothstep(0.42,0.62,vP.x)-0.3*(1.0-smoothstep(-0.85,-0.6,vP.x))-0.3*(1.0-smoothstep(-0.6,-0.1,kAng));
float kRed=smoothstep(0.53,0.6,kn);
vec3 kCol=mix(vec3(0.99,0.97,0.94),vec3(1.0,0.38,0.1),kRed);
float chx=(vP.x-0.5)/0.07,chy=(vP.y+0.06)/0.05;
kCol=mix(kCol,vec3(1.0,0.66,0.62),0.55*exp(-(chx*chx+chy*chy)));
float mq=vP.y+0.035-7.0*(vP.x-0.6)*(vP.x-0.6);
kCol=mix(kCol,vec3(0.55,0.28,0.24),0.75*(1.0-smoothstep(0.004,0.01,abs(mq)))*smoothstep(0.54,0.565,vP.x)*(1.0-smoothstep(0.64,0.655,vP.x)));
float gd=abs(length(vec2(vP.x-0.5,vP.y*1.1))-0.17);kCol*=1.0-0.2*(1.0-smoothstep(0.004,0.011,gd))*step(vP.x,0.42)*(1.0-smoothstep(0.12,0.22,abs(vP.y)));
kCol*=1.0-0.1*smoothstep(0.9,0.99,kAng);
kCol+=0.07*smoothstep(0.45,0.65,kAng)*(1.0-smoothstep(0.7,0.85,kAng))*smoothstep(-0.6,-0.2,vP.x);
float sgx=vP.x*26.0,sgy=kAng*6.0+mod(floor(sgx),2.0)*0.5;kCol*=1.0-0.06*(1.0-smoothstep(0.03,0.07,abs(length(vec2(fract(sgx),fract(sgy)-0.5))-0.5)))*smoothstep(-0.7,-0.4,vP.x)*(1.0-smoothstep(0.25,0.4,vP.x))*smoothstep(-0.3,0.2,kAng);
float spk=step(0.988,h3(floor(vec3(vP.x*60.0,kAng*14.0,sign(vP.z)))+vec3(uSeed)));kCol+=vec3(1.0,0.82,0.4)*spk*(0.2+0.25*sin(uT*0.5+vP.x*30.0))*(1.0-kRed*0.6);
diffuseColor.rgb=pow(kCol,vec3(2.2));
`;
    const bodyG = P.bodyGeo();
    const FINS = [
      { tex: P.finT(P.SH.queue, 300, 128, 2.55, 3.73, [238, 128, 46]), geo: new T.PlaneGeometry(0.9, 1.0).translate(-1.07, 0, 0), b: [-0.62, 0] },
      { tex: P.finT(P.SH.dorsale, 210, 320, -2.6, -1.1), geo: new T.PlaneGeometry(0.56, 0.3).translate(-0.14, 0.36, 0), b: [-0.05, 0.24] },
      { tex: P.finT(P.SH.anale, 200, -60, 1.0, 2.4), geo: new T.PlaneGeometry(0.22, 0.22).translate(-0.38, -0.3, 0), b: [-0.35, -0.2] },
    ];
    const pecT = P.finT(P.SH.pecto, 300, 128, 2.6, 3.7);
    [1, -1].forEach((sd) => {
      const geo = new T.PlaneGeometry(0.5, 0.3).translate(-0.25, 0, 0);
      geo.rotateZ(-0.55);
      geo.rotateY(sd * 0.85);
      geo.translate(0.28, -0.15, sd * 0.2);
      FINS.push({ tex: pecT, geo, b: [0.28, -0.15] });
      const g2 = new T.PlaneGeometry(0.28, 0.18).translate(-0.14, 0, 0);
      g2.rotateZ(-0.6);
      g2.rotateY(sd * 0.7);
      g2.translate(-0.08, -0.24, sd * 0.12);
      FINS.push({ tex: pecT, geo: g2, b: [-0.05, -0.22] });
    });
    const mouthG = new T.SphereGeometry(1, 16, 12), mouthM = new T.MeshToonMaterial({ color: 0xd07a74, gradientMap: GM });
    const barbM = new T.MeshToonMaterial({ color: 0xf6e4d8, gradientMap: GM });
    /* barbillons définis autour de leur pivot (coin de la bouche) */
    const barbG = [1, -1].map((sd) => tube(K, [[0, 0, sd * 0.06], [0.02, -0.04, sd * 0.075], [-0.015, -0.08, sd * 0.085]], 0.006));
    const puffM = new T.MeshToonMaterial({ color: 0xffcfc6, gradientMap: GM });
    [mouthM, barbM, puffM].forEach((m) => m.color.convertSRGBToLinear());
    K.addRim(puffM, "0.8,0.96,1.0", "0.5");
    return { P, BODY, bodyG, FINS, mouthG, mouthM, barbG, barbM, puffM };
  });
  E.koiciel = (K) => {
    const { T, V3, GM, rnd, TAU, B, bump, food } = K, R = koi(K), P = R.P;
    const U = { uT: { value: rnd(0, 10) }, uA: { value: 0.1 }, uSeed: { value: rnd(0, 50) } }, g = new T.Group();
    g.rotation.order = "YZX";
    const bm = new T.MeshToonMaterial({ gradientMap: GM });
    P.bodyShader(bm, U, R.BODY);
    K.addRim(bm, "0.8,0.96,1.0", "0.6");
    const body = new T.Mesh(R.bodyG, bm);
    g.add(body);
    R.FINS.forEach((fn) => P.fin(g, U, fn));
    const eyes = [K.eye(1), K.eye(-1)];
    eyes.forEach((e) => g.add(e.g));
    const mouth = new T.Mesh(R.mouthG, R.mouthM);
    mouth.position.set(0.695, -0.03, 0);
    g.add(mouth);
    const bb = new T.Group();
    bb.position.set(0.66, -0.06, 0);
    R.barbG.forEach((b) => bb.add(new T.Mesh(b, R.barbM)));
    g.add(bb);
    /* joues qui gonflent au repas */
    const puffs = [1, -1].map((sd) => {
      const m = new T.Mesh(K.CHEEK_G, R.puffM);
      m.position.set(0.5, -0.07, sd * 0.15);
      m.visible = !1;
      g.add(m);
      return m;
    });
    const f = { g, U, eyes, mouth, spd: rnd(0.32, 0.46), gulp: rnd(0, TAU), emo: [0.35, 0.45], bouche: 0.3, avant: 0.72, bec: [0.71, -0.03, 0] };
    K.hitOn(body, f);
    let gob = 0, puff = 0, toc = 0, kick = 0, et = 0;
    f.tap = () => {
      K.emote(f, "heart");
      f.wig = 1;
      f.joy = 1;
      f.vel.y += 0.8;
      if (f.roll <= 0) f.roll = 1.4;
      K.burst(f.g.localToWorld(new V3(0.8, 0, 0)), 8);
    };
    f.repas = () => (puff = 1.4);
    f.vToc = (q, v) => {
      toc = bump(q, 0.1, 0.42) + bump(q, 0.52, 0.84);
      v.dz = 0.07 * toc;
      if (!v.o1 && q > 0.28) (v.o1 = 1), K.onde(f, [0.72, -0.14, 0.07], 0.7);
      if (!v.o2 && q > 0.7) (v.o2 = 1), K.onde(f, [0.72, -0.14, -0.07], 0.7);
    };
    f.vSouffle = (q) => (f.gulp = Math.PI / 2);
    f.vLire = () => (kick = 1);
    f.vAdieu = (q) => {
      f.bank = 0.5 * Math.sin(q * TAU) * (1 - q);
      if ((et += 1) % 9 === 0) K.burst(f.g.localToWorld(new V3(-0.6, 0, 0)), 1);
      if (q > 0.5 && !f.ae) (f.ae = 1), K.emote(f, "star");
    };
    f.update = (dt) => {
      /* repos : remonte gober une bulle en surface */
      if (K.sigPret(f, dt, 16, 28)) (f.mode = "sig"), f.tgt.set(f.pos.x, B.y1 + 0.3, f.pos.z);
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.35) (f.mode = null), (gob = 1.4), (f.pause = 1.4);
      /* repas : aspire de loin le flocon le plus proche */
      if (f.mange && !f.vis) {
        const m = f.g.localToWorld(new V3(0.75, -0.03, 0));
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(m) < 0.9) {
            n.p.lerp(m, 1 - Math.exp(-dt * 2.6));
            break;
          }
      }
      const dy = K.act(f, dt, 2.2), rl = K.rollAng(f, dt), v = f.vel.length();
      if (!f.vis) f.ae = 0;
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + rl, f.yaw + (f.vis ? 0 : 0.1 * Math.sin(K.G.value * 1.2 + U.uSeed.value)), f.pitch + Math.sin(K.G.value * 1.1 + U.uSeed.value) * 0.03);
      U.uT.value += dt * (2.8 + v * 4.5 + f.wig * 8);
      U.uA.value = 0.07 + Math.min(0.12, Math.abs(dy) * 0.3) + v * 0.04 + f.wig * 0.2;
      f.wig = Math.max(0, f.wig - dt * 1.1);
      f.joy = Math.max(0, f.joy - dt * 0.6);
      f.gulp += dt * (1.6 + f.joy * 5 + (f.mange ? 6 : 0));
      let op = 0.35 + 0.65 * Math.max(0, Math.sin(f.gulp)) * (0.5 + f.joy * 0.5);
      if (gob > 0) {
        gob = Math.max(0, gob - dt);
        const q = 1 - gob / 1.4;
        op = 1.6 * bump(q, 0.1, 0.6);
        if (q > 0.45 && !f.gb) (f.gb = 1), K.burst(f.g.localToWorld(new V3(0.76, 0, 0)), 3);
        if (gob <= 0) f.gb = 0;
        f.pitch = 0.35 * bump(q, 0, 0.8);
      }
      if (f.mange) op = Math.max(op, 1.3);
      mouth.scale.set(0.012, 0.012 + 0.016 * op, 0.045);
      /* joues gonflées */
      puff = Math.max(0, puff - dt);
      const pk = Math.min(1, puff * 2) * (1 + 0.08 * Math.sin(puff * 30));
      puffs.forEach((p) => ((p.visible = pk > 0.02), p.scale.set(0.09 * pk, 0.065 * pk, 0.05 * pk)));
      /* barbillons : ondulent, tapent la vitre, battent la mesure pendant la lecture */
      kick = Math.max(0, kick - dt * 2.5);
      bb.rotation.z = 0.08 * Math.sin(K.G.value * 2 + U.uSeed.value) + (f.vis && f.vis.ph === "toc" ? 0.9 * toc : 0) + 0.35 * kick;
      bb.rotation.x = 0.1 * kick * Math.sin(K.G.value * 14);
      K.blinkUpd(f, dt, 1.15);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.68, 0.8), 2.4, 0.8);
    return f;
  };

  /* =====================================================================================
     POISSON ROUGE — corps rond, queue double en éventail, écailles en demi-lune nacrées,
     ligne de l'ouïe, lèvres roses. Repos : fouille le sable (nuage de sable).
     Toucher : ouvre sa queue en éventail et frétille. Repas : aspire, recrache, reprend et mâchouille.
     Visite : deux bisous sur la vitre, lèvres qui bougent à chaque mot, chapelet de bulles.
     ===================================================================================== */
  const rouge = memo((K) => {
    const { T, GM } = K, P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vP.yz),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(1.0,0.87,0.66),vec3(1.0,0.52,0.2),smoothstep(0.12,0.55,ht));
c=mix(c,vec3(0.92,0.32,0.1),smoothstep(0.72,0.97,ht));
float sgx=vP.x*19.0,sgy=kAng*5.0+mod(floor(sgx),2.0)*0.5;vec2 sf=vec2(fract(sgx),fract(sgy)-0.5);
float arc=(1.0-smoothstep(0.04,0.1,abs(length(sf)-0.5)))*smoothstep(-0.55,-0.3,vP.x)*(1.0-smoothstep(0.22,0.34,vP.x));
c*=1.0-0.09*arc;c+=0.09*arc*smoothstep(0.25,0.75,ht)*vec3(1.0,0.95,0.85);
float gd=abs(length(vec2(vP.x-0.44,vP.y*1.05))-0.17);c*=1.0-0.2*(1.0-smoothstep(0.004,0.011,gd))*step(vP.x,0.37)*(1.0-smoothstep(0.12,0.24,abs(vP.y)));
float chx=(vP.x-0.47)/0.06,chy=(vP.y+0.08)/0.045;c=mix(c,vec3(1.0,0.6,0.58),0.5*exp(-(chx*chx+chy*chy)));
c+=0.08*smoothstep(0.5,0.7,kAng)*(1.0-smoothstep(0.78,0.92,kAng))*smoothstep(-0.45,0.0,vP.x);
c*=1.0-0.08*smoothstep(0.92,0.99,kAng);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.62, 0.6, 0.02, 0.37, 1.7, 1.5, 0.8, 80, 36);
    const PAL = ["rgba(255,222,178,.95)", "rgba(255,138,70,.62)", "rgba(226,104,52,.4)"];
    /* lobe de la queue en éventail : base au pivot (x = 0), pointe vers -x */
    const lobeT = P.finT((g) => {
      g.moveTo(256, 104);
      g.bezierCurveTo(190, 64, 70, 0, 26, 30);
      g.bezierCurveTo(0, 80, 6, 176, 30, 222);
      g.bezierCurveTo(74, 256, 190, 192, 256, 152);
    }, 300, 128, 2.45, 3.83, null, PAL);
    const LOBE_G = new T.PlaneGeometry(0.62, 0.62).translate(-0.31, 0, 0);
    const FINS = [
      { tex: P.finT((g) => {
          g.moveTo(0, 256);
          g.bezierCurveTo(30, 150, 90, 40, 170, 30);
          g.bezierCurveTo(230, 30, 250, 150, 256, 256);
        }, 200, 320, -2.6, -1.1, null, PAL), geo: new T.PlaneGeometry(0.44, 0.32).translate(-0.1, 0.32, 0), b: [-0.08, 0.2] },
      { tex: P.finT(P.SH.anale, 200, -60, 1.0, 2.4, null, PAL), geo: new T.PlaneGeometry(0.2, 0.18).translate(-0.32, -0.27, 0), b: [-0.3, -0.18] },
    ];
    const pecT = P.finT(P.SH.pecto, 300, 128, 2.6, 3.7, null, PAL);
    [1, -1].forEach((sd) => {
      const geo = new T.PlaneGeometry(0.32, 0.2).translate(-0.16, 0, 0);
      geo.rotateZ(-0.55);
      geo.rotateY(sd * 0.8);
      geo.translate(0.24, -0.15, sd * 0.17);
      FINS.push({ tex: pecT, geo, b: [0.24, -0.15] });
      const g2 = new T.PlaneGeometry(0.2, 0.14).translate(-0.1, 0, 0);
      g2.rotateZ(-0.7);
      g2.rotateY(sd * 0.6);
      g2.translate(-0.05, -0.26, sd * 0.1);
      FINS.push({ tex: pecT, geo: g2, b: [-0.05, -0.24] });
    });
    const lipG = new T.SphereGeometry(1, 16, 12), lipM = new T.MeshToonMaterial({ color: 0xff8f8a, gradientMap: GM });
    lipM.color.convertSRGBToLinear();
    return { P, BODY, bodyG, lobeT, LOBE_G, FINS, lipG, lipM };
  });
  E.rouge = (K) => {
    const { T, V3, GM, rnd, TAU, B, bump, food, NN } = K, R = rouge(K), P = R.P;
    const U = { uT: { value: rnd(0, 10) }, uA: { value: 0.1 }, uSeed: { value: 0 } }, g = new T.Group();
    g.rotation.order = "YZX";
    const bm = new T.MeshToonMaterial({ gradientMap: GM });
    P.bodyShader(bm, U, R.BODY);
    K.addRim(bm, "1.0,0.92,0.82", "0.55");
    const body = new T.Mesh(R.bodyG, bm);
    g.add(body);
    R.FINS.forEach((fn) => P.fin(g, U, fn));
    /* queue double : deux lobes qui pivotent à la jonction (x = -0.5) */
    const lobes = [1, -1].map((sd) => {
      const pv = new T.Group();
      pv.position.set(-0.5, 0, 0);
      P.fin(pv, U, { tex: R.lobeT, geo: R.LOBE_G, b: [0, 0] }, -0.5);
      pv.rotation.x = sd * 0.12;
      g.add(pv);
      return pv;
    });
    const eyes = [K.eye(1, 0.42, 0.08, 0.18), K.eye(-1, 0.42, 0.08, 0.18)];
    eyes.forEach((e) => g.add(e.g));
    const lips = new T.Mesh(R.lipG, R.lipM);
    lips.position.set(0.595, -0.04, 0);
    g.add(lips);
    const f = { g, U, eyes, spd: rnd(0.3, 0.4), emo: [0.3, 0.45], bouche: 0.3, avant: 0.62, bec: [0.62, -0.04, 0] };
    K.hitOn(body, f);
    let fou = 0, fan = 0, spit = 0, mach = 0, lip = 0, toc = 0, ch = 0;
    f.tap = () => {
      fan = 1.7;
      f.busy = 1.7;
      f.wig = 1;
      f.vel.y += 0.3;
      K.emote(f, "note");
    };
    /* 1re bouchée : recrache le flocon devant lui ; 2e : le reprend et mâchouille */
    f.repas = (n) => {
      if (!n.spat && food.length < NN) {
        f.faim++;
        const d = new V3(Math.cos(f.yaw), 0.15, -Math.sin(f.yaw)).multiplyScalar(0.28);
        food.push({ p: f.g.localToWorld(new V3(0.62, -0.04, 0)).add(d), v: 0.05, w: rnd(0, TAU), wait: 0.4, eat: 0, sol: 0, spat: 1 });
        spit = 0.6;
        f.pause = 0.7;
      } else (mach = 1.4), (f.pause = 1.4);
    };
    f.vTocD = 1.5;
    f.vToc = (q, v) => {
      toc = bump(q, 0.08, 0.4) + bump(q, 0.5, 0.82);
      v.dz = 0.12 * toc;
      if (!v.o1 && q > 0.22) (v.o1 = 1), K.onde(f, [0.63, -0.04, 0], 0.6);
      if (!v.o2 && q > 0.64) (v.o2 = 1), K.onde(f, [0.63, -0.04, 0], 0.6);
    };
    f.vLire = () => (lip = 1);
    f.vAdieu = (q) => {
      const n = Math.floor(q / 0.12);
      if (n > ch && n <= 3) (ch = n), K.burst(f.g.localToWorld(new V3(0.66, -0.02, 0)), 1);
      if (q > 0.5) f.wig = 1;
    };
    f.update = (dt) => {
      /* repos : fouille le sable */
      if (K.sigPret(f, dt, 15, 26)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.8, B.x * 0.8), B.sy + 0.42, T.MathUtils.clamp(f.pos.z, -1.8, 0.6));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (fou = 2.4), (f.pause = 2.4), (f.pf = 0);
      const dy = K.act(f, dt, 2.4), v = f.vel.length();
      if (!f.vis) ch = 0;
      let nez = 0;
      if (fou > 0) {
        fou = Math.max(0, fou - dt);
        const q = 1 - fou / 2.4;
        nez = -0.85 * bump(q, 0.02, 0.98);
        f.wig = Math.max(f.wig, 0.7 * bump(q, 0.2, 0.8));
        const sp = (k) => {
          const m = f.g.localToWorld(new V3(0.62, -0.06, 0));
          K.poussiere(new V3(m.x, B.sy + 0.12, m.z), k);
          K.burst(m, 1);
        };
        if (q > 0.42 && f.pf < 1) (f.pf = 1), sp(8);
        if (q > 0.68 && f.pf < 2) (f.pf = 2), sp(5);
      }
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch + nez);
      U.uT.value += dt * (3.4 + v * 5 + f.wig * 10);
      U.uA.value = 0.08 + Math.min(0.12, Math.abs(dy) * 0.3) + v * 0.05 + f.wig * 0.18;
      f.wig = Math.max(0, f.wig - dt * 1.1);
      /* queue : éventail qui s'ouvre au toucher */
      let sp = 0.36 + 0.05 * Math.sin(K.G.value * 3);
      if (fan > 0) (fan = Math.max(0, fan - dt)), (f.busy = fan), (sp += 0.6 * bump(1 - fan / 1.7, 0, 1));
      lobes.forEach((l, i) => (l.rotation.y = (i ? -1 : 1) * sp));
      /* bouche : recrache, mâche, bisous, parle */
      let ly = 0.02, lz = 0.045;
      if (spit > 0) (spit = Math.max(0, spit - dt)), (ly += 0.03 * bump(1 - spit / 0.6, 0, 1));
      if (mach > 0) (mach = Math.max(0, mach - dt)), (ly += 0.018 * Math.max(0, Math.sin(mach * 22)));
      if (f.vis && f.vis.ph === "toc") (ly += 0.012 * toc), (lz -= 0.02 * toc);
      lip = Math.max(0, lip - dt * 4);
      ly += 0.02 * lip;
      lips.scale.set(0.022, ly, lz);
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 1.3);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.75, 0.85), 1.5, 0.9);
    return f;
  };

  /* ---------- outils communs aux petits poissons (lot 2 et suivants) ---------- */
  const UU = (K) => ({ uT: { value: K.rnd(0, 10) }, uA: { value: 0.1 }, uSeed: { value: K.rnd(0, 50) }, uL: { value: 0 }, uW: { value: -9 } });
  /* corps + nageoires d'une espèce (R : géométries et textures partagées) */
  const monter = (K, R, U, rim = "0.8,0.96,1.0") => {
    const g = new K.T.Group();
    g.rotation.order = "YZX";
    const bm = new K.T.MeshToonMaterial({ gradientMap: K.GM });
    R.P.bodyShader(bm, U, R.BODY);
    K.addRim(bm, rim, "0.55");
    const body = new K.T.Mesh(R.bodyG, bm);
    g.add(body);
    const fins = R.FINS.map((fn) => R.P.fin(g, U, fn));
    return { g, bm, body, fins };
  };
  /* jeu de nageoires standard : o = { pal, queue:[w,h,x], dors:[w,h,x,y], anal:[w,h,x,y], pec:[w,h,x,y,z] } */
  const nageoires = (K, P, o) => {
    const { T } = K, L = [];
    if (o.queue) L.push({ tex: P.finT(o.queueSh || P.SH.queue, 300, 128, 2.55, 3.73, o.spot || null, o.pal), geo: new T.PlaneGeometry(o.queue[0], o.queue[1]).translate(o.queue[2] - o.queue[0] / 2, 0, 0), b: [o.queue[2], 0] });
    /* RÈGLE : avec o.prof (profil du corps), dorsale et anale sont collées au corps sur toute leur base. */
    const flip = (draw) => (g) => (g.translate(0, 256), g.scale(1, -1), draw(g));
    if (o.dors)
      L.push(
        o.prof
          ? { tex: P.finT(o.dorsSh || P.SH.dorsale, 210, 320, -2.6, -1.1, null, o.pal), geo: P.finCorps(o.prof, o.dors[2] - o.dors[0] / 2, o.dors[2] + o.dors[0] / 2, o.dorsH || (() => o.dors[1]), 0), b: [0, 0], v: 1 }
          : { tex: P.finT(o.dorsSh || P.SH.dorsale, 210, 320, -2.6, -1.1, null, o.pal), geo: new T.PlaneGeometry(o.dors[0], o.dors[1]).translate(o.dors[2], o.dors[3], 0), b: [o.dors[2], o.dors[3] - o.dors[1] * 0.35] },
      );
    if (o.anal)
      L.push(
        o.prof
          ? { tex: P.finT(flip(o.analSh || P.SH.anale), 200, -60, 1.0, 2.4, null, o.pal), geo: P.finCorps(o.prof, o.anal[2] - o.anal[0] / 2, o.anal[2] + o.anal[0] / 2, o.analH || (() => o.anal[1]), 1), b: [0, 0], v: 1 }
          : { tex: P.finT(P.SH.anale, 200, -60, 1.0, 2.4, null, o.pal), geo: new T.PlaneGeometry(o.anal[0], o.anal[1]).translate(o.anal[2], o.anal[3], 0), b: [o.anal[2], o.anal[3] + o.anal[1] * 0.3] },
      );
    if (o.pec) {
      const pt = P.finT(P.SH.pecto, 300, 128, 2.6, 3.7, null, o.pal);
      [1, -1].forEach((sd) => {
        const geo = new T.PlaneGeometry(o.pec[0], o.pec[1]).translate(-o.pec[0] / 2, 0, 0);
        geo.rotateZ(-0.6);
        geo.rotateY(sd * 0.75);
        geo.translate(o.pec[2], o.pec[3], sd * o.pec[4]);
        L.push({ tex: pt, geo, b: [o.pec[2], o.pec[3]] });
      });
    }
    return L;
  };
  /* bouche : petite sphère aplatie */
  const BOUCHE_G = memo((K) => new K.T.SphereGeometry(1, 14, 10));
  const bouche = (K, g, col, x, y) => {
    const m = new K.T.MeshToonMaterial({ color: col, gradientMap: K.GM });
    m.color.convertSRGBToLinear();
    const me = new K.T.Mesh(BOUCHE_G(K), m);
    me.position.set(x, y, 0);
    me.scale.set(0.014, 0.012, 0.03);
    g.add(me);
    return me;
  };
  /* nage commune : déplacement + ondulation du corps ; renvoie la vitesse de virage */
  const nage = (K, f, dt, turn, vit = 1) => {
    const dy = K.act(f, dt, turn), v = f.vel.length();
    f.U.uT.value += dt * (3.2 + v * 5 + f.wig * 9) * vit;
    f.U.uA.value = 0.07 + Math.min(0.12, Math.abs(dy) * 0.3) + v * 0.045 + f.wig * 0.18;
    f.wig = Math.max(0, f.wig - dt * 1.1);
    f.joy = Math.max(0, f.joy - dt * 0.6);
    return dy;
  };
  /* reflet irisé (selon l'angle de vue) */
  const IRIS = "float irs=abs(dot(normalize(vNormal),normalize(vViewPosition)));";

  /* =====================================================================================
     NÉON BLEU — banc de cinq : bande bleu électrique irisée, bande rouge à l'arrière, nageoires
     presque transparentes. Repos : carrousel. Toucher : le banc éclate en étoile puis se reforme.
     Repas : ballet en file indienne, chacun son flocon à tour de rôle.
     Visite : le banc dessine un cœur, le meneur tape ; une bande s'allume par mot ; spirale au départ.
     ===================================================================================== */
  /* tétras d'après des photos réelles.
     Cardinal : dos gris translucide en filet d'écailles, large bande turquoise pailletée du museau à l'adipeuse,
     rouge vif sur toute la moitié basse jusque dans la queue, fin ventre blanc.
     Néon : dos olive brun, bande bleu électrique de l'œil à l'adipeuse, rouge seulement à l'arrière, ventre argenté. */
  const corpsTetra = (o) => `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.52)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.93,0.92,0.92),vec3(${o.dos}),smoothstep(0.5,0.8,ht));
c=mix(c,vec3(${o.dos2}),smoothstep(0.82,0.97,ht));
float sx=vP.x*30.0,sy=kAng*7.0+mod(floor(sx),2.0)*0.5;float net=1.0-smoothstep(0.04,0.09,abs(length(vec2(fract(sx),fract(sy)-0.5))-0.5));
float rs=smoothstep(0.1,0.18,ht)*(1.0-smoothstep(0.5,0.55,ht))*smoothstep(-0.7,-0.62,vP.x)*(1.0-smoothstep(${o.r0},${o.r0}+0.1,vP.x));
rs=max(rs,(1.0-smoothstep(-0.46,-0.36,vP.x))*smoothstep(-0.72,-0.64,vP.x)*smoothstep(0.08,0.16,ht)*(1.0-smoothstep(0.78,0.88,ht))*${o.ped});
c=mix(c,vec3(0.86,0.05,0.07)*(1.0+uL*0.2),rs);
float w=${o.w}*(0.6+0.4*smoothstep(-0.45,0.1,vP.x));
float bs=(1.0-smoothstep(w-0.025,w,abs(ht-0.66)))*smoothstep(-0.48,-0.38,vP.x)*(1.0-smoothstep(${o.b1},${o.b1}+0.05,vP.x));
vec3 blu=mix(vec3(${o.bA}),vec3(${o.bB}),smoothstep(0.25,0.95,irs));
float gl=step(0.7,h3(floor(vec3(vP.x*170.0,kAng*50.0,sign(vP.z)))));
blu*=1.0+0.5*gl*(0.55+0.45*sin(uT*1.3+vP.x*60.0))+uL*1.1;
c=mix(c,blu,bs);
c*=1.0-0.15*net*smoothstep(-0.62,-0.42,vP.x)*(1.0-smoothstep(0.24,0.32,vP.x))*(1.0-bs);
float gd=abs(length(vec2(vP.x-0.4,vP.y*1.1))-0.12);c=mix(c,vec3(0.82,0.85,0.9),0.5*(1.0-smoothstep(0.003,0.01,gd))*step(vP.x,0.32)*(1.0-smoothstep(0.08,0.15,abs(vP.y))));
float chx=(vP.x-0.42)/0.04,chy=(vP.y+0.04)/0.03;c=mix(c,vec3(1.0,0.66,0.7),0.3*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
  const CARD = { dos: "0.6,0.58,0.58", dos2: "0.4,0.36,0.36", r0: "0.3", ped: "1.0", w: "0.11", b1: "0.55", bA: "0.04,0.38,0.95", bB: "0.3,0.98,0.92" };
  const NEON = { dos: "0.48,0.45,0.38", dos2: "0.3,0.27,0.2", r0: "-0.1", ped: "1.0", w: "0.095", b1: "0.36", bA: "0.0,0.14,0.82", bB: "0.05,0.48,1.0" };
  /* tétras et danio : forme réelle (museau plus fin), nageoire adipeuse */
  const ADIP = (g) => {
    g.moveTo(0, 256);
    g.bezierCurveTo(40, 120, 200, 110, 256, 256);
  };
  const IRISM = {};
  const cercler = (K, eyes, col) =>
    eyes.forEach((e, i) => {
      const k = col;
      if (!IRISM[k]) {
        const m = new K.T.MeshBasicMaterial({ color: col });
        m.color.convertSRGBToLinear();
        IRISM[k] = { geo: new K.T.TorusGeometry(0.074, 0.014, 8, 28), m };
      }
      const r = new K.T.Mesh(IRISM[k].geo, IRISM[k].m);
      r.position.z = (i ? -1 : 1) * 0.022;
      e.g.add(r);
    });
  const tetraFins = (K, P, sz, rouge, prof) => {
    const pal = ["rgba(236,240,246,.42)", "rgba(200,210,224,.16)", "rgba(240,244,250,.45)"];
    const L = nageoires(K, P, { pal, spot: rouge ? [250, 128, 90, "rgba(225,30,40,.85)"] : null, prof, queue: [0.42 * sz, 0.44 * sz, -0.56], dors: [0.2, 0.2, -0.06, 0.27], anal: [0.34, 0.1, -0.22, -0.17], pec: [0.14, 0.08, 0.24, -0.07, 0.07] });
    L.push({ tex: P.finT(ADIP, 128, 300, -2.4, -1.4, null, pal), geo: new K.T.PlaneGeometry(0.08, 0.06).translate(-0.42, 0.14, 0), b: [-0.42, 0.12] });
    return L;
  };

  const neon = memo((K) => {
    const P = poisson(K);
    const BODY = corpsTetra(NEON);
    const bodyG = P.bodyGeo(-0.66, 0.58, -0.04, 0.19, 1.5, 1.4, 0.52, 60, 24);
    const FINS = tetraFins(K, P, 0.9, !1, P.profil(-0.66, 0.58, -0.04, 0.19, 1.5, 1.4));
    return { P, BODY, bodyG, FINS };
  });
  E.neon = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = neon(K), N = 5;
    const g = new T.Group();
    g.rotation.order = "YZX";
    const f = { g, spd: rnd(0.36, 0.44), emo: [0.3, 0.4], bouche: 0.22, avant: 0.58, ancH: 0.78, bec: [0.58, -0.02, 0], portion: 5, bpos: 1, mord: 0.22 };
    const fish = [], eyes = [];
    for (let i = 0; i < N; i++) {
      const U = UU(K), m = monter(K, R, U);
      m.g.matrixAutoUpdate = !1;
      g.add(m.g);
      const ey = [K.eye(1, 0.36, 0.035, 0.065), K.eye(-1, 0.36, 0.035, 0.065)];
      cercler(K, ey, 0x4f8fff);
      ey.forEach((e) => (m.g.add(e.g), eyes.push(e)));
      K.hitOn(m.body, f);
      fish.push({ g: m.g, U, pos: new V3(), vel: new V3(), yaw: 0, pitch: 0, bank: 0, glow: 0 });
    }
    f.U = fish[0].U;
    f.eyes = eyes;
    const ord = [0, 1, 2, 3, 4], SL = [[0, 0, 0], [-0.32, 0.1, 0.2], [-0.34, -0.08, -0.22], [-0.66, 0.03, 0.05], [-0.92, 0.12, -0.1]];
    const HEART = [[0, 0], [-0.27, 0.22], [0.27, 0.22], [-0.15, 0.42], [0.15, 0.42]];
    let car = 0, cc = null, a0 = 0, eto = 0, ballet = 0, mw = new T.Matrix4(), eu = new T.Euler(0, 0, 0, "YZX"), qu = new T.Quaternion(), sv = new V3(), tmp = new V3();
    const DIR = [...Array(N)].map((_, j) => new V3(Math.cos(j * 1.2566 + 0.3), 0.35 * Math.sin(j * 2.1), Math.sin(j * 1.2566 + 0.3)).normalize());
    f.tap = () => {
      eto = 1.9;
      f.busy = 1.9;
      f.pause = 1.9;
      cc = f.pos.clone();
      K.emote(f, "star");
    };
    /* repas en relais : le poisson qui vient de manger passe en queue de file, le suivant devient meneur */
    f.repas = () => {
      if (!ballet) ballet = 1;
      const old = ord.shift();
      ord.push(old);
      fish[old].pos.copy(f.pos);
      fish[old].vel.copy(f.vel);
      fish[old].yaw = f.yaw;
      const nl = fish[ord[0]];
      f.pos.copy(nl.pos);
      f.vel.copy(nl.vel);
      f.yaw = f.ty = nl.yaw;
      nl.glow = 1;
    };
    f.repasFin = () => ((ballet = 0), K.emote(f, "heart"));
    f.vLire = (k) => (fish[ord[(k - 1) % N]].glow = 1);
    const turnTo = (F, ty, dt, rate) => {
      const d = Math.atan2(Math.sin(ty - F.yaw), Math.cos(ty - F.yaw));
      F.yaw += T.MathUtils.clamp(d, -rate * dt, rate * dt);
    };
    f.update = (dt) => {
      if (K.sigPret(f, dt, 15, 25)) (car = 4.6), (f.busy = 4.6), (f.pause = 4.6), (cc = f.pos.clone()), (a0 = rnd(0, TAU));
      const dy = K.act(f, dt, 2.4), v = f.vel.length(), vis = f.vis;
      /* meneur */
      const L = fish[ord[0]];
      let lead = f.pos.clone();
      if (car > 0) {
        car = Math.max(0, car - dt);
        f.busy = car;
        const q = 1 - car / 4.6, a = a0 + ease(q) * TAU * 1.5;
        f.pos.lerp(tmp.set(cc.x + Math.cos(a) * 0.36, cc.y + 0.05 * Math.sin(a * 2), cc.z + Math.sin(a) * 0.36), 1 - Math.exp(-dt * 4));
        lead.copy(f.pos);
        turnTo(L, Math.atan2(-Math.cos(a), -Math.sin(a)), dt, 4);
        f.yaw = L.yaw;
      } else if (eto > 0) {
        eto = Math.max(0, eto - dt);
        f.busy = eto;
        const q = 1 - eto / 1.9, k = q < 0.25 ? ease(q / 0.25) : q < 0.45 ? 1 : 1 - ease((q - 0.45) / 0.55);
        lead.copy(cc).addScaledVector(DIR[0], 0.6 * k);
        f.pos.copy(lead);
        turnTo(L, q < 0.45 ? Math.atan2(-DIR[0].z, DIR[0].x) : Math.atan2(DIR[0].z, -DIR[0].x), dt, 6);
        f.yaw = L.yaw;
      } else L.yaw = f.yaw;
      L.pos.copy(lead);
      L.pitch = f.pitch;
      L.bank = f.bank;
      /* suiveurs */
      const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), pha = vis ? vis.ph : "";
      for (let j = 1; j < N; j++) {
        const F = fish[ord[j]];
        let tyaw = null, direct = 0;
        if (car > 0) {
          const q = 1 - car / 4.6, a = a0 + ease(q) * TAU * 1.5 + (j * TAU) / N;
          tmp.set(cc.x + Math.cos(a) * 0.36, cc.y + 0.05 * Math.sin(a * 2), cc.z + Math.sin(a) * 0.36);
          tyaw = Math.atan2(-Math.cos(a), -Math.sin(a));
          direct = 4;
        } else if (eto > 0) {
          const q = 1 - eto / 1.9, k = q < 0.25 ? ease(q / 0.25) : q < 0.45 ? 1 : 1 - ease((q - 0.45) / 0.55);
          tmp.copy(cc).addScaledVector(DIR[j], 0.6 * k);
          tyaw = q < 0.45 ? Math.atan2(-DIR[j].z, DIR[j].x) : Math.atan2(DIR[j].z, -DIR[j].x);
          direct = 8;
        } else if (vis && pha !== "arr" && pha !== "dep") {
          tmp.set(f.pos.x + HEART[j][0], f.pos.y + HEART[j][1], f.pos.z - 0.03 * j);
          tyaw = -Math.PI / 2 + (vis.ang || 0);
          direct = 3;
        } else if (vis && pha === "dep") {
          const q = Math.min(1, vis.t / 1.4), a = (j * TAU) / N + q * TAU * 1.2, r = 0.3 + q * 0.7;
          tmp.set(f.pos.x + Math.cos(a) * r, f.pos.y + 0.25 + Math.sin(a) * r * 0.6, f.pos.z - q * 0.6);
          tyaw = Math.atan2(-Math.cos(a), -Math.sin(a));
          direct = 3;
        } else {
          const s = f.mange ? [-0.36 * j, 0, 0] : SL[j];
          tmp.set(f.pos.x + s[0] * cy + s[2] * sy, f.pos.y + s[1], f.pos.z - s[0] * sy + s[2] * cy);
        }
        if (direct) {
          F.pos.lerp(tmp, 1 - Math.exp(-dt * direct));
          F.vel.set(0, 0, 0);
          turnTo(F, tyaw, dt, 5);
          F.pitch *= 0.9;
        } else {
          sv.copy(tmp).sub(F.pos).multiplyScalar(2.2);
          if (sv.length() > 1.6) sv.setLength(1.6);
          F.vel.lerp(sv, 1 - Math.exp(-dt * 3));
          F.pos.addScaledVector(F.vel, dt);
          const hz = Math.hypot(F.vel.x, F.vel.z);
          turnTo(F, hz > 0.06 ? Math.atan2(-F.vel.z, F.vel.x) : f.yaw, dt, 2.6);
          F.pitch += (Math.atan2(F.vel.y, Math.max(hz, 0.15)) * 0.5 - F.pitch) * Math.min(1, dt * 3);
        }
        F.bank = 0;
      }
      /* poses relatives au groupe du meneur */
      g.position.copy(f.pos);
      g.rotation.set(f.bank, f.yaw, f.pitch);
      g.updateMatrix();
      const gi = g.matrix.clone().invert();
      fish.forEach((F, i) => {
        qu.setFromEuler(eu.set(F.bank, F.yaw, F.pitch, "YZX"));
        mw.compose(F.pos, qu, sv.setScalar(f.sc));
        F.g.matrix.multiplyMatrices(gi, mw);
        const sp = i === ord[0] ? v : F.vel.length();
        F.U.uT.value += dt * (4 + sp * 6 + (car > 0 || eto > 0 ? 3 : 0) + i * 0.05);
        F.U.uA.value = 0.08 + sp * 0.05 + (i === ord[0] ? Math.min(0.1, Math.abs(dy) * 0.3) : 0);
        F.glow = Math.max(0, F.glow - dt * 1.1);
        F.U.uL.value = Math.max(F.glow, vis && pha === "lire" ? 0.25 : 0);
      });
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.3, 0.34), 4, 2.2);
    fish.forEach((F, j) => F.pos.set(f.pos.x + SL[j][0], f.pos.y + SL[j][1], f.pos.z + SL[j][2]));
    return f;
  };

  /* =====================================================================================
     DANIO ZÉBRÉ — fin et long, rayures bleu marine et argent, liserés clairs, deux barbillons.
     Repos : course éclair le long de la vitre. Toucher : trois zigzags éclair avec traînée de bulles.
     Repas : petits bonds vers les flocons près de la surface, éclaboussure.
     Visite : arrive en sprint, dérape, trois petits coups ; se balance d'impatience ; repart en flèche.
     ===================================================================================== */
  const danio = memo((K) => {
    const P = poisson(K), { T } = K;
    /* d'après photo : corps argent-olive à reflet doré, quatre larges rayures bleu nuit pailletées séparées
       de fines lignes or crème, de l'ouïe jusque dans la queue ; dos olive, ventre argenté ; opercule bleu-violet */
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.52)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.88,0.88,0.86),vec3(0.62,0.6,0.5),smoothstep(0.55,0.82,ht));
c=mix(c,vec3(0.44,0.43,0.36),smoothstep(0.85,0.97,ht));
float zone=smoothstep(-0.9,-0.82,vP.x)*(1.0-smoothstep(0.24,0.32,vP.x))*smoothstep(0.17,0.21,ht)*(1.0-smoothstep(0.82,0.86,ht));
float sp=fract(ht*6.25-0.1);float dk=smoothstep(0.02,0.05,sp)*(1.0-smoothstep(0.66,0.7,sp));
float gl=step(0.68,h3(floor(vec3(vP.x*160.0,kAng*44.0,sign(vP.z)))));
vec3 nav=mix(vec3(0.1,0.1,0.33),vec3(0.2,0.25,0.62),irs)*(1.0+0.45*gl*(0.6+0.4*sin(uT*1.2+vP.x*55.0)));
vec3 gold=vec3(0.95,0.88,0.66);
c=mix(c,mix(gold,nav,dk),zone);
float sx=vP.x*30.0,sy=kAng*7.0+mod(floor(sx),2.0)*0.5;float net=1.0-smoothstep(0.04,0.09,abs(length(vec2(fract(sx),fract(sy)-0.5))-0.5));
c*=1.0-0.1*net*smoothstep(0.75,0.88,ht);
float op=exp(-pow((vP.x-0.32)/0.07,2.0)-pow((vP.y+0.01)/0.07,2.0));c=mix(c,mix(vec3(0.32,0.28,0.62),vec3(0.55,0.6,0.95),irs),0.55*op);
float gd=abs(length(vec2(vP.x-0.44,vP.y*1.1))-0.12);c=mix(c,vec3(0.85,0.86,0.9),0.5*(1.0-smoothstep(0.003,0.009,gd))*step(vP.x,0.36)*(1.0-smoothstep(0.07,0.13,abs(vP.y))));
float chx=(vP.x-0.46)/0.04,chy=(vP.y+0.04)/0.03;c=mix(c,vec3(1.0,0.7,0.7),0.28*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.88, 0.6, -0.06, 0.18, 1.5, 1.4, 0.52, 90, 30);
    /* queue et anale : rayures bleues et or qui prolongent celles du corps ; dorsale jaune translucide */
    const raye = (draw, ax, ay, a0, a1, y0, pas) =>
      K.tex(256, 256, (g, w, h) => {
        g.save();
        g.beginPath();
        draw(g);
        g.closePath();
        g.clip();
        g.fillStyle = "rgba(214,218,190,.4)";
        g.fillRect(0, 0, w, h);
        for (let y = y0; y < h; y += pas) {
          g.fillStyle = "rgba(34,40,118,.72)";
          g.fillRect(0, y, w, pas * 0.62);
          g.fillStyle = "rgba(248,234,186,.6)";
          g.fillRect(0, y + pas * 0.66, w, pas * 0.22);
        }
        g.strokeStyle = "rgba(255,255,240,.28)";
        g.lineWidth = 2;
        for (let i = 1; i < 10; i++) {
          const a = a0 + ((a1 - a0) * i) / 10;
          g.beginPath();
          g.moveTo(ax + Math.cos(a) * 50, ay + Math.sin(a) * 50);
          g.lineTo(ax + Math.cos(a) * 400, ay + Math.sin(a) * 400);
          g.stroke();
        }
        g.restore();
      });
    const queue = (g) => {
      g.moveTo(256, 112);
      g.bezierCurveTo(190, 80, 90, 10, 14, 6);
      g.bezierCurveTo(60, 70, 100, 110, 112, 128);
      g.bezierCurveTo(100, 146, 60, 186, 14, 250);
      g.bezierCurveTo(90, 246, 190, 176, 256, 144);
    };
    const pal = ["rgba(226,220,160,.5)", "rgba(190,186,140,.2)", "rgba(250,246,210,.45)"];
    const FINS = [
      { tex: raye(queue, 300, 128, 2.5, 3.78, 40, 44), geo: new T.PlaneGeometry(0.56, 0.56).translate(-1.0, 0, 0), b: [-0.74, 0] },
      { tex: raye((g) => (g.translate(0, 256), g.scale(1, -1), P.SH.anale(g)), 200, -60, 1.0, 2.4, 0, 50), geo: P.finCorps(P.profil(-0.88, 0.6, -0.06, 0.18, 1.5, 1.4), -0.46, -0.14, () => 0.13, 1), b: [0, 0], v: 1 },
      ...nageoires(K, P, { pal, prof: P.profil(-0.88, 0.6, -0.06, 0.18, 1.5, 1.4), dors: [0.22, 0.15, -0.28, 0.22], pec: [0.18, 0.09, 0.3, -0.08, 0.08] }),
    ];
    const barb = [1, -1].map((sd) => tube(K, [[0.56, -0.04, sd * 0.025], [0.6, -0.07, sd * 0.04], [0.58, -0.1, sd * 0.045]], 0.004));
    return { P, BODY, bodyG, FINS, barb };
  });
  E.danio = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = danio(K), U = UU(K), m = monter(K, R, U);
    const g = m.g, bM = new T.MeshToonMaterial({ color: 0xe8e2d4, gradientMap: K.GM });
    R.barb.forEach((b) => g.add(new T.Mesh(b, bM)));
    const eyes = [K.eye(1, 0.38, 0.035, 0.065), K.eye(-1, 0.38, 0.035, 0.065)];
    cercler(K, eyes, 0xdfe7ef);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xc99490, 0.595, -0.015);
    const base = rnd(0.42, 0.5);
    const f = { g, U, eyes, spd: base, emo: [0.3, 0.4], bouche: 0.3, avant: 0.62, bec: [0.61, -0.015, 0], vVit: 2.2 };
    K.hitOn(m.body, f);
    let leg = 0, zig = 0, zk = 0, hop = 0, toc = 0, imp = 0, fl = 0;
    f.tap = () => {
      zig = 1.5;
      f.busy = 1.5;
      zk = 0;
      K.emote(f, "bang");
    };
    f.repas = () => {
      hop = 0.6;
      const m2 = f.g.localToWorld(new V3(0.6, 0, 0));
      K.burst(m2, 5);
      if (f.pos.y > B.y1 - 0.6) K.poussiere(new V3(m2.x, m2.y + 0.15, m2.z), 3);
    };
    f.vTour = (q, v) => (v.dx = 0.35 * Math.sin(Math.PI * q) * (1 - q) * Math.sign(v.ang || 1));
    f.vTocD = 1.2;
    f.vToc = (q, v) => {
      toc = bump(q, 0.05, 0.25) + bump(q, 0.3, 0.5) + bump(q, 0.55, 0.75);
      v.dz = 0.08 * toc;
      [0.15, 0.4, 0.65].forEach((t, i) => !v["o" + i] && q > t && ((v["o" + i] = 1), K.onde(f, [0.62, -0.015, 0], 0.55)));
    };
    f.vAdieu = (q) => q > 0.6 && (fl = 2.5);
    f.update = (dt) => {
      /* repos : course éclair d'un bout à l'autre de la vitre, aller-retour */
      if (K.sigPret(f, dt, 16, 26)) (f.mode = "sig"), (leg = 1), f.tgt.set(-B.x * 0.85, T.MathUtils.clamp(f.pos.y, B.y0 + 0.5, B.y1 - 0.3), 1.5);
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.4) {
        if (leg < 3) (leg++), (f.tgt.x = -f.tgt.x);
        else (f.mode = null), (leg = 0), K.pickT(f);
      }
      if (f.mode !== "sig") leg = 0;
      f.spd = base * (leg ? 3.2 : fl > 0 ? 2.6 : 1);
      fl = Math.max(0, fl - dt);
      let dy;
      if (zig > 0) {
        /* toucher : trois zigzags éclair */
        zig = Math.max(0, zig - dt);
        f.busy = zig;
        const k = Math.min(2, Math.floor((1 - zig / 1.5) * 3));
        if (k >= zk) {
          const a = f.yaw + (zk % 2 ? -0.8 : 0.8);
          f.vel.set(Math.cos(a), rnd(-0.15, 0.15), -Math.sin(a)).multiplyScalar(1.5);
          zk++;
        }
        f.vel.multiplyScalar(Math.exp(-dt * 1.5));
        f.pos.addScaledVector(f.vel, dt);
        f.pos.y = T.MathUtils.clamp(f.pos.y, B.y0, B.y1);
        f.pos.x = T.MathUtils.clamp(f.pos.x, -B.x, B.x);
        dy = K.face(f, dt, Math.atan2(-f.vel.z, f.vel.x), 6);
        if (Math.random() < dt * 25) K.burst(f.g.localToWorld(new V3(-0.8, 0, 0)), 1);
        f.wig = 1;
        f.U.uT.value += dt * 14;
      } else dy = nage(K, f, dt, 2.6, leg ? 1.8 : 1);
      let hy = 0, hp = 0;
      if (hop > 0) (hop = Math.max(0, hop - dt)), (hy = 0.18 * bump(1 - hop / 0.6, 0, 1)), (hp = 0.4 * bump(1 - hop / 0.6, 0, 0.7));
      /* lecture : se balance d'impatience */
      if (f.vis && f.vis.ph === "lire") (imp += dt), (f.bank = 0.16 * Math.sin(imp * 5));
      f.g.position.copy(f.pos);
      f.g.position.y += hy;
      f.g.rotation.set(f.bank, f.yaw, f.pitch + hp);
      mouth.scale.y = 0.012 + 0.01 * (hop > 0 ? 1 : 0) + (f.vis && f.vis.ph === "toc" ? 0.006 * toc : 0);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.62, 0.7), 1.8, 0.6);
    return f;
  };

  /* =====================================================================================
     TÉTRA CARDINAL — bande bleu néon sur toute la longueur, ventre rouge cardinal, liseré blanc.
     Repos : s'arrête dans un rayon, sa bande s'illumine. Toucher : la bande clignote trois fois.
     Repas : tourne autour du flocon puis le gobe en piqué.
     Visite : le toc fait luire la vitre en bleu ; reflet bleu sur la carte ; la bande s'éteint en partant.
     ===================================================================================== */
  const cardinal = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = corpsTetra(CARD);
    const bodyG = P.bodyGeo(-0.66, 0.58, -0.04, 0.21, 1.5, 1.4, 0.52, 80, 30);
    const FINS = tetraFins(K, P, 1, !0, P.profil(-0.66, 0.58, -0.04, 0.21, 1.5, 1.4));
    const BEAM_G = new T.PlaneGeometry(0.5, 3.2).translate(0, 1.2, 0);
    return { P, BODY, bodyG, FINS, BEAM_G };
  });
  E.cardinal = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = cardinal(K), U = UU(K), m = monter(K, R, U);
    const g = m.g, eyes = [K.eye(1, 0.36, 0.035, 0.07), K.eye(-1, 0.36, 0.035, 0.07)];
    cercler(K, eyes, 0xd8d27a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xc98a88, 0.575, -0.02);
    /* rayon de lumière du repos */
    const bmM = new T.MeshBasicMaterial({ map: K.tex(32, 128, (c, w, h) => {
      const r = c.createLinearGradient(0, 0, w, 0);
      r.addColorStop(0, "rgba(255,255,255,0)");
      r.addColorStop(0.5, "rgba(255,255,240,1)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = r;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "destination-in";
      const v = c.createLinearGradient(0, 0, 0, h);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(0.4, "rgba(0,0,0,1)");
      v.addColorStop(1, "rgba(0,0,0,.2)");
      c.fillStyle = v;
      c.fillRect(0, 0, w, h);
    }), transparent: !0, depthWrite: !1, blending: T.AdditiveBlending, opacity: 0, side: T.DoubleSide });
    const beam = new T.Mesh(R.BEAM_G, bmM);
    beam.visible = !1;
    K.SF.add(beam);
    const f = { g, U, eyes, spd: rnd(0.3, 0.38), emo: [0.3, 0.42], bouche: 0.26, avant: 0.58, bec: [0.58, -0.02, 0] };
    K.hitOn(m.body, f);
    f.dispose = () => K.SF.remove(beam);
    let ray = 0, fla = 0, orb = 0, on = null, oa = 0, dep = 0;
    f.tap = () => {
      fla = 1.4;
      f.busy = 1.4;
      K.emote(f, "star");
    };
    f.vToc = (q, v) => {
      v.dz = 0.13 * bump(q, 0.2, 0.7);
      U.uL.value = Math.max(U.uL.value, bump(q, 0.3, 1));
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.59, -0.02, 0], 1.3, "rgba(90,180,255,.95)");
    };
    f.vLire = (k) => k === 1 && f.vis.el && f.vis.el.classList.add("a3bleu");
    f.vAdieu = (q) => (dep = 1 - q);
    f.update = (dt) => {
      /* repos : monte dans un rayon et s'y arrête, bande allumée */
      if (K.sigPret(f, dt, 16, 26)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.7, B.x * 0.7), B.y1 - 0.25, T.MathUtils.clamp(f.pos.z, -1.5, 0.5));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (ray = 3.6), (f.pause = 3.6), beam.position.set(f.pos.x, f.pos.y - 0.8, f.pos.z - 0.1);
      /* repas : choisit un flocon, tourne autour, puis piqué */
      if (f.mange && !orb && !f.vis) {
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && !n.orb && n.p.distanceTo(f.pos) < 0.7) {
            (on = n), (n.orb = 1), (orb = 1.6), (oa = Math.atan2(f.pos.z - n.p.z, f.pos.x - n.p.x));
            break;
          }
      }
      let dy;
      if (orb > 0 && on && !on.eat) {
        orb = Math.max(0, orb - dt);
        const a = oa + (1 - orb / 1.6) * TAU * 1.1, r = 0.26;
        const tp = new V3(on.p.x + Math.cos(a) * r, on.p.y + 0.06, on.p.z + Math.sin(a) * r);
        f.vel.copy(tp).sub(f.pos).multiplyScalar(4);
        f.pos.lerp(tp, 1 - Math.exp(-dt * 6));
        dy = K.face(f, dt, Math.atan2(-Math.cos(a), -Math.sin(a)), 4);
        if (orb <= 0) f.vel.copy(on.p).sub(f.pos).setLength(1.2), (f.boost = 0.6);
        U.uT.value += dt * 6;
      } else (orb = 0), (dy = nage(K, f, dt, 2.2));
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch);
      /* lumière de la bande */
      let L = 0;
      if (ray > 0) {
        ray = Math.max(0, ray - dt);
        const k = bump(1 - ray / 3.6, 0, 1);
        L = k;
        beam.visible = !0;
        bmM.opacity = 0.22 * k;
      } else beam.visible = !1;
      if (fla > 0) (fla = Math.max(0, fla - dt)), (L = Math.max(L, Math.sin((1 - fla / 1.4) * Math.PI * 3) > 0.2 ? 1 : 0));
      if (f.vis) L = Math.max(L, f.vis.ph === "dep" ? dep : f.vis.ph === "toc" ? U.uL.value : 0.7);
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 10);
      mouth.scale.y = 0.012 + (orb > 0 ? 0.006 : 0);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.52, 0.58), 1.5, 0.6);
    return f;
  };

  /* =====================================================================================
     PLATY CORAIL — petit et dodu, rouge corail vers rose pâle, points blancs nacrés, queue arrondie.
     Repos : sautille sur le sable comme à la marelle. Toucher : rougit et se tortille, timide.
     Repas : croque puis fait trois petits tours en mâchant.
     Visite : se cogne, recule surpris, retape plus doucement ; se trémousse ; petit saut de joie.
     ===================================================================================== */
  const platy = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vP.yz),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(1.0,0.84,0.8),vec3(1.0,0.42,0.32),smoothstep(0.18,0.6,ht));
c=mix(c,vec3(0.9,0.28,0.22),smoothstep(0.75,0.97,ht));
vec2 dq=vec2(vP.x*22.0,kAng*7.0);vec2 di=floor(dq);float dr=h3(vec3(di,3.0));vec2 dp=fract(dq)-0.5-0.25*vec2(h3(vec3(di,1.0))-0.5,h3(vec3(di,2.0))-0.5);
float dot1=step(0.55,dr)*(1.0-smoothstep(0.1,0.16,length(dp)))*smoothstep(-0.5,-0.3,vP.x)*(1.0-smoothstep(0.25,0.35,vP.x))*smoothstep(0.35,0.5,ht);
c=mix(c,vec3(1.0,0.97,0.95),dot1*0.85);
float chx=(vP.x-0.42)/0.06,chy=(vP.y+0.07)/0.045;c=mix(c,vec3(1.0,0.5,0.55),(0.45+0.45*uL)*exp(-(chx*chx+chy*chy)));
float gd=abs(length(vec2(vP.x-0.4,vP.y*1.05))-0.16);c*=1.0-0.18*(1.0-smoothstep(0.004,0.01,gd))*step(vP.x,0.32)*(1.0-smoothstep(0.12,0.22,abs(vP.y)));
c+=0.07*smoothstep(0.5,0.7,kAng)*(1.0-smoothstep(0.78,0.9,kAng));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.6, 0.55, 0.0, 0.33, 1.6, 1.4, 0.72, 80, 32);
    const pal = ["rgba(255,214,200,.92)", "rgba(255,110,90,.55)", "rgba(220,80,70,.38)"];
    const rond = (g) => {
      g.moveTo(256, 96);
      g.bezierCurveTo(190, 40, 40, 10, 14, 110);
      g.bezierCurveTo(0, 150, 30, 236, 110, 230);
      g.bezierCurveTo(190, 222, 230, 180, 256, 160);
    };
    const FINS = nageoires(K, P, { pal, prof: P.profil(-0.6, 0.55, 0.0, 0.33, 1.6, 1.4), queue: [0.46, 0.5, -0.52], queueSh: rond, dors: [0.32, 0.2, -0.06, 0.38], anal: [0.22, 0.13, -0.22, -0.3], pec: [0.22, 0.13, 0.22, -0.13, 0.16] });
    return { P, BODY, bodyG, FINS };
  });
  E.platy = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = platy(K), U = UU(K), m = monter(K, R, U, "1.0,0.9,0.86");
    const g = m.g, eyes = [K.eye(1, 0.38, 0.08, 0.15), K.eye(-1, 0.38, 0.08, 0.15)];
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xff8f8a, 0.55, -0.05);
    const f = { g, U, eyes, spd: rnd(0.28, 0.36), emo: [0.3, 0.45], bouche: 0.3, avant: 0.56, bec: [0.56, -0.05, 0] };
    K.hitOn(m.body, f);
    let mar = 0, mc = null, mh = 0, tim = 0, tours = 0, tc = null, ta = 0, tr = 0, dance = 0, saut = 0;
    f.tap = () => {
      tim = 1.9;
      f.busy = 1.9;
      f.pause = 1.9;
      K.emote(f, "heart");
    };
    f.repas = () => {
      tours = 3.6;
      f.pause = 3.6;
      ta = f.yaw - Math.PI / 2;
      tc = f.pos.clone().sub(new V3(Math.cos(ta) * 0.14, 0, -Math.sin(ta) * 0.14));
    };
    f.vTocD = 2;
    f.vToc = (q, v) => {
      v.dz = 0.16 * bump(q, 0.02, 0.22) - 0.14 * bump(q, 0.2, 0.6) + 0.06 * bump(q, 0.66, 0.86);
      if (!v.o1 && q > 0.12) (v.o1 = 1), K.onde(f, [0.57, -0.03, 0], 1);
      if (!v.o2 && q > 0.25) (v.o2 = 1), K.emote(f, "bang");
      if (!v.o3 && q > 0.76) (v.o3 = 1), K.onde(f, [0.57, -0.03, 0], 0.45);
    };
    f.vAdieu = (q, v) => ((v.dy = 0.28 * bump(q, 0, 0.45)), q > 0.05 && !v.ah && ((v.ah = 1), K.emote(f, "note")));
    f.update = (dt) => {
      /* repos : marelle sur le sable */
      if (K.sigPret(f, dt, 15, 26)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.6, B.x * 0.6), B.sy + 0.36, T.MathUtils.clamp(f.pos.z, -1.6, 0.6));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (mar = 3), (f.pause = 3), (f.busy = 3), (mc = f.pos.clone()), (mh = 0);
      let hy = 0, rz = 0;
      const dy = nage(K, f, dt, 2.2);
      if (mar > 0) {
        mar = Math.max(0, mar - dt);
        f.busy = mar;
        const q = 1 - mar / 3, hq = q * 3, k = Math.floor(hq);
        hy = 0.26 * Math.sin(Math.PI * (hq - k));
        f.pos.set(mc.x + Math.cos(f.yaw) * 0.22 * hq, mc.y, mc.z - Math.sin(f.yaw) * 0.22 * hq);
        if (k > mh || (mar <= 0 && mh < 3)) (mh = k), K.poussiere(new V3(f.pos.x, B.sy + 0.1, f.pos.z), 3);
        rz = -0.2 * Math.cos(Math.PI * (hq - k));
      }
      if (tours > 0) {
        /* trois petits tours en mâchant */
        tours = Math.max(0, tours - dt);
        const q = 1 - tours / 3.6, a = ta + q * TAU * 3;
        f.pos.lerp(tc.clone().add(new V3(Math.cos(a) * 0.14, 0.04 * Math.sin(q * 20), -Math.sin(a) * 0.14)), 1 - Math.exp(-dt * 6));
        f.yaw = a + Math.PI / 2;
        mouth.scale.y = 0.012 + 0.012 * Math.max(0, Math.sin(q * 40));
      } else mouth.scale.y = 0.012;
      let bank = f.bank;
      if (tim > 0) {
        /* timide : rougit et se tortille */
        tim = Math.max(0, tim - dt);
        const q = 1 - tim / 1.9;
        U.uL.value = bump(q, 0, 1);
        bank += 0.35 * Math.sin(q * TAU * 3) * bump(q, 0, 1);
        f.wig = 0.6;
      } else U.uL.value *= 0.9;
      if (f.vis && f.vis.ph === "lire") (dance += dt), (bank += 0.12 * Math.sin(dance * 7)), (rz += 0.06 * Math.sin(dance * 3.5));
      f.g.position.copy(f.pos);
      f.g.position.y += hy;
      f.g.rotation.set(bank, f.yaw, f.pitch + rz);
      K.blinkUpd(f, dt, 1.1);
      if (tim > 0) eyes.forEach((e) => (e.g.scale.y *= 0.35));
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.68), 1.3, 0.8);
    return f;
  };

  /* =====================================================================================
     MOLLY NOIR — noir velouté bleuté, paillettes violettes, grande dorsale en voile, lèvres argentées.
     Repos : racle les algues de la vitre, laisse un rond propre. Toucher : hisse sa dorsale, paillettes.
     Repas : paillettes qui scintillent en vague. Visite : frotte un rond propre puis tape au milieu ;
     dorsale qui s'ouvre à chaque phrase ; baisse la voile et recule.
     ===================================================================================== */
  const molly = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vP.yz),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.2,0.22,0.3),vec3(0.1,0.11,0.17),smoothstep(0.3,0.85,ht));
c+=vec3(0.16,0.22,0.4)*pow(1.0-irs,2.0);
vec2 q2=vec2(vP.x*30.0,kAng*9.0);vec2 qi=floor(q2);float qh=h3(vec3(qi,7.0));
float pa=step(0.7,qh)*(1.0-smoothstep(0.12,0.2,length(fract(q2)-0.5)))*smoothstep(-0.6,-0.4,vP.x)*(1.0-smoothstep(0.3,0.42,vP.x));
float tw=0.45+0.55*sin(uT*0.7+qh*40.0);float wv=exp(-pow((vP.x-uW)*6.0,2.0));
c+=vec3(0.62,0.5,0.95)*pa*(0.25*tw+uL*0.8+wv*1.2);
float chx=(vP.x-0.44)/0.06,chy=(vP.y+0.06)/0.04;c=mix(c,vec3(0.75,0.45,0.6),0.4*exp(-(chx*chx+chy*chy)));
float gd=abs(length(vec2(vP.x-0.42,vP.y*1.1))-0.16);c+=0.06*(1.0-smoothstep(0.004,0.011,gd))*step(vP.x,0.34)*(1.0-smoothstep(0.1,0.2,abs(vP.y)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.72, 0.6, 0.02, 0.3, 1.7, 1.5, 0.65, 80, 32);
    const pal = ["rgba(70,70,100,.85)", "rgba(40,40,70,.55)", "rgba(170,140,230,.5)"];
    const FINS = nageoires(K, P, { pal, prof: P.profil(-0.72, 0.6, 0.02, 0.3, 1.7, 1.5), queue: [0.6, 0.6, -0.62], anal: [0.3, 0.16, -0.22, -0.28], pec: [0.24, 0.14, 0.26, -0.12, 0.15] });
    /* grande dorsale en voile, base au pivot (0, 0) */
    const voile = P.finT((g) => {
      g.moveTo(0, 256);
      g.bezierCurveTo(10, 120, 60, 30, 150, 20);
      g.bezierCurveTo(230, 14, 256, 120, 256, 256);
    }, 200, 320, -2.7, -1.0, null, ["rgba(80,70,120,.88)", "rgba(50,40,90,.5)", "rgba(190,160,255,.55)"]);
    const VOILE_G = new T.PlaneGeometry(0.66, 0.44).translate(-0.06, 0.2, 0);
    const lipM = new T.MeshToonMaterial({ color: 0xd6dbe6, gradientMap: K.GM });
    lipM.color.convertSRGBToLinear();
    return { P, BODY, bodyG, FINS, voile, VOILE_G, lipM };
  });
  E.molly = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = molly(K), U = UU(K), m = monter(K, R, U, "0.6,0.7,1.0");
    const g = m.g, eyes = [K.eye(1, 0.42, 0.08, 0.14), K.eye(-1, 0.42, 0.08, 0.14)];
    eyes.forEach((e) => g.add(e.g));
    const dv = new T.Group();
    dv.position.set(-0.12, 0.2, 0);
    R.P.fin(dv, U, { tex: R.voile, geo: R.VOILE_G, b: [0, 0] }, -0.12);
    g.add(dv);
    const lips = new T.Mesh(BOUCHE_G(K), R.lipM);
    lips.position.set(0.6, -0.04, 0);
    lips.scale.set(0.02, 0.016, 0.04);
    g.add(lips);
    const f = { g, U, eyes, spd: rnd(0.26, 0.34), emo: [0.3, 0.55], bouche: 0.3, avant: 0.62, bec: [0.62, -0.04, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    let rac = 0, rp = 0, voi = 0, wave = 0, phr = 0, recul = 0;
    f.tap = () => {
      voi = 2.2;
      f.busy = 2.2;
      K.emote(f, "star");
    };
    f.repas = () => (wave = 1.2);
    f.vTocD = 2.4;
    f.vToc = (q, v) => {
      /* frotte un petit rond puis tape au milieu */
      const r = bump(q, 0.02, 0.6), a = q * TAU * 3.2;
      v.dz = 0.06 * r + 0.1 * bump(q, 0.66, 0.9);
      v.dx = 0.05 * Math.cos(a) * r;
      v.dy = 0.05 * Math.sin(a) * r;
      if (!v.o0 && q > 0.12) (v.o0 = 1), K.propre(f, [0.63, -0.04, 0], 46);
      if (!v.o1 && q > 0.78) (v.o1 = 1), K.onde(f, [0.63, -0.04, 0]);
    };
    f.vLire = (k) => {
      const s = f.vis.sp[k - 1];
      if (s && /[.,!?;:…]$/.test(s.textContent)) phr = 1;
    };
    f.vAdieu = (q, v) => ((v.dz = -0.45 * ease(q)), (recul = q));
    f.update = (dt) => {
      /* repos : vient racler les algues de la vitre */
      if (K.sigPret(f, dt, 18, 30)) (f.mode = "sig"), f.tgt.set(rnd(-0.5, 0.5) * B.x, rnd(B.y0 + 0.6, B.y1 - 0.4), 2.2);
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (rac = 3.2), (f.pause = 3.2), (f.busy = 3.2), (rp = 0);
      const dy = nage(K, f, dt, 2);
      let ox = 0, oy = 0;
      if (rac > 0) {
        rac = Math.max(0, rac - dt);
        f.busy = rac;
        const q = 1 - rac / 3.2;
        f.yaw += (-Math.PI / 2 - f.yaw) * Math.min(1, dt * 3);
        f.pitch *= 0.9;
        ox = 0.08 * Math.sin(q * TAU * 2.5) * bump(q, 0.1, 0.95);
        oy = 0.03 * Math.sin(q * TAU * 5);
        lips.scale.y = 0.016 + 0.01 * Math.max(0, Math.sin(q * 50));
        if (q > 0.3 && !rp) (rp = 1), K.propre(f, [0.63, -0.04, 0], 54);
      } else lips.scale.y = 0.016;
      /* voile : hissée au toucher, ouverte à chaque phrase, baissée au départ */
      let vs = 1;
      if (voi > 0) (voi = Math.max(0, voi - dt)), (vs += 0.55 * bump(1 - voi / 2.2, 0, 1));
      phr = Math.max(0, phr - dt * 1.2);
      vs += 0.4 * phr;
      if (f.vis && f.vis.ph === "dep") vs *= 1 - 0.45 * bump(recul, 0, 1);
      dv.scale.set(1, vs, 1);
      dv.rotation.z = 0.04 * Math.sin(K.G.value * 1.3);
      U.uL.value = voi > 0 ? bump(1 - voi / 2.2, 0, 1) : 0;
      if (wave > 0) (wave = Math.max(0, wave - dt)), (U.uW.value = 0.7 - 1.6 * (1 - wave / 1.2));
      else U.uW.value = -9;
      f.g.position.copy(f.pos);
      f.g.position.x += ox;
      f.g.position.y += oy;
      f.g.rotation.set(f.bank, f.yaw, f.pitch);
      K.blinkUpd(f, dt, 1.05);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.62, 0.7), 1.8, 0.7);
    return f;
  };

  /* ---------- lot 3 : redesign d'après les espèces réelles ---------- */
  /* texture de nageoire libre : dégradé, rayons, points (perles), bandes, liseré */
  const finX = (K, draw, o) =>
    K.tex(256, 256, (g, w, h) => {
      g.save();
      g.beginPath();
      draw(g);
      g.closePath();
      g.clip();
      const r = g.createRadialGradient(o.ax, o.ay, 10, o.ax, o.ay, o.R || 340);
      o.cs.forEach(([k, c]) => r.addColorStop(k, c));
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
      o.pre && o.pre(g, w, h);
      g.strokeStyle = o.ray || "rgba(255,255,255,.3)";
      g.lineWidth = o.rw || 2.5;
      g.lineCap = "round";
      const n = o.n || 11;
      for (let i = 1; i < n; i++) {
        const a = o.a0 + ((o.a1 - o.a0) * i) / n, c = Math.cos(a), s = Math.sin(a);
        g.beginPath();
        g.moveTo(o.ax + c * 50, o.ay + s * 50);
        g.quadraticCurveTo(o.ax + c * 200 - s * 10, o.ay + s * 200 + c * 10, o.ax + c * 440, o.ay + s * 440);
        g.stroke();
      }
      if (o.dots) {
        g.fillStyle = o.dc;
        for (let i = 0; i < o.dots; i++) g.beginPath(), g.arc(Math.random() * w, Math.random() * h, o.dr * (0.6 + Math.random() * 0.7), 0, Math.PI * 2), g.fill();
      }
      if (o.edge) (g.lineWidth = o.ew || 12), (g.strokeStyle = o.edge), g.beginPath(), draw(g), g.closePath(), g.stroke();
      g.restore();
    });
  const FP = (K, tex, w, h, x, y, b) => ({ tex, geo: new K.T.PlaneGeometry(w, h).translate(x, y, 0), b });
  /* nageoire qui pivote à sa base (filaments, rubans) : tube ou plan dans un groupe */
  const pivot = (K, g, x, y, z) => {
    const p = new K.T.Group();
    p.position.set(x, y, z);
    g.add(p);
    return p;
  };
  const toonM = (K, col, o = {}) => {
    const m = new K.T.MeshToonMaterial(Object.assign({ color: col, gradientMap: K.GM }, o));
    m.color.convertSRGBToLinear();
    return m;
  };
  /* sprites persistants (nid de bulles, souvenir…) gérés par l'espèce */
  const BULLE_T = memo((K) =>
    K.tex(64, 64, (g) => {
      g.strokeStyle = "rgba(255,255,255,.85)";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(32, 32, 27, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "rgba(255,255,255,.18)";
      g.fill();
      g.fillStyle = "rgba(255,255,255,.95)";
      g.beginPath();
      g.arc(23, 22, 6, 0, Math.PI * 2);
      g.fill();
    }),
  );
  const bulles = (K) => {
    const L = [];
    return {
      add(p, s = 0.08, life = 9, vy = 0) {
        const sp = new K.T.Sprite(new K.T.SpriteMaterial({ map: BULLE_T(K), transparent: !0, depthWrite: !1 }));
        sp.position.copy(p);
        sp.scale.setScalar(0.01);
        K.SF.add(sp);
        L.push({ sp, t: 0, s, life, vy, x0: p.x });
      },
      upd(dt) {
        for (let i = L.length - 1; i >= 0; i--) {
          const b = L[i];
          b.t += dt;
          b.sp.position.y += b.vy * dt;
          if (b.vy) b.sp.position.x = b.x0 + 0.04 * Math.sin(b.t * 2);
          b.sp.scale.setScalar(b.s * Math.min(1, b.t * 4) * (1 + 0.04 * Math.sin(b.t * 3 + i)));
          b.sp.material.opacity = Math.min(1, (b.life - b.t) / 1.5);
          if (b.t >= b.life) K.SF.remove(b.sp), b.sp.material.dispose(), L.splice(i, 1);
        }
      },
      vider() {
        L.forEach((b) => (K.SF.remove(b.sp), b.sp.material.dispose()));
        L.length = 0;
      },
    };
  };

  /* =====================================================================================
     COMBATTANT LILAS — Betta splendens lavande à queue en demi-lune : corps élancé à écailles irisées
     bleu-violet, immense caudale en D, longues dorsale et anale qui flottent, deux rubans ventraux,
     bouche relevée. Repos : nid de bulles en surface. Toucher : ses couleurs foncent, il secoue ses voiles.
     Repas : happe le flocon d'un coup sec. Visite : tour lent pour montrer ses voiles, toc du front ;
     voiles qui ondulent comme une robe ; laisse une bulle en souvenir.
     ===================================================================================== */
  const betta = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.55)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.88,0.8,0.94),vec3(0.62,0.5,0.82),smoothstep(0.35,0.85,ht));
float sx=vP.x*26.0,sy=kAng*6.0+mod(floor(sx),2.0)*0.5;vec2 sf=vec2(fract(sx),fract(sy)-0.5);
float arc=1.0-smoothstep(0.04,0.1,abs(length(sf)-0.5));float ins=1.0-smoothstep(0.15,0.45,length(sf-vec2(0.15,0.0)));
float zone=smoothstep(-0.62,-0.45,vP.x)*(1.0-smoothstep(0.24,0.34,vP.x));
vec3 iri=mix(vec3(0.42,0.52,0.95),vec3(0.78,0.62,1.0),irs);
c=mix(c,iri,0.42*ins*zone);c*=1.0-0.13*arc*zone;
float gl=step(0.83,h3(floor(vec3(vP.x*120.0,kAng*36.0,sign(vP.z)))));c+=0.22*gl*zone*(0.5+0.5*sin(uT*1.1+vP.x*40.0));
c=mix(c,vec3(0.4,0.16,0.56),uL*0.65);
float gd=abs(length(vec2(vP.x-0.42,vP.y*1.1))-0.14);c*=1.0-0.18*(1.0-smoothstep(0.004,0.01,gd))*step(vP.x,0.34)*(1.0-smoothstep(0.1,0.18,abs(vP.y)));
float chx=(vP.x-0.45)/0.05,chy=(vP.y+0.05)/0.035;c=mix(c,vec3(1.0,0.66,0.78),0.4*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.62, 0.56, -0.04, 0.21, 1.6, 1.4, 0.55, 80, 30);
    const cs = [[0, "rgba(214,176,246,.95)"], [0.55, "rgba(198,150,240,.78)"], [1, "rgba(246,140,206,.55)"]];
    const vo = { ax: 300, ay: 128, cs, ray: "rgba(130,80,180,.35)", rw: 2, edge: "rgba(255,214,246,.75)", ew: 14, n: 16 };
    /* caudale en demi-lune (D) */
    const D = (g) => {
      g.moveTo(256, 112);
      g.bezierCurveTo(170, 30, 60, -20, 14, 30);
      g.bezierCurveTo(-8, 90, -8, 166, 14, 226);
      g.bezierCurveTo(60, 276, 170, 226, 256, 144);
    };
    /* bord libre en haut de la toile, base (collée au corps) en bas sur toute la largeur */
    const voileB = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(-6, 150, 4, 40, 40, 8);
      g.bezierCurveTo(110, 0, 200, 90, 256, 200);
    };
    const prB = P.profil(-0.62, 0.56, -0.04, 0.21, 1.6, 1.4);
    const FINS = [
      FP(K, finX(K, D, { ...vo, a0: 2.3, a1: 4.0 }), 0.95, 1.05, -0.98, 0, [-0.55, 0]),
      { tex: finX(K, voileB, { ...vo, ax: 230, ay: 330, a0: -2.75, a1: -1.45 }), geo: P.finCorps(prB, -0.66, 0.0, (u) => 0.08 + 0.34 * Math.pow(1 - u, 0.7), 0), b: [0, 0], v: 1 },
      { tex: finX(K, voileB, { ...vo, ax: 230, ay: 330, a0: -2.75, a1: -1.45 }), geo: P.finCorps(prB, -0.66, 0.16, (u) => 0.08 + 0.42 * Math.pow(1 - u, 0.6), 1), b: [0, 0], v: 1 },
      ...nageoires(K, P, { pal: ["rgba(240,230,250,.45)", "rgba(220,200,240,.2)", "rgba(255,255,255,.35)"], pec: [0.16, 0.1, 0.24, -0.08, 0.1] }),
    ];
    /* rubans ventraux */
    const RUB_G = new T.PlaneGeometry(0.05, 0.4).translate(0, -0.2, 0);
    const rubT = K.tex(16, 128, (g, w, h) => {
      const r = g.createLinearGradient(0, 0, 0, h);
      r.addColorStop(0, "rgba(220,150,240,.9)");
      r.addColorStop(0.8, "rgba(246,150,210,.85)");
      r.addColorStop(1, "rgba(255,240,250,.95)");
      g.fillStyle = r;
      g.beginPath();
      g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      g.fill();
    });
    const rubM = new T.MeshToonMaterial({ map: rubT, gradientMap: K.GM, transparent: !0, depthWrite: !1, side: T.DoubleSide });
    return { P, BODY, bodyG, FINS, RUB_G, rubM };
  });
  E.betta = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = betta(K), U = UU(K), m = monter(K, R, U, "0.9,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.4, 0.05, 0.095), K.eye(-1, 0.4, 0.05, 0.095)];
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xd88aa8, 0.55, 0.005);
    const rub = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.16, -0.16, sd * 0.05);
      p.add(new T.Mesh(R.RUB_G, R.rubM));
      return p;
    });
    const nid = bulles(K);
    const f = { g, U, eyes, spd: rnd(0.22, 0.28), emo: [0.3, 0.5], bouche: 0.3, avant: 0.58, bec: [0.57, 0.0, 0] };
    K.hitOn(m.body, f);
    f.dispose = () => nid.vider();
    let ns = 0, nt = 0, fon = 0, snap = 0, spin = 0, robe = 0;
    f.tap = () => {
      fon = 2.2;
      f.busy = 2.2;
      f.wig = 1.3;
    };
    f.repas = () => {
      snap = 0.45;
      K.burst(f.g.localToWorld(new V3(0.62, 0.02, 0)), 3);
    };
    f.vTocD = 3.6;
    f.vToc = (q, v) => {
      spin = TAU * ease(Math.min(1, q / 0.66));
      v.dz = 0.13 * bump(q, 0.72, 0.95);
      if (!v.o1 && q > 0.84) (v.o1 = 1), K.onde(f, [0.5, 0.12, 0]);
    };
    f.vAdieu = (q, v) => !v.sv && q > 0.15 && ((v.sv = 1), nid.add(f.g.localToWorld(new V3(0.6, 0.02, 0)), 0.11, 5, 0.12));
    f.update = (dt) => {
      /* repos : nid de bulles en surface */
      if (K.sigPret(f, dt, 20, 32)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.7, B.x * 0.7), B.y1 + 0.3, T.MathUtils.clamp(f.pos.z, -1.5, 0.5));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (ns = 3.2), (f.pause = 3.2), (nt = 0);
      const dy = nage(K, f, dt, 1.8, 0.75);
      let ox = 0, mo = 0;
      if (ns > 0) {
        ns = Math.max(0, ns - dt);
        nt -= dt;
        mo = 0.5;
        if (nt <= 0) (nt = 0.32), nid.add(f.g.localToWorld(new V3(0.6, 0.06, rnd(-0.05, 0.05))).add(new V3(rnd(-0.08, 0.08), 0.05, rnd(-0.06, 0.06))), rnd(0.06, 0.1), 9);
      }
      if (snap > 0) (snap = Math.max(0, snap - dt)), (ox = 0.14 * bump(1 - snap / 0.45, 0, 1)), (mo = 1);
      if (fon > 0) (fon = Math.max(0, fon - dt)), (U.uL.value = bump(1 - fon / 2.2, 0, 1)), (f.wig = Math.max(f.wig, 0.9 * U.uL.value));
      else U.uL.value = 0;
      if (!f.vis || f.vis.ph !== "toc") spin = 0;
      if (f.vis && f.vis.ph === "lire") (robe += dt), (f.wig = 0.35 + 0.25 * Math.sin(robe * 1.6));
      nid.upd(dt);
      f.g.position.copy(f.pos);
      f.g.position.addScaledVector(new V3(Math.cos(f.yaw), 0, -Math.sin(f.yaw)), ox * (f.sc || 1));
      f.g.rotation.set(f.bank, f.yaw + spin, f.pitch);
      mouth.scale.set(0.014, 0.012 + 0.012 * mo, 0.03);
      rub.forEach((p, i) => ((p.rotation.z = 0.35 + 0.12 * Math.sin(K.G.value * 1.6 + i) + f.wig * 0.2 * Math.sin(K.G.value * 9)), (p.rotation.x = (i ? -1 : 1) * 0.15)));
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 1.8, 1);
    return f;
  };

  /* =====================================================================================
     GOURAMI PERLÉ — Trichopodus leerii : corps ovale aplati brun argenté couvert de perles blanches,
     ligne sombre en zigzag jusqu'à une tache noire à la base de la queue, gorge orange, longs filaments
     ventraux. Repos : gorgée d'air en surface, puis deux bulles par les ouïes. Toucher : tâte l'endroit
     touché. Repas : tâte le flocon avant de le manger. Visite : toc toc des filaments ; filaments qui battent
     la mesure ; salue d'un filament.
     ===================================================================================== */
  const gourami = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.42)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.86,0.83,0.8),vec3(0.58,0.52,0.48),smoothstep(0.4,0.85,ht));
float th=(1.0-smoothstep(0.3,0.48,ht))*smoothstep(-0.12,0.12,vP.x)*(1.0-smoothstep(0.46,0.56,vP.x));
c=mix(c,vec3(0.98,0.48,0.2),0.75*th);
vec2 q=vec2(vP.x*34.0,kAng*10.0);q.y+=mod(floor(q.x),2.0)*0.5;float pe=1.0-smoothstep(0.17,0.27,length(fract(q)-0.5));
float zone=smoothstep(-0.64,-0.52,vP.x)*(1.0-smoothstep(0.3,0.38,vP.x))*(1.0-th*0.85);
c=mix(c,vec3(1.0,0.98,0.95),0.82*pe*zone);c*=1.0-0.14*(1.0-pe)*zone;
float zz=abs(ht-0.53-0.018*sin(vP.x*58.0));float ln=(1.0-smoothstep(0.012,0.024,zz))*smoothstep(-0.55,-0.45,vP.x)*(1.0-smoothstep(0.32,0.38,vP.x));
c=mix(c,vec3(0.2,0.15,0.15),0.85*ln);
float spt=exp(-pow((vP.x+0.53)/0.045,2.0)-pow((ht-0.53)/0.07,2.0));c=mix(c,vec3(0.12,0.1,0.1),spt);
c+=0.07*vec3(0.6,0.7,1.0)*pow(1.0-irs,2.0);
float gd=abs(length(vec2(vP.x-0.4,vP.y*1.05))-0.17);c*=1.0-0.16*(1.0-smoothstep(0.004,0.01,gd))*step(vP.x,0.3)*(1.0-smoothstep(0.12,0.22,abs(vP.y)));
float chx=(vP.x-0.42)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.62,0.6),0.35*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.62, 0.52, 0.0, 0.3, 1.5, 1.4, 0.42, 80, 30);
    const perle = { cs: [[0, "rgba(210,196,186,.85)"], [1, "rgba(160,140,130,.5)"]], ray: "rgba(120,100,95,.3)", rw: 2, dots: 70, dc: "rgba(255,252,246,.9)", dr: 4, edge: "rgba(90,70,70,.35)", ew: 8 };
    const queue = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(180, 40, 50, 10, 14, 80);
      g.bezierCurveTo(0, 128, 0, 160, 18, 190);
      g.bezierCurveTo(60, 250, 180, 216, 256, 156);
    };
    /* bord libre en haut de la toile (frangé pour l'anale), base collée au corps en bas */
    const anale = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.lineTo(0, 30);
      for (let x = 0; x < 110; x += 16) g.lineTo(x + 8, 6), g.lineTo(x + 16, 24);
      g.bezierCurveTo(170, 40, 230, 120, 256, 210);
    };
    const dorsG = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 120, 40, 20, 110, 14);
      g.bezierCurveTo(190, 20, 240, 140, 256, 220);
    };
    const prG = P.profil(-0.62, 0.52, 0.0, 0.3, 1.5, 1.4);
    const FINS = [
      FP(K, finX(K, queue, { ...perle, ax: 300, ay: 128, a0: 2.45, a1: 3.85 }), 0.48, 0.52, -0.82, 0, [-0.58, 0]),
      { tex: finX(K, anale, { ...perle, ax: 200, ay: 330, a0: -2.8, a1: -1.5 }), geo: P.finCorps(prG, -0.66, 0.14, (u) => 0.1 + 0.18 * Math.pow(1 - u, 0.6), 1), b: [0, 0], v: 1 },
      { tex: finX(K, dorsG, { ...perle, ax: 180, ay: 330, a0: -2.6, a1: -1.4 }), geo: P.finCorps(prG, -0.5, -0.16, () => 0.2, 0), b: [0, 0], v: 1 },
      ...nageoires(K, P, { pal: ["rgba(240,236,232,.4)", "rgba(210,200,196,.18)", "rgba(255,255,255,.3)"], pec: [0.18, 0.11, 0.22, -0.08, 0.1] }),
    ];
    /* filaments ventraux (longs « doigts » orangés) */
    const FIL_G = tube(K, [[0, 0, 0], [0.05, -0.14, 0.01], [0.16, -0.3, 0.02], [0.34, -0.42, 0.02], [0.52, -0.46, 0.02]], 0.007);
    const filM = toonM(K, 0xf2a35e);
    /* rond à la surface (gorgée d'air) */
    const RING_G = new T.RingGeometry(0.06, 0.075, 28).rotateX(-Math.PI / 2);
    return { P, BODY, bodyG, FINS, FIL_G, filM, RING_G };
  });
  E.gourami = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = gourami(K), U = UU(K), m = monter(K, R, U);
    const g = m.g, eyes = [K.eye(1, 0.38, 0.08, 0.1), K.eye(-1, 0.38, 0.08, 0.1)];
    cercler(K, eyes, 0xd9734a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xd88a86, 0.515, 0.0);
    const fil = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.16, -0.2, sd * 0.055);
      p.add(new T.Mesh(R.FIL_G, R.filM));
      return p;
    });
    const ring = new T.Mesh(R.RING_G, new T.MeshBasicMaterial({ color: 0xe8fbff, transparent: !0, opacity: 0, depthWrite: !1 }));
    K.SF.add(ring);
    const f = { g, U, eyes, spd: rnd(0.24, 0.3), emo: [0.3, 0.5], bouche: 0.3, avant: 0.56, bec: [0.53, 0, 0] };
    K.hitOn(m.body, f);
    f.dispose = () => K.SF.remove(ring);
    let air = 0, rp = 0, tate = 0, tat = 0, tn = null, toc = 0, kick = 0, salut = -1;
    f.tap = () => {
      tate = 1.9;
      f.busy = 1.9;
      f.pause = 1.9;
    };
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.08, 0.42) + bump(q, 0.5, 0.86);
      if (!v.o1 && q > 0.26) (v.o1 = 1), K.onde(f, [0.66, -0.36, 0.06], 0.5);
      if (!v.o2 && q > 0.68) (v.o2 = 1), K.onde(f, [0.66, -0.36, -0.06], 0.5);
    };
    f.vLire = () => (kick = 1);
    f.vAdieu = (q) => (salut = q);
    f.update = (dt) => {
      /* repos : gorgée d'air en surface */
      if (K.sigPret(f, dt, 18, 30)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.7, B.x * 0.7), B.y1 + 0.32, T.MathUtils.clamp(f.pos.z, -1.5, 0.5));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (air = 2.6), (f.pause = 2.6), (rp = 0);
      /* repas : tâte le flocon avant de le manger */
      if (f.mange && !tat && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && !n.tat && n.p.distanceTo(f.pos) < 0.5) {
            (n.tat = 1), (n.v = 0), (tn = n), (tat = 1.2), (f.pause = 1.2);
            break;
          }
      const dy = nage(K, f, dt, 1.8, 0.8);
      let fz = 0.1 * Math.sin(K.G.value * 1.3), fx = 0, pit = 0;
      if (air > 0) {
        air = Math.max(0, air - dt);
        const q = 1 - air / 2.6;
        pit = 0.5 * bump(q, 0, 0.7);
        if (q > 0.25 && rp < 1) (rp = 1), ring.position.set(f.pos.x + Math.cos(f.yaw) * 0.3, B.y1 + 0.55, f.pos.z - Math.sin(f.yaw) * 0.3);
        if (q > 0.8 && rp < 2) (rp = 2), [1, -1].forEach((sd) => K.burst(f.g.localToWorld(new V3(0.22, 0, sd * 0.1)), 1));
      }
      if (rp >= 1 && ring.material.opacity >= 0) {
        const k = 1 - Math.max(0, air) / 2.6;
        ring.scale.setScalar(1 + (k - 0.25) * 6);
        ring.material.opacity = air > 0 ? 0.7 * (1 - (k - 0.25) / 0.75) : 0;
      }
      if (tate > 0) (tate = Math.max(0, tate - dt)), (fz = 0.9 * bump(1 - tate / 1.9, 0, 1)), (fx = 0.3 * Math.sin((1 - tate / 1.9) * 18)), tate < dt * 2 && K.emote(f, "heart");
      if (tat > 0) {
        tat = Math.max(0, tat - dt);
        fz = 0.6 * bump(1 - tat / 1.2, 0, 1);
        fx = 0.25 * Math.sin((1 - tat / 1.2) * 20);
        if (tat <= 0 && tn) tn.v = 0.12;
      }
      if (f.vis) {
        if (f.vis.ph === "toc") fz = 1.1 * toc;
        else if (f.vis.ph === "lire") (kick = Math.max(0, kick - dt * 3)), (fz = 0.3 + 0.35 * kick);
      }
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch + pit);
      fil.forEach((p, i) => {
        p.rotation.z = fz + (i ? 0.08 : 0) * Math.sin(K.G.value * 2);
        p.rotation.x = (i ? -1 : 1) * (0.12 + fx * (i ? 0.6 : 1));
        if (salut >= 0 && f.vis && f.vis.ph === "dep" && !i) p.rotation.z = 0.8 + 0.5 * Math.sin(salut * TAU * 3) * (1 - salut);
      });
      if (!f.vis) salut = -1;
      mouth.scale.y = 0.012 + (air > 0 ? 0.01 : 0);
      K.blinkUpd(f, dt, 0.95);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 1.6, 0.9);
    return f;
  };

  /* =====================================================================================
     POISSON-GLOBE — poisson-ballon : grosse tête ronde, dos jaune doré à taches brunes, ventre blanc,
     bec à quatre dents, gros yeux mobiles (iris vert doré), petites nageoires reculées ; épines douces
     seulement gonflé. Repos : flotte en roulant des yeux. Toucher : se gonfle en boule puis se dégonfle
     en tournoyant. Repas : mange trop, gonfle un peu et rote une bulle. Visite : se colle en ventouse puis
     pop ; ses yeux suivent les mots ; soupir au départ.
     ===================================================================================== */
  const globe = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.95)),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(0.98,0.97,0.92),vec3(0.95,0.78,0.3),smoothstep(0.36,0.52,ht));
c=mix(c,vec3(0.7,0.66,0.32),smoothstep(0.86,1.0,ht));
vec2 q=vec2(vP.x*12.0,kAng*5.0);vec2 qi=floor(q);vec2 qf=fract(q)-0.5-0.3*(vec2(h3(vec3(qi,1.0)),h3(vec3(qi,2.0)))-0.5);
float sp=(1.0-smoothstep(0.15,0.22,length(qf)))*smoothstep(0.5,0.58,ht)*step(0.22,h3(vec3(qi,5.0)))*(1.0-smoothstep(0.36,0.44,vP.x));
c=mix(c,vec3(0.36,0.24,0.12),0.85*sp);
float sd=exp(-pow((vP.x-0.12)/0.07,2.0)-pow((ht-0.42)/0.06,2.0));c=mix(c,vec3(0.3,0.26,0.14),0.6*sd);
float chx=(vP.x-0.36)/0.06,chy=(vP.y+0.06)/0.045;c=mix(c,vec3(1.0,0.66,0.62),0.45*exp(-(chx*chx+chy*chy)));
c=mix(c,c*1.08+0.04,uL);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.56, 0.5, 0.06, 0.3, 2.0, 1.3, 0.95, 80, 36);
    const pal = ["rgba(250,226,140,.82)", "rgba(230,190,90,.4)", "rgba(180,130,50,.35)"];
    const rond = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(190, 30, 40, 20, 16, 100);
      g.bezierCurveTo(4, 140, 20, 230, 100, 236);
      g.bezierCurveTo(180, 236, 230, 180, 256, 156);
    };
    const FINS = nageoires(K, P, { pal, prof: P.profil(-0.56, 0.5, 0.06, 0.3, 2.0, 1.3), queue: [0.3, 0.34, -0.5], queueSh: rond, dors: [0.16, 0.13, -0.36, 0.2], anal: [0.16, 0.11, -0.36, -0.2], pec: [0.13, 0.12, 0.2, -0.02, 0.2] });
    /* épines : petits cônes sur la peau, visibles gonflé */
    const SP_G = new T.ConeGeometry(0.014, 0.06, 6).translate(0, 0.03, 0);
    const pos = bodyG.attributes.position, nor = bodyG.attributes.normal, M = [], up = new K.V3(0, 1, 0), qq = new T.Quaternion();
    for (let i = 0; i < pos.count; i += 97) {
      const x = pos.getX(i);
      if (x < -0.42 || x > 0.38) continue;
      const n = new K.V3(nor.getX(i), nor.getY(i), nor.getZ(i)).normalize();
      qq.setFromUnitVectors(up, n);
      M.push(new T.Matrix4().compose(new K.V3(pos.getX(i), pos.getY(i), pos.getZ(i)), qq.clone(), new K.V3(1, 1, 1)));
    }
    const spM = toonM(K, 0xf3e2b0, { transparent: !0 });
    const BEC_G = new T.SphereGeometry(1, 14, 10);
    const becM = toonM(K, 0xfffbf0);
    return { P, BODY, bodyG, FINS, SP_G, M, spM, BEC_G, becM };
  });
  E.globe = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = globe(K), U = UU(K), m = monter(K, R, U, "1.0,0.95,0.8");
    const g = m.g, bg = new T.Group();
    /* tout le corps dans bg (gonflement) */
    while (g.children.length) bg.add(g.children[0]);
    g.add(bg);
    const sp = new T.InstancedMesh(R.SP_G, R.spM, R.M.length);
    R.M.forEach((mx, i) => sp.setMatrixAt(i, mx));
    sp.visible = !1;
    bg.add(sp);
    [[0.495, -0.012], [0.488, -0.05]].forEach(([x, y]) => {
      const b = new T.Mesh(R.BEC_G, R.becM);
      b.position.set(x, y, 0);
      b.scale.set(0.022, 0.012, 0.04);
      bg.add(b);
    });
    const eyes = [K.eye(1, 0.3, 0.1, 0.2), K.eye(-1, 0.3, 0.1, 0.2)];
    cercler(K, eyes, 0xa8d070);
    eyes.forEach((e) => bg.add(e.g));
    const f = { g, U, eyes, spd: rnd(0.2, 0.26), emo: [0.25, 0.5], bouche: 0.36, avant: 0.52, bec: [0.52, -0.03, 0] };
    K.hitOn(m.body, f);
    let roule = 0, ra = 0, gon = 0, repu = 0, rot = 0, spin = 0, suit = 0, souf = 0;
    f.tap = () => {
      gon = 3;
      f.busy = 3;
      f.pause = 3;
      K.emote(f, "bang");
    };
    f.repas = () => (repu = Math.min(0.4, repu + 0.13));
    f.repasFin = () => (rot = 2.2);
    f.vTocD = 2;
    f.vToc = (q, v) => {
      v.dz = 0.15 * (q < 0.25 ? ease(q / 0.25) : q < 0.72 ? 1 : 1 - ease(Math.min(1, (q - 0.72) / 0.1)) * 1.3);
      f.colle = q > 0.22 && q < 0.74 ? 1 : 0;
      if (!v.o1 && q > 0.24) (v.o1 = 1), K.onde(f, [0.53, 0, 0], 0.6);
      if (!v.o2 && q > 0.74) (v.o2 = 1), K.onde(f, [0.53, 0, 0], 1.3), K.burst(f.g.localToWorld(new V3(0.55, 0, 0)), 4);
    };
    f.vLire = (k) => (suit = k);
    f.vAdieu = (q, v) => ((souf = bump(q, 0, 0.6)), !v.bu && q > 0.3 && ((v.bu = 1), K.burst(f.g.localToWorld(new V3(0.55, 0, 0)), 3)), (v.dy = -0.08 * bump(q, 0, 0.8)));
    f.update = (dt) => {
      if (K.sigPret(f, dt, 12, 20)) (roule = 3.2), (f.pause = 3.2), (f.busy = 3.2);
      const dy = nage(K, f, dt, 1.4, 1.4);
      /* gonflement : toucher (boule) et repas (un peu) */
      let k = repu, ys = 0;
      if (gon > 0) {
        gon = Math.max(0, gon - dt);
        f.busy = gon;
        const q = 1 - gon / 3;
        k = Math.max(k, q < 0.25 ? ease(q / 0.25) : q < 0.55 ? 1 : 1 - ease((q - 0.55) / 0.45));
        spin = q > 0.55 ? TAU * ease((q - 0.55) / 0.45) : 0;
        if (q > 0.6 && Math.random() < dt * 10) K.burst(f.g.localToWorld(new V3(0.55, -0.02, 0)), 1);
      } else spin = 0;
      if (rot > 0) {
        rot = Math.max(0, rot - dt);
        if (rot < 1.4 && !f.rt) (f.rt = 1), K.burst(f.g.localToWorld(new V3(0.6, 0.02, 0)), 1), K.emote(f, "note");
        if (rot <= 0) f.rt = 0;
      }
      if (!f.mange && rot <= 0) repu = Math.max(0, repu - dt * 0.08);
      k = Math.max(k, f.vis ? 0.12 + 0.1 * souf * 0 : 0);
      if (souf > 0) k = Math.max(0, 0.3 * (1 - souf));
      const cl = f.colle && f.vis ? 1 : 0;
      bg.scale.set((1 + 0.18 * k) * (1 - 0.12 * cl), 1 + 0.72 * k, 1 + 0.72 * k + 0.1 * cl);
      sp.visible = k > 0.5;
      R.spM.opacity = T.MathUtils.clamp((k - 0.5) * 3, 0, 1);
      U.uL.value = k;
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw + spin, f.pitch);
      /* yeux : roulent au repos, suivent les mots pendant la lecture */
      K.blinkUpd(f, dt, 1.2);
      let ex = 0, ey = 0;
      if (roule > 0) (roule = Math.max(0, roule - dt)), (ra += dt * 3.2), (ex = 0.022 * Math.cos(ra)), (ey = 0.022 * Math.sin(ra));
      if (f.vis && f.vis.ph === "lire") ex = -0.022 + 0.044 * ((suit % 6) / 5);
      eyes.forEach((e, i) => {
        e.p.position.set(i ? -ex : ex, i ? ey * -1 : ey, 0);
        e.g.scale.set(e.g.scale.x / bg.scale.x, e.g.scale.y / bg.scale.y, e.g.scale.z / bg.scale.z);
      });
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 1.4, 1.1);
    return f;
  };

  /* =====================================================================================
     POISSON-ANGE — scalaire (Pterophyllum scalare) : disque très aplati argenté, quatre barres noires
     verticales (dont une sur l'œil), nuque dorée, œil rouge, immenses dorsale et anale en voiles pointues,
     longs filaments ventraux, queue en lyre. Repos : plane, nageoires qui flottent. Toucher : révérence.
     Repas : picore morceau par morceau. Visite : tapote la vitre d'un filament ; immobile, filaments qui
     flottent ; agite un filament comme un mouchoir.
     ===================================================================================== */
  const ange = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.3)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.93,0.93,0.91),vec3(0.8,0.8,0.76),smoothstep(0.5,0.9,ht));
c=mix(c,vec3(0.88,0.74,0.42),0.55*smoothstep(0.78,0.95,ht)*smoothstep(0.02,0.28,vP.x));
float b=max(max(1.0-smoothstep(0.025,0.04,abs(vP.x-0.29)),1.0-smoothstep(0.035,0.05,abs(vP.x-0.08))),max(1.0-smoothstep(0.03,0.045,abs(vP.x+0.14)),1.0-smoothstep(0.02,0.032,abs(vP.x+0.33))));
c=mix(c,vec3(0.13,0.13,0.15),0.85*b);
c+=0.07*vec3(0.55,0.75,1.0)*(1.0-irs);
float sx=vP.x*30.0,sy=kAng*9.0+mod(floor(sx),2.0)*0.5;c*=1.0-0.06*(1.0-smoothstep(0.04,0.09,abs(length(vec2(fract(sx),fract(sy)-0.5))-0.5)))*(1.0-b);
float chx=(vP.x-0.32)/0.04,chy=(vP.y+0.06)/0.03;c=mix(c,vec3(1.0,0.66,0.66),0.4*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const bodyG = P.bodyGeo(-0.42, 0.42, 0.02, 0.4, 1.5, 1.3, 0.3, 70, 30);
    /* voiles : argent translucide, barres noires qui se prolongent */
    const bars = (xs) => (g, w, h) => {
      g.fillStyle = "rgba(25,25,30,.55)";
      xs.forEach(([x, wd]) => g.fillRect(x - wd / 2, 0, wd, h));
    };
    const vs = { cs: [[0, "rgba(236,236,232,.85)"], [1, "rgba(210,210,206,.35)"]], ray: "rgba(255,255,255,.3)", rw: 2, edge: "rgba(40,40,46,.35)", ew: 6 };
    const voile = (flip) => (g) => {
      const Y = (y) => (flip ? 256 - y : y);
      g.moveTo(250, Y(256));
      g.bezierCurveTo(230, Y(170), 130, Y(50), 6, Y(2));
      g.bezierCurveTo(30, Y(70), 60, Y(170), 44, Y(256));
    };
    /* x local -0.6..0.2 → toile 0..256 : barres à -0.33, -0.14, 0.08 */
    const BX = [[86, 14], [147, 18], [218, 18]];
    const lyre = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(200, 60, 90, 30, 2, 4);
      g.bezierCurveTo(60, 70, 70, 110, 90, 128);
      g.bezierCurveTo(70, 146, 60, 186, 2, 252);
      g.bezierCurveTo(90, 226, 200, 196, 256, 156);
    };
    const FINS = [
      FP(K, finX(K, voile(!1), { ...vs, ax: 300, ay: 300, a0: 3.3, a1: 4.4, pre: bars(BX) }), 0.8, 0.72, -0.2, 0.5, [-0.05, 0.25]),
      FP(K, finX(K, voile(!0), { ...vs, ax: 300, ay: -44, a0: 1.9, a1: 3.0, pre: bars(BX) }), 0.8, 0.72, -0.2, -0.5, [-0.05, -0.25]),
      FP(K, finX(K, lyre, { ...vs, ax: 300, ay: 128, a0: 2.5, a1: 3.8 }), 0.42, 0.5, -0.6, 0, [-0.4, 0]),
      ...nageoires(K, P, { pal: ["rgba(240,240,236,.4)", "rgba(220,220,216,.15)", "rgba(255,255,255,.3)"], pec: [0.16, 0.09, 0.18, -0.06, 0.07] }),
    ];
    const FIL_G = tube(K, [[0, 0, 0], [-0.04, -0.2, 0.01], [-0.1, -0.45, 0.02], [-0.16, -0.7, 0.02]], 0.007);
    const filM = toonM(K, 0xf0eee6);
    return { P, BODY, bodyG, FINS, FIL_G, filM };
  });
  E.ange = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = ange(K), U = UU(K), m = monter(K, R, U);
    const g = m.g, eyes = [K.eye(1, 0.3, 0.08, 0.06), K.eye(-1, 0.3, 0.08, 0.06)];
    cercler(K, eyes, 0xd5463a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xc98b88, 0.42, 0.0);
    const fil = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.14, -0.28, sd * 0.03);
      p.add(new T.Mesh(R.FIL_G, R.filM));
      return p;
    });
    const base = rnd(0.2, 0.25);
    const f = { g, U, eyes, spd: base, emo: [0.15, 0.75], bouche: 0.26, avant: 0.44, bec: [0.43, 0, 0], ancH: 0.78 };
    K.hitOn(m.body, f);
    let pl = 0, rev = 0, pic = 0, pk = 0, toc = 0, mouch = -1;
    f.tap = () => {
      rev = 2;
      f.busy = 2;
      f.pause = 2;
      K.emote(f, "heart");
    };
    f.repas = () => {
      pic = 1.5;
      f.pause = 1.5;
      pk = 0;
    };
    f.vTocD = 1.8;
    f.vToc = (q, v) => {
      toc = bump(q, 0.1, 0.45) + 0.8 * bump(q, 0.52, 0.86);
      if (!v.o1 && q > 0.28) (v.o1 = 1), K.onde(f, [0.48, -0.78, 0.03], 0.55);
      if (!v.o2 && q > 0.7) (v.o2 = 1), K.onde(f, [0.48, -0.78, 0.03], 0.4);
    };
    f.vAdieu = (q) => (mouch = q);
    f.update = (dt) => {
      if (K.sigPret(f, dt, 14, 24)) (pl = 5), (f.busy = 5);
      f.spd = pl > 0 ? base * 0.35 : base;
      const dy = nage(K, f, dt, 1.4, pl > 0 ? 0.5 : 0.8);
      let rz = 0, ox = 0;
      if (pl > 0) (pl = Math.max(0, pl - dt)), (f.busy = pl), (f.U.uA.value += 0.05);
      if (rev > 0) {
        /* révérence : s'incline, filaments en avant, se relève */
        rev = Math.max(0, rev - dt);
        const q = 1 - rev / 2;
        rz = -0.45 * bump(q, 0.05, 0.9);
      }
      if (pic > 0) {
        pic = Math.max(0, pic - dt);
        const q = 1 - pic / 1.5, n = Math.floor(q * 3);
        ox = 0.07 * Math.abs(Math.sin(q * Math.PI * 3));
        if (n > pk && n <= 3) (pk = n), K.burst(f.g.localToWorld(new V3(0.46, 0, 0)), 1);
      }
      f.g.position.copy(f.pos);
      f.g.position.addScaledVector(new V3(Math.cos(f.yaw), 0, -Math.sin(f.yaw)), ox * (f.sc || 1));
      f.g.rotation.set(f.bank * 0.6, f.yaw, f.pitch + rz);
      mouth.scale.y = 0.012 + (pic > 0 ? 0.008 * Math.abs(Math.sin((1 - pic / 1.5) * Math.PI * 3)) : 0);
      const fl = pl > 0 ? 0.25 : 0.12;
      fil.forEach((p, i) => {
        p.rotation.z = fl * Math.sin(K.G.value * 0.9 + i * 1.3) + (rev > 0 ? 0.8 * bump(1 - rev / 2, 0.1, 0.9) : 0);
        p.rotation.x = (i ? -1 : 1) * 0.08;
      });
      if (f.vis) {
        if (f.vis.ph === "toc") fil[0].rotation.z = 1.45 * toc;
        else if (f.vis.ph === "dep" && mouch >= 0) fil[0].rotation.z = 1.2 + 0.45 * Math.sin(mouch * TAU * 4) * (1 - mouch);
      } else mouch = -1;
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.66, 0.72), 1.2, 0.5);
    return f;
  };

  /* =====================================================================================
     POISSON-LANTERNE — baudroie abyssale : corps rond brun-noir velouté (reflets bleutés), grande gueule
     en croissant aux dents arrondies, mâchoire qui s'ouvre, leurre (tige + bulbe menthe lumineux) sur le
     front. Repos : la lanterne clignote doucement. Toucher : s'allume fort et éclaire autour.
     Repas : attire la nourriture avec sa lumière, puis grande bouchée. Visite : trois éclats de lanterne
     contre la vitre ; éclaire la carte ; s'éteint et s'enfonce.
     ===================================================================================== */
  const lanterne = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.9)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.42,0.32,0.3),vec3(0.22,0.16,0.17),smoothstep(0.3,0.8,ht));
c+=vec3(0.12,0.2,0.36)*pow(1.0-irs,2.5);
vec2 q=vec2(vP.x*16.0,kAng*6.0);vec2 qi=floor(q);float s=(1.0-smoothstep(0.1,0.18,length(fract(q)-0.5)))*step(0.7,h3(vec3(qi,4.0)));c=mix(c,vec3(0.5,0.4,0.38),0.5*s);
float mq=vP.y+0.06-1.6*(vP.x-0.5)*(vP.x-0.5);float mo=(1.0-smoothstep(0.012,0.024,abs(mq)))*smoothstep(0.26,0.34,vP.x);
c=mix(c,vec3(0.07,0.02,0.04),mo);
float ld=length(vP-vec3(0.62,0.44,0.0));c+=vec3(0.25,0.85,0.7)*(0.12+uL*0.7)*exp(-ld*ld*7.0);
float chx=(vP.x-0.36)/0.06,chy=(vP.y+0.0)/0.04;c=mix(c,vec3(0.85,0.5,0.55),0.3*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const H = 0.4, x0 = -0.5, x1 = 0.52, xc = 0.1;
    const bodyG = P.bodyGeo(x0, x1, xc, H, 2.2, 1.4, 0.9, 80, 36);
    const pal = ["rgba(90,70,80,.85)", "rgba(50,40,50,.45)", "rgba(140,180,200,.3)"];
    const FINS = nageoires(K, P, { pal, queue: [0.36, 0.38, -0.42], dors: [0.2, 0.16, -0.3, 0.33], anal: [0.2, 0.14, -0.3, -0.33], pec: [0.2, 0.16, 0.04, -0.1, 0.3] });
    /* dents arrondies le long du croissant de la gueule */
    const prof = (x) => H * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - xc) / (x1 - xc)), 2.2)), 1 / 2.2);
    const up = [], lo = [];
    for (let x = 0.3; x <= 0.505; x += 0.034)
      [1, -1].forEach((sd) => {
        const hy = prof(x), y = -0.06 + 1.6 * (x - 0.5) * (x - 0.5), z = hy * 0.9 * Math.sqrt(Math.max(0, 1 - (y / hy) ** 2));
        if (x > 0.49 && sd < 0) return;
        up.push([x - 0.005, y + 0.004, sd * z * 0.97]);
        lo.push([x - 0.01, y - 0.02, sd * z * 0.95]);
      });
    const DENT_G = new T.ConeGeometry(0.012, 0.04, 6);
    const dentM = toonM(K, 0xf6f2e8);
    const TIGE_G = tube(K, [[0, 0, 0], [0.06, 0.16, 0], [0.2, 0.26, 0], [0.34, 0.2, 0], [0.38, 0.12, 0]], 0.009);
    const tigeM = toonM(K, 0x4a3a3c);
    const BULBE_G = new T.SphereGeometry(0.048, 18, 12);
    const GUEULE_G = new T.SphereGeometry(1, 16, 12);
    const gueuleM = toonM(K, 0x2a0a12);
    return { P, BODY, bodyG, FINS, up, lo, DENT_G, dentM, TIGE_G, tigeM, BULBE_G, GUEULE_G, gueuleM };
  });
  E.lanterne = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = lanterne(K), U = UU(K), m = monter(K, R, U, "0.45,0.7,1.0");
    const g = m.g, eyes = [K.eye(1, 0.32, 0.15, 0.27), K.eye(-1, 0.32, 0.15, 0.27)];
    cercler(K, eyes, 0x7fd8c0);
    eyes.forEach((e) => g.add(e.g));
    const dents = (L, flip, par) =>
      L.forEach(([x, y, z]) => {
        const d = new T.Mesh(R.DENT_G, R.dentM);
        d.position.set(x, y, z);
        d.rotation.z = flip ? 0 : Math.PI;
        par.add(d);
      });
    dents(R.up, 0, g);
    const jaw = pivot(K, g, 0.22, -0.06, 0);
    const jl = new T.Group();
    jl.position.set(-0.22, 0.06, 0);
    jaw.add(jl);
    dents(R.lo, 1, jl);
    const gueule = new T.Mesh(R.GUEULE_G, R.gueuleM);
    gueule.position.set(0.44, -0.08, 0);
    gueule.scale.set(0.06, 0.005, 0.16);
    g.add(gueule);
    const tige = pivot(K, g, 0.3, 0.34, 0);
    tige.add(new T.Mesh(R.TIGE_G, R.tigeM));
    const bm = new T.MeshBasicMaterial({ color: 0x9ff5dc });
    bm.color.convertSRGBToLinear();
    const bulbe = new T.Mesh(R.BULBE_G, bm);
    bulbe.position.set(0.38, 0.08, 0);
    tige.add(bulbe);
    const halo = K.lueur("#8ff0d6");
    halo.position.copy(bulbe.position);
    tige.add(halo);
    const f = { g, U, eyes, spd: rnd(0.18, 0.24), emo: [0.2, 0.75], bouche: 0.42, avant: 0.7, bec: [0.5, -0.06, 0], ancH: 0.7 };
    K.hitOn(m.body, f);
    let cli = 0, fort = 0, bouch = 0, toc = 0, eteint = 0;
    const bulbeW = () => bulbe.getWorldPosition(new V3());
    f.tap = () => {
      fort = 2.4;
      f.busy = 2.4;
      K.emote(f, "star");
    };
    f.repas = () => (bouch = 0.8);
    f.vTocD = 2.2;
    f.vToc = (q, v) => {
      toc = [0.12, 0.42, 0.72].reduce((s, t) => s + bump(q, t - 0.1, t + 0.1), 0);
      v.dz = 0.14 * toc;
      [0.12, 0.42, 0.72].forEach((t, i) => !v["o" + i] && q > t && ((v["o" + i] = 1), K.onde(f, [0.68, 0.42, 0], 0.7, "rgba(140,245,215,.95)")));
    };
    f.vLire = (k) => k === 1 && f.vis.el && (f.vis.el.style.boxShadow = "0 0 26px 4px rgba(120,240,210,.45)");
    f.vAdieu = (q, v) => ((v.dy = -0.6 * ease(q)), (eteint = q));
    f.update = (dt) => {
      if (K.sigPret(f, dt, 12, 20)) (cli = 3.6), (f.busy = 3.6);
      /* repas : la lumière attire les flocons vers la gueule */
      if (f.mange && !f.vis) {
        const bw = bulbeW();
        for (const n of food) if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(bw) < 1.3) n.p.lerp(bw, 1 - Math.exp(-dt * 0.9));
      }
      const dy = nage(K, f, dt, 1.3, 0.8);
      /* lumière */
      let L = 0.45 + 0.12 * Math.sin(K.G.value * 1.4);
      if (cli > 0) (cli = Math.max(0, cli - dt)), (f.busy = cli), (L = 0.25 + 0.75 * Math.max(0, Math.sin((1 - cli / 3.6) * Math.PI * 6)));
      if (fort > 0) (fort = Math.max(0, fort - dt)), (L = Math.max(L, 0.4 + 1.2 * bump(1 - fort / 2.4, 0, 1)));
      if (f.mange) L = Math.max(L, 0.9 + 0.2 * Math.sin(K.G.value * 5));
      let tz = 0.08 * Math.sin(K.G.value * 1.1);
      if (f.vis) {
        if (f.vis.ph === "toc") (tz = -0.12 * toc), (L = Math.max(L, 0.4 + toc));
        else if (f.vis.ph === "lire") L = 1;
        else if (f.vis.ph === "dep") L = 1 - eteint;
      }
      tige.rotation.z = tz;
      U.uL.value = Math.min(1.2, L);
      halo.material.opacity = Math.min(1, 0.35 + 0.5 * L);
      halo.scale.setScalar(0.3 + 0.45 * L);
      /* gueule : grande bouchée */
      let op = 0;
      if (bouch > 0) (bouch = Math.max(0, bouch - dt)), (op = bump(1 - bouch / 0.8, 0, 1));
      jaw.rotation.z = -0.35 * op;
      gueule.scale.y = 0.005 + 0.09 * op;
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.6, f.yaw, f.pitch);
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.62, 0.68), 1.4, 1.1);
    return f;
  };

  /* ---------- lot 4 : d'après photos (demoiselle bleue, ocellaris, mandarin, hippocampe, discus) ---------- */
  /* tube à rayon variable le long d'une courbe (hippocampe) ; uv.x = position le long de la courbe */
  const tubeVar = (K, curve, seg, rad, rf) => {
    const { T } = K, fr = curve.computeFrenetFrames(seg, !1), P = [], UV = [], I = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, c = curve.getPointAt(t), r = rf(t), N = fr.normals[i], Bn = fr.binormals[i];
      for (let j = 0; j <= rad; j++) {
        const a = (j / rad) * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a);
        P.push(c.x + r * (cx * N.x + sx * Bn.x), c.y + r * (cx * N.y + sx * Bn.y), c.z + r * (cx * N.z + sx * Bn.z));
        UV.push(t, j / rad);
      }
    }
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < rad; j++) {
        const a = i * (rad + 1) + j, b = a + rad + 1;
        I.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(UV, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  };
  const shaderSimple = (m, key, frag, U, vtx) => {
    m.customProgramCacheKey = () => key;
    m.onBeforeCompile = (s) => {
      if (U) for (const k in U) s.uniforms[k] = U[k];
      const decl = U ? Object.keys(U).map((k) => "uniform float " + k + ";\n").join("") : "";
      s.vertexShader = decl + "varying vec3 vS;\nvarying vec2 vU;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=position;vU=uv;" + (vtx || ""));
      s.fragmentShader = decl + "varying vec3 vS;\nvarying vec2 vU;\n" + NOISE + s.fragmentShader.replace("#include <color_fragment>", frag);
    };
  };

  /* =====================================================================================
     DIABLE BLEU DU SUD — d'après la demoiselle bleue : ovale bleu roi à écailles nettes (centres plus clairs),
     trait sombre dans l'œil, dorsale épineuse aux pointes orangées, ventrales pointues liserées de blanc,
     queue fourchue translucide à rayons clairs. Repos : grimaces à son reflet dans la vitre.
     Toucher : fait le fanfaron, nageoires dressées. Repas : chipe le flocon le plus proche d'un autre et file.
     Visite : surgit d'en bas, tape vite ; tapote de la queue, impatient ; clin d'œil et file.
     ===================================================================================== */
  const devil = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.5)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.22,0.55,0.95),vec3(0.06,0.2,0.72),smoothstep(0.35,0.9,ht));
c=mix(c,vec3(0.3,0.72,1.0),(1.0-smoothstep(0.1,0.35,ht))*0.6);
float sx=vP.x*24.0,sy=kAng*7.0+mod(floor(sx),2.0)*0.5;vec2 sf=vec2(fract(sx),fract(sy)-0.5);
float arc=1.0-smoothstep(0.035,0.08,abs(length(sf)-0.5));float ctr=1.0-smoothstep(0.1,0.42,length(sf-vec2(0.1,0.0)));
float zone=smoothstep(-0.62,-0.45,vP.x)*(1.0-smoothstep(0.26,0.34,vP.x));
c=mix(c,mix(vec3(0.3,0.75,1.0),vec3(0.5,0.9,1.0),irs),0.35*ctr*zone);c*=1.0-0.28*arc*zone;
float ey=(1.0-smoothstep(0.012,0.024,abs(vP.y-0.05+0.35*(vP.x-0.4))))*smoothstep(0.36,0.42,vP.x);c=mix(c,vec3(0.03,0.06,0.25),0.85*ey);
float gd=abs(length(vec2(vP.x-0.42,vP.y*1.05))-0.16);c*=1.0-0.3*(1.0-smoothstep(0.004,0.01,gd))*step(vP.x,0.34)*(1.0-smoothstep(0.1,0.2,abs(vP.y)));
float chx=(vP.x-0.46)/0.05,chy=(vP.y+0.07)/0.035;c=mix(c,vec3(0.7,0.6,0.95),0.35*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.62, 0.56, 0.0, 0.3, 1.6, 1.4];
    const bodyG = P.bodyGeo(...G, 0.5, 80, 30), prof = P.profil(...G);
    const pal = ["rgba(70,130,230,.85)", "rgba(40,90,200,.5)", "rgba(200,230,255,.5)"];
    /* dorsale épineuse : pointes orangées */
    const dorsE = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 120, 20, 40, 60, 30);
      for (let x = 60; x < 250; x += 24) g.lineTo(x + 12, 6 + (x / 256) * 40), g.lineTo(x + 24, 40 + (x / 256) * 50);
      g.lineTo(256, 230);
    };
    const tipsT = P.finT(dorsE, 200, 330, -2.7, -1.4, null, pal);
    {
      const c = tipsT.image.getContext("2d");
      c.fillStyle = "rgba(255,170,60,.95)";
      for (let x = 60; x < 250; x += 24) c.beginPath(), c.moveTo(x + 4, 30 + (x / 256) * 44), c.lineTo(x + 12, 6 + (x / 256) * 40), c.lineTo(x + 20, 30 + (x / 256) * 46), c.fill();
      tipsT.needsUpdate = !0;
    }
    const fourche = (g) => {
      g.moveTo(256, 104);
      g.bezierCurveTo(200, 60, 80, 4, 6, 2);
      g.bezierCurveTo(60, 70, 90, 110, 104, 128);
      g.bezierCurveTo(90, 146, 60, 186, 6, 254);
      g.bezierCurveTo(80, 252, 200, 196, 256, 152);
    };
    const FINS = [
      { tex: tipsT, geo: P.finCorps(prof, -0.6, 0.18, (u) => 0.14 + 0.12 * (1 - Math.abs(u - 0.35)), 0), b: [0, 0], v: 1 },
      ...nageoires(K, P, {
        pal: ["rgba(90,170,240,.6)", "rgba(60,130,220,.25)", "rgba(230,245,255,.55)"],
        prof,
        queue: [0.5, 0.56, -0.58],
        queueSh: fourche,
        anal: [0.36, 0.2, -0.3, -0.25],
        pec: [0.2, 0.12, 0.26, -0.06, 0.12],
      }),
    ];
    const VEN_G = new T.PlaneGeometry(0.06, 0.3).translate(0, -0.15, 0);
    const venT = K.tex(16, 128, (g, w, h) => {
      g.fillStyle = "rgba(40,100,220,.95)";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      g.lineTo(w / 2, h);
      g.fill();
      g.strokeStyle = "rgba(235,250,255,.95)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(1, 0);
      g.lineTo(w / 2, h);
      g.stroke();
    });
    const venM = new T.MeshToonMaterial({ map: venT, gradientMap: K.GM, transparent: !0, alphaTest: 0.2, side: T.DoubleSide });
    return { P, BODY, bodyG, FINS, VEN_G, venM };
  });
  E.devil = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = devil(K), U = { ...UU(K), uE: { value: 0 } }, m = monter(K, R, U, "0.6,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.4, 0.06, 0.12), K.eye(-1, 0.4, 0.06, 0.12)];
    cercler(K, eyes, 0xf2c14a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0x9fb8f0, 0.56, -0.02);
    const ven = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.18, -0.2, sd * 0.07);
      p.add(new T.Mesh(R.VEN_G, R.venM));
      return p;
    });
    const base = rnd(0.36, 0.44);
    const f = { g, U, eyes, spd: base, emo: [0.3, 0.5], bouche: 0.3, avant: 0.58, bec: [0.57, -0.02, 0] };
    K.hitOn(m.body, f);
    let gri = 0, fan = 0, file = 0, clin = 0, imp = 0;
    f.tap = () => {
      fan = 2.2;
      f.busy = 2.2;
      f.pause = 2.2;
      K.emote(f, "note");
    };
    f.repasFin = () => {
      f.cible = null;
      file = 1.6;
      K.emote(f, "bang");
      f.tgt.set(-Math.sign(f.pos.x || 1) * B.x * 0.9, rnd(B.y0 + 0.4, B.y1), rnd(-2.2, 0));
    };
    f.vTour = (q, v) => ((v.dy = -0.7 * (1 - ease(q))), q > 0.4 && !v.cc && ((v.cc = 1), K.emote(f, "bang")));
    f.vTocD = 0.9;
    f.vToc = (q, v) => {
      v.dz = 0.1 * (bump(q, 0.05, 0.4) + bump(q, 0.45, 0.8));
      if (!v.o1 && q > 0.22) (v.o1 = 1), K.onde(f, [0.58, -0.02, 0], 0.6);
      if (!v.o2 && q > 0.62) (v.o2 = 1), K.onde(f, [0.58, -0.02, 0], 0.6);
    };
    f.vAdieu = (q) => ((clin = bump(q, 0, 0.5)), q > 0.6 && (file = 1.6));
    f.update = (dt) => {
      /* repos : grimaces à son reflet contre la vitre */
      if (K.sigPret(f, dt, 15, 26)) (f.mode = "sig"), f.tgt.set(rnd(-0.5, 0.5) * B.x, rnd(B.y0 + 0.6, B.y1 - 0.4), 2.3);
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (gri = 3.4), (f.pause = 3.4), (f.busy = 3.4);
      /* repas : vise le flocon le plus proche d'un autre animal */
      if (f.mange && !f.cible) {
        let best = null, bd = 1e9;
        const autres = Object.values(AQ3.anim).filter((a) => a !== f);
        for (const n of food) {
          if (n.wait > 0 || n.eat) continue;
          const d = autres.reduce((s, a) => Math.min(s, a.pos.distanceTo(n.p)), 9);
          if (d < bd) (bd = d), (best = n);
        }
        if (best && autres.length) f.cible = best;
      }
      f.spd = base * (file > 0 || f.cible ? 2.4 : 1);
      file = Math.max(0, file - dt);
      const dy = nage(K, f, dt, 2.4);
      let yawO = 0, rz = 0, mo = 0;
      if (gri > 0) {
        gri = Math.max(0, gri - dt);
        f.busy = gri;
        const q = 1 - gri / 3.4;
        f.yaw += (-Math.PI / 2 - f.yaw) * Math.min(1, dt * 3);
        yawO = 0.25 * Math.sin(q * TAU * 3) * bump(q, 0.1, 0.9);
        mo = Math.max(0, Math.sin(q * TAU * 4));
        U.uE.value = 0.08 * bump(q, 0.2, 0.8);
      }
      if (fan > 0) {
        fan = Math.max(0, fan - dt);
        const q = 1 - fan / 2.2;
        U.uE.value = 0.12 * bump(q, 0, 1);
        yawO = 0.2 * Math.sin(q * TAU * 2.5) * bump(q, 0.15, 0.95);
        rz = 0.15 * bump(q, 0, 1);
      } else if (gri <= 0) U.uE.value *= 0.9;
      if (f.vis && f.vis.ph === "lire") (imp += dt), (f.U.uA.value += 0.1 * Math.max(0, Math.sin(imp * 4))), (f.U.uT.value += dt * 6 * Math.max(0, Math.sin(imp * 4)));
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw + yawO, f.pitch + rz);
      mouth.scale.y = 0.012 + 0.014 * mo;
      ven.forEach((p, i) => ((p.rotation.z = 0.5 + 0.12 * Math.sin(K.G.value * 2 + i) + U.uE.value * 3), (p.rotation.x = (i ? -1 : 1) * 0.2)));
      K.blinkUpd(f, dt, 1);
      if (clin > 0.3) eyes[0].g.scale.y *= 0.12;
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 1.6, 0.8);
    return f;
  };

  /* =====================================================================================
     POISSON-CLOWN — ocellaris : orange vif, trois bandes blanches bordées de noir (tête, milieu bombé,
     queue), nageoires orange au bord noir puis blanc, formes arrondies. Il vit avec SON anémone (posée
     sur le sable avec lui). Repos : allers-retours dans l'anémone. Toucher : s'y cache, ressort la tête.
     Repas : attrape en zigzag joyeux. Visite : arrive en zigzag, se frotte contre la pointe de la carte,
     retourne se cacher dans l'anémone.
     ===================================================================================== */
  const clown = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.55)),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(1.0,0.56,0.12),vec3(0.98,0.42,0.04),smoothstep(0.3,0.9,ht));
float d1=abs(vP.x-0.28+0.5*(ht-0.5)*(ht-0.5));float d2=abs(vP.x+0.06-0.16*(1.0-abs(ht-0.5)*2.0)+0.1*ht);float d3=abs(vP.x+0.5);
float w1=0.055,w2=0.07,w3=0.035;
float blk=(1.0-smoothstep(w1+0.014,w1+0.022,d1))+(1.0-smoothstep(w2+0.014,w2+0.022,d2))+(1.0-smoothstep(w3+0.012,w3+0.02,d3));
float wht=(1.0-smoothstep(w1-0.004,w1+0.004,d1))+(1.0-smoothstep(w2-0.004,w2+0.004,d2))+(1.0-smoothstep(w3-0.004,w3+0.004,d3));
c=mix(c,vec3(0.08,0.05,0.04),clamp(blk,0.0,1.0)*0.9);c=mix(c,vec3(0.99,0.98,0.96),clamp(wht,0.0,1.0));
float sx=vP.x*28.0,sy=kAng*7.0+mod(floor(sx),2.0)*0.5;c*=1.0-0.05*(1.0-smoothstep(0.04,0.09,abs(length(vec2(fract(sx),fract(sy)-0.5))-0.5)))*(1.0-clamp(wht,0.0,1.0));
float chx=(vP.x-0.44)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.6,0.55),0.35*exp(-(chx*chx+chy*chy)));
c+=0.06*smoothstep(0.55,0.75,kAng)*(1.0-smoothstep(0.8,0.92,kAng));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.6, 0.55, 0.02, 0.3, 1.7, 1.4];
    const bodyG = P.bodyGeo(...G, 0.55, 80, 30), prof = P.profil(...G);
    /* nageoires : orange, bord noir puis fin liseré blanc */
    const bordure = (draw, o) =>
      finX(K, draw, {
        cs: [[0, "rgba(255,140,30,.97)"], [1, "rgba(255,120,20,.9)"]],
        ray: "rgba(200,80,0,.35)",
        rw: 2,
        ...o,
        pre: null,
        edge: "rgba(20,14,12,.95)",
        ew: 26,
      });
    const blanc = (tex, draw) => {
      const c = tex.image.getContext("2d");
      c.save();
      c.beginPath();
      draw(c);
      c.closePath();
      c.clip();
      c.lineWidth = 7;
      c.strokeStyle = "rgba(255,255,255,.95)";
      c.beginPath();
      draw(c);
      c.closePath();
      c.stroke();
      c.restore();
      tex.needsUpdate = !0;
      return tex;
    };
    const dorsC = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 90, 50, 30, 100, 40);
      g.bezierCurveTo(130, 60, 150, 90, 165, 70);
      g.bezierCurveTo(190, 30, 240, 60, 256, 200);
    };
    const analC = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 80, 80, 10, 150, 30);
      g.bezierCurveTo(220, 50, 250, 150, 256, 210);
    };
    const rondQ = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(180, 30, 40, 10, 14, 110);
      g.bezierCurveTo(2, 150, 30, 240, 110, 236);
      g.bezierCurveTo(190, 230, 230, 180, 256, 156);
    };
    const pecC = (g) => {
      g.moveTo(256, 90);
      g.bezierCurveTo(180, 20, 30, 40, 10, 128);
      g.bezierCurveTo(30, 230, 180, 236, 256, 166);
    };
    const pecT = blanc(bordure(pecC, { ax: 300, ay: 128, a0: 2.6, a1: 3.7 }), pecC);
    const FINS = [
      { tex: blanc(bordure(dorsC, { ax: 140, ay: 330, a0: -2.6, a1: -1.2 }), dorsC), geo: P.finCorps(prof, -0.56, 0.16, (u) => 0.2, 0), b: [0, 0], v: 1 },
      { tex: blanc(bordure(analC, { ax: 140, ay: 330, a0: -2.6, a1: -1.2 }), analC), geo: P.finCorps(prof, -0.48, -0.12, () => 0.18, 1), b: [0, 0], v: 1 },
      { tex: blanc(bordure(rondQ, { ax: 300, ay: 128, a0: 2.5, a1: 3.8 }), rondQ), geo: new T.PlaneGeometry(0.4, 0.44).translate(-0.7, 0, 0), b: [-0.52, 0] },
    ];
    [1, -1].forEach((sd) => {
      const geo = new T.PlaneGeometry(0.24, 0.16).translate(-0.12, 0, 0);
      geo.rotateZ(-0.5);
      geo.rotateY(sd * 0.7);
      geo.translate(0.24, -0.08, sd * 0.14);
      FINS.push({ tex: pecT, geo, b: [0.24, -0.08] });
      const g2 = new T.PlaneGeometry(0.18, 0.13).translate(-0.09, 0, 0);
      g2.rotateZ(-1.1);
      g2.rotateY(sd * 0.5);
      g2.translate(0.12, -0.24, sd * 0.07);
      FINS.push({ tex: pecT, geo: g2, b: [0.12, -0.24] });
    });
    /* anémone : colonne + tentacules à bout violet qui ondulent */
    const TEN_G = new T.CylinderGeometry(0.018, 0.026, 0.34, 6, 6).translate(0, 0.17, 0);
    const COL_G = new T.CylinderGeometry(0.2, 0.26, 0.16, 20).translate(0, 0.08, 0);
    const Ua = { uT: { value: 0 } };
    const tenM = new T.MeshToonMaterial({ color: 0xf2c6a8, gradientMap: K.GM });
    tenM.color.convertSRGBToLinear();
    shaderSimple(
      tenM,
      "anemone",
      "#include <color_fragment>\nfloat tip=smoothstep(0.22,0.33,vS.y);diffuseColor.rgb=mix(diffuseColor.rgb,pow(vec3(0.82,0.48,0.86),vec3(2.2)),tip);",
      Ua,
      "float ph=instanceMatrix[3].x*9.0+instanceMatrix[3].z*7.0;float k=position.y/0.34;transformed.x+=sin(uT*1.2+ph)*0.06*k*k;transformed.z+=cos(uT*0.9+ph)*0.05*k*k;",
    );
    const colM = toonM(K, 0xd99a86);
    return { P, BODY, bodyG, FINS, TEN_G, COL_G, tenM, colM, Ua };
  });
  E.clown = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = clown(K), U = UU(K), m = monter(K, R, U, "1.0,0.85,0.7");
    const g = m.g, eyes = [K.eye(1, 0.42, 0.07, 0.12), K.eye(-1, 0.42, 0.07, 0.12)];
    cercler(K, eyes, 0xf08a2a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xf07a40, 0.55, -0.04);
    /* son anémone */
    const an = new T.Group(), N = 46, ten = new T.InstancedMesh(R.TEN_G, R.tenM, N), mx = new T.Matrix4(), qq = new T.Quaternion();
    for (let i = 0; i < N; i++) {
      const r = 0.22 * Math.sqrt(Math.random()), a = Math.random() * TAU, tilt = r * 2.2;
      qq.setFromEuler(new T.Euler(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt));
      mx.compose(new V3(Math.cos(a) * r, 0.15, Math.sin(a) * r), qq, new V3(1, rnd(0.8, 1.2), 1));
      ten.setMatrixAt(i, mx);
    }
    an.add(new T.Mesh(R.COL_G, R.colM), ten);
    const home = new V3(rnd(-0.5, 0.5) * B.x, B.sy + 0.05, rnd(-1.6, -0.6));
    an.position.copy(home);
    an.scale.setScalar(1.25);
    K.SF.add(an);
    const nid = home.clone().add(new V3(0, 0.42, 0));
    const f = { g, U, eyes, spd: rnd(0.3, 0.38), emo: [0.3, 0.45], bouche: 0.3, avant: 0.58, bec: [0.57, -0.04, 0], ancH: 0.36 };
    K.hitOn(m.body, f);
    f.dispose = () => K.SF.remove(an);
    let va = 0, cache = 0, zz = 0, frot = 0, apres = 0;
    const versNid = () => ((f.mode = "sig"), f.tgt.copy(nid), (f.boost = 1));
    f.tap = () => ((cache = 5), (f.busy = 5), versNid(), K.emote(f, "bang"));
    f.repasFin = () => K.emote(f, "note");
    f.vTour = (q, v) => (v.dx = 0.12 * Math.sin(q * TAU * 2) * (1 - q));
    f.vLire = (k) => k % 4 === 1 && (frot = 1.2);
    f.vAdieu = (q) => q > 0.9 && (apres = 1);
    f.update = (dt) => {
      R.Ua.uT.value += dt;
      if (apres) (apres = 0), (cache = 4.5), (f.busy = 4.5), versNid();
      /* repos : allers-retours dans l'anémone */
      if (K.sigPret(f, dt, 14, 24)) versNid(), (va = 5);
      let sp = 0, dyH = 0;
      const pres = f.mode === "sig" && f.pos.distanceTo(nid) < 0.3;
      if (va > 0 && (pres || f.pause > 0)) {
        if (pres) (f.mode = null), (f.pause = va);
        va = Math.max(0, va - dt);
        const q = 1 - va / 5, a = Math.sin(q * TAU * 2);
        f.pos.lerp(nid.clone().add(new V3(0.3 * a, -0.18 + 0.05 * Math.sin(q * 30), 0.05 * Math.cos(q * TAU * 2))), 1 - Math.exp(-dt * 3));
        f.yaw += ((Math.cos(q * TAU * 2) > 0 ? 0 : Math.PI) - f.yaw) * Math.min(1, dt * 2.5);
        f.wig = 0.6;
      } else if (va > 0 && f.mode !== "sig") va = 0;
      if (cache > 0) {
        /* toucher (ou après une visite) : file se cacher, seule la tête dépasse */
        cache = Math.max(0, cache - dt);
        f.busy = cache;
        if (f.mode === "sig" && f.pos.distanceTo(nid) < 0.35) (f.mode = null), (f.pause = cache);
        if (f.mode !== "sig") {
          const q = Math.min(1, (5 - cache) / 5);
          f.pos.lerp(nid.clone().add(new V3(0, cache > 0.8 ? -0.3 : -0.1, 0.06)), 1 - Math.exp(-dt * 3));
          f.yaw += (-Math.PI / 2 - f.yaw) * Math.min(1, dt * 2);
          f.pitch = 0.45 * bump(q, 0, 1);
        }
        if (cache <= 0) (f.mode = null), K.pickT(f);
      }
      const dy = nage(K, f, dt, 2.4, 1.1);
      /* repas : zigzag joyeux */
      if (f.mange) (zz += dt * 9), (sp = 0.12 * Math.sin(zz));
      if (f.vis && f.vis.ph === "lire") (frot = Math.max(0, frot - dt)), (dyH = 0.08 * bump(1 - frot / 1.2, 0, 1)), (sp = 0.05 * Math.sin(frot * 14) * (frot > 0 ? 1 : 0));
      f.g.position.copy(f.pos);
      f.g.position.add(new V3(Math.sin(f.yaw) * sp, dyH, Math.cos(f.yaw) * sp));
      f.g.rotation.set(f.bank + sp * 1.5, f.yaw, f.pitch);
      mouth.scale.y = 0.012 + (f.mange ? 0.008 : 0);
      K.blinkUpd(f, dt, 1.05);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.56, 0.62), 1.5, 0.8);
    return f;
  };

  /* =====================================================================================
     MANDARIN — Synchiropus splendidus : corps orange parcouru de lignes turquoise sinueuses cernées de
     noir, visage jaune-vert aux traits bleus, première dorsale noire liserée de bleu, queue aux rayons
     orange bordée de bleu, grandes pectorales en éventail, ventrales bleues. Repos : plane au ras du sable
     en colibri. Toucher : ses motifs ondulent en vagues. Repas : se pose et picore le sable.
     Visite : vague de couleur au toc ; pectorales plus rapides aux mots longs ; redescend en planant.
     ===================================================================================== */
  const mandarin = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.8)),0.0001);float ht=kAng*0.5+0.5;
vec3 q3=vec3(vP.x*1.5,kAng*0.8,abs(vP.z)*0.8);q3.x+=0.25*sin(kAng*3.0+uW);
float n=fbm(q3*1.2+vec3(uSeed));float l=abs(fract(n*9.0+vP.x*1.2+uW*0.15)-0.5);
vec3 c=vec3(0.98,0.48,0.12);
vec3 face=vec3(0.7,0.9,0.25);float fz=smoothstep(0.26,0.4,vP.x)*(1.0-smoothstep(0.45,0.62,ht));c=mix(c,face,fz*0.85);
float bl=1.0-smoothstep(0.15,0.19,l);float ln=1.0-smoothstep(0.09,0.12,l);
c=mix(c,vec3(0.05,0.06,0.12),bl*0.85);c=mix(c,mix(vec3(0.1,0.55,0.95),vec3(0.2,0.8,0.85),fz+0.3*sin(vP.x*20.0)),ln);
c*=1.0+uL*0.25*sin(vP.x*30.0-uW*3.0);
float chx=(vP.x-0.44)/0.05,chy=(vP.y+0.04)/0.035;c=mix(c,vec3(1.0,0.6,0.5),0.3*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.62, 0.55, 0.12, 0.26, 1.8, 1.3];
    const bodyG = P.bodyGeo(...G, 0.8, 80, 32), prof = P.profil(...G);
    const lignesBleues = (n, col) => (g, w, h) => {
      g.strokeStyle = col || "rgba(40,150,255,.9)";
      g.lineWidth = 7;
      for (let i = 0; i < n; i++) {
        g.beginPath();
        const y = (i + 0.5) * (h / n);
        g.moveTo(0, y);
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 10 * Math.sin(x * 0.05 + i * 2));
        g.stroke();
      }
    };
    const fo = { cs: [[0, "rgba(255,110,30,.95)"], [1, "rgba(250,90,20,.85)"]], ray: "rgba(255,60,20,.6)", rw: 5, edge: "rgba(30,90,230,.95)", ew: 22 };
    const d1 = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 100, 40, 10, 120, 10);
      g.bezierCurveTo(200, 10, 250, 100, 256, 240);
    };
    const queueM = (g) => {
      g.moveTo(256, 96);
      g.bezierCurveTo(180, 20, 40, 10, 10, 90);
      g.bezierCurveTo(0, 140, 10, 200, 40, 240);
      g.bezierCurveTo(140, 250, 220, 200, 256, 160);
    };
    const FINS = [
      { tex: finX(K, d1, { cs: [[0, "rgba(20,20,30,.95)"], [1, "rgba(30,30,50,.9)"]], ray: "rgba(255,140,40,.6)", rw: 4, edge: "rgba(30,110,240,.95)", ew: 24, ax: 128, ay: 330, a0: -2.4, a1: -0.8, n: 6 }), geo: P.finCorps(prof, -0.02, 0.16, () => 0.2, 0), b: [0, 0], v: 1 },
      { tex: finX(K, d1, { ...fo, ax: 128, ay: 330, a0: -2.6, a1: -0.6, pre: lignesBleues(3) }), geo: P.finCorps(prof, -0.52, -0.08, () => 0.16, 0), b: [0, 0], v: 1 },
      { tex: finX(K, d1, { ...fo, ax: 128, ay: 330, a0: -2.6, a1: -0.6, pre: lignesBleues(2) }), geo: P.finCorps(prof, -0.52, -0.04, () => 0.14, 1), b: [0, 0], v: 1 },
      { tex: finX(K, queueM, { ...fo, ax: 300, ay: 128, a0: 2.45, a1: 3.85, n: 12 }), geo: new T.PlaneGeometry(0.5, 0.52).translate(-0.82, 0, 0), b: [-0.58, 0] },
    ];
    const pecM = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(170, 10, 20, 20, 8, 128);
      g.bezierCurveTo(20, 236, 170, 246, 256, 156);
    };
    const pecT = finX(K, pecM, { cs: [[0, "rgba(120,200,240,.55)"], [1, "rgba(60,140,220,.3)"]], ray: "rgba(30,60,140,.5)", rw: 2, edge: "rgba(30,90,220,.6)", ew: 10, ax: 300, ay: 128, a0: 2.5, a1: 3.8 });
    const PEC_G = new T.PlaneGeometry(0.3, 0.26).translate(-0.15, 0, 0);
    const venT = finX(K, pecM, { ...fo, cs: [[0, "rgba(30,90,230,.95)"], [1, "rgba(20,70,200,.9)"]], ray: "rgba(255,120,30,.9)", rw: 9, edge: "rgba(20,50,170,.95)", ew: 14, ax: 300, ay: 128, a0: 2.6, a1: 3.7, n: 5 });
    const VEN_G = new T.PlaneGeometry(0.2, 0.16).translate(-0.1, 0, 0).rotateZ(-1.2);
    return { P, BODY, bodyG, FINS, pecT, PEC_G, venT, VEN_G };
  });
  E.mandarin = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = mandarin(K), U = UU(K), m = monter(K, R, U, "0.5,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.36, 0.12, 0.17), K.eye(-1, 0.36, 0.12, 0.17)];
    cercler(K, eyes, 0xf07020);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0x7fc0ff, 0.55, -0.03);
    const pecs = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.16, -0.04, sd * 0.2);
      R.P.fin(p, U, { tex: R.pecT, geo: R.PEC_G, b: [0, 0] }, 0.16);
      return p;
    });
    [1, -1].forEach((sd) => {
      const p = pivot(K, g, 0.2, -0.2, sd * 0.08);
      R.P.fin(p, U, { tex: R.venT, geo: R.VEN_G, b: [0, 0] }, 0.2);
      p.rotation.y = sd * 0.5;
    });
    const f = { g, U, eyes, spd: rnd(0.2, 0.26), emo: [0.25, 0.5], bouche: 0.3, avant: 0.56, bec: [0.56, -0.03, 0] };
    K.hitOn(m.body, f);
    let col = 0, vag = 0, pic = 0, pk = 0, bat = 6, lent = 0;
    f.tap = () => {
      vag = 2.4;
      f.busy = 2.4;
    };
    f.repas = () => {
      pic = 1.6;
      f.pause = 1.6;
      pk = 0;
    };
    f.vToc = (q, v) => {
      v.dz = 0.13 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.57, -0.03, 0], 1.1, "rgba(80,190,255,.95)"), (vag = 1.6);
    };
    f.vLire = (k) => {
      const s = f.vis.sp[k - 1];
      bat = s && s.textContent.length > 6 ? 16 : 8;
    };
    f.vAdieu = (q, v) => ((v.dy = -0.4 * ease(q)), (lent = 1));
    f.update = (dt) => {
      /* repos : sur-place en colibri au ras du sable */
      if (K.sigPret(f, dt, 14, 24)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.7, B.x * 0.7), B.sy + 0.36, T.MathUtils.clamp(f.pos.z, -1.6, 0.6));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (col = 4), (f.pause = 4), (f.busy = 4);
      const dy = nage(K, f, dt, 1.8, 0.8);
      let hy = 0, nz = 0, rate = 5 + f.vel.length() * 10;
      if (col > 0) (col = Math.max(0, col - dt)), (f.busy = col), (hy = 0.04 * Math.sin(K.G.value * 3)), (rate = 18);
      if (vag > 0) (vag = Math.max(0, vag - dt)), (U.uL.value = bump(1 - vag / 2.4, 0, 1)), (U.uW.value += dt * 3);
      else U.uL.value *= 0.92;
      if (pic > 0) {
        /* picore le sable autour du flocon */
        pic = Math.max(0, pic - dt);
        const q = 1 - pic / 1.6, n = Math.floor(q * 3);
        nz = -0.5 * Math.abs(Math.sin(q * Math.PI * 3));
        if (n > pk && n <= 3) (pk = n), K.poussiere(f.g.localToWorld(new V3(0.6, -0.1, 0)), 3);
      }
      if (f.vis) rate = f.vis.ph === "lire" ? bat : f.vis.ph === "dep" ? 3 : rate;
      f.g.position.copy(f.pos);
      f.g.position.y += hy;
      f.g.rotation.set(f.bank, f.yaw, f.pitch + nz);
      pecs.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * (0.7 + 0.45 * Math.sin(K.G.value * rate))));
      mouth.scale.y = 0.012 + (pic > 0 ? 0.008 : 0);
      K.blinkUpd(f, dt, 1.05);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.56, 0.62), 1.4, 0.8);
    return f;
  };

  /* =====================================================================================
     HIPPOCAMPE — corps rouge orangé à anneaux, mouchetures claires, filaments doux le long du dos,
     petite couronne, museau en tube, queue enroulée en spirale, dorsale qui vibre. Il vit près de SON
     herbier. Repos : s'accroche à l'herbier avec sa queue et se balance. Toucher : danse en spirale.
     Repas : aspire avec son museau, petits sursauts. Visite : toc du museau ; sa queue s'enroule et se
     déroule au rythme des mots ; se déroule et remonte.
     ===================================================================================== */
  const hippo = memo((K) => {
    const { T } = K, V = (x, y) => new K.V3(x, y, 0);
    const curve = new T.CatmullRomCurve3([V(0.02, 0.56), V(-0.03, 0.42), V(0.05, 0.26), V(0.1, 0.06), V(0.04, -0.14), V(-0.04, -0.3), V(-0.06, -0.44), V(0.0, -0.56), V(0.09, -0.58), V(0.12, -0.5), V(0.07, -0.45), V(0.03, -0.49), V(0.05, -0.53)]);
    const rf = (t) => (t < 0.06 ? 0.06 + t * 1.2 : t < 0.36 ? 0.13 + 0.03 * Math.sin(((t - 0.06) / 0.3) * Math.PI) : 0.14 * Math.pow(Math.max(0, 1 - (t - 0.36) / 0.64), 1.2) + 0.012);
    const BODY_G = tubeVar(K, curve, 110, 20, rf);
    const U0 = { uC: { value: 0 } };
    const bm = new T.MeshToonMaterial({ gradientMap: K.GM });
    /* anneaux, mouchetures, ventre plus clair ; la queue (vU.x > 0.6) s'enroule selon uC */
    shaderSimple(
      bm,
      "hippo",
      `vec3 c=vec3(0.86,0.3,0.18);
float rg=1.0-smoothstep(0.08,0.2,abs(fract(vU.x*34.0)-0.5));c*=1.0-0.18*rg;
float bel=smoothstep(0.0,0.4,vS.x-0.02)*step(vU.x,0.45);c=mix(c,vec3(0.98,0.62,0.42),0.45*bel);
float sp=step(0.86,h3(floor(vS*vec3(70.0,70.0,70.0))));c=mix(c,vec3(1.0,0.86,0.76),0.7*sp);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      U0,
      "float tq=smoothstep(0.55,1.0,uv.x);vec2 ce=vec2(0.06,-0.5);vec2 d=transformed.xy-ce;float an=uC*tq*1.6;transformed.xy=ce+vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an))*(1.0+0.25*uC*tq);",
    );
    const HEAD_G = new T.SphereGeometry(0.11, 24, 16).scale(1.1, 0.95, 0.85);
    const SNOUT_G = tube(K, [[0.06, 0.57, 0], [0.16, 0.555, 0], [0.26, 0.54, 0]], 0.032);
    const TIP_G = new T.SphereGeometry(0.038, 14, 10);
    const SPIKE_G = new T.ConeGeometry(0.014, 0.06, 6).translate(0, 0.03, 0);
    /* filaments doux le long du dos et couronne */
    const sp = [], up = new K.V3(0, 1, 0), qq = new T.Quaternion();
    for (let i = 0; i <= 18; i++) {
      const t = 0.03 + i * 0.035, p = curve.getPointAt(t), tg = curve.getTangentAt(t), n = new K.V3(-tg.y, tg.x, 0).normalize();
      if (n.x > 0) n.negate();
      [-1, 1].forEach((sd) => {
        const dir = n.clone().add(new K.V3(0, 0, sd * 0.5)).normalize();
        qq.setFromUnitVectors(up, dir);
        sp.push(new T.Matrix4().compose(p.clone().addScaledVector(dir, rf(t) * 0.9), qq.clone(), new K.V3(1, 0.8 + (i % 3) * 0.25, 1)));
      });
    }
    /* couronne : chaque pointe part de la surface de la tête (ellipsoïde centre 0.03,0.57 ; rayons 0.121, 0.1045, 0.0935) */
    [[-0.35, 0.03], [0.0, 0.0], [0.3, -0.03], [-0.15, -0.05], [0.15, 0.05]].forEach(([ax, az]) => {
      const d = new K.V3(Math.sin(ax), Math.cos(ax), az * 6).normalize(), rx = 0.121, ry = 0.1045, rz = 0.0935;
      const pt = new K.V3(0.03 + d.x * rx * 0.9, 0.57 + d.y * ry * 0.9, d.z * rz * 0.9), nn = new K.V3(d.x / rx, d.y / ry, d.z / rz).normalize();
      qq.setFromUnitVectors(up, nn);
      sp.push(new T.Matrix4().compose(pt, qq.clone(), new K.V3(1.2, 1.3, 1.2)));
    });
    const spM = toonM(K, 0xf08060);
    const headM = toonM(K, 0xd64a2e);
    const dorsT = finX(K, P0(K).SH.pecto, { cs: [[0, "rgba(255,210,180,.6)"], [1, "rgba(255,170,140,.3)"]], ray: "rgba(220,90,60,.5)", rw: 2, ax: 300, ay: 128, a0: 2.6, a1: 3.7 });
    const DORS_G = new T.PlaneGeometry(0.18, 0.16).translate(-0.09, 0, 0);
    /* herbier */
    const BLADE_G = new T.PlaneGeometry(0.07, 1.1, 1, 12).translate(0, 0.55, 0);
    const Ug = { uT: { value: 0 } };
    const bladeM = new T.MeshToonMaterial({ color: 0x5aa86a, gradientMap: K.GM, side: T.DoubleSide });
    bladeM.color.convertSRGBToLinear();
    shaderSimple(bladeM, "herbier", "#include <color_fragment>\ndiffuseColor.rgb*=0.85+0.25*vU.y;", Ug, "float k=position.y/1.1;transformed.x+=sin(uT*0.8+position.z*9.0)*0.12*k*k;");
    return { BODY_G, bm, U0, HEAD_G, SNOUT_G, TIP_G, SPIKE_G, sp, spM, headM, dorsT, DORS_G, BLADE_G, bladeM, Ug, curve };
  });
  const P0 = (K) => poisson(K);
  E.hippo = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = hippo(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const body = new T.Mesh(R.BODY_G, R.bm), head = new T.Mesh(R.HEAD_G, R.headM);
    head.position.set(0.03, 0.57, 0);
    const snout = new T.Mesh(R.SNOUT_G, R.headM), tip = new T.Mesh(R.TIP_G, R.headM);
    tip.position.set(0.27, 0.54, 0);
    tip.scale.set(0.6, 1, 1);
    const spk = new T.InstancedMesh(R.SPIKE_G, R.spM, R.sp.length);
    R.sp.forEach((mx, i) => spk.setMatrixAt(i, mx));
    g.add(body, head, snout, tip, spk);
    const U = { uT: { value: 0 }, uA: { value: 0.02 }, uSeed: { value: 0 } };
    const dors = pivot(K, g, -0.08, 0.1, 0);
    P0(K).fin(dors, U, { tex: R.dorsT, geo: R.DORS_G, b: [0, 0] }, -0.08);
    dors.rotation.z = 2.2;
    const eyes = [K.eye(1, 0.06, 0.6, 0.085), K.eye(-1, 0.06, 0.6, 0.085)];
    eyes.forEach((e) => g.add(e.g));
    [1, -1].forEach((sd) => {
      const ck = new T.Mesh(K.CHEEK_G, K.CHEEK_M);
      ck.scale.set(0.03, 0.02, 0.01);
      ck.position.set(0.08, 0.54, sd * 0.085);
      g.add(ck);
    });
    /* son herbier, planté sur le sable */
    const hb = new T.Group(), home = new V3(rnd(-0.6, 0.6) * B.x, B.sy, rnd(-1.8, -0.8));
    [[-0.06, 0, -0.04, 0.95], [0.05, 0, 0.03, 1.1], [0.0, 0, 0.07, 0.85], [0.09, 0, -0.05, 0.75]].forEach(([x, y, z, s]) => {
      const b = new T.Mesh(R.BLADE_G, R.bladeM);
      b.position.set(x, y, z);
      b.scale.set(1, s, 1);
      b.rotation.y = rnd(0, TAU);
      hb.add(b);
    });
    hb.position.copy(home);
    K.SF.add(hb);
    const prise = home.clone().add(new V3(0.12, 0.55, 0.06));
    const f = { g, U, eyes, spd: rnd(0.16, 0.2), emo: [0.1, 0.85], bouche: 0.36, avant: 0.3, bec: [0.29, 0.54, 0], ancH: 0.5 };
    K.hitOn(body, f);
    K.hitOn(head, f);
    f.dispose = () => K.SF.remove(hb);
    let acc = 0, spi = 0, c0 = null, saut = 0, curl = 0, kick = 0, rise = 0, pr = prise, accD = 6;
    /* visite de la Forêt de varech (decors-peints-xp.js) : s'enroule autour d'une tige au point p pendant d secondes */
    f.accroche = (p, d = 8) => {
      pr = p.clone();
      accD = acc = d;
      f.mode = null;
      f.pause = f.busy = d;
    };
    f.tap = () => {
      spi = 3.2;
      f.busy = 3.2;
      f.pause = 3.2;
      c0 = f.pos.clone();
      K.emote(f, "note");
    };
    f.repas = () => {
      saut = 0.9;
      f.pause = 0.9;
      K.burst(f.g.localToWorld(new V3(0.3, 0.54, 0)), 2);
    };
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.3, 0.54, 0], 0.6);
    };
    f.vLire = () => (kick = 1);
    f.vAdieu = (q, v) => ((v.dy = 0.55 * ease(q)), (rise = q));
    f.update = (dt) => {
      R.Ug.uT.value += dt * 0.5;
      /* repos : s'accroche à l'herbier et se balance */
      if (K.sigPret(f, dt, 16, 28)) (f.mode = "sig"), f.tgt.copy(prise);
      if (f.mode === "sig" && f.pos.distanceTo(prise) < 0.25) (f.mode = null), (pr = prise), (accD = acc = 6), (f.pause = 6), (f.busy = 6);
      const dy = K.act(f, dt, 1.2);
      f.joy = Math.max(0, f.joy - dt * 0.6);
      let rz = 0.05 * Math.sin(K.G.value * 0.9), hop = 0, tc = 0.15;
      if (acc > 0) {
        acc = Math.max(0, acc - dt);
        f.busy = acc;
        f.pos.lerp(pr, 1 - Math.exp(-dt * 2));
        rz = 0.18 * Math.sin(K.G.value * 1.3) * bump(1 - acc / accD, 0, 1);
        tc = 0.9 * bump(1 - acc / accD, 0, 1);
      }
      if (spi > 0) {
        /* danse en spirale */
        spi = Math.max(0, spi - dt);
        const q = 1 - spi / 3.2, a = q * TAU * 1.5, r = 0.25 * Math.sin(Math.PI * q);
        f.pos.set(c0.x + Math.cos(a) * r, c0.y + 0.4 * Math.sin(Math.PI * q), c0.z + Math.sin(a) * r);
        f.yaw += dt * 3 * Math.sin(Math.PI * q);
      }
      if (saut > 0) (saut = Math.max(0, saut - dt)), (hop = 0.05 * Math.abs(Math.sin((1 - saut / 0.9) * Math.PI * 3)));
      if (f.vis) {
        kick = Math.max(0, kick - dt * 2);
        tc = f.vis.ph === "lire" ? 0.4 + 0.5 * kick : f.vis.ph === "dep" ? -0.5 * rise : tc;
      }
      curl += (tc - curl) * Math.min(1, dt * 4);
      R.U0.uC.value = curl;
      U.uT.value += dt * 14;
      f.g.position.copy(f.pos);
      f.g.position.y += hop + 0.03 * Math.sin(K.G.value * 1.6);
      f.g.rotation.set(0, f.yaw, rz + f.pitch * 0.3);
      dors.rotation.y = 0.3 * Math.sin(K.G.value * 22);
      K.blinkUpd(f, dt, 0.8);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.8, 0.88), 0.7, 0.5);
    return f;
  };

  /* =====================================================================================
     DISCUS — d'après photo : disque rond très aplati, fond blanc nacré parcouru de lignes rouges
     sinueuses, visage orangé, œil rouge, bord des nageoires rouge sombre liseré de bleu, petite queue
     orange. Repos : tourne lentement à plat comme une assiette. Toucher : s'incline pour regarder du grand
     œil, puis cœur. Repas : aspire au fond, tête en bas. Visite : se présente à plat contre la vitre comme
     un hublot ; ses lignes ondulent ; se redresse et part.
     ===================================================================================== */
  const discus = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.28)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
float w=vP.x*34.0+2.2*sin(kAng*5.5+vP.x*6.0)+1.2*sin(kAng*13.0-vP.x*9.0)+uW;
float rl=smoothstep(0.1,0.35,sin(w));
vec3 c=mix(vec3(0.97,0.96,0.95),vec3(0.82,0.1,0.14),rl);
float fz=smoothstep(0.22,0.34,vP.x);c=mix(c,mix(vec3(1.0,0.66,0.2),vec3(0.92,0.2,0.16),rl*0.7),fz);
float edge=smoothstep(0.78,0.95,abs(kAng));c=mix(c,vec3(0.7,0.08,0.12),edge*0.6);
c+=0.06*vec3(0.5,0.8,1.0)*(1.0-irs);
float chx=(vP.x-0.3)/0.04,chy=(vP.y+0.06)/0.03;c=mix(c,vec3(1.0,0.62,0.6),0.35*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.42, 0.42, -0.02, 0.4, 1.9, 1.8];
    const bodyG = P.bodyGeo(...G, 0.28, 80, 36), prof = P.profil(...G);
    const bord = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 120, 60, 30, 128, 26);
      g.bezierCurveTo(200, 30, 256, 140, 256, 256);
    };
    const fr = { cs: [[0, "rgba(200,30,40,.92)"], [1, "rgba(150,20,30,.85)"]], ray: "rgba(255,230,230,.45)", rw: 3, edge: "rgba(60,140,255,.9)", ew: 12, ax: 128, ay: 330, a0: -2.6, a1: -0.55, n: 14 };
    const qD = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(190, 40, 60, 30, 20, 90);
      g.bezierCurveTo(4, 128, 10, 170, 20, 180);
      g.bezierCurveTo(60, 230, 190, 220, 256, 156);
    };
    const FINS = [
      { tex: finX(K, bord, fr), geo: P.finCorps(prof, -0.44, 0.24, (u) => 0.13 * Math.sin(Math.PI * (0.15 + 0.85 * u)) + 0.03, 0), b: [0, 0], v: 1 },
      { tex: finX(K, bord, fr), geo: P.finCorps(prof, -0.44, 0.16, (u) => 0.12 * Math.sin(Math.PI * (0.15 + 0.85 * u)) + 0.03, 1), b: [0, 0], v: 1 },
      { tex: finX(K, qD, { cs: [[0, "rgba(255,130,40,.9)"], [1, "rgba(230,80,30,.6)"]], ray: "rgba(255,220,180,.4)", rw: 2, ax: 300, ay: 128, a0: 2.5, a1: 3.8 }), geo: new T.PlaneGeometry(0.26, 0.3).translate(-0.53, 0, 0), b: [-0.42, 0] },
      ...nageoires(K, P, { pal: ["rgba(255,220,200,.4)", "rgba(240,190,170,.15)", "rgba(255,255,255,.3)"], pec: [0.16, 0.1, 0.16, -0.06, 0.07] }),
    ];
    return { P, BODY, bodyG, FINS };
  });
  E.discus = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = discus(K), U = UU(K), m = monter(K, R, U, "1.0,0.9,0.9");
    const g = m.g, eyes = [K.eye(1, 0.3, 0.06, 0.06), K.eye(-1, 0.3, 0.06, 0.06)];
    cercler(K, eyes, 0xe03a2a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xf0a070, 0.42, -0.02);
    const f = { g, U, eyes, spd: rnd(0.2, 0.25), emo: [0.15, 0.6], bouche: 0.28, avant: 0.14, bec: [0.42, -0.02, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    let ass = 0, sp = 0, reg = 0, cul = 0, hub = 0;
    f.tap = () => {
      reg = 2.4;
      f.busy = 2.4;
      f.pause = 2.4;
    };
    f.repas = () => {
      cul = 1.6;
      f.pause = 1.6;
    };
    /* visite : se présente de flanc (à plat) contre la vitre */
    f.vTour = (q, v) => !v.fl && ((v.fl = 1), (v.ang = (v.ang > 0 ? 1 : -1) * (Math.PI / 2)));
    f.vToc = (q, v) => {
      v.dz = 0.12 * bump(q, 0.2, 0.75);
      if (!v.o1 && q > 0.46) (v.o1 = 1), K.onde(f, [0, 0, Math.cos(f.yaw) > 0 ? 0.12 : -0.12], 1.6);
    };
    f.vLire = () => (U.uW.value += 0.6);
    f.vAdieu = (q) => (hub = q);
    f.update = (dt) => {
      /* repos : à plat comme une assiette qui tourne */
      if (K.sigPret(f, dt, 16, 26)) (ass = 5.5), (f.pause = 5.5), (f.busy = 5.5);
      const dy = nage(K, f, dt, 1.4, 0.8);
      let bk = 0, pt = 0, spin = 0, oy = 0;
      if (ass > 0) {
        ass = Math.max(0, ass - dt);
        f.busy = ass;
        const q = 1 - ass / 5.5;
        bk = 1.35 * bump(q, 0, 1) ** 0.5;
        spin = TAU * ease(Math.min(1, Math.max(0, (q - 0.15) / 0.7)));
      }
      if (reg > 0) {
        reg = Math.max(0, reg - dt);
        const q = 1 - reg / 2.4;
        bk = 0.55 * bump(q, 0, 0.9);
        if (q > 0.6 && !f.rc) (f.rc = 1), K.emote(f, "heart");
        if (reg <= 0) f.rc = 0;
      }
      if (cul > 0) {
        /* tête en bas vers le fond */
        cul = Math.max(0, cul - dt);
        const q = 1 - cul / 1.6;
        pt = -1.1 * bump(q, 0, 1);
        oy = -0.12 * bump(q, 0, 1);
        if (q > 0.5 && !f.cp) (f.cp = 1), K.poussiere(f.g.localToWorld(new V3(0.44, 0, 0)), 4);
        if (cul <= 0) f.cp = 0;
      }
      if (f.vis && f.vis.ph === "lire") U.uW.value += dt * 0.6;
      if (f.vis && f.vis.ph === "dep") spin = -Math.PI / 2 * ease(hub);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank + bk, f.yaw + spin, f.pitch + pt);
      mouth.scale.y = 0.012 + (cul > 0 ? 0.01 : 0);
      K.blinkUpd(f, dt, 0.9);
      if (reg > 0) eyes.forEach((e) => e.g.scale.multiplyScalar(1 + 0.25 * bump(1 - reg / 2.4, 0.2, 0.9)));
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.72, 0.78), 1.1, 0.4);
    return f;
  };

  /* ---------- lot 5 ---------- */
  /* demi-lune « froissée » : bord libre festonné (bettas), base à droite (x = 256, y = 128) */
  const froisse = (amp, n, a0, a1, sy) => (g) => {
    g.moveTo(256, 128);
    for (let i = 0; i <= 90; i++) {
      const t = a0 + ((a1 - a0) * i) / 90, R = 236 * (1 + amp * Math.sin(t * n)) * (0.92 + 0.08 * Math.cos(t));
      g.lineTo(256 - R * Math.cos(t), 128 + R * Math.sin(t) * sy);
    }
    g.closePath();
  };
  /* voile collée (dorsale/anale) : base en bas sur toute la largeur, bord libre festonné en haut */
  const voileF = (amp, n) => (g) => {
    g.moveTo(256, 256);
    g.lineTo(0, 256);
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, y = 14 + 150 * Math.pow(u, 1.6) + amp * Math.sin(u * n * Math.PI);
      g.lineTo(u * 256, Math.min(250, y));
    }
  };

  /* =====================================================================================
     POISSON-LUNE — Mola mola d'après photos : grand disque gris argenté presque sans queue, bord arrière
     festonné (clavus), très hautes dorsale et anale en lames qui battent de côté, petite bouche ronde,
     petite pectorale, ouïe en fente, peau marbrée aux fines rides et reflet doré discret.
     Repos : se couche sur le côté sous les rayons pour « bronzer ». Toucher : brille comme une pleine lune.
     Repas : aspire lentement, bouche ronde en O. Visite : descend comme une lune, toc du ventre ;
     halo qui éclaire la carte ; remonte lentement.
     ===================================================================================== */
  const lune = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.42)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.86,0.87,0.88),vec3(0.55,0.58,0.62),smoothstep(0.35,0.9,ht));
float mb=fbm(vP*vec3(5.0,5.0,5.0)+vec3(uSeed));c*=0.9+0.2*mb;
float rid=abs(sin(vP.x*60.0+fbm(vP*8.0)*6.0+kAng*8.0));c*=1.0-0.05*(1.0-smoothstep(0.0,0.15,rid))*(1.0-smoothstep(0.2,0.45,vP.x));
float pa=smoothstep(0.62,0.7,fbm(vP*vec3(9.0,9.0,9.0)+vec3(3.0)));c=mix(c,vec3(0.93,0.93,0.92),0.4*pa);
c+=vec3(0.18,0.13,0.02)*smoothstep(0.55,0.75,kAng)*(1.0-smoothstep(0.8,0.95,kAng))*(0.5+0.5*irs);
float gi=exp(-pow((vP.x-0.2)/0.025,2.0)-pow((vP.y-0.02)/0.06,2.0));c=mix(c,vec3(0.25,0.24,0.26),0.85*gi);
c=mix(c,c*1.12+vec3(0.12,0.1,0.04),uL);
float chx=(vP.x-0.36)/0.05,chy=(vP.y+0.08)/0.035;c=mix(c,vec3(1.0,0.72,0.7),0.35*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.5, -0.12, 0.44, 1.8, 3.2];
    const bodyG = P.bodyGeo(...G, 0.42, 80, 36), prof = P.profil(...G);
    const gris = { cs: [[0, "rgba(160,166,174,.95)"], [1, "rgba(110,116,126,.92)"]], ray: "rgba(70,74,84,.35)", rw: 2, ax: 128, ay: 360, a0: -2.3, a1: -0.85, n: 12, edge: "rgba(60,62,70,.55)", ew: 14 };
    /* lame : base en bas, pointe haute penchée vers l'arrière */
    const lame = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(0, 140, 10, 40, 40, 6);
      g.bezierCurveTo(120, 30, 220, 150, 256, 256);
    };
    const clavus = (g) => {
      g.moveTo(256, 8);
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, a = -1.35 + 2.7 * t, R = 130 + 12 * Math.sin(t * Math.PI * 9);
        g.lineTo(200 - Math.cos(a) * R * 0.8, 128 + Math.sin(a) * 122);
      }
      g.lineTo(256, 248);
    };
    const FINS = [
      { tex: finX(K, lame, gris), geo: P.finCorps(prof, -0.4, -0.12, (u) => 0.62 * (0.45 + 0.55 * (1 - u)), 0), b: [0, 0], v: 1 },
      { tex: finX(K, lame, gris), geo: P.finCorps(prof, -0.4, -0.12, (u) => 0.58 * (0.45 + 0.55 * (1 - u)), 1), b: [0, 0], v: 1 },
      FP(K, finX(K, clavus, { ...gris, ax: 300, ay: 128, a0: 2.3, a1: 4.0, n: 16 }), 0.36, 0.86, -0.56, 0, [-0.44, 0]),
      ...nageoires(K, P, { pal: ["rgba(150,156,166,.9)", "rgba(110,116,126,.6)", "rgba(80,84,94,.4)"], pec: [0.16, 0.11, 0.17, 0.0, 0.17] }),
    ];
    const SUN_G = new T.PlaneGeometry(0.9, 2.6).translate(0, 1.3, 0);
    return { P, BODY, bodyG, FINS, SUN_G };
  });
  E.lune = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = lune(K), U = UU(K), m = monter(K, R, U, "0.85,0.92,1.0");
    const g = m.g, eyes = [K.eye(1, 0.33, 0.08, 0.15), K.eye(-1, 0.33, 0.08, 0.15)];
    cercler(K, eyes, 0xc9cfd6);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xe8a4a0, 0.5, -0.06);
    /* dorsale et anale battent de côté (nage du poisson-lune) */
    const lames = [m.fins[0], m.fins[1]];
    const halo = K.lueur("#fff1c2");
    halo.scale.setScalar(2.2);
    g.add(halo);
    const f = { g, U, eyes, spd: rnd(0.16, 0.2), emo: [0.1, 0.7], bouche: 0.42, avant: 0.5, bec: [0.5, -0.06, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    let bron = 0, pl = 0, aspire = 0, montee = 0, lit = 0;
    f.tap = () => {
      pl = 2.6;
      f.busy = 2.6;
      K.emote(f, "star");
    };
    f.repas = () => (aspire = 1.6);
    f.vTour = (q, v) => (v.dy = 0.7 * (1 - ease(q)));
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.7);
      f.ventre = 0.35 * bump(q, 0.05, 0.95);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.12, -0.3, 0.16], 1.3, "rgba(255,240,190,.9)");
    };
    f.vLire = (k) => k === 1 && f.vis.el && (f.vis.el.style.boxShadow = "0 0 30px 6px rgba(255,236,180,.4)");
    f.vAdieu = (q, v) => ((v.dy = 0.5 * ease(q)), (montee = q));
    f.update = (dt) => {
      /* repos : sur le côté, sous un rayon, près de la surface */
      if (K.sigPret(f, dt, 18, 30)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.6, B.x * 0.6), B.y1 - 0.1, T.MathUtils.clamp(f.pos.z, -1.6, 0.4));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (bron = 6), (f.pause = 6), (f.busy = 6);
      /* repas : la petite bouche en O aspire lentement */
      if (f.mange && !f.vis) {
        const mw = f.g.localToWorld(new V3(0.55, -0.06, 0));
        for (const n of food) if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(mw) < 0.55) n.p.lerp(mw, 1 - Math.exp(-dt * 0.8));
      }
      const dy = nage(K, f, dt, 1.1, 0.6);
      let bk = 0;
      if (bron > 0) (bron = Math.max(0, bron - dt)), (f.busy = bron), (bk = 1.25 * bump(1 - bron / 6, 0, 1) ** 0.4), (lit = Math.max(lit, 0.5 * bk));
      if (pl > 0) (pl = Math.max(0, pl - dt)), (lit = Math.max(lit, bump(1 - pl / 2.6, 0, 1)));
      if (f.vis) lit = Math.max(lit, f.vis.ph === "lire" ? 0.6 : f.vis.ph === "dep" ? 0.6 * (1 - montee) : 0);
      U.uL.value = lit;
      halo.material.opacity = 0.55 * lit;
      lit = Math.max(0, lit - dt * 0.8);
      const fl = Math.sin(K.G.value * 1.6) * 0.18;
      lames[0].rotation.x = fl;
      lames[1].rotation.x = -fl;
      let mo = 0;
      if (aspire > 0) (aspire = Math.max(0, aspire - dt)), (mo = bump(1 - aspire / 1.6, 0, 1));
      if (f.mange) mo = Math.max(mo, 0.6);
      mouth.scale.set(0.016 + 0.01 * mo, 0.012 + 0.03 * mo, 0.035 + 0.012 * mo);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.5 + bk + (f.vis && f.vis.ph === "toc" ? f.ventre || 0 : 0), f.yaw, f.pitch * 0.5);
      K.blinkUpd(f, dt, 0.8);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.82, 0.9), 1.4, 1.2);
    return f;
  };

  /* =====================================================================================
     BETTA ROYAL — combattant demi-lune bleu roi d'après photo : corps bleu nuit à écailles métalliques
     turquoise cernées de sombre, ouïe rouge, immenses dorsale, anale et caudale (plus d'un demi-cercle)
     bleues aux rayons sombres serrés et au bord froissé, longs rubans ventraux. Repos : halte « trône »,
     voiles déployées. Toucher : pirouette lente, cercle de paillettes. Repas : attend que le flocon vienne
     à sa bouche. Visite : ses voiles frôlent la vitre ; menton levé ; cape qui ondule au départ.
     ===================================================================================== */
  const royal = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.55)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.1,0.22,0.6),vec3(0.05,0.1,0.38),smoothstep(0.4,0.9,ht));
float sx=vP.x*24.0,sy=kAng*6.0+mod(floor(sx),2.0)*0.5;vec2 sf=vec2(fract(sx),fract(sy)-0.5);
float arc=1.0-smoothstep(0.05,0.12,abs(length(sf)-0.5));float ins=1.0-smoothstep(0.12,0.46,length(sf-vec2(0.15,0.0)));
float zone=smoothstep(-0.62,-0.42,vP.x)*(1.0-smoothstep(0.22,0.32,vP.x));
vec3 met=mix(vec3(0.15,0.55,0.95),vec3(0.35,0.95,1.0),irs);
c=mix(c,met,0.75*ins*zone);c*=1.0-0.45*arc*zone;
float gl=step(0.8,h3(floor(vec3(vP.x*110.0,kAng*34.0,sign(vP.z)))));c+=0.25*gl*zone*(0.5+0.5*sin(uT*1.1+vP.x*40.0));
float gd=abs(length(vec2(vP.x-0.4,vP.y*1.1))-0.13);c=mix(c,vec3(0.55,0.08,0.12),0.6*(1.0-smoothstep(0.006,0.016,gd))*step(vP.x,0.32)*(1.0-smoothstep(0.08,0.16,abs(vP.y))));
c+=uL*0.25*vec3(0.4,0.7,1.0);
float chx=(vP.x-0.45)/0.05,chy=(vP.y+0.05)/0.035;c=mix(c,vec3(0.8,0.5,0.8),0.3*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.62, 0.56, -0.04, 0.21, 1.6, 1.4];
    const bodyG = P.bodyGeo(...G, 0.55, 80, 30), prof = P.profil(...G);
    /* voiles : bleu profond, rayons sombres serrés, traits turquoise, pointes plus sombres */
    const vb = (o) => ({
      cs: [[0, "rgba(40,110,235,.97)"], [0.6, "rgba(25,75,205,.94)"], [1, "rgba(14,40,150,.9)"]],
      ray: "rgba(8,20,80,.55)",
      rw: 2,
      n: 34,
      edge: "rgba(10,24,96,.6)",
      ew: 10,
      pre: (g, w, h) => {
        g.strokeStyle = "rgba(120,220,255,.35)";
        g.lineWidth = 3;
        for (let i = 0; i < 14; i++) {
          const a = o.a0 + (o.a1 - o.a0) * Math.random();
          g.beginPath();
          g.moveTo(o.ax + Math.cos(a) * 60, o.ay + Math.sin(a) * 60);
          g.lineTo(o.ax + Math.cos(a) * 230, o.ay + Math.sin(a) * 230);
          g.stroke();
        }
      },
      ...o,
    });
    const caud = froisse(0.035, 26, -1.78, 1.78, 0.54);
    const FINS = [
      FP(K, finX(K, caud, vb({ ax: 300, ay: 128, a0: 2.1, a1: 4.2 })), 0.98, 1.08, -1.04, 0, [-0.55, 0]),
      { tex: finX(K, voileF(10, 9), vb({ ax: 230, ay: 340, a0: -2.8, a1: -1.4 })), geo: P.finCorps(prof, -0.66, 0.06, (u) => 0.1 + 0.48 * Math.pow(1 - u, 0.6), 0), b: [0, 0], v: 1 },
      { tex: finX(K, voileF(10, 9), vb({ ax: 230, ay: 340, a0: -2.8, a1: -1.4 })), geo: P.finCorps(prof, -0.66, 0.18, (u) => 0.1 + 0.55 * Math.pow(1 - u, 0.5), 1), b: [0, 0], v: 1 },
      ...nageoires(K, P, { pal: ["rgba(80,150,240,.5)", "rgba(40,100,220,.25)", "rgba(180,220,255,.35)"], pec: [0.16, 0.1, 0.24, -0.08, 0.1] }),
    ];
    const RUB_G = new T.PlaneGeometry(0.05, 0.44).translate(0, -0.22, 0);
    const rubM = new T.MeshToonMaterial({
      map: K.tex(16, 128, (g, w, h) => {
        const r = g.createLinearGradient(0, 0, 0, h);
        r.addColorStop(0, "rgba(30,90,220,.95)");
        r.addColorStop(1, "rgba(120,200,255,.95)");
        g.fillStyle = r;
        g.beginPath();
        g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
        g.fill();
      }),
      gradientMap: K.GM,
      transparent: !0,
      depthWrite: !1,
      side: T.DoubleSide,
    });
    return { P, BODY, bodyG, FINS, RUB_G, rubM };
  });
  E.royal = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = royal(K), U = { ...UU(K), uE: { value: 0 } }, m = monter(K, R, U, "0.6,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.4, 0.05, 0.095), K.eye(-1, 0.4, 0.05, 0.095)];
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0x7a3a6a, 0.55, 0.005);
    const rub = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.16, -0.16, sd * 0.05);
      p.add(new T.Mesh(R.RUB_G, R.rubM));
      return p;
    });
    const pail = bulles(K);
    const base = rnd(0.2, 0.25);
    const f = { g, U, eyes, spd: base, emo: [0.3, 0.6], bouche: 0.3, avant: 0.58, bec: [0.57, 0.0, 0] };
    K.hitOn(m.body, f);
    f.dispose = () => pail.vider();
    let trone = 0, pir = 0, fier = 0, cape = 0, frole = 0;
    f.tap = () => {
      pir = 2.8;
      f.busy = 2.8;
      f.pause = 2.8;
    };
    f.repasFin = () => K.emote(f, "heart");
    f.vToc = (q, v) => {
      v.dz = 0.08 * bump(q, 0.1, 0.9);
      v.dx = 0.25 * (q - 0.5) * bump(q, 0, 1);
      [0.25, 0.45, 0.65].forEach((t, i) => !v["o" + i] && q > t && ((v["o" + i] = 1), K.onde(f, [-0.5 - i * 0.12, 0.1 - i * 0.1, 0], 0.7)));
    };
    f.vAdieu = (q) => (cape = q);
    f.update = (dt) => {
      /* repos : halte « trône » */
      if (K.sigPret(f, dt, 16, 26)) (trone = 4.5), (f.pause = 4.5), (f.busy = 4.5);
      /* repas : bouge à peine, le flocon vient jusqu'à sa bouche */
      if (f.mange && !f.vis) {
        const mw = f.g.localToWorld(new V3(0.6, 0, 0));
        let nb = null, nd = 9;
        for (const n of food) if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(mw) < nd) (nd = n.p.distanceTo(mw)), (nb = n);
        if (nb) nb.p.lerp(mw, 1 - Math.exp(-dt * 0.5));
      }
      f.spd = f.mange ? 0.05 : base;
      const dy = nage(K, f, dt, 1.4, 0.6);
      let spin = 0, pit = 0;
      if (trone > 0) (trone = Math.max(0, trone - dt)), (f.busy = trone), (fier = bump(1 - trone / 4.5, 0, 1));
      else fier *= 0.9;
      if (pir > 0) {
        pir = Math.max(0, pir - dt);
        const q = 1 - pir / 2.8;
        spin = TAU * ease(q);
        if (Math.random() < dt * 14) {
          const a = q * TAU * 2;
          pail.add(f.g.position.clone().add(new V3(Math.cos(a) * 0.45, 0.05 * Math.sin(a * 3), Math.sin(a) * 0.45)), 0.04, 1.2, 0.05);
        }
      }
      if (f.vis && f.vis.ph === "lire") fier = Math.max(fier, 1);
      pit = 0.18 * fier;
      U.uE.value = 0.08 * fier;
      U.uL.value = pir > 0 ? bump(1 - pir / 2.8, 0, 1) : 0;
      if (cape > 0 && f.vis && f.vis.ph === "dep") f.wig = 0.8;
      else if (!f.vis) cape = 0;
      pail.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw + spin, f.pitch + pit);
      mouth.scale.y = 0.012 + (f.mange ? 0.006 : 0);
      rub.forEach((p, i) => ((p.rotation.z = 0.35 + 0.12 * Math.sin(K.G.value * 1.3 + i)), (p.rotation.x = (i ? -1 : 1) * 0.12)));
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.66, 0.72), 2, 1.1);
    return f;
  };

  /* =====================================================================================
     POISSON GARDIEN DE BUT — d'après son dessin : poisson doré à écailles, bande de chandail marine et
     blanche, casque blanc à rayure bleue avec grille, grosse mitaine de cuir, bâton de gardien.
     Repos : arrêts imaginaires en papillon. Toucher : attrape une bulle dans sa mitaine.
     Repas : attrape le flocon à la mitaine puis le mange. Visite : deux coups de bâton sur la vitre ;
     accroupi en position ; lève la mitaine.
     ===================================================================================== */
  const gardien = memo((K) => {
    const P = poisson(K), { T, TAU } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.6)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.9,0.55),vec3(0.96,0.7,0.16),smoothstep(0.3,0.8,ht));
float sx=vP.x*22.0,sy=kAng*6.0+mod(floor(sx),2.0)*0.5;vec2 sf=vec2(fract(sx),fract(sy)-0.5);
float arc=1.0-smoothstep(0.04,0.1,abs(length(sf)-0.5));float zone=smoothstep(-0.58,-0.4,vP.x)*(1.0-smoothstep(0.2,0.3,vP.x));
c*=1.0-0.16*arc*zone;c+=0.08*arc*zone*smoothstep(0.4,0.8,ht);
float s1=1.0-smoothstep(0.025,0.033,abs(vP.x+0.12)),s2=1.0-smoothstep(0.02,0.028,abs(vP.x+0.055)),s3=1.0-smoothstep(0.025,0.033,abs(vP.x+0.0));
c=mix(c,vec3(0.1,0.16,0.4),max(s1,s3));c=mix(c,vec3(0.97,0.96,0.93),s2);
float chx=(vP.x-0.44)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.62,0.55),0.4*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.62, 0.56, 0.0, 0.28, 1.7, 1.4];
    const bodyG = P.bodyGeo(...G, 0.6, 80, 30), prof = P.profil(...G);
    const pal = ["rgba(255,214,90,.92)", "rgba(240,170,40,.55)", "rgba(200,130,20,.45)"];
    const FINS = nageoires(K, P, { pal, prof, queue: [0.5, 0.56, -0.56], dors: [0.4, 0.2, -0.16, 0.3], anal: [0.26, 0.14, -0.26, -0.26], pec: [0.2, 0.12, 0.24, -0.08, 0.14] });
    /* casque : coque blanche à rayure bleue + grille */
    const casT = K.tex(64, 64, (g, w, h) => {
      g.fillStyle = "#f6f5f1";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#2c4fa8";
      g.fillRect(w * 0.44, 0, w * 0.12, h);
    });
    const CAS_G = new T.SphereGeometry(0.2, 24, 14, 0, TAU, 0, Math.PI * 0.55);
    const GRI_G = new T.SphereGeometry(0.205, 8, 6, Math.PI - 0.95, 1.9, Math.PI * 0.3, Math.PI * 0.42);
    const casM = new T.MeshToonMaterial({ map: casT, gradientMap: K.GM });
    const griM = new T.MeshBasicMaterial({ color: 0x7a808c, wireframe: !0 });
    /* mitaine (gant attrape-rondelle) */
    const MIT_G = new T.SphereGeometry(0.1, 18, 12, 0, TAU, 0, Math.PI * 0.6).scale(1, 0.7, 1);
    const BORD_G = new T.TorusGeometry(0.094, 0.016, 8, 24).rotateX(Math.PI / 2).translate(0, 0.02, 0);
    const mitM = toonM(K, 0xb4732e), bordM = toonM(K, 0x5a3416);
    /* bâton de gardien : manche, palette élargie, lame noire */
    const MAN_G = new T.CylinderGeometry(0.012, 0.012, 0.36, 8).translate(0, -0.18, 0);
    const PAL_G = new T.BoxGeometry(0.03, 0.16, 0.022).translate(0, -0.42, 0);
    const LAM_G = new T.BoxGeometry(0.22, 0.045, 0.024).translate(0.1, -0.52, 0);
    const bois = toonM(K, 0xb5824f), noir = toonM(K, 0x1d1e24);
    return { P, BODY, bodyG, FINS, CAS_G, GRI_G, casM, griM, MIT_G, BORD_G, mitM, bordM, MAN_G, PAL_G, LAM_G, bois, noir };
  });
  E.gardien = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = gardien(K), U = UU(K), m = monter(K, R, U, "1.0,0.95,0.8");
    const g = m.g, eyes = [K.eye(1, 0.42, 0.05, 0.12), K.eye(-1, 0.42, 0.05, 0.12)];
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xd88a70, 0.555, -0.04);
    const cas = new T.Group();
    cas.position.set(0.36, 0.04, 0);
    cas.rotation.z = -0.28;
    cas.add(new T.Mesh(R.CAS_G, R.casM));
    const gri = new T.Mesh(R.GRI_G, R.griM);
    gri.rotation.z = 0.28;
    cas.add(gri);
    g.add(cas);
    const mit = pivot(K, g, 0.1, -0.16, 0.2);
    const mg = new T.Group();
    mg.position.set(0.05, -0.08, 0.06);
    mg.rotation.set(Math.PI / 2, 0, 0);
    mg.add(new T.Mesh(R.MIT_G, R.mitM), new T.Mesh(R.BORD_G, R.bordM));
    mit.add(mg);
    const baton = pivot(K, g, 0.16, -0.12, -0.2);
    baton.add(new T.Mesh(R.MAN_G, R.bois), new T.Mesh(R.PAL_G, R.bois), new T.Mesh(R.LAM_G, R.noir));
    const bul = bulles(K);
    const f = { g, U, eyes, spd: rnd(0.26, 0.32), emo: [0.3, 0.55], bouche: 0.32, avant: 0.62, bec: [0.57, -0.04, 0], ancH: 0.6 };
    K.hitOn(m.body, f);
    f.dispose = () => bul.vider();
    let pap = 0, att = 0, sais = 0, toc = 0, leve = 0;
    f.tap = () => {
      att = 1.8;
      f.busy = 1.8;
      f.pause = 1.8;
      bul.add(f.g.localToWorld(new V3(0.5, 0.5, 0.5)), 0.07, 0.9, -0.3);
    };
    f.repas = () => ((sais = 1.4), (f.pause = 1.4));
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.08, 0.42) + bump(q, 0.5, 0.84);
      if (!v.o1 && q > 0.26) (v.o1 = 1), K.onde(f, [0.72, -0.4, -0.2], 0.7);
      if (!v.o2 && q > 0.68) (v.o2 = 1), K.onde(f, [0.72, -0.4, -0.2], 0.7);
    };
    f.vAdieu = (q) => (leve = bump(q, 0, 0.9));
    f.update = (dt) => {
      /* repos : arrêts en papillon */
      if (K.sigPret(f, dt, 14, 24)) (pap = 3), (f.pause = 3), (f.busy = 3);
      const dy = nage(K, f, dt, 2);
      let mz = 0.25 + 0.08 * Math.sin(K.G.value * 1.2), mx = 0, bz = 0.15 + 0.05 * Math.sin(K.G.value * 1.2 + 1), oy = 0, pt = 0, mo = 0;
      if (pap > 0) {
        pap = Math.max(0, pap - dt);
        f.busy = pap;
        const q = 1 - pap / 3, s = bump(q, 0.05, 0.45) + bump(q, 0.55, 0.95);
        oy = -0.1 * s;
        mz = 0.25 + 1.0 * bump(q, 0.05, 0.45);
        bz = 0.15 + 0.9 * bump(q, 0.55, 0.95);
        mx = 0.5 * s;
      }
      if (att > 0) {
        att = Math.max(0, att - dt);
        const q = 1 - att / 1.8;
        mz = 0.25 + 1.4 * bump(q, 0.1, 0.9);
        if (q > 0.45 && !f.at) (f.at = 1), bul.vider(), K.burst(mit.localToWorld(new V3(0.1, -0.05, 0.1)), 4), K.emote(f, "star");
        if (att <= 0) f.at = 0;
      }
      if (sais > 0) {
        /* la mitaine saisit le flocon et le porte à la bouche */
        sais = Math.max(0, sais - dt);
        const q = 1 - sais / 1.4;
        mz = 0.25 + 1.2 * bump(q, 0, 0.5) + 0.6 * bump(q, 0.45, 0.85);
        mx = -0.6 * bump(q, 0.45, 0.85);
        mo = bump(q, 0.55, 1);
      }
      if (f.vis) {
        if (f.vis.ph === "toc") bz = 0.15 - 0.9 * toc;
        else if (f.vis.ph === "lire") (oy = -0.05), (pt = -0.12), (mz = 0.7);
        else if (f.vis.ph === "dep") mz = 0.25 + 2.2 * leve;
      }
      bul.upd(dt);
      mit.rotation.set(mx, 0, mz);
      baton.rotation.set(0, 0, bz);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank * 0.8, f.yaw, f.pitch + pt);
      mouth.scale.y = 0.012 + 0.012 * mo;
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.7, 0.76), 1.8, 0.9);
    return f;
  };

  /* =====================================================================================
     LUMIGNON ÉTOILÉ — d'après son dessin : petit poisson rond et duveteux blanc lavande, joues roses,
     sourire, queue en croissant de lune, petits croissants peints, étoiles dorées sur le corps, étoile
     lumineuse au bout d'une tige sur la tête, halo doux. Repos : ses étoiles s'allument une à une
     (constellation). Toucher : file en étoile filante. Repas : ses étoiles brillent en vague.
     Visite : le toc laisse des étoiles sur la vitre ; une étoile s'allume par mot ; il s'éteint et s'éloigne.
     ===================================================================================== */
  const lumignon = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.9)),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(0.99,0.98,1.0),vec3(0.86,0.82,0.98),smoothstep(0.3,0.95,ht));
float fu=fbm(vP*vec3(14.0,14.0,14.0));c*=0.97+0.06*fu;
vec2 q=vec2(vP.x*9.0,kAng*3.5);vec2 qi=floor(q);vec2 qf=fract(q)-0.5;float hs=h3(vec3(qi,9.0));
float st=0.0;if(hs>0.45){vec2 a=abs(qf)*vec2(1.0,1.0);float r=max(a.x,a.y)*0.6+min(a.x,a.y)*1.4;st=1.0-smoothstep(0.08,0.12,r);}
float lit=max(step(hs,uC),exp(-pow((vP.x-uW)*7.0,2.0)));
vec3 gold=vec3(1.0,0.82,0.3);c=mix(c,gold*(1.0+1.2*lit),st*(0.55+0.45*lit));
float cr=abs(length(vec2(vP.x+0.05,vP.y-0.05)-vec2(0.0,0.0))-0.12);float crm=(1.0-smoothstep(0.006,0.014,cr))*step(0.0,vP.x+0.08)*step(vP.y,0.08)*step(0.0,abs(vP.z)-0.1);
c=mix(c,vec3(0.72,0.64,0.95),0.6*crm);
c+=vec3(0.15,0.12,0.25)*uL;
float chx=(vP.x-0.34)/0.06,chy=(vP.y+0.08)/0.045;c=mix(c,vec3(1.0,0.6,0.72),0.55*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.46, 0.48, 0.0, 0.4, 1.9, 1.7];
    const bodyG = P.bodyGeo(...G, 0.9, 70, 36), prof = P.profil(...G);
    const lav = ["rgba(214,200,250,.95)", "rgba(180,160,240,.7)", "rgba(150,130,220,.35)"];
    const croissant = (g) => {
      g.moveTo(256, 96);
      g.bezierCurveTo(160, 40, 60, -10, 10, 30);
      g.bezierCurveTo(90, 80, 110, 176, 10, 226);
      g.bezierCurveTo(60, 266, 160, 216, 256, 160);
    };
    const FINS = nageoires(K, P, { pal: lav, prof, queue: [0.44, 0.56, -0.42], queueSh: croissant, dors: [0.22, 0.14, -0.12, 0.4], anal: [0.18, 0.12, -0.14, -0.38], pec: [0.18, 0.12, 0.16, -0.1, 0.3] });
    /* étoile du leurre (extrudée) et tige */
    const sh = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.032 : 0.07;
      i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r);
    }
    const STAR_G = new T.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: !0, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }).translate(0, 0, -0.011);
    const starM = new T.MeshBasicMaterial({ color: 0xffd65a });
    starM.color.convertSRGBToLinear();
    const TIGE_G = tube(K, [[0, 0, 0], [0.02, 0.12, 0], [0.1, 0.2, 0], [0.2, 0.2, 0]], 0.008);
    const tigeM = toonM(K, 0xb8a8ec);
    const lipM = toonM(K, 0xff8fa8);
    return { P, BODY, bodyG, FINS, STAR_G, starM, TIGE_G, tigeM, lipM };
  });
  E.lumignon = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = lumignon(K), U = { ...UU(K), uC: { value: 0 } }, m = monter(K, R, U, "0.9,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.34, 0.1, 0.27), K.eye(-1, 0.34, 0.1, 0.27)];
    eyes.forEach((e) => g.add(e.g));
    const lip = new T.Mesh(BOUCHE_G(K), R.lipM);
    lip.position.set(0.47, -0.08, 0);
    lip.scale.set(0.02, 0.02, 0.04);
    g.add(lip);
    const tige = pivot(K, g, 0.18, 0.36, 0);
    tige.add(new T.Mesh(R.TIGE_G, R.tigeM));
    const star = new T.Mesh(R.STAR_G, R.starM);
    star.position.set(0.22, 0.2, 0);
    tige.add(star);
    const sg = K.lueur("#ffe28a");
    sg.position.copy(star.position);
    sg.scale.setScalar(0.35);
    tige.add(sg);
    const halo = K.lueur("#d9ccff");
    halo.scale.setScalar(1.6);
    g.add(halo);
    const f = { g, U, eyes, spd: rnd(0.22, 0.28), emo: [0.2, 0.75], bouche: 0.36, avant: 0.5, bec: [0.48, -0.08, 0], ancH: 0.72 };
    K.hitOn(m.body, f);
    let cons = 0, fil = 0, fd = null, vag = 0, kk = 0, eteint = 0;
    f.tap = () => {
      fil = 1.8;
      f.busy = 1.8;
      fd = new V3(Math.cos(f.yaw), 0.35, -Math.sin(f.yaw)).normalize();
      K.emote(f, "star");
    };
    f.repas = () => (vag = 1.3);
    f.vToc = (q, v) => {
      v.dz = 0.12 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) {
        v.o1 = 1;
        K.onde(f, [0.5, -0.05, 0], 0.8, "rgba(255,226,140,.95)");
        [[0.55, 0.25, 0.2], [0.55, -0.3, -0.25], [0.55, 0.1, -0.35]].forEach((p, i) => setTimeout(() => f.g && K.onde(f, p, 0.35, "rgba(255,240,170,.95)"), 120 * (i + 1)));
      }
    };
    f.vLire = (k) => ((kk = k), (U.uC.value = Math.min(1, k / Math.max(1, f.vis.sp.length))));
    f.vAdieu = (q) => (eteint = q);
    f.update = (dt) => {
      /* repos : constellation, les étoiles s'allument une à une */
      if (K.sigPret(f, dt, 14, 24)) (cons = 5), (f.busy = 5);
      let dy;
      if (fil > 0) {
        /* toucher : étoile filante */
        fil = Math.max(0, fil - dt);
        f.busy = fil;
        const q = 1 - fil / 1.8;
        f.vel.copy(fd).multiplyScalar(1.6 * bump(q, 0, 1));
        f.pos.addScaledVector(f.vel, dt);
        f.pos.y = T.MathUtils.clamp(f.pos.y, B.y0, B.y1);
        f.pos.x = T.MathUtils.clamp(f.pos.x, -B.x, B.x);
        dy = K.face(f, dt, Math.atan2(-fd.z, fd.x), 3);
        if (Math.random() < dt * 30) {
          const sp = K.lueur("#ffe8a0");
          sp.position.copy(f.g.localToWorld(new V3(-0.45, 0, 0)));
          sp.scale.setScalar(0.15);
          sp.material.opacity = 0.9;
          K.SF.add(sp);
          let t = 0;
          const fade = () => ((t += 0.05), (sp.material.opacity = 0.9 * (1 - t)), sp.scale.setScalar(0.15 * (1 - t * 0.6)), t < 1 ? setTimeout(fade, 50) : (K.SF.remove(sp), sp.material.dispose()));
          setTimeout(fade, 50);
        }
        U.uL.value = 1;
      } else dy = nage(K, f, dt, 1.6, 0.9);
      if (cons > 0) (cons = Math.max(0, cons - dt)), (f.busy = cons), (U.uC.value = Math.min(1, (1 - cons / 5) * 1.4) * (cons > 0.6 ? 1 : cons / 0.6));
      else if (!f.vis) U.uC.value *= 0.95;
      if (vag > 0) (vag = Math.max(0, vag - dt)), (U.uW.value = 0.55 - 1.1 * (1 - vag / 1.3));
      else U.uW.value = -9;
      if (fil <= 0) U.uL.value *= 0.9;
      const on = f.vis && f.vis.ph === "dep" ? 1 - eteint : 1;
      if (!f.vis) eteint = 0;
      sg.material.opacity = on * (0.6 + 0.3 * Math.sin(K.G.value * 2));
      halo.material.opacity = on * (0.18 + 0.1 * Math.sin(K.G.value * 1.3) + 0.3 * U.uL.value);
      tige.rotation.z = 0.08 * Math.sin(K.G.value * 1.5);
      star.rotation.y = K.G.value * 0.8;
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.6, f.yaw, f.pitch);
      lip.scale.y = 0.02 + (vag > 0 ? 0.01 : 0);
      K.blinkUpd(f, dt, 1.15);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 1.2, 1);
    return f;
  };

  /* =====================================================================================
     POISSON CRISTAL — d'après son dessin : poisson de glace translucide bleuté à facettes, contour
     lumineux, nageoires en éclats de cristal pointus, grand œil bleu, scintillements.
     Repos : capte un rayon et projette un petit arc-en-ciel. Toucher : devient prismatique et tinte.
     Repas : croque avec un bruit de cristal et des éclats de lumière. Visite : l'arc-en-ciel se dépose sur
     la vitre ; carte au reflet irisé ; devient transparent et s'efface.
     ===================================================================================== */
  const cristal = memo((K) => {
    const P = poisson(K), { T } = K;
    /* corps à facettes : reflets holographiques arc-en-ciel selon l'angle, cœur lumineux, glace nacrée */
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.5)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 nf=normalize(vNormal);float fh=fract(dot(nf,vec3(1.7,2.3,0.9))*3.0);
vec3 holo=0.55+0.45*cos(6.2832*(vec3(0.0,0.33,0.67)+irs*0.9+vP.x*0.7+fh*0.25+uT*0.03*(1.0+uL*6.0)));
vec3 ice=mix(vec3(0.9,0.97,1.0),vec3(0.62,0.82,1.0),smoothstep(0.3,0.9,ht));
vec3 c=mix(ice,holo,0.55+0.3*uL);
c*=0.86+0.28*fh;
c+=vec3(0.55,0.85,1.0)*0.5*exp(-(vP.y*vP.y+vP.z*vP.z)*55.0)*(1.0-smoothstep(0.2,0.45,abs(vP.x+0.05)));
c+=0.35*pow(1.0-irs,2.5)*vec3(0.85,0.75,1.0);
float chx=(vP.x-0.44)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.72,0.9),0.4*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));diffuseColor.a=uC;
`;
    const G = [-0.7, 0.62, 0.0, 0.28, 1.6, 1.5];
    const bodyG = P.bodyGeo(...G, 0.5, 22, 12).toNonIndexed(), prof = P.profil(...G);
    bodyG.computeVertexNormals();
    const SHARD_G = new T.ConeGeometry(0.065, 1, 5).translate(0, 0.5, 0).toNonIndexed();
    SHARD_G.computeVertexNormals();
    /* éclats : dégradé turquoise → lavande → rose aux pointes, irisés, teinte qui varie le long du corps */
    const Us = { uT: { value: 0 }, uL: { value: 0 }, uC: { value: 0.85 } };
    const shardM = new T.MeshToonMaterial({ gradientMap: K.GM, transparent: !0, depthWrite: !1, emissive: 0x3a4aa8, emissiveIntensity: 0.4, side: T.DoubleSide });
    shaderSimple(
      shardM,
      "cristalEclat",
      `vec3 nf=normalize(vNormal);float irs=abs(dot(nf,normalize(vViewPosition)));float fh=fract(dot(nf,vec3(1.3,2.1,0.7))*3.0);
float y=clamp(vS.y,0.0,1.0);
vec3 a=vec3(0.45,0.95,1.0),b=vec3(0.72,0.6,1.0),t=vec3(1.0,0.62,0.86);
vec3 c=mix(mix(a,b,smoothstep(0.0,0.55,y)),t,smoothstep(0.5,1.0,y));
vec3 holo=0.55+0.45*cos(6.2832*(vec3(0.0,0.33,0.67)+vH+irs*0.6+fh*0.3+uT*0.03*(1.0+uL*6.0)));
c=mix(c,holo,0.3+0.35*uL);c*=0.82+0.3*fh;c+=0.4*pow(1.0-irs,2.0)*vec3(0.9,0.85,1.0);
c+=vec3(1.0,0.95,0.8)*0.5*smoothstep(0.9,1.0,y);
diffuseColor.rgb=pow(c,vec3(2.2));diffuseColor.a=uC*(0.75+0.25*y);`,
      Us,
      "vH=modelMatrix[3].x*0.9+modelMatrix[3].y*0.6;",
    );
    {
      const ob = shardM.onBeforeCompile;
      shardM.onBeforeCompile = (sh, r) => {
        ob(sh, r);
        sh.vertexShader = "varying float vH;\n" + sh.vertexShader;
        sh.fragmentShader = "varying float vH;\n" + sh.fragmentShader;
      };
    }
    /* couronne, anale, queue en éventail de prismes, ailes et ventrales : [x, y, z, longueur, rz, ry, épaisseur] */
    const S = [];
    [[-0.46, 0.22], [-0.34, 0.34], [-0.22, 0.46], [-0.1, 0.52], [0.02, 0.42], [0.13, 0.26]].forEach(([x, h], i) => S.push([x, prof(x) * 0.72, (i % 2 ? 1 : -1) * 0.015, h, 0.42 + 0.04 * i, 0, 1]));
    [[-0.42, 0.2], [-0.3, 0.3], [-0.18, 0.22]].forEach(([x, h]) => S.push([x, -prof(x) * 0.7, 0, h, Math.PI - 0.55, 0, 0.9]));
    for (let i = 0; i < 7; i++) {
      const a = 0.95 + (i / 6) * 1.25, L = 0.5 + 0.16 * Math.abs(i - 3) / 3;
      S.push([-0.64, 0, (i - 3) * 0.006, L, a, 0, i % 2 ? 0.85 : 1.1]);
    }
    [1, -1].forEach((sd) => {
      S.push([0.22, -0.06, sd * 0.1, 0.36, 2.0, sd * 0.75, 0.9], [0.2, -0.04, sd * 0.1, 0.24, 1.7, sd * 0.9, 0.7]);
      S.push([0.1, -0.2, sd * 0.05, 0.18, 2.5, sd * 0.4, 0.7]);
    });
    const GEM_G = new T.OctahedronGeometry(0.055, 0).scale(1, 1.3, 0.7);
    const gemM = new T.MeshToonMaterial({ color: 0xff5fb8, gradientMap: K.GM, emissive: 0xc0207a, emissiveIntensity: 0.6 });
    gemM.color.convertSRGBToLinear();
    const RAIN_G = new T.PlaneGeometry(0.9, 0.6, 1, 1).translate(0.45, -0.3, 0);
    const rainT = K.tex(128, 64, (g, w, h) => {
      const r = g.createLinearGradient(0, 0, 0, h);
      ["#ff6b6b", "#ffb36b", "#ffe66b", "#7dff8a", "#6bd5ff", "#9a7dff"].forEach((c, i) => r.addColorStop(i / 5, c));
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "destination-in";
      const a = g.createLinearGradient(0, 0, w, 0);
      a.addColorStop(0, "rgba(0,0,0,.8)");
      a.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
    });
    const rainM = new T.MeshBasicMaterial({ map: rainT, transparent: !0, opacity: 0, depthWrite: !1, blending: T.AdditiveBlending, side: T.DoubleSide });
    return { P, BODY, bodyG, prof, SHARD_G, shardM, Us, S, GEM_G, gemM, RAIN_G, rainM };
  });
  E.cristalf = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = cristal(K), U = { ...UU(K), uC: { value: 0.82 } };
    const g = new T.Group();
    g.rotation.order = "YZX";
    const bm = new T.MeshToonMaterial({ gradientMap: K.GM, transparent: !0, depthWrite: !1, emissive: 0x2a4a9a, emissiveIntensity: 0.35 });
    R.P.bodyShader(bm, U, R.BODY);
    K.addRim(bm, "0.85,0.9,1.0", "1.2");
    const body = new T.Mesh(R.bodyG, bm);
    g.add(body);
    const sm = R.shardM;
    R.S.forEach(([x, y, z, h, rz, ry, ep]) => {
      const s = new T.Mesh(R.SHARD_G, sm);
      s.position.set(x, y, z);
      s.rotation.set(0, ry, rz);
      s.scale.set(ep, h, ep);
      s.renderOrder = 2;
      g.add(s);
    });
    const gem = new T.Mesh(R.GEM_G, R.gemM);
    gem.position.set(0.36, 0.2, 0);
    gem.rotation.z = -0.4;
    g.add(gem);
    const eyes = [K.eye(1, 0.42, 0.05, 0.11), K.eye(-1, 0.42, 0.05, 0.11)];
    cercler(K, eyes, 0x7a6aff);
    eyes.forEach((e) => g.add(e.g));
    const coeur = K.lueur("#bfe6ff");
    coeur.scale.setScalar(0.9);
    coeur.position.set(-0.05, 0, 0);
    g.add(coeur);
    const rain = new T.Mesh(R.RAIN_G, R.rainM.clone());
    g.add(rain);
    /* scintillements : petites étoiles lumineuses autour de lui */
    const sc = [];
    const scint = (dt) => {
      if (Math.random() < dt * 4) {
        const sp = K.lueur(["#ffffff", "#ffd6f2", "#c9f2ff", "#e2d6ff"][Math.floor(Math.random() * 4)]);
        sp.position.copy(f.g.localToWorld(new V3(rnd(-0.7, 0.5), rnd(-0.3, 0.45), rnd(-0.25, 0.25))));
        K.SF.add(sp);
        sc.push({ sp, t: 0 });
      }
      for (let i = sc.length - 1; i >= 0; i--) {
        const o = sc[i];
        o.t += dt;
        const k = o.t / 0.9;
        o.sp.scale.setScalar(0.09 * Math.sin(Math.PI * Math.min(1, k)));
        o.sp.material.opacity = Math.sin(Math.PI * Math.min(1, k));
        if (k >= 1) K.SF.remove(o.sp), o.sp.material.dispose(), sc.splice(i, 1);
      }
    };
    const f = { g, U, eyes, spd: rnd(0.24, 0.3), emo: [0.3, 0.6], bouche: 0.3, avant: 0.64, bec: [0.62, -0.03, 0], ancH: 0.62 };
    K.hitOn(body, f);
    f.dispose = () => sc.forEach((o) => (K.SF.remove(o.sp), o.sp.material.dispose()));
    let arc = 0, pri = 0, croc = 0, efface = 0;
    const tinte = (fr) => {
      try {
        sfx(fr, 0.06);
      } catch (x) {}
    };
    f.tap = () => {
      pri = 2.4;
      f.busy = 2.4;
      tinte(1760);
      setTimeout(() => tinte(2349), 140);
      setTimeout(() => tinte(2794), 280);
      K.emote(f, "star");
    };
    f.repas = () => {
      croc = 0.8;
      tinte(2093);
      const m0 = f.g.localToWorld(new V3(0.64, -0.03, 0));
      for (let i = 0; i < 7; i++) {
        const sp = K.lueur(["#ffffff", "#ffc8ec", "#bdf0ff"][i % 3]);
        sp.position.copy(m0);
        sp.scale.setScalar(0.08);
        sp.material.opacity = 1;
        K.SF.add(sp);
        const d = new V3(rnd(-1, 1), rnd(-0.6, 1), rnd(-1, 1)).multiplyScalar(0.025);
        let t = 0;
        const go = () => ((t += 0.06), sp.position.add(d), (sp.material.opacity = 1 - t), t < 1 ? setTimeout(go, 40) : (K.SF.remove(sp), sp.material.dispose()));
        setTimeout(go, 40);
      }
    };
    f.vToc = (q, v) => {
      v.dz = 0.12 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), ["rgba(255,120,190,.9)", "rgba(255,230,120,.9)", "rgba(120,230,255,.9)", "rgba(180,140,255,.9)"].forEach((c, i) => setTimeout(() => K.onde(f, [0.64, -0.03, 0], 0.7 + i * 0.25, c), i * 110));
    };
    f.vLire = (k) => k === 1 && f.vis.el && f.vis.el.classList.add("a3iris");
    f.vAdieu = (q) => (efface = q);
    f.update = (dt) => {
      /* repos : capte un rayon et projette un arc-en-ciel */
      if (K.sigPret(f, dt, 16, 26)) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x, -B.x * 0.7, B.x * 0.7), B.y1 - 0.2, T.MathUtils.clamp(f.pos.z, -1.4, 0.4));
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.3) (f.mode = null), (arc = 4.5), (f.pause = 4.5), (f.busy = 4.5);
      const dy = nage(K, f, dt, 1.8, 0.7);
      if (arc > 0) (arc = Math.max(0, arc - dt)), (f.busy = arc), (rain.material.opacity = 0.6 * bump(1 - arc / 4.5, 0, 1)), (rain.rotation.z = -0.4 + 0.1 * Math.sin(K.G.value));
      else rain.material.opacity = 0;
      if (pri > 0) (pri = Math.max(0, pri - dt)), (U.uL.value = bump(1 - pri / 2.4, 0, 1));
      else U.uL.value *= 0.9;
      croc = Math.max(0, croc - dt);
      /* s'efface au départ d'une visite */
      const op = f.vis && f.vis.ph === "dep" ? 0.82 * (1 - 0.85 * efface) : 0.82;
      U.uC.value += (op - U.uC.value) * Math.min(1, dt * 6);
      if (!f.vis) efface = 0;
      R.Us.uT.value = U.uT.value;
      R.Us.uL.value = U.uL.value;
      R.Us.uC.value = U.uC.value + 0.05;
      coeur.material.opacity = (0.35 + 0.15 * Math.sin(K.G.value * 1.7) + 0.4 * U.uL.value) * (U.uC.value / 0.82);
      gem.rotation.y = K.G.value * 0.6;
      scint(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch + (croc > 0 ? 0.08 * Math.sin(croc * 30) : 0));
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.74, 0.8), 1.8, 0.7);
    return f;
  };
  /* ---------- lot 6 : Noël, étoile, raie aurore (d'après leurs dessins) ---------- */
  const ETOILE_G = {};
  const etoile3D = (K, r1, r2, d) => {
    const k = r1 + "," + r2 + "," + d;
    if (ETOILE_G[k]) return ETOILE_G[k];
    const sh = new K.T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? r2 : r1;
      i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r);
    }
    return (ETOILE_G[k] = new K.T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: !0, bevelThickness: d * 0.4, bevelSize: d * 0.4, bevelSegments: 2 }).translate(0, 0, -d / 2));
  };
  const orM = memo((K) => {
    const m = new K.T.MeshToonMaterial({ color: 0xffcf4a, gradientMap: K.GM, emissive: 0x8a5a00, emissiveIntensity: 0.35 });
    m.color.convertSRGBToLinear();
    return m;
  });
  /* sprites qui s'envolent (flocons de neige, paquet-cadeau, étincelles) */
  const volants = (K) => {
    const L = [];
    return {
      add(tex, p, v, s, life, spin = 0) {
        const sp = new K.T.Sprite(new K.T.SpriteMaterial({ map: tex, transparent: !0, depthWrite: !1 }));
        sp.position.copy(p);
        sp.scale.setScalar(0.01);
        K.SF.add(sp);
        L.push({ sp, v: v.clone(), s, life, t: 0, spin });
      },
      upd(dt) {
        for (let i = L.length - 1; i >= 0; i--) {
          const o = L[i];
          o.t += dt;
          o.sp.position.addScaledVector(o.v, dt);
          o.v.multiplyScalar(Math.exp(-dt * 0.8));
          o.sp.material.rotation += o.spin * dt;
          o.sp.scale.setScalar(o.s * Math.min(1, o.t * 5));
          o.sp.material.opacity = Math.min(1, (o.life - o.t) / 0.6);
          if (o.t >= o.life) K.SF.remove(o.sp), o.sp.material.dispose(), L.splice(i, 1);
        }
      },
      vider() {
        L.forEach((o) => (K.SF.remove(o.sp), o.sp.material.dispose()));
        L.length = 0;
      },
    };
  };
  const NOEL_T = memo((K) => ({
    flocon: K.tex(64, 64, (g) => {
      g.strokeStyle = "rgba(255,255,255,.95)";
      g.lineWidth = 4;
      g.lineCap = "round";
      g.translate(32, 32);
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -26);
        g.moveTo(0, -14);
        g.lineTo(-7, -21);
        g.moveTo(0, -14);
        g.lineTo(7, -21);
        g.stroke();
      }
    }),
    cadeau: K.tex(64, 64, (g) => {
      g.fillStyle = "#e23b3b";
      g.fillRect(12, 22, 40, 34);
      g.fillStyle = "#c22a2a";
      g.fillRect(9, 16, 46, 10);
      g.fillStyle = "#ffd54a";
      g.fillRect(28, 16, 8, 40);
      g.beginPath();
      g.ellipse(24, 13, 8, 5, -0.5, 0, Math.PI * 2);
      g.ellipse(40, 13, 8, 5, 0.5, 0, Math.PI * 2);
      g.fill();
    }),
    eclat: K.tex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 1, 32, 32, 30);
      r.addColorStop(0, "rgba(255,255,240,1)");
      r.addColorStop(0.3, "rgba(255,230,150,.8)");
      r.addColorStop(1, "rgba(255,230,150,0)");
      g.fillStyle = r;
      g.beginPath();
      g.moveTo(32, 2);
      g.quadraticCurveTo(36, 28, 62, 32);
      g.quadraticCurveTo(36, 36, 32, 62);
      g.quadraticCurveTo(28, 36, 2, 32);
      g.quadraticCurveTo(28, 28, 32, 2);
      g.fill();
    }),
  }));
  const ding = (f) => {
    try {
      sfx(f, 0.06);
    } catch (x) {}
  };

  /* =====================================================================================
     POISSON PÈRE NOËL — d'après son dessin : poisson rouge écaillé, bonnet rouge à rebord et pompon
     blancs, petite barbe duveteuse, lèvres roses. Repos : rit « ho ho », ventre qui tressaute, bulles en
     rythme. Toucher : lance une poignée de flocons de neige scintillants. Repas : goûte puis se tapote le
     ventre. Visite : frappe comme à une porte (clochette) ; se lisse la barbe ; laisse un paquet-bulle.
     ===================================================================================== */
  const noel = memo((K) => {
    const P = poisson(K), { T, TAU } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.6)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.86,0.86),vec3(0.86,0.12,0.14),smoothstep(0.12,0.5,ht));
c=mix(c,vec3(0.64,0.06,0.1),smoothstep(0.82,0.98,ht));
float sx=vP.x*26.0,sy=kAng*7.0+mod(floor(sx),2.0)*0.5;vec2 sf=vec2(fract(sx),fract(sy)-0.5);
float arc=1.0-smoothstep(0.04,0.1,abs(length(sf)-0.5));float zone=smoothstep(-0.6,-0.4,vP.x)*(1.0-smoothstep(0.22,0.32,vP.x));
c*=1.0-0.14*arc*zone;c+=0.07*arc*zone*smoothstep(0.4,0.8,ht);
float gd=abs(length(vec2(vP.x-0.42,vP.y*1.1))-0.15);c*=1.0-0.25*(1.0-smoothstep(0.004,0.011,gd))*step(vP.x,0.34)*(1.0-smoothstep(0.1,0.18,abs(vP.y)));
float chx=(vP.x-0.45)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.6,0.62),0.45*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.62, 0.56, 0.02, 0.28, 1.7, 1.4];
    const bodyG = P.bodyGeo(...G, 0.6, 80, 30), prof = P.profil(...G);
    const pal = ["rgba(255,120,120,.9)", "rgba(220,40,50,.55)", "rgba(255,210,210,.5)"];
    const FINS = nageoires(K, P, { pal, prof, queue: [0.5, 0.56, -0.56], dors: [0.38, 0.18, -0.16, 0.3], anal: [0.24, 0.13, -0.26, -0.26], pec: [0.2, 0.12, 0.24, -0.08, 0.14] });
    /* bonnet : cône courbé rouge + rebord et pompon blancs */
    const BON_G = new T.ConeGeometry(0.13, 0.34, 20, 8, !0).translate(0, 0.17, 0);
    {
      const p = BON_G.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / 0.34;
        p.setX(i, p.getX(i) - 0.14 * y * y);
      }
      BON_G.computeVertexNormals();
    }
    const REB_G = new T.TorusGeometry(0.13, 0.04, 10, 28).rotateX(Math.PI / 2);
    const POM_G = new T.SphereGeometry(0.05, 14, 10);
    const BARBE_G = new T.SphereGeometry(1, 12, 8);
    const rouge = toonM(K, 0xd8262e), blanc = toonM(K, 0xfbfaf6);
    const fluff = (m) => {
      m.customProgramCacheKey = () => "fluff";
      m.onBeforeCompile = (s) => {
        s.vertexShader = "varying vec3 vS;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=position;");
        s.fragmentShader = "varying vec3 vS;\n" + NOISE + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=0.88+0.16*fbm(vS*26.0);");
      };
      return m;
    };
    fluff(blanc);
    return { P, BODY, bodyG, FINS, BON_G, REB_G, POM_G, BARBE_G, rouge, blanc };
  });
  E.noel = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = noel(K), U = UU(K), m = monter(K, R, U, "1.0,0.85,0.85"), TX = NOEL_T(K);
    const g = m.g, eyes = [K.eye(1, 0.42, 0.06, 0.12), K.eye(-1, 0.42, 0.06, 0.12)];
    cercler(K, eyes, 0x3a9a5a);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xff9aa0, 0.56, -0.04);
    const bon = new T.Group();
    bon.position.set(0.3, 0.2, 0);
    bon.rotation.z = -0.15;
    bon.add(new T.Mesh(R.BON_G, R.rouge), new T.Mesh(R.REB_G, R.blanc));
    const pom = new T.Mesh(R.POM_G, R.blanc);
    pom.position.set(-0.14, 0.34, 0);
    bon.add(pom);
    g.add(bon);
    const barbe = new T.Group();
    [[0.5, -0.12, 0, 0.06], [0.46, -0.15, 0.05, 0.05], [0.46, -0.15, -0.05, 0.05], [0.42, -0.18, 0, 0.055]].forEach(([x, y, z, r]) => {
      const b = new T.Mesh(R.BARBE_G, R.blanc);
      b.position.set(x, y, z);
      b.scale.setScalar(r);
      barbe.add(b);
    });
    g.add(barbe);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.24, 0.3), emo: [0.3, 0.7], bouche: 0.32, avant: 0.6, bec: [0.57, -0.04, 0], ancH: 0.7 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let hoho = 0, hb = 0, tape = 0, toc = 0, lisse = 0;
    f.tap = () => {
      f.busy = 1.2;
      for (let i = 0; i < 12; i++) {
        const a = rnd(-0.6, 0.6) + Math.PI / 2;
        vol.add(TX.flocon, f.g.localToWorld(new V3(0.3, 0.35, 0)), new V3(Math.cos(a) * rnd(0.3, 0.8), rnd(0.5, 1.1), rnd(-0.5, 0.5)), rnd(0.07, 0.12), rnd(2, 3), rnd(-2, 2));
      }
      K.emote(f, "star");
    };
    f.repasFin = () => ((tape = 1.6), (f.pause = 1.6));
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.08, 0.36) + bump(q, 0.42, 0.7);
      v.dz = 0.08 * toc;
      if (!v.o1 && q > 0.22) (v.o1 = 1), K.onde(f, [0.6, -0.02, 0], 0.7), ding(1320);
      if (!v.o2 && q > 0.56) (v.o2 = 1), K.onde(f, [0.6, -0.02, 0], 0.7), ding(1568);
    };
    f.vLire = () => (lisse = 1);
    f.vAdieu = (q, v) => !v.ca && q > 0.2 && ((v.ca = 1), vol.add(TX.cadeau, f.g.localToWorld(new V3(0.5, 0.2, 0)), new V3(0, 0.35, 0), 0.16, 4));
    f.update = (dt) => {
      /* repos : rit « ho ho » */
      if (K.sigPret(f, dt, 14, 24)) (hoho = 2.8), (f.pause = 2.8), (f.busy = 2.8), (hb = 0);
      const dy = nage(K, f, dt, 2);
      let sq = 0, bz = 0, mo = 0;
      if (hoho > 0) {
        hoho = Math.max(0, hoho - dt);
        f.busy = hoho;
        const q = 1 - hoho / 2.8, k = Math.floor(q * 6);
        sq = 0.06 * Math.abs(Math.sin(q * Math.PI * 6));
        mo = Math.abs(Math.sin(q * Math.PI * 6));
        if (k > hb) (hb = k), K.burst(f.g.localToWorld(new V3(0.6, 0, 0)), 1);
        if (q > 0.1 && !f.hn) (f.hn = 1), K.emote(f, "note");
        if (hoho <= 0) f.hn = 0;
      }
      if (tape > 0) (tape = Math.max(0, tape - dt)), (sq = 0.05 * Math.abs(Math.sin((1 - tape / 1.6) * Math.PI * 4))), (bz = 0.1 * Math.sin((1 - tape / 1.6) * Math.PI * 4)), tape < dt * 2 && K.emote(f, "heart");
      lisse = Math.max(0, lisse - dt * 1.5);
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + bz, f.yaw, f.pitch + (f.vis && f.vis.ph === "toc" ? -0.05 * toc : 0));
      m.body.scale.set(1, 1 - sq, 1 + sq);
      barbe.rotation.x = 0.15 * Math.sin(lisse * 10) * lisse;
      bon.rotation.x = 0.05 * Math.sin(K.G.value * 1.4);
      pom.position.y = 0.34 + 0.01 * Math.sin(K.G.value * 2);
      mouth.scale.y = 0.012 + 0.014 * mo;
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.68, 0.74), 1.8, 0.9);
    return f;
  };

  /* =====================================================================================
     POISSON SAPIN DE NOËL — d'après son dessin : poisson vert à franges d'aiguilles de sapin, guirlande
     dorée ondulée, boules de couleur, neige sur le dos, queue brune en tronc, étoile dorée au bout d'une
     tige. Repos : ses boules clignotent en guirlande. Toucher : tourne sur lui-même comme un sapin musical,
     l'étoile brille. Repas : le flocon devient une boule sur ses branches avant d'être mangé.
     Visite : toc de l'étoile qui tinte ; une boule s'allume par mot ; l'étoile scintille au départ.
     ===================================================================================== */
  const sapin = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.6)),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(0.5,0.78,0.4),vec3(0.16,0.5,0.24),smoothstep(0.2,0.8,ht));
float ai=abs(fract(vP.x*30.0+kAng*4.0)-0.5);c*=1.0-0.12*(1.0-smoothstep(0.05,0.15,ai));
float gl=abs(ht-0.5-0.12*sin(vP.x*14.0));float gu=1.0-smoothstep(0.012,0.022,gl);
float gl2=abs(ht-0.3-0.1*sin(vP.x*14.0+2.0));gu=max(gu,(1.0-smoothstep(0.012,0.022,gl2))*step(vP.x,0.25));
c=mix(c,vec3(1.0,0.82,0.3)*(1.0+uL*0.5),gu*smoothstep(-0.6,-0.5,vP.x)*(1.0-smoothstep(0.3,0.38,vP.x)));
float sn=smoothstep(0.84,0.92,ht+0.03*sin(vP.x*30.0))*smoothstep(-0.5,-0.3,vP.x)*(1.0-smoothstep(0.2,0.35,vP.x));c=mix(c,vec3(0.97,0.98,1.0),sn);
float chx=(vP.x-0.44)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.66,0.62),0.4*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.6, 0.56, 0.02, 0.27, 1.7, 1.4];
    const bodyG = P.bodyGeo(...G, 0.6, 80, 30), prof = P.profil(...G);
    /* franges d'aiguilles : bord en dents de scie, traits verts serrés, pointes enneigées */
    const aig = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.lineTo(0, 110);
      for (let x = 0; x < 256; x += 21) g.lineTo(x + 10, 18), g.lineTo(Math.min(256, x + 21), 110);
    };
    const aigT = finX(K, aig, {
      cs: [[0, "rgba(60,150,70,.98)"], [1, "rgba(30,110,50,.95)"]],
      ray: "rgba(20,80,35,.6)",
      rw: 2,
      n: 30,
      ax: 128,
      ay: 400,
      a0: -2.1,
      a1: -1.05,
      post: (g) => {
        g.fillStyle = "rgba(255,255,255,.9)";
        for (let x = 0; x < 256; x += 21) g.beginPath(), g.arc(x + 10, 30, 6, 0, Math.PI * 2), g.fill();
      },
    });
    const tronc = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(180, 60, 60, 20, 10, 40);
      g.bezierCurveTo(40, 100, 40, 156, 10, 216);
      g.bezierCurveTo(60, 236, 180, 196, 256, 156);
    };
    const FINS = [
      { tex: aigT, geo: P.finCorps(prof, -0.58, 0.3, (u) => 0.2 * Math.sin(Math.PI * (0.1 + 0.9 * u)) + 0.05, 0), b: [0, 0], v: 1 },
      { tex: aigT, geo: P.finCorps(prof, -0.58, 0.24, (u) => 0.17 * Math.sin(Math.PI * (0.1 + 0.9 * u)) + 0.05, 1), b: [0, 0], v: 1 },
      FP(K, finX(K, tronc, { cs: [[0, "rgba(150,96,56,.97)"], [1, "rgba(110,66,36,.92)"]], ray: "rgba(80,44,20,.5)", rw: 3, ax: 300, ay: 128, a0: 2.5, a1: 3.8 }), 0.42, 0.42, -0.74, 0, [-0.54, 0]),
      ...nageoires(K, P, { pal: ["rgba(80,170,90,.9)", "rgba(40,120,60,.6)", "rgba(220,255,220,.4)"], pec: [0.18, 0.1, 0.24, -0.08, 0.13] }),
    ];
    /* boules (positions sur la peau) */
    const BOULES = [[-0.36, 0.1], [-0.22, -0.08], [-0.1, 0.14], [0.04, -0.04], [0.16, 0.1], [-0.3, -0.16], [-0.02, -0.18], [0.24, -0.06]].map(([x, y], i) => {
      const hy = prof(x), z = 0.6 * hy * Math.sqrt(Math.max(0, 1 - (y / hy) ** 2));
      return [x, y, z * 0.97, i];
    });
    const BOULE_G = new T.SphereGeometry(0.028, 12, 8);
    const COL = [0xe8384a, 0x3a7aff, 0xb054e8, 0xffc83a];
    const TIGE_G = tube(K, [[0, 0, 0], [-0.02, 0.12, 0], [0.06, 0.22, 0], [0.16, 0.24, 0]], 0.008);
    return { P, BODY, bodyG, FINS, BOULES, BOULE_G, COL, TIGE_G };
  });
  E.sapin = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = sapin(K), U = UU(K), m = monter(K, R, U, "0.85,1.0,0.85"), TX = NOEL_T(K);
    const g = m.g, eyes = [K.eye(1, 0.42, 0.06, 0.12), K.eye(-1, 0.42, 0.06, 0.12)];
    cercler(K, eyes, 0xf0b030);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xd88a86, 0.56, -0.04);
    /* boules colorées des deux côtés ; chacune a son matériau pour clignoter */
    const boules = [];
    R.BOULES.forEach(([x, y, z, i]) =>
      [1, -1].forEach((sd) => {
        const mt = new T.MeshToonMaterial({ color: R.COL[i % 4], gradientMap: K.GM, emissive: R.COL[i % 4], emissiveIntensity: 0.1 });
        mt.color.convertSRGBToLinear();
        mt.emissive.convertSRGBToLinear();
        const b = new T.Mesh(R.BOULE_G, mt);
        b.position.set(x, y, sd * z);
        g.add(b);
        boules.push({ b, mt, i });
      }),
    );
    const tige = pivot(K, g, 0.26, 0.22, 0);
    tige.add(new T.Mesh(R.TIGE_G, toonM(K, 0xc89a40)));
    const star = new T.Mesh(etoile3D(K, 0.065, 0.03, 0.02), orM(K));
    star.position.set(0.18, 0.24, 0);
    tige.add(star);
    const sg = K.lueur("#ffe38a");
    sg.position.copy(star.position);
    sg.scale.setScalar(0.3);
    tige.add(sg);
    /* boule-flocon du repas */
    const bonus = new T.Mesh(R.BOULE_G, orM(K));
    bonus.visible = !1;
    g.add(bonus);
    const f = { g, U, eyes, spd: rnd(0.24, 0.3), emo: [0.3, 0.7], bouche: 0.32, avant: 0.72, bec: [0.57, -0.04, 0], ancH: 0.66 };
    K.hitOn(m.body, f);
    let gui = 0, tour = 0, bn = 0, toc = 0, kk = -1, sc = 0;
    f.tap = () => {
      tour = 2.6;
      f.busy = 2.6;
      f.pause = 2.6;
      ding(1568);
    };
    f.repas = () => {
      bn = 1.4;
      f.pause = 1.4;
      bonus.position.set(rnd(-0.3, 0.1), rnd(-0.08, 0.12), 0.16);
      bonus.visible = !0;
    };
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.1, 0.45) + bump(q, 0.5, 0.85);
      v.dz = 0.05 * toc;
      if (!v.o1 && q > 0.28) (v.o1 = 1), K.onde(f, [0.5, 0.46, 0], 0.6, "rgba(255,220,120,.95)"), ding(2093);
      if (!v.o2 && q > 0.68) (v.o2 = 1), K.onde(f, [0.5, 0.46, 0], 0.6, "rgba(255,220,120,.95)"), ding(2637);
    };
    f.vLire = (k) => (kk = (k - 1) % boules.length);
    f.vAdieu = (q) => (sc = q);
    f.update = (dt) => {
      /* repos : guirlande qui clignote */
      if (K.sigPret(f, dt, 12, 22)) (gui = 4), (f.busy = 4);
      const dy = nage(K, f, dt, 2);
      let spin = 0, tz = 0.06 * Math.sin(K.G.value * 1.2), L = 0.5 + 0.2 * Math.sin(K.G.value * 2);
      if (gui > 0) (gui = Math.max(0, gui - dt)), (f.busy = gui);
      if (tour > 0) {
        /* sapin musical */
        tour = Math.max(0, tour - dt);
        const q = 1 - tour / 2.6;
        spin = TAU * ease(q);
        L = 1.3;
        if (q > 0.2 && !f.tn) (f.tn = 1), K.emote(f, "note");
        if (tour <= 0) f.tn = 0;
      }
      if (bn > 0) {
        bn = Math.max(0, bn - dt);
        const q = 1 - bn / 1.4;
        bonus.scale.setScalar(q < 0.7 ? Math.min(2.4, q * 8) : 2.4 * (1 - (q - 0.7) / 0.3));
        if (bn <= 0) bonus.visible = !1;
      }
      if (f.vis) {
        if (f.vis.ph === "toc") (tz = -0.7 * toc), (L = 0.6 + toc);
        else if (f.vis.ph === "dep") L = 1 + Math.abs(Math.sin(sc * 20));
      } else kk = -1;
      tige.rotation.z = tz;
      star.rotation.y = K.G.value * 0.7 + spin;
      sg.material.opacity = Math.min(1, 0.4 + 0.4 * L);
      sg.scale.setScalar(0.25 + 0.15 * L);
      U.uL.value = L * 0.5;
      boules.forEach((o, j) => {
        let e = 0.12;
        if (gui > 0) e = 0.15 + 1.1 * Math.max(0, Math.sin(K.G.value * 6 - o.i * 0.9));
        if (tour > 0) e = 0.9;
        if (kk >= 0 && (o.i === kk % 8)) e = 1.4;
        o.mt.emissiveIntensity += (e - o.mt.emissiveIntensity) * Math.min(1, dt * 10);
      });
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw + spin, f.pitch);
      mouth.scale.y = 0.012 + (bn > 0 ? 0.01 : 0);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.68, 0.74), 1.8, 0.9);
    return f;
  };

  /* =====================================================================================
     POISSON BOULE DE NOËL — d'après son dessin : boule rouge brillante à bandes dorées, pois blancs, petite
     étoile, attache dorée et crochet, queue et nageoires dorées. Repos : suspendu, se balance en pendule.
     Toucher : tinte et tourne sur lui-même en reflétant la lumière. Repas : rebondit vers le flocon.
     Visite : tinte contre la vitre comme un verre ; un reflet glisse pendant la lecture ; roule et s'en va.
     ===================================================================================== */
  const boule = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.95)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.95,0.32,0.36),vec3(0.72,0.08,0.14),smoothstep(0.3,0.95,ht));
float b1=1.0-smoothstep(0.012,0.02,abs(ht-0.36)),b2=1.0-smoothstep(0.012,0.02,abs(ht-0.66)),b3=1.0-smoothstep(0.018,0.026,abs(vP.x-0.14));
vec3 gold=vec3(1.0,0.82,0.36);c=mix(c,gold,max(max(b1,b2),b3));
vec2 q=vec2(vP.x*12.0,kAng*4.0);vec2 qi=floor(q);float d=(1.0-smoothstep(0.1,0.15,length(fract(q)-0.5)))*step(0.55,h3(vec3(qi,2.0)))*(1.0-max(max(b1,b2),b3));
c=mix(c,vec3(1.0,0.96,0.95),d);
float sh=exp(-pow((vP.x-0.05-uW)/0.08,2.0)-pow((ht-0.78)/0.08,2.0));c+=vec3(1.0,0.95,0.95)*0.7*sh;
c+=0.25*pow(1.0-irs,2.0)*vec3(1.0,0.7,0.7)+uL*0.3*vec3(1.0,0.9,0.8);
float chx=(vP.x-0.34)/0.05,chy=(vP.y+0.06)/0.04;c=mix(c,vec3(1.0,0.6,0.62),0.3*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.42, 0.44, 0.0, 0.42, 2.0, 2.0];
    const bodyG = P.bodyGeo(...G, 0.95, 60, 40);
    const pal = ["rgba(255,214,110,.95)", "rgba(235,170,60,.7)", "rgba(200,130,30,.5)"];
    const FINS = nageoires(K, P, { pal, queue: [0.44, 0.5, -0.4], pec: [0.16, 0.12, 0.12, -0.1, 0.38] });
    const CAP_G = new T.CylinderGeometry(0.075, 0.085, 0.07, 18).translate(0, 0.035, 0);
    const CRO_G = new T.TorusGeometry(0.04, 0.012, 8, 20);
    return { P, BODY, bodyG, FINS, CAP_G, CRO_G };
  });
  E.boule = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = boule(K), U = UU(K), m = monter(K, R, U, "1.0,0.85,0.85");
    const g = m.g, eyes = [K.eye(1, 0.3, 0.1, 0.27), K.eye(-1, 0.3, 0.1, 0.27)];
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0x9a2030, 0.44, -0.06);
    const cap = new T.Group();
    cap.position.set(-0.02, 0.4, 0);
    cap.add(new T.Mesh(R.CAP_G, orM(K)));
    const cro = new T.Mesh(R.CRO_G, orM(K));
    cro.position.y = 0.1;
    cap.add(cro);
    g.add(cap);
    const st = new T.Mesh(etoile3D(K, 0.045, 0.02, 0.012), orM(K));
    st.position.set(0.05, 0.28, 0.3);
    st.rotation.y = 0.4;
    g.add(st);
    const f = { g, U, eyes, spd: rnd(0.22, 0.28), emo: [0.1, 0.75], bouche: 0.36, avant: 0.44, bec: [0.44, -0.06, 0], ancH: 0.72 };
    K.hitOn(m.body, f);
    let pend = 0, tin = 0, rebond = 0, roule = 0, refl = 0;
    f.tap = () => {
      tin = 1.8;
      f.busy = 1.8;
      f.pause = 1.8;
      ding(2637);
      setTimeout(() => ding(3136), 120);
    };
    f.vToc = (q, v) => {
      v.dz = 0.12 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.42) (v.o1 = 1), K.onde(f, [0.44, 0, 0], 0.8), ding(3136);
    };
    f.vLire = () => (refl = 1);
    f.vAdieu = (q) => (roule = q);
    f.update = (dt) => {
      /* repos : suspendu à son crochet, en pendule */
      if (K.sigPret(f, dt, 14, 24)) (pend = 5), (f.pause = 5), (f.busy = 5);
      const dy = nage(K, f, dt, 1.6, 0.8);
      let rz = 0, spin = 0, by = 0, bk = 0;
      if (pend > 0) {
        pend = Math.max(0, pend - dt);
        f.busy = pend;
        const q = 1 - pend / 5, a = 0.28 * Math.sin(q * TAU * 2.2) * bump(q, 0, 1);
        bk = a;
        by = 0.4 * (1 - Math.cos(a)) * 0.5;
        f.pitch *= 0.9;
      }
      if (tin > 0) (tin = Math.max(0, tin - dt)), (spin = TAU * ease(1 - tin / 1.8)), (U.uL.value = bump(1 - tin / 1.8, 0, 1));
      else U.uL.value *= 0.9;
      /* repas : rebondit vers le flocon */
      if (f.mange) (rebond += dt * 7), (by = 0.12 * Math.abs(Math.sin(rebond)));
      if (f.vis && f.vis.ph === "lire") (refl = Math.max(0, refl - dt * 1.2)), (U.uW.value = -0.3 + 0.6 * (1 - refl));
      else U.uW.value = 0.0 + 0.04 * Math.sin(K.G.value * 0.7);
      if (f.vis && f.vis.ph === "dep") bk = TAU * ease(roule);
      else if (!f.vis) roule = 0;
      f.g.position.copy(f.pos);
      f.g.position.y += by;
      f.g.rotation.set(f.bank * 0.5 + bk, f.yaw + spin, f.pitch * 0.4);
      mouth.scale.y = 0.012 + (f.mange ? 0.008 : 0);
      K.blinkUpd(f, dt, 1.25);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 1.1, 1.1);
    return f;
  };

  /* =====================================================================================
     POISSON ÉTOILE — d'après son dessin : corps en dégradé rose-violet vers cyan givré, constellation
     dessinée sur le flanc, grandes nageoires translucides lavande, longues traînes de comète rose et bleue,
     étoile dorée sur la tête, halo. Repos : déploie ses nageoires et tourne lentement en scintillant.
     Toucher : éclat d'étoile, cinq étincelles. Repas : fait tourner le flocon en orbite avant de le gober.
     Visite : arrive en étoile filante, toc d'étincelle ; sa constellation s'allume au rythme des mots ;
     repart en tournoyant.
     ===================================================================================== */
  const etoileP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.6)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.78,0.42,1.0),vec3(0.75,0.95,1.0),smoothstep(-0.55,0.35,vP.x));
c=mix(c,vec3(1.0,0.6,0.88),(1.0-smoothstep(-0.65,-0.35,vP.x))*0.6);
c=mix(c,c*0.82,smoothstep(0.7,0.95,ht));c+=0.12*(1.0-irs)*vec3(0.8,0.9,1.0);
vec2 p=vec2(vP.x,vP.y);float ln=0.0,dt=0.0;
vec2 A=vec2(-0.36,0.04),Bp=vec2(-0.2,0.11),Cp=vec2(-0.04,0.03),D=vec2(0.1,0.1),E2=vec2(0.0,-0.09);
float l1=length(p-A-clamp(dot(p-A,Bp-A)/dot(Bp-A,Bp-A),0.0,1.0)*(Bp-A));
float l2=length(p-Bp-clamp(dot(p-Bp,Cp-Bp)/dot(Cp-Bp,Cp-Bp),0.0,1.0)*(Cp-Bp));
float l3=length(p-Cp-clamp(dot(p-Cp,D-Cp)/dot(D-Cp,D-Cp),0.0,1.0)*(D-Cp));
float l4=length(p-Cp-clamp(dot(p-Cp,E2-Cp)/dot(E2-Cp,E2-Cp),0.0,1.0)*(E2-Cp));
float lit=0.4+0.6*uC;
ln=(1.0-smoothstep(0.005,0.011,min(min(l1,l2),min(l3,l4))))*(0.55+0.45*uC);
dt=max(max(1.0-smoothstep(0.016,0.026,length(p-A)),1.0-smoothstep(0.012,0.02,length(p-Bp))),max(max(1.0-smoothstep(0.012,0.02,length(p-Cp)),1.0-smoothstep(0.012,0.02,length(p-D))),1.0-smoothstep(0.012,0.02,length(p-E2))));
float sid=step(0.1,abs(vP.z));c=mix(c,vec3(1.0,1.0,1.0)*(1.0+uL),clamp(ln+dt*lit*1.3,0.0,1.0)*sid);
float chx=(vP.x-0.42)/0.05,chy=(vP.y+0.06)/0.035;c=mix(c,vec3(1.0,0.66,0.86),0.4*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.6, 0.56, 0.02, 0.24, 1.7, 1.4];
    const bodyG = P.bodyGeo(...G, 0.6, 80, 30), prof = P.profil(...G);
    const aile = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      g.bezierCurveTo(10, 140, 80, 20, 200, 10);
      g.bezierCurveTo(220, 60, 240, 160, 256, 220);
    };
    const ai = { cs: [[0, "rgba(200,200,255,.75)"], [1, "rgba(150,170,255,.35)"]], ray: "rgba(255,255,255,.45)", rw: 2, ax: 300, ay: 330, a0: -2.6, a1: -1.4, edge: "rgba(255,255,255,.45)", ew: 6 };
    const FINS = [
      { tex: finX(K, aile, ai), geo: P.finCorps(prof, -0.32, 0.18, (u) => 0.34 * Math.sin(Math.PI * (0.1 + 0.85 * u)) + 0.04, 0), b: [0, 0], v: 1 },
      { tex: finX(K, aile, ai), geo: P.finCorps(prof, -0.3, 0.16, (u) => 0.3 * Math.sin(Math.PI * (0.1 + 0.85 * u)) + 0.04, 1), b: [0, 0], v: 1 },
      ...nageoires(K, P, { pal: ["rgba(230,220,255,.6)", "rgba(190,190,255,.25)", "rgba(255,255,255,.35)"], pec: [0.18, 0.11, 0.24, -0.06, 0.12] }),
    ];
    /* traînes de comète */
    const TR = [0.16, 0.06, -0.06, -0.16].map((y, i) => tube(K, [[-0.5, y * 0.4, 0], [-0.8, y * 0.8, 0.01], [-1.1, y * 1.2, 0], [-1.45, y * 1.6, 0]], 0.012 - i * 0.001));
    const trM = [0xff8ad8, 0x9ad8ff, 0xb89aff, 0x8ae8ff].map((c) => {
      const m = new T.MeshBasicMaterial({ color: c, transparent: !0, opacity: 0.8, depthWrite: !1 });
      m.color.convertSRGBToLinear();
      return m;
    });
    return { P, BODY, bodyG, FINS, TR, trM };
  });
  E.etoile = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = etoileP(K), U = { ...UU(K), uC: { value: 0 }, uE: { value: 0 } }, m = monter(K, R, U, "0.9,0.9,1.0"), TX = NOEL_T(K);
    const g = m.g, eyes = [K.eye(1, 0.42, 0.05, 0.1), K.eye(-1, 0.42, 0.05, 0.1)];
    cercler(K, eyes, 0x8a5aff);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xd07ab0, 0.56, -0.03);
    const trs = R.TR.map((geo, i) => {
      const p = pivot(K, g, 0, 0, 0);
      /* les traînes suivent l'ondulation du corps (même vague que le shader du corps), plus ample au bout */
      const mt = R.trM[i].clone();
      mt.userData.ondule = 1;
      mt.customProgramCacheKey = () => "etoileTraine";
      mt.onBeforeCompile = (sh) => {
        sh.uniforms.uA = U.uA;
        sh.uniforms.uT = U.uT;
        sh.vertexShader = "uniform float uA;\nuniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>" + WAVE(0) + "transformed.y+=0.03*sin(uT*0.9-3.0*(1.0-position.x))*(-position.x);\n");
      };
      p.add(new T.Mesh(geo, mt));
      return p;
    });
    const st = new T.Mesh(etoile3D(K, 0.06, 0.027, 0.016), orM(K));
    st.position.set(0.22, 0.3, 0);
    g.add(st);
    const halo = K.lueur("#d8c8ff");
    halo.scale.setScalar(1.5);
    g.add(halo);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.28, 0.34), emo: [0.3, 0.6], bouche: 0.3, avant: 0.6, bec: [0.57, -0.03, 0], vVit: 2.2 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let tourn = 0, orb = 0, on = null, oa = 0, dep = 0;
    f.tap = () => {
      f.busy = 1;
      U.uL.value = 1;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        vol.add(TX.eclat, f.g.localToWorld(new V3(0, 0.05, 0)), new V3(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.2), 0.16, 1.1, 1.5);
      }
      ding(1976);
    };
    f.vToc = (q, v) => {
      v.dz = 0.12 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.58, -0.03, 0], 0.7, "rgba(255,230,150,.95)"), vol.add(TX.eclat, f.g.localToWorld(new V3(0.62, 0, 0)), new V3(0, 0.1, 0.1), 0.14, 0.9, 2);
    };
    f.vLire = (k) => (U.uC.value = Math.min(1, k / Math.max(1, f.vis.sp.length)));
    f.vAdieu = (q) => (dep = q);
    f.update = (dt) => {
      /* repos : nageoires déployées, tourne sur lui-même en scintillant */
      if (K.sigPret(f, dt, 14, 24)) (tourn = 4.2), (f.pause = 4.2), (f.busy = 4.2);
      /* repas : le flocon tourne en orbite autour de lui avant d'être gobé */
      if (f.mange && !orb && !f.vis && (!on || on.eat))
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && !n.orb && n.p.distanceTo(f.pos) < 0.55) {
            (n.orb = 1), (n.v = 0), (on = n), (f.cible = n), (orb = 1.5), (f.pause = 1.5), (oa = 0);
            break;
          }
      const dy = nage(K, f, dt, 2.2, 1.1);
      let bk = 0;
      if (orb > 0 && on) {
        orb = Math.max(0, orb - dt);
        oa += dt * 6;
        const c0 = f.g.localToWorld(new V3(0.1, 0, 0)), r = 0.35 * (orb / 1.5) + 0.05;
        on.p.set(c0.x + Math.cos(oa) * r, c0.y + Math.sin(oa) * r * 0.6, c0.z + Math.sin(oa) * r * 0.5);
        if (orb <= 0) on.p.copy(K.bouchePt(f, new V3()));
      }
      if (tourn > 0) {
        tourn = Math.max(0, tourn - dt);
        f.busy = tourn;
        const q = 1 - tourn / 4.2;
        bk = TAU * ease(q);
        U.uE.value = 0.1 * bump(q, 0, 1);
        if (Math.random() < dt * 10) vol.add(TX.eclat, f.g.localToWorld(new V3(rnd(-0.4, 0.4), rnd(-0.3, 0.3), rnd(-0.2, 0.2))), new V3(0, 0.05, 0), 0.07, 0.7, 2);
      } else U.uE.value *= 0.9;
      if (f.vis && f.vis.ph === "arr" && Math.random() < dt * 20) vol.add(TX.eclat, f.g.localToWorld(new V3(-0.6, 0, 0)), new V3(0, 0, 0), 0.08, 0.6, 1);
      if (f.vis && f.vis.ph === "dep") bk = TAU * ease(dep);
      if (!f.vis) U.uC.value += (0 - U.uC.value) * Math.min(1, dt * 0.5);
      U.uL.value = Math.max(0, U.uL.value - dt * 1.2);
      vol.upd(dt);
      trs.forEach((p, i) => (p.rotation.z = 0.03 * Math.sin(K.G.value * 1.5 + i)));
      st.rotation.y = 0.5 * Math.sin(K.G.value * 0.9);
      halo.material.opacity = 0.18 + 0.08 * Math.sin(K.G.value * 1.4) + 0.4 * U.uL.value;
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + bk, f.yaw, f.pitch);
      mouth.scale.y = 0.012 + (orb > 0 ? 0.008 : 0);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.66, 0.72), 1.6, 0.7);
    return f;
  };

  /* =====================================================================================
     RAIE AURORE — d'après son dessin : raie aux grandes ailes en dégradé turquoise → bleu → violet,
     voiles d'aurore qui ondulent sur le dos, paillettes, ventre crème, cornes céphaliques, longue queue
     fine au bout lumineux. Repos : des voiles d'aurore défilent sur son dos. Toucher : vague aurorale.
     Repas : se pose sur le flocon, s'enfouit dans le sable et ressort en se secouant.
     Visite : se dresse à la verticale, ailes ouvertes en rideau, toc du museau ; l'aurore change de couleur
     à chaque phrase ; replie ses ailes et plonge.
     ===================================================================================== */
  const raie = memo((K) => {
    const { T } = K;
    /* corps : ellipsoïde aplati, ailes balayées vers l'arrière */
    const geo = new T.SphereGeometry(1, 64, 24);
    {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const az = Math.abs(z);
        const X = x * 0.42 - 0.42 * az * az + 0.08 * (1 - az);
        const Y = y * 0.1 * (1 - 0.75 * az * az) + 0.02 * (1 - az);
        p.setXYZ(i, X, Y, z * 1.05);
      }
      geo.computeVertexNormals();
    }
    const Ur = { uT: { value: 0 }, uF: { value: 0.1 }, uA: { value: 0 }, uW: { value: -9 }, uH: { value: 0 } };
    const m = new T.MeshToonMaterial({ gradientMap: K.GM });
    shaderSimple(
      m,
      "raieAurore",
      `vec3 nf=normalize(vNormal);float irs=abs(dot(nf,normalize(vViewPosition)));
float az=clamp(abs(vS.z)/1.05,0.0,1.0);
vec3 c0=vec3(0.15,0.85,0.85),c1=vec3(0.15,0.5,0.95),c2=vec3(0.62,0.42,1.0);
vec3 c=mix(mix(c0,c1,smoothstep(0.1,0.6,az)),c2,smoothstep(0.55,1.0,az));
vec3 aur=0.55+0.45*cos(6.2832*(vec3(0.3,0.55,0.8)+uH+az*0.5));
float cur=smoothstep(0.55,1.0,sin(vS.z*9.0+vS.x*3.0-uT*0.8*(1.0+uA*3.0))*0.5+0.5)*smoothstep(0.2,0.6,az);
c=mix(c,aur,0.45*cur);
float wv=exp(-pow((az-uW)*5.0,2.0));c+=aur*0.6*wv;
float gl=step(0.9,h3(floor(vS*vec3(60.0,60.0,60.0))));c+=0.4*gl*(0.5+0.5*sin(uT*2.0+vS.z*20.0));
float bel=1.0-smoothstep(-0.01,0.02,vS.y);c=mix(c,vec3(0.86,0.9,0.88),bel*0.7);
c+=0.15*pow(1.0-irs,2.0)*vec3(0.6,0.9,1.0);
float chx=(vS.x-0.36)/0.05,chz=(abs(vS.z)-0.16)/0.04;c=mix(c,vec3(1.0,0.66,0.76),0.3*exp(-(chx*chx+chz*chz))*(1.0-bel));
diffuseColor.rgb=pow(c,vec3(2.2));`,
      Ur,
      "float zz=abs(position.z);transformed.y+=uF*sin(uT*1.6-zz*2.0)*zz*zz;",
    );
    K.addRim(m, "0.6,0.95,1.0", "0.6");
    const CORNE_G = tube(K, [[0, 0, 0], [0.08, 0.0, 0.0], [0.13, -0.03, 0.02], [0.12, -0.07, 0.02]], 0.02);
    const QUEUE_G = tube(K, [[-0.3, 0.02, 0], [-0.7, 0.02, 0], [-1.1, 0.04, 0], [-1.45, 0.06, 0]], 0.012);
    const qM = toonM(K, 0x2aa8b8);
    const corM = toonM(K, 0x2ab8b0);
    return { geo, m, Ur, CORNE_G, QUEUE_G, qM, corM };
  });
  E.raieaur = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = raie(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const inner = new T.Group();
    g.add(inner);
    const body = new T.Mesh(R.geo, R.m);
    inner.add(body);
    [1, -1].forEach((sd) => {
      const c = new T.Mesh(R.CORNE_G, R.corM);
      c.position.set(0.4, 0.0, sd * 0.13);
      c.rotation.y = sd * -0.3;
      if (sd < 0) c.scale.z = -1;
      inner.add(c);
    });
    const queue = new T.Mesh(R.QUEUE_G, R.qM);
    inner.add(queue);
    const bout = K.lueur("#b8fff2");
    bout.position.set(-1.45, 0.06, 0);
    bout.scale.setScalar(0.18);
    inner.add(bout);
    const eyes = [K.eye(1, 0.36, 0.05, 0.16), K.eye(-1, 0.36, 0.05, 0.16)];
    eyes.forEach((e) => inner.add(e.g));
    const U = { uT: R.Ur.uT, uA: { value: 0 }, uSeed: { value: 0 } };
    const f = { g, U, eyes, spd: rnd(0.24, 0.3), emo: [0, 0.4], bouche: 0.4, avant: 0.45, bec: [0.45, -0.02, 0], ancH: 0.6 };
    K.hitOn(body, f);
    let voi = 0, vag = 0, enf = 0, ep = 0, vert = 0, ez = 0;
    f.tap = () => {
      vag = 1.8;
      f.busy = 1.8;
      K.emote(f, "star");
    };
    f.repas = () => ((enf = 5), (f.pause = 5), (ep = 0), (ez = solZ(K)));
    f.vTour = (q, v) => (vert = ease(q));
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.0, 0.08, 0], 1.5, "rgba(140,255,230,.9)");
    };
    f.vLire = (k) => {
      const s = f.vis.sp[k - 1];
      if (s && /[.,!?;:…]$/.test(s.textContent)) R.Ur.uH.value += 0.22;
    };
    f.vAdieu = (q, v) => ((vert = 1 - ease(q)), (v.dy = -0.4 * ease(q)));
    f.update = (dt) => {
      if (K.sigPret(f, dt, 14, 24)) (voi = 5), (f.busy = 5);
      K.act(f, dt, 1.2);
      const v = f.vel.length();
      R.Ur.uT.value += dt * (1 + v * 2);
      R.Ur.uF.value = 0.09 + v * 0.06 + (f.vis ? 0.03 : 0);
      let oy = 0, oz = 0, sh = 0;
      if (voi > 0) (voi = Math.max(0, voi - dt)), (f.busy = voi), (R.Ur.uA.value = bump(1 - voi / 5, 0, 1));
      else R.Ur.uA.value *= 0.95;
      if (vag > 0) (vag = Math.max(0, vag - dt)), (R.Ur.uW.value = -0.1 + 1.3 * (1 - vag / 1.8));
      else R.Ur.uW.value = -9;
      if (enf > 0) {
        /* s'enfouit dans le sable puis ressort en se secouant */
        enf = Math.max(0, enf - dt);
        const q = 1 - enf / 5, k = Math.min(1, q / 0.3, Math.max(0, (1 - q) / 0.3));
        oy = (B.sy + 0.06 - f.pos.y) * ease(k);
        oz = (ez - f.pos.z) * ease(k);
        if (q > 0.32 && ep < 1) (ep = 1), K.poussiere(new V3(f.pos.x, B.sy + 0.1, ez), 10);
        if (q > 0.55 && q < 0.7) sh = 0.12 * Math.sin(q * 140) * bump(q, 0.55, 0.7);
        if (q > 0.6 && ep < 2) (ep = 2), K.poussiere(new V3(f.pos.x, B.sy + 0.12, ez), 6);
      }
      if (!f.vis) vert *= Math.exp(-dt * 3);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.position.z += oz;
      f.g.rotation.set(f.bank * 1.2 + sh + vert * Math.PI, f.yaw, f.pitch * 0.6 + vert * (Math.PI / 2 - 0.15));
      queue.rotation.y = 0.15 * Math.sin(K.G.value * 1.3);
      bout.material.opacity = 0.6 + 0.3 * Math.sin(K.G.value * 2.5);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.72, 0.8), 2.2, 1.6);
    return f;
  };
  /* ---------- lot 7 : animaux marins (d'après les vrais animaux) ---------- */
  /* le sable n'est visible qu'au fond du bac : profondeur où poser un animal au sol */
  const solZ = (K) => K.rnd(-5.5, -4.2);
  const matS = (K, col, key, frag, U, vtx, rim = "0.8,0.95,1.0", rk = "0.45") => {
    const m = toonM(K, col);
    shaderSimple(m, key, frag, U, vtx);
    K.addRim(m, rim, rk);
    return m;
  };
  const sph = (K, sx, sy, sz, x = 0, y = 0, z = 0, w = 24, h = 14) => new K.T.SphereGeometry(1, w, h).scale(sx, sy, sz).translate(x, y, z);
  const PLANCTON_T = memo((K) =>
    K.tex(32, 32, (g) => {
      const r = g.createRadialGradient(16, 16, 1, 16, 16, 15);
      r.addColorStop(0, "rgba(230,255,240,1)");
      r.addColorStop(0.4, "rgba(170,255,210,.6)");
      r.addColorStop(1, "rgba(170,255,210,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 32, 32);
    }),
  );

  /* =====================================================================================
     RAIE MANTA — d'après la vraie : dos noir bleuté aux taches blanches en chevron sur les épaules,
     ventre blanc taché de sombre avec les fentes branchiales, ailes triangulaires pointues, lobes
     céphaliques enroulés devant la grande bouche, queue courte. Vol ample et lent.
     Repos : grand looping lent. Toucher : looping vif et pluie de paillettes. Repas : ouvre grand,
     déroule ses lobes et aspire un nuage de plancton. Visite : se colle à plat ventre blanc contre la
     vitre, toc du bout de l'aile ; ailes qui ondulent lentement ; glisse vers le haut.
     ===================================================================================== */
  const manta = memo((K) => {
    const { T } = K;
    const geo = new T.SphereGeometry(1, 72, 28);
    {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.abs(z);
        const X = x * 0.4 * (1 - 0.9 * Math.pow(az, 1.6)) - 0.36 * Math.pow(az, 1.8) + 0.06;
        const Y = y * 0.13 * (1 - 0.84 * az) + 0.015 * (1 - az * az);
        p.setXYZ(i, X, Y, z * 1.25);
      }
      geo.computeVertexNormals();
    }
    const U = { uT: { value: 0 }, uF: { value: 0.12 } };
    const m = matS(
      K,
      0xffffff,
      "manta",
      `#include <color_fragment>
float az=clamp(abs(vS.z)/1.25,0.0,1.0);float yb=vS.y-0.015*(1.0-az*az);float top=smoothstep(-0.006,0.006,yb);
vec3 dos=vec3(0.05,0.07,0.14)+0.06*vec3(0.3,0.5,1.0)*fbm(vS*14.0);
vec2 q=vec2(vS.x,az),a=vec2(0.2,0.15),ab=vec2(-0.3,0.36);float t=clamp(dot(q-a,ab)/dot(ab,ab),0.0,1.0);float dd=length(q-a-t*ab);
float pat=1.0-smoothstep(0.055-0.04*t,0.085-0.04*t,dd);pat*=0.75+0.25*fbm(vS*30.0);
dos=mix(dos,vec3(0.86,0.9,0.95),pat);
dos+=vec3(0.4,0.55,0.8)*0.12*step(0.985,h3(floor(vS*50.0)))*(1.0-pat);
vec3 ven=vec3(0.93,0.95,0.98);
vec2 sg=vec2(vS.x*20.0,abs(vS.z)*20.0);float sp=step(0.8,h3(vec3(floor(sg),3.0)))*(1.0-smoothstep(0.14,0.22,length(fract(sg)-0.5)));
ven=mix(ven,vec3(0.12,0.14,0.24),sp*step(az,0.5)*smoothstep(0.2,0.0,vS.x));
float gl=0.0;for(int i=0;i<5;i++){float xx=0.26-float(i)*0.04;gl+=(1.0-smoothstep(0.003,0.007,abs(vS.x-xx)))*smoothstep(0.08,0.1,az)*(1.0-smoothstep(0.17,0.19,az));}
ven*=1.0-0.4*min(gl,1.0);
ven=mix(ven,vec3(0.12,0.14,0.24),smoothstep(0.72,0.95,az)*0.85);
vec3 c=mix(ven,dos,top);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      U,
      "float zz=abs(position.z);transformed.y+=uF*sin(uT-zz*1.3+position.x*1.5)*zz*zz*0.7;",
      "0.6,0.8,1.0",
      "0.5",
    );
    const LOBE_G = sph(K, 0.12, 0.016, 0.04, 0.1, 0, 0, 16, 8);
    const BOUCHE_G2 = sph(K, 1, 1, 1, 0, 0, 0, 16, 10);
    const QUEUE_G = tube(K, [[-0.3, 0.01, 0], [-0.55, 0.015, 0], [-0.8, 0.03, 0], [-0.95, 0.04, 0]], 0.011);
    return { geo, m, U, LOBE_G, BOUCHE_G2, QUEUE_G, dM: toonM(K, 0x16203a), iM: toonM(K, 0x0a0e1c) };
  });
  E.raie = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = manta(K), TX = NOEL_T(K), PT = PLANCTON_T(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const body = new T.Mesh(R.geo, R.m);
    g.add(body);
    const lobes = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.42, -0.012, sd * 0.13);
      p.rotation.order = "YZX";
      p.add(new T.Mesh(R.LOBE_G, R.dM));
      return p;
    });
    const bouche = new T.Mesh(R.BOUCHE_G2, R.iM);
    bouche.position.set(0.455, -0.012, 0);
    g.add(bouche);
    g.add(new T.Mesh(R.QUEUE_G, R.dM));
    const eyes = [K.eye(1, 0.37, 0.015, 0.16), K.eye(-1, 0.37, 0.015, 0.16)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K), pl = [];
    const f = { g, U: { uT: R.U.uT, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.26, 0.32), emo: [0, 0.35], bouche: 0.5, avant: 0.47, bec: [0.47, -0.01, 0], ancH: 0.55 };
    K.hitOn(body, f);
    f.dispose = () => (vol.vider(), pl.forEach((o) => (K.SF.remove(o.sp), o.sp.material.dispose())));
    let lp = 0, lpD = 4.5, lpR = 0.6, mg = 0, ou = 0, vert = 0, fl = 0;
    f.tap = () => {
      lp = lpD = 2.2;
      lpR = 0.4;
      f.pause = f.busy = 2.2;
      for (let i = 0; i < 14; i++) vol.add(TX.eclat, f.g.localToWorld(new V3(rnd(-0.4, 0.4), rnd(0.1, 0.5), rnd(-1, 1))), new V3(0, -rnd(0.15, 0.35), 0), rnd(0.06, 0.1), rnd(1.6, 2.6), 1);
    };
    f.repas = () => {
      mg = 1.8;
      f.pause = 1.8;
      for (let i = 0; i < 12; i++) {
        const sp = new T.Sprite(new T.SpriteMaterial({ map: PT, transparent: !0, depthWrite: !1, blending: T.AdditiveBlending }));
        const p0 = f.g.localToWorld(new V3(rnd(0.7, 1.2), rnd(-0.25, 0.25), rnd(-0.4, 0.4)));
        sp.position.copy(p0);
        sp.scale.setScalar(rnd(0.04, 0.07));
        K.SF.add(sp);
        pl.push({ sp, p0, t: -rnd(0, 0.4) });
      }
    };
    f.vTour = (q) => (vert = ease(q));
    f.vToc = (q, v) => {
      fl = bump(q, 0.2, 0.6);
      v.dz = 0.08 * fl;
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [-0.3, 0, 1.15], 0.8);
    };
    f.vAdieu = (q, v) => (v.dy = 1.1 * ease(q));
    f.update = (dt) => {
      if (K.sigPret(f, dt, 16, 26)) (lp = lpD = 4.5), (lpR = 0.6), (f.pause = f.busy = 4.5);
      K.act(f, dt, 0.9);
      const v = f.vel.length();
      R.U.uT.value += dt * (1.5 + v * 2.5 + fl * 6);
      let uF = 0.1 + v * 0.2 + fl * 0.15, la = 0;
      const off = new V3();
      if (lp > 0) {
        lp = Math.max(0, lp - dt);
        f.busy = lp;
        const a = TAU * ease(1 - lp / lpD);
        la = a;
        off.set(Math.cos(f.yaw) * Math.sin(a) * lpR, (1 - Math.cos(a)) * lpR, -Math.sin(f.yaw) * Math.sin(a) * lpR);
        uF += 0.08;
      }
      if (f.vis) {
        if (f.vis.ph === "lire") uF = 0.07;
      } else vert *= Math.exp(-dt * 3);
      R.U.uF.value += (uF - R.U.uF.value) * Math.min(1, dt * 3);
      /* repas : lobes déroulés, bouche ouverte, plancton aspiré */
      if (mg > 0) mg = Math.max(0, mg - dt);
      ou += ((mg > 0 ? 1 : 0) - ou) * Math.min(1, dt * 6);
      const mo = f.g.localToWorld(new V3(0.46, -0.01, 0));
      for (let i = pl.length - 1; i >= 0; i--) {
        const o = pl[i];
        o.t += dt;
        const k = Math.max(0, Math.min(1, o.t / 1.2));
        o.sp.position.lerpVectors(o.p0, mo, ease(k));
        o.sp.material.opacity = k < 0.9 ? 1 : (1 - k) * 10;
        if (o.t >= 1.2) K.SF.remove(o.sp), o.sp.material.dispose(), pl.splice(i, 1);
      }
      lobes.forEach((p, i) => {
        const sd = i ? -1 : 1;
        p.rotation.x = sd * 1.25 * (1 - ou) + 0.05 * Math.sin(K.G.value * 2 + i);
        p.rotation.z = -0.35 * ou;
        p.rotation.y = -sd * 0.25 * ou;
        p.scale.x = 0.75 + 0.35 * ou;
      });
      bouche.scale.set(0.02, 0.012 + 0.045 * ou, 0.09 + 0.02 * ou);
      vol.upd(dt);
      f.g.position.copy(f.pos).add(off);
      f.g.rotation.set(f.bank * 1.1, f.yaw, f.pitch * 0.6 + la + vert * (Math.PI / 2 - 0.1));
      K.blinkUpd(f, dt, 0.75);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.8, 0.86), 2.6, 1.8);
    return f;
  };

  /* =====================================================================================
     LOUTRE DE MER — d'après la vraie : fourrure brun foncé très dense, tête et cou crème, gros nez noir,
     coussinets de moustaches blancs, petites oreilles, pattes avant courtes, pattes arrière palmées,
     queue épaisse aplatie. Flotte sur le dos en surface, plonge de temps en temps.
     Repos : fait sa toilette sur le dos. Toucher : se tient les joues et fait un tonneau. Repas : pose un
     caillou sur son ventre et y casse la nourriture. Visite : se retourne et tape la vitre avec un petit
     caillou ; se frotte les moustaches ; plonge sur le dos.
     ===================================================================================== */
  const loutre = memo((K) => {
    const { T } = K;
    const furM = matS(
      K,
      0xffffff,
      "loutreFur",
      `#include <color_fragment>
vec3 br=vec3(0.33,0.22,0.14),cr=vec3(0.9,0.82,0.68);
float hx=smoothstep(0.26,0.42,vS.x);vec3 c=mix(br,cr,hx);
c=mix(c,br*0.7,(1.0-hx)*smoothstep(0.02,0.15,vS.y)*0.6);
float fu=fbm(vS*30.0),st=fbm(vec3(vS.x*90.0,vS.y*12.0,vS.z*90.0));c*=0.8+0.24*fu+0.14*st;
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "0.95,0.85,0.7",
      "0.4",
    );
    const PARTS = [sph(K, 0.4, 0.155, 0.165, -0.06, 0, 0, 40, 24), sph(K, 0.16, 0.135, 0.14, 0.31, 0.025, 0), sph(K, 0.135, 0.12, 0.135, 0.46, 0.045, 0, 32, 20), sph(K, 0.045, 0.036, 0.042, 0.575, 0.0, 0.034), sph(K, 0.045, 0.036, 0.042, 0.575, 0.0, -0.034)];
    const NEZ_G = sph(K, 0.02, 0.018, 0.03, 0.618, 0.03, 0, 14, 10);
    const OREILLE_G = sph(K, 0.022, 0.026, 0.014, 0, 0, 0, 12, 8);
    const MOUST_G = [0.02, -0.01, -0.035].map((dy, i) => tube(K, [[0, 0, 0], [0.025, dy * 0.6, 0.05], [0.045, dy, 0.1]], 0.0028));
    const PATTE_G = sph(K, 0.045, 0.028, 0.034, 0.035, -0.01, 0, 14, 10);
    const PIED_G = sph(K, 0.1, 0.014, 0.055, -0.08, 0, 0, 16, 8);
    const QUEUE_G = sph(K, 0.17, 0.028, 0.06, -0.15, 0, 0, 20, 10);
    const CAIL_G = new T.DodecahedronGeometry(0.045, 1).scale(1, 0.6, 0.9);
    return { furM, PARTS, NEZ_G, OREILLE_G, MOUST_G, PATTE_G, PIED_G, QUEUE_G, CAIL_G, pM: toonM(K, 0x2c1c12), nM: toonM(K, 0x16100c), wM: new T.MeshBasicMaterial({ color: 0xfaf6ee }), cM: toonM(K, 0x8e9096) };
  });
  E.loutre = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = loutre(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const parts = R.PARTS.map((geo) => g.add(new T.Mesh(geo, R.furM)) && g.children[g.children.length - 1]);
    const nez = new T.Mesh(R.NEZ_G, R.nM);
    g.add(nez);
    [1, -1].forEach((sd) => {
      const o = new T.Mesh(R.OREILLE_G, R.pM);
      o.position.set(0.42, 0.155, sd * 0.085);
      g.add(o);
      R.MOUST_G.forEach((geo) => {
        const w = new T.Mesh(geo, R.wM);
        w.position.set(0.59, -0.005, sd * 0.05);
        w.scale.z = sd;
        g.add(w);
      });
    });
    const pat = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.3, -0.11, sd * 0.085);
      p.add(new T.Mesh(R.PATTE_G, R.pM));
      return p;
    });
    const pieds = [1, -1].map((sd) => {
      const p = pivot(K, g, -0.4, -0.05, sd * 0.09);
      p.rotation.y = -sd * 0.25;
      p.add(new T.Mesh(R.PIED_G, R.pM));
      return p;
    });
    const qp = pivot(K, g, -0.42, 0, 0);
    qp.add(new T.Mesh(R.QUEUE_G, R.furM));
    const cail = new T.Mesh(R.CAIL_G, R.cM);
    cail.visible = !1;
    g.add(cail);
    const cailP = new T.Mesh(R.CAIL_G, R.cM);
    cailP.scale.setScalar(0.6);
    cailP.position.set(0.07, 0, 0);
    cailP.visible = !1;
    pat[0].add(cailP);
    const eyes = [K.eye(1, 0.55, 0.08, 0.085), K.eye(-1, 0.55, 0.08, 0.085)];
    eyes.forEach((e) => g.add(e.g));
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.26, 0.32), emo: [0.2, 0.75], bouche: 0.4, avant: 0.64, bec: [0.62, 0.0, 0], ancH: 0.62 };
    K.hitOn(parts[0], f);
    K.hitOn(parts[2], f);
    let t = 0, d = 1, plonge = 0, surfT = rnd(14, 24), toil = 0, joue = 0, roll = 0, mg = 0, mh = 0, toc = 0, fr = 0, vd = 0;
    f.tap = () => ((joue = 1.8), (f.pause = f.busy = 1.8), K.emote(f, "heart"));
    f.repas = () => ((mg = 1.8), (f.pause = 1.8), (mh = 0));
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.12, 0.42) + bump(q, 0.5, 0.8);
      cailP.visible = !0;
      v.dz = 0.05 * toc;
      if (!v.o1 && q > 0.27) (v.o1 = 1), K.onde(f, [0.66, -0.02, 0.1], 0.6);
      if (!v.o2 && q > 0.65) (v.o2 = 1), K.onde(f, [0.66, -0.02, 0.1], 0.6);
    };
    f.vLire = () => (fr = 1);
    f.vAdieu = (q, v) => ((vd = ease(q)), (v.dy = -0.5 * ease(q)), (cailP.visible = !1));
    f.update = (dt) => {
      t += dt;
      if (!f.vis) {
        vd = 0;
        if (plonge > 0) plonge -= dt;
        else if ((surfT -= dt) < 0 && !f.mange) (plonge = rnd(6, 10)), (surfT = rnd(18, 30)), f.tgt.set(rnd(-B.x, B.x), rnd(B.y0, B.y1 - 1), rnd(-2, 0.5));
        if (plonge <= 0 && !f.mange) f.tgt.y = B.y1 + 0.35;
      }
      const dos = !f.vis && ((plonge <= 0 && f.pos.y > B.y1 - 0.25) || mg > 0);
      d += ((dos ? 1 : 0) - d) * Math.min(1, dt * 2.2);
      if (d > 0.85 && K.sigPret(f, dt, 12, 22)) (toil = 3.6), (f.pause = f.busy = 3.6);
      K.act(f, dt, 1.4);
      const v = f.vel.length();
      let pz = -0.7, pz2 = -0.7, rl = 0;
      /* nage : ondulation ; sur le dos : pédale doucement */
      const sw = Math.sin(t * (3 + v * 6));
      qp.rotation.z = (1 - d) * 0.35 * sw + d * 0.12 * Math.sin(t * 1.6);
      pieds.forEach((p, i) => (p.rotation.z = (1 - d) * 0.3 * sw + d * 0.35 * Math.sin(t * 2.4 + i * Math.PI)));
      if (toil > 0) {
        toil = Math.max(0, toil - dt);
        f.busy = toil;
        pz = 0.9 + 0.35 * Math.sin(t * 9);
        pz2 = 0.9 + 0.35 * Math.sin(t * 9 + Math.PI);
        rl = 0.25 * Math.sin(t * 2.2);
      }
      if (joue > 0) {
        joue = Math.max(0, joue - dt);
        pz = pz2 = 1.15;
        roll = TAU * ease(1 - joue / 1.8);
      } else roll = 0;
      if (mg > 0) {
        mg = Math.max(0, mg - dt);
        const q = 1 - mg / 1.8;
        cail.visible = q > 0.05 && q < 0.95;
        cail.position.set(0.06, -0.16, 0);
        const h = Math.max(0, Math.sin(q * Math.PI * 8));
        pz = pz2 = 0.1 + 0.6 * h;
        const k = Math.floor(q * 4);
        if (k > mh && q < 0.95) (mh = k), K.burst(g.localToWorld(new V3(0.06, -0.2, 0)), 2);
      } else cail.visible = !1;
      if (f.vis) {
        const ph = f.vis.ph;
        if (ph === "toc") (pz = 0.4 + 0.9 * toc), (pz2 = -0.3);
        else if (ph === "lire") (fr = Math.max(0, fr - dt * 1.2)), (pz = 1.25 + 0.15 * Math.sin(t * 14) * fr), (pz2 = 1.25 + 0.15 * Math.sin(t * 14 + 2) * fr);
        else if (ph !== "dep") cailP.visible = ph === "souffle";
      } else cailP.visible = !1;
      pat[0].rotation.z += (pz - pat[0].rotation.z) * Math.min(1, dt * 10);
      pat[1].rotation.z += (pz2 - pat[1].rotation.z) * Math.min(1, dt * 10);
      const fl = d * 0.12 * Math.sin(t * 1.3);
      f.g.position.copy(f.pos);
      f.g.position.y += fl * 0.3;
      f.g.rotation.set(f.bank * (1 - d) + d * Math.PI + roll + rl + vd * Math.PI, f.yaw, f.pitch * (1 - d) + d * 0.22 + fl);
      K.blinkUpd(f, dt, 0.6);
      K.shadowUpd(f);
    };
    K.place(f, rnd(1.05, 1.1), 1.6, 0.8);
    return f;
  };

  /* =====================================================================================
     MANCHOT EMPEREUR — d'après le vrai : tête et gorge noires, dos gris ardoise, ventre blanc, taches
     d'oreille jaune orangé qui fondent en jaune pâle sur la poitrine, long bec fin noir à bande orangée,
     ailerons sombres dessus et blancs dessous. Nage en torpille rapide.
     Repos : se pose sur le sable, se dandine et lisse ses plumes. Toucher : se dresse et salue, ailerons
     écartés, et chante. Repas : remonte et plonge en piqué sur le flocon. Visite : debout, toc du bec ;
     hoche la tête au rythme des mots ; s'incline et file en torpille.
     ===================================================================================== */
  const manchot = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.95)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 blk=vec3(0.035,0.04,0.055),dos=vec3(0.2,0.24,0.31),wh=vec3(0.97,0.97,0.95);
float lim=0.52+0.04*sin(vP.x*11.0)+0.1*smoothstep(0.05,0.3,vP.x);
vec3 c=mix(wh,dos,smoothstep(lim-0.025,lim+0.025,ht));
c=mix(c,blk,smoothstep(0.22,0.3,vP.x));
float ear=exp(-pow((vP.x-0.31)/0.05,2.0)-pow((ht-0.55)/0.08,2.0));
float neck=exp(-pow((vP.x-0.2)/0.07,2.0)-pow((ht-0.42)/0.12,2.0));
float chest=exp(-pow((vP.x-0.14)/0.09,2.0)-pow((ht-0.15)/0.18,2.0));
c=mix(c,vec3(1.0,0.7,0.12),clamp(ear*1.7,0.0,1.0));
c=mix(c,vec3(1.0,0.82,0.38),clamp(neck*1.2,0.0,1.0)*(1.0-smoothstep(0.3,0.36,vP.x)));
c=mix(c,vec3(1.0,0.95,0.78),clamp(chest,0.0,1.0)*step(vP.x,0.24));
float fe=fbm(vP*60.0);c*=0.94+0.08*fe;
c+=0.06*(1.0-irs)*vec3(0.6,0.7,0.9);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.6, 0.5, -0.02, 0.2, 1.8, 1.7];
    const bodyG = P.bodyGeo(...G, 0.95, 64, 32);
    const BEC_G = new T.ConeGeometry(0.028, 0.24, 12).rotateZ(-Math.PI / 2).translate(0.12, 0, 0);
    const MAND_G = new T.ConeGeometry(0.014, 0.12, 8).rotateZ(-Math.PI / 2).scale(1, 1, 1.5).translate(0.06, 0, 0);
    const AIL_G = sph(K, 0.17, 0.014, 0.05, -0.15, 0, 0, 20, 10);
    const ailM = matS(K, 0xffffff, "aileron", "#include <color_fragment>\nvec3 c=mix(vec3(0.95,0.95,0.93),vec3(0.13,0.15,0.2),smoothstep(-0.002,0.002,vS.y));c=mix(c,vec3(0.06,0.07,0.09),smoothstep(0.03,0.045,abs(vS.z))*(1.0-step(0.0,vS.y))*0.7);diffuseColor.rgb=pow(c,vec3(2.2));");
    const PIED_G = sph(K, 0.055, 0.014, 0.035, 0.03, 0, 0, 14, 8);
    const QUEUE_G = new T.ConeGeometry(0.04, 0.1, 8).rotateZ(Math.PI / 2).scale(1, 0.4, 1).translate(-0.66, -0.02, 0);
    return { P, BODY, bodyG, FINS: [], BEC_G, MAND_G, AIL_G, ailM, PIED_G, QUEUE_G, nM: toonM(K, 0x15171d), oM: toonM(K, 0xff8a3a), gM: toonM(K, 0x2c2e36) };
  });
  E.manchot = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = manchot(K), U = UU(K), m = monter(K, R, U, "0.8,0.9,1.0");
    const g = m.g;
    const bec = pivot(K, g, 0.48, -0.005, 0);
    bec.rotation.z = -0.1;
    bec.add(new T.Mesh(R.BEC_G, R.nM));
    const mand = new T.Mesh(R.MAND_G, R.oM);
    mand.position.set(0.02, -0.016, 0);
    bec.add(mand);
    const ail = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.2, -0.03, sd * 0.165);
      p.add(new T.Mesh(R.AIL_G, R.ailM));
      return p;
    });
    [1, -1].forEach((sd) => {
      const p = new T.Mesh(R.PIED_G, R.gM);
      p.position.set(-0.56, -0.09, sd * 0.05);
      g.add(p);
    });
    g.add(new T.Mesh(R.QUEUE_G, R.nM));
    const eyes = [K.eye(1, 0.4, 0.045, 0.09), K.eye(-1, 0.4, 0.045, 0.09)];
    eyes.forEach((e) => g.add(e.g));
    const f = { g, U, eyes, spd: rnd(0.46, 0.52), emo: [0.15, 0.6], bouche: 0.42, avant: 0.72, bec: [0.71, -0.03, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    let t = 0, cool = 0, up = 0, sab = 0, sal = 0, piq = 0, pn = null, p0 = new V3(), p1 = new V3(), gy = 0, gz = 0, toc = 0, nod = 0, bow = 0, gl = 0, glD = 1, GP = null;
    /* visite de la Petite lune de glace (decors-peints-xp.js) : glisse sur le ventre par-dessus, de P[0] à P[2] en passant par P[1] */
    f.glisse = (P, d = 4) => {
      GP = P.map((p) => p.clone());
      glD = gl = d;
      f.mode = null;
      f.pause = f.busy = d;
      f.vel.set(0, 0, 0);
    };
    const chant = () => [784, 988, 1175].forEach((h, i) => setTimeout(() => ding(h), i * 220));
    f.tap = () => {
      sal = 2.6;
      f.pause = f.busy = 2.6;
      K.emote(f, "note");
      chant();
    };
    f.vTour = (q) => (up = ease(q));
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.1, 0.42) + bump(q, 0.5, 0.82);
      if (!v.o1 && q > 0.26) (v.o1 = 1), K.onde(f, [0.7, -0.03, 0], 0.6);
      if (!v.o2 && q > 0.66) (v.o2 = 1), K.onde(f, [0.7, -0.03, 0], 0.6);
    };
    f.vLire = () => (nod = 1);
    f.vAdieu = (q) => ((bow = bump(q, 0, 0.5)), (up = 1 - ease(Math.min(1, q * 1.6))));
    f.update = (dt) => {
      t += dt;
      if (!f.vis && !sab && !piq && !sal && K.sigPret(f, dt, 16, 26)) {
        sab = 8;
        f.pause = f.busy = 8;
        f.vel.set(0, 0, 0);
        p0.copy(f.pos);
        gy = B.sy + 0.62 * f.sc;
        gz = solZ(K);
      }
      /* repas : remonte puis plonge en piqué sur le flocon */
      cool = Math.max(0, cool - dt);
      if (f.mange && !piq && !cool && !f.vis && !sab)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(f.pos) > 0.6) {
            pn = n;
            cool = 2.4;
            piq = 1.6;
            f.pause = 1.6;
            f.cible = n;
            p0.copy(f.pos);
            p1.set(n.p.x - Math.sign(n.p.x - f.pos.x || 1) * 0.5, Math.max(n.p.y + 0.9, B.y1 + 0.2), n.p.z);
            break;
          }
      const dy = nage(K, f, dt, 2.4, 1.4);
      let lean = 0, pa = f.pitch * 0.8, bk = f.bank, wantUp = f.vis ? up : 0, ailY = 0.35, ailX = 0, beat = Math.min(1, f.vel.length() * 2.5 + 0.25);
      if (sab > 0) {
        sab = Math.max(0, sab - dt);
        f.busy = sab;
        const q = 1 - sab / 8;
        wantUp = bump(q, 0, 1) > 0 ? Math.min(1, Math.max(0, (q - 0.18) / 0.12), (1 - q) / 0.12) : 0;
        f.pos.lerpVectors(p0, new V3(p0.x, gy, gz), ease(Math.min(1, q / 0.3) * (q < 0.88 ? 1 : (1 - q) / 0.12)));
        if (q > 0.3 && q < 0.88) {
          bk = 0.16 * Math.sin(t * 6);
          f.pos.x += Math.sin(t * 3) * 0.004;
          beat = 0.1;
        }
        lean = 0.7 * bump(q, 0.45, 0.78);
        f.yaw += (-Math.PI / 2 + 0.5 - f.yaw) * Math.min(1, dt * 2);
        ailY = 0.15;
      }
      if (sal > 0) {
        sal = Math.max(0, sal - dt);
        const q = 1 - sal / 2.6;
        wantUp = bump(q, 0, 1) > 0 ? Math.min(1, q / 0.2, (1 - q) / 0.2) : 0;
        ailY = 0.35 + 1.0 * bump(q, 0.15, 0.85);
        ailX = 0.5 * bump(q, 0.15, 0.85);
        lean = 0.35 * bump(q, 0.08, 0.28) - 0.3 * bump(q, 0.35, 0.85);
        f.yaw += (-Math.PI / 2 + 0.35 - f.yaw) * Math.min(1, dt * 3);
        beat = 0.15;
      }
      if (piq > 0) {
        piq = Math.max(0, piq - dt);
        const q = 1 - piq / 1.6;
        if (q < 0.6) f.pos.lerpVectors(p0, p1, ease(q / 0.6));
        else f.pos.lerpVectors(p1, pn.p.clone().sub(K.bouchePt(f, new V3()).sub(f.pos)), Math.pow((q - 0.6) / 0.4, 1.6));
        const tg = q < 0.6 ? p1 : pn.p, dd = tg.clone().sub(f.pos);
        f.yaw = Math.atan2(-dd.z, dd.x || 0.001);
        pa = q < 0.6 ? 0.6 : -1.25;
        beat = 1;
        if (piq <= 0) f.vel.set(0, -0.3, 0);
      }
      if (gl > 0 && GP) {
        gl = Math.max(0, gl - dt);
        f.busy = gl;
        const q = 1 - gl / glD,
          u = q < 0.12 ? 0 : Math.min(1, (q - 0.12) / 0.8),
          e = u * u * (3 - 2 * u),
          B = (a, b, c, k) => (1 - e) * (1 - e) * a[k] + 2 * (1 - e) * e * b[k] + e * e * c[k];
        const x = B(GP[0], GP[1], GP[2], "x"),
          y = B(GP[0], GP[1], GP[2], "y"),
          z = B(GP[0], GP[1], GP[2], "z");
        if (q < 0.12) f.pos.lerp(GP[0], 1 - Math.exp(-dt * 6));
        else f.pos.set(x, y, z);
        const dx = 2 * (1 - e) * (GP[1].x - GP[0].x) + 2 * e * (GP[2].x - GP[1].x),
          dyy = 2 * (1 - e) * (GP[1].y - GP[0].y) + 2 * e * (GP[2].y - GP[1].y);
        f.yaw += ((dx >= 0 ? 0 : Math.PI) - f.yaw) * Math.min(1, dt * 6);
        pa = Math.atan2(dyy, Math.abs(dx) || 0.001) * 0.9;
        wantUp = 0;
        ailY = 0.05;
        ailX = -0.35;
        beat = 0;
        bk = 0.05 * Math.sin(t * 5);
        if (!gl) f.vel.set(dx >= 0 ? 0.3 : -0.3, 0, 0);
      }
      up += (wantUp - up) * Math.min(1, dt * (f.vis ? 20 : 4));
      if (f.vis) {
        if (f.vis.ph === "toc") lean = 0.85 * toc;
        if (f.vis.ph === "lire") (nod = Math.max(0, nod - dt * 2.5)), (lean = 0.25 * Math.sin(nod * Math.PI));
        if (f.vis.ph === "dep") lean = 0.8 * bow;
        beat = 0.2;
      }
      ail.forEach((p, i) => {
        const sd = i ? -1 : 1;
        p.rotation.y = sd * ailY;
        p.rotation.x = sd * (ailX + 0.55 * beat * Math.sin(t * (6 + 8 * beat)));
      });
      f.g.position.copy(f.pos);
      f.g.rotation.set(bk * (1 - up * 0.3), f.yaw, pa * (1 - up) + up * (Math.PI / 2 - 0.04 - lean));
      K.blinkUpd(f, dt, 0.75);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.98, 1.02), 1.8, 0.9);
    return f;
  };

  /* =====================================================================================
     AXOLOTL — d'après le vrai (leucistique) : rose pâle nacré, tête large et plate, grand sourire,
     petits yeux noirs, trois paires de branchies plumeuses rose vif, quatre pattes courtes, crête
     translucide du dos jusqu'au bout de la queue aplatie. Marche au fond, nage peu.
     Repos : s'arrête, branchies qui frissonnent. Toucher : grand sourire, branchies qui rougissent.
     Repas : aspiration éclair avec une petite onde. Visite : pose une patte sur la vitre (empreinte qui
     s'efface) ; branchies qui battent à chaque mot ; repart en marchant.
     ===================================================================================== */
  const axolotl = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/1.3)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.84,0.86),vec3(0.97,0.64,0.72),smoothstep(0.3,0.85,ht));
float sp=step(0.93,h3(floor(vP*42.0)+vec3(uSeed)));c=mix(c,vec3(1.0,0.82,0.6),sp*0.35);
c+=0.2*pow(1.0-irs,2.0)*vec3(1.0,0.6,0.75);
float chx=(vP.x-0.33)/0.045,chy=(vP.y+0.035)/0.03;c=mix(c,vec3(1.0,0.5,0.6),(0.35+0.4*uL)*exp(-(chx*chx+chy*chy))*step(0.06,abs(vP.z)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.44, 0.46, 0.16, 0.125, 2.6, 1.6];
    const bodyG = P.bodyGeo(...G, 1.3, 64, 30), prof = P.profil(...G);
    const FINS = nageoires(K, P, { pal: ["rgba(255,200,210,.85)", "rgba(255,170,190,.45)", "rgba(255,240,245,.5)"], prof, dors: [0.42, 0.06, -0.22, 0], dorsH: (u) => 0.012 + 0.055 * (1 - u) });
    const Ut = { uT: { value: 0 } };
    const queueM = matS(
      K,
      0xffffff,
      "axoQueue",
      "#include <color_fragment>\nfloat e=smoothstep(0.035,0.09,abs(vS.y-0.005));vec3 c=mix(vec3(0.99,0.7,0.77),vec3(1.0,0.84,0.88),e);c*=0.95+0.08*sin(vS.x*90.0)*e;diffuseColor.rgb=pow(c,vec3(2.2));",
      Ut,
      "transformed.z+=sin(uT*3.0+position.x*9.0)*0.05*clamp(-position.x/0.55,0.0,1.0);",
      "1.0,0.85,0.9",
      "0.5",
    );
    const QUEUE_G = sph(K, 0.3, 0.1, 0.03, -0.27, 0.012, 0, 32, 16);
    const brT = K.tex(128, 64, (g) => {
      g.lineCap = "round";
      g.strokeStyle = "#ff6f98";
      g.lineWidth = 4;
      for (let x = 10; x < 124; x += 6) {
        const L = 26 * Math.sin(((x - 4) / 124) * Math.PI) + 4;
        g.beginPath();
        g.moveTo(x, 32);
        g.quadraticCurveTo(x + 4, 32 - L * 0.6, x + 6, 32 - L);
        g.moveTo(x, 32);
        g.quadraticCurveTo(x + 4, 32 + L * 0.6, x + 6, 32 + L);
        g.stroke();
      }
      g.strokeStyle = "#e0507a";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, 32);
      g.lineTo(124, 32);
      g.stroke();
    });
    const BR_G = new T.PlaneGeometry(0.25, 0.13).translate(0.12, 0, 0);
    const JAMBE_G = [1, -1].map((sd) => tube(K, [[0, 0, 0], [0.012, -0.035, sd * 0.035], [0.03, -0.07, sd * 0.055]], 0.017));
    const PIED_G = [1, -1].map((sd) => sph(K, 0.03, 0.01, 0.026, 0.036, -0.075, sd * 0.06, 12, 8));
    const SOURIRE_G = new T.TorusGeometry(0.07, 0.0055, 6, 24, Math.PI * 0.62).rotateZ(-Math.PI * 0.31).rotateX(Math.PI / 2);
    return { P, BODY, bodyG, FINS, queueM, Ut, QUEUE_G, brT, BR_G, JAMBE_G, PIED_G, SOURIRE_G, jM: toonM(K, 0xf7a8b8), sM: toonM(K, 0xb84866), iM: toonM(K, 0x7a2a40) };
  });
  E.axolotl = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = axolotl(K), U = UU(K), m = monter(K, R, U, "1.0,0.85,0.9");
    const g = m.g;
    const qp = pivot(K, g, -0.36, 0, 0);
    qp.add(new T.Mesh(R.QUEUE_G, R.queueM));
    const brM = new T.MeshToonMaterial({ map: R.brT, transparent: !0, alphaTest: 0.25, side: T.DoubleSide, gradientMap: K.GM, emissive: 0xff2050, emissiveIntensity: 0 });
    const br = [];
    [1, -1].forEach((sd) =>
      [1.0, 0.35, -0.3].forEach((tz, i) => {
        const p = pivot(K, g, 0.23 - i * 0.012, 0.075 - i * 0.04, sd * (0.13 + (i === 1 ? 0.012 : 0)));
        p.rotation.order = "YZX";
        p.rotation.y = Math.PI + sd * 0.45;
        p.add(new T.Mesh(R.BR_G, brM));
        br.push({ p, tz, i, sd });
      }),
    );
    const jambes = [[0.2, 1], [0.2, -1], [-0.22, 1], [-0.22, -1]].map(([x, sd], i) => {
      const p = pivot(K, g, x, -0.06, sd * 0.1);
      p.add(new T.Mesh(R.JAMBE_G[sd > 0 ? 0 : 1], R.jM), new T.Mesh(R.PIED_G[sd > 0 ? 0 : 1], R.jM));
      return { p, ph: [0, Math.PI, Math.PI, 0][i] };
    });
    const sour = new T.Mesh(R.SOURIRE_G, R.sM);
    sour.position.set(0.385, -0.035, 0);
    g.add(sour);
    const bo = new T.Mesh(sph(K, 1, 1, 1), R.iM);
    bo.position.set(0.452, -0.034, 0);
    g.add(bo);
    const eyes = [K.eye(1, 0.35, 0.05, 0.13), K.eye(-1, 0.35, 0.05, 0.13)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K), ring = BULLE_T(K);
    const f = { g, U, eyes, spd: rnd(0.12, 0.15), emo: [0.25, 0.65], bouche: 0.38, avant: 0.5, bec: [0.46, -0.03, 0], ancH: 0.55 };
    f.spd0 = f.spd;
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, ph = 0, arr = 0, rose = 0, suc = 0, sn = null, sp0 = new V3(), gb = 0, pt = 0, w = 1;
    f.tap = () => ((rose = 2.4), (f.busy = 2.4), K.emote(f, "heart"));
    f.vTocD = 1.5;
    f.vToc = (q, v) => {
      pt = bump(q, 0.15, 0.85);
      v.dz = 0.06 * pt;
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.marque(f, [0.3, -0.06, 0.15], "a3patte", 5000), K.onde(f, [0.3, -0.06, 0.15], 0.45, "rgba(255,200,220,.9)");
    };
    f.vLire = () => (gb = 1);
    f.update = (dt) => {
      t += dt;
      f.spd = f.mange ? 0.3 : f.spd0;
      if (!f.vis && !f.mange) (f.tgt.y = B.y0 - 0.2), f.tgt.z < -5.5 || f.tgt.z > -4.2 ? (f.tgt.z = solZ(K)) : 0;
      if (K.sigPret(f, dt, 10, 18)) (arr = 3.4), (f.pause = f.busy = 3.4);
      /* repas : aspiration éclair */
      if (f.mange && !suc && !f.vis && (!sn || sn.eat))
        for (const n of food) {
          const mo = g.localToWorld(new V3(0.46, -0.03, 0));
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(mo) < 0.75) {
            (sn = n), (suc = 0.45), (f.pause = 0.5), (f.cible = n), sp0.copy(n.p);
            vol.add(ring, mo, new V3(), 0.12, 0.6);
            break;
          }
        }
      K.act(f, dt, 1.2);
      const v = Math.hypot(f.vel.x, f.vel.z);
      U.uT.value += dt * (1 + v * 4);
      R.Ut.uT.value = U.uT.value;
      let ouv = 0;
      if (suc > 0) {
        suc = Math.max(0, suc - dt);
        const q = 1 - suc / 0.45;
        ouv = bump(q, 0, 1);
        if (sn && !sn.eat) q < 0.65 ? sn.p.lerpVectors(sp0, K.bouchePt(f, new V3()), Math.min(1, q * 1.6)) : sn.p.copy(K.bouchePt(f, new V3()));
      }
      /* marche */
      const k = f.vis ? (f.vis.ph === "arr" || f.vis.ph === "dep" ? 1 : 0) : Math.min(1, v / 0.07);
      ph += dt * (2 + 9 * k);
      jambes.forEach((j, i) => {
        let a = 0.55 * k * Math.sin(ph + j.ph);
        if (f.vis && i === 0 && f.vis.ph === "toc") a = 1.5 * pt;
        j.p.rotation.z = a;
        j.p.rotation.x = (i % 2 ? -1 : 1) * (f.vis && i === 0 ? 0.6 * pt : 0);
      });
      if (arr > 0) (arr = Math.max(0, arr - dt)), (f.busy = arr);
      if (rose > 0) rose = Math.max(0, rose - dt);
      const rs = bump(1 - rose / 2.4, 0, 1) * (rose > 0 ? 1 : 0);
      brM.emissiveIntensity = 0.55 * rs;
      U.uL.value = rs;
      gb = Math.max(0, gb - dt * 2.5);
      br.forEach((o) => {
        const sh = (arr > 0 ? 0.14 * Math.sin(t * 34 + o.i) : 0) + 0.22 * gb * Math.sin(t * 20);
        o.p.rotation.z = o.tz + 0.08 * Math.sin(t * 1.4 + o.i + o.sd) + sh;
      });
      sour.scale.set(1 + 0.25 * rs, 1, 1 + 0.35 * rs);
      bo.scale.set(0.012, 0.004 + 0.03 * ouv, 0.045 + 0.02 * ouv);
      vol.upd(dt);
      w += ((f.vis ? 0 : T.MathUtils.clamp(1 - (f.pos.y - (B.y0 - 0.2)) / 0.5, 0, 1)) - w) * Math.min(1, dt * 3);
      f.g.position.copy(f.pos);
      f.g.position.y += (B.sy + 0.11 * f.sc - f.pos.y) * w;
      qp.rotation.y = 0.25 * Math.sin(ph * 0.5) * k;
      f.g.rotation.set(f.bank * (1 - w), f.yaw + 0.06 * Math.sin(ph) * k * w, f.pitch * (1 - w));
      K.blinkUpd(f, dt, 0.55);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.9, 0.95), 1.4, 0.8);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };
  /* ---------- lot 8 : Pack Polaire (d'après les vrais animaux, version bébé) ---------- */
  const flukeG = memo((K) => {
    const { T } = K, g = [];
    [1, -1].forEach((sd) => g.push(sph(K, 0.075, 0.012, 0.13, 0, 0, 0, 18, 8).rotateY(sd * 0.55).translate(-0.06, 0, sd * 0.085)));
    return g;
  });
  const queueCet = (K, g, x, m) => {
    const p = pivot(K, g, x, 0, 0);
    flukeG(K).forEach((geo) => p.add(new K.T.Mesh(geo, m)));
    return p;
  };
  const bulleV = (K, vol, p, s = 0.1, v) => vol.add(BULLE_T(K), p, v || new K.V3(0, 0.3, 0), s, 2.6);

  /* =====================================================================================
     BÉBÉ PHOQUE (blanchon du phoque du Groenland) — fourrure blanche très duveteuse, grands yeux noirs
     humides, truffe noire, coussinets de moustaches, petites nageoires avant griffues, nageoires
     arrière en éventail. Nage en ondulant tout le corps.
     Repos : roule sur le dos et glisse. Toucher : fait des bulles par le nez. Repas : tient le flocon
     entre ses nageoires et le grignote. Visite : museau contre la vitre, moustaches qui s'aplatissent ;
     cligne lentement des grands yeux ; roule sur le dos et s'en va.
     ===================================================================================== */
  const phoque = memo((K) => {
    const { T } = K;
    const furM = matS(
      K,
      0xffffff,
      "phoqueFur",
      `#include <color_fragment>
vec3 c=vec3(0.97,0.97,0.95);c=mix(c,vec3(0.84,0.88,0.95),smoothstep(0.04,-0.14,vS.y)*0.45);
float fu=fbm(vS*24.0),st=fbm(vec3(vS.x*70.0,vS.y*22.0,vS.z*70.0));c*=0.86+0.15*fu+0.08*st;
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "0.85,0.92,1.0",
      "0.5",
    );
    const PARTS = [sph(K, 0.36, 0.2, 0.21, -0.1, 0, 0, 40, 24), sph(K, 0.19, 0.18, 0.19, 0.28, 0.035, 0, 32, 20), sph(K, 0.055, 0.042, 0.05, 0.44, -0.01, 0.036), sph(K, 0.055, 0.042, 0.05, 0.44, -0.01, -0.036)];
    const NEZ_G = sph(K, 0.026, 0.019, 0.032, 0.488, 0.024, 0, 14, 10);
    const MOUST_G = [0.025, -0.005, -0.03].map((dy) => tube(K, [[0, 0, 0], [0.03, dy * 0.6, 0.06], [0.05, dy, 0.13]], 0.0026));
    const NAG_G = sph(K, 0.085, 0.018, 0.04, 0.07, 0, 0, 16, 8);
    const GRIFFE_G = sph(K, 0.008, 0.006, 0.008, 0, 0, 0, 8, 6);
    const ARR_G = [1, -1].map((sd) => sph(K, 0.12, 0.016, 0.055, -0.11, 0, 0, 18, 8).rotateY(sd * 0.3));
    return { furM, PARTS, NEZ_G, MOUST_G, NAG_G, GRIFFE_G, ARR_G, nM: toonM(K, 0x1d1a1c), wM: new T.MeshBasicMaterial({ color: 0xcfcac2 }), gM: toonM(K, 0x4a4240) };
  });
  E.phoque = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = phoque(K), TX = NOEL_T(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const parts = R.PARTS.map((geo) => {
      const me = new T.Mesh(geo, R.furM);
      g.add(me);
      return me;
    });
    g.add(new T.Mesh(R.NEZ_G, R.nM));
    const mous = [];
    [1, -1].forEach((sd) =>
      R.MOUST_G.forEach((geo) => {
        const w = new T.Mesh(geo, R.wM);
        w.position.set(0.46, -0.01, sd * 0.05);
        w.scale.z = sd;
        g.add(w);
        mous.push(w);
      }),
    );
    const nag = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.12, -0.13, sd * 0.15);
      p.add(new T.Mesh(R.NAG_G, R.furM));
      [-0.014, 0, 0.014].forEach((dz) => {
        const c = new T.Mesh(R.GRIFFE_G, R.gM);
        c.position.set(0.155, 0, dz);
        p.add(c);
      });
      return p;
    });
    const arr = pivot(K, g, -0.42, 0, 0);
    R.ARR_G.forEach((geo, i) => {
      const me = new T.Mesh(geo, R.furM);
      me.position.z = i ? -0.04 : 0.04;
      arr.add(me);
    });
    const tient = new T.Sprite(new T.SpriteMaterial({ map: TX.flocon, transparent: !0, depthWrite: !1 }));
    tient.position.set(0.36, -0.13, 0);
    tient.visible = !1;
    g.add(tient);
    const eyes = [K.eye(1, 0.41, 0.1, 0.12), K.eye(-1, 0.41, 0.1, 0.12)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.24, 0.28), emo: [0.25, 0.75], bouche: 0.42, avant: 0.52, bec: [0.5, 0.0, 0], ancH: 0.62 };
    K.hitOn(parts[0], f);
    K.hitOn(parts[1], f);
    f.dispose = () => vol.vider();
    let t = 0, dos = 0, nez = 0, nb = 0, mg = 0, toc = 0, lent = 0, nk = 0, vr = 0;
    f.tap = () => ((nez = 1.8), (f.busy = 1.8), (nb = 0));
    f.repas = () => ((mg = 2.4), (f.pause = 2.4), (tient.visible = !0));
    f.vToc = (q, v) => {
      toc = bump(q, 0.15, 0.85);
      v.dz = 0.14 * toc;
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.5, 0.02, 0], 0.7);
    };
    f.vLire = (k) => k % 4 === 2 && (lent = 1);
    f.vAdieu = (q) => (vr = Math.PI * ease(q));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 22)) (dos = 4.5), (f.busy = 4.5);
      K.act(f, dt, 1.4);
      const v = f.vel.length();
      let rl = 0, pa = f.pitch * 0.8, nn = 0.9;
      arr.rotation.y = 0.45 * Math.sin(t * (2.5 + v * 7));
      if (dos > 0) (dos = Math.max(0, dos - dt)), (f.busy = dos), (rl = Math.PI * Math.min(1, (1 - dos / 4.5) / 0.2, dos / 4.5 / 0.2)), (arr.rotation.y *= 0.3);
      if (nez > 0) {
        nez = Math.max(0, nez - dt);
        const k = Math.floor((1 - nez / 1.8) * 7);
        if (k > nb) (nb = k), bulleV(K, vol, g.localToWorld(new V3(0.5, 0.04, 0)), rnd(0.05, 0.09), new V3(rnd(-0.05, 0.05), rnd(0.25, 0.4), 0)), ding(1400 + k * 90);
      }
      if (mg > 0) {
        /* grignote : le flocon tenu entre les nageoires rétrécit à chaque bouchée */
        mg = Math.max(0, mg - dt);
        const q = 1 - mg / 2.4;
        nn = -0.9;
        tient.scale.setScalar(0.13 * (1 - Math.floor(q * 4) / 4) + 0.01);
        pa += 0.12 * Math.abs(Math.sin(q * Math.PI * 8));
        if (mg <= 0) tient.visible = !1;
      }
      if (f.vis) {
        if (f.vis.ph !== "toc") toc *= 0.9;
        if (f.vis.ph !== "dep") vr = 0;
      } else (vr = 0), (toc = 0);
      nag.forEach((p, i) => {
        const sd = i ? -1 : 1;
        p.rotation.y += (sd * nn - p.rotation.y) * Math.min(1, dt * 6);
        p.rotation.z = -0.4 + 0.15 * Math.sin(t * 2 + i);
      });
      mous.forEach((w) => ((w.scale.x = 1 - 0.45 * toc), (w.rotation.y = -0.6 * toc * w.scale.z)));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + rl + vr, f.yaw, pa);
      K.blinkUpd(f, dt, 1.05);
      if (lent > 0) {
        lent = Math.max(0, lent - dt * 0.9);
        const c = 1 - 0.85 * bump(1 - lent, 0, 1);
        eyes.forEach((e) => (e.g.scale.y *= c));
      }
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.95, 1.0), 1.4, 0.8);
    return f;
  };

  /* =====================================================================================
     BÉBÉ PINGOUIN (poussin de manchot empereur) — duvet gris argenté tout bouffant, tête noire au grand
     masque blanc autour des yeux, petit bec noir, ailerons courts, petites pattes. Se tient droit et nage
     en battements maladroits.
     Repos : se couche sur le ventre et glisse sur le sable comme une luge. Toucher : toboggan, glisse en
     tournoyant puis secoue son duvet. Repas : ouvre le bec en réclamant, attrape le flocon au vol avec de
     petits battements. Visite : toc du bec, surpris par son reflet ; se dandine en lisant ; petit saut et
     départ en luge.
     ===================================================================================== */
  const poussin = memo((K) => {
    const { T } = K;
    const downM = matS(
      K,
      0xffffff,
      "poussinDuvet",
      `#include <color_fragment>
vec3 c=vec3(0.64,0.66,0.7);c=mix(c,vec3(0.8,0.82,0.85),smoothstep(0.02,0.22,vS.x)*0.6);
float fu=fbm(vS*22.0),st=fbm(vS*64.0);c*=0.8+0.24*fu+0.12*st;
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "0.9,0.95,1.0",
      "0.6",
    );
    const headM = matS(
      K,
      0xffffff,
      "poussinTete",
      `#include <color_fragment>
vec3 r=vS-vec3(0.03,0.33,0.0);vec3 c=vec3(0.07,0.07,0.09);
float mk=1.0-smoothstep(0.085,0.1,length(vec2((r.y+0.025)*1.1,(abs(r.z)-0.07)*0.8)));mk=max(mk,(1.0-smoothstep(0.05,0.065,abs(r.y+0.03)))*smoothstep(0.08,0.12,r.x));mk*=smoothstep(-0.07,0.0,r.x);
c=mix(c,vec3(0.97,0.97,0.96),mk);
float fu=fbm(vS*30.0);c*=0.86+0.2*fu;
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "0.9,0.95,1.0",
      "0.5",
    );
    const CORPS_G = sph(K, 0.25, 0.29, 0.24, 0, 0, 0, 32, 24);
    {
      const p = CORPS_G.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setX(i, p.getX(i) * 1.08), p.setZ(i, p.getZ(i) * 1.08);
      CORPS_G.computeVertexNormals();
    }
    const TETE_G = sph(K, 0.17, 0.16, 0.17, 0.03, 0.33, 0, 32, 20);
    const BEC_G = new T.ConeGeometry(0.022, 0.1, 10).rotateZ(-Math.PI / 2).translate(0.05, 0.004, 0);
    const BECB_G = new T.ConeGeometry(0.016, 0.085, 8).rotateZ(-Math.PI / 2).translate(0.042, 0, 0);
    const AIL_G = sph(K, 0.035, 0.12, 0.016, 0, -0.1, 0, 14, 10);
    const PATTE_G = sph(K, 0.06, 0.015, 0.035, 0.04, 0, 0, 12, 8);
    return { downM, headM, CORPS_G, TETE_G, BEC_G, BECB_G, AIL_G, PATTE_G, nM: toonM(K, 0x15161a), pM: toonM(K, 0x3a3a42) };
  });
  E.bebeping = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = poussin(K), PT = PLANCTON_T(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const corps = new T.Mesh(R.CORPS_G, R.downM), tete = new T.Mesh(R.TETE_G, R.headM);
    g.add(corps, tete);
    const bec = pivot(K, g, 0.18, 0.31, 0);
    bec.add(new T.Mesh(R.BEC_G, R.nM));
    const becB = new T.Mesh(R.BECB_G, R.nM);
    becB.position.y = -0.01;
    bec.add(becB);
    const ail = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.0, 0.12, sd * 0.235);
      p.add(new T.Mesh(R.AIL_G, R.downM));
      return p;
    });
    [1, -1].forEach((sd) => {
      const p = new T.Mesh(R.PATTE_G, R.pM);
      p.position.set(0.04, -0.29, sd * 0.08);
      g.add(p);
    });
    const eyes = [K.eye(1, 0.15, 0.35, 0.115), K.eye(-1, 0.15, 0.35, 0.115)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.2, 0.24), emo: [0.3, 0.75], bouche: 0.36, avant: 0.3, bec: [0.28, 0.31, 0], ancH: 0.75 };
    K.hitOn(corps, f);
    K.hitOn(tete, f);
    f.dispose = () => vol.vider();
    let t = 0, luge = 0, p0 = new V3(), gy = 0, gz = 0, tob = 0, croq = 0, toc = 0, sur = 0, vq = 0;
    f.tap = () => ((tob = 2.8), (f.pause = f.busy = 2.8));
    f.repas = () => ((croq = 0.35), K.burst(g.localToWorld(new V3(0.3, 0.3, 0)), 2));
    f.vTocD = 1.8;
    f.vToc = (q, v) => {
      toc = bump(q, 0.1, 0.4);
      sur = bump(q, 0.5, 1);
      v.dz = 0.07 * toc - 0.18 * sur;
      if (!v.o1 && q > 0.25) (v.o1 = 1), K.onde(f, [0.29, 0.31, 0], 0.55);
      if (!v.o2 && q > 0.52) (v.o2 = 1), K.emote(f, "bang");
    };
    f.vAdieu = (q, v) => ((vq = q), (v.dy = 0.12 * bump(q, 0, 0.35)));
    f.update = (dt) => {
      t += dt;
      if (!f.vis && !luge && !tob && !f.mange && K.sigPret(f, dt, 14, 24)) (luge = 7), (f.pause = f.busy = 7), p0.copy(f.pos), f.vel.set(0, 0, 0), (gy = B.sy + 0.25 * f.sc), (gz = solZ(K));
      K.act(f, dt, 1.6);
      const v = f.vel.length();
      let ti = -Math.min(0.45, v * 1.6) + f.pitch * 0.4, bk = f.bank * 0.6 + 0.08 * Math.sin(t * 7) * Math.min(1, v * 4), sp = 0, flap = 0.5 * Math.min(1, v * 4) + 0.15, fr = 9 + 5 * Math.sin(t * 1.7);
      let bo = 0.05;
      if (luge > 0) {
        /* luge : se couche sur le ventre et glisse sur le sable */
        luge = Math.max(0, luge - dt);
        f.busy = luge;
        const q = 1 - luge / 7, cou = Math.min(1, Math.max(0, (q - 0.22) / 0.12), (1 - q) / 0.12);
        if (q < 0.3) f.pos.lerpVectors(p0, new V3(p0.x, gy, gz), ease(q / 0.3));
        if (q > 0.3 && q < 0.85) f.pos.add(new V3(Math.cos(f.yaw), 0, -Math.sin(f.yaw)).multiplyScalar(0.32 * dt * bump(q, 0.2, 0.85) * 1.5));
        ti = -(Math.PI / 2 - 0.15) * ease(Math.max(0, cou));
        if (q < 0.3) ti = -0.3;
        flap = 0.05;
        if (q > 0.34 && q < 0.8 && Math.random() < dt * 8) K.poussiere(new V3(f.pos.x, B.sy + 0.08, f.pos.z), 2);
      }
      if (tob > 0) {
        tob = Math.max(0, tob - dt);
        const q = 1 - tob / 2.8;
        ti = -(Math.PI / 2 - 0.2) * Math.min(1, q / 0.15, Math.max(0, (0.72 - q) / 0.12));
        sp = TAU * 2 * ease(Math.min(1, q / 0.7));
        if (q > 0.72) {
          bk = 0.3 * Math.sin(t * 40) * (1 - q) * 3.5;
          if (Math.random() < dt * 25) vol.add(PT, g.localToWorld(new V3(rnd(-0.2, 0.2), rnd(-0.1, 0.4), rnd(-0.2, 0.2))), new V3(rnd(-0.3, 0.3), rnd(0, 0.3), rnd(-0.3, 0.3)), 0.04, 0.6);
        }
        flap = 0.1;
      }
      /* réclame : bec ouvert, battements plus vifs */
      if (f.mange) (bo = 0.12 + 0.12 * Math.abs(Math.sin(t * 6))), (flap = 0.8), (fr = 16);
      if (croq > 0) (croq = Math.max(0, croq - dt)), (bo = 0.3 * Math.sin((croq / 0.35) * Math.PI));
      if (f.vis) {
        const ph = f.vis.ph;
        if (ph === "toc") (ti = -0.4 * toc + 0.25 * sur), (bo = 0.25 * sur);
        else if (ph === "lire") (bk = 0.14 * Math.sin(t * 4.5)), (ti = 0);
        else if (ph === "dep") ti = -(Math.PI / 2 - 0.15) * ease(Math.min(1, Math.max(0, (vq - 0.2) / 0.4)));
        flap = ph === "dep" ? 0.05 : 0.2;
      }
      becB.rotation.z = -bo;
      ail.forEach((p, i) => (p.rotation.x = (i ? -1 : 1) * (0.35 + flap * (0.5 + 0.5 * Math.sin(t * fr + i * 0.7)))));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(bk, f.yaw + sp, ti);
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.8, 0.84), 1.0, 0.9);
    return f;
  };

  /* =====================================================================================
     BÉLUGA — blanc nacré, melon (front rond) souple, court rostre, sourire permanent, crête dorsale à
     la place de l'aileron, nageoires pectorales en palette, caudale horizontale. Nage lente et douce.
     Repos : son melon ondule et il « parle » en petits sifflements. Toucher : sourire et petit
     sifflement. Repas : aspire puis souffle une bulle de contentement. Visite : son melon s'aplatit contre
     la vitre ; siffle doucement entre les phrases ; fait un rond de bulles en partant.
     ===================================================================================== */
  const beluga = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.86,0.9,0.94),vec3(0.98,0.98,0.97),smoothstep(0.15,0.75,ht));
c+=vec3(0.05,0.07,0.12)*pow(1.0-irs,2.0);
float nac=sin(vP.x*18.0+kAng*5.0+irs*7.0)*0.5+0.5;c+=0.045*nac*vec3(1.0,0.88,0.96);
float rid=exp(-pow(kAng-1.0,2.0)*80.0)*smoothstep(-0.55,-0.25,vP.x)*(1.0-smoothstep(-0.05,0.15,vP.x));c*=1.0-0.08*rid;
c*=0.97+0.04*fbm(vP*20.0);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.78, 0.46, -0.06, 0.25, 1.7, 1.5];
    const bodyG = P.bodyGeo(...G, 1.0, 72, 32);
    const pM = matS(K, 0xffffff, "belugaNag", "#include <color_fragment>\nvec3 c=vec3(0.9,0.93,0.96)*(0.95+0.05*fbm(vS*30.0));diffuseColor.rgb=pow(c,vec3(2.2));", null, null, "0.8,0.9,1.0", "0.45");
    return {
      P,
      BODY,
      bodyG,
      FINS: [],
      pM,
      MELON_G: sph(K, 0.2, 0.17, 0.19, 0, 0, 0, 32, 20),
      ROST_G: sph(K, 0.08, 0.05, 0.075, 0, 0, 0, 20, 12),
      PEC_G: sph(K, 0.12, 0.016, 0.06, -0.1, 0, 0, 16, 8),
      SOUR_G: new T.TorusGeometry(0.07, 0.005, 6, 24, Math.PI * 0.6).rotateZ(-Math.PI * 0.3).rotateX(Math.PI / 2),
      sM: toonM(K, 0x8a98a8),
    };
  });
  E.beluga = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = beluga(K), U = UU(K), m = monter(K, R, U, "0.85,0.92,1.0");
    const g = m.g;
    const melon = new T.Mesh(R.MELON_G, m.bm);
    melon.position.set(0.33, 0.06, 0);
    g.add(melon);
    const rost = new T.Mesh(R.ROST_G, m.bm);
    rost.position.set(0.48, -0.06, 0);
    g.add(rost);
    const sour = new T.Mesh(R.SOUR_G, R.sM);
    sour.position.set(0.47, -0.08, 0);
    g.add(sour);
    const pecs = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.2, -0.14, sd * 0.18);
      p.rotation.y = sd * 0.5;
      p.add(new T.Mesh(R.PEC_G, R.pM));
      return p;
    });
    const qc = queueCet(K, g, -0.76, R.pM);
    const eyes = [K.eye(1, 0.37, 0.0, 0.15), K.eye(-1, 0.37, 0.0, 0.15)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.2, 0.24), emo: [0.3, 0.7], bouche: 0.5, avant: 0.58, bec: [0.56, -0.06, 0], ancH: 0.68 };
    K.hitOn(m.body, f);
    K.hitOn(melon, f);
    f.dispose = () => vol.vider();
    let t = 0, parle = 0, pn = 0, souri = 0, asp = 0, ab = 0, toc = 0, rond = 0;
    const siffle = (h) => [0, 1, 2].forEach((i) => setTimeout(() => ding(h * (1 + i * 0.12)), i * 70));
    f.tap = () => ((souri = 1.8), (f.busy = 1.8), siffle(1300), K.emote(f, "heart"));
    f.repas = () => ((asp = 1.8), (f.pause = 1.8), (ab = 0));
    f.vToc = (q, v) => {
      toc = bump(q, 0.15, 0.85);
      v.dz = 0.14 * toc;
      if (!v.o1 && q > 0.42) (v.o1 = 1), K.onde(f, [0.52, 0.07, 0], 0.8);
    };
    f.vLire = (k) => {
      const s = f.vis.sp[k - 1];
      if (s && /[.,!?;:…]$/.test(s.textContent)) siffle(1100 + rnd(0, 300)), K.emote(f, "note");
    };
    f.vAdieu = (q, v) => {
      if (!v.ro && q > 0.08) {
        v.ro = 1;
        const c = f.g.localToWorld(new V3(0.5, 0.05, 0));
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU;
          bulleV(K, vol, c.clone().add(new V3(0, Math.cos(a) * 0.12, Math.sin(a) * 0.12)), 0.06, new V3(0.05, Math.cos(a) * 0.35 + 0.15, Math.sin(a) * 0.35));
        }
      }
    };
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 14, 24)) (parle = 3.6), (f.busy = 3.6), (pn = 0);
      nage(K, f, dt, 1.2, 0.6);
      U.uA.value *= 0.25;
      const v = f.vel.length();
      let mx = 1, my = 1, sm = 1;
      qc.rotation.z = 0.3 * Math.sin(t * (1.8 + v * 4));
      if (parle > 0) {
        parle = Math.max(0, parle - dt);
        f.busy = parle;
        const q = 1 - parle / 3.6, k = Math.floor(q * 4);
        mx = 1 + 0.12 * Math.sin(t * 9);
        my = 1 - 0.1 * Math.sin(t * 9);
        if (k > pn && k < 4) (pn = k), siffle(1000 + k * 180), K.emote(f, "note");
      }
      if (souri > 0) (souri = Math.max(0, souri - dt)), (sm = 1 + 0.5 * bump(1 - souri / 1.8, 0, 1));
      if (asp > 0) {
        asp = Math.max(0, asp - dt);
        const q = 1 - asp / 1.8;
        mx = 1 - 0.12 * bump(q, 0, 0.5);
        if (q > 0.55 && !ab) (ab = 1), bulleV(K, vol, f.g.localToWorld(new V3(0.56, -0.03, 0)), 0.2, new V3(0.05, 0.22, 0));
      }
      if (f.vis && f.vis.ph === "toc") (mx = 1 - 0.4 * toc), (my = 1 + 0.14 * toc);
      melon.scale.set(mx, my, 1 + (1 - mx) * 0.5);
      melon.position.x = 0.33 - (1 - mx) * 0.07;
      sour.scale.set(1, 1, sm);
      pecs.forEach((p, i) => (p.rotation.x = (i ? -1 : 1) * (0.25 + 0.12 * Math.sin(t * 1.6 + i))));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.7, f.yaw, f.pitch * 0.7 + 0.04 * Math.sin(t * (1.8 + v * 4) - 1));
      K.blinkUpd(f, dt, 0.8);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.95, 1.0), 2.0, 0.9);
    return f;
  };

  /* =====================================================================================
     BÉBÉ NARVAL — gris bleuté tacheté de sombre, ventre crème, tête ronde, petite défense spiralée qui
     pousse à gauche, crête dorsale, pectorales courtes, caudale horizontale. Joueur, tête haute.
     Repos : sa corne fait tinter les bulles. Toucher : fait tourner une bulle sur sa corne. Repas : pique
     le flocon comme une brochette. Visite : tapote la vitre du bout de la corne (tink tink), une bulle
     en équilibre sur la corne ; balance la tête doucement ; fait un tour de corne et part.
     ===================================================================================== */
  const narval = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.95)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 dos=vec3(0.4,0.46,0.53),ven=vec3(0.94,0.91,0.85);
float lim=0.42+0.05*sin(vP.x*12.0);vec3 c=mix(ven,dos,smoothstep(lim-0.07,lim+0.07,ht));
vec2 q=vec2(vP.x*15.0,kAng*5.0);float sp=step(0.5,h3(vec3(floor(q),1.0)))*(1.0-smoothstep(0.18,0.4,length(fract(q)-0.5)));
c=mix(c,vec3(0.2,0.24,0.3),sp*smoothstep(lim,lim+0.18,ht)*0.75);
c=mix(c,dos*0.82,smoothstep(0.28,0.45,vP.x)*0.35*smoothstep(0.3,0.6,ht));
c+=0.08*pow(1.0-irs,2.0)*vec3(0.7,0.85,1.0);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.75, 0.48, -0.05, 0.21, 1.8, 1.5];
    const bodyG = P.bodyGeo(...G, 0.95, 72, 32);
    const corM = matS(K, 0xffffff, "corneNarval", "#include <color_fragment>\nfloat a=atan(vS.z,vS.y)/6.2832;float s=fract(a+vS.x*16.0);vec3 c=mix(vec3(0.97,0.94,0.86),vec3(0.78,0.72,0.6),smoothstep(0.3,0.45,s)*(1.0-smoothstep(0.8,0.95,s)));diffuseColor.rgb=pow(c,vec3(2.2));", null, null, "1.0,0.96,0.85", "0.4");
    const pM = matS(K, 0xffffff, "narvalNag", "#include <color_fragment>\nvec3 c=mix(vec3(0.85,0.85,0.82),vec3(0.36,0.42,0.5),smoothstep(-0.004,0.004,vS.y));diffuseColor.rgb=pow(c,vec3(2.2));");
    return {
      P,
      BODY,
      bodyG,
      FINS: [],
      corM,
      pM,
      CORNE_G: new T.ConeGeometry(0.018, 0.34, 14, 10).rotateZ(-Math.PI / 2).translate(0.17, 0, 0),
      PEC_G: sph(K, 0.09, 0.014, 0.045, -0.08, 0, 0, 16, 8),
      SOUR_G: new T.TorusGeometry(0.06, 0.0045, 6, 20, Math.PI * 0.55).rotateZ(-Math.PI * 0.275).rotateX(Math.PI / 2),
      sM: toonM(K, 0x2c3440),
    };
  });
  E.narval = (K) => {
    const { T, V3, rnd, TAU, bump, food } = K, R = narval(K), U = UU(K), m = monter(K, R, U, "0.8,0.9,1.0");
    const g = m.g;
    const corne = pivot(K, g, 0.45, -0.01, 0.03);
    corne.rotation.set(0, -0.06, 0.08);
    corne.add(new T.Mesh(R.CORNE_G, R.corM));
    const sour = new T.Mesh(R.SOUR_G, R.sM);
    sour.position.set(0.415, -0.055, 0);
    g.add(sour);
    const pecs = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.22, -0.12, sd * 0.15);
      p.rotation.y = sd * 0.6;
      p.add(new T.Mesh(R.PEC_G, R.pM));
      return p;
    });
    const qc = queueCet(K, g, -0.73, R.pM);
    const eyes = [K.eye(1, 0.34, 0.035, 0.12), K.eye(-1, 0.34, 0.035, 0.12)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const bt = new T.Sprite(new T.SpriteMaterial({ map: BULLE_T(K), transparent: !0, depthWrite: !1 }));
    bt.visible = !1;
    K.SF.add(bt);
    const pointe = () => corne.localToWorld(new V3(0.35, 0, 0));
    const f = { g, U, eyes, spd: rnd(0.28, 0.32), emo: [0.3, 0.75], bouche: 0.45, avant: 0.82, bec: [0.8, 0.02, 0.03], gueule: [0.44, -0.05, 0], ancH: 0.55 };
    K.hitOn(m.body, f);
    f.dispose = () => (vol.vider(), K.SF.remove(bt), bt.material.dispose());
    let t = 0, tin = 0, tn = 0, tb = 0, sk = 0, sn = null, toc = 0, tour = 0, bal = 0;
    f.tap = () => ((tb = 2.4), (f.busy = 2.4), ding(1760));
    f.vTocD = 1.6;
    f.vToc = (q, v) => {
      toc = bump(q, 0.1, 0.4) + bump(q, 0.5, 0.8);
      v.dz = 0.06 * toc;
      if (!v.o1 && q > 0.26) (v.o1 = 1), K.onde(f, [0.8, 0.02, 0.03], 0.5, "rgba(255,250,230,.95)"), ding(2637);
      if (!v.o2 && q > 0.66) (v.o2 = 1), K.onde(f, [0.8, 0.02, 0.03], 0.5, "rgba(255,250,230,.95)"), ding(3136);
    };
    f.vAdieu = (q) => (tour = TAU * ease(q));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (tin = 3.6), (f.busy = 3.6), (tn = 0);
      /* repas : pique le flocon comme une brochette */
      if (f.mange && !sk && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(pointe()) < 0.18) {
            (sn = n), (sk = 1.3), (f.pause = 1.3), (f.cible = n), K.burst(n.p, 2), ding(2349);
            break;
          }
      nage(K, f, dt, 1.8, 0.8);
      U.uA.value *= 0.25;
      const v = f.vel.length();
      let rl = 0, yw = 0;
      qc.rotation.z = 0.32 * Math.sin(t * (2.2 + v * 5));
      if (tin > 0) {
        tin = Math.max(0, tin - dt);
        f.busy = tin;
        const k = Math.floor((1 - tin / 3.6) * 5);
        if (k > tn && k < 5) (tn = k), bulleV(K, vol, pointe(), rnd(0.05, 0.08), new V3(0, 0.25, 0)), ding(1976 + k * 220), K.burst(pointe(), 1);
      }
      if (tb > 0) {
        tb = Math.max(0, tb - dt);
        const q = 1 - tb / 2.4, a = t * 9, c = pointe();
        if (q < 0.9) (bt.visible = !0), bt.scale.setScalar(0.09), bt.position.set(c.x - 0.04, c.y + Math.cos(a) * 0.07 + 0.02, c.z + Math.sin(a) * 0.07);
        else if (bt.visible) (bt.visible = !1), bulleV(K, vol, bt.position.clone(), 0.09);
      } else if (!(f.vis && (f.vis.ph === "souffle" || f.vis.ph === "bulle" || f.vis.ph === "toc"))) bt.visible = !1;
      if (sk > 0 && sn) {
        sk = Math.max(0, sk - dt);
        const q = 1 - sk / 1.3;
        const a = q < 0.6 ? corne.localToWorld(new V3(0.35 - 0.3 * ease(q / 0.6), 0, 0)) : corne.localToWorld(new V3(0.05, 0, 0)).lerp(g.localToWorld(new V3(0.44, -0.05, 0)), ease((q - 0.6) / 0.4));
        if (!sn.eat) sn.p.copy(a);
      }
      if (f.vis) {
        const ph = f.vis.ph;
        if (ph === "toc" || ph === "souffle" || ph === "bulle") {
          const c = pointe();
          bt.visible = !0;
          bt.scale.setScalar(0.1);
          bt.position.set(c.x, c.y + 0.07 + 0.01 * Math.sin(t * 5), c.z);
        }
        if (ph === "lire") (bal += dt), (yw = 0.12 * Math.sin(bal * 1.6));
        if (ph === "dep") rl = tour;
      } else (bal = 0), (tour = 0);
      pecs.forEach((p, i) => (p.rotation.x = (i ? -1 : 1) * (0.25 + 0.15 * Math.sin(t * 2.4 + i))));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.8 + rl, f.yaw + yw, f.pitch * 0.7 + 0.1 - 0.12 * toc);
      K.blinkUpd(f, dt, 0.8);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.85, 0.9), 1.8, 0.8);
    return f;
  };
  /* ---------- lot 9 : nouvelles espèces d'eau douce (d'après les vraies) ---------- */
  const deform = (geo, fn) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const r = fn(p.getX(i), p.getY(i), p.getZ(i));
      p.setXYZ(i, r[0], r[1], r[2]);
    }
    geo.computeVertexNormals();
    return geo;
  };
  /* animal du fond : vise le sable visible (fond du bac) et se dessine posé dessus (renvoie le décalage en y) */
  const fond = (K, f, dt, h) => {
    const { B, T } = K;
    if (!f.vis && !f.mange && !f.libreFond) {
      f.tgt.y = B.y0 - 0.2;
      if (f.tgt.z < -5.5 || f.tgt.z > -4.2) f.tgt.z = solZ(K);
    }
    if (f.w === undefined) f.w = 1;
    f.w += ((f.vis ? 0 : T.MathUtils.clamp(1 - (f.pos.y - (B.y0 - 0.2)) / 0.5, 0, 1)) - f.w) * Math.min(1, dt * 3);
    return (B.sy + h - f.pos.y) * f.w;
  };
  /* animal de surface : reste juste sous la surface */
  const surf = (K, f, dy = -0.1) => !f.vis && !f.mange && (f.tgt.y = K.B.y1 + dy);
  const TRI_V = (A, B, C) => `
vec2 tA=vec2(${A}),tB=vec2(${B}),tC=vec2(${C});
float e1=((tB.x-tA.x)*(p.y-tA.y)-(tB.y-tA.y)*(p.x-tA.x))/length(tB-tA);
float e2=((tC.x-tB.x)*(p.y-tB.y)-(tC.y-tB.y)*(p.x-tB.x))/length(tC-tB);
float e3=((tA.x-tC.x)*(p.y-tC.y)-(tA.y-tC.y)*(p.x-tC.x))/length(tA-tC);
float tri=max(smoothstep(-0.006,0.006,min(min(e1,e2),e3)),smoothstep(-0.006,0.006,min(min(-e1,-e2),-e3)));`;

  /* =====================================================================================
     RASBORA ARLEQUIN — banc de 6 petits poissons cuivre rosé, triangle noir sur l'arrière du flanc,
     nageoires à liseré orangé. Repos : le banc dessine une vague. Toucher : le banc se resserre en boule
     qui tourne. Repas : à chaque bouchée, un poisson fait une pirouette de joie. Visite : le banc forme un
     triangle devant la vitre ; un poisson fait une pirouette par mot ; repart en file.
     ===================================================================================== */
  const rasb = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.48)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.97,0.86,0.84),vec3(0.96,0.58,0.44),smoothstep(0.28,0.72,ht));
c=mix(c,vec3(0.6,0.5,0.38),smoothstep(0.84,0.97,ht));
float u=clamp((0.02-vP.x)/0.5,0.0,1.0),yc=0.006+0.01*u,hh=0.088*pow(1.0-u,0.8)+0.012;
float xf=0.02-0.06*pow(clamp((vP.y-yc)/0.09,-1.0,1.0),2.0);
float tri=smoothstep(-0.01,0.03,xf-vP.x)*(1.0-smoothstep(hh-0.026,hh+0.01,abs(vP.y-yc)))*smoothstep(-0.5,-0.4,vP.x);
vec3 coin=mix(vec3(0.06,0.05,0.1),vec3(0.24,0.16,0.36),0.55*(1.0-irs)+0.25*smoothstep(0.4,1.0,u));
c=mix(c,coin,tri*0.86);
c+=0.16*(1.0-irs)*vec3(1.0,0.55,0.35)+uL*0.5*vec3(1.0,0.6,0.3);
float chx=(vP.x-0.4)/0.05,chy=(vP.y+0.05)/0.04;c=mix(c,vec3(1.0,0.75,0.72),0.3*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.5, 0.02, 0.27, 1.8, 1.5];
    const bodyG = P.bodyGeo(...G, 0.48, 64, 26), prof = P.profil(...G);
    const pal = ["rgba(255,165,120,.85)", "rgba(255,110,80,.42)", "rgba(255,230,210,.5)"];
    const FINS = nageoires(K, P, { pal, prof, queue: [0.36, 0.4, -0.5], dors: [0.2, 0.16, -0.02, 0], anal: [0.2, 0.11, -0.16, 0], pec: [0.14, 0.07, 0.24, -0.06, 0.07] });
    return { P, BODY, bodyG, FINS };
  });
  E.rasbora = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = rasb(K), N = 6;
    const g = new T.Group();
    g.rotation.order = "YZX";
    const f = { g, spd: rnd(0.34, 0.4), emo: [0.3, 0.45], bouche: 0.22, avant: 0.56, ancH: 0.8, bec: [0.56, -0.02, 0], portion: 4, bpos: 1, mord: 0.22 };
    const fish = [], eyes = [];
    for (let i = 0; i < N; i++) {
      const U = UU(K), m = monter(K, R, U);
      m.g.matrixAutoUpdate = !1;
      g.add(m.g);
      const ey = [K.eye(1, 0.37, 0.04, 0.07), K.eye(-1, 0.37, 0.04, 0.07)];
      cercler(K, ey, 0xe0a070);
      ey.forEach((e) => (m.g.add(e.g), eyes.push(e)));
      K.hitOn(m.body, f);
      fish.push({ g: m.g, U, pos: new V3(), vel: new V3(), yaw: 0, pitch: 0, bank: 0, flip: 0 });
    }
    f.U = fish[0].U;
    f.eyes = eyes;
    const ord = [0, 1, 2, 3, 4, 5], SL = [[0, 0, 0], [-0.3, 0.1, 0.18], [-0.32, -0.08, -0.2], [-0.6, 0.04, 0.06], [-0.64, -0.12, -0.14], [-0.9, 0.06, -0.04]];
    const TRI = [[0, 0], [-0.17, 0.14], [0.17, 0.14], [-0.34, 0.28], [0, 0.28], [0.34, 0.28]];
    let t = 0, vag = 0, boule = 0, cc = null, mw = new T.Matrix4(), eu = new T.Euler(0, 0, 0, "YZX"), qu = new T.Quaternion(), sv = new V3(), tmp = new V3();
    const pirouette = (j) => (fish[ord[j]].flip = 1);
    f.tap = () => ((boule = 2.6), (f.busy = f.pause = 2.6), (cc = f.pos.clone()), K.emote(f, "star"));
    f.repas = () => pirouette(1 + Math.floor(rnd(0, N - 1)));
    f.vLire = (k) => pirouette((k - 1) % N);
    const turnTo = (F, ty, dt, rate) => {
      const d = Math.atan2(Math.sin(ty - F.yaw), Math.cos(ty - F.yaw));
      F.yaw += T.MathUtils.clamp(d, -rate * dt, rate * dt);
    };
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 14, 24)) (vag = 4.6), (f.busy = f.pause = 4.6);
      const dy = K.act(f, dt, 2.4), v = f.vel.length(), vis = f.vis, L = fish[ord[0]];
      const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), pha = vis ? vis.ph : "";
      if (vag > 0) {
        /* la vague : le meneur avance doucement, les autres ondulent derrière lui */
        vag = Math.max(0, vag - dt);
        f.busy = vag;
        f.pos.x += cy * 0.16 * dt;
        f.pos.z -= sy * 0.16 * dt;
      }
      if (boule > 0) boule = Math.max(0, boule - dt);
      L.yaw = f.yaw;
      L.pitch = f.pitch;
      L.bank = f.bank;
      L.pos.copy(f.pos);
      for (let j = 0; j < N; j++) {
        const F = fish[ord[j]];
        let tyaw = null, direct = 0;
        if (boule > 0) {
          /* boule serrée qui tourne */
          const q = 1 - boule / 2.6, k = Math.min(1, q / 0.2, (1 - q) / 0.2), a = t * 5 + (j * TAU) / N;
          tmp.set(cc.x + Math.cos(a) * 0.17, cc.y + 0.13 * Math.sin(a * 1.3 + j), cc.z + Math.sin(a) * 0.17);
          tmp.lerp(j ? sv.set(f.pos.x + SL[j][0] * cy, f.pos.y + SL[j][1], f.pos.z - SL[j][0] * sy) : f.pos, 1 - k);
          tyaw = Math.atan2(-Math.cos(a), -Math.sin(a));
          direct = 7;
        } else if (!j) continue;
        else if (vag > 0) {
          tmp.set(f.pos.x - 0.27 * j * cy, f.pos.y + 0.12 * Math.sin(t * 4 - j * 0.9), f.pos.z + 0.27 * j * sy);
          tyaw = f.yaw;
          direct = 5;
        } else if (vis && pha !== "arr" && pha !== "dep") {
          tmp.set(f.pos.x + TRI[j][0], f.pos.y + TRI[j][1], f.pos.z - 0.03 * j);
          tyaw = -Math.PI / 2 + (vis.ang || 0);
          direct = 3;
        } else {
          const s = f.mange ? [-0.3 * j, 0, 0] : SL[j];
          tmp.set(f.pos.x + s[0] * cy + s[2] * sy, f.pos.y + s[1], f.pos.z - s[0] * sy + s[2] * cy);
        }
        if (direct) {
          F.pos.lerp(tmp, 1 - Math.exp(-dt * direct));
          F.vel.set(0, 0, 0);
          turnTo(F, tyaw, dt, 6);
          F.pitch *= 0.9;
          if (!j) f.pos.copy(F.pos), (f.yaw = F.yaw);
        } else {
          sv.copy(tmp).sub(F.pos).multiplyScalar(2.2);
          if (sv.length() > 1.6) sv.setLength(1.6);
          F.vel.lerp(sv, 1 - Math.exp(-dt * 3));
          F.pos.addScaledVector(F.vel, dt);
          const hz = Math.hypot(F.vel.x, F.vel.z);
          turnTo(F, hz > 0.06 ? Math.atan2(-F.vel.z, F.vel.x) : f.yaw, dt, 2.6);
          F.pitch += (Math.atan2(F.vel.y, Math.max(hz, 0.15)) * 0.5 - F.pitch) * Math.min(1, dt * 3);
        }
        F.bank = 0;
      }
      g.position.copy(f.pos);
      g.rotation.set(f.bank, f.yaw, f.pitch);
      g.updateMatrix();
      const gi = g.matrix.clone().invert();
      fish.forEach((F, i) => {
        F.flip = Math.max(0, F.flip - dt * 1.4);
        qu.setFromEuler(eu.set(F.bank + TAU * ease(1 - F.flip) * (F.flip > 0 ? 1 : 0), F.yaw, F.pitch, "YZX"));
        mw.compose(F.pos, qu, sv.setScalar(f.sc));
        F.g.matrix.multiplyMatrices(gi, mw);
        const sp = i === ord[0] ? v : F.vel.length();
        F.U.uT.value += dt * (4 + sp * 6 + (boule > 0 ? 4 : 0) + i * 0.05);
        F.U.uA.value = 0.08 + sp * 0.05 + (i === ord[0] ? Math.min(0.1, Math.abs(dy) * 0.3) : 0);
        F.U.uL.value = F.flip * 0.8 + (vis && pha === "lire" ? 0.2 : 0);
      });
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.3, 0.33), 4, 2.2);
    fish.forEach((F, j) => F.pos.set(f.pos.x + SL[j][0], f.pos.y + SL[j][1], f.pos.z + SL[j][2]));
    return f;
  };

  /* =====================================================================================
     CORYDORAS — petit poisson cuirassé du fond : bronze beige moucheté de noir, plaques d'armure, ventre
     plat, museau qui plonge avec ses barbillons, grands yeux hauts, dorsale en triangle. Petits bonds.
     Repos : fouille le sable le nez dedans. Toucher : clin d'œil et petit bond. Repas : fouille avec ses
     barbillons. Visite : monte en flèche gober de l'air à la surface puis redescend toquer ; barbillons
     qui frétillent par mot ; replonge au fond.
     ===================================================================================== */
  const coryP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.8)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.9,0.84,0.7),vec3(0.64,0.56,0.4),smoothstep(0.45,0.85,ht));
c=mix(c,vec3(0.97,0.94,0.87),1.0-smoothstep(0.12,0.38,ht));
vec2 g2=vec2(vP.x*26.0,kAng*7.0);float sp=step(0.55,h3(vec3(floor(g2),5.0)))*(1.0-smoothstep(0.17,0.32,length(fract(g2)-0.5)));
c=mix(c,vec3(0.17,0.14,0.11),sp*smoothstep(0.3,0.5,ht)*0.85);
float fx=abs(fract(vP.x*11.0+0.25*kAng)-0.5);c*=1.0-0.16*smoothstep(0.43,0.49,fx)*smoothstep(0.3,0.5,ht)*step(vP.x,0.3);
c*=1.0-0.2*(1.0-smoothstep(0.005,0.016,abs(ht-0.56)))*step(vP.x,0.3);
c=mix(c,vec3(0.42,0.66,0.56),0.35*exp(-pow((vP.x-0.28)/0.04,2.0))*smoothstep(0.3,0.6,ht));
c+=0.1*(1.0-irs)*vec3(0.6,0.8,0.7);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.48, 0.1, 0.21, 1.5, 1.6];
    const sl = (x) => (x > 0.3 ? -(x - 0.3) * 0.25 : 0);
    const bodyG = deform(P.bodyGeo(...G, 0.8, 64, 28), (x, y, z) => [x, (y < 0 ? y * 0.55 : y * 1.1) + sl(x), z]);
    const prof = P.profil(...G), pT = (x) => prof(x) * 1.1;
    const pal = ["rgba(240,225,200,.85)", "rgba(200,180,150,.5)", "rgba(110,90,70,.6)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof: pT, queue: [0.3, 0.34, -0.48], dors: [0.2, 0.2, 0.06, 0], dorsH: (u) => 0.22 * (1 - u) + 0.02, pec: [0.15, 0.07, 0.22, -0.1, 0.13] }),
      { tex: P.finT(P.SH.dorsale, 210, 320, -2.6, -1.1, null, pal), geo: P.finCorps(pT, -0.38, -0.28, (u) => 0.05 * Math.sin(Math.PI * u) + 0.006, 0), b: [0, 0], v: 1 },
    ];
    const BARB_G = [1, -1].map((sd) => tube(K, [[0, 0, 0], [0.02, -0.03, sd * 0.015], [0.03, -0.06, sd * 0.022]], 0.005));
    return { P, BODY, bodyG, FINS, BARB_G, bM: toonM(K, 0xe8d8b8) };
  });
  E.cory = (K) => {
    const { T, V3, rnd, bump, B } = K, R = coryP(K), U = UU(K), m = monter(K, R, U, "0.9,0.95,0.85");
    const g = m.g, eyes = [K.eye(1, 0.33, 0.055, 0.1), K.eye(-1, 0.33, 0.055, 0.1)];
    cercler(K, eyes, 0x8aa070);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0x8a6a58, 0.47, -0.07);
    const barbs = [];
    [[0.025, 0], [0.05, 0]].forEach(([dz]) =>
      [1, -1].forEach((sd, i) => {
        const b = pivot(K, g, 0.455, -0.07, sd * dz);
        b.add(new T.Mesh(R.BARB_G[i], R.bM));
        barbs.push(b);
      }),
    );
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.15, 0.18), emo: [0.25, 0.7], bouche: 0.3, avant: 0.5, bec: [0.48, -0.07, 0], ancH: 0.55 };
    f.spd0 = f.spd;
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, fou = 0, fp = 0, wink = 0, hop = 0, fr = 0, gb = 0;
    f.tap = () => ((wink = 0.6), (hop = 0.6), K.emote(f, "heart"));
    f.repas = () => ((fr = 0.9), (f.pause = 0.9));
    f.vTocD = 2.6;
    f.vToc = (q, v) => {
      v.dy = 1.7 * bump(q, 0.02, 0.8);
      if (!v.o0 && q > 0.38) (v.o0 = 1), bulleV(K, vol, K.bouchePt(f, new V3()), 0.07, new V3(0, 0.4, 0)), ding(1500);
      v.dz = 0.1 * bump(q, 0.82, 0.98);
      if (!v.o1 && q > 0.88) (v.o1 = 1), K.onde(f, [0.48, -0.06, 0], 0.55);
    };
    f.vLire = () => (gb = 1);
    f.vAdieu = (q, v) => (v.dy = -1.3 * ease(q));
    f.update = (dt) => {
      t += dt;
      const oy0 = fond(K, f, dt, 0.1 * f.sc);
      f.spd = f.mange ? 0.34 : f.spd0 * (0.25 + 0.75 * Math.max(0, Math.sin(t * 1.6)));
      if (K.sigPret(f, dt, 10, 18)) (fou = 3.6), (f.pause = f.busy = 3.6), (fp = 0);
      nage(K, f, dt, 2, 0.9);
      let oy = oy0, pa = f.pitch * (1 - f.w), bk = f.bank * (1 - f.w), bw = 0;
      if (fou > 0 || fr > 0) {
        /* fouille : le nez dans le sable, petits nuages */
        const k = fou > 0 ? bump(1 - fou / 3.6, 0, 1) : bump(1 - fr / 0.9, 0, 1);
        fou = Math.max(0, fou - dt);
        fr = Math.max(0, fr - dt);
        f.busy = fou;
        pa -= 0.42 * k;
        bk += 0.1 * Math.sin(t * 14) * k;
        bw = k;
        if ((fp += dt) > 0.4 && k > 0.5) (fp = 0), K.poussiere(K.bouchePt(f, new V3()), 3);
      }
      if (hop > 0) (hop = Math.max(0, hop - dt)), (oy += 0.14 * Math.sin(Math.PI * (1 - hop / 0.6)));
      if (wink > 0) wink = Math.max(0, wink - dt);
      gb = Math.max(0, gb - dt * 2.5);
      barbs.forEach((b, i) => (b.rotation.x = (i % 2 ? -1 : 1) * (0.25 * Math.sin(t * 10 + i) * Math.max(gb, bw) + 0.05 * Math.sin(t * 2 + i))));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(bk, f.yaw, pa);
      K.blinkUpd(f, dt, 0.9);
      if (wink > 0) eyes[0].g.scale.y *= 1 - 0.92 * bump(1 - wink / 0.6, 0, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.64), 1.2, 0.7);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     ANCISTRUS — poisson-chat ventouse : brun moucheté de crème, ventre plat, tête large, bouche-ventouse
     ronde sous le museau, moustaches ramifiées sur le museau, grande dorsale en voile. Glisse collé au sol.
     Repos : râpe le sol par petites glissades, moustaches qui frémissent. Toucher : se plaque et déploie
     ses épines de joue. Repas : la ventouse s'ouvre en rond et aspire le flocon. Visite : se colle ventre
     à la vitre (on voit la ventouse) ; la bouche mâchonne à chaque mot ; se décolle et glisse vers le bas.
     ===================================================================================== */
  const ancisP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/1.3)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.36,0.31,0.26),vec3(0.23,0.19,0.16),smoothstep(0.5,0.9,ht));
c=mix(c,vec3(0.52,0.48,0.42),1.0-smoothstep(0.18,0.42,ht));
vec2 g2=vec2(vP.x*34.0,vP.z*34.0+kAng*5.0);float sp=step(0.42,h3(vec3(floor(g2),9.0)))*(1.0-smoothstep(0.15,0.3,length(fract(g2)-0.5)));
c=mix(c,vec3(0.86,0.81,0.68),sp*0.75*smoothstep(0.32,0.52,ht));
c*=0.9+0.14*fbm(vP*30.0);c+=0.06*(1.0-irs)*vec3(0.8,0.7,0.5);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.55, 0.45, 0.12, 0.19, 2.0, 1.5];
    const bodyG = deform(P.bodyGeo(...G, 1.3, 64, 28), (x, y, z) => [x, y < 0 ? y * 0.42 : y * 0.95, z * (1 + 0.25 * Math.max(0, (x - 0.1) / 0.35))]);
    const prof = P.profil(...G), pT = (x) => prof(x) * 0.95;
    const pal = ["rgba(115,92,72,.92)", "rgba(70,55,45,.62)", "rgba(230,215,190,.72)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof: pT, queue: [0.3, 0.36, -0.52], dors: [0.34, 0.24, -0.02, 0], dorsH: (u) => 0.24 * Math.sin(Math.PI * (0.15 + 0.7 * u)) + 0.03, pec: [0.24, 0.09, 0.18, -0.05, 0.2] }),
      { tex: P.finT(P.SH.dorsale, 210, 320, -2.6, -1.1, null, pal), geo: P.finCorps(pT, -0.44, -0.34, (u) => 0.045 * Math.sin(Math.PI * u) + 0.006, 0), b: [0, 0], v: 1 },
    ];
    const BR_G = [tube(K, [[0, 0, 0], [0.01, 0.035, 0], [0.032, 0.065, 0]], 0.008), tube(K, [[0.01, 0.035, 0], [0.036, 0.044, 0.016]], 0.006)];
    return {
      P, BODY, bodyG, FINS, BR_G,
      LEV_G: new T.TorusGeometry(0.058, 0.014, 8, 24).rotateX(Math.PI / 2),
      DIS_G: sph(K, 0.05, 0.006, 0.05, 0, 0, 0, 16, 6),
      EP_G: new T.ConeGeometry(0.013, 0.085, 6).rotateX(Math.PI / 2).translate(0, 0, 0.042),
      brM: toonM(K, 0xd8c8a8), lM: toonM(K, 0x8a7a66), dM: toonM(K, 0x2a2018), eM: toonM(K, 0xe8dcc0),
    };
  });
  E.ancistrus = (K) => {
    const { T, V3, rnd, bump, B } = K, R = ancisP(K), U = UU(K), m = monter(K, R, U, "0.9,0.85,0.75");
    const g = m.g, eyes = [K.eye(1, 0.27, 0.085, 0.13), K.eye(-1, 0.27, 0.085, 0.13)];
    cercler(K, eyes, 0xb09060);
    eyes.forEach((e) => g.add(e.g));
    const brs = [];
    [[0.4, 0.05], [0.43, -0.05], [0.37, 0.09], [0.37, -0.09], [0.44, 0.0], [0.34, 0.03]].forEach(([x, z], i) => {
      const b = pivot(K, g, x, 0.045 - (x - 0.34) * 0.4, z);
      b.rotation.set(0, 0, -0.2 + 0.1 * i);
      R.BR_G.forEach((geo) => b.add(new T.Mesh(geo, R.brM)));
      brs.push(b);
    });
    const vent = new T.Group();
    vent.position.set(0.35, -0.062, 0);
    const lev = new T.Mesh(R.LEV_G, R.lM), dis = new T.Mesh(R.DIS_G, R.dM);
    vent.add(lev, dis);
    g.add(vent);
    const eps = [1, -1].map((sd) => {
      const e = new T.Mesh(R.EP_G, R.eM);
      e.position.set(0.28, -0.015, sd * 0.2);
      e.rotation.y = sd > 0 ? -0.5 : Math.PI + 0.5;
      e.scale.setScalar(0.001);
      g.add(e);
      return e;
    });
    const f = { g, U, eyes, spd: rnd(0.11, 0.13), emo: [0.2, 0.65], bouche: 0.3, avant: 0.4, bec: [0.36, -0.07, 0], ancH: 0.5 };
    f.spd0 = f.spd;
    K.hitOn(m.body, f);
    let t = 0, rape = 0, pl = 0, asp = 0, vert = 0, ch = 0;
    f.tap = () => ((pl = 1.8), (f.busy = f.pause = 1.8), K.emote(f, "bang"));
    f.repas = () => ((asp = 0.8), (f.pause = 0.8));
    f.vTour = (q) => (vert = ease(q));
    f.vToc = (q, v) => {
      v.dz = 0.12 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.36, -0.07, 0], 0.7);
    };
    f.vLire = () => (ch = 1);
    f.vAdieu = (q, v) => (v.dy = -0.9 * ease(q));
    f.update = (dt) => {
      t += dt;
      const oy = fond(K, f, dt, 0.06 * f.sc);
      f.spd = f.mange ? 0.3 : f.spd0 * (0.15 + 0.85 * Math.max(0, Math.sin(t * 0.9)));
      if (K.sigPret(f, dt, 12, 20)) (rape = 4), (f.pause = f.busy = 4);
      nage(K, f, dt, 1.4, 0.7);
      let sy = 1, mo = 0, sh = 0.04;
      if (rape > 0) {
        /* râpe : petites glissades, moustaches qui frémissent, ventouse qui travaille */
        rape = Math.max(0, rape - dt);
        f.busy = rape;
        const k = Math.max(0, Math.sin((1 - rape / 4) * Math.PI * 3));
        f.pos.x += Math.cos(f.yaw) * 0.07 * dt * k;
        f.pos.z -= Math.sin(f.yaw) * 0.07 * dt * k;
        mo = 0.5 + 0.5 * Math.sin(t * 9);
        sh = 0.2;
      }
      if (pl > 0) (pl = Math.max(0, pl - dt)), (sy = 1 - 0.15 * bump(1 - pl / 1.8, 0, 1));
      const ep = pl > 0 ? bump(1 - pl / 1.8, 0, 1) : 0;
      eps.forEach((e) => e.scale.setScalar(0.001 + ep));
      if (asp > 0) (asp = Math.max(0, asp - dt)), (mo = bump(1 - asp / 0.8, 0, 1) * 1.2);
      if (f.vis) {
        if (f.vis.ph === "lire") (ch = Math.max(0, ch - dt * 3)), (mo = 0.3 + 0.7 * ch);
      } else vert *= Math.exp(-dt * 3);
      lev.scale.set(1 + 0.35 * mo, 1, 1 + 0.35 * mo);
      dis.scale.set(1 + 0.5 * mo, 1, 1 + 0.5 * mo);
      brs.forEach((b, i) => (b.rotation.x = sh * Math.sin(t * 16 + i * 1.7)));
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.scale.y = f.g.scale.x * sy;
      f.g.rotation.set(f.bank * (1 - f.w) * 0.5, f.yaw, f.pitch * (1 - f.w) * 0.5 + vert * (Math.PI / 2 - 0.15));
      K.blinkUpd(f, dt, 0.75);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.78, 0.82), 1.6, 0.8);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     POISSON ARCHER — argenté à cinq bandes noires en coin, dos jaunâtre, grands yeux, bouche tournée vers
     le haut, dorsale et anale reculées. Vit juste sous la surface.
     Repos : guette un insecte imaginaire, les yeux vers le haut. Toucher : bondit à moitié hors de l'eau
     et replonge. Repas : crache un jet d'eau sur le flocon, qui tombe, puis le gobe. Visite : crache un
     petit jet sur la vitre (gouttes qui coulent) ; ses yeux suivent les mots ; plonge.
     ===================================================================================== */
  const archerP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.5)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.93,0.94,0.92),vec3(0.8,0.8,0.6),smoothstep(0.6,0.93,ht));
float bd=0.0;for(int i=0;i<5;i++){float xb=0.31-0.18*float(i);float w=(0.012+0.04*smoothstep(0.25,0.88,ht))*(i==0?0.6:1.0);bd=max(bd,1.0-smoothstep(w-0.006,w+0.006,abs(vP.x-xb)));}
c=mix(c,vec3(0.06,0.06,0.07),bd*0.92);
c+=0.24*pow(1.0-irs,1.5)*vec3(0.85,0.92,1.0)+uL*0.35;
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.55, 0.5, 0.0, 0.27, 1.5, 1.6];
    const bodyG = deform(P.bodyGeo(...G, 0.5, 64, 28), (x, y, z) => [x, y < 0 ? y * (1 - 0.55 * Math.max(0, (x - 0.3) / 0.2)) : y * (1 - 0.35 * Math.max(0, (x - 0.25) / 0.25)), z]);
    const prof = P.profil(...G);
    const pal = ["rgba(240,232,175,.82)", "rgba(200,190,120,.5)", "rgba(40,40,40,.6)"];
    const FINS = nageoires(K, P, { pal, prof, queue: [0.3, 0.36, -0.52], dors: [0.22, 0.14, -0.28, 0], anal: [0.3, 0.13, -0.26, 0], pec: [0.15, 0.08, 0.24, -0.06, 0.1] });
    return { P, BODY, bodyG, FINS };
  });
  E.archer = (K) => {
    const { T, V3, rnd, bump, B, food } = K, R = archerP(K), U = UU(K), m = monter(K, R, U), PT = PLANCTON_T(K);
    const g = m.g, eyes = [K.eye(1, 0.35, 0.07, 0.09), K.eye(-1, 0.35, 0.07, 0.09)];
    cercler(K, eyes, 0xd8d8c0);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0x9a8a7a, 0.5, 0.03);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.28, 0.32), emo: [0.25, 0.65], bouche: 0.36, avant: 0.52, bec: [0.5, 0.03, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, guet = 0, saut = 0, sp = 0, jet = 0, jn = null, jp = 0, oe = 0, gy = 0;
    const gicle = (p, v, n, s = 0.035) => {
      for (let i = 0; i < n; i++) vol.add(PT, p, v.clone().add(new V3(rnd(-0.15, 0.15), rnd(-0.1, 0.15), rnd(-0.15, 0.15))), s, rnd(0.4, 0.7));
    };
    f.tap = () => ((saut = 1.4), (f.pause = f.busy = 1.4), (sp = 0));
    f.vToc = (q, v) => {
      v.dz = 0.06 * bump(q, 0.1, 0.5);
      if (!v.o1 && q > 0.35) {
        v.o1 = 1;
        gicle(K.bouchePt(f, new V3()), new V3(0, 0.3, 1.6), 8);
        [[0.52, 0.05, 0.02], [0.53, 0.1, -0.04], [0.5, 0.0, 0.05]].forEach((lp, i) => setTimeout(() => K.marque(f, lp, "a3goutte", 4000), 150 + i * 120));
      }
    };
    f.vLire = (k) => (oe = 0.45 * Math.sin(k * 1.7));
    f.vAdieu = (q, v) => (v.dy = -1.1 * ease(q));
    f.update = (dt) => {
      t += dt;
      if (!saut) surf(K, f, -0.15);
      if (K.sigPret(f, dt, 12, 20)) (guet = 4), (f.pause = f.busy = 4);
      /* repas : un jet d'eau fait tomber le flocon */
      if (f.mange && !jet && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && !n.jet && K.aMoi(f, n) && n.p.distanceTo(f.pos) < 1.4 && n.p.distanceTo(f.pos) > 0.45) {
            (jet = 0.7), (jn = n), (n.jet = 1), (f.pause = 0.7), (jp = 0);
            break;
          }
      nage(K, f, dt, 2.2, 1);
      let oy = 0, pa = f.pitch, ey = 0, ez = 0;
      if (guet > 0) {
        guet = Math.max(0, guet - dt);
        f.busy = guet;
        ez = 0.55 * bump(1 - guet / 4, 0, 1);
        ey = 0.35 * Math.sin(t * 1.3);
        pa += 0.15 * bump(1 - guet / 4, 0, 1);
      }
      if (saut > 0) {
        saut = Math.max(0, saut - dt);
        const q = 1 - saut / 1.4;
        oy = 0.95 * Math.sin(Math.PI * q);
        pa = 0.9 * (1 - 2 * q);
        const sx = new V3(f.pos.x, B.y1 + 0.35, f.pos.z);
        if (q > 0.22 && sp < 1) (sp = 1), gicle(sx, new V3(0, 0.6, 0), 10, 0.05);
        if (q > 0.8 && sp < 2) (sp = 2), gicle(sx, new V3(0, 0.7, 0), 14, 0.05), ding(500);
      }
      if (jet > 0 && jn) {
        jet = Math.max(0, jet - dt);
        const q = 1 - jet / 0.7, mo = K.bouchePt(f, new V3()), d = jn.p.clone().sub(mo);
        const want = Math.atan2(d.y, Math.hypot(d.x, d.z));
        f.yaw += Math.atan2(Math.sin(Math.atan2(-d.z, d.x) - f.yaw), Math.cos(Math.atan2(-d.z, d.x) - f.yaw)) * Math.min(1, dt * 8);
        pa = want;
        if ((jp += dt) > 0.05 && q < 0.7) (jp = 0), vol.add(PT, mo, d.clone().normalize().multiplyScalar(2.4), 0.03, Math.min(0.5, d.length() / 2.4));
        if (q > 0.6 && !jn.eat) (jn.v = Math.max(jn.v, 0.9)), (jn.p.x += rnd(-0.01, 0.01));
      }
      if (!f.vis) oe *= 0.9;
      eyes.forEach((e) => ((e.g.rotation.z = ez), (e.g.rotation.y = ey + oe)));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank, f.yaw, pa);
      K.blinkUpd(f, dt, 1.1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.62, 0.66), 1.6, 0.8);
    f.pos.y = B.y1 - 0.15;
    return f;
  };

  /* =====================================================================================
     POISSON-HACHETTE — corps en hachette argent miroir (ventre en quille profonde, dos droit), trait noir,
     marbrures sur le ventre, grandes pectorales hautes en ailes. Immobile juste sous la surface.
     Repos : plane sous la surface, le flanc-miroir scintille. Toucher : saut vertical éclair, flash argenté.
     Repas : gobe le flocon d'un coup sec par en dessous, petite onde. Visite : toc, puis se met de profil,
     éclats de lumière sur son flanc à chaque mot ; repart en zigzag.
     ===================================================================================== */
  const hachP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.4)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.74,0.79,0.84),vec3(0.99,1.0,1.0),pow(1.0-irs,1.4));
c=mix(c,vec3(0.42,0.47,0.52),smoothstep(0.86,0.98,ht));
c=mix(c,vec3(0.08,0.08,0.1),(1.0-smoothstep(0.004,0.011,abs(vP.y-0.035+0.03*vP.x)))*smoothstep(-0.42,-0.38,vP.x)*(1.0-smoothstep(0.28,0.32,vP.x))*0.9);
float mb=sin(vP.x*34.0+sin(vP.y*40.0)*1.6+vP.y*22.0);c=mix(c,vec3(0.24,0.27,0.31),smoothstep(0.84,0.96,mb)*smoothstep(0.0,-0.05,vP.y)*0.6);
c+=vec3(1.0)*(0.4*pow(max(0.0,sin(vP.x*38.0+uT*1.2+vP.y*30.0)),18.0)*(0.4+uL)+uL*0.5);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.45, 0.42, -0.02, 0.15, 1.6, 1.6];
    const keel = (x) => Math.max(0, 1 - ((x - 0.06) / 0.36) ** 2);
    const bodyG = deform(P.bodyGeo(...G, 0.4, 64, 30), (x, y, z) => [x, y < 0 ? y * (1 + 2.4 * keel(x)) : y * 0.75, z]);
    const prof = P.profil(...G), pT = (x) => prof(x) * 0.75;
    const pal = ["rgba(235,240,250,.7)", "rgba(190,200,215,.4)", "rgba(255,255,255,.5)"];
    const ailT = P.finT(P.SH.pecto, 300, 128, 2.6, 3.7, null, pal);
    const FINS = [
      ...nageoires(K, P, { pal, prof: pT, queue: [0.26, 0.3, -0.45], dors: [0.1, 0.08, -0.3, 0] }),
      ...[1, -1].map((sd) => ({ tex: ailT, geo: new T.PlaneGeometry(0.3, 0.1).translate(-0.15, 0, 0).rotateZ(0.35).rotateY(sd * 0.5).translate(0.2, 0.03, sd * 0.045), b: [0.2, 0.03] })),
    ];
    return { P, BODY, bodyG, FINS, RING_G: new T.TorusGeometry(1, 0.025, 6, 40).rotateX(Math.PI / 2) };
  });
  E.hachette = (K) => {
    const { T, V3, rnd, bump, B } = K, R = hachP(K), U = UU(K), m = monter(K, R, U, "0.9,0.95,1.0");
    const g = m.g, eyes = [K.eye(1, 0.3, 0.025, 0.06), K.eye(-1, 0.3, 0.025, 0.06)];
    cercler(K, eyes, 0xc8d0d8);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0x8a8a98, 0.42, 0.04);
    const rings = [];
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.2, 0.6], bouche: 0.32, avant: 0.44, bec: [0.42, 0.04, 0], ancH: 0.6 };
    K.hitOn(m.body, f);
    f.dispose = () => rings.forEach((r) => (K.SF.remove(r.m), r.m.material.dispose()));
    let t = 0, plane = 0, sv = 0, snp = 0, prf = 0, fl = 0, zz = 0;
    const onde = (p) => {
      const mt = new T.MeshBasicMaterial({ color: 0xdff4ff, transparent: !0, opacity: 0.8, depthWrite: !1 });
      const r = new T.Mesh(R.RING_G, mt);
      r.position.copy(p);
      K.SF.add(r);
      rings.push({ m: r, t: 0 });
    };
    f.tap = () => ((sv = 0.9), (f.pause = f.busy = 0.9));
    f.repas = (n) => ((snp = 0.35), onde(n ? n.p.clone() : K.bouchePt(f, new V3())));
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.42, 0.04, 0], 0.6);
    };
    f.vLire = () => (fl = 1);
    f.vAdieu = (q) => (zz = q);
    f.update = (dt) => {
      t += dt;
      if (!sv) surf(K, f, -0.05);
      if (K.sigPret(f, dt, 10, 18)) (plane = 4), (f.pause = f.busy = 4);
      nage(K, f, dt, 2, 0.9);
      let oy = 0, L = 0, yw = 0;
      if (plane > 0) (plane = Math.max(0, plane - dt)), (f.busy = plane), (L = 0.25 + 0.25 * Math.sin(t * 3));
      if (sv > 0) (sv = Math.max(0, sv - dt)), (oy = 0.55 * Math.sin(Math.PI * (1 - sv / 0.9))), (L = 1.3 * bump(1 - sv / 0.9, 0, 0.6));
      if (snp > 0) (snp = Math.max(0, snp - dt)), (oy += 0.08 * Math.sin(Math.PI * (1 - snp / 0.35)));
      if (f.vis) {
        const ph = f.vis.ph;
        prf += ((ph === "souffle" || ph === "bulle" || ph === "lire" ? 1 : 0) - prf) * Math.min(1, dt * 3);
        if (ph === "lire") (fl = Math.max(0, fl - dt * 2.5)), (L = Math.max(L, fl));
        if (ph === "dep") yw = 0.6 * Math.sin(t * 9) * (1 - zz);
      } else (prf *= 0.9), (zz = 0);
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 10);
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.t += dt;
        r.m.scale.setScalar(0.05 + 0.45 * r.t);
        r.m.material.opacity = 0.8 * (1 - r.t / 0.9);
        if (r.t > 0.9) K.SF.remove(r.m), r.m.material.dispose(), rings.splice(i, 1);
      }
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank, f.yaw + prf * 1.25 + yw, f.pitch * 0.7);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.64), 1.4, 0.8);
    f.pos.y = B.y1 - 0.05;
    return f;
  };
  /* ---------- lot 10 : nouvelles espèces de récif (d'après les vraies) ---------- */
  /* voile libre (nageoire posée dans un pivot, sans l'ondulation du corps) */
  const voileM = (K, tex) => {
    const m = new K.T.MeshToonMaterial({ map: tex, transparent: !0, alphaTest: 0.04, side: K.T.DoubleSide, depthWrite: !1, gradientMap: K.GM });
    return m;
  };
  const voile = (K, tex, w, h, ox = w / 2, oy = 0) => new K.T.Mesh(new K.T.PlaneGeometry(w, h).translate(ox, oy, 0), voileM(K, tex));
  const crunch = () => {
    try {
      sfx(180 + Math.random() * 60, 0.05);
      setTimeout(() => sfx(140 + Math.random() * 40, 0.04), 60);
    } catch (x) {}
  };

  /* =====================================================================================
     POISSON-PERROQUET — vert turquoise, chaque écaille bordée de rose orangé, bandes roses autour de la
     bouche et de l'œil, bec soudé turquoise pâle, queue en croissant à bords roses ; nage aux pectorales.
     Repos : dort dans une bulle de mucus. Toucher : croque un bout de décor et rejette du sable blanc.
     Repas : croque le flocon au bec. Visite : crac crac du bec ; mâchonne en rythme, grains qui tombent ;
     part en laissant un petit nuage.
     ===================================================================================== */
  const perroP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.55)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.42,0.86,0.72),vec3(0.12,0.56,0.52),smoothstep(0.25,0.85,ht));
c=mix(c,vec3(0.98,0.8,0.62),(1.0-smoothstep(0.08,0.3,ht))*0.6);
float sx=vP.x*20.0,sy=kAng*6.0+mod(floor(sx),2.0)*0.5;vec2 sf=vec2(fract(sx),fract(sy)-0.5);
float arc=1.0-smoothstep(0.05,0.13,abs(length(sf)-0.5));float zone=smoothstep(-0.5,-0.38,vP.x)*(1.0-smoothstep(0.18,0.28,vP.x));
c=mix(c,vec3(1.0,0.52,0.5),arc*zone*0.75);
float hd=smoothstep(0.24,0.3,vP.x);float bd=0.5+0.5*sin((vP.y*1.6-vP.x)*55.0);c=mix(c,mix(vec3(0.3,0.78,0.7),vec3(1.0,0.55,0.55),smoothstep(0.55,0.75,bd)),hd*0.9);
c+=0.15*(1.0-irs)*vec3(0.6,1.0,0.9);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.55, 0.5, 0.0, 0.28, 1.6, 1.5];
    const bodyG = P.bodyGeo(...G, 0.55, 72, 30), prof = P.profil(...G);
    const pal = ["rgba(90,210,190,.88)", "rgba(40,150,140,.5)", "rgba(255,140,140,.75)"];
    const lune = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(160, 40, 60, 0, 0, 10);
      g.bezierCurveTo(70, 90, 70, 166, 0, 246);
      g.bezierCurveTo(60, 256, 160, 216, 256, 156);
    };
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.62, 0.11, -0.06, 0], dorsH: (u) => 0.11 + 0.02 * Math.sin(u * 9), anal: [0.36, 0.1, -0.2, 0], pec: [0.16, 0.09, 0.22, -0.08, 0.14] }),
      FP(K, finX(K, lune, { cs: [[0, "rgba(80,200,180,.92)"], [1, "rgba(40,150,140,.7)"]], ray: "rgba(255,160,150,.6)", rw: 3, ax: 300, ay: 128, a0: 2.5, a1: 3.8, edge: "rgba(255,120,120,.9)", ew: 14 }), 0.36, 0.42, -0.72, 0, [-0.54, 0]),
    ];
    return { P, BODY, bodyG, FINS, BEC_G: sph(K, 0.055, 0.05, 0.065, 0, 0, 0, 18, 12), MUC_G: sph(K, 1, 1, 1, 0, 0, 0, 32, 20) };
  });
  E.perroquet = (K) => {
    const { T, V3, rnd, bump } = K, R = perroP(K), U = UU(K), m = monter(K, R, U), PT = PLANCTON_T(K);
    const g = m.g, eyes = [K.eye(1, 0.36, 0.07, 0.12), K.eye(-1, 0.36, 0.07, 0.12)];
    cercler(K, eyes, 0xff8a7a);
    eyes.forEach((e) => g.add(e.g));
    const becM = toonM(K, 0xd6f2ea), bec = [0, 1].map((i) => {
      const b = new T.Mesh(R.BEC_G, becM);
      b.position.set(0.5, i ? -0.06 : -0.02, 0);
      b.scale.y = 0.55;
      g.add(b);
      return b;
    });
    const mucM = new T.MeshToonMaterial({ color: 0xe8fff8, transparent: !0, opacity: 0, depthWrite: !1, gradientMap: K.GM });
    K.addRim(mucM, "0.9,1.0,1.0", "0.9");
    const muc = new T.Mesh(R.MUC_G, mucM);
    muc.scale.set(0.001, 0.001, 0.001);
    muc.position.x = -0.05;
    g.add(muc);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.25, 0.7], bouche: 0.36, avant: 0.58, bec: [0.56, -0.04, 0], ancH: 0.66 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, dort = 0, cr = 0, crN = 0, jaw = 0, ch = 0, nb = 0;
    const croque = () => ((jaw = 0.25), crunch(), vol.add(PT, K.bouchePt(f, new V3()), new V3(rnd(-0.2, 0.2), rnd(-0.1, 0.2), rnd(-0.2, 0.2)), 0.03, 0.6));
    f.tap = () => ((cr = 2.2), (f.pause = f.busy = 2.2), (crN = 0));
    f.repas = () => croque();
    f.vTocD = 1.5;
    f.vToc = (q, v) => {
      v.dz = 0.07 * (bump(q, 0.1, 0.4) + bump(q, 0.5, 0.8));
      if (!v.o1 && q > 0.25) (v.o1 = 1), K.onde(f, [0.56, -0.04, 0], 0.55), crunch(), (jaw = 0.25);
      if (!v.o2 && q > 0.65) (v.o2 = 1), K.onde(f, [0.56, -0.04, 0], 0.55), crunch(), (jaw = 0.25);
    };
    f.vLire = () => ((ch = 0.3), vol.add(PT, K.bouchePt(f, new V3()), new V3(0, -0.25, 0), 0.025, 1));
    f.vAdieu = (q, v) => !v.nu && q > 0.1 && ((v.nu = 1), K.poussiere(f.pos.clone(), 8));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 16, 26)) (dort = 6), (f.pause = f.busy = 6);
      const dy = nage(K, f, dt, 1.8, dort > 0 ? 0.2 : 0.9);
      U.uA.value *= 0.6;
      let mk = 0, op = 0;
      if (dort > 0) {
        /* dort dans sa bulle de mucus */
        dort = Math.max(0, dort - dt);
        f.busy = dort;
        const q = 1 - dort / 6;
        mk = Math.min(1, q / 0.18, (1 - q) / 0.12);
        op = 0.28 * mk;
      }
      muc.scale.set(0.82 * mk + 0.001, 0.36 * mk + 0.001, 0.32 * mk + 0.001);
      mucM.opacity = op;
      if (cr > 0) {
        /* croque un bout de décor, puis rejette du sable blanc */
        cr = Math.max(0, cr - dt);
        const q = 1 - cr / 2.2, k = Math.floor(q * 5);
        if (k > crN && k < 4) (crN = k), croque();
        if (q > 0.7 && crN < 5) (crN = 5), K.poussiere(f.g.localToWorld(new V3(-0.3, -0.12, 0)), 10);
      }
      if (ch > 0) (ch = Math.max(0, ch - dt)), (jaw = Math.max(jaw, ch));
      if (jaw > 0) jaw = Math.max(0, jaw - dt);
      const j = Math.sin(Math.min(1, jaw / 0.25) * Math.PI) * 0.025;
      bec[0].position.y = -0.02 + j * 0.4;
      bec[1].position.y = -0.06 - j;
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch * 0.8);
      K.blinkUpd(f, dt, 1);
      if (mk > 0.5) eyes.forEach((e) => (e.g.scale.y *= 0.1));
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.74, 0.78), 1.8, 0.9);
    return f;
  };

  /* =====================================================================================
     POISSON-COFFRE JAUNE — cube jaune vif semé de pois noirs, plaques à peine visibles, petite bouche
     en O, grands yeux hauts, nageoires minuscules qui tournent comme des hélices. Nage sur place.
     Repos : fait du sur-place en tournant lentement. Toucher : petits rebonds carrés. Repas : souffle un jet
     d'eau sur le sable pour déterrer le flocon. Visite : bonk bonk du front ; ses pois clignotent par mot ;
     repart en marche arrière.
     ===================================================================================== */
  const coffreP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.9)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.9,0.3),vec3(0.98,0.76,0.08),smoothstep(0.3,0.9,ht));
vec2 hx=vec2(vP.x*16.0,vP.y*16.0+vP.z*10.0);vec2 hi=floor(hx);vec2 hf=fract(hx)-0.5;
float pl=smoothstep(0.42,0.49,max(abs(hf.x),abs(hf.y)));c*=1.0-0.08*pl;
float on=mix(1.0,step(0.5,fract((hi.x+hi.y)*0.5+uC)),step(0.01,uL));
float sp=step(0.35,h3(vec3(hi,4.0)))*(1.0-smoothstep(0.12,0.2,length(hf)));
c=mix(c,mix(vec3(0.05,0.05,0.07),vec3(1.0,1.0,0.9),uL*(1.0-on)),sp*0.95);
c+=0.12*(1.0-irs)*vec3(1.0,0.95,0.6);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.38, 0.4, 0.0, 0.25, 3.0, 2.6];
    const bodyG = deform(P.bodyGeo(...G, 0.9, 56, 32), (x, y, z) => {
      const a = Math.atan2(y, z / 0.9), k = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
      const s = 1 + (Math.min(k, 1.35) - 1) * 0.75;
      return [x, y * s, z * s];
    });
    const pal = ["rgba(255,225,90,.85)", "rgba(240,190,40,.5)", "rgba(255,250,210,.5)"];
    const FINS = nageoires(K, P, { pal, queue: [0.24, 0.3, -0.38], dors: [0.1, 0.1, -0.26, 0.2], anal: [0.1, 0.1, -0.26, -0.2] });
    return { P, BODY, bodyG, FINS, pecT: P.finT(P.SH.pecto, 300, 128, 2.6, 3.7, null, pal), BO_G: new T.TorusGeometry(0.025, 0.012, 8, 18).rotateY(Math.PI / 2) };
  });
  E.coffre = (K) => {
    const { T, V3, rnd, TAU, bump, B, food } = K, R = coffreP(K), U = { ...UU(K), uC: { value: 0 } }, m = monter(K, R, U, "1.0,0.95,0.7"), PT = PLANCTON_T(K);
    const g = m.g, eyes = [K.eye(1, 0.24, 0.12, 0.2), K.eye(-1, 0.24, 0.12, 0.2)];
    eyes.forEach((e) => g.add(e.g));
    const bo = new T.Mesh(R.BO_G, toonM(K, 0xe89a50));
    bo.position.set(0.41, -0.06, 0);
    g.add(bo);
    const pecs = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.12, -0.04, sd * 0.24);
      p.add(voile(K, R.pecT, 0.1, 0.06, -0.05));
      return p;
    });
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.16, 0.19), emo: [0.3, 0.7], bouche: 0.3, avant: 0.44, bec: [0.43, -0.06, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, tou = 0, ty0 = 0, reb = 0, so = 0, sn = null, bonk = 0, ld = 0, dep = 0, dy0 = null;
    f.tap = () => ((reb = 1.5), (f.pause = f.busy = 1.5));
    f.vTocD = 1.5;
    f.vToc = (q, v) => {
      bonk = bump(q, 0.1, 0.4) + bump(q, 0.5, 0.8);
      v.dz = 0.08 * bonk;
      if (!v.o1 && q > 0.25) (v.o1 = 1), K.onde(f, [0.42, 0.02, 0], 0.65), ding(330);
      if (!v.o2 && q > 0.65) (v.o2 = 1), K.onde(f, [0.42, 0.02, 0], 0.65), ding(300);
    };
    f.vLire = () => ((U.uC.value += 0.5), (ld = 1));
    f.vAdieu = (q) => (dep = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (tou = 5), (f.pause = f.busy = 5), (ty0 = f.yaw);
      /* repas : souffle sur le sable pour déterrer le flocon */
      if (f.mange && !so && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && !n.souf && K.aMoi(f, n) && n.p.distanceTo(K.bouchePt(f, new V3())) < 0.5) {
            (so = 0.9), (sn = n), (n.souf = 1), (f.pause = 0.9), (f.cible = n);
            break;
          }
      nage(K, f, dt, 1.4, 0.7);
      U.uA.value *= 0.25;
      let oy = 0.03 * Math.sin(t * 3), sq = 0, yw = 0, hel = 1;
      if (tou > 0) (tou = Math.max(0, tou - dt)), (f.busy = tou), (yw = TAU * ease(1 - tou / 5)), (hel = 2.5);
      if (reb > 0) {
        reb = Math.max(0, reb - dt);
        const q = 1 - reb / 1.5, h = Math.abs(Math.sin(q * Math.PI * 3));
        oy += 0.16 * h * (1 - q * 0.5);
        sq = (1 - h) * 0.12 * (1 - q);
      }
      if (so > 0 && sn) {
        so = Math.max(0, so - dt);
        const q = 1 - so / 0.9, mo = K.bouchePt(f, new V3());
        if (Math.random() < dt * 30) vol.add(PT, mo, sn.p.clone().sub(mo).normalize().multiplyScalar(1.6), 0.03, 0.3);
        if (q > 0.4 && !sn.puf) (sn.puf = 1), K.poussiere(sn.p.clone(), 6);
        sq = 0.06 * Math.sin(q * Math.PI);
      }
      if (f.vis) {
        if (f.vis.ph === "toc") sq = 0.12 * bonk;
        if (f.vis.ph === "dep") {
          if (dy0 === null) dy0 = f.yaw + Math.PI;
          yw = dy0 - f.yaw;
        }
      } else (dy0 = null), (U.uC.value = 0);
      ld = Math.max(0, ld - dt * 2.5);
      U.uL.value = f.vis && f.vis.ph === "lire" ? 0.5 + 0.5 * ld : 0;
      pecs.forEach((p, i) => (p.rotation.x = t * 22 * hel * (i ? -1 : 1)));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank * 0.4, f.yaw + yw, f.pitch * 0.4);
      m.body.scale.set(1 - sq, 1 + sq * 0.5, 1 + sq * 0.5);
      K.blinkUpd(f, dt, 1.15);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.58, 0.62), 1.2, 1.1);
    return f;
  };

  /* =====================================================================================
     RASCASSE VOLANTE — rayures rouge brun et crème, grandes pectorales en éventails plumeux rayés,
     longues épines dorsales séparées, tentacules au-dessus des yeux, queue ronde tachetée. Lente, majestueuse.
     Repos : déploie ses éventails et ondule comme une danseuse. Toucher : hérisse ses épines, éventails
     grand ouverts. Repas : rabat le flocon avec ses éventails puis l'avale d'un coup. Visite : arrive
     éventails ouverts en rideau, toc d'une épine ; ses rayures ondulent par mot ; replie et s'éloigne.
     ===================================================================================== */
  const rascP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.55)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
float s=vP.x*16.0+vP.y*4.0*sin(vP.x*3.0)+uW;float b=0.5+0.5*sin(s*3.1416);
vec3 c=mix(vec3(0.98,0.9,0.82),vec3(0.62,0.16,0.1),smoothstep(0.35,0.65,b));
c=mix(c,vec3(0.3,0.08,0.06),(1.0-smoothstep(0.02,0.06,abs(fract(s*0.5)-0.5)))*0.5);
c=mix(c,vec3(1.0,0.94,0.88),(1.0-smoothstep(0.12,0.32,ht))*0.5);
c+=0.12*(1.0-irs)*vec3(1.0,0.8,0.7);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.48, 0.0, 0.24, 1.6, 1.5];
    const bodyG = P.bodyGeo(...G, 0.55, 64, 28), prof = P.profil(...G);
    const pal = ["rgba(255,225,205,.75)", "rgba(200,90,70,.5)", "rgba(150,40,30,.7)"];
    const ronde = (g) => {
      g.moveTo(256, 96);
      g.bezierCurveTo(140, 30, 20, 40, 10, 128);
      g.bezierCurveTo(20, 216, 140, 226, 256, 160);
    };
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.24, 0.12, -0.3, 0], anal: [0.18, 0.12, -0.28, 0] }),
      FP(K, finX(K, ronde, { cs: [[0, "rgba(255,235,220,.55)"], [1, "rgba(255,220,200,.3)"]], ray: "rgba(140,40,30,.7)", rw: 3, ax: 300, ay: 128, a0: 2.6, a1: 3.7, dots: 40, dc: "rgba(150,40,30,.7)", dr: 5 }), 0.32, 0.3, -0.62, 0, [-0.48, 0]),
    ];
    const fan = (g) => {
      g.moveTo(0, 128);
      g.lineTo(256, 0);
      g.bezierCurveTo(270, 90, 270, 170, 256, 256);
      g.closePath();
    };
    const fanT = finX(K, fan, {
      cs: [[0, "rgba(255,240,230,.88)"], [1, "rgba(255,225,210,.5)"]],
      ray: "rgba(120,30,25,.9)",
      rw: 4,
      n: 16,
      ax: -40,
      ay: 128,
      a0: -0.5,
      a1: 0.5,
      R: 320,
      post: 0,
      pre: (g) => {
        g.strokeStyle = "rgba(170,50,40,.55)";
        g.lineWidth = 7;
        for (let r = 60; r < 300; r += 34) g.beginPath(), g.arc(-40, 128, r, -0.6, 0.6), g.stroke();
      },
    });
    const EP_G = tube(K, [[0, 0, 0], [-0.03, 0.12, 0], [-0.07, 0.24, 0]], 0.006);
    const epM = matS(K, 0xffffff, "rascEpine", "#include <color_fragment>\nfloat b=step(0.5,fract(vS.y*28.0));vec3 c=mix(vec3(0.98,0.92,0.86),vec3(0.62,0.16,0.1),b);diffuseColor.rgb=pow(c,vec3(2.2));");
    const TENT_G = tube(K, [[0, 0, 0], [0.01, 0.04, 0], [0.03, 0.07, 0]], 0.006);
    return { P, BODY, bodyG, FINS, fanT, EP_G, epM, TENT_G };
  });
  E.rascasse = (K) => {
    const { T, V3, rnd, bump, food } = K, R = rascP(K), U = { ...UU(K), uW: { value: 0 } }, m = monter(K, R, U, "1.0,0.85,0.8");
    const g = m.g, eyes = [K.eye(1, 0.36, 0.07, 0.1), K.eye(-1, 0.36, 0.07, 0.1)];
    cercler(K, eyes, 0xc84a3a);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0xb05a50, 0.47, -0.04);
    [1, -1].forEach((sd) => {
      const tt = new T.Mesh(R.TENT_G, R.epM);
      tt.position.set(0.37, 0.12, sd * 0.06);
      g.add(tt);
    });
    const fans = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.18, -0.06, sd * 0.11);
      p.add(voile(K, R.fanT, 0.48, 0.42, -0.24));
      return { p, sd };
    });
    const eps = [];
    for (let i = 0; i < 11; i++) {
      const x = 0.24 - i * 0.042, p = pivot(K, g, x, 0.17 + 0.05 * Math.sin((i / 10) * Math.PI) - i * 0.002, 0);
      p.add(new T.Mesh(R.EP_G, R.epM));
      p.scale.setScalar(1 + 0.4 * Math.sin((i / 10) * Math.PI));
      eps.push(p);
    }
    const f = { g, U, eyes, spd: rnd(0.15, 0.18), emo: [0.2, 0.6], bouche: 0.36, avant: 0.5, bec: [0.48, -0.04, 0], ancH: 0.78 };
    K.hitOn(m.body, f);
    let t = 0, dan = 0, her = 0, rab = 0, rn = null, r0 = new V3(), ouv = 0.35;
    f.tap = () => ((her = 2.2), (f.pause = f.busy = 2.2), K.emote(f, "bang"));
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.3, 0.38, 0], 0.55);
    };
    f.vLire = () => (U.uW.value += 0.6);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 14, 24)) (dan = 5), (f.pause = f.busy = 5);
      /* repas : rabat le flocon avec ses éventails */
      if (f.mange && !rab && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(K.bouchePt(f, new V3())) < 0.65) {
            (rab = 1.2), (rn = n), (f.pause = 1.2), (f.cible = n), r0.copy(n.p);
            break;
          }
      nage(K, f, dt, 1.2, 0.6);
      U.uA.value *= 0.5;
      let o = 0.35 + 0.08 * Math.sin(t * 1.2), sw = 0.08 * Math.sin(t * 1.4), er = 0, bk = 0, pa = 0;
      if (dan > 0) (dan = Math.max(0, dan - dt)), (f.busy = dan), (o = 0.95), (sw = 0.3 * Math.sin(t * 2)), (bk = 0.15 * Math.sin(t * 1.3));
      if (her > 0) (her = Math.max(0, her - dt)), (o = 1), (er = bump(1 - her / 2.2, 0, 1)), (pa = -0.25 * er);
      if (rab > 0 && rn) {
        rab = Math.max(0, rab - dt);
        const q = 1 - rab / 1.2;
        o = q < 0.5 ? 1 : 1 - (q - 0.5) * 1.6;
        sw = q < 0.5 ? -0.4 * ease(q / 0.5) : 0.6 * ease((q - 0.5) / 0.5);
        if (!rn.eat) rn.p.lerpVectors(r0, K.bouchePt(f, new V3()), q < 0.5 ? 0.3 * ease(q / 0.5) : 0.3 + 0.7 * ease((q - 0.5) / 0.5));
      }
      if (f.vis) {
        const ph = f.vis.ph;
        o = ph === "dep" ? 0.1 : 1;
        if (ph === "toc") (er = 0.5), (pa = -0.15);
      }
      ouv += (o - ouv) * Math.min(1, dt * 3);
      fans.forEach(({ p, sd }) => {
        p.rotation.y = sd * (0.12 + 0.4 * ouv) + sw * 0.3;
        p.rotation.z = 0.3 + 0.55 * ouv + 0.1 * Math.sin(t * 1.6 + sd) - sw * 0.3;
        p.rotation.x = sd * 0.15;
      });
      eps.forEach((p, i) => (p.rotation.z = -0.15 + 0.5 * er + 0.04 * Math.sin(t * 1.5 + i * 0.5)));
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.5 + bk, f.yaw, f.pitch * 0.6 + pa);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.74, 0.78), 2, 1);
    return f;
  };

  /* =====================================================================================
     CHIRURGIEN BLEU — bleu roi, palette noire (bande de l'œil à la queue qui entoure une tache bleue),
     queue jaune bordée de noir, pectorales à bout jaune. Nage vive, en zigzag.
     Repos : se couche sur le flanc et fait le mort. Toucher : zigzag éclair puis tourbillon. Repas : picore
     en petits coups très rapides. Visite : arrive en zigzag, toc toc toc rapide ; queue qui frétille par
     mot ; repart en flèche.
     ===================================================================================== */
  const chirP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.45)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.3,0.56,1.0),vec3(0.12,0.3,0.92),smoothstep(0.25,0.8,ht));
float e1=length(vec2((vP.x+0.05)/0.42,(vP.y-0.045)/0.17)),e2=length(vec2((vP.x+0.1)/0.24,(vP.y-0.06)/0.075));
float nr=smoothstep(1.02,0.96,e1)*smoothstep(0.94,1.0,e2);
float eye=(1.0-smoothstep(0.012,0.03,abs(vP.y-0.06-0.1*(vP.x-0.3))))*smoothstep(0.18,0.22,vP.x)*(1.0-smoothstep(0.36,0.4,vP.x));
float tl=smoothstep(-0.36,-0.42,vP.x)*(1.0-smoothstep(0.05,0.11,abs(vP.y-0.0)));
c=mix(c,vec3(0.03,0.04,0.09),clamp(nr+eye+tl,0.0,1.0)*0.95);
c=mix(c,vec3(1.0,0.86,0.2),smoothstep(-0.44,-0.47,vP.x)*(1.0-smoothstep(0.04,0.06,abs(vP.y))));
c+=0.14*(1.0-irs)*vec3(0.6,0.8,1.0);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.5, 0.0, 0.3, 1.7, 1.6];
    const bodyG = P.bodyGeo(...G, 0.45, 64, 28), prof = P.profil(...G);
    const pal = ["rgba(40,90,230,.9)", "rgba(20,40,120,.6)", "rgba(10,10,30,.85)"];
    const palQ = ["rgba(255,220,60,.95)", "rgba(240,190,30,.7)", "rgba(10,10,30,.9)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.66, 0.1, -0.06, 0], anal: [0.46, 0.09, -0.14, 0] }),
      ...nageoires(K, P, { pal: palQ, queue: [0.3, 0.42, -0.48], pec: [0.16, 0.08, 0.24, -0.06, 0.1] }),
    ];
    return { P, BODY, bodyG, FINS };
  });
  E.chirurgien = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = chirP(K), U = UU(K), m = monter(K, R, U, "0.75,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.36, 0.06, 0.1), K.eye(-1, 0.36, 0.06, 0.1)];
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0x2a3a8a, 0.49, -0.03);
    const f = { g, U, eyes, spd: rnd(0.38, 0.44), emo: [0.3, 0.75], bouche: 0.34, avant: 0.5, bec: [0.5, -0.03, 0], ancH: 0.66, vVit: 1.6 };
    K.hitOn(m.body, f);
    let t = 0, mort = 0, p0 = new V3(), zz = 0, pk = 0, frt = 0;
    f.tap = () => ((zz = 1.8), (f.pause = f.busy = 1.8));
    f.repas = () => (pk = 0.5);
    f.vTocD = 1.4;
    f.vToc = (q, v) => {
      const b = [0.15, 0.4, 0.65].reduce((a, c) => a + bump(q, c - 0.1, c + 0.1), 0);
      v.dz = 0.06 * b;
      [0.15, 0.4, 0.65].forEach((c, i) => !v["o" + i] && q > c && ((v["o" + i] = 1), K.onde(f, [0.5, -0.03, 0], 0.45)));
    };
    f.vLire = () => (frt = 1);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 16, 26)) (mort = 5), (f.pause = f.busy = 5), p0.copy(f.pos);
      const dy = nage(K, f, dt, 3, 1.1);
      let bk = f.bank, yw = 0.1 * Math.sin(t * 7) * Math.min(1, f.vel.length() * 3), oy = 0;
      if (mort > 0) {
        /* fait le mort : couché sur le flanc, il coule doucement puis repart d'un coup */
        mort = Math.max(0, mort - dt);
        f.busy = mort;
        const q = 1 - mort / 5;
        bk = (Math.PI / 2) * Math.min(1, q / 0.12, (1 - q) / 0.06);
        f.pos.y = p0.y - 0.35 * Math.min(1, q / 0.9) * (q < 0.94 ? 1 : (1 - q) / 0.06);
        yw = 0;
        if (q > 0.94) f.wig = 1;
      }
      if (zz > 0) {
        zz = Math.max(0, zz - dt);
        const q = 1 - zz / 1.8;
        yw = q < 0.55 ? 0.7 * Math.sin(q * 40) : TAU * ease((q - 0.55) / 0.45);
        oy = q < 0.55 ? 0.08 * Math.sin(q * 20) : 0;
      }
      if (pk > 0) pk = Math.max(0, pk - dt);
      frt = Math.max(0, frt - dt * 2);
      if (f.vis && f.vis.ph === "arr") yw = 0.5 * Math.sin(t * 10);
      U.uA.value += frt * 0.35;
      const pj = pk > 0 ? 0.06 * Math.abs(Math.sin((1 - pk / 0.5) * Math.PI * 4)) : 0;
      f.g.position.copy(f.pos);
      f.g.position.x += Math.cos(f.yaw) * pj;
      f.g.position.z -= Math.sin(f.yaw) * pj;
      f.g.position.y += oy;
      f.g.rotation.set(bk, f.yaw + yw, f.pitch);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.66, 0.7), 1.6, 0.9);
    return f;
  };

  /* =====================================================================================
     GRAMMA ROYAL — moitié avant violet magenta, moitié arrière jaune, trait noir qui traverse l'œil,
     tache noire à l'avant de la dorsale. Nage souvent la tête en bas (le ventre tourné vers un rocher).
     Repos : se retourne la tête en bas et flotte. Toucher : file se cacher au fond puis ressort timidement.
     Repas : attrape le flocon à l'envers. Visite : arrive la tête en bas et se redresse pour toquer ;
     s'incline d'un côté à l'autre par mot ; repart à l'envers.
     ===================================================================================== */
  const grammaP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.5)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
float m=smoothstep(-0.06,0.02,vP.x+0.12*vP.y);
vec3 c=mix(vec3(1.0,0.82,0.12),vec3(0.72,0.18,0.72),m);
c=mix(c,c*1.15,(1.0-smoothstep(0.2,0.45,ht))*0.3);
c=mix(c,vec3(0.06,0.04,0.08),(1.0-smoothstep(0.006,0.014,abs(vP.y-0.04-0.35*(vP.x-0.36))))*smoothstep(0.3,0.33,vP.x)*0.9);
c+=0.14*(1.0-irs)*vec3(1.0,0.7,1.0);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.5, 0.02, 0.24, 1.7, 1.5];
    const bodyG = P.bodyGeo(...G, 0.5, 64, 26), prof = P.profil(...G);
    const palV = ["rgba(200,70,210,.88)", "rgba(140,40,160,.5)", "rgba(255,200,255,.5)"];
    const palJ = ["rgba(255,215,60,.9)", "rgba(240,180,30,.55)", "rgba(255,245,200,.5)"];
    const dorsV = finX(K, (g) => (g.moveTo(256, 256), g.lineTo(0, 256), g.bezierCurveTo(10, 120, 80, 60, 256, 40)), { cs: [[0, "rgba(200,70,210,.9)"], [1, "rgba(150,40,170,.6)"]], ray: "rgba(255,200,255,.4)", ax: 128, ay: 400, a0: -2.2, a1: -1.0, pre: (g) => ((g.fillStyle = "rgba(10,5,15,.95)"), g.beginPath(), g.arc(70, 170, 46, 0, 7), g.fill()) });
    const FINS = [
      { tex: dorsV, geo: P.finCorps(prof, -0.02, 0.24, (u) => 0.12 + 0.02 * u, 0), b: [0, 0], v: 1 },
      ...nageoires(K, P, { pal: palJ, prof, queue: [0.3, 0.36, -0.48], dors: [0.32, 0.13, -0.18, 0], anal: [0.3, 0.12, -0.2, 0] }),
      ...nageoires(K, P, { pal: palV, pec: [0.15, 0.08, 0.24, -0.06, 0.1] }),
    ];
    return { P, BODY, bodyG, FINS };
  });
  E.gramma = (K) => {
    const { T, V3, rnd, bump, B } = K, R = grammaP(K), U = UU(K), m = monter(K, R, U, "1.0,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.36, 0.04, 0.08), K.eye(-1, 0.36, 0.04, 0.08)];
    cercler(K, eyes, 0xffd040);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0xa03090, 0.49, -0.02);
    const f = { g, U, eyes, spd: rnd(0.26, 0.3), emo: [0.25, 0.7], bouche: 0.3, avant: 0.5, bec: [0.5, -0.02, 0], ancH: 0.66 };
    K.hitOn(m.body, f);
    let t = 0, env = 0, flot = 0, cache = 0, c0 = new V3(), cz = new V3(), inc = 0, incS = 1, rv = 1;
    f.tap = () => ((cache = 3.4), (f.pause = f.busy = 3.4), c0.copy(f.pos), cz.set(f.pos.x * 0.7, B.y0 - 0.1, solZ(K)));
    f.vTour = (q) => (rv = 1 - ease(q));
    f.vLire = () => ((incS = -incS), (inc = 0.3 * incS));
    f.vAdieu = (q) => (rv = ease(q));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (flot = 5), (f.pause = f.busy = 5);
      nage(K, f, dt, 2, 0.9);
      let want = f.mange ? 1 : 0, oy = 0;
      if (flot > 0) (flot = Math.max(0, flot - dt)), (f.busy = flot), (want = flot > 0.6 ? 1 : 0), (oy = 0.04 * Math.sin(t * 1.5));
      if (cache > 0) {
        /* file se cacher au fond, puis ressort timidement */
        cache = Math.max(0, cache - dt);
        const q = 1 - cache / 3.4;
        if (q < 0.25) f.pos.lerpVectors(c0, cz, ease(q / 0.25));
        else if (q > 0.6) f.pos.lerpVectors(cz, c0, ease((q - 0.6) / 0.4));
        if (q > 0.45 && q < 0.6) f.pos.x = cz.x + 0.06 * Math.sin((q - 0.45) * 40);
      }
      if (f.vis) want = rv;
      env += (want - env) * Math.min(1, dt * (f.vis ? 20 : 3));
      inc *= Math.exp(-dt * 1.5);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank + Math.PI * env + inc, f.yaw, f.pitch * (1 - 2 * env));
      K.blinkUpd(f, dt, 0.95);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.5, 0.54), 1.2, 0.7);
    return f;
  };
  /* ---------- lot 11 : poisson-papillon, poisson volant, pieuvre, lamantin, bébé requin-baleine ---------- */

  /* =====================================================================================
     POISSON-PAPILLON — un couple : disques jaune vif, museau pointu, bande noire sur l'œil, faux œil noir
     cerclé de blanc sur l'arrière, nageoires bordées de noir et de bleu. Nage par petits coups, à deux.
     Repos : le couple danse en miroir. Toucher : montre son faux œil, qui clignote. Repas : pince le flocon
     du bout du museau. Visite : le couple arrive ensemble, toc du museau ; les deux se répondent un mot sur
     deux ; repartent côte à côte.
     ===================================================================================== */
  const papP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.38)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.93,0.35),vec3(1.0,0.8,0.08),smoothstep(0.3,0.85,ht));
c=mix(c,vec3(1.0,0.98,0.9),smoothstep(0.24,0.34,vP.x)*0.6);
float bo=(1.0-smoothstep(0.02,0.032,abs(vP.x-0.3+0.15*vP.y)));c=mix(c,vec3(0.05,0.05,0.07),bo*0.95);
float oc=length(vec2((vP.x+0.24)/0.07,(vP.y-0.1)/0.07));
c=mix(c,vec3(1.0,1.0,1.0),(1.0-smoothstep(1.0,1.2,oc))*0.9);c=mix(c,vec3(0.04,0.04,0.06)+uL*vec3(0.9,0.8,0.3),1.0-smoothstep(0.75,0.9,oc));
float ln=sin((vP.x*0.7+vP.y)*60.0);c*=1.0-0.06*smoothstep(0.7,1.0,ln)*smoothstep(-0.3,0.2,vP.x);
c+=0.12*(1.0-irs)*vec3(1.0,0.95,0.7);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.4, 0.48, 0.0, 0.33, 1.7, 1.5];
    const bodyG = deform(P.bodyGeo(...G, 0.38, 64, 30), (x, y, z) => [x, y * (1 - 0.72 * Math.min(1, Math.max(0, (x - 0.28) / 0.18))), z]);
    const prof = P.profil(...G);
    const pal = ["rgba(255,225,60,.92)", "rgba(240,190,30,.6)", "rgba(20,20,40,.85)"];
    const FINS = nageoires(K, P, { pal, prof, queue: [0.22, 0.3, -0.38], dors: [0.56, 0.12, -0.08, 0], dorsH: (u) => 0.1 + 0.05 * Math.sin(u * 3), anal: [0.44, 0.12, -0.12, 0], pec: [0.12, 0.07, 0.18, -0.05, 0.08] });
    return { P, BODY, bodyG, FINS };
  });
  E.papillon = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = papP(K), N = 2;
    const g = new T.Group();
    g.rotation.order = "YZX";
    const f = { g, spd: rnd(0.26, 0.3), emo: [0.3, 0.6], bouche: 0.28, avant: 0.5, ancH: 0.7, bec: [0.5, -0.02, 0], bpos: 1, mord: 0.2 };
    const fish = [], eyes = [];
    for (let i = 0; i < N; i++) {
      const U = UU(K), m = monter(K, R, U);
      m.g.matrixAutoUpdate = !1;
      g.add(m.g);
      const ey = [K.eye(1, 0.3, 0.06, 0.06), K.eye(-1, 0.3, 0.06, 0.06)];
      ey.forEach((e) => (m.g.add(e.g), eyes.push(e)));
      K.hitOn(m.body, f);
      fish.push({ g: m.g, U, pos: new V3(), yaw: 0, pitch: 0, bank: 0, lum: 0, pj: 0 });
    }
    f.U = fish[0].U;
    f.eyes = eyes;
    let t = 0, dan = 0, cc = new V3(), mon = 0, pk = 0, rep = 0, mw = new T.Matrix4(), eu = new T.Euler(0, 0, 0, "YZX"), qu = new T.Quaternion(), sv = new V3(), tmp = new V3();
    const turnTo = (F, ty, dt, rate) => {
      const d = Math.atan2(Math.sin(ty - F.yaw), Math.cos(ty - F.yaw));
      F.yaw += T.MathUtils.clamp(d, -rate * dt, rate * dt);
    };
    f.tap = () => ((mon = 2.4), (f.pause = f.busy = 2.4));
    f.repas = () => ((pk = 0.35), (fish[0].pj = 1));
    f.vLire = (k) => ((rep = k % 2), (fish[k % 2].lum = 1));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 14, 22)) (dan = 5), (f.pause = f.busy = 5), cc.copy(f.pos);
      const dy = K.act(f, dt, 2.2), v = f.vel.length(), A = fish[0], Bf = fish[1], vis = f.vis;
      const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw);
      /* nage par petits coups */
      const coup = 1 + 0.6 * Math.max(0, Math.sin(t * 5));
      if (dan > 0) {
        /* danse en miroir autour d'un point */
        dan = Math.max(0, dan - dt);
        f.busy = dan;
        const a = t * 1.6;
        A.pos.lerp(tmp.set(cc.x + Math.cos(a) * 0.22, cc.y + 0.08 * Math.sin(a * 2), cc.z + Math.sin(a) * 0.22), 1 - Math.exp(-dt * 4));
        turnTo(A, Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI, dt, 5);
        Bf.pos.lerp(tmp.set(cc.x - Math.cos(a) * 0.22, cc.y + 0.08 * Math.sin(a * 2), cc.z - Math.sin(a) * 0.22), 1 - Math.exp(-dt * 4));
        turnTo(Bf, Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI, dt, 5);
        f.pos.copy(A.pos);
        f.yaw = A.yaw;
      } else {
        A.pos.copy(f.pos);
        A.yaw = f.yaw;
        const side = vis && vis.ph !== "arr" && vis.ph !== "dep" ? [0.05, 0.02, 0] : [-0.12, 0.04, 0.28];
        if (vis && vis.ph !== "arr" && vis.ph !== "dep") tmp.set(f.pos.x + 0.34, f.pos.y + 0.02, f.pos.z - 0.05);
        else tmp.set(f.pos.x + side[0] * cy + side[2] * sy, f.pos.y + side[1], f.pos.z - side[0] * sy + side[2] * cy);
        Bf.pos.lerp(tmp, 1 - Math.exp(-dt * 3));
        turnTo(Bf, f.yaw, dt, 4);
      }
      A.pitch = f.pitch;
      A.bank = f.bank;
      Bf.pitch = A.pitch * 0.8;
      g.position.copy(f.pos);
      g.rotation.set(f.bank, f.yaw, f.pitch);
      g.updateMatrix();
      const gi = g.matrix.clone().invert();
      if (mon > 0) mon = Math.max(0, mon - dt);
      if (pk > 0) pk = Math.max(0, pk - dt);
      fish.forEach((F, i) => {
        /* montre son faux œil : se tourne la queue vers nous */
        const mo = mon > 0 ? bump(1 - mon / 2.4, 0, 1) : 0;
        F.lum = Math.max(F.lum - dt * 1.5, mo * (0.5 + 0.5 * Math.sin(t * 10)));
        F.pj = Math.max(0, F.pj - dt * 3);
        const fy = F.yaw + mo * (Math.PI / 2 - 0.3) * (i ? -1 : 1);
        qu.setFromEuler(eu.set(F.bank, fy, F.pitch, "YZX"));
        sv.set(Math.cos(F.yaw) * 0.08 * Math.sin(F.pj * Math.PI), 0, -Math.sin(F.yaw) * 0.08 * Math.sin(F.pj * Math.PI));
        mw.compose(tmp.copy(F.pos).add(sv), qu, sv.setScalar(f.sc));
        F.g.matrix.multiplyMatrices(gi, mw);
        F.U.uT.value += dt * (3 + v * 5 * coup + i * 0.1);
        F.U.uA.value = 0.05 + v * 0.04 + (i ? 0 : Math.min(0.08, Math.abs(dy) * 0.3));
        F.U.uL.value = F.lum;
      });
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.56, 0.6), 2, 1.2);
    fish.forEach((F, j) => F.pos.set(f.pos.x - j * 0.12, f.pos.y, f.pos.z + j * 0.28));
    return f;
  };

  /* =====================================================================================
     POISSON VOLANT — fuseau au dos bleu nuit et ventre argent, immenses pectorales translucides en ailes
     (et pelviennes en petites ailes), queue fourchue au lobe inférieur plus long. Rapide sous la surface.
     Repos : plane près de la surface et déploie lentement ses ailes. Toucher : s'élance hors de l'eau,
     plane, replonge en éclaboussant. Repas : saute et attrape le flocon au vol. Visite : arrive en vol plané,
     toc du museau ; ailes qui s'ouvrent un peu par mot ; s'élance en planant.
     ===================================================================================== */
  const volantP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.7)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.92,0.95,0.98),vec3(0.1,0.22,0.5),smoothstep(0.5,0.66,ht));
c=mix(c,vec3(0.06,0.12,0.3),smoothstep(0.8,0.95,ht));
c+=0.3*pow(1.0-irs,1.6)*vec3(0.7,0.85,1.0)*(1.0-smoothstep(0.45,0.6,ht));
c+=vec3(0.5,0.7,1.0)*0.12*step(0.93,h3(floor(vP*60.0)))*smoothstep(0.55,0.7,ht);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.6, 0.5, 0.0, 0.17, 1.5, 1.6];
    const bodyG = P.bodyGeo(...G, 0.7, 64, 24), prof = P.profil(...G);
    const pal = ["rgba(200,225,255,.7)", "rgba(140,170,230,.35)", "rgba(40,70,140,.6)"];
    const fourche = (g) => {
      g.moveTo(256, 100);
      g.lineTo(0, 10);
      g.bezierCurveTo(60, 70, 110, 110, 150, 128);
      g.bezierCurveTo(90, 170, 30, 230, -40, 256);
      g.lineTo(256, 160);
    };
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.16, 0.07, -0.42, 0], anal: [0.14, 0.06, -0.42, 0] }),
      FP(K, finX(K, fourche, { cs: [[0, "rgba(120,160,230,.9)"], [1, "rgba(60,100,180,.6)"]], ray: "rgba(220,235,255,.5)", rw: 2, ax: 300, ay: 128, a0: 2.5, a1: 3.8 }), 0.34, 0.36, -0.74, -0.02, [-0.6, 0]),
    ];
    const aile = (g) => {
      g.moveTo(0, 128);
      g.bezierCurveTo(40, 30, 160, 10, 256, 60);
      g.bezierCurveTo(240, 130, 200, 200, 120, 220);
      g.closePath();
    };
    const ailT = finX(K, aile, { cs: [[0, "rgba(215,235,255,.72)"], [1, "rgba(170,200,250,.35)"]], ray: "rgba(40,70,130,.55)", rw: 2.5, n: 14, ax: -30, ay: 128, a0: -0.65, a1: 0.75, edge: "rgba(255,255,255,.4)", ew: 5 });
    return { P, BODY, bodyG, FINS, ailT };
  });
  E.volant = (K) => {
    const { T, V3, rnd, bump, B, food } = K, R = volantP(K), U = UU(K), m = monter(K, R, U, "0.8,0.9,1.0"), PT = PLANCTON_T(K);
    const g = m.g, eyes = [K.eye(1, 0.37, 0.03, 0.08), K.eye(-1, 0.37, 0.03, 0.08)];
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0x40507a, 0.5, -0.01);
    const ails = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.22, 0.02, sd * 0.07);
      p.add(voile(K, R.ailT, 0.58, 0.32, -0.29));
      return { p, sd };
    });
    const pelv = [1, -1].map((sd) => {
      const p = pivot(K, g, -0.12, -0.08, sd * 0.05);
      p.add(voile(K, R.ailT, 0.24, 0.12, -0.12));
      return { p, sd };
    });
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.4, 0.46), emo: [0.2, 0.6], bouche: 0.32, avant: 0.5, bec: [0.5, -0.01, 0], ancH: 0.6, vVit: 1.5 };
    K.hitOn(m.body, f);
    f.dispose = () => vol.vider();
    let t = 0, pla = 0, envol = 0, ev0 = new V3(), sp = 0, saut = 0, sn = null, s0 = new V3(), op = 0.15, mot = 0, vdep = 0;
    const gicle = (p, n) => {
      for (let i = 0; i < n; i++) vol.add(PT, p, new V3(rnd(-0.3, 0.3), rnd(0.3, 0.8), rnd(-0.3, 0.3)), 0.05, rnd(0.4, 0.7));
    };
    f.tap = () => ((envol = 2.6), (f.pause = f.busy = 2.6), ev0.copy(f.pos), (sp = 0));
    f.vLire = () => (mot = 1);
    f.vAdieu = (q, v) => ((vdep = q), (v.dy = 1.2 * ease(q)));
    f.update = (dt) => {
      t += dt;
      if (!envol && !saut) surf(K, f, -0.2);
      if (K.sigPret(f, dt, 12, 20)) (pla = 4.5), (f.busy = 4.5);
      /* repas : saute et attrape le flocon au vol */
      if (f.mange && !saut && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(f.pos) < 0.9) {
            (saut = 0.9), (sn = n), (f.pause = 0.9), (f.cible = n), s0.copy(f.pos);
            break;
          }
      nage(K, f, dt, 2.2, 1.2);
      let o = 0.15, oy = 0, pa = f.pitch * 0.8, ox = 0;
      if (pla > 0) (pla = Math.max(0, pla - dt)), (f.busy = pla), (o = 0.15 + 0.85 * bump(1 - pla / 4.5, 0, 1)), (f.vel.multiplyScalar(Math.exp(-dt * 1.5)));
      if (envol > 0) {
        /* s'élance hors de l'eau et plane au-dessus de la surface */
        envol = Math.max(0, envol - dt);
        const q = 1 - envol / 2.6, cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), d = 1.6 * q;
        f.pos.set(ev0.x + cy * d, ev0.y + 1.1 * Math.sin(Math.PI * Math.min(1, q * 1.15)), ev0.z - sy * d);
        o = q < 0.15 ? q / 0.15 : q > 0.85 ? (1 - q) / 0.15 : 1;
        pa = q < 0.2 ? 0.5 : q > 0.8 ? -0.6 : 0.05 * Math.sin(t * 3);
        if (q > 0.12 && sp < 1) (sp = 1), gicle(new V3(f.pos.x, B.y1 + 0.35, f.pos.z), 10), ding(560);
        if (q > 0.86 && sp < 2) (sp = 2), gicle(new V3(f.pos.x, B.y1 + 0.35, f.pos.z), 14), ding(420);
      }
      if (saut > 0 && sn) {
        saut = Math.max(0, saut - dt);
        const q = 1 - saut / 0.9;
        oy = 0.45 * Math.sin(Math.PI * q);
        o = 0.4 + 0.6 * Math.sin(Math.PI * q);
        pa = 0.7 * (1 - 2 * q);
        if (!sn.eat && q > 0.4) sn.p.lerp(K.bouchePt(f, new V3()), Math.min(1, dt * 10));
      }
      if (f.vis) {
        const ph = f.vis.ph;
        mot = Math.max(0, mot - dt * 2);
        o = ph === "arr" ? 1 : ph === "dep" ? 0.4 + 0.6 * vdep : 0.25 + 0.4 * mot;
      } else vdep = 0;
      op += (o - op) * Math.min(1, dt * 5);
      ails.forEach(({ p, sd }) => ((p.rotation.y = sd * (0.12 + 1.25 * op)), (p.rotation.x = sd * (0.15 + 0.1 * Math.sin(t * 2)))));
      pelv.forEach(({ p, sd }) => ((p.rotation.y = sd * (0.1 + 0.9 * op)), (p.rotation.x = sd * 0.5)));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank, f.yaw, pa);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.62, 0.66), 1.6, 0.6);
    f.pos.y = B.y1 - 0.2;
    return f;
  };

  /* =====================================================================================
     PIEUVRE — manteau souple orange rouge à papilles, grands yeux aux pupilles en fente, 8 bras qui
     s'effilent, ventouses claires sur la face intérieure. Nage par jets, bras en traîne.
     Repos : change de couleur et de texture pour imiter le sable. Toucher : nuage d'encre et fuite à
     réaction. Repas : un bras s'enroule autour du flocon et le passe jusqu'à la bouche. Visite : se colle
     à la vitre, ventouses visibles, toc d'un bras ; les bras ondulent par mot ; repart en jet.
     ===================================================================================== */
  const pieuvreP = memo((K) => {
    const { T } = K;
    const PEAU = `
vec3 c=mix(vec3(0.95,0.42,0.26),vec3(0.72,0.18,0.12),smoothstep(-0.05,0.15,vS.y+0.4*vS.x*0.0));
float pa=fbm(vS*38.0),bo=smoothstep(0.62,0.75,vn(vS*55.0));c*=0.82+0.3*pa;c=mix(c,c*1.25+vec3(0.08,0.04,0.0),bo*0.6);
vec3 sab=vec3(0.78,0.7,0.54)*(0.75+0.4*fbm(vS*30.0))+vec3(0.12,0.1,0.06)*step(0.7,vn(vS*70.0));
c=mix(c,sab,uCam);`;
    const U = { uT: { value: 0 }, uCam: { value: 0 }, uPf: { value: 0 } };
    const manM = matS(K, 0xffffff, "pieuvreManteau", "#include <color_fragment>" + PEAU + "\ndiffuseColor.rgb=pow(c,vec3(2.2));", U, "transformed*=1.0+uPf*0.12*(0.5-0.5*cos(position.x*6.0));", "1.0,0.8,0.7", "0.45");
    const MAN_G = sph(K, 0.27, 0.2, 0.21, 0.16, 0.05, 0, 40, 26);
    const BRAS_G = new T.CylinderGeometry(0.008, 0.038, 0.62, 10, 30, !0).translate(0, 0.31, 0).rotateZ(Math.PI / 2);
    const bras = [];
    for (let i = 0; i < 8; i++) {
      const Ub = { uT: U.uT, uCam: U.uCam, uPh: { value: i * 0.8 }, uCu: { value: 0 }, uWv: { value: 1 } };
      bras.push({
        U: Ub,
        m: matS(
          K,
          0xffffff,
          "pieuvreBras",
          "#include <color_fragment>" + PEAU + `
float s=-vS.x/0.62;float ve=step(vS.y,-0.004)*(1.0-smoothstep(0.35,0.5,abs(fract(s*34.0)-0.5)*2.0+0.0))*(1.0-smoothstep(0.01,0.02,abs(vS.z)));
c=mix(c,vec3(1.0,0.88,0.82)*(1.0-0.4*uCam),ve*0.9);
c=mix(c,vec3(1.0,0.75,0.65),step(vS.y,-0.004)*0.25);
diffuseColor.rgb=pow(c,vec3(2.2));`,
          Ub,
          `float s=clamp(-position.x/0.62,0.0,1.0);
transformed.y+=uWv*sin(uT*2.2-s*5.0+uPh)*s*0.07;transformed.z+=uWv*cos(uT*1.7-s*4.0+uPh)*s*0.04;
float a=uCu*s*s*3.2;float cx=transformed.x,cyv=transformed.y;transformed.x=cx*cos(a)-cyv*sin(a);transformed.y=cx*sin(a)+cyv*cos(a);`,
          "1.0,0.8,0.7",
          "0.4",
        ),
      });
    }
    const ENCRE_T = K.tex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      r.addColorStop(0, "rgba(20,12,24,.85)");
      r.addColorStop(0.6, "rgba(30,20,34,.45)");
      r.addColorStop(1, "rgba(30,20,34,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
    });
    return { U, manM, MAN_G, BRAS_G, bras, ENCRE_T };
  });
  E.pieuvre = (K) => {
    const { T, V3, rnd, TAU, bump, food } = K, R = pieuvreP(K), U = R.U;
    const g = new T.Group();
    g.rotation.order = "YZX";
    const man = new T.Mesh(R.MAN_G, R.manM);
    g.add(man);
    const bras = R.bras.map((b, i) => {
      const th = (i / 8) * TAU + 0.2, p = pivot(K, g, -0.04, 0.0, 0);
      p.position.set(-0.04, Math.cos(th) * 0.06, Math.sin(th) * 0.06);
      p.rotation.order = "XZY";
      p.rotation.x = th;
      p.add(new T.Mesh(R.BRAS_G, b.m));
      return { p, U: b.U, th };
    });
    const eyes = [K.eye(1, 0.08, 0.1, 0.15), K.eye(-1, 0.08, 0.1, 0.15)];
    cercler(K, eyes, 0xffc040);
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const f = { g, U: { uT: U.uT, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.2, 0.24), emo: [0.25, 0.75], bouche: 0.45, avant: 0.4, bec: [-0.1, 0, 0], gueule: [-0.06, 0, 0], prise: [-0.3, 0, 0], mord: 0.18, ancH: 0.7 };
    K.hitOn(man, f);
    f.dispose = () => vol.vider();
    let t = 0, cam = 0, enc = 0, e0 = new V3(), att = 0, an = null, a0 = new V3(), ai = 0, vv = 0, tocA = 0, mot = 0, sp = 0.7, jet = 0;
    f.tap = () => {
      (enc = 1.8), (f.busy = f.pause = 1.8), e0.copy(f.pos);
      for (let i = 0; i < 9; i++) vol.add(R.ENCRE_T, f.g.localToWorld(new V3(-0.15, 0, 0)), new V3(rnd(-0.25, 0.25), rnd(-0.15, 0.25), rnd(-0.25, 0.25)), rnd(0.3, 0.5), rnd(2, 3));
      ding(180);
    };
    f.vTour = (q) => (vv = ease(q));
    f.vToc = (q, v) => {
      tocA = bump(q, 0.15, 0.75);
      v.dz = 0.1 * tocA;
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [-0.55, 0.0, 0.25], 0.6);
    };
    f.vLire = () => (mot = 1);
    f.vAdieu = (q, v) => ((vv = 1 - ease(Math.min(1, q * 2))), (jet = q));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 16, 26)) (cam = 5.5), (f.pause = f.busy = 5.5);
      /* repas : un bras s'enroule autour du flocon et le passe jusqu'à la bouche */
      if (f.mange && !att && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(f.pos) < 0.75 * f.sc + 0.2) {
            (att = 1.4), (an = n), (f.pause = 1.4), (f.cible = n), a0.copy(n.p);
            const l = f.g.worldToLocal(n.p.clone());
            ai = Math.round(((Math.atan2(l.z, l.y) - 0.2 + TAU) % TAU) / (TAU / 8)) % 8;
            break;
          }
      K.act(f, dt, 1.6);
      const v = f.vel.length();
      /* nage par jets : le manteau se contracte, les bras suivent */
      const pul = Math.max(0, Math.sin(t * 2.4));
      U.uT.value += dt * (1 + v * 2);
      U.uPf.value = 0.5 * pul * Math.min(1, v * 3);
      let spr = 0.55 + 0.35 * Math.max(0, 1 - v * 2.5) - 0.25 * pul * Math.min(1, v * 3), camT = 0, pa = f.pitch, yv = 0;
      if (cam > 0) (cam = Math.max(0, cam - dt)), (f.busy = cam), (camT = bump(1 - cam / 5.5, 0, 1)), (spr = 1.1);
      U.uCam.value += (camT - U.uCam.value) * Math.min(1, dt * 2);
      if (enc > 0) {
        enc = Math.max(0, enc - dt);
        const q = 1 - enc / 1.8, cy = Math.cos(f.yaw), sy = Math.sin(f.yaw);
        f.pos.set(e0.x + cy * 0.9 * ease(q), e0.y + 0.1 * Math.sin(q * 3), e0.z - sy * 0.9 * ease(q));
        spr = 0.1;
      }
      bras.forEach((b, i) => {
        let cu = 0, s = spr, wv = 1;
        if (att > 0 && i === ai) {
          const q = 1 - att / 1.4;
          cu = q < 0.35 ? 0 : 1.2 * ease(Math.min(1, (q - 0.35) / 0.4));
          s = q < 0.35 ? 1.4 : 1.4 - 1.0 * ease((q - 0.35) / 0.65);
        }
        if (f.vis) {
          s = 0.55 + 1.0 * vv + (i === 1 ? 0.5 * tocA : 0);
          wv = 0.6 + 1.4 * mot + (f.vis.ph === "dep" ? 0 : 0);
          if (f.vis.ph === "dep") s = 0.15;
        }
        b.p.rotation.z = -s;
        b.U.uCu.value += (cu - b.U.uCu.value) * Math.min(1, dt * 6);
        b.U.uWv.value = wv;
      });
      if (att > 0 && an) {
        att = Math.max(0, att - dt);
        const q = 1 - att / 1.4, mo = K.bouchePt(f, new V3());
        if (!an.eat && q > 0.35) an.p.lerpVectors(a0, mo, ease((q - 0.35) / 0.65));
      }
      mot = Math.max(0, mot - dt * 2);
      if (!f.vis) vv *= Math.exp(-dt * 3), (jet = 0);
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.6, f.yaw + Math.PI * vv, pa * 0.7 + 0.25 * (1 - vv) * Math.max(0, 1 - v * 3));
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(1.4, 1.45), 2.6, 1.6);
    return f;
  };

  /* =====================================================================================
     LAMANTIN — énorme, gris brun velouté, peau ridée où poussent quelques algues, queue ronde en pagaie,
     museau moustachu aux grosses lèvres mobiles, narines sur le dessus, petits yeux, nageoires à ongles.
     Très lent. Repos : broute au fond puis monte respirer à la surface. Toucher : roulade lente en tonneau.
     Repas : saisit le flocon avec ses lèvres, aidé de ses nageoires. Visite : fait un bisou à la vitre ;
     souffle des bulles par les narines entre les phrases ; se laisse couler en s'éloignant.
     ===================================================================================== */
  const lamP = memo((K) => {
    const { T } = K;
    const peau = matS(
      K,
      0xffffff,
      "lamantinPeau",
      `#include <color_fragment>
vec3 c=mix(vec3(0.6,0.58,0.55),vec3(0.42,0.4,0.38),smoothstep(-0.1,0.12,vS.y));
c*=0.88+0.18*fbm(vS*14.0);
c*=1.0-0.07*smoothstep(0.6,1.0,sin(vS.x*60.0+fbm(vS*10.0)*6.0));
c=mix(c,vec3(0.38,0.48,0.3),smoothstep(0.55,0.7,fbm(vS*9.0+3.0))*smoothstep(0.08,0.2,vS.y)*0.5);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "0.9,0.9,0.85",
      "0.4",
    );
    return {
      peau,
      PARTS: [sph(K, 0.52, 0.24, 0.27, -0.05, 0, 0, 44, 26), sph(K, 0.17, 0.15, 0.16, 0.44, 0.0, 0, 30, 20), sph(K, 0.09, 0.075, 0.115, 0.58, -0.04, 0, 24, 16)],
      LEV_G: sph(K, 0.06, 0.03, 0.09, 0, 0, 0, 20, 12),
      NAR_G: sph(K, 0.012, 0.006, 0.01, 0, 0, 0, 8, 6),
      NAG_G: sph(K, 0.12, 0.024, 0.055, 0.1, 0, 0, 18, 10),
      ONG_G: sph(K, 0.009, 0.006, 0.008, 0, 0, 0, 8, 6),
      QUE_G: deform(sph(K, 0.2, 0.03, 0.22, -0.18, 0, 0, 28, 10), (x, y, z) => [x, y, z * (0.75 + 0.25 * Math.min(1, -x / 0.3))]),
      POIL_G: tube(K, [[0, 0, 0], [0.02, 0, 0.01]], 0.0025),
      nM: toonM(K, 0x2a2622),
      oM: toonM(K, 0xe8dcc8),
      lM: toonM(K, 0x7a6e66),
    };
  });
  E.lamantin = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = lamP(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const parts = R.PARTS.map((geo) => {
      const me = new T.Mesh(geo, R.peau);
      g.add(me);
      return me;
    });
    const lev = new T.Mesh(R.LEV_G, R.lM);
    lev.position.set(0.6, -0.1, 0);
    g.add(lev);
    [1, -1].forEach((sd) => {
      const n = new T.Mesh(R.NAR_G, R.nM);
      n.position.set(0.63, 0.025, sd * 0.03);
      g.add(n);
      for (let i = 0; i < 7; i++) {
        const w = new T.Mesh(R.POIL_G, R.oM);
        w.position.set(0.6 + 0.04 * Math.cos(i), -0.06 + 0.012 * (i % 3), sd * (0.04 + i * 0.012));
        w.rotation.y = sd * (0.6 + i * 0.1);
        g.add(w);
      }
    });
    const nags = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.25, -0.13, sd * 0.2);
      p.rotation.y = -sd * 0.6;
      p.add(new T.Mesh(R.NAG_G, R.peau));
      [-0.02, 0, 0.02].forEach((dz) => {
        const o = new T.Mesh(R.ONG_G, R.oM);
        o.position.set(0.2, 0.01, dz);
        p.add(o);
      });
      return p;
    });
    const qp = pivot(K, g, -0.5, 0, 0);
    qp.add(new T.Mesh(R.QUE_G, R.peau));
    const eyes = [K.eye(1, 0.5, 0.06, 0.12), K.eye(-1, 0.5, 0.06, 0.12)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.11, 0.13), emo: [0.2, 0.7], bouche: 0.45, avant: 0.62, bec: [0.64, -0.08, 0], ancH: 0.62, mord: 0.2 };
    K.hitOn(parts[0], f);
    K.hitOn(parts[1], f);
    f.dispose = () => vol.vider();
    let t = 0, brt = 0, b0 = new V3(), bz = -4.8, bp = 0, rou = 0, mg = 0, bis = 0, sf = 0, dep = 0;
    const souffle = () => [0.03, -0.03].forEach((dz) => bulleV(K, vol, f.g.localToWorld(new V3(0.63, 0.04, dz)), 0.05, new V3(0, 0.35, 0)));
    f.tap = () => ((rou = 3), (f.pause = f.busy = 3));
    f.repas = () => ((mg = 1.2), (f.pause = 1.2));
    f.vToc = (q, v) => {
      bis = bump(q, 0.15, 0.85);
      v.dz = 0.12 * bis;
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.64, -0.08, 0], 0.6, "rgba(255,190,210,.9)"), K.emote(f, "heart");
    };
    f.vLire = (k) => {
      const s = f.vis.sp[k - 1];
      if (s && /[.,!?;:…]$/.test(s.textContent)) souffle();
    };
    f.vAdieu = (q, v) => ((dep = q), (v.dy = -0.6 * ease(q)));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 16, 26)) (brt = 9), (f.pause = f.busy = 9), b0.copy(f.pos), (bp = 0), (bz = solZ(K));
      K.act(f, dt, 0.8);
      const v = f.vel.length();
      f.U.uT.value += dt * (1 + v * 2);
      let lip = 0.3 + 0.2 * Math.sin(t * 1.3), pa = f.pitch * 0.6 + 0.04 * Math.sin(t * 1.2), rl = 0, nf = 0;
      qp.rotation.z = 0.22 * Math.sin(t * (1.2 + v * 4));
      if (brt > 0) {
        /* broute au fond, puis monte respirer à la surface */
        brt = Math.max(0, brt - dt);
        f.busy = brt;
        const q = 1 - brt / 9, yb = B.sy + 0.26 * f.sc, ys = B.y1 + 0.25;
        if (q < 0.55) (f.pos.y += (yb - f.pos.y) * Math.min(1, dt * 1.2)), (f.pos.z += (bz - f.pos.z) * Math.min(1, dt * 1.2)), (pa = -0.35 * Math.min(1, q / 0.15)), (lip = 0.5 + 0.5 * Math.sin(t * 7));
        else f.pos.y += (ys - f.pos.y) * Math.min(1, dt * 1.1), (pa = 0.4 * Math.min(1, (q - 0.55) / 0.15) * (q < 0.9 ? 1 : (1 - q) / 0.1));
        if (q > 0.84 && bp < 1) (bp = 1), souffle(), ding(260);
      }
      if (rou > 0) (rou = Math.max(0, rou - dt)), (rl = TAU * ease(1 - rou / 3));
      if (mg > 0) (mg = Math.max(0, mg - dt)), (lip = 0.5 + 0.5 * Math.sin(t * 14)), (nf = bump(1 - mg / 1.2, 0, 1));
      if (f.vis && f.vis.ph === "toc") lip = 1.4 * bis;
      lev.scale.set(1, 0.7 + 0.5 * lip, 1 - 0.25 * Math.max(0, lip - 1));
      lev.position.x = 0.6 + 0.02 * Math.max(0, lip - 0.8);
      nags.forEach((p, i) => ((p.rotation.z = -0.4 + 0.25 * Math.sin(t * 1.4 + i) + 0.6 * nf), (p.rotation.y = (i ? 1 : -1) * (0.6 - 0.5 * nf))));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.4 + rl, f.yaw, pa);
      K.blinkUpd(f, dt, 0.7);
      K.shadowUpd(f);
    };
    K.place(f, rnd(1.25, 1.3), 2.8, 1.4);
    return f;
  };

  /* =====================================================================================
     BÉBÉ REQUIN-BALEINE — bleu gris tacheté de blanc avec un fin quadrillage de lignes claires, ventre
     blanc, tête large et plate, grande bouche droite à l'avant, crêtes sur le dos, fentes branchiales,
     grande caudale en croissant. Lent, grands coups de queue.
     Repos : se tient à la verticale, bouche vers la surface. Toucher : ses pois s'illuminent en
     constellation. Repas : bouche grande ouverte, il filtre toute sa portion d'un coup. Visite : approche
     bouche ouverte souriante, toc du museau ; un pois s'allume par mot ; repart en balançant la queue.
     ===================================================================================== */
  const reqP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/1.15)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.94,0.95,0.96),vec3(0.24,0.36,0.48),smoothstep(0.36,0.5,ht));
c=mix(c,vec3(0.16,0.26,0.38),smoothstep(0.8,0.95,ht));
vec2 q=vec2(vP.x*15.0,kAng*5.5);vec2 qi=floor(q);vec2 qf=fract(q)-0.5;float hs=h3(vec3(qi,7.0));
float dot2=(1.0-smoothstep(0.1,0.17,length(qf+vec2(hs-0.5,0.0)*0.25)))*step(0.45,ht);
float ln=(1.0-smoothstep(0.02,0.05,abs(qf.y)))*step(0.5,ht)*step(vP.x,0.2)*0.5+(1.0-smoothstep(0.02,0.045,abs(qf.x)))*step(0.5,ht)*step(vP.x,0.2)*0.35;
float lit=step(hs,uC)*uL;
c=mix(c,vec3(0.93,0.96,1.0)*(1.0+2.0*lit),clamp(dot2+ln*0.6,0.0,1.0)*0.85);
float cr=0.0;for(int i=0;i<3;i++){float k=0.62+0.12*float(i);cr+=(1.0-smoothstep(0.004,0.012,abs(ht-k)))*smoothstep(-0.6,-0.2,vP.x)*(1.0-smoothstep(0.2,0.35,vP.x));}
c+=vec3(0.12,0.14,0.16)*cr;
float gil=0.0;for(int i=0;i<5;i++){gil+=1.0-smoothstep(0.003,0.008,abs(vP.x-0.2+float(i)*0.03));}c*=1.0-0.35*gil*smoothstep(0.32,0.42,ht)*(1.0-smoothstep(0.55,0.62,ht));
c+=0.1*(1.0-irs)*vec3(0.6,0.8,1.0);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.8, 0.52, -0.05, 0.24, 1.4, 1.5];
    const bodyG = deform(P.bodyGeo(...G, 1.15, 72, 30), (x, y, z) => [x, y < 0 ? y * 0.82 : y, z * (1 + 0.2 * Math.max(0, (x - 0.1) / 0.4))]);
    const prof = P.profil(...G);
    const pal = ["rgba(70,100,130,.95)", "rgba(40,65,90,.75)", "rgba(220,235,245,.5)"];
    const crois = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(150, 60, 40, 10, 0, 0);
      g.bezierCurveTo(70, 90, 80, 120, 70, 128);
      g.bezierCurveTo(80, 150, 70, 190, 20, 236);
      g.bezierCurveTo(90, 220, 170, 190, 256, 156);
    };
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.24, 0.2, -0.2, 0], dorsH: (u) => 0.22 * Math.sin(Math.PI * u * 0.85) + 0.01, pec: [0.3, 0.12, 0.12, -0.12, 0.2] }),
      { tex: P.finT(P.SH.dorsale, 210, 320, -2.6, -1.1, null, pal), geo: P.finCorps(prof, -0.62, -0.54, (u) => 0.06 * Math.sin(Math.PI * u) + 0.01, 0), b: [0, 0], v: 1 },
      FP(K, finX(K, crois, { cs: [[0, "rgba(70,100,130,.96)"], [1, "rgba(40,65,90,.85)"]], ray: "rgba(200,220,240,.25)", rw: 2, ax: 300, ay: 128, a0: 2.6, a1: 3.7, dots: 30, dc: "rgba(230,240,250,.7)", dr: 5 }), 0.42, 0.6, -0.98, 0.03, [-0.8, 0]),
    ];
    return { P, BODY, bodyG, FINS, BOU_G: sph(K, 0.03, 0.012, 0.14, 0, 0, 0, 20, 10) };
  });
  E.requinb = (K) => {
    const { T, V3, rnd, bump, food } = K, R = reqP(K), U = { ...UU(K), uC: { value: 0 } }, m = monter(K, R, U, "0.75,0.85,1.0");
    const g = m.g, eyes = [K.eye(1, 0.4, 0.0, 0.2), K.eye(-1, 0.4, 0.0, 0.2)];
    eyes.forEach((e) => g.add(e.g));
    const bo = new T.Mesh(R.BOU_G, toonM(K, 0x1a2230));
    bo.position.set(0.515, -0.045, 0);
    g.add(bo);
    const f = { g, U, eyes, spd: rnd(0.15, 0.18), emo: [0.25, 0.7], bouche: 0.4, avant: 0.56, bec: [0.53, -0.04, 0], ancH: 0.6, mord: 0.22 };
    K.hitOn(m.body, f);
    let t = 0, vert = 0, cons = 0, fil = 0, fl = [], ouv = 0, nl = 0, vdep = 0;
    f.tap = () => ((cons = 2.6), (f.busy = 2.6), (U.uC.value = 0));
    f.vLire = (k) => ((nl = k / Math.max(1, f.vis.sp.length)), (U.uC.value = nl));
    f.vAdieu = (q) => (vdep = q);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 16, 26)) (vert = 5), (f.pause = f.busy = 5);
      /* repas : bouche grande ouverte, il filtre toute sa portion d'un coup */
      if (f.mange && !fil && !f.vis) {
        const mo = K.bouchePt(f, new V3());
        if (food.some((n) => n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(mo) < 0.9)) {
          fil = 1.6;
          f.pause = 1.6;
          fl = food.filter((n) => !n.eat && K.aMoi(f, n) && n.p.distanceTo(mo) < 2.2).map((n) => ({ n, p0: n.p.clone() }));
          fl.forEach((o) => (o.n.wait = 0));
        }
      }
      const dy = nage(K, f, dt, 1.2, vert > 0 ? 0.3 : 0.75);
      U.uA.value = U.uA.value * 1.25 + (f.vis && f.vis.ph === "dep" ? 0.15 * vdep : 0);
      let o = 0.15 + 0.1 * Math.sin(t * 0.8), pa = f.pitch * 0.7;
      if (vert > 0) {
        vert = Math.max(0, vert - dt);
        f.busy = vert;
        const q = 1 - vert / 5;
        pa = 1.25 * Math.min(1, q / 0.2, (1 - q) / 0.2);
        o = 0.4 + 0.5 * Math.max(0, Math.sin(t * 2));
      }
      if (cons > 0) (cons = Math.max(0, cons - dt)), (U.uC.value = Math.min(1, (1 - cons / 2.6) * 1.6)), (U.uL.value = bump(1 - cons / 2.6, 0, 1));
      else U.uL.value = f.vis ? (f.vis.ph === "lire" || f.vis.ph === "dep" ? 0.8 : 0) : U.uL.value * 0.9;
      if (fil > 0) {
        fil = Math.max(0, fil - dt);
        const q = 1 - fil / 1.6, mo = K.bouchePt(f, new V3());
        o = 1;
        fl.forEach((x, i) => !x.n.eat && x.n.p.lerpVectors(x.p0, mo, ease(Math.min(1, Math.max(0, q * 1.4 - i * 0.04)))));
        if (fil <= 0) fl = [];
      }
      if (f.vis) o = f.vis.ph === "toc" || f.vis.ph === "arr" ? 0.7 : 0.35;
      ouv += (o - ouv) * Math.min(1, dt * 6);
      bo.scale.set(1, 1 + 3 * ouv, 1);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.6, f.yaw, pa);
      K.blinkUpd(f, dt, 0.6);
      K.shadowUpd(f);
    };
    K.place(f, rnd(1.65, 1.7), 3.8, 1.6);
    return f;
  };
  /* ---------- lot 12 : seiche et crustacés (d'après les vrais) ---------- */
  /* patte articulée de crustacé : hanche → genou → pointe (côté sd), dans un pivot */
  const patteG = memo((K) => {
    const o = {};
    [1, -1].forEach((sd) => (o[sd] = tube(K, [[0, 0, 0], [0.02, 0.07, sd * 0.11], [0.04, 0.02, sd * 0.2], [0.05, -0.1, sd * 0.26]], 0.017)));
    return o;
  });
  const pattes = (K, g, M, pos, s = 1) =>
    pos.map(([x, y, z, sd], i) => {
      const p = pivot(K, g, x, y, z);
      p.add(new K.T.Mesh(patteG(K)[sd], M));
      p.scale.setScalar(s);
      return { p, sd, ph: i * 1.7 + (sd > 0 ? 0 : Math.PI) };
    });
  const marcher = (L, t, k, rate = 9) =>
    L.forEach((l) => {
      const a = t * rate + l.ph;
      l.p.rotation.y = 0.35 * k * Math.sin(a);
      l.p.rotation.x = -l.sd * 0.25 * k * Math.max(0, Math.cos(a));
    });
  /* pince : paume + doigt mobile (ouvert 0..1) */
  const pince = (K, g, M, x, y, z, sd, s = 1) => {
    const { T } = K, bras = pivot(K, g, x, y, z);
    bras.add(new T.Mesh(tube(K, [[0, 0, 0], [0.06, 0.04, sd * 0.06], [0.13, 0.03, sd * 0.08]], 0.02 * s), M));
    const paume = new T.Mesh(sph(K, 0.07 * s, 0.045 * s, 0.05 * s, 0, 0, 0, 16, 10), M);
    paume.position.set(0.17, 0.035, sd * 0.08);
    bras.add(paume);
    const doigt = pivot(K, bras, 0.2, 0.06, sd * 0.08);
    doigt.add(new T.Mesh(sph(K, 0.06 * s, 0.014 * s, 0.022 * s, 0.05 * s, 0, 0, 12, 8), M));
    const fixe = new T.Mesh(sph(K, 0.06 * s, 0.014 * s, 0.022 * s, 0.05 * s, 0, 0, 12, 8), M);
    fixe.position.set(0.2, 0.01, sd * 0.08);
    bras.add(fixe);
    return { bras, doigt, ouvre: (o) => (doigt.rotation.z = 0.08 + 0.55 * o) };
  };
  /* œil sur pédoncule */
  const oeilP = (K, g, M, x, y, z, h = 0.07) => {
    const p = pivot(K, g, x, y, z);
    p.add(new K.T.Mesh(tube(K, [[0, 0, 0], [0.01, h * 0.6, 0], [0.015, h, 0]], 0.01), M));
    const e = K.eye(z >= 0 ? 1 : -1, 0, 0, 0);
    e.g.position.set(0.015, h, 0);
    p.add(e.g);
    return { p, e };
  };
  /* animal qui marche au fond : se dessine posé, et grimpe à la vitre pendant une visite */
  const surSable = (K, f, dt, h) => fond(K, f, dt, h);

  /* =====================================================================================
     CRABE — carapace large orange rouge tachetée de brun, dessous crème, deux pinces, huit pattes,
     yeux sur pédoncules. Marche de côté sur le sable.
     Repos : se nettoie les yeux avec ses pinces. Toucher : bave des bulles et danse de côté. Repas : porte
     le flocon à la bouche avec une pince, puis l'autre. Visite : grimpe à la vitre, toc de la pince ; ses
     pinces claquent en rythme ; redescend de côté.
     ===================================================================================== */
  const crabeP = memo((K) => {
    const { T } = K;
    const caraM = matS(
      K,
      0xffffff,
      "crabeCara",
      `#include <color_fragment>
vec3 c=mix(vec3(0.98,0.86,0.7),vec3(0.9,0.36,0.18),smoothstep(-0.01,0.03,vS.y));
c=mix(c,vec3(0.62,0.2,0.1),step(0.6,vn(vS*36.0))*smoothstep(0.02,0.06,vS.y)*0.7);
c*=0.9+0.15*fbm(vS*20.0);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "1.0,0.85,0.75",
      "0.4",
    );
    return { caraM, CARA_G: deform(sph(K, 0.26, 0.12, 0.32, 0, 0.06, 0, 40, 20), (x, y, z) => [x * (1 - 0.15 * Math.abs(z) / 0.3), y < 0.06 ? 0.06 - (0.06 - y) * 0.7 : y, z]), pM: toonM(K, 0xd8502a), bM: new T.MeshBasicMaterial({ color: 0xffffff }) };
  });
  E.crabe = (K) => {
    const { T, V3, rnd, bump, B } = K, R = crabeP(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const cara = new T.Mesh(R.CARA_G, R.caraM);
    g.add(cara);
    const L = pattes(K, g, R.pM, [[0.08, 0.04, 0.2, 1], [-0.02, 0.04, 0.22, 1], [-0.11, 0.04, 0.21, 1], [-0.19, 0.04, 0.17, 1], [0.08, 0.04, -0.2, -1], [-0.02, 0.04, -0.22, -1], [-0.11, 0.04, -0.21, -1], [-0.19, 0.04, -0.17, -1]], 0.68);
    const P = [pince(K, g, R.pM, 0.16, 0.04, 0.16, 1, 1.35), pince(K, g, R.pM, 0.16, 0.04, -0.16, -1, 1.35)];
    P.forEach((p, i) => (p.bras.rotation.y = (i ? 1 : -1) * 0.5));
    const oe = [oeilP(K, g, R.pM, 0.2, 0.12, 0.06), oeilP(K, g, R.pM, 0.2, 0.12, -0.06)];
    const eyes = oe.map((o) => o.e);
    const vol = volants(K);
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.16, 0.19), emo: [0.25, 0.7], bouche: 0.3, avant: 0.4, bec: [0.25, 0.04, 0], ancH: 0.5, mord: 0.2 };
    K.hitOn(cara, f);
    f.dispose = () => vol.vider();
    let t = 0, net = 0, bul = 0, bn = 0, nib = 0, clap = 0, mont = 0;
    f.tap = () => ((bul = 2.2), (f.pause = f.busy = 2.2), (bn = 0));
    f.repas = () => ((nib = 1.4), (f.pause = 1.4));
    f.vTour = (q) => (mont = ease(q));
    f.vToc = (q, v) => {
      v.dz = 0.08 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.38, 0.06, 0.12], 0.5), ding(1200);
    };
    f.vLire = () => ((clap = 0.35), ding(1500 + rnd(0, 200)));
    f.update = (dt) => {
      t += dt;
      const oy = surSable(K, f, dt, 0.13 * f.sc);
      if (K.sigPret(f, dt, 12, 20)) (net = 3.6), (f.pause = f.busy = 3.6);
      K.act(f, dt, 1.6);
      const v = Math.hypot(f.vel.x, f.vel.z);
      let po = [0.1, 0.1], pr = [0, 0], dz = 0;
      marcher(L, t, Math.min(1, v * 6) + (f.vis ? 0.6 : 0), 12);
      if (net > 0) {
        /* se nettoie les yeux, une pince puis l'autre */
        net = Math.max(0, net - dt);
        f.busy = net;
        const k = Math.sin(t * 6);
        pr = [0.6 * Math.max(0, k), 0.6 * Math.max(0, -k)];
        oe.forEach((o, i) => (o.p.rotation.z = -0.3 * (i ? Math.max(0, -k) : Math.max(0, k))));
      } else oe.forEach((o, i) => (o.p.rotation.z = 0.08 * Math.sin(t * 1.3 + i)));
      if (bul > 0) {
        bul = Math.max(0, bul - dt);
        const q = 1 - bul / 2.2, k = Math.floor(q * 10);
        if (k > bn) (bn = k), bulleV(K, vol, f.g.localToWorld(new V3(0.25, 0.03, rnd(-0.03, 0.03))), rnd(0.03, 0.05), new V3(rnd(-0.1, 0.1), 0.3, rnd(-0.1, 0.1)));
        dz = 0.12 * Math.sin(q * Math.PI * 4);
        po = [0.6, 0.6];
      }
      if (nib > 0) {
        nib = Math.max(0, nib - dt);
        const k = Math.sin((1 - nib / 1.4) * Math.PI * 6);
        pr = [0.7 * Math.max(0, k), 0.7 * Math.max(0, -k)];
      }
      if (clap > 0) (clap = Math.max(0, clap - dt)), (po = [Math.sin((clap / 0.35) * Math.PI), Math.sin((clap / 0.35) * Math.PI)]);
      if (!f.vis) mont *= Math.exp(-dt * 3);
      P.forEach((p, i) => {
        p.ouvre(po[i] + 0.15 * Math.max(0, Math.sin(t * 2 + i * 2)));
        p.bras.rotation.z = pr[i];
      });
      vol.upd(dt);
      const sy = Math.sin(f.yaw), cy = Math.cos(f.yaw);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.position.x += sy * dz;
      f.g.position.z += cy * dz;
      /* marche de côté : il avance par le flanc */
      const side = f.vis ? 0 : (Math.PI / 2) * Math.min(1, v * 8);
      f.g.rotation.set(0, f.yaw + side, -mont * 0.75);
      K.blinkUpd(f, dt, 0.55);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.72, 0.76), 1.4, 1.2);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     CREVETTE NETTOYEUSE — corps translucide jaune orangé, une bande blanche sur le dos entre deux bandes
     rouges, longues antennes blanches, petites pinces, queue en éventail tachée de blanc.
     Repos : se balance en agitant ses antennes blanches. Toucher : s'élance en arrière d'un coup de queue.
     Repas : picore le flocon avec ses petites pinces. Visite : nettoie la vitre (petites étincelles) ;
     antennes qui balaient par mot ; recule d'un coup de queue.
     ===================================================================================== */
  const creveP = memo((K) => {
    const { T } = K;
    const corpsM = matS(
      K,
      0xffffff,
      "crevetteCorps",
      `#include <color_fragment>
float az=abs(vS.z);vec3 c=vec3(1.0,0.82,0.55);
float dos=smoothstep(0.0,0.03,vS.y-0.01);
c=mix(c,vec3(0.86,0.12,0.12),(1.0-smoothstep(0.045,0.06,az))*dos);
c=mix(c,vec3(1.0,1.0,1.0),(1.0-smoothstep(0.012,0.02,az))*dos);
c*=0.95+0.08*sin(vS.x*90.0);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "1.0,0.95,0.85",
      "0.7",
    );
    corpsM.transparent = !0;
    corpsM.opacity = 0.92;
    const SEG = [[0.12, 0.03, 0.15, 0.075, 0.07], [-0.04, 0.035, 0.06, 0.07, 0.065], [-0.13, 0.03, 0.055, 0.062, 0.058], [-0.21, 0.015, 0.05, 0.054, 0.05], [-0.28, -0.005, 0.045, 0.045, 0.042], [-0.34, -0.025, 0.04, 0.036, 0.034]];
    const parts = SEG.map(([x, y, sx, sy, sz]) => sph(K, sx, sy, sz, x, y, 0, 20, 12));
    const lobe = (a) => sph(K, 0.07, 0.008, 0.03, -0.06, 0, 0, 14, 6).rotateY(a);
    return {
      corpsM, parts, LOBES: [0, 0.5, -0.5, 0.95, -0.95].map(lobe),
      ANT_G: tube(K, [[0, 0, 0], [0.12, 0.08, 0.02], [0.3, 0.12, 0.08], [0.55, 0.02, 0.16], [0.7, -0.12, 0.2]], 0.004),
      PAT_G: tube(K, [[0, 0, 0], [0.02, -0.04, 0.03], [0.04, -0.1, 0.04]], 0.006),
      aM: new T.MeshBasicMaterial({ color: 0xfdfcf8 }), pM: toonM(K, 0xffe2c8), rM: toonM(K, 0xd8302a),
    };
  });
  E.crevette = (K) => {
    const { T, V3, rnd, bump, B } = K, R = creveP(K), TX = NOEL_T(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const segs = R.parts.map((geo, i) => {
      const me = new T.Mesh(geo, R.corpsM);
      g.add(me);
      return me;
    });
    const qu = pivot(K, g, -0.36, -0.03, 0);
    R.LOBES.forEach((geo, i) => qu.add(new T.Mesh(geo, i ? R.corpsM : R.rM)));
    const ants = [];
    [[0.25, 0.05, 0.02, 1], [0.25, 0.05, -0.02, -1], [0.26, 0.03, 0.03, 1], [0.26, 0.03, -0.03, -1], [0.24, 0.06, 0.0, 1], [0.24, 0.06, 0.0, -1]].forEach(([x, y, z, sd], i) => {
      const p = pivot(K, g, x, y, z);
      const a = new T.Mesh(R.ANT_G, R.aM);
      a.scale.z = sd;
      a.rotation.z = i > 3 ? 0.4 : -0.1 * i;
      p.add(a);
      ants.push(p);
    });
    const pinces = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.2, -0.04, sd * 0.03);
      p.add(new T.Mesh(tube(K, [[0, 0, 0], [0.06, -0.02, sd * 0.03], [0.12, 0.0, sd * 0.04]], 0.006), R.pM));
      return p;
    });
    const pat = [];
    for (let i = 0; i < 5; i++)
      [1, -1].forEach((sd) => {
        const p = pivot(K, g, 0.12 - i * 0.04, -0.04, sd * 0.03);
        const m = new T.Mesh(R.PAT_G, R.pM);
        m.scale.z = sd;
        p.add(m);
        pat.push({ p, ph: i * 1.3 + (sd > 0 ? 0 : 1.5) });
      });
    const eyes = [K.eye(1, 0.22, 0.06, 0.045), K.eye(-1, 0.22, 0.06, 0.045)];
    eyes.forEach((e) => g.add(e.g));
    const vol = volants(K);
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.22, 0.26), emo: [0.25, 0.7], bouche: 0.3, avant: 0.4, bec: [0.3, -0.04, 0], ancH: 0.62, mord: 0.2 };
    segs.forEach((s) => K.hitOn(s, f));
    f.dispose = () => vol.vider();
    let t = 0, bal = 0, fuite = 0, fp0 = new V3(), pic = 0, net = 0, ant = 0, dep = 0;
    f.tap = () => ((fuite = 0.9), (f.pause = f.busy = 0.9), fp0.copy(f.pos));
    f.repas = () => ((pic = 1.1), (f.pause = 1.1));
    f.vToc = (q, v) => {
      net = bump(q, 0.1, 0.95);
      v.dz = 0.1 * net;
      if (q > 0.3 && Math.random() < dt0 * 10) vol.add(TX.eclat, f.g.localToWorld(new V3(0.32, -0.02, rnd(-0.05, 0.05))), new V3(0, 0.05, 0), 0.06, 0.6, 2);
      if (!v.o1 && q > 0.5) (v.o1 = 1), K.onde(f, [0.32, -0.03, 0], 0.45);
    };
    f.vLire = () => (ant = 1);
    f.vAdieu = (q, v) => ((dep = q), (v.dz = -0.5 * ease(Math.min(1, q * 3))));
    let dt0 = 0.016;
    f.update = (dt) => {
      dt0 = dt;
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (bal = 4), (f.pause = f.busy = 4);
      K.act(f, dt, 2);
      const v = f.vel.length();
      let rl = 0, cq = 0.1 * Math.sin(t * 2), aw = 0.15, pk = 0, pa = f.pitch * 0.5;
      if (bal > 0) (bal = Math.max(0, bal - dt)), (f.busy = bal), (rl = 0.3 * Math.sin(t * 3)), (aw = 0.6);
      if (fuite > 0) {
        /* coup de queue : elle file en arrière */
        fuite = Math.max(0, fuite - dt);
        const q = 1 - fuite / 0.9, cy = Math.cos(f.yaw), sy = Math.sin(f.yaw), d = -0.8 * ease(q);
        f.pos.set(fp0.x + cy * d, fp0.y + 0.1 * Math.sin(q * Math.PI), fp0.z - sy * d);
        cq = q < 0.3 ? 1.4 * Math.sin((q / 0.3) * Math.PI) : 0;
      }
      if (pic > 0) (pic = Math.max(0, pic - dt)), (pk = 1);
      if (f.vis) {
        if (f.vis.ph === "toc") pk = net;
        if (f.vis.ph === "dep") cq = dep < 0.3 ? 1.4 * Math.sin((dep / 0.3) * Math.PI) : 0;
        ant = Math.max(0, ant - dt * 2);
        aw = 0.2 + 0.7 * ant;
      } else (net = 0), (dep = 0);
      qu.rotation.z = -cq;
      segs.forEach((s, i) => (s.rotation.z = i > 2 ? -cq * 0.15 * (i - 2) : 0));
      ants.forEach((a, i) => ((a.rotation.y = (i % 2 ? -1 : 1) * aw * Math.sin(t * 2.4 + i)), (a.rotation.x = 0.1 * Math.sin(t * 1.7 + i))));
      pinces.forEach((p, i) => (p.rotation.z = pk * 0.5 * Math.sin(t * 16 + i * Math.PI)));
      pat.forEach((l) => (l.p.rotation.z = 0.4 * Math.sin(t * (4 + v * 10) + l.ph) * Math.min(1, 0.3 + v * 3)));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.5 + rl, f.yaw, pa);
      K.blinkUpd(f, dt, 0.7);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.82, 0.86), 1.2, 0.5);
    return f;
  };

  /* =====================================================================================
     BERNARD-L'ERMITE — dans une coquille d'escargot crème rayée de brun, pattes et pinces rouges
     ponctuées de blanc, grosse pince droite, yeux sur pédoncules, antennes. Marche au fond.
     Repos : rentre dans sa coquille puis ressort timidement. Toucher : se cache d'un coup, la coquille
     tangue. Repas : tient le flocon dans sa pince et grignote. Visite : toque avec sa coquille ; ses yeux
     tournent d'un mot à l'autre ; repart en traînant sa coquille.
     ===================================================================================== */
  const bernP = memo((K) => {
    const { T } = K;
    const coqM = matS(
      K,
      0xffffff,
      "bernardCoq",
      `#include <color_fragment>
float a=atan(vS.z,vS.y);float s=fract(a/6.2832*3.0+length(vS)*9.0);
vec3 c=mix(vec3(0.96,0.9,0.78),vec3(0.62,0.42,0.28),smoothstep(0.55,0.65,s)*(1.0-smoothstep(0.8,0.9,s)));
c*=0.88+0.16*fbm(vS*24.0);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "1.0,0.95,0.85",
      "0.35",
    );
    const corpsM = matS(K, 0xffffff, "bernardCorps", "#include <color_fragment>\nvec3 c=vec3(0.86,0.22,0.14);c=mix(c,vec3(1.0,0.96,0.9),step(0.72,vn(vS*60.0)));diffuseColor.rgb=pow(c,vec3(2.2));");
    const COQ = [];
    for (let i = 0; i < 6; i++) {
      const k = i / 5, a = k * 4.2, r = 0.17 * (1 - 0.75 * k);
      COQ.push(sph(K, r, r * 0.95, r, -0.12 - 0.12 * k + Math.cos(a) * 0.05 * k, 0.1 + 0.12 * k + Math.sin(a) * 0.04 * k, 0, 24, 16));
    }
    return { coqM, corpsM, COQ, TETE_G: sph(K, 0.07, 0.05, 0.07, 0.06, 0.03, 0, 18, 12), ANT_G: tube(K, [[0, 0, 0], [0.08, 0.05, 0.01], [0.18, 0.04, 0.03]], 0.004) };
  });
  E.bernard = (K) => {
    const { T, V3, rnd, bump, B } = K, R = bernP(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const coq = new T.Group();
    coq.scale.setScalar(1.3);
    coq.position.x = -0.04;
    g.add(coq);
    const coqs = R.COQ.map((geo) => {
      const me = new T.Mesh(geo, R.coqM);
      coq.add(me);
      return me;
    });
    const av = new T.Group();
    g.add(av);
    av.add(new T.Mesh(R.TETE_G, R.corpsM));
    const L = pattes(K, av, R.corpsM, [[0.06, 0.0, 0.05, 1], [-0.01, 0.0, 0.06, 1], [0.06, 0.0, -0.05, -1], [-0.01, 0.0, -0.06, -1]], 0.75);
    const P = [pince(K, av, R.corpsM, 0.08, 0.0, 0.05, 1, 1.25), pince(K, av, R.corpsM, 0.08, 0.0, -0.05, -1, 0.85)];
    P.forEach((p, i) => (p.bras.rotation.y = (i ? 1 : -1) * 0.3));
    const oe = [oeilP(K, av, R.corpsM, 0.11, 0.06, 0.025, 0.08), oeilP(K, av, R.corpsM, 0.11, 0.06, -0.025, 0.08)];
    const eyes = oe.map((o) => o.e);
    [1, -1].forEach((sd) => {
      const a = new T.Mesh(R.ANT_G, R.corpsM);
      a.position.set(0.12, 0.05, sd * 0.01);
      a.scale.z = sd;
      av.add(a);
    });
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.12, 0.14), emo: [0.25, 0.7], bouche: 0.3, avant: 0.3, bec: [0.18, 0.02, 0], ancH: 0.55, mord: 0.2 };
    coqs.forEach((c) => K.hitOn(c, f));
    let t = 0, ti = 0, cach = 0, nib = 0, tang = 0, tocS = 0, rk = 0, ry = 0;
    f.tap = () => ((cach = 2.6), (f.pause = f.busy = 2.6), ding(700));
    f.repas = () => ((nib = 1.6), (f.pause = 1.6));
    f.vToc = (q, v) => {
      tocS = bump(q, 0.15, 0.45) + bump(q, 0.5, 0.8);
      v.dz = 0.06 * tocS;
      if (!v.o1 && q > 0.3) (v.o1 = 1), K.onde(f, [0.0, 0.18, 0.18], 0.55), ding(900);
      if (!v.o2 && q > 0.65) (v.o2 = 1), K.onde(f, [0.0, 0.18, 0.18], 0.55), ding(850);
    };
    f.vLire = () => (rk = rnd(-0.6, 0.6));
    f.update = (dt) => {
      t += dt;
      const oy = surSable(K, f, dt, 0.1 * f.sc);
      if (K.sigPret(f, dt, 12, 20)) (ti = 4.5), (f.pause = f.busy = 4.5);
      K.act(f, dt, 1.5);
      const v = Math.hypot(f.vel.x, f.vel.z);
      let rent = 0, pr = [0, 0];
      marcher(L, t, Math.min(1, v * 7) + (f.vis && (f.vis.ph === "arr" || f.vis.ph === "dep") ? 0.8 : 0), 10);
      if (ti > 0) {
        /* rentre dans sa coquille, puis ressort timidement (les yeux d'abord) */
        ti = Math.max(0, ti - dt);
        f.busy = ti;
        const q = 1 - ti / 4.5;
        rent = q < 0.2 ? ease(q / 0.2) : q < 0.55 ? 1 : q < 0.75 ? 1 - 0.4 * ease((q - 0.55) / 0.2) : 0.6 - 0.6 * ease((q - 0.75) / 0.25);
      }
      if (cach > 0) {
        cach = Math.max(0, cach - dt);
        const q = 1 - cach / 2.6;
        rent = q < 0.08 ? q / 0.08 : q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;
        tang = 0.3 * Math.sin(q * 30) * Math.max(0, 0.5 - q) * 2;
      } else tang *= 0.9;
      if (nib > 0) (nib = Math.max(0, nib - dt)), (pr = [0.6 * Math.max(0, Math.sin(t * 10)), 0]);
      ry += (rk - ry) * Math.min(1, dt * 5);
      if (!f.vis) rk *= 0.95;
      av.position.x = -0.12 * rent;
      av.scale.setScalar(1 - 0.75 * rent);
      oe.forEach((o) => (o.p.rotation.y = ry + 0.15 * Math.sin(t * 1.1)));
      P.forEach((p, i) => ((p.bras.rotation.z = pr[i]), p.ouvre(0.15 + 0.1 * Math.sin(t * 2 + i))));
      coq.rotation.z = 0.05 * Math.sin(t * 9) * Math.min(1, v * 6) + tang - 0.25 * tocS;
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(0, f.yaw, 0);
      K.blinkUpd(f, dt, 0.5);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.78, 0.82), 1.2, 1.2);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     HOMARD — brun olive moucheté de sombre, dessous et pinces orangés, grosse pince broyeuse et pince fine, longues
     antennes rouge orangé, abdomen en anneaux et queue en éventail, petites pattes. Marche au fond.
     Repos : agite ses longues antennes. Toucher : lève ses grosses pinces grandes ouvertes et les claque.
     Repas : casse le flocon avec sa grosse pince avant de le manger. Visite : toc d'une antenne ; antennes
     qui balaient par mot ; repart à reculons d'un coup de queue.
     ===================================================================================== */
  const homP = memo((K) => {
    const { T } = K;
    const carM = matS(
      K,
      0xffffff,
      "homardCar",
      `#include <color_fragment>
vec3 c=mix(vec3(0.82,0.46,0.2),vec3(0.34,0.27,0.12),smoothstep(-0.03,0.04,vS.y));
c=mix(c,vec3(0.14,0.1,0.04),step(0.7,vn(vS*50.0))*0.45);c*=0.9+0.15*fbm(vS*22.0);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      null,
      null,
      "1.0,0.9,0.75",
      "0.45",
    );
    const ABD = [];
    for (let i = 0; i < 5; i++) ABD.push(sph(K, 0.07, 0.07 - i * 0.007, 0.085 - i * 0.008, 0, 0, 0, 20, 12));
    const lobe = (a) => sph(K, 0.08, 0.01, 0.035, -0.07, 0, 0, 14, 6).rotateY(a);
    return {
      carM, CEP_G: sph(K, 0.2, 0.09, 0.1, 0.1, 0.05, 0, 30, 18), ROS_G: new T.ConeGeometry(0.02, 0.1, 8).rotateZ(-Math.PI / 2).translate(0.33, 0.08, 0), ABD, LOBES: [0, 0.5, -0.5, 0.95, -0.95].map(lobe),
      ANT_G: tube(K, [[0, 0, 0], [0.15, 0.08, 0.04], [0.3, 0.1, 0.12], [0.4, 0.05, 0.25], [0.35, -0.02, 0.45]], 0.007),
      aM: toonM(K, 0xe8603a),
    };
  });
  E.homard = (K) => {
    const { T, V3, rnd, bump, B } = K, R = homP(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const cep = new T.Mesh(R.CEP_G, R.carM);
    g.add(cep, new T.Mesh(R.ROS_G, R.carM));
    const ab = pivot(K, g, -0.1, 0.05, 0), segs = [];
    let par = ab;
    R.ABD.forEach((geo, i) => {
      const p = pivot(K, par, i ? -0.068 : -0.04, 0, 0);
      p.add(new T.Mesh(geo, R.carM));
      segs.push(p);
      par = p;
    });
    const qe = pivot(K, par, -0.07, 0, 0);
    R.LOBES.forEach((geo) => qe.add(new T.Mesh(geo, R.carM)));
    const L = pattes(K, g, R.carM, [[0.12, 0.02, 0.08, 1], [0.05, 0.02, 0.09, 1], [-0.02, 0.02, 0.09, 1], [0.12, 0.02, -0.08, -1], [0.05, 0.02, -0.09, -1], [-0.02, 0.02, -0.09, -1]], 0.75);
    const P = [pince(K, g, R.carM, 0.22, 0.04, 0.08, 1, 1.5), pince(K, g, R.carM, 0.22, 0.04, -0.08, -1, 1.25)];
    P.forEach((p, i) => (p.bras.rotation.y = (i ? 1 : -1) * 0.15));
    const ants = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.3, 0.09, sd * 0.03);
      const a = new T.Mesh(R.ANT_G, R.aM);
      a.scale.z = sd;
      p.add(a);
      return p;
    });
    const oe = [oeilP(K, g, R.carM, 0.27, 0.1, 0.035, 0.04), oeilP(K, g, R.carM, 0.27, 0.1, -0.035, 0.04)];
    const eyes = oe.map((o) => o.e);
    const f = { g, U: { uT: { value: 0 }, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.14, 0.16), emo: [0.25, 0.7], bouche: 0.32, avant: 0.5, bec: [0.32, 0.04, 0], ancH: 0.55, mord: 0.2 };
    K.hitOn(cep, f);
    let t = 0, agi = 0, men = 0, mn = 0, cas = 0, cn = 0, ant = 0, rec = 0, dep = 0;
    f.tap = () => ((men = 2.2), (f.pause = f.busy = 2.2), (mn = 0));
    f.repas = () => ((cas = 1.2), (f.pause = 1.2), (cn = 0));
    f.vToc = (q, v) => {
      v.dz = 0.08 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.62, 0.12, 0.2], 0.5), ding(1300);
    };
    f.vLire = () => (ant = 1);
    f.vAdieu = (q, v) => (dep = q);
    f.update = (dt) => {
      t += dt;
      const oy = surSable(K, f, dt, 0.12 * f.sc);
      if (K.sigPret(f, dt, 12, 20)) (agi = 3.6), (f.busy = 3.6);
      K.act(f, dt, 1.4);
      const v = Math.hypot(f.vel.x, f.vel.z);
      let po = [0.15, 0.15], pl = [0, 0], aw = 0.12, fl = 0.08 * Math.sin(t * 1.5);
      marcher(L, t, Math.min(1, v * 7), 9);
      if (agi > 0) (agi = Math.max(0, agi - dt)), (f.busy = agi), (aw = 0.6);
      if (men > 0) {
        /* menace : pinces levées grandes ouvertes, puis clac */
        men = Math.max(0, men - dt);
        const q = 1 - men / 2.2, k = Math.min(1, q / 0.2, (1 - q) / 0.2);
        pl = [0.7 * k, 0.7 * k];
        po = q > 0.55 && q < 0.65 ? [0, 0] : [1, 1];
        if (q > 0.58 && mn < 1) (mn = 1), ding(900), K.emote(f, "bang");
      }
      if (cas > 0) {
        cas = Math.max(0, cas - dt);
        const q = 1 - cas / 1.2, k = Math.floor(q * 3);
        po = [0.6 + 0.4 * Math.sin(q * Math.PI * 6), 0.15];
        if (k > cn && k < 3) (cn = k), crunch();
      }
      if (f.vis) {
        ant = Math.max(0, ant - dt * 2);
        aw = 0.2 + 0.7 * ant;
        if (f.vis.ph === "dep") (rec = dep < 0.3 ? Math.sin((dep / 0.3) * Math.PI) : 0), (fl = 1.2 * rec);
      } else (dep = 0), (rec = 0);
      P.forEach((p, i) => (p.ouvre(po[i]), (p.bras.rotation.z = pl[i])));
      ants.forEach((a, i) => ((a.rotation.y = (i ? -1 : 1) * (0.15 + aw * Math.sin(t * 2.2 + i))), (a.rotation.z = 0.1 * Math.sin(t * 1.6 + i))));
      segs.forEach((s, i) => (s.rotation.z = -fl * 0.25 + 0.03 * Math.sin(t * 2 - i)));
      qe.rotation.z = -fl * 0.4;
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(0, f.yaw, 0);
      K.blinkUpd(f, dt, 0.45);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.95, 1.0), 1.6, 0.9);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     SEICHE — manteau ovale bordé d'une nageoire-jupe qui ondule, yeux aux pupilles en W, 8 bras courts et
     2 tentacules cachés, peau qui change de couleur.
     Repos : des vagues de couleurs défilent sur son corps. Toucher : devient blanche et montre deux grandes
     taches en œil. Repas : projette ses deux tentacules d'un coup pour attraper le flocon. Visite : plane
     devant la vitre, toc d'un bras ; un motif zébré passe par mot ; recule en changeant de couleur.
     ===================================================================================== */
  const seicheP = memo((K) => {
    const { T } = K;
    const U = { uT: { value: 0 }, uV: { value: 0 }, uB: { value: 0 }, uZ: { value: 0 }, uR: { value: 0 }, uC: { value: 0 } };
    const PEAU = `
vec3 c=mix(vec3(0.86,0.74,0.62),vec3(0.52,0.36,0.32),smoothstep(-0.02,0.06,vS.y));
c*=0.85+0.25*fbm(vS*26.0);
float vg=0.5+0.5*sin(vS.x*14.0-uT*4.0+vS.z*6.0);c=mix(c,mix(vec3(0.3,0.16,0.2),vec3(0.95,0.75,0.55),vg),uV*0.75*smoothstep(-0.02,0.05,vS.y));
float zb=step(0.5,fract(vS.z*9.0+vS.x*2.0));c=mix(c,mix(vec3(0.95,0.92,0.88),vec3(0.12,0.08,0.08),zb),uZ*smoothstep(0.0,0.05,vS.y));
c=mix(c,vec3(0.97,0.96,0.94),uB);
float oc=length(vec2((vS.x+0.02)/0.06,(abs(vS.z)-0.09)/0.045));c=mix(c,vec3(0.06,0.05,0.07),uB*(1.0-smoothstep(0.8,1.0,oc))*smoothstep(0.0,0.04,vS.y));
c+=vec3(0.5,0.3,0.5)*uR*0.25*sin(uT*3.0+vS.x*10.0);
vec3 rk=vec3(0.3,0.28,0.33)*(0.75+0.5*fbm(vS*34.0));rk=mix(rk,vec3(0.46,0.42,0.5),smoothstep(0.55,0.75,fbm(vS*12.0+3.0))*0.7);rk=mix(rk,vec3(0.55,0.42,0.85),smoothstep(0.86,0.96,fbm(vS*20.0+7.0))*0.6);
c=mix(c,rk,uC);`;
    const peau = matS(K, 0xffffff, "seichePeau", "#include <color_fragment>" + PEAU + "\ndiffuseColor.rgb=pow(c,vec3(2.2));", U, null, "0.9,0.85,0.8", "0.45");
    const jupe = matS(K, 0xffffff, "seicheJupe", "#include <color_fragment>\nvec3 c=vec3(0.92,0.86,0.8);c=mix(c,vec3(1.0,1.0,1.0),uB);c=mix(c,vec3(0.32,0.3,0.36),uC*0.85);diffuseColor.rgb=pow(c,vec3(2.2));", U, "float a=atan(position.z,position.x);transformed.y+=0.025*sin(a*9.0-uT*6.0);", "0.95,0.9,0.85", "0.5");
    jupe.transparent = !0;
    jupe.opacity = 0.75;
    jupe.side = T.DoubleSide;
    const JUPE_G = new T.RingGeometry(0.62, 1, 64, 2).rotateX(-Math.PI / 2).scale(0.38, 1, 0.23).translate(-0.03, 0.0, 0);
    return {
      U, peau, jupe, JUPE_G,
      MAN_G: sph(K, 0.3, 0.1, 0.15, -0.04, 0.02, 0, 40, 22), TETE_G: sph(K, 0.1, 0.085, 0.1, 0.29, 0.02, 0, 24, 16),
      BRAS_G: new T.ConeGeometry(0.022, 0.15, 8).rotateZ(-Math.PI / 2).translate(0.075, 0, 0),
      TEN_G: new T.CylinderGeometry(0.006, 0.006, 1, 6).rotateZ(-Math.PI / 2).translate(0.5, 0, 0),
      TMAS_G: sph(K, 0.03, 0.012, 0.02, 0, 0, 0, 10, 6),
    };
  });
  E.seiche = (K) => {
    const { T, V3, rnd, bump, food } = K, R = seicheP(K), U = R.U;
    const g = new T.Group();
    g.rotation.order = "YZX";
    const man = new T.Mesh(R.MAN_G, R.peau);
    g.add(man, new T.Mesh(R.TETE_G, R.peau), new T.Mesh(R.JUPE_G, R.jupe));
    const bras = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, p = pivot(K, g, 0.37, 0.02 + Math.cos(a) * 0.035, Math.sin(a) * 0.045);
      p.rotation.set(0, -Math.sin(a) * 0.25, Math.cos(a) * 0.2);
      p.add(new T.Mesh(R.BRAS_G, R.peau));
      bras.push({ p, a });
    }
    const tents = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.38, 0.0, sd * 0.012);
      const tm = new T.Mesh(R.TEN_G, R.peau), ms = new T.Mesh(R.TMAS_G, R.peau);
      p.add(tm, ms);
      return { p, tm, ms };
    });
    const eyes = [K.eye(1, 0.3, 0.05, 0.085), K.eye(-1, 0.3, 0.05, 0.085)];
    cercler(K, eyes, 0xd8b050);
    eyes.forEach((e) => g.add(e.g));
    const f = { g, U: { uT: U.uT, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.2, 0.24), emo: [0.25, 0.7], bouche: 0.4, avant: 0.5, bec: [0.5, 0.02, 0], gueule: [0.4, 0.0, 0], ancH: 0.55, mord: 0.2 };
    K.hitOn(man, f);
    let t = 0, vag = 0, bl = 0, st = 0, sn = null, s0 = new V3(), tl = 0.12, zb = 0, rc = 0, tocB = 0, cam = 0, camD = 1, cp = null;
    /* visite de la Météorite (decors-peints-xp.js) : se pose sur la roche et en prend la couleur pendant d secondes */
    f.camoufle = (p, d = 9) => {
      cp = p.clone();
      camD = cam = d;
      f.mode = null;
      f.pause = f.busy = d;
    };
    f.tap = () => ((bl = 2.2), (f.busy = 2.2), K.emote(f, "bang"));
    f.vToc = (q, v) => {
      tocB = bump(q, 0.2, 0.7);
      v.dz = 0.08 * tocB;
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.55, 0.0, 0], 0.5);
    };
    f.vLire = () => (zb = 1);
    f.vAdieu = (q, v) => ((rc = q), (v.dz = -0.6 * ease(q)));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (vag = 4.5), (f.busy = 4.5);
      /* repas : les deux tentacules jaillissent et ramènent le flocon */
      if (f.mange && !st && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(K.bouchePt(f, new V3())) < 0.8 && n.p.distanceTo(K.bouchePt(f, new V3())) > 0.15) {
            (st = 0.8), (sn = n), (f.pause = 0.8), (f.cible = n), s0.copy(n.p);
            break;
          }
      K.act(f, dt, 1.6);
      const v = f.vel.length();
      U.uT.value += dt * (1 + v * 3);
      let uV = 0, uB = 0;
      if (vag > 0) (vag = Math.max(0, vag - dt)), (f.busy = vag), (uV = bump(1 - vag / 4.5, 0, 1));
      if (bl > 0) (bl = Math.max(0, bl - dt)), (uB = Math.min(1, (1 - bl / 2.2) / 0.15, bl / 2.2 / 0.2));
      U.uV.value += (uV - U.uV.value) * Math.min(1, dt * 3);
      U.uB.value += (uB - U.uB.value) * Math.min(1, dt * 8);
      zb = Math.max(0, zb - dt * 1.5);
      U.uZ.value = zb;
      U.uR.value = f.vis && f.vis.ph === "dep" ? rc : 0;
      let uC = 0;
      if (cam > 0) {
        cam = Math.max(0, cam - dt);
        f.busy = cam;
        const q = 1 - cam / camD;
        f.pos.lerp(cp, 1 - Math.exp(-dt * 2.5));
        f.vel.set(0, 0, 0);
        f.pitch *= 0.9;
        uC = Math.min(1, q / 0.18, (1 - q) / 0.15);
      }
      U.uC.value += (uC - U.uC.value) * Math.min(1, dt * 2.5);
      let tlen = 0.12;
      if (st > 0 && sn) {
        st = Math.max(0, st - dt);
        const q = 1 - st / 0.8, mo = K.bouchePt(f, new V3()), loc = f.g.worldToLocal(s0.clone()), d = Math.max(0.15, loc.length() - 0.38);
        const ext = q < 0.35 ? ease(q / 0.35) : 1 - ease((q - 0.35) / 0.65);
        tlen = 0.12 + d * ext;
        tents.forEach((o) => ((o.p.rotation.y = -Math.atan2(loc.z, loc.x - 0.38)), (o.p.rotation.z = Math.atan2(loc.y, loc.x - 0.38))));
        if (!sn.eat && q > 0.35) sn.p.lerpVectors(s0, mo, ease((q - 0.35) / 0.65));
      } else tents.forEach((o) => ((o.p.rotation.y *= 0.8), (o.p.rotation.z *= 0.8)));
      tl += (tlen - tl) * Math.min(1, dt * 30);
      tents.forEach((o) => ((o.tm.scale.x = tl), (o.ms.position.x = tl), (o.ms.visible = tl > 0.15)));
      bras.forEach((b, i) => (b.p.rotation.z = Math.cos(b.a) * 0.2 + 0.08 * Math.sin(t * 2 + i) + (f.vis ? 0.15 * tocB * (i === 0) : 0)));
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.5, f.yaw, f.pitch * 0.6);
      K.blinkUpd(f, dt, 0.6);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.95, 1.0), 1.8, 0.8);
    return f;
  };
  /* ---------- lot 13 : flowerhorn, channa aristonei, poisson à main rouge, poisson kombucha ---------- */
  const AMBRE_T = memo((K) =>
    K.tex(32, 32, (g) => {
      const r = g.createRadialGradient(12, 11, 1, 16, 16, 15);
      r.addColorStop(0, "rgba(255,240,190,1)");
      r.addColorStop(0.35, "rgba(240,160,60,.95)");
      r.addColorStop(1, "rgba(200,110,30,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 32, 32);
    }),
  );
  const ronde = (g) => {
    g.moveTo(256, 96);
    g.bezierCurveTo(140, 20, 10, 30, 6, 128);
    g.bezierCurveTo(10, 226, 140, 236, 256, 160);
  };

  /* =====================================================================================
     FLOWERHORN — grosse bosse sur le front (le « kok »), corps rouge rosé semé de perles nacrées,
     taches noires en ligne sur le flanc, yeux rouges, lèvres épaisses, nageoires perlées.
     Repos : gonfle sa bosse qui se met à briller. Toucher : se pavane, nageoires dressées. Repas : gobe d'un
     coup de tête. Visite : pose sa bosse contre la vitre, elle brille ; ses perles scintillent par mot ;
     repart en se pavanant.
     ===================================================================================== */
  const flowP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.5)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.72,0.62),vec3(0.92,0.32,0.36),smoothstep(0.3,0.8,ht));
c=mix(c,vec3(0.95,0.2,0.28),smoothstep(0.15,0.3,vP.x));
float bl=0.0;for(int i=0;i<6;i++){float xb=0.16-0.1*float(i);bl=max(bl,1.0-smoothstep(0.03,0.05,length(vec2((vP.x-xb)*1.2,(vP.y-0.01*sin(float(i)*2.0))*1.6))));}
c=mix(c,vec3(0.12,0.05,0.08),bl*0.85*step(vP.x,0.2));
vec2 q=vec2(vP.x*30.0,kAng*9.0);float pe=(1.0-smoothstep(0.12,0.22,length(fract(q)-0.5)))*step(0.45,h3(vec3(floor(q),2.0)))*step(vP.x,0.22);
c=mix(c,vec3(0.85,1.0,1.0)*(1.0+uL),pe*0.7);
c+=0.15*(1.0-irs)*vec3(1.0,0.7,0.8)+uL*0.25*vec3(1.0,0.5,0.6)*smoothstep(0.2,0.3,vP.x);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.5, 0.0, 0.3, 1.6, 1.5];
    const bodyG = P.bodyGeo(...G, 0.5, 64, 30), prof = P.profil(...G);
    const pal = ["rgba(240,90,100,.88)", "rgba(180,40,60,.55)", "rgba(220,255,255,.7)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.6, 0.14, -0.08, 0], dorsH: (u) => 0.12 + 0.08 * u, anal: [0.36, 0.13, -0.2, 0], pec: [0.15, 0.09, 0.24, -0.06, 0.12] }),
      FP(K, finX(K, ronde, { cs: [[0, "rgba(240,90,100,.9)"], [1, "rgba(180,40,60,.6)"]], ray: "rgba(255,200,200,.4)", ax: 300, ay: 128, a0: 2.6, a1: 3.7, dots: 60, dc: "rgba(220,255,255,.8)", dr: 4 }), 0.34, 0.38, -0.65, 0, [-0.5, 0]),
    ];
    return { P, BODY, bodyG, FINS, KOK_G: sph(K, 0.17, 0.15, 0.12, 0.3, 0.2, 0, 28, 18) };
  });
  E.flowerhorn = (K) => {
    const { T, V3, rnd, bump } = K, R = flowP(K), U = { ...UU(K), uE: { value: 0 } }, m = monter(K, R, U, "1.0,0.8,0.85");
    const g = m.g, kok = new T.Mesh(R.KOK_G, m.bm);
    g.add(kok);
    const eyes = [K.eye(1, 0.38, 0.06, 0.11), K.eye(-1, 0.38, 0.06, 0.11)];
    cercler(K, eyes, 0xd82020);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xff9a9a, 0.5, -0.06);
    const f = { g, U, eyes, spd: rnd(0.28, 0.32), emo: [0.3, 0.75], bouche: 0.34, avant: 0.5, bec: [0.5, -0.05, 0], ancH: 0.72 };
    K.hitOn(m.body, f);
    K.hitOn(kok, f);
    let t = 0, gon = 0, pav = 0, snp = 0, bk = 0, per = 0;
    f.tap = () => ((pav = 2.2), (f.pause = f.busy = 2.2), K.emote(f, "star"));
    f.repas = () => (snp = 0.3);
    f.vToc = (q, v) => {
      bk = bump(q, 0.15, 0.85);
      v.dz = 0.1 * bk;
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.42, 0.32, 0], 0.7, "rgba(255,170,190,.9)");
    };
    f.vLire = () => (per = 1);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (gon = 4), (f.pause = f.busy = 4);
      nage(K, f, dt, 1.8, 0.9);
      let ks = 1, L = 0, bank = 0, lo = 0;
      if (gon > 0) (gon = Math.max(0, gon - dt)), (f.busy = gon), (ks = 1 + 0.18 * bump(1 - gon / 4, 0, 1) * (0.8 + 0.2 * Math.sin(t * 8))), (L = 0.8 * bump(1 - gon / 4, 0, 1));
      if (pav > 0) (pav = Math.max(0, pav - dt)), (bank = 0.35 * Math.sin((1 - pav / 2.2) * Math.PI * 2)), U.uE && (U.uE.value = 0.15 * bump(1 - pav / 2.2, 0, 1)), (L = 0.4);
      else U.uE.value *= 0.9;
      if (snp > 0) (snp = Math.max(0, snp - dt)), (lo = 0.09 * Math.sin((1 - snp / 0.3) * Math.PI));
      if (f.vis) {
        if (f.vis.ph === "toc") (L = bk), (ks = 1 + 0.1 * bk);
        if (f.vis.ph === "lire") (per = Math.max(0, per - dt * 2.5)), (L = 0.3 + 0.7 * per);
        if (f.vis.ph === "dep") bank = 0.25 * Math.sin(t * 4);
      }
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 8);
      kok.scale.setScalar(ks);
      kok.position.set(-0.3 * (ks - 1), -0.2 * (ks - 1), 0);
      mouth.scale.y = 0.012 + (snp > 0 ? 0.02 : 0);
      f.g.position.copy(f.pos);
      f.g.position.x += Math.cos(f.yaw) * lo;
      f.g.position.z -= Math.sin(f.yaw) * lo;
      f.g.rotation.set(f.bank + bank, f.yaw, f.pitch);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.82, 0.86), 1.8, 0.9);
    return f;
  };

  /* =====================================================================================
     CHANNA ARISTONEI (tête de serpent arc-en-ciel) — corps long et rond comme un serpent, bleu vert irisé
     ponctué d'orange, longues dorsale et anale bleues bordées d'orange, caudale ronde, tête de serpent.
     Repos : immobile, nageoires frémissantes, ses couleurs s'intensifient. Toucher : dresse toutes ses
     nageoires dans un éclat arc-en-ciel. Repas : embuscade, attend sans bouger puis bondit sur le flocon.
     Visite : serpente jusqu'à la vitre, toc du museau ; reflets arc-en-ciel par mot ; repart en ondulant.
     ===================================================================================== */
  const channaP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.75)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.62,0.85,0.9),vec3(0.1,0.38,0.52),smoothstep(0.3,0.75,ht));
c=mix(c,vec3(0.06,0.18,0.3),smoothstep(0.82,0.96,ht));
vec3 ir=0.5+0.5*cos(6.2832*(vec3(0.0,0.33,0.67)+irs*1.5+vP.x*2.0+uT*0.05));c=mix(c,ir*0.8,(0.18+0.5*uL)*(1.0-irs));
vec2 q=vec2(vP.x*22.0,kAng*6.0);float sp=(1.0-smoothstep(0.1,0.2,length(fract(q)-0.5)))*step(0.5,h3(vec3(floor(q),3.0)))*smoothstep(0.35,0.5,ht);
c=mix(c,vec3(1.0,0.5,0.15),sp*0.85);
c*=1.0-0.12*smoothstep(0.75,1.0,sin(vP.x*40.0))*smoothstep(0.4,0.6,ht);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.7, 0.5, -0.05, 0.17, 1.6, 1.4];
    const bodyG = P.bodyGeo(...G, 0.75, 80, 26), prof = P.profil(...G);
    const pal = ["rgba(40,110,200,.88)", "rgba(20,60,140,.55)", "rgba(255,140,40,.9)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.92, 0.1, -0.2, 0], dorsH: (u) => 0.08 + 0.03 * u, anal: [0.64, 0.09, -0.34, 0], pec: [0.13, 0.08, 0.26, -0.06, 0.1] }),
      FP(K, finX(K, ronde, { cs: [[0, "rgba(40,110,200,.9)"], [1, "rgba(20,60,140,.7)"]], ray: "rgba(255,160,80,.5)", ax: 300, ay: 128, a0: 2.6, a1: 3.7, edge: "rgba(255,140,40,.9)", ew: 12 }), 0.28, 0.3, -0.84, 0, [-0.68, 0]),
    ];
    return { P, BODY, bodyG, FINS };
  });
  E.channa = (K) => {
    const { T, V3, rnd, bump, food } = K, R = channaP(K), U = { ...UU(K), uE: { value: 0 } }, m = monter(K, R, U, "0.7,0.9,1.0");
    const g = m.g, eyes = [K.eye(1, 0.38, 0.05, 0.08), K.eye(-1, 0.38, 0.05, 0.08)];
    cercler(K, eyes, 0xff8a30);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0x3a6a8a, 0.5, -0.03);
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.25, 0.7], bouche: 0.34, avant: 0.5, bec: [0.5, -0.03, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    let t = 0, cal = 0, ecl = 0, emb = 0, en = null, p0 = new V3(), mot = 0;
    f.tap = () => ((ecl = 1.8), (f.pause = f.busy = 1.8), K.emote(f, "star"));
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.5, -0.03, 0], 0.6);
    };
    f.vLire = () => (mot = 1);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (cal = 4.5), (f.pause = f.busy = 4.5);
      /* repas : embuscade, puis bond */
      if (f.mange && !emb && !f.vis)
        for (const n of food)
          if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(f.pos) < 1.1 && n.p.distanceTo(f.pos) > 0.35) {
            (emb = 1.1), (en = n), (f.pause = 1.1), (f.cible = n), p0.copy(f.pos), f.vel.set(0, 0, 0);
            break;
          }
      const dy = nage(K, f, dt, 2, 1);
      let L = 0;
      U.uA.value *= 1.3;
      if (cal > 0) (cal = Math.max(0, cal - dt)), (f.busy = cal), (L = bump(1 - cal / 4.5, 0, 1)), (U.uA.value = 0.03);
      if (ecl > 0) (ecl = Math.max(0, ecl - dt)), (L = 1.4 * bump(1 - ecl / 1.8, 0, 1)), U.uE && (U.uE.value = 0.18 * bump(1 - ecl / 1.8, 0, 1));
      if (emb > 0 && en) {
        emb = Math.max(0, emb - dt);
        const q = 1 - emb / 1.1, mo = K.bouchePt(f, new V3()).sub(f.pos);
        const d = en.p.clone().sub(f.pos);
        f.yaw += Math.atan2(Math.sin(Math.atan2(-d.z, d.x) - f.yaw), Math.cos(Math.atan2(-d.z, d.x) - f.yaw)) * Math.min(1, dt * 6);
        if (q < 0.75) (U.uA.value = 0.18), f.pos.copy(p0);
        else f.pos.lerpVectors(p0, en.p.clone().sub(mo), ease((q - 0.75) / 0.25));
      }
      if (f.vis) {
        if (f.vis.ph === "arr" || f.vis.ph === "dep") U.uA.value = 0.22;
        mot = Math.max(0, mot - dt * 2);
        L = Math.max(L, mot);
      }
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 6);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw, f.pitch);
      K.blinkUpd(f, dt, 0.9);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.85, 0.9), 2, 0.8);
    return f;
  };

  /* =====================================================================================
     POISSON À MAIN ROUGE — petit poisson rose rouge à peau granuleuse, crête dorsale, leurre sur le front,
     nageoires pectorales en petites mains pour marcher sur le sable, bouche boudeuse.
     Repos : fait une petite promenade sur ses mains puis s'assoit. Toucher : lève une main et te salue.
     Repas : marche jusqu'au flocon et le gobe. Visite : fait coucou, toc du leurre ; agite la main par
     mot ; repart en marchant.
     ===================================================================================== */
  const mainP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.85)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.72,0.72),vec3(0.9,0.3,0.34),smoothstep(0.25,0.75,ht));
float wa=smoothstep(0.55,0.8,vn(vP*70.0));c=mix(c,c*1.18+vec3(0.06),wa*0.5);c*=1.0-0.12*smoothstep(0.6,0.85,vn(vP*25.0+4.0));
c+=0.12*(1.0-irs)*vec3(1.0,0.7,0.7);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.42, 0.4, 0.06, 0.24, 1.7, 1.4];
    const bodyG = deform(P.bodyGeo(...G, 0.85, 56, 26), (x, y, z) => [x, y < 0 ? y * 0.7 : y, z]);
    const prof = P.profil(...G);
    const pal = ["rgba(255,120,130,.88)", "rgba(210,60,80,.55)", "rgba(255,210,210,.6)"];
    const crete = (g) => {
      g.moveTo(256, 256);
      g.lineTo(0, 256);
      for (let x = 0; x <= 256; x += 32) g.quadraticCurveTo(x + 16, 40 + 30 * Math.sin(x * 0.05), Math.min(256, x + 32), 110);
    };
    const FINS = [
      { tex: finX(K, crete, { cs: [[0, "rgba(255,110,120,.92)"], [1, "rgba(220,60,80,.75)"]], ray: "rgba(255,220,220,.4)", ax: 128, ay: 400, a0: -2.2, a1: -1.0 }), geo: P.finCorps(prof, -0.34, 0.16, (u) => 0.1 + 0.04 * Math.sin(u * 7), 0), b: [0, 0], v: 1 },
      FP(K, finX(K, ronde, { cs: [[0, "rgba(255,120,130,.9)"], [1, "rgba(210,60,80,.6)"]], ray: "rgba(255,220,220,.4)", ax: 300, ay: 128, a0: 2.6, a1: 3.7 }), 0.2, 0.22, -0.5, 0, [-0.4, 0]),
    ];
    const main = (g) => {
      g.moveTo(0, 128);
      g.bezierCurveTo(60, 20, 200, 0, 250, 60);
      g.bezierCurveTo(256, 128, 256, 160, 240, 200);
      g.bezierCurveTo(200, 250, 60, 236, 0, 128);
    };
    return {
      P, BODY, bodyG, FINS,
      mainT: finX(K, main, { cs: [[0, "rgba(255,130,140,.95)"], [1, "rgba(230,80,100,.85)"]], ray: "rgba(150,30,50,.6)", rw: 4, n: 7, ax: -20, ay: 128, a0: -0.6, a1: 0.6 }),
      BRAS_G: tube(K, [[0, 0, 0], [0.02, -0.04, 0.04], [0.05, -0.08, 0.06]], 0.018),
      LEU_G: tube(K, [[0, 0, 0], [0.03, 0.05, 0], [0.07, 0.07, 0]], 0.006),
      BUL_G: sph(K, 0.018, 0.018, 0.018, 0, 0, 0, 10, 8),
      cM: toonM(K, 0xe8505c),
    };
  });
  E.mainrouge = (K) => {
    const { T, V3, rnd, bump, B } = K, R = mainP(K), U = UU(K), m = monter(K, R, U, "1.0,0.8,0.8");
    const g = m.g, eyes = [K.eye(1, 0.3, 0.08, 0.13), K.eye(-1, 0.3, 0.08, 0.13)];
    cercler(K, eyes, 0xffd070);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xc83848, 0.42, -0.03);
    const leu = pivot(K, g, 0.3, 0.17, 0);
    leu.add(new T.Mesh(R.LEU_G, R.cM));
    const bul = new T.Mesh(R.BUL_G, R.cM);
    bul.position.set(0.07, 0.07, 0);
    leu.add(bul);
    const mains = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.1, -0.06, sd * 0.15);
      p.scale.setScalar(1.35);
      const br = new T.Mesh(R.BRAS_G, R.cM);
      br.scale.z = sd;
      p.add(br);
      const h = voile(K, R.mainT, 0.11, 0.08, 0.05);
      h.position.set(0.05, -0.085, sd * 0.065);
      h.rotation.x = -Math.PI / 2;
      p.add(h);
      return p;
    });
    const f = { g, U, eyes, spd: rnd(0.12, 0.14), emo: [0.3, 0.75], bouche: 0.3, avant: 0.42, bec: [0.43, -0.03, 0], ancH: 0.6 };
    f.spd0 = f.spd;
    K.hitOn(m.body, f);
    let t = 0, prom = 0, sal = 0, gob = 0, wv = 0, assis = 0;
    f.tap = () => ((sal = 2), (f.pause = f.busy = 2), K.emote(f, "heart"));
    f.repas = () => (gob = 0.4);
    f.vToc = (q, v) => {
      v.dz = 0.08 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.37, 0.24, 0], 0.45);
    };
    f.vLire = () => (wv = 1);
    f.update = (dt) => {
      t += dt;
      const oy = fond(K, f, dt, 0.13 * f.sc);
      f.spd = f.mange ? 0.26 : f.spd0;
      if (K.sigPret(f, dt, 10, 18)) (prom = 5), (f.busy = 5);
      nage(K, f, dt, 1.6, 0.6);
      U.uA.value *= 0.3;
      const v = Math.hypot(f.vel.x, f.vel.z);
      let wk = Math.min(1, v * 8), pa = f.pitch * (1 - f.w), wh = 0;
      if (prom > 0) {
        prom = Math.max(0, prom - dt);
        f.busy = prom;
        const q = 1 - prom / 5;
        if (q < 0.6) (f.pos.x += Math.cos(f.yaw) * 0.08 * dt), (f.pos.z -= Math.sin(f.yaw) * 0.08 * dt), (wk = 1);
        else (assis = Math.min(1, (q - 0.6) / 0.15)), (wk = 0);
      } else assis *= Math.exp(-dt * 3);
      if (sal > 0) (sal = Math.max(0, sal - dt)), (wh = bump(1 - sal / 2, 0, 1));
      if (gob > 0) gob = Math.max(0, gob - dt);
      if (f.vis) {
        wv = Math.max(0, wv - dt * 1.5);
        wh = Math.max(wh, f.vis.ph === "tour" ? 0.8 : wv);
        wk = f.vis.ph === "arr" || f.vis.ph === "dep" ? 1 : 0;
      }
      mains.forEach((p, i) => {
        const a = t * 7 + i * Math.PI;
        p.rotation.z = 0.5 * wk * Math.sin(a);
        p.rotation.x = (i ? 1 : -1) * 0.25 * wk * Math.max(0, Math.cos(a));
        if (i === 0 && wh > 0) (p.rotation.x = -1.6 * wh), (p.rotation.z = 0.4 * Math.sin(t * 12) * wh);
      });
      leu.rotation.z = 0.15 * Math.sin(t * 2);
      mouth.scale.y = 0.014 + (gob > 0 ? 0.02 : 0);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank * (1 - f.w), f.yaw, pa + 0.25 * assis);
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.74, 0.78), 1.1, 0.8);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     POISSON KOMBUCHA — un poisson inventé fait de kombucha : corps ambré translucide où montent des
     bulles, voile de levure trouble au fond, éclats dorés, un bouchon doré sur la tête. Il ne mange pas
     de flocons : il boit du kombucha.
     Repos : pétille plus fort et lâche un petit rot de bulles. Toucher : se brasse, son bouchon s'ouvre et un
     jet de kombucha jaillit, puis le bouchon se referme et le jet s'arrête. Repas : une petite bouteille de
     kombucha lui verse à boire, il boit à grandes gorgées. Visite : toc du bouchon ; ça pétille à chaque mot ;
     repart en laissant une traînée de bulles.
     ===================================================================================== */
  const kombuP = memo((K) => {
    const P = poisson(K), { T } = K;
    /* corps en bouteille couchée : fond arrondi, flancs droits, épaule, goulot ; le bouchon est au bout */
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.6,0.3,0.07),vec3(0.98,0.66,0.24),smoothstep(0.05,0.8,ht));
float air=smoothstep(0.86,0.9,ht)*step(vP.x,0.2);c=mix(c,vec3(0.86,0.74,0.5),air*0.7);
float tr=smoothstep(0.55,0.75,fbm(vec3(vP.x*8.0,vP.y*14.0-uT*0.1,vP.z*8.0)))*(1.0-smoothstep(0.15,0.35,ht));c=mix(c,vec3(0.45,0.26,0.1),tr*0.6);
vec2 q=vec2(vP.x*11.0+vP.z*5.0,vP.y*11.0-uT*(0.6+uC*2.0));vec2 qi=floor(q);float hs=h3(vec3(qi,5.0));vec2 qc=fract(q)-0.5-vec2(hs-0.5,0.0)*0.3;float rr=0.08+0.14*h3(vec3(qi,6.0));
float bu=step(0.6,hs)*(1.0-smoothstep(0.02,0.05,abs(length(qc)-rr)))*(1.0-air);float bh=step(0.6,hs)*(1.0-smoothstep(0.0,0.035,length(qc-vec2(-0.3,0.3)*rr)))*(1.0-air);
c=mix(c,vec3(1.0,0.96,0.85),clamp(bu*0.8+bh,0.0,1.0));
float lab=smoothstep(-0.3,-0.29,vP.x)*(1.0-smoothstep(0.03,0.04,vP.x))*smoothstep(0.2,0.24,ht)*(1.0-smoothstep(0.76,0.8,ht));
vec3 lc=vec3(0.97,0.93,0.82);float lg=length(vec2((vP.x+0.13)/0.07,(vP.y)/0.07));lc=mix(lc,vec3(0.32,0.58,0.3),(1.0-smoothstep(0.85,1.0,lg))*0.85);
lc=mix(lc,vec3(0.78,0.42,0.12),(1.0-smoothstep(0.004,0.009,abs(ht-0.3)))+(1.0-smoothstep(0.004,0.009,abs(ht-0.7))));
lc=mix(lc,vec3(0.95,0.75,0.3),(1.0-smoothstep(0.35,0.5,lg))*0.9);
c=mix(c,lc,lab);
c+=0.5*pow(1.0-irs,2.0)*vec3(1.0,0.85,0.55);
c+=vec3(1.0)*0.55*(1.0-smoothstep(0.015,0.03,abs(ht-0.74)))*(1.0-lab)*step(vP.x,0.3);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const prof = [[0, -0.47], [0.1, -0.465], [0.17, -0.44], [0.2, -0.4], [0.2, 0.1], [0.19, 0.15], [0.15, 0.22], [0.1, 0.27], [0.075, 0.31], [0.07, 0.42], [0.08, 0.43], [0.08, 0.46], [0, 0.46]];
    const bodyG = new T.LatheGeometry(prof.map(([r, x]) => new T.Vector2(r, x)), 40).rotateZ(-Math.PI / 2);
    const pal = ["rgba(255,190,90,.75)", "rgba(230,140,40,.45)", "rgba(255,235,190,.55)"];
    const FINS = nageoires(K, P, { pal, queue: [0.26, 0.32, -0.45], pec: [0.12, 0.07, 0.12, -0.08, 0.17] });
    const capM = matS(K, 0xffffff, "kombuchaBouchon", "#include <color_fragment>\nfloat a=atan(vS.z,vS.x);vec3 c=mix(vec3(0.95,0.75,0.3),vec3(0.7,0.48,0.15),step(0.5,fract(a*3.183)));c=mix(c,vec3(1.0,0.88,0.5),smoothstep(0.012,0.018,vS.y));diffuseColor.rgb=pow(c,vec3(2.2));", null, null, "1.0,0.95,0.7", "0.6");
    const verre = new T.MeshToonMaterial({ color: 0xd8902e, transparent: !0, opacity: 0.8, gradientMap: K.GM });
    verre.color.convertSRGBToLinear();
    K.addRim(verre, "1.0,0.9,0.6", "0.7");
    const etq = toonM(K, 0xf4ecd8);
    return {
      P, BODY, bodyG, FINS, capM, verre, etq,
      CAP_G: new T.CylinderGeometry(0.095, 0.095, 0.045, 28).rotateZ(-Math.PI / 2).translate(0.022, -0.09, 0),
      BOUT_G: new T.LatheGeometry([[0, -0.2], [0.07, -0.2], [0.075, -0.18], [0.075, 0.04], [0.05, 0.1], [0.028, 0.13], [0.028, 0.17], [0, 0.17]].map(([x, y]) => new T.Vector2(x, y)), 24),
      ETQ_G: new T.CylinderGeometry(0.077, 0.077, 0.1, 24, 1, !0).translate(0, -0.08, 0),
      BCAP_G: new T.CylinderGeometry(0.032, 0.032, 0.02, 16).translate(0, 0.18, 0),
    };
  });
  E.kombucha = (K) => {
    const { T, V3, rnd, bump } = K, R = kombuP(K), U = { ...UU(K), uC: { value: 0 } }, m = monter(K, R, U, "1.0,0.9,0.6"), AT = AMBRE_T(K);
    const g = m.g;
    m.bm.transparent = !0;
    m.bm.opacity = 0.84;
    const eyes = [K.eye(1, 0.17, 0.07, 0.165), K.eye(-1, 0.17, 0.07, 0.165)];
    cercler(K, eyes, 0xc87820);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xa0581a, 0.3, -0.1);
    /* bouchon sur la tête, monté sur une charnière à l'arrière */
    const cap = pivot(K, g, 0.46, 0.09, 0);
    cap.add(new T.Mesh(R.CAP_G, R.capM));
    /* petite bouteille de kombucha pour le repas */
    const bout = new T.Group();
    bout.add(new T.Mesh(R.BOUT_G, R.verre), new T.Mesh(R.ETQ_G, R.etq), new T.Mesh(R.BCAP_G, R.capM));
    bout.visible = !1;
    K.SF.add(bout);
    const vol = volants(K);
    const f = { g, U, eyes, spd: rnd(0.24, 0.28), emo: [0.3, 0.75], bouche: 0.32, avant: 0.52, bec: [0.5, 0.0, 0], gueule: [0.31, -0.1, 0], ancH: 0.62 };
    K.hitOn(m.body, f);
    f.dispose = () => (vol.vider(), K.SF.remove(bout));
    let t = 0, rot = 0, rb = 0, br = 0, jet = 0, ouv = 0, boit = 0, bo0 = new V3(), gor = 0, tocC = 0, fz = 0;
    const capPt = () => f.g.localToWorld(new V3(0.49, 0.02, 0));
    f.tap = () => ((br = 2.6), (f.pause = f.busy = 2.6));
    f.boisson = () => {
      if (f.vis) return;
      boit = 4.2;
      f.pause = f.busy = 4.2;
      bo0.copy(f.pos);
      bout.visible = !0;
      f.wig = 1;
      f.joy = 1;
    };
    f.vToc = (q, v) => {
      tocC = bump(q, 0.15, 0.45) + bump(q, 0.5, 0.8);
      v.dz = 0.06 * tocC;
      if (!v.o1 && q > 0.3) (v.o1 = 1), K.onde(f, [0.5, 0.0, 0], 0.5, "rgba(255,210,120,.95)"), ding(1800);
      if (!v.o2 && q > 0.65) (v.o2 = 1), K.onde(f, [0.5, 0.0, 0], 0.5, "rgba(255,210,120,.95)"), ding(1700);
    };
    f.vLire = () => ((fz = 1), bulleV(K, vol, capPt(), rnd(0.025, 0.04), new V3(rnd(-0.05, 0.05), 0.35, 0)));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (rot = 3), (f.busy = 3), (rb = 0);
      nage(K, f, dt, 1.8, 0.9);
      U.uA.value *= 0.25;
      let C = 0.15, sh = 0, op = 0, pa = f.pitch, pop = 0;
      /* toujours un peu pétillant : une bulle s'échappe du bouchon de temps en temps */
      if (Math.random() < dt * 0.6) bulleV(K, vol, capPt(), 0.02, new V3(0, 0.25, 0));
      if (rot > 0) {
        rot = Math.max(0, rot - dt);
        f.busy = rot;
        C = 1;
        const q = 1 - rot / 3;
        if (q > 0.55 && !rb) {
          rb = 1;
          for (let i = 0; i < 7; i++) bulleV(K, vol, K.bouchePt(f, new V3()), rnd(0.03, 0.06), new V3(rnd(0.05, 0.2), rnd(0.25, 0.5), rnd(-0.1, 0.1)));
          ding(210);
          K.emote(f, "note");
        }
      }
      if (br > 0) {
        /* se brasse, le bouchon saute, le kombucha jaillit, puis le bouchon se referme */
        br = Math.max(0, br - dt);
        const q = 1 - br / 2.6;
        sh = q < 0.35 ? 0.35 * Math.sin(q * 90) * (q / 0.35) : 0;
        op = q < 0.35 ? 0 : q < 0.42 ? (q - 0.35) / 0.07 : q < 0.82 ? 1 : Math.max(0, 1 - (q - 0.82) / 0.08);
        if (q > 0.35 && !f.pp) (f.pp = 1), ding(520), K.emote(f, "bang");
        if (op > 0.6 && q < 0.82) for (let i = 0; i < 3; i++) vol.add(AT, capPt(), f.g.localToWorld(new V3(1, 0.9, 0)).sub(f.g.localToWorld(new V3())).normalize().multiplyScalar(rnd(1.2, 1.7)).add(new V3(rnd(-0.12, 0.12), 0, rnd(-0.12, 0.12))), rnd(0.035, 0.06), rnd(0.5, 0.8));
        if (q > 0.9 && f.pp === 1) (f.pp = 2), ding(330);
        C = 1.2;
      } else f.pp = 0;
      if (boit > 0) {
        /* la bouteille lui verse à boire */
        boit = Math.max(0, boit - dt);
        f.busy = boit;
        /* il se cabre goulot en l'air, son bouchon s'ouvre vers le bas et la bouteille verse dans le goulot */
        const q = 1 - boit / 4.2, mo = capPt();
        op = q < 0.14 ? 0 : q < 0.22 ? (q - 0.14) / 0.08 : q < 0.86 ? 1 : Math.max(0, 1 - (q - 0.86) / 0.07);
        if (q > 0.14 && !f.pb) (f.pb = 1), ding(520);
        if (q > 0.92 && f.pb === 1) (f.pb = 2), ding(330);
        const vis = Math.min(1, q / 0.12, (1 - q) / 0.1);
        bout.scale.setScalar(Math.max(0.001, vis) * f.sc * 1.4);
        bout.position.set(mo.x + 0.12, mo.y + 0.55 * f.sc, mo.z);
        bout.rotation.set(0, 0, 0.3 + 1.7 * Math.min(1, Math.max(0, (q - 0.12) / 0.15)) * (q < 0.88 ? 1 : (1 - q) / 0.12));
        const bec = bout.localToWorld(new V3(0, 0.19, 0));
        if (q > 0.27 && q < 0.85) {
          for (let i = 0; i < 2; i++) vol.add(AT, bec, mo.clone().sub(bec).normalize().multiplyScalar(1.6), rnd(0.03, 0.045), 0.32);
          gor += dt;
          if (gor > 0.45) (gor = 0), ding(380 + rnd(0, 60));
        }
        pa = 1.15 * Math.min(1, q / 0.16) * (q < 0.9 ? 1 : (1 - q) / 0.1);
        if (q > 0.3 && q < 0.85 && Math.random() < dt * 5) bulleV(K, vol, f.g.localToWorld(new V3(rnd(-0.2, 0.3), rnd(-0.08, 0.08), 0.12)), 0.015, new V3(0, 0.12, 0));
        C = 0.8;
        if (boit <= 0) (bout.visible = !1), (f.pb = 0), K.emote(f, "heart"), burstCoeur();
      }
      if (f.vis) {
        if (f.vis.ph === "toc") pa = -0.12 * tocC;
        fz = Math.max(0, fz - dt * 2);
        C = 0.3 + fz;
        if (f.vis.ph === "dep" && Math.random() < dt * 14) bulleV(K, vol, f.g.localToWorld(new V3(-0.35, 0, 0)), 0.03, new V3(0, 0.2, 0));
      }
      U.uC.value += (C - U.uC.value) * Math.min(1, dt * 4);
      ouv += (op - ouv) * Math.min(1, dt * 20);
      /* charnière en haut quand il se brasse, en bas quand il boit (le bouchon s'ouvre vers le bas) */
      const bas = boit > 0;
      cap.position.y = bas ? -0.09 : 0.09;
      cap.children[0].position.y = bas ? 0.18 : 0;
      cap.rotation.z = (bas ? -1.9 : 1.9) * ouv;
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + sh, f.yaw + sh * 0.5, pa);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    const burstCoeur = () => K.burst(K.bouchePt(f, new V3()), 4);
    K.place(f, rnd(0.7, 0.74), 1.6, 0.8);
    return f;
  };
  /* ---------- lot 14 : poisson-limace bosselé, poisson-chauve-souris à lèvres rouges, Pompidou, poisson-scie ---------- */
  const SABLE_T = memo((K) =>
    K.tex(32, 32, (g) => {
      const r = g.createRadialGradient(16, 16, 1, 16, 16, 15);
      r.addColorStop(0, "rgba(235,215,170,.85)");
      r.addColorStop(1, "rgba(220,195,150,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 32, 32);
    }),
  );
  const ECLATS_T = memo((K) =>
    ["#e84a4a", "#3a8ae8", "#f2c230", "#3ab86a", "#3a3d48"].map((c) =>
      K.tex(16, 16, (g) => {
        g.fillStyle = c;
        g.fillRect(4, 4, 8, 8);
      }),
    ),
  );

  /* =====================================================================================
     POISSON-LIMACE BOSSELÉ (Careproctus colliculi) — petit poisson des abysses rose translucide, grosse tête
     ronde couverte de petites bosses, grands yeux bleutés, corps qui s'effile en têtard, longues dorsale et
     anale qui rejoignent la queue, organes qu'on devine par transparence, ventouse sous le ventre.
     Repos : se ventouse au fond et tremblote comme une gelée. Toucher : gigote comme un flan et rougit.
     Repas : aspire le flocon, les joues gonflées. Visite : s'écrase doucement contre la vitre ; rougit à
     chaque mot ; repart en ondulant.
     ===================================================================================== */
  const limaceP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.95)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.82,0.84),vec3(0.96,0.56,0.64),smoothstep(0.2,0.8,ht));
c=mix(c,vec3(1.0,0.9,0.9),smoothstep(-0.1,-0.45,vP.x)*0.5);
float org=(1.0-smoothstep(0.05,0.11,length(vec2((vP.x-0.06)*0.8,(vP.y+0.07)*1.3))));c=mix(c,vec3(0.62,0.22,0.3),org*0.45);
float hb=max(0.0,sin(vP.x*38.0)*cos(atan(vP.z,vP.y)*5.0))*step(0.0,vP.x)*smoothstep(0.5,0.75,ht);c=mix(c,vec3(1.0,0.92,0.94),hb*0.55);
float jo=1.0-smoothstep(0.03,0.07,length(vec2(vP.x-0.2,abs(vP.z)-0.17)*vec2(1.0,1.4)));c=mix(c,vec3(1.0,0.42,0.52),jo*uL*0.8);
c+=0.35*pow(1.0-irs,2.0)*vec3(1.0,0.85,0.9);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.56, 0.36, 0.12, 0.25, 2.2, 0.85];
    const bodyG = deform(P.bodyGeo(...G, 0.95, 64, 30), (x, y, z) => {
      const a = Math.atan2(z, y), b = x > 0 && y > 0 ? 1 + 0.07 * Math.max(0, Math.sin(x * 38) * Math.cos(a * 5)) : 1;
      return [x, y * b, z * b];
    });
    const prof = P.profil(...G);
    const pal = ["rgba(255,190,200,.7)", "rgba(240,140,160,.4)", "rgba(255,230,235,.5)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.56, 0.1, -0.26, 0], dorsH: (u) => 0.1 - 0.03 * u, anal: [0.5, 0.09, -0.3, 0], analH: (u) => 0.09 - 0.02 * u, pec: [0.2, 0.17, 0.12, -0.1, 0.2] }),
      FP(K, finX(K, ronde, { cs: [[0, "rgba(255,190,200,.75)"], [1, "rgba(240,140,160,.4)"]], ray: "rgba(255,230,235,.35)", ax: 300, ay: 128, a0: 2.6, a1: 3.7 }), 0.18, 0.16, -0.62, 0, [-0.54, 0]),
    ];
    const vent = toonM(K, 0xffc8d2, { transparent: !0, opacity: 0.85 });
    return { P, BODY, bodyG, FINS, vent, VENT_G: new T.TorusGeometry(0.06, 0.016, 8, 20).rotateX(Math.PI / 2).translate(0.1, -0.22, 0) };
  });
  E.limace = (K) => {
    const { T, V3, rnd, bump, B } = K, R = limaceP(K), U = UU(K), m = monter(K, R, U, "1.0,0.85,0.9");
    const g = m.g, eyes = [K.eye(1, 0.25, 0.06, 0.16), K.eye(-1, 0.25, 0.06, 0.16)];
    cercler(K, eyes, 0x7fb4e0);
    eyes.forEach((e) => g.add(e.g));
    const mouth = bouche(K, g, 0xd86a80, 0.36, -0.04);
    g.add(new T.Mesh(R.VENT_G, R.vent));
    const f = { g, U, eyes, spd: rnd(0.16, 0.19), emo: [0.25, 0.65], bouche: 0.3, avant: 0.36, bec: [0.37, -0.04, 0], ancH: 0.55, portion: 3 };
    K.hitOn(m.body, f);
    let t = 0, rep = 0, jw = 0, jt = 0, gob = 0, ecr = 0, rou = 0;
    f.tap = () => ((jw = 1), (jt = 0), (rou = 2.2), (f.pause = f.busy = 1.6), K.emote(f, "heart"), ding(900));
    f.repas = () => (gob = 0.5);
    f.vToc = (q, v) => {
      ecr = bump(q, 0.15, 0.85);
      v.dz = 0.05 * ecr;
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.36, 0, 0], 0.5, "rgba(255,190,205,.9)");
    };
    f.vLire = () => ((rou = 1), (jw = Math.max(jw, 0.35)));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (rep = 5), (f.busy = 5), (f.libreFond = 0);
      let oy = 0;
      if (rep > 0) {
        /* se ventouse au fond et tremblote */
        rep = Math.max(0, rep - dt);
        f.busy = rep;
        oy = fond(K, f, dt, 0.2 * f.sc);
        if (rep < 3.2) jw = Math.max(jw, 0.18);
      }
      nage(K, f, dt, 1.4, 0.7);
      U.uA.value *= 0.7;
      jt += dt * 13;
      jw *= Math.exp(-dt * 1.6);
      if (gob > 0) gob = Math.max(0, gob - dt);
      rou = Math.max(0, rou - dt * 0.8);
      let L = Math.min(1, rou);
      if (f.vis && f.vis.ph === "lire") L = Math.max(L, 0.6);
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 6);
      const s = jw * Math.sin(jt), gb = gob > 0 ? bump(1 - gob / 0.5, 0, 1) : 0;
      g.scale.set(f.sc * (1 + 0.12 * s - 0.18 * ecr), f.sc * (1 - 0.1 * s + 0.08 * ecr), f.sc * (1 - 0.06 * s + 0.12 * ecr + 0.12 * gb));
      mouth.scale.y = 0.012 + 0.02 * gb;
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank, f.yaw, f.pitch + (rep > 0 ? -0.08 : 0));
      K.blinkUpd(f, dt, 1.35);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.72, 0.76), 1.1, 0.8);
    return f;
  };

  /* =====================================================================================
     POISSON-CHAUVE-SOURIS À LÈVRES ROUGES (Ogcocephalus darwini) — corps aplati brun gris granuleux, bande
     sombre sur le dos, ventre pâle, petite corne au-dessus de la bouche, grosses lèvres rouge vif ; il
     marche au fond sur ses pectorales et ses pelviennes comme sur des pattes.
     Repos : se promène puis se pose sur ses pattes, lèvres pincées, son leurre frétille sous la corne.
     Toucher : fait un bisou (lèvres en cœur). Repas : marche jusqu'au flocon et le cueille des lèvres.
     Visite : fait un bisou à la vitre (trace de lèvres) ; lèvres en cœur à chaque mot ; repart en marchant.
     ===================================================================================== */
  const levresP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/1.6)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.95,0.9,0.84),vec3(0.55,0.44,0.36),smoothstep(0.35,0.55,ht));
c=mix(c,vec3(0.3,0.22,0.18),(1.0-smoothstep(0.03,0.06,abs(vP.z)))*smoothstep(0.6,0.75,ht)*step(vP.x,0.3));
float gr=smoothstep(0.55,0.8,vn(vP*60.0));c=mix(c,c*1.25+vec3(0.05),gr*0.45*smoothstep(0.4,0.6,ht));
float ta=step(0.82,h3(floor(vP*28.0)+4.0))*smoothstep(0.45,0.6,ht);c=mix(c,vec3(0.92,0.86,0.76),ta*0.6);
c+=0.12*(1.0-irs)*vec3(1.0,0.85,0.7);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.5, 0.4, 0.1, 0.16, 1.5, 1.0];
    const bodyG = deform(P.bodyGeo(...G, 1.6, 56, 28), (x, y, z) => [x, y < 0 ? y * 0.55 : y, z * (x > 0 ? 1 : 1 - 0.35 * Math.min(1, -x / 0.5))]);
    const prof = P.profil(...G);
    const pal = ["rgba(150,120,95,.88)", "rgba(100,78,62,.55)", "rgba(230,215,190,.5)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.12, 0.06, -0.3, 0] }),
      FP(K, finX(K, ronde, { cs: [[0, "rgba(150,120,95,.9)"], [1, "rgba(100,78,62,.6)"]], ray: "rgba(240,225,200,.4)", ax: 300, ay: 128, a0: 2.6, a1: 3.7 }), 0.17, 0.15, -0.58, 0, [-0.5, 0]),
    ];
    const main = (g) => {
      g.moveTo(0, 128);
      g.bezierCurveTo(60, 10, 220, 0, 252, 70);
      g.bezierCurveTo(256, 150, 240, 230, 160, 240);
      g.bezierCurveTo(80, 236, 30, 200, 0, 128);
    };
    return {
      P, BODY, bodyG, FINS,
      mainT: finX(K, main, { cs: [[0, "rgba(160,130,104,.95)"], [1, "rgba(110,86,70,.85)"]], ray: "rgba(60,40,30,.6)", rw: 4, n: 6, ax: -20, ay: 128, a0: -0.6, a1: 0.6 }),
      BRAS_G: tube(K, [[0, 0, 0], [0.03, -0.04, 0.05], [0.06, -0.08, 0.08]], 0.02),
      LEV_G: new T.TorusGeometry(0.055, 0.03, 10, 20).scale(1, 0.75, 1.25).rotateY(Math.PI / 2),
      CORNE_G: new T.ConeGeometry(0.025, 0.11, 10).rotateZ(-1.1).translate(0.43, 0.06, 0),
      LEU_G: sph(K, 0.014, 0.01, 0.018, 0, 0, 0, 10, 8),
      levM: toonM(K, 0xe82838),
      cM: toonM(K, 0x8e7260),
    };
  });
  E.levres = (K) => {
    const { T, V3, rnd, bump, B } = K, R = levresP(K), U = UU(K), m = monter(K, R, U, "1.0,0.9,0.8");
    const g = m.g, eyes = [K.eye(1, 0.27, 0.11, 0.1), K.eye(-1, 0.27, 0.11, 0.1)];
    cercler(K, eyes, 0x6aa86a);
    eyes.forEach((e) => g.add(e.g));
    const lev = pivot(K, g, 0.4, -0.03, 0);
    lev.add(new T.Mesh(R.LEV_G, R.levM));
    const corne = new T.Mesh(R.CORNE_G, R.cM);
    g.add(corne);
    const leu = new T.Mesh(R.LEU_G, R.levM);
    g.add(leu);
    const pattes = [[0.08, 1, 1.3], [0.08, -1, 1.3], [-0.1, 1, 0.8], [-0.1, -1, 0.8]].map(([x, sd, k]) => {
      const p = pivot(K, g, x, -0.06, sd * 0.13);
      p.scale.setScalar(k);
      const br = new T.Mesh(R.BRAS_G, R.cM);
      br.scale.z = sd;
      p.add(br);
      const h = voile(K, R.mainT, 0.12, 0.09, 0.05);
      h.position.set(0.06, -0.085, sd * 0.08);
      h.rotation.x = -Math.PI / 2;
      p.add(h);
      return p;
    });
    const f = { g, U, eyes, spd: rnd(0.11, 0.13), emo: [0.3, 0.75], bouche: 0.3, avant: 0.44, bec: [0.45, -0.03, 0], ancH: 0.5 };
    f.spd0 = f.spd;
    K.hitOn(m.body, f);
    let t = 0, prom = 0, bis = 0, gob = 0, mot = 0, assis = 0;
    const bisou = (n) => {
      for (let i = 0; i < n; i++) setTimeout(() => K.burst(lev.localToWorld(new V3(0.06, 0, 0)), 1), i * 160);
    };
    f.tap = () => ((bis = 1.8), (f.pause = f.busy = 1.8), K.emote(f, "heart"), setTimeout(() => (ding(1300), bisou(3)), 500));
    f.repas = () => (gob = 0.45);
    f.vToc = (q, v) => {
      bis = Math.max(bis, 0.01);
      v.dz = 0.07 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.42) (v.o1 = 1), K.marque(f, [0.46, -0.03, 0], "a3levres", 5000), ding(1300), K.onde(f, [0.46, -0.03, 0], 0.4, "rgba(255,120,140,.9)");
    };
    f.vLire = () => (mot = 1);
    f.update = (dt) => {
      t += dt;
      const oy = fond(K, f, dt, 0.12 * f.sc);
      f.spd = f.mange ? 0.24 : f.spd0;
      if (K.sigPret(f, dt, 10, 18)) (prom = 5.5), (f.busy = 5.5);
      nage(K, f, dt, 1.5, 0.6);
      U.uA.value *= 0.3;
      const v = Math.hypot(f.vel.x, f.vel.z);
      let wk = Math.min(1, v * 8), pu = 0;
      if (prom > 0) {
        prom = Math.max(0, prom - dt);
        f.busy = prom;
        const q = 1 - prom / 5.5;
        if (q < 0.5) (f.pos.x += Math.cos(f.yaw) * 0.07 * dt), (f.pos.z -= Math.sin(f.yaw) * 0.07 * dt), (wk = 1);
        else (assis = Math.min(1, (q - 0.5) / 0.12)), (wk = 0), (pu = 0.5);
      } else assis *= Math.exp(-dt * 3);
      if (bis > 0) (bis = Math.max(0, bis - dt)), (pu = Math.max(pu, bump(1 - bis / 1.8, 0.1, 0.9)));
      if (f.vis) {
        mot = Math.max(0, mot - dt * 1.6);
        if (f.vis.ph === "toc") pu = 1;
        else pu = Math.max(pu, mot);
        wk = f.vis.ph === "arr" || f.vis.ph === "dep" ? 1 : 0;
      }
      const gb = gob > 0 ? ((gob = Math.max(0, gob - dt)), bump(1 - gob / 0.45, 0, 1)) : 0;
      lev.scale.set(1 + 0.6 * pu + 0.3 * gb, 1 - 0.3 * pu + 0.4 * gb, 1 - 0.35 * pu);
      lev.position.x = 0.4 + 0.04 * pu;
      pattes.forEach((p, i) => {
        const a = t * 6 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0);
        p.rotation.z = 0.45 * wk * Math.sin(a) + 0.15 * assis;
        p.rotation.x = (i % 2 ? 1 : -1) * 0.2 * wk * Math.max(0, Math.cos(a));
      });
      leu.position.set(0.45 + 0.015 * Math.sin(t * (prom > 0 ? 14 : 3)), 0.0, 0);
      f.g.position.copy(f.pos);
      f.g.position.y += oy + 0.03 * assis;
      f.g.rotation.set(f.bank * (1 - f.w), f.yaw, f.pitch * (1 - f.w) + 0.12 * assis);
      K.blinkUpd(f, dt, 0.85);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.82, 0.86), 1.2, 0.9);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };

  /* =====================================================================================
     POMPIDOU — poisson-chien inventé : corps doré au pelage doux, museau de chien et truffe noire, oreilles
     tombantes, grande barbe noire, queue qu'il remue comme un chien. Il ne mange pas de flocons : il mange
     des manettes de jeux vidéo.
     Repos : halète la langue pendante et remue la queue, petit « ouaf ». Toucher : recrache une manette, se
     retourne et la frappe d'un grand coup de queue : elle revole à l'autre bout de l'aquarium. Repas : des
     manettes tombent, il les croque une à une. Visite : boop de la truffe ; remue la queue à chaque mot ;
     repart en frétillant.
     ===================================================================================== */
  const pompiP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.9)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(1.0,0.92,0.78),vec3(0.86,0.6,0.32),smoothstep(0.3,0.65,ht));
c=mix(c,vec3(0.62,0.4,0.2),smoothstep(0.75,0.95,ht));
float poil=fbm(vec3(vP.x*9.0,kAng*30.0,vP.z*6.0));c*=0.88+0.24*smoothstep(0.35,0.75,poil);
float ta=1.0-smoothstep(0.08,0.12,length(vec2((vP.x+0.12)*1.0,(kAng-0.45)*0.35)));c=mix(c,vec3(0.5,0.3,0.15),ta*0.5);
c+=0.15*(1.0-irs)*vec3(1.0,0.85,0.6);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.55, 0.42, 0.06, 0.27, 1.9, 1.4];
    const bodyG = P.bodyGeo(...G, 0.9, 64, 30), prof = P.profil(...G);
    const pal = ["rgba(220,160,90,.92)", "rgba(170,110,55,.6)", "rgba(255,235,200,.5)"];
    const queue = (g) => {
      g.moveTo(256, 100);
      g.bezierCurveTo(170, 60, 60, 20, 6, 70);
      g.bezierCurveTo(40, 128, 40, 128, 6, 186);
      g.bezierCurveTo(60, 236, 170, 196, 256, 156);
    };
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.3, 0.1, -0.12, 0], dorsH: (u) => 0.06 + 0.06 * u, pec: [0.14, 0.09, 0.16, -0.1, 0.2] }),
      FP(K, finX(K, queue, { cs: [[0, "rgba(225,165,95,.95)"], [1, "rgba(160,100,50,.7)"]], ray: "rgba(255,230,190,.35)", ax: 300, ay: 128, a0: 2.6, a1: 3.7 }), 0.3, 0.3, -0.68, 0, [-0.54, 0]),
    ];
    const poilM = toonM(K, 0xd9a060), noir = toonM(K, 0x26201e), rose = toonM(K, 0xf07890);
    const oreT = K.tex(64, 128, (g) => {
      const r = g.createLinearGradient(0, 0, 0, 128);
      r.addColorStop(0, "#c08848");
      r.addColorStop(1, "#8a5a2c");
      g.fillStyle = r;
      g.beginPath();
      g.ellipse(32, 64, 28, 62, 0, 0, Math.PI * 2);
      g.fill();
    });
    const oreM = new T.MeshToonMaterial({ map: oreT, transparent: !0, side: T.DoubleSide, gradientMap: K.GM, alphaTest: 0.3 });
    const manM = toonM(K, 0x3a3d48), blanc = toonM(K, 0xeef0f4);
    const btn = [0xe84a4a, 0x3a8ae8, 0xf2c230, 0x3ab86a].map((c) => toonM(K, c));
    return {
      P, BODY, bodyG, FINS, poilM, noir, rose, oreM, manM, blanc, btn,
      MUS_G: sph(K, 0.17, 0.12, 0.14, 0.48, -0.02, 0, 20, 14),
      TRUF_G: sph(K, 0.045, 0.036, 0.055, 0.64, 0.04, 0, 14, 10),
      MAC_G: sph(K, 0.1, 0.035, 0.09, 0.08, -0.01, 0, 16, 10),
      ORE_G: new T.PlaneGeometry(0.12, 0.3).translate(0, -0.13, 0),
      BAR_G: sph(K, 1, 1, 1, 0, 0, 0, 12, 9),
      LAN_G: sph(K, 0.05, 0.012, 0.035, 0.05, 0, 0, 12, 8),
      MAN_G: sph(K, 0.07, 0.032, 0.12, 0, 0, 0, 18, 10),
      POI_G: sph(K, 0.055, 0.04, 0.05, 0, 0, 0, 12, 8),
      CRX_G: new T.BoxGeometry(0.012, 0.012, 0.05),
      BTN_G: sph(K, 0.011, 0.008, 0.011, 0, 0, 0, 10, 6),
    };
  });
  E.pompidou = (K) => {
    const { T, V3, rnd, bump, B } = K, R = pompiP(K), U = UU(K), m = monter(K, R, U, "1.0,0.9,0.7");
    const g = m.g, eyes = [K.eye(1, 0.36, 0.1, 0.17), K.eye(-1, 0.36, 0.1, 0.17)];
    cercler(K, eyes, 0x8a5a2a);
    eyes.forEach((e) => g.add(e.g));
    const mus = new T.Mesh(R.MUS_G, R.poilM);
    g.add(mus);
    g.add(new T.Mesh(R.TRUF_G, R.noir));
    const mac = pivot(K, g, 0.42, -0.09, 0);
    mac.add(new T.Mesh(R.MAC_G, R.poilM));
    const lan = pivot(K, mac, 0.12, -0.02, 0);
    lan.add(new T.Mesh(R.LAN_G, R.rose));
    lan.visible = !1;
    /* grande barbe noire : touffes sous la mâchoire */
    /* barbe : touffe de poils ronde et ébouriffée (boules qui se chevauchent) */
    [[0.1, -0.06, 0, 0.075], [0.04, -0.05, 0.06, 0.06], [0.04, -0.05, -0.06, 0.06], [0.14, -0.04, 0.045, 0.05], [0.14, -0.04, -0.045, 0.05], [0.08, -0.11, 0.03, 0.05], [0.08, -0.11, -0.03, 0.05], [0.11, -0.15, 0, 0.04], [-0.01, -0.03, 0.08, 0.045], [-0.01, -0.03, -0.08, 0.045], [0.16, -0.08, 0, 0.045]].forEach(([x, y, z, r]) => {
      const b = new T.Mesh(R.BAR_G, R.noir);
      b.position.set(x, y, z);
      b.scale.set(r, r * 1.1, r);
      mac.add(b);
    });
    const oreilles = [1, -1].map((sd) => {
      const p = pivot(K, g, 0.2, 0.2, sd * 0.2);
      const o = new T.Mesh(R.ORE_G, R.oreM);
      o.rotation.y = sd * 1.25;
      p.add(o);
      return p;
    });
    /* manette (repas et toucher) */
    const manette = () => {
      const mg = new T.Group();
      mg.add(new T.Mesh(R.MAN_G, R.manM));
      [1, -1].forEach((sd) => {
        const p = new T.Mesh(R.POI_G, R.manM);
        p.position.set(-0.04, -0.012, sd * 0.1);
        mg.add(p);
      });
      const cx = new T.Mesh(R.CRX_G, R.blanc), cz = new T.Mesh(R.CRX_G, R.blanc);
      cx.position.set(0, 0.032, -0.06);
      cz.position.set(0, 0.032, -0.06);
      cz.rotation.y = Math.PI / 2;
      mg.add(cx, cz);
      [[0.02, 0.055], [-0.02, 0.055], [0, 0.075], [0, 0.035]].forEach(([x, z], i) => {
        const b = new T.Mesh(R.BTN_G, R.btn[i]);
        b.position.set(x, 0.032, z);
        mg.add(b);
      });
      mg.visible = !1;
      K.SF.add(mg);
      return mg;
    };
    const man = manette(), vol = volants(K), ECL = ECLATS_T(K);
    const f = { g, U, eyes, spd: rnd(0.26, 0.3), emo: [0.3, 0.75], bouche: 0.36, avant: 0.66, bec: [0.66, 0.03, 0], gueule: [0.55, -0.09, 0], ancH: 0.7 };
    K.hitOn(m.body, f);
    K.hitOn(mus, f);
    f.dispose = () => (vol.vider(), K.SF.remove(man));
    let t = 0, hal = 0, tir = 0, rep = 0, rk = -1, wag = 0, mot = 0, sp = 0, mv = new V3(), mvol = 0, dir = new V3();
    const ouaf = () => {
      try {
        sfx(330, 0.05);
        setTimeout(() => sfx(250, 0.05), 110);
      } catch (x) {}
    };
    const croque = (p) => {
      crunch();
      for (let i = 0; i < 6; i++) vol.add(ECL[i % 5], p, new V3(rnd(-0.5, 0.5), rnd(0.1, 0.6), rnd(-0.3, 0.3)), rnd(0.03, 0.05), 0.9, rnd(-6, 6));
    };
    f.tap = () => {
      if (tir > 0) return;
      tir = 3;
      f.pause = f.busy = 3;
      dir.set(Math.cos(f.yaw), 0, -Math.sin(f.yaw));
      /* recrache vers le côté où il y a de la place */
      if (Math.sign(dir.x) === Math.sign(f.pos.x) && Math.abs(f.pos.x) > 0.6) (f.yaw += Math.PI), dir.negate();
      mvol = 0;
    };
    f.boisson = () => {
      if (f.vis) return;
      rep = 4.8;
      rk = -1;
      f.pause = f.busy = 4.8;
      f.joy = 1;
    };
    f.vToc = (q, v) => {
      v.dz = 0.08 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.6, 0.03, 0], 0.45, "rgba(255,230,190,.9)"), ding(1500);
    };
    f.vLire = () => ((mot = 1), (wag = Math.max(wag, 0.8)));
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (hal = 4.5), (f.busy = 4.5), setTimeout(ouaf, 1200);
      nage(K, f, dt, 1.8, 0.9);
      let jaw = 0, sp2 = 0, ore = 0;
      wag = Math.max(0, wag - dt * 0.5);
      if (hal > 0) (hal = Math.max(0, hal - dt)), (f.busy = hal), (wag = 1), (jaw = 0.25 + 0.06 * Math.sin(t * 16)), (ore = 0.3);
      lan.visible = hal > 0;
      if (rep > 0) {
        /* trois manettes tombent, il les croque une à une */
        rep = Math.max(0, rep - dt);
        f.busy = rep;
        const T0 = 4.8 - rep, k = Math.min(2, Math.floor(T0 / 1.5)), q = (T0 - k * 1.5) / 1.5;
        const mo = K.bouchePt(f, new V3());
        if (k !== rk) (rk = k), (man.visible = !0);
        if (q < 0.65) {
          const u = q / 0.65;
          man.position.set(mo.x + 0.08, mo.y + 0.9 * (1 - u * u), mo.z);
          man.rotation.set(0.4 * Math.sin(t * 3), t * 1.5, 0.3);
          man.scale.setScalar(f.sc * 1.3);
          jaw = 0.5 * Math.min(1, u * 1.5);
        } else {
          if (man.visible) (man.visible = !1), croque(mo), f.joy = 1;
          jaw = 0.5 * Math.abs(Math.sin((q - 0.65) * 30)) * (1 - q);
        }
        wag = 1;
        if (rep <= 0) (man.visible = !1), K.emote(f, "heart"), ouaf();
      }
      if (tir > 0) {
        /* recrache, se retourne, coup de queue : la manette revole */
        tir = Math.max(0, tir - dt);
        f.busy = tir;
        const q = 1 - tir / 3, mo = K.bouchePt(f, new V3());
        if (q < 0.12) {
          jaw = 0.6 * bump(q, 0, 0.12);
          if (!man.visible) (man.visible = !0), mv.copy(mo), man.scale.setScalar(f.sc * 1.3), ding(420);
          mv.addScaledVector(dir, dt * 1.6);
        } else if (q < 0.42) {
          sp2 = Math.PI * ease(Math.min(1, (q - 0.18) / 0.22));
          mv.addScaledVector(dir, dt * 0.25 * (1 - q));
        } else if (q < 0.5) {
          sp2 = Math.PI - 0.7 * Math.sin(((q - 0.42) / 0.08) * Math.PI);
          if (!mvol && q > 0.46) (mvol = 1), K.emote(f, "bang"), sfx(160, 0.07), K.onde(f, [-0.6, 0, 0], 0.6);
        } else sp2 = Math.PI * (1 - ease(Math.min(1, (q - 0.62) / 0.3)));
        if (mvol) {
          mv.addScaledVector(dir, dt * 6 * Math.max(0.15, 1 - (q - 0.46) * 2));
          mv.y += dt * (0.6 - (q - 0.46) * 3);
          if (Math.abs(mv.x) > B.x + 0.4) (mv.x = Math.sign(mv.x) * (B.x + 0.4)), mvol === 1 && ((mvol = 2), sfx(520, 0.05));
          man.rotation.set(t * 9, t * 6, 0);
        } else man.rotation.set(0, f.yaw, 0);
        man.position.copy(mv);
        const vis = q < 0.85 ? 1 : (1 - q) / 0.15;
        man.scale.setScalar(Math.max(0.001, vis) * f.sc * 1.3);
        if (tir <= 0) man.visible = !1;
        wag = 0.3;
      }
      sp += (sp2 - sp) * Math.min(1, dt * 14);
      if (f.vis) {
        mot = Math.max(0, mot - dt * 1.5);
        ore = 0.4 * mot;
        if (f.vis.ph === "arr" || f.vis.ph === "dep") wag = 0.7;
      }
      /* la queue remue comme celle d'un chien */
      if (wag > 0.05) (U.uT.value += dt * 14 * wag), (U.uA.value = Math.max(U.uA.value, 0.2 * wag));
      mac.rotation.z = -jaw;
      oreilles.forEach((o, i) => ((o.rotation.z = 0.25 * Math.sin(t * 5 + i) * (0.3 + wag) - ore), (o.rotation.x = (i ? 1 : -1) * (0.15 + 0.1 * Math.sin(t * 3 + i)))));
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank, f.yaw + sp, f.pitch);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.86, 0.9), 1.6, 0.9);
    return f;
  };

  /* =====================================================================================
     POISSON-SCIE — long corps de requin aplati devant comme une raie, dos gris ardoise, ventre crème, deux
     grandes dorsales, larges pectorales, queue de requin, et le long rostre plat bordé de dents.
     Repos : posé sur le sable, balaie doucement le fond de sa scie (nuages de sable). Toucher : trois coups
     de scie rapides. Repas : un coup de scie vers le flocon puis il le gobe. Visite : toc du bout de la scie ;
     ses dents brillent à chaque mot ; repart en glissant au ras du sable.
     ===================================================================================== */
  const scieP = memo((K) => {
    const P = poisson(K), { T } = K;
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/1.35)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.95,0.92,0.86),vec3(0.42,0.5,0.56),smoothstep(0.4,0.52,ht));
c=mix(c,vec3(0.32,0.39,0.46),smoothstep(0.7,0.95,ht));
c*=0.94+0.1*vn(vP*14.0);
c+=0.1*(1.0-irs)*vec3(0.8,0.9,1.0);
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.9, 0.42, 0.05, 0.15, 1.6, 1.3];
    const bodyG = deform(P.bodyGeo(...G, 1.35, 80, 30), (x, y, z) => {
      const av = Math.max(0, Math.min(1, (x + 0.2) / 0.6)), ar = Math.max(0, Math.min(1, (-0.2 - x) / 0.7));
      return [x, y * (1 - 0.35 * av), z * (1 + 0.25 * av - 0.45 * ar)];
    });
    const prof = (x) => P.profil(...G)(x) * (1 - 0.35 * Math.max(0, Math.min(1, (x + 0.2) / 0.6)));
    const gris = [[0, "rgba(110,126,140,.95)"], [1, "rgba(80,96,110,.85)"]];
    const dors = (g) => {
      g.moveTo(256, 256);
      g.bezierCurveTo(220, 140, 150, 30, 70, 6);
      g.quadraticCurveTo(80, 150, 0, 250);
      g.lineTo(0, 256);
    };
    const queue = (g) => {
      g.moveTo(256, 110);
      g.bezierCurveTo(170, 70, 60, 20, 4, 8);
      g.bezierCurveTo(60, 90, 110, 140, 130, 150);
      g.bezierCurveTo(90, 190, 50, 220, 40, 236);
      g.bezierCurveTo(130, 210, 200, 180, 256, 150);
    };
    const pect = (g) => {
      g.moveTo(0, 0);
      g.bezierCurveTo(120, 20, 230, 120, 250, 250);
      g.bezierCurveTo(160, 220, 60, 200, 0, 256);
    };
    const dT = finX(K, dors, { cs: gris, ray: "rgba(150,165,178,.3)", ax: 128, ay: 400, a0: -2.2, a1: -1.0 });
    const pT = finX(K, pect, { cs: gris, ray: "rgba(150,165,178,.25)", ax: -20, ay: 0, a0: 0.2, a1: 1.3 });
    const FINS = [
      { tex: dT, geo: P.finCorps(prof, -0.2, 0.06, () => 0.24, 0), b: [0, 0], v: 1 },
      { tex: dT, geo: P.finCorps(prof, -0.66, -0.48, () => 0.18, 0), b: [0, 0], v: 1 },
      FP(K, finX(K, queue, { cs: gris, ray: "rgba(150,165,178,.3)", ax: 300, ay: 128, a0: 2.6, a1: 3.7 }), 0.4, 0.42, -1.04, 0.07, [-0.86, 0]),
    ];
    [1, -1].forEach((sd) => {
      const geo = new T.PlaneGeometry(0.38, 0.3).translate(-0.19, 0, 0);
      geo.rotateX(-Math.PI / 2 + sd * 0.12);
      geo.translate(0.18, -0.05, sd * 0.33);
      FINS.push({ tex: pT, geo: deform(geo, (x, y, z) => [x, y, z * (sd > 0 ? 1 : 1)]), b: [0.18, -0.05] });
      const g2 = new T.PlaneGeometry(0.16, 0.12).translate(-0.08, 0, 0);
      g2.rotateX(-Math.PI / 2 + sd * 0.2);
      g2.translate(-0.36, -0.06, sd * 0.17);
      FINS.push({ tex: pT, geo: g2, b: [-0.36, -0.06] });
    });
    /* rostre plat qui s'effile, dents de chaque côté */
    const L0 = 0.36, L1 = 1.32;
    const lame = deform(new T.BoxGeometry(1, 1, 1, 20, 1, 2), (x, y, z) => {
      const u = x + 0.5, X = L0 + u * (L1 - L0), w = 0.07 * (1 - 0.38 * u) * (u > 0.97 ? 0.75 : 1);
      return [X + (u > 0.97 ? 0.006 : 0), y * 0.022 * (1 - 0.4 * u), z * 2 * w];
    });
    lame.computeVertexNormals();
    const dents = [];
    for (let i = 0; i < 15; i++) {
      const u = 0.08 + i * 0.062, X = L0 + u * (L1 - L0), w = 0.07 * (1 - 0.38 * u);
      [1, -1].forEach((sd) => dents.push([X, sd * (w + 0.018), sd]));
    }
    return {
      P, BODY, bodyG, FINS, lame, dents,
      lameM: matS(K, 0xffffff, "scieLame", "#include <color_fragment>\nvec3 c=mix(vec3(0.9,0.88,0.82),vec3(0.5,0.56,0.6),smoothstep(-0.004,0.006,vS.y));diffuseColor.rgb=pow(c,vec3(2.2));", null, null, "0.85,0.92,1.0", "0.5"),
      dentM: toonM(K, 0xf4f0e4, { emissive: 0x000000 }),
      DENT_G: new T.ConeGeometry(0.011, 0.046, 6),
    };
  });
  E.scie = (K) => {
    const { T, V3, rnd, bump, B } = K, R = scieP(K), U = UU(K), m = monter(K, R, U, "0.8,0.9,1.0");
    const g = m.g, eyes = [K.eye(1, 0.22, 0.1, 0.09), K.eye(-1, 0.22, 0.1, 0.09)];
    cercler(K, eyes, 0xc8b070);
    eyes.forEach((e) => g.add(e.g));
    bouche(K, g, 0xd8b0a0, 0.3, -0.1);
    const scie = pivot(K, g, 0.36, 0.0, 0);
    const lame = new T.Mesh(R.lame, R.lameM);
    lame.position.x = -0.36;
    scie.add(lame);
    const dM = R.dentM.clone();
    R.dents.forEach(([x, z, sd]) => {
      const d = new T.Mesh(R.DENT_G, dM);
      d.rotation.x = sd * Math.PI / 2;
      d.position.set(x - 0.36, 0, z);
      scie.add(d);
    });
    const vol = volants(K), SAB = SABLE_T(K);
    const f = { g, U, eyes, spd: rnd(0.2, 0.23), emo: [0.2, 0.6], bouche: 0.28, avant: 1.32, bec: [1.32, 0, 0], gueule: [0.3, -0.1, 0], prise: [0.1, 0, 0], mord: 0.2, ancH: 0.45, portion: 4 };
    K.hitOn(m.body, f);
    K.hitOn(lame, f);
    f.dispose = () => vol.vider();
    let t = 0, rep = 0, cps = 0, swp = 0, mot = 0, gob = 0, lum = 0;
    const sable = (n) => {
      const p = f.g.localToWorld(new V3(0.9, -0.1, 0));
      for (let i = 0; i < n; i++) vol.add(SAB, p.clone().add(new V3(rnd(-0.3, 0.3), 0, rnd(-0.2, 0.2))), new V3(rnd(-0.2, 0.2), rnd(0.15, 0.4), rnd(-0.1, 0.1)), rnd(0.12, 0.22), rnd(1.2, 2));
    };
    const swish = () => {
      try {
        sfx(700, 0.03);
        setTimeout(() => sfx(500, 0.025), 60);
      } catch (x) {}
    };
    f.tap = () => ((cps = 1.6), (f.pause = f.busy = 1.6), K.emote(f, "bang"));
    f.repas = () => ((swp = 0.35), swish());
    f.vToc = (q, v) => {
      v.dz = 0.08 * bump(q, 0.2, 0.6);
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [1.32, 0, 0], 0.45), ding(1700);
    };
    f.vLire = () => (mot = 1);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (rep = 6), (f.busy = 6);
      const oy = fond(K, f, dt, 0.1 * f.sc);
      nage(K, f, dt, 1.0, 0.7);
      U.uA.value *= 0.8;
      let ry = 0.06 * Math.sin(t * 1.3);
      if (rep > 0) {
        rep = Math.max(0, rep - dt);
        f.busy = rep;
        f.vel.multiplyScalar(Math.exp(-dt * 3));
        const q = 1 - rep / 6;
        if (q > 0.15 && q < 0.9) {
          ry = 0.35 * Math.sin((q - 0.15) * 14);
          if (Math.random() < dt * 5) sable(1);
        }
        U.uA.value *= 0.5;
      }
      if (cps > 0) {
        cps = Math.max(0, cps - dt);
        const q = 1 - cps / 1.6, k = Math.floor(q * 3);
        ry = 0.55 * Math.sin(q * Math.PI * 6);
        if (k !== f._k) (f._k = k), swish(), sable(3);
      } else f._k = -1;
      if (swp > 0) (swp = Math.max(0, swp - dt)), (ry = 0.45 * Math.sin((1 - swp / 0.35) * Math.PI * 2)), (gob = 0.3);
      if (gob > 0) gob = Math.max(0, gob - dt);
      if (f.vis) {
        mot = Math.max(0, mot - dt * 1.8);
        lum = mot;
        if (f.vis.ph === "toc") ry = 0;
      } else lum *= 0.9;
      dM.emissive.setRGB(0.6 * lum, 0.6 * lum, 0.5 * lum);
      scie.rotation.y = ry;
      vol.upd(dt);
      f.g.position.copy(f.pos);
      f.g.position.y += oy;
      f.g.rotation.set(f.bank * 0.5, f.yaw, f.pitch * 0.6);
      K.blinkUpd(f, dt, 0.5);
      K.shadowUpd(f);
    };
    K.place(f, rnd(1.18, 1.22), 1.9, 0.9);
    f.pos.y = B.y0 - 0.2;
    f.pos.z = solZ(K);
    return f;
  };
  /* =====================================================================================
     NAPOLÉON (labre géant) — grand corps vert-bleu à écailles bordées plus sombres, bosse sur le front,
     grosses lèvres épaisses, dédale de lignes bleu-vert ondulées sur la tête, deux traits sombres derrière
     l'œil, caudale en éventail, longues dorsale et anale. Doux géant, curieux.
     Repos : « station de nettoyage », s'arrête tête un peu levée, bouche grande ouverte, petites étincelles
     autour des lèvres. Toucher : se tourne vers toi et fait une révérence de la bosse, deux fois.
     Repas : croque, les lèvres s'avancent et la tête tremble à chaque bouchée. Visite : un gros bisou des
     lèvres sur la vitre ; le dédale de sa tête s'illumine par mot ; repart en roulant doucement des épaules.
     ===================================================================================== */
  const napoP = memo((K) => {
    const P = poisson(K);
    const BODY = `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.46)),0.0001);float ht=kAng*0.5+0.5;` + IRIS + `
vec3 c=mix(vec3(0.55,0.78,0.62),vec3(0.16,0.52,0.5),smoothstep(0.25,0.7,ht));
c=mix(c,vec3(0.1,0.3,0.36),smoothstep(0.8,0.97,ht));
vec2 q=vec2(vP.x*16.0,kAng*4.5);q.x+=0.5*mod(floor(q.y),2.0);vec2 fq=fract(q)-0.5;
float sc=smoothstep(0.36,0.52,length(vec2(fq.x,fq.y*1.15)))*(1.0-smoothstep(0.12,0.18,vP.x));
c=mix(c,c*0.6,sc*0.75);
float tete=smoothstep(0.1,0.2,vP.x);
float dd=abs(sin(vP.x*34.0+2.6*sin(vP.y*20.0+vP.z*12.0)+0.8*sin(vP.y*45.0)));
float li=(1.0-smoothstep(0.14,0.34,dd))*tete;
c=mix(c,vec3(0.12,0.42,0.72),li*0.75);
float tr=(1.0-smoothstep(0.006,0.014,abs(vP.y-0.05-0.6*(vP.x-0.3))))*smoothstep(0.17,0.2,vP.x)*(1.0-smoothstep(0.3,0.34,vP.x));
tr+=(1.0-smoothstep(0.006,0.014,abs(vP.y+0.0-0.6*(vP.x-0.26))))*smoothstep(0.16,0.19,vP.x)*(1.0-smoothstep(0.28,0.32,vP.x));
c=mix(c,vec3(0.06,0.12,0.14),min(1.0,tr)*0.85);
c+=0.12*(1.0-irs)*vec3(0.5,1.0,0.9)+uL*0.45*vec3(0.3,1.0,0.95)*li;
diffuseColor.rgb=pow(c,vec3(2.2));
`;
    const G = [-0.6, 0.5, 0.0, 0.3, 1.6, 1.4];
    const bodyG = P.bodyGeo(...G, 0.46, 72, 30), prof = P.profil(...G);
    const pal = ["rgba(60,150,140,.88)", "rgba(20,80,90,.55)", "rgba(120,200,240,.7)"];
    const FINS = [
      ...nageoires(K, P, { pal, prof, dors: [0.8, 0.12, -0.12, 0], dorsH: (u) => 0.12 + 0.07 * u, anal: [0.42, 0.12, -0.26, 0], pec: [0.16, 0.1, 0.22, -0.08, 0.12] }),
      FP(K, finX(K, ronde, { cs: [[0, "rgba(60,150,140,.9)"], [1, "rgba(20,80,90,.7)"]], ray: "rgba(150,220,240,.45)", ax: 300, ay: 128, a0: 2.6, a1: 3.7, edge: "rgba(90,180,230,.8)", ew: 8 }), 0.32, 0.4, -0.75, 0, [-0.6, 0]),
    ];
    return {
      P, BODY, bodyG, FINS,
      BOSSE_G: sph(K, 0.19, 0.15, 0.12, 0.24, 0.24, 0, 28, 18),
      LEVH_G: sph(K, 0.07, 0.032, 0.075, 0.02, 0.018, 0, 20, 12),
      LEVB_G: sph(K, 0.065, 0.03, 0.07, 0.015, -0.022, 0, 20, 12),
      levM: toonM(K, 0x8fd0b4),
      gueuleM: toonM(K, 0x3a1c22),
    };
  });
  E.napoleon = (K) => {
    const { T, V3, rnd, bump } = K, R = napoP(K), U = UU(K), m = monter(K, R, U, "0.85,1.0,0.95");
    const g = m.g, bosse = new T.Mesh(R.BOSSE_G, m.bm);
    g.add(bosse);
    const eyes = [K.eye(1, 0.33, 0.08, 0.1), K.eye(-1, 0.33, 0.08, 0.1)];
    cercler(K, eyes, 0x2a9a8a);
    eyes.forEach((e) => g.add(e.g));
    const lev = pivot(K, g, 0.47, -0.06, 0);
    const levH = new T.Mesh(R.LEVH_G, R.levM), levB = new T.Mesh(R.LEVB_G, R.levM);
    const gueule = new T.Mesh(sph(K, 0.04, 0.03, 0.05, 0.02, 0, 0, 14, 10), R.gueuleM);
    lev.add(levH, levB, gueule);
    const f = { g, U, eyes, spd: rnd(0.2, 0.23), emo: [0.3, 0.8], bouche: 0.32, avant: 0.52, bec: [0.53, -0.06, 0], ancH: 0.75 };
    K.hitOn(m.body, f);
    K.hitOn(bosse, f);
    let t = 0, net = 0, rev = 0, crq = 0, bis = 0, lu = 0;
    const NET = 4.5, REV = 2.6;
    const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    f.tap = () => ((rev = REV), (f.pause = f.busy = REV), K.emote(f, "heart"));
    f.repas = () => (crq = 0.35);
    f.vToc = (q, v) => {
      bis = bump(q, 0.15, 0.8);
      v.dz = 0.08 * bis;
      if (!v.o1 && q > 0.45) (v.o1 = 1), ding(f), K.onde(f, [0.55, -0.06, 0], 0.55, "rgba(140,230,210,.9)");
    };
    f.vLire = () => (lu = 1);
    f.update = (dt) => {
      t += dt;
      if (K.sigPret(f, dt, 12, 20)) (net = NET), (f.pause = f.busy = NET);
      nage(K, f, dt, 1.4, 0.75);
      let ouv = 0, pit = 0, dyaw = 0, roll = 0, av = 0, L = 0;
      if (net > 0) {
        net = Math.max(0, net - dt);
        f.busy = net;
        const e = bump(1 - net / NET, 0.12, 0.88);
        ouv = e * (0.8 + 0.2 * Math.sin(t * 3));
        pit = 0.22 * e;
        if (e > 0.6 && Math.random() < dt * 3) K.burst(lev.localToWorld(new V3(0.07, 0, 0)), 1);
      }
      if (rev > 0) {
        rev = Math.max(0, rev - dt);
        const q = 1 - rev / REV, e = bump(q, 0.15, 0.85);
        dyaw = ang(-Math.PI / 2 - f.yaw) * 0.65 * e;
        pit = -0.28 * e * Math.max(0, Math.sin(q * Math.PI * 4 - 0.6));
        L = 0.3 * e;
      }
      if (crq > 0) {
        crq = Math.max(0, crq - dt);
        const e = Math.sin((1 - crq / 0.35) * Math.PI);
        av = 0.35 * e;
        ouv = Math.max(ouv, 0.5 * e);
        roll = 0.05 * e * Math.sin(t * 60);
      }
      if (f.vis) {
        if (f.vis.ph === "toc") (av = 0.45 * bis), (ouv = 0.15 * bis);
        if (f.vis.ph === "lire") (lu = Math.max(0, lu - dt * 2.2)), (L = 0.25 + 0.75 * lu);
        if (f.vis.ph === "dep") roll = 0.12 * Math.sin(t * 2.5);
      }
      U.uL.value += (L - U.uL.value) * Math.min(1, dt * 8);
      lev.scale.set(1 + av, 1, 1 + 0.25 * av);
      levH.position.y = 0.02 * ouv;
      levB.position.y = -0.035 * ouv;
      gueule.scale.set(0.3 + ouv, 0.2 + 1.4 * ouv, 1);
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + roll, f.yaw + dyaw, f.pitch + pit);
      K.blinkUpd(f, dt, 1);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.95, 1.0), 2, 1);
    return f;
  };

  /* =====================================================================================
     PACK POUPONNIÈRE — quatre bébés (maquette validée, canevas « Calmos – Pack Pouponnière ») : plus
     petits, plus ronds, très grands yeux, couleurs plus douces que les adultes. Chacun a sa personnalité :
     Pépite (bébé clown) curieuse, Boulette (bébé globe) peureux, Sieste (bébé hippocampe) paresseux,
     Frisbee (bébé raie) joueuse. Visibles seulement en mode illimité tant que le pack n'est pas en vente.
     Leurs réactions aux 4 décors du pack (berceau, mobile, biberon, toboggan) viendront avec les décors.
     ===================================================================================== */
  const BEBES = [
    { id: "bclown", n: "Pépite, bébé clown", p: 180, sh: "zn_bclown", b: "#ffb27a", f: "#fff8f0", sz: 0.6 },
    { id: "bglobe", n: "Boulette, bébé globe", p: 190, sh: "zn_bglobe", b: "#f4d35e", f: "#fff4c7", sz: 0.6 },
    { id: "bhippo", n: "Sieste, bébé hippocampe", p: 220, sh: "zn_bhippo", b: "#f7a1c4", f: "#ffd1e3", sz: 0.6 },
    { id: "braie", n: "Frisbee, bébé raie", p: 240, sh: "zn_braie", b: "#7fb7d6", f: "#b9ddf0", sz: 0.7 },
  ].map((e) => ({ ...e, nv: 1, pack: "pouponniere", pk: "pouponniere", bebe: 1 }));
  NV.push(...BEBES);
  AQ3.bebes = () => BEBES;
  try {
    AQ3.nv();
  } catch (x) {}
  window.AQCITE = Object.assign(window.AQCITE || {}, {
    bclown: ["C'est quoi, ça ? Et ça ? Et ÇA ?", "Tu as vu ? Moi j'ai tout vu !", "Je peux toucher ? Juste un peu ?", "Un jour, j'aurai trois bandes. Pour l'instant, une, c'est bien."],
    bglobe: ["J'ai pas peur… je suis juste un peu rond.", "Chut… on se cache ?", "Si je gonfle, c'est pas exprès.", "Tu restes avec moi encore un peu ?"],
    bhippo: ["Je nage… dans ma tête.", "Encore cinq minutes…", "Une sieste, c'est déjà une activité.", "Réveille-moi pour le goûter."],
    braie: ["Attrape-moi si tu peux !", "Un looping ? Deux loopings !", "Je vole sous l'eau, regarde !", "On joue ? On joue !"],
  });
  const tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /* proportions de bébé : tout le corps dans un groupe intérieur plus court et plus rond */
  const poupon = (K, g, sx, sy, sz) => {
    const bg = new K.T.Group();
    while (g.children.length) bg.add(g.children[0]);
    bg.scale.set(sx, sy, sz);
    g.add(bg);
    return bg;
  };
  /* yeux fermés (sieste) après blinkUpd */
  const dormir = (f, sc, k) => f.eyes.forEach((e) => (e.g.scale.y = Math.min(e.g.scale.y, sc * (1 - 0.88 * k))));
  /* réactions aux 4 décors de la Pouponnière (decors-pouponniere.js) : f.deco(k, dur, PS) avec
     k = dodo (berceau), mobile, biberon, toboggan ; PS = repères du toboggan (haut, milieu, bas).
     Chaque image, rendu(dt) renvoie {o: décalage, r: [x, y, z] ajoutés à la rotation, gon: gonflement,
     dort: yeux fermés, flap: battement en plus, curl: queue enroulée, on} ; chaque bébé l'applique à sa façon. */
  const decoBebe = (K, f, qui) => {
    const { V3, TAU, bump } = K;
    let S = null;
    f.deco = (k, d, PS) => {
      S = { k, d, t: 0, PS: PS || [], p0: f.pos.clone(), e: 0 };
      f.mode = null;
      f.rest = !1;
      f.vel.set(0, 0, 0);
      f.pause = f.busy = d;
    };
    f.decoOn = () => !!S;
    /* bébés actifs (v1770, demandé) : changent d'idée souvent (prochaine balade dans 3 à 7 s au lieu de 10 à 32 s) */
    f.curious = 1;
    const une = (n, cb) => S.e & (1 << n) || ((S.e |= 1 << n), cb());
    const pouls = (q, L, w = 0.06) => L.reduce((a, c) => Math.max(a, bump(q, c - w, c + w)), 0);
    return (dt) => {
      const R = { o: new V3(), r: [0, 0, 0], gon: 0, dort: 0, flap: 0, curl: 0, on: !!S };
      if (f.bt > 7) f.bt = K.rnd(3, 7);
      if (!S) return R;
      S.t += dt;
      const q = Math.min(1, S.t / S.d), k = S.k;
      f.pause = f.busy = Math.max(f.pause, 0.2);
      f.vel.set(0, 0, 0);
      if (q >= 1) return (S = null), (f.pause = f.busy = 0), K.pickT(f), (R.on = !1), R;
      const sp = Math.sin(K.G.value * 1.6) * 0.02;
      if ("dodo" === k) {
        /* berceau : tout le monde fait la sieste ; « zzz » qui montent */
        const s = bump(q, 0.22, 0.9);
        R.dort = s;
        R.o.y = -0.05 * s + sp * s;
        q > 0.35 && une(0, () => K.emote(f, "zzz"));
        q > 0.65 && une(1, () => K.emote(f, "zzz"));
        if ("bclown" === qui) R.r[1] = TAU * 3 * ease(Math.min(1, q / 0.24)), (R.dort = bump(q, 0.3, 0.9));
        if ("bglobe" === qui) R.gon = 0.75 * bump(q, 0.32, 0.94);
        if ("bhippo" === qui) (R.dort = bump(q, 0.05, 0.94)), (R.curl = 1), q > 0.2 && une(2, () => K.emote(f, "zzz")), q > 0.5 && une(3, () => K.emote(f, "zzz"));
        if ("braie" === qui) (R.o.y = -0.1 * s), (R.flap = -0.1 * s);
      } else if ("mobile" === k) {
        /* mobile : on tape les bulles qui tintent */
        const P = [0.2, 0.45, 0.7];
        if ("bclown" === qui) {
          const p = pouls(q, P);
          R.o.set(Math.cos(f.yaw) * 0.09 * p, 0.04 * p, -Math.sin(f.yaw) * 0.09 * p);
          P.forEach((c, i) => q > c && une(i, () => K.emote(f, "note")));
        }
        if ("bglobe" === qui) {
          const p = pouls(q, P, 0.05);
          R.o.y = 0.14 * p;
          R.gon = 0.35 * p;
          q > 0.2 && une(0, () => K.emote(f, "bang"));
        }
        if ("bhippo" === qui) (R.o.x = 0.1 * Math.sin(q * TAU * 3) * bump(q, 0, 1)), (R.r[2] = 0.35 * Math.sin(q * TAU * 3) * bump(q, 0, 1)), q > 0.5 && une(0, () => K.emote(f, "note"));
        if ("braie" === qui) (R.o.y = 0.16 * Math.abs(Math.sin(q * Math.PI * 4))), (R.flap = 0.15), q > 0.3 && une(0, () => K.emote(f, "star"));
      } else if ("biberon" === k) {
        /* biberon : on boit à tour de rôle */
        if ("bclown" === qui) {
          const av = 0.16 * bump(q, 0.05, 0.4) - 0.12 * bump(q, 0.4, 0.8);
          R.o.set(Math.cos(f.yaw) * av, 0, -Math.sin(f.yaw) * av);
          q > 0.5 && une(0, () => K.emote(f, "heart"));
        }
        if ("bglobe" === qui) (R.gon = Math.min(1, ease(Math.min(1, q / 0.55))) * (1 - ease(Math.max(0, (q - 0.75) / 0.25)))), q > 0.55 && une(0, () => K.emote(f, "bang"));
        if ("bhippo" === qui) (R.dort = bump(q, 0.3, 0.95)), q > 0.5 && une(0, () => K.emote(f, "zzz"));
        if ("braie" === qui) (R.flap = 0.1), Math.random() < dt * 6 && K.burst(f.g.localToWorld(new V3(f.bec[0], f.bec[1], 0)), 1);
        "braie" !== qui && Math.random() < dt * 2 && K.burst(f.g.localToWorld(new V3(f.bec[0], f.bec[1], 0)), 1);
      } else if ("toboggan" === k && S.PS.length > 2) {
        /* toboggan : on monte en haut, on glisse jusqu'au sable */
        const [A, M, Bq] = S.PS, lent = "bhippo" === qui;
        const u1 = 0.25, u2 = lent ? 0.95 : 0.85;
        if (q < u1) f.pos.lerpVectors(S.p0, A, ease(q / u1));
        else if (q < u2) {
          const u = (q - u1) / (u2 - u1), t = lent ? u : u * u * (3 - 2 * u), a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
          f.pos.set(a * A.x + b * M.x + c * Bq.x, a * A.y + b * M.y + c * Bq.y, a * A.z + b * M.z + c * Bq.z);
          const vx = Bq.x - A.x;
          f.yaw = (vx >= 0 ? 0 : Math.PI) + (lent ? Math.PI : 0);
          if ("bclown" === qui) R.r[2] = -0.6 * bump(u, 0, 1);
          if ("bglobe" === qui) (R.gon = 1), (R.r[2] = -TAU * 2 * t);
          if ("braie" === qui) (R.o.y = 0.18 * Math.sin(Math.PI * u)), (R.flap = 0.2);
          if (lent) R.r[2] = 0.15;
        } else q > u2 && une(0, () => (K.onde(f, [0, -0.1, 0], 0.6), K.emote(f, "bclown" === qui || "braie" === qui ? "star" : "heart")));
      }
      return R;
    };
  };

  /* ---------- PÉPITE — bébé poisson-clown : orange pâle, UNE seule bande blanche (comme les vrais
     juvéniles), tête ronde, joues roses. Curieuse : vient voir de près, penche la tête.
     Toucher : pirouette et cœur. Repas : zigzag joyeux. ---------- */
  const bclownR = memo((K) => ({
    ...clown(K),
    BODY: `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.55)),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(1.0,0.64,0.2),vec3(1.0,0.5,0.1),smoothstep(0.3,0.9,ht));
float d1=abs(vP.x-0.26+0.5*(ht-0.5)*(ht-0.5));
float bd=1.0-smoothstep(0.065,0.085,d1);float wh=1.0-smoothstep(0.044,0.054,d1);
c=mix(c,vec3(0.62,0.36,0.22),bd*0.35);c=mix(c,vec3(1.0,0.98,0.95),wh);
c=mix(c,vec3(1.0,0.82,0.55),0.55*(1.0-smoothstep(0.0,0.42,ht)));
float chx=(vP.x-0.44)/0.06,chy=(vP.y+0.07)/0.045;c=mix(c,vec3(1.0,0.56,0.56),0.45*exp(-(chx*chx+chy*chy)));
diffuseColor.rgb=pow(c,vec3(2.2));
`,
  }));
  E.bclown = (K) => {
    const { V3, rnd, TAU, bump, B } = K, R = bclownR(K), U = UU(K), m = monter(K, R, U, "1.0,0.92,0.82");
    const g = m.g, bg = poupon(K, g, 0.82, 1.08, 1.14);
    const mouth = bouche(K, bg, 0xf09060, 0.55, -0.05);
    const eyes = [K.eye(1, 0.36, 0.075, 0.135), K.eye(-1, 0.36, 0.075, 0.135)];
    eyes.forEach((e) => g.add(e.g));
    const f = { g, U, eyes, spd: rnd(0.46, 0.54), emo: [0.22, 0.42], bouche: 0.3, avant: 0.48, bec: [0.47, -0.05, 0], ancH: 0.32 };
    K.hitOn(m.body, f);
    const deco = decoBebe(K, f, "bclown");
    let va = 0, reg = 0, pir = 0, zz = 0, frot = 0, regX = 0;
    f.tap = () => ((pir = 1.4), (f.pause = f.busy = 1.4), (va = 0), K.emote(f, "heart"));
    f.repasFin = () => K.emote(f, "note");
    f.vTour = (q, v) => (v.dx = 0.1 * Math.sin(q * TAU * 2) * (1 - q));
    f.vLire = (k) => k % 3 === 1 && (frot = 1);
    f.update = (dt) => {
      U.uW.value = -9;
      /* repos : vient voir de tout près (vers la vitre), penche la tête d'un côté puis de l'autre */
      const D = deco(dt);
      if (!D.on && K.sigPret(f, dt, 6, 11)) (va = 1), (f.mode = "sig"), f.tgt.set(rnd(-0.6, 0.6) * B.x, f.pos.y * 0.5 + rnd(-0.2, 0.3), 1.6), (f.boost = 0.6);
      if (va && f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.35) (va = 0), (f.mode = null), (reg = 3.6), (f.pause = f.busy = 3.6), K.emote(f, "star");
      if (va && f.mode !== "sig") va = 0;
      const dy = nage(K, f, dt, 2.4, 1.2);
      let sp = 0, dyH = 0, tilt = 0, spin = 0;
      if (reg > 0) {
        reg = Math.max(0, reg - dt);
        f.busy = reg;
        const q = 1 - reg / 3.6;
        f.yaw += tour(-Math.PI / 2 - f.yaw) * Math.min(1, dt * 3);
        tilt = 0.4 * Math.sin(q * TAU * 1.5) * bump(q, 0, 1);
        regX = 0.02 * Math.sin(q * TAU * 2);
        if (reg <= 0) K.pickT(f);
      } else regX *= Math.exp(-dt * 4);
      if (pir > 0) {
        /* pirouette */
        pir = Math.max(0, pir - dt);
        const q = 1 - pir / 1.4;
        spin = TAU * ease(q);
        dyH = 0.18 * Math.sin(Math.PI * q);
        f.joy = 1;
      }
      if (f.mange) (zz += dt * 10), (sp = 0.12 * Math.sin(zz));
      if (f.vis && f.vis.ph === "lire") (frot = Math.max(0, frot - dt)), (sp = 0.05 * Math.sin(frot * 14) * (frot > 0 ? 1 : 0));
      f.g.position.copy(f.pos);
      f.g.position.add(new V3(Math.sin(f.yaw) * sp, dyH, Math.cos(f.yaw) * sp)).add(D.o);
      f.g.rotation.set(f.bank + sp * 1.5 + tilt + D.r[0], f.yaw + spin + D.r[1], f.pitch + D.r[2]);
      mouth.scale.y = 0.012 + (f.mange ? 0.008 : 0) + (reg > 0 ? 0.006 : 0);
      K.blinkUpd(f, dt, 1.55);
      dormir(f, 1.55, D.dort);
      eyes.forEach((e, i) => e.p.position.set(regX, 0, 0));
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.4, 0.44), 1.2, 0.7);
    f.curious = !0;
    return f;
  };

  /* ---------- BOULETTE — bébé poisson-globe : jaune doux, ventre crème, quelques points, sourcils
     inquiets. Peureux : s'arrête, regarde partout en tremblant, puis file se cacher près du sable.
     Toucher : se gonfle en boule (les piquants sortent) et se dégonfle doucement. Repas : gonfle un peu. ---------- */
  const bglobeR = memo((K) => ({
    ...globe(K),
    BODY: `
float kAng=vP.y/max(length(vec2(vP.y,vP.z/0.95)),0.0001);float ht=kAng*0.5+0.5;
vec3 c=mix(vec3(1.0,0.96,0.8),vec3(1.0,0.86,0.17),smoothstep(0.36,0.52,ht));
c=mix(c,vec3(1.0,0.8,0.06),smoothstep(0.78,1.0,ht));
vec2 q=vec2(vP.x*9.0,kAng*4.0);vec2 qi=floor(q);vec2 qf=fract(q)-0.5-0.25*(vec2(h3(vec3(qi,1.0)),h3(vec3(qi,2.0)))-0.5);
float sp=(1.0-smoothstep(0.12,0.17,length(qf)))*smoothstep(0.55,0.62,ht)*step(0.55,h3(vec3(qi,5.0)))*(1.0-smoothstep(0.3,0.38,vP.x));
c=mix(c,vec3(1.0,0.6,0.12),0.7*sp);
float chx=(vP.x-0.36)/0.07,chy=(vP.y+0.07)/0.05;c=mix(c,vec3(1.0,0.62,0.6),0.5*exp(-(chx*chx+chy*chy)));
c=mix(c,c*1.06+0.04,uL);
diffuseColor.rgb=pow(c,vec3(2.2));
`,
  }));
  const SOURCIL_G = memo((K) => tube(K, [[0, 0, 0], [-0.03, 0.012, 0], [-0.06, 0.018, 0]], 0.008));
  E.bglobe = (K) => {
    const { T, V3, rnd, TAU, bump, B } = K, R = bglobeR(K), U = UU(K), m = monter(K, R, U, "1.0,0.96,0.82");
    const g = m.g, bg = new T.Group();
    while (g.children.length) bg.add(g.children[0]);
    g.add(bg);
    const sp = new T.InstancedMesh(R.SP_G, R.spM, R.M.length);
    R.M.forEach((mx, i) => sp.setMatrixAt(i, mx));
    sp.visible = !1;
    bg.add(sp);
    const bec = new T.Mesh(R.BEC_G, R.becM);
    bec.position.set(0.5, -0.04, 0);
    bec.scale.set(0.018, 0.01, 0.032);
    bg.add(bec);
    const eyes = [K.eye(1, 0.3, 0.1, 0.21), K.eye(-1, 0.3, 0.1, 0.21)];
    eyes.forEach((e) => bg.add(e.g));
    /* sourcils inquiets */
    const sM = toonM(K, 0xb86a10), src = [1, -1].map((sd) => {
      const s = new T.Mesh(SOURCIL_G(K), sM);
      s.position.set(0.36, 0.22, sd * 0.2);
      s.rotation.z = -0.35;
      bg.add(s);
      return s;
    });
    const f = { g, U, eyes, spd: rnd(0.31, 0.37), emo: [0.2, 0.48], bouche: 0.36, avant: 0.5, bec: [0.5, -0.04, 0] };
    K.hitOn(m.body, f);
    const deco = decoBebe(K, f, "bglobe");
    let gon = 0, repu = 0, peur = 0, tremble = 0;
    f.tap = () => ((gon = 3), (f.busy = f.pause = 3), (peur = 0), K.emote(f, "bang"));
    f.repas = () => (repu = Math.min(0.3, repu + 0.1));
    f.repasFin = () => K.emote(f, "heart");
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.25, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.5, 0, 0], 0.5);
    };
    f.vAdieu = (q, v) => (v.dy = -0.25 * ease(q));
    f.update = (dt) => {
      /* repos : peur de rien — s'arrête, regarde partout en tremblant, puis file se cacher en bas */
      const D = deco(dt);
      if (!D.on && K.sigPret(f, dt, 7, 12)) (peur = 2.2), (f.pause = f.busy = 2.2);
      const dy = nage(K, f, dt, 1.6, 1.5);
      let k = repu, ex = 0, ey = 0, spin = 0;
      tremble = 0;
      if (peur > 0) {
        peur = Math.max(0, peur - dt);
        f.busy = peur;
        const q = 1 - peur / 2.2;
        ex = 0.03 * Math.sign(Math.sin(q * TAU * 2.5));
        tremble = 0.05 * Math.sin(K.G.value * 60) * bump(q, 0, 1);
        if (peur <= 0) (f.mode = "sig"), f.tgt.set(T.MathUtils.clamp(f.pos.x + rnd(-1, 1), -B.x, B.x), B.y0 - 0.2, rnd(-1.8, -0.4)), (f.boost = 1.4), K.emote(f, "bang");
      }
      if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.35) (f.mode = null), (f.pause = 1.5), K.pickT(f);
      if (gon > 0) {
        gon = Math.max(0, gon - dt);
        f.busy = gon;
        const q = 1 - gon / 3;
        k = Math.max(k, q < 0.2 ? ease(q / 0.2) : q < 0.6 ? 1 : 1 - ease((q - 0.6) / 0.4));
        spin = q > 0.6 ? 0.3 * Math.sin((q - 0.6) * 30) * (1 - q) : 0;
        if (q > 0.6 && Math.random() < dt * 8) K.burst(f.g.localToWorld(new V3(0.5, -0.04, 0)), 1);
      }
      if (!f.mange) repu = Math.max(0, repu - dt * 0.08);
      k = Math.max(k, D.gon);
      bg.scale.set(0.9 * (1 + 0.16 * k), 1.04 * (1 + 0.7 * k), 1.04 * (1 + 0.7 * k));
      sp.visible = k > 0.5;
      R.spM.opacity = T.MathUtils.clamp((k - 0.5) * 3, 0, 1);
      U.uL.value = k;
      src.forEach((s) => (s.rotation.z = -0.35 - 0.25 * Math.max(k, peur > 0 ? 1 : 0)));
      f.g.position.copy(f.pos).add(D.o);
      f.g.rotation.set(f.bank + tremble + D.r[0], f.yaw + spin + D.r[1], f.pitch + D.r[2]);
      K.blinkUpd(f, dt, 1.45);
      dormir(f, 1.45, D.dort);
      eyes.forEach((e, i) => {
        e.p.position.set(i ? -ex : ex, ey, 0);
        e.g.scale.set(e.g.scale.x / bg.scale.x, e.g.scale.y / bg.scale.y, e.g.scale.z / bg.scale.z);
      });
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.42, 0.46), 1.0, 0.8);
    return f;
  };

  /* ---------- SIESTE — bébé hippocampe : rose doux, grosse tête, petite couronne, queue enroulée.
     Paresseux : fait souvent la sieste au fond (yeux fermés, « zzz »), bâille. Toucher : sursaute,
     ouvre grand les yeux, puis redescend tout doucement. Repas : aspire lentement. ---------- */
  const bhippoR = memo((K) => {
    const { T } = K, R = hippo(K);
    const U0 = { uC: { value: 0 } };
    const bm = new T.MeshToonMaterial({ gradientMap: K.GM });
    shaderSimple(
      bm,
      "bhippo",
      `vec3 c=vec3(0.97,0.64,0.77);
float rg=1.0-smoothstep(0.08,0.2,abs(fract(vU.x*30.0)-0.5));c*=1.0-0.12*rg;
float bel=smoothstep(0.0,0.4,vS.x-0.02)*step(vU.x,0.45);c=mix(c,vec3(1.0,0.86,0.9),0.5*bel);
float sp=step(0.9,h3(floor(vS*vec3(60.0,60.0,60.0))));c=mix(c,vec3(1.0,0.94,0.96),0.6*sp);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      U0,
      "float tq=smoothstep(0.55,1.0,uv.x);vec2 ce=vec2(0.06,-0.5);vec2 d=transformed.xy-ce;float an=uC*tq*1.6;transformed.xy=ce+vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an))*(1.0+0.25*uC*tq);",
    );
    K.addRim(bm, "1.0,0.9,0.95", "0.45");
    return { ...R, bm, U0, headM: toonM(K, 0xf08cb4), spM: toonM(K, 0xffb8d2) };
  });
  E.bhippo = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = bhippoR(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const body = new T.Mesh(R.BODY_G, R.bm), head = new T.Mesh(R.HEAD_G, R.headM);
    head.position.set(0.03, 0.57, 0);
    head.scale.setScalar(1.45);
    const snout = new T.Mesh(R.SNOUT_G, R.headM), tip = new T.Mesh(R.TIP_G, R.headM);
    snout.scale.set(0.75, 1, 1);
    snout.position.x = 0.03;
    tip.position.set(0.24, 0.54, 0);
    tip.scale.set(0.7, 1.1, 1.1);
    const spk = new T.InstancedMesh(R.SPIKE_G, R.spM, R.sp.length);
    R.sp.forEach((mx, i) => spk.setMatrixAt(i, mx));
    spk.scale.set(1, 1, 1);
    body.scale.set(1.15, 0.84, 1.15);
    body.position.set(-0.01, 0.07, 0);
    g.add(body, head, snout, tip, spk);
    const U = { uT: { value: 0 }, uA: { value: 0.02 }, uSeed: { value: 0 } };
    const dors = pivot(K, g, -0.08, 0.16, 0);
    P0(K).fin(dors, U, { tex: R.dorsT, geo: R.DORS_G, b: [0, 0] }, -0.08);
    dors.rotation.z = 2.2;
    dors.scale.setScalar(0.8);
    const eyes = [K.eye(1, 0.09, 0.62, 0.125), K.eye(-1, 0.09, 0.62, 0.125)];
    eyes.forEach((e) => g.add(e.g));
    [1, -1].forEach((sd) => {
      const ck = new T.Mesh(K.CHEEK_G, K.CHEEK_M);
      ck.scale.set(0.035, 0.024, 0.01);
      ck.position.set(0.1, 0.52, sd * 0.11);
      g.add(ck);
    });
    const f = { g, U, eyes, spd: rnd(0.17, 0.21), emo: [0.12, 0.9], bouche: 0.36, avant: 0.28, bec: [0.27, 0.54, 0], ancH: 0.5 };
    K.hitOn(body, f);
    K.hitOn(head, f);
    const deco = decoBebe(K, f, "bhippo");
    let bai = 0, sur = 0, saut = 0, curl = 0.6, kick = 0, rise = 0, yeux = 0, c0 = null;
    f.tap = () => {
      sur = 2.6;
      f.busy = f.pause = 2.6;
      f.mode = null;
      f.rest = !1;
      c0 = f.pos.clone();
      K.emote(f, "bang");
    };
    f.repas = () => ((saut = 1.4), (f.pause = 1.4), K.burst(f.g.localToWorld(new V3(0.27, 0.54, 0)), 2));
    f.repasFin = () => ((bai = 2.4), (f.pause = f.busy = 2.4));
    f.vToc = (q, v) => {
      v.dz = 0.1 * bump(q, 0.2, 0.7);
      if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0.27, 0.54, 0], 0.5);
    };
    f.vLire = () => (kick = 1);
    f.vAdieu = (q, v) => ((v.dy = -0.3 * ease(q)), (rise = q));
    f.update = (dt) => {
      /* repos : bâille, et la sieste au fond (moteur : f.sieste) */
      const D = deco(dt);
      if (!D.on && K.sigPret(f, dt, 8, 14)) (bai = 2.4), (f.pause = f.busy = 2.4);
      const dy = K.act(f, dt, 1);
      f.joy = Math.max(0, f.joy - dt * 0.6);
      let rz = 0.05 * Math.sin(K.G.value * 0.6), hop = 0, tc = 0.6, st = 1, tipK = 1, ouvre = 1;
      const dort = f.mode === "hold" && f.rest;
      yeux += ((dort ? 1 : 0) - yeux) * Math.min(1, dt * 2);
      if (dort) (rz = 0.12 + 0.03 * Math.sin(K.G.value * 0.8)), (tc = 0.95);
      if (bai > 0) {
        /* bâillement : s'étire, museau qui s'ouvre */
        bai = Math.max(0, bai - dt);
        f.busy = bai;
        const q = 1 - bai / 2.4, e = bump(q, 0.1, 0.8);
        st = 1 + 0.1 * e;
        tipK = 1 + 0.6 * e;
        yeux = Math.max(yeux, 0.8 * e);
        if (!f.zz && q > 0.5) (f.zz = 1), K.emote(f, "zzz");
        if (bai <= 0) f.zz = 0;
      }
      if (sur > 0) {
        /* sursaut : bond, yeux grands ouverts, puis redescend doucement */
        sur = Math.max(0, sur - dt);
        const q = 1 - sur / 2.6;
        f.pos.y = c0.y + 0.35 * (q < 0.15 ? ease(q / 0.15) : 1 - ease((q - 0.15) / 0.85));
        ouvre = 1 + 0.35 * bump(q, 0, 0.6);
        rz = -0.2 * bump(q, 0, 0.3);
        yeux = 0;
      }
      if (saut > 0) (saut = Math.max(0, saut - dt)), (hop = 0.03 * Math.abs(Math.sin((1 - saut / 1.4) * Math.PI * 2)));
      if (f.vis) {
        kick = Math.max(0, kick - dt * 2);
        tc = f.vis.ph === "lire" ? 0.5 + 0.4 * kick : f.vis.ph === "dep" ? -0.3 * rise : tc;
      }
      yeux = Math.max(yeux, D.dort);
      tc = Math.max(tc, D.curl);
      curl += (tc - curl) * Math.min(1, dt * 3);
      R.U0.uC.value = curl;
      U.uT.value += dt * (dort ? 4 : 10);
      tip.scale.set(0.7 * tipK, 1.1 * tipK, 1.1 * tipK);
      g.scale.y = f.sc * st;
      f.g.position.copy(f.pos);
      f.g.position.y += hop + 0.03 * Math.sin(K.G.value * 1.1);
      f.g.position.add(D.o);
      f.g.rotation.set(D.r[0], f.yaw + D.r[1], rz + f.pitch * 0.3 + D.r[2]);
      dors.rotation.y = (dort ? 0.08 : 0.3) * Math.sin(K.G.value * (dort ? 6 : 16));
      K.blinkUpd(f, dt, 1.35 * ouvre);
      dormir(f, 1.35, yeux);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.6, 0.66), 0.6, 0.45);
    f.sieste = 0.4;
    return f;
  };

  /* ---------- FRISBEE — bébé raie : disque rond bleu ciel semé de taches claires, ventre blanc, petite
     queue, yeux sur le dessus. Joueuse : loopings et tonneaux. Toucher : salto vif et étoiles.
     Repas : pique du nez en battant vite des ailes. ---------- */
  const braieR = memo((K) => {
    const { T } = K;
    const geo = new T.SphereGeometry(1, 56, 24);
    {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.abs(z);
        p.setXYZ(i, x * 0.34 * (1 - 0.5 * az * az) - 0.1 * az * az + 0.03, y * 0.17 * (1 - 0.6 * az) + 0.03 * (1 - az * az), z * 0.62);
      }
      geo.computeVertexNormals();
    }
    const U = { uT: { value: 0 }, uF: { value: 0.12 } };
    const m = matS(
      K,
      0xffffff,
      "braie",
      `#include <color_fragment>
float az=clamp(abs(vS.z)/0.62,0.0,1.0);float yb=vS.y-0.03*(1.0-az*az);float top=smoothstep(-0.006,0.006,yb);
vec3 dos=mix(vec3(0.52,0.76,0.88),vec3(0.36,0.6,0.79),smoothstep(0.2,1.0,az));
vec2 sg=vec2(vS.x*15.0,vS.z*15.0);vec2 qi=floor(sg);float sp=step(0.68,h3(vec3(qi,4.0)))*(1.0-smoothstep(0.15,0.24,length(fract(sg)-0.5)));
dos=mix(dos,vec3(0.86,0.95,0.99),sp*0.8);
vec3 c=mix(vec3(0.95,0.97,0.98),dos,top);
float chx=(vS.x-0.2)/0.05,chz=(abs(vS.z)-0.14)/0.05;c=mix(c,vec3(1.0,0.62,0.7),0.4*exp(-(chx*chx+chz*chz))*top);
diffuseColor.rgb=pow(c,vec3(2.2));`,
      U,
      "float zz=abs(position.z);transformed.y+=uF*sin(uT-zz*2.6)*zz*zz*1.6;",
      "0.7,0.92,1.0",
      "0.5",
    );
    const QUEUE_G = tube(K, [[-0.24, 0.01, 0], [-0.4, 0.02, 0], [-0.54, 0.05, 0], [-0.62, 0.09, 0]], 0.014);
    return { geo, m, U, QUEUE_G, qM: toonM(K, 0x4e8db0), iM: toonM(K, 0x2f5a76), BOUCHE_G: sph(K, 1, 1, 1, 0, 0, 0, 14, 8) };
  });
  E.braie = (K) => {
    const { T, V3, rnd, TAU, bump } = K, R = braieR(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const body = new T.Mesh(R.geo, R.m);
    g.add(body, new T.Mesh(R.QUEUE_G, R.qM));
    const bou = new T.Mesh(R.BOUCHE_G, R.iM);
    bou.position.set(0.36, -0.02, 0);
    g.add(bou);
    const eyes = [K.eye(1, 0.24, 0.12, 0.1), K.eye(-1, 0.24, 0.12, 0.1)];
    eyes.forEach((e) => ((e.g.rotation.z = 0.5), g.add(e.g)));
    const f = { g, U: { uT: R.U.uT, uA: { value: 0 }, uSeed: { value: 0 } }, eyes, spd: rnd(0.46, 0.56), emo: [0, 0.32], bouche: 0.4, avant: 0.37, bec: [0.37, -0.02, 0], ancH: 0.4 };
    K.hitOn(body, f);
    const deco = decoBebe(K, f, "braie");
    let lp = 0, lpD = 2.4, lpR = 0.35, ton = 0, sal = 0, mg = 0, fl = 0;
    f.tap = () => {
      sal = 1.3;
      f.pause = f.busy = 1.3;
      K.emote(f, "star");
      K.burst(f.g.localToWorld(new V3(0, 0.1, 0)), 5);
    };
    f.repas = () => ((mg = 1.2), (f.pause = 1.2));
    f.repasFin = () => ((ton = 1.6), (f.busy = 1.6), K.emote(f, "heart"));
    f.vToc = (q, v) => {
      fl = bump(q, 0.2, 0.6);
      v.dz = 0.08 * fl;
      if (!v.o1 && q > 0.4) (v.o1 = 1), K.onde(f, [0.3, 0, 0.5], 0.6);
    };
    f.vAdieu = (q, v) => (v.dy = 0.8 * ease(q));
    f.update = (dt) => {
      /* repos : joue — un looping ou un tonneau, au hasard */
      const D = deco(dt);
      if (!D.on && K.sigPret(f, dt, 5, 9)) Math.random() < 0.55 ? ((lp = lpD = 2.4), (f.pause = f.busy = 2.4)) : ((ton = 1.6), (f.busy = 1.6));
      K.act(f, dt, 1.2);
      const v = f.vel.length();
      R.U.uT.value += dt * (2.4 + v * 3 + fl * 6 + (mg > 0 ? 8 : 0));
      let uF = 0.12 + v * 0.25 + fl * 0.15, la = 0, roll = 0, pit = 0;
      const off = new V3();
      if (lp > 0) {
        lp = Math.max(0, lp - dt);
        f.busy = lp;
        const a = TAU * ease(1 - lp / lpD);
        la = a;
        off.set(Math.cos(f.yaw) * Math.sin(a) * lpR, (1 - Math.cos(a)) * lpR, -Math.sin(f.yaw) * Math.sin(a) * lpR);
        uF += 0.1;
      }
      if (ton > 0) (ton = Math.max(0, ton - dt)), (roll = TAU * ease(1 - ton / 1.6)), (f.joy = 1);
      if (sal > 0) {
        /* salto vif sur place */
        sal = Math.max(0, sal - dt);
        const q = 1 - sal / 1.3;
        la = -TAU * ease(q);
        off.y = 0.25 * Math.sin(Math.PI * q);
        uF += 0.15;
      }
      if (mg > 0) (mg = Math.max(0, mg - dt)), (pit = -0.4 * bump(1 - mg / 1.2, 0, 1)), (uF += 0.12);
      if (f.vis && f.vis.ph === "lire") uF = 0.08;
      uF = Math.max(0.02, uF + D.flap);
      R.U.uF.value += (uF - R.U.uF.value) * Math.min(1, dt * 4);
      bou.scale.set(0.02, 0.01 + (f.mange ? 0.02 : 0), 0.05);
      f.g.position.copy(f.pos).add(off).add(D.o);
      f.g.rotation.set(f.bank * 1.2 + roll + D.r[0], f.yaw + D.r[1], f.pitch * 0.6 + la + pit + D.r[2]);
      K.blinkUpd(f, dt, 1.4);
      dormir(f, 1.4, D.dort);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.55, 0.6), 1.4, 1.2);
    f.playful = !0;
    return f;
  };
  /* boîte à outils partagée avec especes-etoiles-3d.js (paliers 51 à 60) */
  AQ3.outils = { memo, ease, poisson, UU, bouche, nage, cercler, pivot, toonM, matS, sph, volants, ding, tube, solZ, fond, surf, BULLE_T, SABLE_T };
}
