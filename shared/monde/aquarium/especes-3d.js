/* Espèces de l'aquarium en 3D (style « toon » doux du prototype validé).
   Pour passer une espèce du catalogue en 3D : AQ3.especes[id] = (K) => animal, où K est la boîte à outils
   de scene-3d.js. L'animal fournit g (groupe), eyes, update(dt) et tap(), puis appelle K.place(f, échelle, ombreL, ombreH).
   Les autres espèces restent en 2D tant qu'elles ne sont pas enregistrées ici. */
{
  const E = AQ3.especes;
  const memo = (f) => {
    let v;
    return (K) => v || (v = f(K));
  };

  /* --- corps de poisson et nageoires peints dans le shader (base commune, ex. hockeyeur) --- */
  const HV = "uniform float uT;\nuniform float uA;\n";
  const WAVE = "\nfloat kq=(1.0-position.x)*0.5;\ntransformed.z+=uA*kq*kq*sin(uT-2.3*(1.0-position.x));\n";
  const NOISE = `uniform float uSeed;
float h3(vec3 p){p=fract(p*0.3183099+vec3(0.1,0.2,0.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return 0.6*vn(p)+0.3*vn(p*2.1)+0.1*vn(p*4.3);}
`;
  const poisson = memo((K) => {
    const { T, TAU } = K;
    function finShader(m, U, bx, by) {
      const Bv = { value: new T.Vector2(bx, by) };
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = U.uT;
        s.uniforms.uA = U.uA;
        s.uniforms.uB = Bv;
        s.vertexShader =
          HV +
          "uniform vec2 uB;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>" + WAVE + "float fd=length(position.xy-uB);transformed.z+=0.05*sin(uT*0.7+fd*7.0)*smoothstep(0.0,0.5,fd);\n",
          );
      };
    }
    function bodyShader(m, U, code) {
      m.customProgramCacheKey = () => "b" + code.length;
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = U.uT;
        s.uniforms.uA = U.uA;
        s.uniforms.uSeed = U.uSeed;
        s.vertexShader = HV + "varying vec3 vP;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;" + WAVE);
        s.fragmentShader = "varying vec3 vP;\n" + NOISE + s.fragmentShader.replace("#include <color_fragment>", code);
      };
    }
    function bodyGeo(x0 = -0.85, x1 = 0.7, xc = 0.08, H = 0.34, pf = 2.0, pb = 1.5, wz = 0.9) {
      const NU = 110, NV = 44, pos = [], idx = [];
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
    function finT(draw, ax, ay, a0, a1, spot, pal) {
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
          o.addColorStop(0, "rgba(255,120,60,.9)");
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
    return { finShader, bodyShader, bodyGeo, finT };
  });

  /* --- Tortue : nage aux battements de nageoires, sieste sur le sable --- */
  const tortue = memo((K) => {
    const { T, GM, TAU } = K;
    const VOR = `varying vec3 vS;
vec2 hh(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float vor(vec2 x){vec2 n=floor(x),f=fract(x);float m1=8.0,m2=8.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=hh(n+g)*0.7+0.15;vec2 r=g+o-f;float d=dot(r,r);if(d<m1){m2=m1;m1=d;}else if(d<m2){m2=d;}}return sqrt(m2)-sqrt(m1);}
`;
    const SHELL_G = new T.SphereGeometry(1, 48, 24, 0, TAU, 0, Math.PI / 2);
    SHELL_G.scale(0.55, 0.26, 0.45);
    const BELLY_G = new T.SphereGeometry(1, 40, 20);
    BELLY_G.scale(0.52, 0.12, 0.42);
    BELLY_G.translate(0, -0.02, 0);
    const SHELL_M = new T.MeshToonMaterial({ gradientMap: GM });
    SHELL_M.onBeforeCompile = (s) => {
      s.vertexShader = "varying vec3 vS;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=position;");
      s.fragmentShader =
        VOR +
        s.fragmentShader.replace(
          "#include <color_fragment>",
          "float vv=vor(vS.xz*vec2(5.0,5.5));vec3 sc=mix(vec3(0.42,0.56,0.27),vec3(0.68,0.8,0.45),smoothstep(0.05,0.55,vv));sc=mix(vec3(0.3,0.4,0.2),sc,smoothstep(0.02,0.07,vv));sc=mix(sc,vec3(0.88,0.82,0.56),(1.0-smoothstep(0.02,0.07,vS.y))*0.85);diffuseColor.rgb=pow(sc,vec3(2.2));",
        );
    };
    const BELLY_M = new T.MeshToonMaterial({ color: 0xe6cf86, gradientMap: GM }),
      SKIN_M = new T.MeshToonMaterial({ color: 0x58b049, gradientMap: GM });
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
    [BELLY_M, SKIN_M].forEach((m) => m.color.convertSRGBToLinear());
    K.addRim(SHELL_M, "0.8,0.97,1.0", "0.4");
    K.addRim(SKIN_M, "0.8,0.97,1.0", "0.5");
    K.addRim(BELLY_M, "0.8,0.97,1.0", "0.4");
    return { SHELL_G, BELLY_G, SHELL_M, BELLY_M, SKIN_M, HEAD_G, FL_G, FR_G, TAIL_G };
  });
  E.tortue = (K) => {
    const { T, V3, rnd, TAU } = K, R = tortue(K);
    const g = new T.Group();
    g.rotation.order = "YZX";
    const shell = new T.Mesh(R.SHELL_G, R.SHELL_M), belly = new T.Mesh(R.BELLY_G, R.BELLY_M), head = new T.Mesh(R.HEAD_G, R.SKIN_M);
    head.position.set(0.62, 0.04, 0);
    g.add(shell, belly, head);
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
      ck.position.set(0.71, -0.01, sd * 0.152);
      g.add(ck);
      const sm = new T.Mesh(K.SMILE_G, K.SMILE_M);
      sm.position.set(0.755, -0.04, sd * 0.088);
      sm.rotation.y = sd * 0.6;
      g.add(sm);
    });
    const tail = new T.Mesh(R.TAIL_G, R.SKIN_M);
    tail.position.set(-0.58, -0.03, 0);
    g.add(tail);
    const eyes = [K.eye(1, 0.69, 0.1, 0.12), K.eye(-1, 0.69, 0.1, 0.12)];
    eyes.forEach((e) => g.add(e.g));
    const f = { g, eyes, spd: rnd(0.26, 0.34), ph: rnd(0, TAU), sieste: 0.55, emo: [0.35, 0.45], bouche: 0.36 };
    K.hitOn(shell, f);
    K.hitOn(head, f);
    f.tap = () => {
      K.emote(f, "heart");
      f.mode = null;
      f.rest = !1;
      f.joy = 1;
      f.vel.y += 0.5;
      if (f.roll <= 0) f.roll = 1.4;
      K.burst(f.g.localToWorld(new V3(0.85, 0.05, 0)), 7);
    };
    f.update = (dt) => {
      const dy = K.act(f, dt, 1.4), rl = K.rollAng(f, dt), v = f.vel.length();
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank + rl, f.yaw, f.pitch);
      f.ph += dt * (f.rest && f.mode === "hold" ? 0.3 : 1.5 + v * 3 + f.joy * 5);
      const a = 0.42 * Math.sin(f.ph) + 0.08;
      fl.forEach((pv, i) => {
        const sd = i ? -1 : 1;
        pv.rotation.x = -sd * a;
        pv.rotation.y = sd * 0.18 * Math.cos(f.ph);
      });
      fr.forEach((pr, i) => (pr.rotation.x = -(i ? -1 : 1) * 0.2 * Math.sin(f.ph + 1.2)));
      head.rotation.z = 0.06 * Math.sin(f.ph * 0.5);
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.8);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.85, 1), 1.6, 1.3);
    return f;
  };

  /* --- Méduse : pulse, s'illumine au toucher, tentacules qui ondulent --- */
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
    const TENT_G = strips(10, 0.026, 1.0, 0.29, -0.06, 0), ARM_G = strips(4, 0.1, 0.72, 0.07, -0.03, 0.4);
    const BELL_G = new T.SphereGeometry(0.35, 40, 20, 0, TAU, 0, Math.PI * 0.56);
    BELL_G.scale(1, 0.85, 1);
    const INNER_G = new T.SphereGeometry(0.23, 32, 16, 0, TAU, 0, Math.PI * 0.5);
    INNER_G.scale(1, 0.8, 1);
    const RIM_G = new T.TorusGeometry(0.338, 0.022, 8, 56);
    RIM_G.rotateX(Math.PI / 2);
    RIM_G.translate(0, -0.056, 0);
    return { TENT_G, ARM_G, BELL_G, INNER_G, RIM_G };
  });
  E.meduse = (K) => {
    const { T, V3, GM, rnd, TAU, B } = K, R = meduse(K);
    function tentMat(col, op, U) {
      const m = new T.MeshToonMaterial({ color: col, gradientMap: GM, transparent: !0, opacity: op, side: T.DoubleSide, depthWrite: !1 });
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
      c3 = new T.Color().setHSL(hue, 0.75, 0.58);
    [c1, c2, c3].forEach((c) => c.convertSRGBToLinear());
    const bm = new T.MeshToonMaterial({ color: c1, emissive: c3, emissiveIntensity: 0.2, gradientMap: GM, transparent: !0, opacity: 0.74, side: T.DoubleSide, depthWrite: !1 });
    K.addRim(bm, "1.0,0.9,1.0", "0.7");
    const top = new T.Mesh(R.BELL_G, bm);
    bell.add(top);
    bell.add(new T.Mesh(R.INNER_G, new T.MeshToonMaterial({ color: c2, gradientMap: GM, transparent: !0, opacity: 0.5, depthWrite: !1 })));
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
    const U = { uT: { value: rnd(0, 10) }, uC: { value: 0 } };
    g.add(new T.Mesh(R.TENT_G, tentMat(c3, 0.6, U)), new T.Mesh(R.ARM_G, tentMat(c2, 0.7, U)));
    const f = { g, eyes, ph: rnd(0, TAU), spin: rnd(0, TAU), spd: 0, emo: [0, 0.55], emoRoll: "star", bouche: 0.45 };
    K.hitOn(top, f);
    f.tap = () => {
      K.emote(f, "star");
      K.emote(f, "heart");
      f.joy = 1;
      if (f.roll <= 0) f.roll = 1.4;
      f.vel.y += 0.4;
      K.burst(f.g.localToWorld(new V3(0, 0.3, 0)), 6);
    };
    f.update = (dt) => {
      f.ph += dt * (1.1 + f.joy * 2.4 + (f.mange ? 0.8 : 0));
      const c = Math.pow(Math.max(0, Math.sin(f.ph)), 2);
      bell.scale.set(1 - 0.13 * c, 1 + 0.09 * c, 1 - 0.13 * c);
      U.uC.value = c;
      U.uT.value += dt * (1 + c * 1.5);
      f.vel.y += c * dt * 1.1 - dt * 0.12;
      f.vel.multiplyScalar(Math.exp(-dt * 0.9));
      K.act === K.act && (f.mange || f.mode) && K.act(f, 0, 0);
      const d = f.tgt.clone().sub(f.pos);
      if (f.mange) f.vel.y += T.MathUtils.clamp(d.y, -1, 1) * dt * 0.8;
      d.y = 0;
      if (d.length() < 0.3 && f.boost <= 0 && !f.mange) K.pickT(f);
      if (d.length() > 0.01) f.vel.addScaledVector(d.normalize(), dt * 0.09 * (f.boost > 0 || f.mange ? 3 : 1));
      f.boost = Math.max(0, f.boost - dt);
      if (f.pos.y < B.y0) f.vel.y += dt * 1.2;
      if (f.pos.y > B.y1 + 0.3) f.vel.y -= dt * 1.2;
      f.pos.addScaledVector(f.vel, dt);
      f.g.position.copy(f.pos);
      f.spin += dt * 0.25;
      const rl = K.rollAng(f, dt);
      f.tz = (f.tz || 0) + (T.MathUtils.clamp(-f.vel.x * 0.8, -0.3, 0.3) - (f.tz || 0)) * Math.min(1, dt * 2);
      f.g.rotation.set(0, Math.sin(f.spin) * 0.4 + rl, f.tz);
      bm.emissiveIntensity = 0.2 + 0.55 * f.joy + 0.12 * c;
      f.joy = Math.max(0, f.joy - dt * 0.5);
      K.blinkUpd(f, dt, 0.7);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.8, 1), 1, 1);
    return f;
  };

  /* --- Hockeyeur : tuque, bâton et rondelle ; lancer frappé au toucher --- */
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
      {
        tex: P.finT((g) => {
          g.moveTo(40, 0);
          g.bezierCurveTo(60, 120, 140, 240, 200, 230);
          g.bezierCurveTo(240, 220, 250, 120, 256, 0);
        }, 200, -60, 1.0, 2.4, null, HPAL),
        geo: new T.PlaneGeometry(0.18, 0.16).translate(-0.42, -0.2, 0),
        b: [-0.42, -0.12],
      },
    ];
    const hpT = P.finT((g) => {
      g.moveTo(256, 90);
      g.bezierCurveTo(180, 40, 40, 40, 10, 128);
      g.bezierCurveTo(40, 220, 180, 216, 256, 166);
    }, 300, 128, 2.6, 3.7, null, HPAL);
    [1, -1].forEach((sd) => {
      const geo = new T.PlaneGeometry(0.26, 0.16).translate(-0.13, 0, 0);
      geo.rotateZ(-0.7);
      geo.rotateY(sd * 0.6);
      geo.translate(0.24, -0.08, sd * 0.11);
      HFINS.push({ tex: hpT, geo, b: [0.24, -0.08] });
    });
    const tuqT = K.tex(64, 128, (g, w) => {
      g.fillStyle = "#2f4a78";
      g.fillRect(0, 0, w, 128);
      g.fillStyle = "#f4f1ea";
      g.fillRect(0, 40, w, 10);
      g.fillStyle = "#b8333d";
      g.fillRect(0, 52, w, 4);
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
    const PUCK_G = new T.CylinderGeometry(0.045, 0.045, 0.026, 20);
    const HM = {
      tuq: new T.MeshToonMaterial({ map: tuqT, gradientMap: GM }),
      brim: new T.MeshToonMaterial({ color: 0x2a4370, gradientMap: GM }),
      pom: new T.MeshToonMaterial({ color: 0xf6f3ec, gradientMap: GM }),
      wood: new T.MeshToonMaterial({ color: 0xb5824f, gradientMap: GM }),
      blk: new T.MeshToonMaterial({ color: 0x1b1c20, gradientMap: GM }),
    };
    [HM.brim, HM.pom, HM.wood, HM.blk].forEach((m) => m.color.convertSRGBToLinear());
    return { P, HOCK_G, BODY_H, HFINS, TUQ_G, BRIM_G, POM_G, SHAFT_G, BLADE_G, PUCK_G, HM };
  });
  E.hockey = (K) => {
    const { T, V3, GM, rnd, TAU } = K, R = hockey(K), P = R.P;
    const U = { uT: { value: rnd(0, 10) }, uA: { value: 0.1 }, uSeed: { value: 0 } }, g = new T.Group();
    g.rotation.order = "YZX";
    const bm = new T.MeshToonMaterial({ gradientMap: GM });
    P.bodyShader(bm, U, R.BODY_H);
    K.addRim(bm, "0.85,0.95,1.0", "0.6");
    const body = new T.Mesh(R.HOCK_G, bm);
    g.add(body);
    R.HFINS.forEach((fn) => {
      const m = new T.MeshToonMaterial({ map: fn.tex, gradientMap: GM, transparent: !0, depthWrite: !1, side: T.DoubleSide });
      P.finShader(m, U, fn.b[0], fn.b[1]);
      g.add(new T.Mesh(fn.geo, m));
    });
    const eyes = [K.eye(1, 0.48, 0.06, 0.1), K.eye(-1, 0.48, 0.06, 0.1)];
    eyes.forEach((e) => g.add(e.g));
    const cap = new T.Group();
    cap.position.set(0.43, 0.12, 0);
    cap.rotation.z = 0.32;
    cap.add(new T.Mesh(R.TUQ_G, R.HM.tuq));
    cap.add(new T.Mesh(R.BRIM_G, R.HM.brim));
    const pom = new T.Mesh(R.POM_G, R.HM.pom);
    pom.position.y = 0.19;
    cap.add(pom);
    g.add(cap);
    const stick = new T.Group();
    stick.position.set(0.22, -0.08, 0.17);
    stick.add(new T.Mesh(R.SHAFT_G, R.HM.wood), new T.Mesh(R.BLADE_G, R.HM.blk));
    g.add(stick);
    const puck = new T.Mesh(R.PUCK_G, R.HM.blk);
    g.add(puck);
    const f = { g, U, eyes, spd: rnd(0.34, 0.46), drb: rnd(0, TAU), shot: 0, emo: [0.35, 0.45], bouche: 0.34 };
    K.hitOn(body, f);
    f.tap = () => {
      K.emote(f, "bang");
      f.joy = 1;
      f.wig = 0.6;
      if (f.shot <= 0) f.shot = 1.6;
    };
    f.update = (dt) => {
      const dy = K.act(f, dt, 2), v = f.vel.length();
      f.g.position.copy(f.pos);
      f.g.rotation.set(f.bank * 0.8, f.yaw, f.pitch);
      U.uT.value += dt * (3.2 + v * 5 + f.wig * 8);
      U.uA.value = 0.06 + Math.min(0.1, Math.abs(dy) * 0.3) + v * 0.04 + f.wig * 0.15;
      f.wig = Math.max(0, f.wig - dt);
      f.drb += dt * (2 + v * 4);
      let rz = 0.12 * Math.sin(f.drb), px = 0.7 + 0.05 * Math.sin(f.drb), pv = 1;
      if (f.shot > 0) {
        f.shot = Math.max(0, f.shot - dt);
        const q = 1 - f.shot / 1.6;
        if (q < 0.35) rz = -0.9 * (q / 0.35);
        else if (q < 0.42) rz = -0.9 + 1.4 * ((q - 0.35) / 0.07);
        else rz = 0.5 * (1 - (q - 0.42) / 0.58);
        if (q >= 0.42 && q < 0.8) px = 0.7 + (q - 0.42) * 9;
        else if (q >= 0.8) (px = 0.7), (pv = Math.min(1, (q - 0.8) / 0.2));
        if (q >= 0.42 && q - dt / 1.6 < 0.42) K.burst(f.g.localToWorld(new V3(0.75, -0.54, 0.17)), 6);
      }
      stick.rotation.z = rz;
      cap.rotation.x = 0.04 * Math.sin(f.drb * 0.5);
      puck.position.set(px, -0.55, 0.17);
      puck.scale.setScalar(Math.max(0.01, pv));
      f.joy = Math.max(0, f.joy - dt * 0.6);
      K.blinkUpd(f, dt, 0.95);
      K.shadowUpd(f);
    };
    K.place(f, rnd(0.85, 0.95), 2, 0.7);
    return f;
  };
}
