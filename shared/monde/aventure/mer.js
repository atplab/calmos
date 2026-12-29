/* Aventure, l'eau : elle bouge toujours, et c'était presque tout le travail de chaque image. Elle a sa propre toile, sous le
   reste, et c'est la carte graphique qui la peint (WebGL 2) : le processeur ne fait plus rien pour elle. Sans WebGL 2, ou s'il
   tombe en panne, on la peint comme avant (MAT.fond), petite et au plus 30 fois par seconde. Le dessin est le même des deux
   façons : celui de lueurs.js. Le plancton est dans l'eau, derrière le décor. */
const NPL = 64; /* le plancton */
const EVEIL = ["#9ff3ff", "#ffe7a8", "#ffc4e2", "#b6ffd9"];
const MER_S = `#version 300 es
in vec2 q;out vec2 p;uniform vec4 V;void main(){p=vec2(V.x+q.x*V.y,(1.-q.y)*V.z);gl_Position=vec4(q*2.-1.,0.,1.);}`;
const MER_F = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 p;out vec4 o;
uniform vec4 V;/* gauche, largeur, hauteur, zz */
uniform vec3 T,B,N,M,S,F0,F1,F2,F3,U,RY;/* couleurs, étoile, phases des rayons */
uniform vec4 C0,C1;/* reflets */
uniform float fd;uniform sampler2D ca;
float ha(float d){return d<.3?mix(.95,.45,d/.3):d<.65?mix(.45,.12,(d-.3)/.35):d<1.?mix(.12,0.,(d-.65)/.35):0.;}
vec4 lut(vec3 c,float v){vec3 a=mix(c,vec3(1.),.35),b=mix(c,vec3(1.),.12);
 if(v<.16){float k=v/.16;return vec4(mix(a,b,k),1.)*vec4(vec3(mix(.95,.7,k)),mix(.95,.7,k));}
 if(v<.5){float k=(v-.16)/.34;float m=mix(.7,.3,k);return vec4(mix(b,c,k)*m,m);}
 float m=v<.8?mix(.3,.09,(v-.5)/.3):mix(.09,0.,(v-.8)/.2);return vec4(c*m,m);}
void ray(inout vec4 Q,vec3 c,int i,float x,float y,float kf){
 float u=x/V.w+U[i];
 float a=clamp(.5+.34*sin(x/V.w*.021+F0[i])+.26*sin(x/V.w*.052+F1[i])+.12*sin(x/V.w*.117+F2[i]),0.,1.);
 a=min(1.,pow(a,2.1)*kf);float h=V.z*(.62+.34*sin(x/V.w*.017+F3[i])),v=y/h;
 if(v>=1.||a<.008)return;vec4 s=lut(c,max(v,0.))*a;Q+=s-s*Q;}
void main(){
 float x=p.x,y=p.y,H=V.z,z=V.w,k=y/H,px=fwidth(y);
 vec3 c=k<.35?mix(mix(T,N,.2),T,k/.35):mix(T,B,(k-.35)/.65);
 c=mix(c,M,.5*ha(length(p-S.xy)/(350.*z)));
 for(int i=0;i<2;i++){float f=float(i),y0=i==0?RY.x:RY.y;
  float l=y0+(sin(x*.0105/z+f*2.4)*34.+sin(x*.026/z+f*5.)*14.+sin(x*.07/z+f)*4.)*z;
  float g=clamp((y-y0+46.*z)/(306.*z),0.,1.),a=g<.4?mix(.72,.34,g/.4):mix(.34,0.,(g-.4)/.6);
  c=mix(c,mix(T,B,.45+f*.35),a*smoothstep(-px,px,y-l));}
 vec4 Q=vec4(0.);float xs=x+${"RK"}*y,yr=y+6.;
 if(yr<H*.97){ray(Q,N,0,xs,yr,.62);ray(Q,M,1,xs,yr,.6);ray(Q,vec3(.6235,.9137,1.),2,xs,yr,.4);}
 vec3 s=Q.rgb*fd;c=s+c-s*c;
 float v=y/(H*.42);
 if(v<1.){vec2 e=vec2(x-V.x,y)/3.;
  float a=1.-(1.-.8*texture(ca,(e-C0.xy)*C0.zw).r)*(1.-.8*texture(ca,(e-C1.xy)*C1.zw).g);
  a*=v<.35?mix(1.,.55,v/.35):mix(.55,0.,(v-.35)/.65);
  s=mix(N,vec3(1.),.35)*a*.5*fd;c=s+c-s*c;}
 o=vec4(c,1.);}`.replace("RK", RK.toFixed(3));
const MER_PS = `#version 300 es
in vec4 a;in vec4 b;out vec4 k;out float r;uniform vec4 V;uniform float e;
void main(){k=vec4(b.rgb,a.w);r=b.a/a.z;gl_PointSize=a.z*2.*e;gl_Position=vec4((a.x-V.x)/V.y*2.-1.,1.-a.y/V.z*2.,0.,1.);}`;
const MER_PF = `#version 300 es
precision highp float;in vec4 k;in float r;out vec4 o;uniform float e;
float ha(float d){return d<.3?mix(.95,.45,d/.3):d<.65?mix(.45,.12,(d-.3)/.35):d<1.?mix(.12,0.,(d-.65)/.35):0.;}
void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q),w=fwidth(q.x),a=ha(d)*k.a,b=r>0.?1.-smoothstep(r-w*.5,r+w*.5,d):0.;
 o=vec4(k.rgb*a*(1.-b)+vec3(b),a*(1.-b)+b);}`;
class Mer {
  constructor(cv) {
    this.cv = cv;
    this.np = 1;
    this.P = new Float32Array(NPL * 8);
    this.y = this.x = 0;
    if (!Mer.non && this.ouvreGL()) return;
    this.enDeux();
  }
  /* peindre comme avant : une toile qui a servi à WebGL ne sait plus faire autre chose, on la remplace */
  enDeux() {
    const t = this.cv.cloneNode(false);
    this.cv.replaceWith(t);
    this.cv = t;
    this.gl = null;
    this.c = t.getContext("2d");
    this.E = {};
    this.w = 0;
    this.tp = -9;
  }
  ouvreGL() {
    const g = this.cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: !Mer.force });
    if (!g) return false;
    const prog = (this.prog = (v, f) => {
      const p = g.createProgram();
      for (const [q, s] of [
        [g.VERTEX_SHADER, v],
        [g.FRAGMENT_SHADER, f],
      ]) {
        const h = g.createShader(q);
        g.shaderSource(h, s);
        g.compileShader(h);
        g.attachShader(p, h);
      }
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
      const U = {};
      for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
        const n = g.getActiveUniform(p, i).name;
        U[n] = g.getUniformLocation(p, n);
      }
      return { p, U };
    });
    const A = prog(MER_S, MER_F),
      B = prog(MER_PS, MER_PF);
    if (!A || !B) return false;
    this.gl = g;
    this.A = A;
    this.B = B;
    const quad = (this.va = g.createVertexArray());
    g.bindVertexArray(quad);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    let l = g.getAttribLocation(A.p, "q");
    g.enableVertexAttribArray(l);
    g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    g.bindVertexArray((this.vb = g.createVertexArray()));
    g.bindBuffer(g.ARRAY_BUFFER, (this.bp = g.createBuffer()));
    g.bufferData(g.ARRAY_BUFFER, this.P.byteLength, g.DYNAMIC_DRAW);
    for (const [n, d] of [
      ["a", 0],
      ["b", 16],
    ]) {
      l = g.getAttribLocation(B.p, n);
      g.enableVertexAttribArray(l);
      g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, d);
    }
    /* les deux motifs de reflets, côte à côte dans la même image : rouge et vert */
    const S = 150,
      D = [0, 1].map((n) => caustique(n).getContext("2d").getImageData(0, 0, S, S).data),
      px = new Uint8Array(S * S * 4);
    for (let i = 0; i < px.length; i += 4) {
      px[i] = D[0][i + 3];
      px[i + 1] = D[1][i + 3];
    }
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, S, S, 0, g.RGBA, g.UNSIGNED_BYTE, px);
    for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, q, g.LINEAR);
    this.w = 0;
    this.cv.addEventListener("webglcontextlost", () => this.gl === g && !g.fini && this.enDeux(), { once: true });
    return true;
  }
  /* la mémoire de la carte graphique est rendue tout de suite */
  ferme() {
    if (!this.gl) return;
    this.gl.fini = 1;
    const e = this.gl.getExtension("WEBGL_lose_context");
    if (e) e.loseContext();
    this.gl = null;
  }
  /* w et h = la place sur l'écran, en pixels de page */
  taille(w, h, eco) {
    const d = Math.min(window.devicePixelRatio || 1, eco ? 1.3 : 2, Math.max(1, Math.sqrt(2.6e6 / (w * h)))),
      a = Math.round(w * d),
      b = Math.round(h * d);
    if (!this.gl || (a === this.w && b === this.h)) return;
    this.w = this.cv.width = a;
    this.h = this.cv.height = b;
  }
  /* chaque grain : [x, y, rayon, force, r, v, b, rayon du point blanc]. Il s'allume près de l'étoile, de Zeni et du doigt */
  grains(V, t, cx, cy, L, eco) {
    const W = V.R - V.L,
      H = V.H,
      P = this.P;
    /* un téléphone qui peine en voit moins ; ils s'éteignent un à un */
    this.np = vers(this.np, eco ? 0.45 : 1, 1.2, cl(t - (this.nt ?? t), 0, 0.1));
    this.nt = t;
    const NP = NPL * this.np;
    let n = 0;
    for (let i = 0; i < NP; i++) {
      const p = 0.35 + rnd(i) * 0.75,
        x = V.L + ((((rnd(i + 9) * W - cx * p + Math.sin(t * 0.3 + i) * 14) % W) + W) % W),
        y = (((rnd(i + 5) * H - cy * p - t * (3 + p * 4)) % H) + H) % H,
        k = cl(NP - i),
        a = (0.25 + 0.3 * Math.sin(t * 0.8 + i * 2)) * k;
      let e = 0;
      for (const q of L) {
        const dx = q.x - x,
          dy = q.y - y,
          d = (dx * dx + dy * dy) / (q.r * q.r);
        if (d < 4) e = Math.max(e, Math.exp(-d * 1.6) * q.a);
      }
      const f = cl((a * 0.8 + 0.12 + e * 0.9) * k);
      if (f <= 0.01) continue;
      const c = rgb(e > 0.2 ? EVEIL[i % 4] : "#bff2ff");
      P[n] = x;
      P[n + 1] = y;
      P[n + 2] = (4 + p * 5) * (1 + e * 1.7);
      P[n + 3] = f;
      P[n + 4] = c[0] / 255;
      P[n + 5] = c[1] / 255;
      P[n + 6] = c[2] / 255;
      P[n + 7] = e > 0.25 ? (0.8 + p) * e * 1.3 : 0;
      n += 8;
    }
    return n / 8;
  }
  /* m = { V, pal, S (l'étoile), camX, camY, fond (0 en haut, 1 tout en bas), L (ce qui éveille), t } ;
     vue = qui regarde : en changeant de vue, l'eau continue d'où elle était, sans saut */
  peins(m, vue) {
    if (this.vue === vue) {
      this.x += m.camX - this.cx;
      this.y += m.camY - this.cy;
    } else this.tp = -9;
    this.vue = vue;
    this.cx = m.camX;
    this.cy = m.camY;
    const { V, pal: p, S, t } = m,
      fd = 1 - 0.35 * cl(m.fond);
    if (!this.gl) return this.enPetit(m, fd);
    const g = this.gl,
      W = V.R - V.L,
      H = V.H,
      zz = Math.max(0.45, Math.min(1, W / 400)),
      n = this.grains(V, t, this.x, this.y, m.L, V.eco),
      A = this.A.U,
      B = this.B.U,
      co = (u, h) => {
        const c = rgb(h);
        g.uniform3f(u, c[0] / 255, c[1] / 255, c[2] / 255);
      },
      tr = (u, f) => g.uniform3f(u, f(0) % TAU, f(1) % TAU, f(2) % TAU),
      y0 = (i) => {
        const per = H * 1.7;
        return (((H * (0.62 + i * 0.3) - this.y * (0.07 + i * 0.07)) % per) + per) % per;
      },
      d = (i) => i * 137 + this.y * 0.012 * (i + 1);
    g.viewport(0, 0, this.w, this.h);
    g.useProgram(this.A.p);
    g.uniform4f(A.V, V.L, W, H, zz);
    co(A.T, p.t);
    co(A.B, p.b);
    co(A.N, p.n);
    co(A.M, p.m);
    g.uniform3f(A.S, S.x, S.y, 0);
    g.uniform3f(A.RY, y0(0), y0(1), 0);
    tr(A.F0, (i) => d(i) * 0.021 + i * 2 + t * 0.13);
    tr(A.F1, (i) => d(i) * 0.052 - t * 0.19 + i * 3);
    tr(A.F2, (i) => d(i) * 0.117 + t * 0.3);
    tr(A.F3, (i) => d(i) * 0.017 + i * 1.7 + t * 0.07);
    [
      [A.C0, 129, 63, 5, 2],
      [A.C1, 93, 45, -5, 3],
    ].forEach(([u, a, b, vx, vy]) => g.uniform4f(u, (t * vx) % a, (t * vy - this.y * 0.1) % b, 1 / a, 1 / b));
    g.uniform1f(A.fd, fd);
    g.disable(g.BLEND);
    g.bindVertexArray(this.va);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    if (n) {
      g.useProgram(this.B.p);
      g.uniform4f(B.V, V.L, W, H, zz);
      g.uniform1f(B.e, this.w / W);
      g.enable(g.BLEND);
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.bindVertexArray(this.vb);
      g.bindBuffer(g.ARRAY_BUFFER, this.bp);
      g.bufferSubData(g.ARRAY_BUFFER, 0, this.P, 0, n * 8);
      g.drawArrays(g.POINTS, 0, n);
    }
    if (m.surf && this.nuit()) this.peinsNuit(m, W, H); /* par-dessus le plancton */
  }
  /* la mer de la fin, la nuit (nuit-mer.js) : son programme ne se prépare qu'au moment où on en a besoin */
  nuit() {
    if (this.C === undefined && this.gl) this.C = this.prog(MER_S, NUIT_F);
    return !!this.C && !!this.gl;
  }
  peinsNuit(m, W, H) {
    const g = this.gl,
      U = this.C.U,
      { y, n, t } = m.surf,
      ph = this.h / H,
      a = Math.max(0, y + HORIZON - 4),
      b = Math.min(H, y + 210);
    if (b <= a) return;
    g.enable(g.SCISSOR_TEST);
    g.scissor(0, Math.floor((H - b) * ph), this.w, Math.ceil((b - a) * ph));
    g.useProgram(this.C.p);
    g.uniform4f(U.V, m.V.L, W, H, 1);
    g.uniform4f(U.Y, y + HORIZON, n, LUNE_X, Math.sin(t * 0.13));
    VAGUES.forEach((v, i) => g.uniform4f(U["W[0]"] && i ? this.lieuW(i) : U["W[0]"], v.x, v.z, v.a, (v.d + v.w * t) % TAU));
    g.enable(g.BLEND);
    g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
    g.bindVertexArray(this.va);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.disable(g.SCISSOR_TEST);
  }
  lieuW(i) {
    const L = (this.LW = this.LW || []);
    return (L[i] = L[i] || this.gl.getUniformLocation(this.C.p, `W[${i}]`));
  }
  /* sans carte graphique : petite, au plus 30 fois par seconde */
  enPetit(m, fd) {
    const { V, t } = m,
      W = V.R - V.L,
      w = Math.ceil(W * 1.3),
      h = Math.ceil(V.H * 1.3);
    if (this.w !== w || this.h !== h) {
      this.w = this.cv.width = w;
      this.h = this.cv.height = h;
      this.tp = -9;
    }
    if (Math.abs(t - this.tp) < (V.eco ? 0.062 : 0.03) && Math.abs(this.yp - this.y) < 24) return;
    this.tp = t;
    this.yp = this.y;
    const c = this.c,
      k = w / W;
    c.setTransform(k, 0, 0, h / V.H, -V.L * k, 0);
    MAT.fond(c, V, m.pal, t, this.y, m.S, this.E, fd);
    const n = this.grains(V, t, this.x, this.y, m.L, V.eco) * 8,
      P = this.P;
    for (let i = 0; i < n; i += 8) {
      halo(c, P[i], P[i + 1], P[i + 2], `rgb(${P[i + 4] * 255},${P[i + 5] * 255},${P[i + 6] * 255})`, P[i + 3]);
      if (P[i + 7]) {
        rond(c, P[i], P[i + 1], P[i + 7]);
        c.fillStyle = "#fff";
        c.fill();
      }
    }
  }
}

/* ---------- peindre petit à petit ----------
   Un décor, c'est quelques centaines de coups de pinceau : peints d'un coup, l'image se fige. Ici on les note, puis on en donne
   quelques-uns à chaque image, pendant que rien ne presse. Le résultat est le même. */
const GRAD = /^(create|measure|isPoint|getTransform|getLineDash)/;
const BOUGE = /^(translate|scale|rotate|transform)$/;
class Lent {
  /* peins(c) = un dessin par étapes (yield), sur un faux pinceau : les vrais coups viendront ; regle() remet les réglages du
     dessin avant chaque étape, et rend de quoi les défaire */
  constructor(c, peins, regle) {
    this.c = c;
    this.L = [];
    this.i = 0;
    this.regle = regle;
    const L = this.L,
      etat = [{}],
      f = {};
    this.suite = peins(
      new Proxy(c, {
        get(_, k) {
          const e = etat[etat.length - 1];
          /* où en est le dessin noté, avec ses déplacements : planter (texture.js) s'en sert */
          if (k === "repere") return () => (e.repM ? c.getTransform().multiply(e.repM) : c.getTransform());
          if (k in e) return e[k];
          if (typeof c[k] !== "function") return c[k];
          return (
            f[k] ||
            (f[k] = GRAD.test(k)
              ? c[k].bind(c)
              : (...a) => {
                  if (k === "save") etat.push({ ...etat[etat.length - 1] });
                  if (k === "restore" && etat.length > 1) etat.pop();
                  if (BOUGE.test(k)) {
                    const e = etat[etat.length - 1],
                      m = e.repM || new DOMMatrix();
                    e.repM =
                      k === "translate"
                        ? m.translate(a[0], a[1])
                        : k === "scale"
                          ? m.scale(a[0], a[1])
                          : k === "rotate"
                            ? m.rotate((a[0] * 180) / PI)
                            : m.multiply(typeof a[0] === "object" ? a[0] : new DOMMatrix(a));
                  }
                  L.push(k, a);
                })
          );
        },
        set(_, k, v) {
          etat[etat.length - 1][k] = v;
          L.push(k, v);
          return true;
        },
      }),
    );
  }
  /* n = combien de vrais coups (remplir, tracer, poser une image), et une étape au plus ; vrai quand c'est fini */
  avance(n) {
    const { c, L } = this;
    do {
      if (this.i >= L.length && this.suite) {
        L.length = this.i = 0;
        const fini = this.regle();
        if (this.suite.next().done) this.suite = null;
        fini();
      }
      while (this.i < L.length && n > 0) {
        const k = L[this.i],
          a = L[this.i + 1];
        this.i += 2;
        if (typeof c[k] === "function") {
          c[k](...a);
          if (k === "fill" || k === "stroke" || k === "drawImage" || k === "fillRect") n--;
        } else c[k] = a;
      }
    } while (n > 1e6 && this.suite);
    return !this.suite && this.i >= L.length;
  }
  /* px = combien de points à peindre, à peu près : c'est la surface des coups qui retient une image, pas leur nombre ni le temps
     de les donner (la carte graphique les reçoit tous d'un coup, et peint après). Vrai quand c'est fini */
  donne(px) {
    const { c, L } = this,
      w = c.canvas.width,
      h = c.canvas.height,
      mini = (w * h) / 2400 /* le moindre coup a son prix */,
      B = (this.B = this.B || [1e9, 1e9, -1e9, -1e9]);
    let m = null;
    const p = (x, y) => {
        const a = m.a * x + m.c * y + m.e,
          b = m.b * x + m.d * y + m.f;
        if (a < B[0]) B[0] = a;
        if (b < B[1]) B[1] = b;
        if (a > B[2]) B[2] = a;
        if (b > B[3]) B[3] = b;
      },
      aire = () => Math.max(0, Math.min(w, B[2]) - Math.max(0, B[0])) * Math.max(0, Math.min(h, B[3]) - Math.max(0, B[1])),
      vide = () => ((B[0] = B[1] = 1e9), (B[2] = B[3] = -1e9)),
      boite = (x, y, l, k) => {
        const g = B.slice();
        vide();
        for (const [a, b] of [
          [x, y],
          [x + l, y],
          [x, y + k],
          [x + l, y + k],
        ])
          p(a, b);
        const r = aire();
        for (let i = 0; i < 4; i++) B[i] = g[i];
        return r;
      };
    while (px > 0) {
      if (this.i >= L.length) {
        if (!this.suite) return true;
        L.length = this.i = 0;
        const fini = this.regle();
        if (this.suite.next().done) this.suite = null;
        fini();
        m = null;
        px -= mini * 2.7;
        continue;
      }
      const k = L[this.i],
        a = L[this.i + 1];
      this.i += 2;
      if (typeof c[k] !== "function") {
        c[k] = a;
        continue;
      }
      m = m || c.getTransform();
      if (k === "beginPath") vide();
      else if (k === "moveTo" || k === "lineTo") p(a[0], a[1]);
      else if (k === "quadraticCurveTo" || k === "bezierCurveTo") for (let i = 0; i < a.length; i += 2) p(a[i], a[i + 1]);
      else if (k === "arc") (p(a[0] - a[2], a[1] - a[2]), p(a[0] + a[2], a[1] + a[2]));
      else if (k === "ellipse") {
        const r = Math.max(a[2], a[3]);
        (p(a[0] - r, a[1] - r), p(a[0] + r, a[1] + r));
      } else if (k === "rect") (p(a[0], a[1]), p(a[0] + a[2], a[1] + a[3]));
      c[k](...a);
      if (k === "fill") px -= mini + (typeof a[0] === "object" ? mini * 14 : aire());
      else if (k === "stroke")
        px -= mini + Math.min(aire(), 2 * (Math.max(0, B[2] - B[0]) + Math.max(0, B[3] - B[1])) * c.lineWidth * Math.hypot(m.a, m.b));
      else if (k === "fillRect") px -= mini + boite(...a);
      else if (k === "drawImage")
        px -= mini + (a.length > 5 ? boite(...a.slice(5)) : a.length > 3 ? boite(...a.slice(1)) : boite(a[1], a[2], a[0].width, a[0].height));
      else if (/^(save|restore|translate|rotate|scale|transform|setTransform|resetTransform)$/.test(k)) m = null;
    }
    return !this.suite && this.i >= L.length;
  }
}
