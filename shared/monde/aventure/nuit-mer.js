/* Aventure, la nuit sur la mer : le paysage de la fin (final.js), et celui de la carte quand l'histoire est finie.
   Une grande lune basse, la voie lactée, des nuages fins, et de longues houles lentes, de l'horizon jusqu'à nous. Dessous, tout au fond,
   les dix gardiens apaisés veillent, et l'étoile après eux.
   Le ciel est peint une seule fois (Nuit.ciel) ; seules bougent les houles, leurs reflets et quelques étoiles.
   Tout se compte depuis la surface : 0 = là où Zeni flotte, vers le haut c'est négatif. */
const LUNE_X = 214,
  LUNE_Y = -196,
  LUNE_R = 78,
  HORIZON = -66;
/* les rangs de houle, du plus loin au plus près : y, hauteur, longueur, vitesse, décalage, couleur de la crête, couleur du creux.
   Zeni et Filou flottent sur l'avant-dernier : il passe devant eux, et l'eau leur monte toujours à la même hauteur */
const HOULES = [
  { y: -61, a: 1, f: 0.052, s: 0.34, d: 0.4, c: "#7f8add", b: "#3f4ca6" },
  { y: -53, a: 2, f: 0.035, s: 0.38, d: 2.1, c: "#6a7cd6", b: "#303f98" },
  { y: -42, a: 3.6, f: 0.0255, s: 0.42, d: 4.4, c: "#5a72cf", b: "#26368a" },
  { y: -27, a: 6.6, f: 0.0195, s: 0.47, d: 1.2, c: "#4b69c6", b: "#1d2d7e" },
  { y: -9, a: 9.4, f: 0.0152, s: 0.5, d: 3.3, c: "#4164bf", b: "#172674" },
  { y: 9, a: 10.5, f: 0.012, s: 0.54, d: 5.2, c: "#3c67c2", b: "#14236e" },
  { y: 60, a: 17, f: 0.0098, s: 0.58, d: 0.9, c: "#3560b8", b: "#101d62" },
];
const PORTE = 5;
/* une houle : des creux larges, une crête plus fine, et une deuxième vague qui la traverse. De -1 (la crête) à 1 (le creux) */
const houle = (o, x, t) => {
  const s = 0.5 - 0.5 * Math.sin(x * o.f + t * o.s + o.d),
    q = Math.sin(x * o.f * 2.3 - t * o.s * 0.6 + o.d * 1.7);
  return (1 - 2 * s ** 1.7) * 0.82 + q * 0.18;
};
/* la vraie mer, peinte par la carte graphique (mer.js) : une surface qui se soulève, vue d'un peu au-dessus. Dix vagues y avancent vers
   nous, chacune à sa vitesse et un peu de travers : elles se croisent, se rattrapent, et il n'y a jamais deux crêtes pareilles.
   l = longueur, d'une crête à l'autre ; a = hauteur ; o = de combien elle vient de travers ; w = vitesse. Les quatre dernières ne sont que des rides.
   À l'échelle de Zeni : il flotte à 300 de nous, 72 plus bas que nos yeux */
const VAGUES = [
  [252, 6.6, 0.16, 0.46, 0.4],
  [176, 4.3, -0.42, 0.56, 2.3],
  [128, 2.6, 0.62, 0.68, 4.4],
  [92, 1.5, -0.14, 0.82, 1.2],
  [66, 0.7, 0.95, 0.98, 5.1],
  [47, 0.4, -0.8, 1.16, 3.4],
  [33, 0.24, 0.34, 1.4, 0.9],
  [23, 0.13, -0.55, 1.7, 2.7],
  [16, 0.075, 0.9, 2, 4.9],
  [11, 0.035, -0.2, 2.4, 1.8],
].map(([l, a, o, w, d]) => ({ a, w, d, x: (TAU / l) * Math.sin(o), z: (TAU / l) * Math.cos(o) }));
const NUIT_F = `#version 300 es
precision highp float;
in vec2 p;out vec4 o;
uniform vec4 V,Y;/* Y : l'horizon, la nuit de 0 à 1, la lune, une lente dérive */
uniform vec4 W[10];
const float CR=1.35;
float gr(vec2 q,float i){return .72+.34*sin(q.x*.013-q.y*.0045+i*2.1+Y.w*2.);}
/* tout près de nous, la houle s'aplatit : l'eau passe dessous sans bord net */
float pl(vec2 q){return mix(.4,1.,smoothstep(105.,265.,q.y));}
float ht(vec2 q){float h=0.;for(int i=0;i<5;i++){vec4 w=W[i];h+=w.z*gr(q,float(i))*2.*(exp(CR*(sin(q.x*w.x+q.y*w.y+w.w)-1.))-.39);}return h*pl(q);}
vec3 ciel(float e){return mix(mix(vec3(.50,.45,.74),vec3(.27,.30,.66),smoothstep(0.,.25,e)),vec3(.11,.15,.42),smoothstep(.15,.85,e));}
void main(){
 float yy=p.y-Y.x,x=p.x-Y.z;
 if(yy<.4)discard;
 /* où le regard touche l'eau : on avance vers le large, jusqu'à la première vague qui dépasse */
 float a=yy/58.,b=yy/88.,s=a,h=0.,d0=0.,s0=a;vec2 q;
 for(int i=0;i<=9;i++){
  s=mix(a,b,float(i)/9.);q=vec2(x,300.)/s;h=ht(q);
  float d=h-(72.-yy/s);
  if(d>=0.){if(i>0){s=mix(s0,s,d0/(d0-d));q=vec2(x,300.)/s;h=ht(q);}break;}
  d0=d;s0=s;}
 /* la pente, de larges formes rondes : les grandes vagues, et deux rides à peine. Au loin, les petites s'effacent */
 vec2 n=vec2(0.);
 for(int i=0;i<7;i++){vec4 w=W[i];vec2 u=i<4?q:q+vec2(11.*sin(q.y*.026+Y.w*4.),10.*sin(q.x*.022+q.y*.011));float f=u.x*w.x+u.y*w.y+w.w,l=6.283/length(w.xy);
  float k=w.z*(i<5?gr(q,float(i)):.55)*2.*CR*cos(f)*exp(CR*(sin(f)-1.))*smoothstep(4.,20.,l*s*s*1.6);
  n+=k*w.xy;}
 n*=pl(q)*.82;
 vec3 N=normalize(vec3(-n.x,1.,-n.y)),v=normalize(vec3(q.x,h-72.,q.y));
 vec3 r=reflect(v,N);r.y=abs(r.y);
 float fr=.04+.96*pow(1.-clamp(-dot(v,N),0.,1.),4.);
 float cr=smoothstep(-3.,9.,h),pr=smoothstep(60.,190.,yy);
 vec3 fond=mix(vec3(.075,.125,.42),vec3(.15,.30,.68),cr*.85);
 /* là où l'eau est mince, en haut des vagues, la lune passe au travers : une lueur douce, sans trait */
 float az=exp(-pow(x/(130.+yy*.55),2.));
 fond+=vec3(.08,.28,.36)*cr*cr*smoothstep(-.05,.30,-n.y)*(.5+.5*az);
 vec3 c=mix(fond,ciel(r.y),clamp(fr*.62,0.,1.));
 /* la lune dans l'eau : un chemin chaud, en longues lueurs couchées que la houle fait onduler et se rejoindre */
 vec2 m=(r.xy/max(r.z,.05)-vec2(0.,.40))*vec2(.9,.46);
 float L=length(m),e=smoothstep(.58,.0,L)*smoothstep(.1,.9,r.z);
 vec2 k=vec2(q.x*.03+1.1*sin(q.y*.035+Y.w*5.),q.y*.105+1.2*sin(q.x*.021-Y.w*4.));
 float ec=smoothstep(-.55,.95,sin(k.y+.8*sin(k.x))*.65+sin(k.y*1.7-k.x*.7+1.)*.35);
 e*=mix(1.,ec,smoothstep(14.,60.,yy))*az*mix(1.,.42,pr);
 c=1.-(1.-c)*(1.-vec3(.20,.17,.20)*az*mix(.95,.12,pr))*(1.-vec3(.86,.70,.62)*e*.8);
 float br=smoothstep(30.,0.,yy);c=mix(c,vec3(.55,.47,.74),br*.46);
 /* puis tout se fond dans le bleu du dessous */
 c=mix(c,vec3(.09,.15,.46),smoothstep(85.,215.,yy)*.62);
 float A=Y.y*(1.-smoothstep(120.,262.,yy));
 o=vec4(c,A);}`;
/* la hauteur de l'eau là où ils flottent (la même que dans le programme au-dessus) */
const hauteurs = (x, t) => {
  let h = 0;
  const X = x - LUNE_X,
    g = Math.sin(t * 0.13);
  for (let i = 0; i < 5; i++) {
    const w = VAGUES[i];
    h +=
      w.a *
      (0.72 + 0.34 * Math.sin(X * 0.013 - 300 * 0.0045 + i * 2.1 + g * 2)) *
      2 *
      (Math.exp(1.35 * (Math.sin(X * w.x + 300 * w.z + w.d + w.w * t) - 1)) - 0.39);
  }
  return h;
};
const vraieMer = () => !!(S && S.eau && S.eau.gl && S.eau.nuit());
/* de combien ils montent et descendent, et penchent */
const porte = (x, t) => (CALME ? 0 : vraieMer() ? -hauteurs(x, t) : houle(HOULES[PORTE], x, t) * HOULES[PORTE].a),
  penche = (x, t) => (CALME ? 0 : Math.atan((porte(x + 16, t) - porte(x - 16, t)) / 32));
const Nuit = {
  im: null,
  /* le ciel, peint une fois à l'écart. Son bas est à l'horizon. vite = tout de suite ; sinon une petite surface à chaque image */
  ciel(V, vite = 1) {
    const W = V.R - V.L,
      h = Math.round(V.H * 0.86),
      k = Math.min(V.k, 2.6),
      cle = [Math.round(W), h, k.toFixed(2)].join();
    if (!this.im || this.im._c !== cle) {
      this.rends();
      const im = (this.im = toile(W * k, (h + 12) * k));
      im._c = cle;
      im._h = h; /* et douze points de plus, sous l'horizon */
      this.lent = new Lent(
        im.getContext("2d"),
        (c) => {
          c.setTransform(k, 0, 0, k, -V.L * k, h * k);
          return this.peins(c, V.L, V.R, h);
        },
        () => () => {},
      );
    }
    if (this.lent && (vite ? (this.lent.avance(1e9), 1) : this.lent.donne(this.im.width * this.im.height * 0.1))) this.lent = null;
    return this.im;
  },
  /* pendant la remontée, tout ce qu'il faut là-haut se prépare ; vrai quand c'est prêt */
  prete(V) {
    if (this.im && !this.lent && this.vu === V.k) return true;
    if (S && S.eau && S.eau.gl && S.eau.C === undefined) return (S.eau.nuit(), false);
    this.ciel(V, 0);
    if (!this.lent) this.vu = V.k;
    return false;
  },
  rends() {
    if (this.im) this.im.width = this.im.height = 1;
    this.im = this.lent = null;
  },
  *peins(c, L, R, h) {
    const W = R - L,
      my = LUNE_Y - HORIZON,
      /* une tache douce, étirée et penchée */
      tache = (x, y, rx, ry, col, a, r = 0) => {
        c.save();
        c.translate(x, y);
        c.rotate(r);
        c.scale(1, ry / rx);
        halo(c, 0, 0, rx, col, a);
        c.restore();
      },
      g = c.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, "#050722");
    g.addColorStop(0.34, "#0b0f3c");
    g.addColorStop(0.62, "#191f63");
    g.addColorStop(0.83, "#343787");
    g.addColorStop(0.95, "#655da8");
    g.addColorStop(1, "#8d78b8");
    c.fillStyle = g;
    c.fillRect(L, -h, W, h + 12);
    /* ---------- la voie lactée : une grande arche, de l'horizon à gauche jusqu'au plus haut du ciel, à droite ---------- */
    const bx = (u) => lerp(L - 20, R + 10, u ** 1.15),
      by = (u) => -h * (0.37 + 0.33 * Math.sin(u * 1.45)),
      pen = (u) => Math.atan2(by(Math.min(1, u + 0.03)) - by(Math.max(0, u - 0.03)), bx(Math.min(1, u + 0.03)) - bx(Math.max(0, u - 0.03))),
      bord = (u, e) => {
        const p = pen(u);
        return [bx(u) - Math.sin(p) * e, by(u) + Math.cos(p) * e, p];
      },
      la = (u) => (30 + 18 * Math.sin(u * PI)) * (0.85 + 0.15 * Math.sin(u * 9));
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 60; i++) {
      const u = i / 59,
        [x, y, p] = bord(u, (rnd(i + 11) - 0.5) * la(u) * 0.8),
        q = la(u) * (1.3 + 0.9 * rnd(i + 5));
      tache(x, y, q * 1.5, q, ["#3d4478", "#4a4276", "#375478", "#574672"][i % 4], 0.15 + 0.08 * rnd(i + 31), p);
    }
    for (let i = 0; i < 40; i++) {
      const u = 0.03 + 0.94 * rnd(i + 60),
        [x, y, p] = bord(u, (rnd(i + 71) - 0.5) * la(u) * 0.6);
      tache(x, y, 16 + 30 * rnd(i + 81), 8 + 13 * rnd(i + 91), i % 3 ? "#9fa3dc" : "#d3a2c4", 0.13, p);
    }
    c.globalCompositeOperation = "source-over";
    yield;
    /* ses voiles sombres, qui la partagent */
    for (let i = 0; i < 30; i++) {
      const u = 0.06 + 0.88 * (i / 29),
        [x, y, p] = bord(u, Math.sin(u * 7 + 1) * la(u) * 0.24 + (rnd(i + 14) - 0.5) * 9);
      tache(x, y, 26 + 18 * rnd(i + 2), 7 + 7 * rnd(i + 9), "#0e1140", 0.3, p + (rnd(i) - 0.5) * 0.5);
    }
    yield;
    /* ---------- les étoiles : beaucoup de minuscules, peu de grandes ---------- */
    const loinLune = (x, y) => cl((Math.hypot(x - LUNE_X, y - my) - LUNE_R * 1.15) / 120),
      bas = (y) => cl((-y - 24) / 120),
      pose = (x, y, r, a, i) => {
        const v = a * loinLune(x, y) * bas(y);
        if (v < 0.04) return;
        rond(c, x, y, r);
        c.fillStyle = al(["#ffffff", "#dfe6ff", "#fff1d6", "#ffffff"][i % 4], v);
        c.fill();
      },
      n = Math.round((W * h) / 520);
    for (let i = 0; i < n; i++) pose(L + rnd(i * 1.37 + 400) * W, -rnd(i * 2.11 + 900) * h, 0.36 + 0.5 * rnd(i + 17) ** 2, 0.35 + 0.6 * rnd(i + 23), i);
    /* la poussière d'étoiles de la voie lactée, serrée au milieu */
    for (let i = 0; i < n * 1.5; i++) {
      const u = rnd(i * 1.7 + 3000),
        [x, y] = bord(u, (rnd(i + 5000) + rnd(i + 6000) + rnd(i + 7000) - 1.5) * la(u) * 1.2);
      pose(x, y, 0.32 + 0.4 * rnd(i + 41) ** 2, 0.3 + 0.65 * rnd(i + 53), i);
    }
    yield;
    this.G = [];
    for (let i = 0; i < Math.round(n / 15); i++) {
      const x = L + rnd(i * 3.3 + 77) * W,
        y = -30 - rnd(i * 4.7 + 12) * (h - 40),
        r = 0.95 + 1.15 * rnd(i + 97) ** 2,
        v = loinLune(x, y) * bas(y);
      if (v < 0.25) continue;
      halo(c, x, y, r * 7, i % 3 ? "#cfd8ff" : "#ffe6c0", 0.5 * v);
      pose(x, y, r, 1, i);
      if (r > 1.35) this.G.push([x, y, r, v]);
    }
    yield;
    /* ---------- la lune ---------- */
    halo(c, LUNE_X, my, 330, "#5f69bd", 0.55);
    halo(c, LUNE_X, my, 200, "#8b93dc", 0.5);
    halo(c, LUNE_X, my, 132, "#e4e8ff", 0.72);
    const l = c.createRadialGradient(LUNE_X - 20, my - 22, 8, LUNE_X, my, LUNE_R);
    l.addColorStop(0, "#fffdf5");
    l.addColorStop(0.6, "#fbf5e9");
    l.addColorStop(0.88, "#ebe5ee");
    l.addColorStop(1, "#d9d6ee");
    c.save();
    rond(c, LUNE_X, my, LUNE_R);
    c.fillStyle = l;
    c.fill();
    c.clip();
    /* ses mers, comme des nuages sous la peau */
    for (const [x, y, q, a] of [
      [-26, -16, 50, 0.42],
      [-4, -34, 38, 0.32],
      [22, 22, 46, 0.4],
      [24, -26, 28, 0.3],
      [-34, 24, 32, 0.26],
      [4, 46, 36, 0.24],
      [46, -2, 26, 0.24],
      [-14, 4, 24, 0.2],
    ])
      halo(c, LUNE_X + x, my + y, q, "#aeb4de", a);
    /* elle est ronde : un peu plus sombre au bord d'en bas */
    halo(c, LUNE_X + 34, my + 62, 70, "#b7a9d6", 0.4);
    c.restore();
    /* la brume de l'horizon, qui la reçoit */
    for (const [x, rx, ry, col, a] of [
      [LUNE_X, 320, 52, "#a98fcb", 0.5],
      [LUNE_X, 150, 34, "#ffe0d2", 0.55],
    ])
      tache(x, 2, rx, ry, col, a);
    yield;
    /* ---------- des nuages longs et légers, éclairés du côté de la lune ---------- */
    const nuage = (x, y, w, e, s) => {
      const N = Math.round(w / 9),
        haut = y > my ? -1 : 1;
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N,
          v = Math.sin(u * PI) ** 0.8 * (0.6 + 0.4 * Math.sin(u * 11 + s * 3) ** 2),
          X = x + (u - 0.5) * w,
          Y = y + Math.sin(u * 4 + s) * e * 0.3 + (rnd(i + s * 9) - 0.5) * e * 0.4;
        tache(X, Y, 20 + w * 0.07 * v, e * (0.35 + 0.8 * v), "#39397f", 0.2 + 0.18 * v);
      }
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N,
          v = Math.sin(u * PI) ** 1.1 * (0.6 + 0.4 * Math.sin(u * 11 + s * 3) ** 2),
          X = x + (u - 0.5) * w,
          Y = y + Math.sin(u * 4 + s) * e * 0.3 + haut * e * 0.34 * v,
          pr = cl(1.25 - Math.hypot(X - LUNE_X, (Y - my) * 0.9) / 230, 0.12, 1);
        tache(X, Y, 15 + w * 0.05 * v, e * (0.16 + 0.4 * v), i % 3 ? "#cdc6f0" : "#ffe6ea", 0.42 * pr);
      }
    };
    yield;
    nuage(LUNE_X + 78, my + 56, 280, 36, 0.4);
    nuage(LUNE_X - 104, my + 34, 230, 31, 2.2);
    nuage(LUNE_X - 150, my + 82, 250, 27, 3.6);
    nuage(LUNE_X + 170, my + 92, 230, 24, 1.4);
    nuage(LUNE_X + 160, my - 42, 170, 22, 5);
    if (W > 520) {
      nuage(R - 150, my - 96, 300, 32, 0.9);
      nuage(L + 150, my - 30, 280, 32, 4.1);
    }
  },
  /* ---------- la mer ---------- */
  rang(c, V, o, k, t, a = 1) {
    const L = V.L - 6,
      R = V.R + 6,
      pas = 10,
      P = [];
    for (let x = L; x <= R + pas; x += pas) P.push([x, o.y + houle(o, x, t) * o.a]);
    const suite = HOULES[k + 1],
      devant = k >= PORTE,
      bas = devant ? o.y + 190 : suite.y + suite.a + 8,
      g = c.createLinearGradient(0, o.y - o.a, 0, bas);
    if (k === PORTE) {
      /* devant eux, l'eau est claire : on voit leurs pieds au travers */
      g.addColorStop(0, al(o.c, 0.5));
      g.addColorStop(0.13, al(mix(o.c, o.b, 0.6), 0.72));
      g.addColorStop(0.34, al(o.b, 0.7));
      g.addColorStop(1, al(o.b, 0));
    } else if (devant) {
      g.addColorStop(0, al(o.c, 0.86));
      g.addColorStop(0.15, al(mix(o.c, o.b, 0.6), 0.76));
      g.addColorStop(0.4, al(o.b, 0.44));
      g.addColorStop(1, al(o.b, 0));
    } else {
      g.addColorStop(0, o.c);
      g.addColorStop(0.45, mix(o.c, o.b, 0.62));
      g.addColorStop(1, o.b);
    }
    c.save();
    c.globalAlpha *= a;
    c.beginPath();
    c.moveTo(L, bas);
    for (const [x, y] of P) c.lineTo(x, y);
    c.lineTo(R + pas, bas);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    /* la lune passe au travers des crêtes : une lueur verte et bleue, juste dessous, là où l'eau est mince */
    for (let i = 1; i < P.length - 1; i++) {
      const [x, y] = P[i];
      if (P[i - 1][1] < y || P[i + 1][1] <= y) continue;
      const f = cl(1.15 - Math.abs(x - LUNE_X) / 330, 0.3, 1),
        w = 0.7 / o.f;
      c.save();
      c.translate(x, y + o.a * 0.62);
      c.scale(1, (o.a * 1.25) / w);
      halo(c, 0, 0, w, "#7fd6f2", 0.62 * f);
      c.restore();
    }
    /* ses plis : de longues touches claires et sombres, couchées dans le sens de la vague, qui la suivent */
    if (k > 1) {
      const n = 5 + Math.round((V.R - V.L) / 44),
        l = V.R - V.L + 200,
        ep = devant ? (k === PORTE ? 40 : 74) : (suite.y - o.y) * 0.95;
      for (let i = 0; i < n; i++) {
        const u = rnd(i * 5.3 + k * 17),
          d = (rnd(i * 2.9 + k * 7) * l - (t * o.s) / o.f / 2.4) % l,
          x = V.L - 100 + (d < 0 ? d + l : d),
          y = o.y + o.a * 0.7 + houle(o, x, t) * o.a * (1 - u * 0.5) + 2 + ep * u,
          w = (30 + 34 * rnd(i + k * 3)) * (0.5 + 0.13 * k),
          cl1 = i % 2;
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan((houle(o, x + 12, t) - houle(o, x - 12, t)) * (o.a / 24)) * (1 - u * 0.4));
        c.scale(1, (1.6 + 0.75 * k) / w);
        halo(c, 0, 0, w, cl1 ? "#86a8f0" : "#0b154e", (cl1 ? 0.3 : 0.42) * (1 - 0.55 * u));
        c.restore();
      }
    }
    /* la crête : un liseré qui s'épaissit là où la vague est haute, et s'efface dans les creux */
    const lg = c.createLinearGradient(V.L, 0, V.R, 0),
      p = (x) => cl((x - V.L) / (V.R - V.L));
    lg.addColorStop(0, "rgba(206,220,255,.34)");
    lg.addColorStop(p(LUNE_X - 80), "rgba(228,236,255,.7)");
    lg.addColorStop(p(LUNE_X), "rgba(255,250,240,.98)");
    lg.addColorStop(p(LUNE_X + 80), "rgba(228,236,255,.7)");
    lg.addColorStop(1, "rgba(206,220,255,.3)");
    c.beginPath();
    for (const [x, y] of P) c.lineTo(x, y - 0.2);
    for (let i = P.length - 1; i >= 0; i--) {
      const [x, y] = P[i],
        q = cl((o.y - y) / o.a);
      c.lineTo(x, y - 0.2 + (0.5 + 0.25 * o.a) * q * q);
    }
    c.closePath();
    c.fillStyle = lg;
    c.fill();
    c.restore();
  },
  /* le chemin de lune : des éclats couchés sur chaque houle, serrés à l'horizon, larges devant nous. Ils montent et descendent avec elle */
  chemin(c, k, t, a = 1) {
    const o = HOULES[k],
      s = HOULES[k + 1],
      h = (s ? s.y : o.y + 46) - o.y,
      n = [8, 9, 10, 11, 11, 13, 11][k],
      l = [18, 25, 34, 44, 54, 64, 74][k];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        q = rnd(k * 31 + i * 7.3),
        x = LUNE_X + (q - 0.5) * 2 * l * (0.55 + 0.45 * u) + Math.sin(t * (0.3 + 0.3 * rnd(i + k)) + i * 2.4) * (2 + k),
        y = o.y + houle(o, x, t) * o.a + 1.5 + h * u * 0.92,
        v = 0.55 + 0.45 * Math.sin(t * (0.9 + 0.7 * rnd(i * 3 + k)) + i * 1.9 + k),
        w = (8 + 4.6 * k) * (0.6 + 0.75 * rnd(i + 5 * k)) * (0.75 + 0.25 * v);
      c.save();
      c.translate(x, y);
      c.scale(1, (1.5 + 0.44 * k) / w);
      halo(c, 0, 0, w, "#fff6e6", a * (0.45 + 0.5 * v) * (1 - 0.07 * k) * 1.05);
      c.restore();
    }
  },
  /* derrière eux : le ciel, puis cinq rangs. y = la surface à l'écran, n de 0 à 1 */
  fond(c, V, y, t, n) {
    const h = V.H,
      W = V.R - V.L;
    c.save();
    c.globalAlpha = n;
    /* sous l'eau, la nuit. La vraie mer est peinte dessous : le voile ne commence que là où elle s'éclaircit */
    const e = c.createLinearGradient(0, y, 0, y + h * 0.75);
    e.addColorStop(0, `rgba(12,20,84,${vraieMer() ? 0 : 0.72})`);
    if (vraieMer()) {
      e.addColorStop(0.13, "rgba(12,20,84,0)");
      e.addColorStop(0.3, "rgba(13,22,88,.76)");
    }
    e.addColorStop(vraieMer() ? 0.55 : 0.4, "rgba(8,13,62,.62)");
    e.addColorStop(1, "rgba(7,9,48,.5)");
    c.fillStyle = e;
    c.fillRect(V.L, Math.max(-2, y), W, h + 4 - Math.max(-2, y));
    if (y > -90) {
      const im = this.ciel(V),
        yh = y + HORIZON;
      if (yh > im._h) {
        c.fillStyle = "#050722";
        c.fillRect(V.L, -2, W, yh - im._h + 4);
      }
      c.drawImage(im, V.L, yh - im._h, W, im._h + 12);
      c.translate(0, y);
      for (const [x, Y, r, v] of this.G) {
        const b = CALME ? 0.4 : 0.5 + 0.5 * Math.sin(t * (0.5 + (r % 0.1) * 6) + x);
        if (Y + HORIZON + y > -10) halo(c, x, Y + HORIZON, r * (6 + 4 * b), "#eef2ff", 0.55 * b * v);
      }
      if (!vraieMer())
        for (let k = 0; k < PORTE; k++) {
          this.rang(c, V, HOULES[k], k, t);
          /* une nappe de lumière, sous les éclats */
          c.save();
          c.translate(LUNE_X, HOULES[k].y + 5);
          c.scale(1, 0.16);
          halo(c, 0, 0, 62 + 22 * k, "#c9d2ff", 0.42 - 0.05 * k);
          c.restore();
          this.chemin(c, k, t);
        }
    }
    c.restore();
  },
  /* devant eux : les deux dernières houles, puis l'eau qui s'éclaircit et laisse voir le fond */
  devant(c, V, t, a = 1) {
    if (vraieMer()) return this.baigne(c, V, t, a);
    for (let k = PORTE; k < HOULES.length; k++) {
      this.rang(c, V, HOULES[k], k, t, a);
      c.save();
      c.globalAlpha *= a;
      c.save();
      c.translate(LUNE_X, HOULES[k].y + (k === PORTE ? 24 : 34));
      c.scale(1, k === PORTE ? 0.2 : 0.3);
      halo(c, 0, 0, 150, "#b9c8ff", 0.26);
      c.restore();
      this.chemin(c, k, t, 0.85);
      c.restore();
    }
  },
  /* sur la vraie mer : l'eau leur monte à mi-corps. On ne teinte que ce qui est déjà dessiné, sous la ligne de l'eau */
  baigne(c, V, t, a) {
    const g = c.createLinearGradient(0, 0, 0, 92);
    g.addColorStop(0, `rgba(48,88,190,${0.5 * a})`);
    g.addColorStop(0.3, `rgba(26,54,150,${0.78 * a})`);
    g.addColorStop(0.7, `rgba(18,36,112,${0.62 * a})`);
    g.addColorStop(1, "rgba(18,36,112,0)");
    c.save();
    c.globalCompositeOperation = "source-atop";
    c.beginPath();
    c.moveTo(V.L - 4, 92);
    for (let x = V.L - 4; x <= V.R + 8; x += 8) c.lineTo(x, 7 + porte(x, t));
    c.lineTo(V.R + 8, 92);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.restore();
  },
  /* tout au fond, les dix gardiens apaisés : une lueur chacun, de la plus proche à la plus lointaine, jusqu'à l'étoile */
  /* fond = jusqu'où on les voit sous la surface, au-dessus du bouton ; large = un grand écran : ils prennent leurs aises */
  /* où veille le gardien k */
  veilleur(k, fond = 196, large = 0) {
    const yb = Math.min(188, Math.max(96, fond - 8)),
      ya = Math.max(52, Math.min(126, yb - 48)),
      u = k / 9;
    return { x: 214 + Math.sin(k * 0.8 + 3.7) * lerp(142, 18, u ** 0.8) * (1 + 0.7 * large), y: lerp(ya, yb, u ** 0.9) };
  },
  veillent(c, t, a = 1, fond = 196, large = 0) {
    for (let k = 9; k >= 0; k--) {
      const u = k / 9,
        { x, y } = this.veilleur(k, fond, large),
        q = lerp(26, 9, u),
        b = CALME ? 0.85 : 0.8 + 0.2 * Math.sin(t * 0.8 - k * 0.7);
      halo(c, x, y, q * 1.9, COUL_G[k], 0.62 * b * a);
      halo(c, x, y, q * 0.6, "#fff8ea", 0.8 * b * a);
    }
  },
};
/* la couleur de chaque gardien, de la Hâte au Vacarme */
const COUL_G = ["#ffb35c", "#b9c6f2", "#8fd0c8", "#ff8d6a", "#b79cf0", "#a8d86c", "#f7a3bd", "#ffd98a", "#7fb4ee", "#a9a4f0"];
