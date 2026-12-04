// Ricochets : moteur de rendu WebGL embarqué (aucune librairie, rien à charger : marche hors ligne).
// Une passe plein écran calcule chaque pixel par lancer de rayons : ciel, nuages, collines et arbres en
// silhouettes, bateaux et oiseaux lointains, eau (normal maps animées en deux couches, Fresnel, reflets,
// ondes qui déforment la surface et les reflets, scintillement du soleil), berge en galets, ponton, cabane
// et la pierre (galet aplati à texture minérale, ombre et reflet sur l'eau). Une deuxième passe dessine
// les gouttes (éclaboussures) en points.
// Le shader est compilé par lieu (RC_LIEUX, lieux.js) : des #define choisis d'après les données du lieu ne gardent que
// ses variantes (DECOR_*, PLAGE_*, OBJ_ZENI, NENU_DECO, BRUME, OBJETS_JEU) ; les valeurs (rive, eau, pente…) sont des
// uniformes. Le lac de Zeni (lieu 1, sans objets de jeu) donne exactement le rendu d'origine.
// API : const R = RCRendu.creer(canvas) ; R.ok ; R.lieu(L, objets) (compile si besoin, renvoie vrai) ; R.taille(l, h) ;
// R.image(E) ; R.detruire(). RCRendu.bruit(u, v, canal) = même bruit que la texture uBruit (rive d'en face côté JS).
// E (préparé par jeu.js) : t, cam {pos, m (9 nombres, colonnes droite/haut/avant), tan}, ciel {...},
// pierre {on, pos, rot, roti, rad, col, mouil, graine}, ondes (Float32Array 64), bateaux (12), oiseaux (16),
// fen (0..1, fenêtre éclairée), parts {buf: Float32Array (x, y, z, taille, alpha ; alpha < 0 = libellule), n},
// lieu (entrée de RC_LIEUX), jeu {o: Float32Array 48 (x, z, rayon, type), s: Float32Array 48 (état, instant touché,
// angle, 0), n} : type 1 bouée, 2 cible, 3 nénuphar, 4 rocher ; état 0 normal, 1 prochain, 2 fait.
(() => {
  "use strict";

  const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uT;
uniform vec3 uCam;
uniform mat3 uCamM;
uniform float uTan;
uniform vec3 uSun, uSunC, uZen, uHor, uFog, uAmb, uDeep, uBot;
uniform float uNuit, uNuage, uAstre, uExpo;
uniform sampler2D uBruit, uNorm;
uniform vec3 uPP, uPRad, uPCol;
uniform mat3 uPR, uPRi;
uniform float uPMouil, uPGraine, uPOn;
uniform vec4 uPA, uPB, uPC;
uniform vec3 uPCol2;
uniform vec4 uOnde[16];
uniform vec4 uBat[3];
uniform vec4 uOis[4];
uniform float uFen;
uniform vec4 uRv1, uRv2, uRv3;
uniform vec2 uRivD, uHerbe;
uniform vec3 uAbs;
uniform vec4 uPente;
uniform float uProfMax, uPlageH, uBrume;
#ifdef OBJETS_JEU
uniform vec4 uJo[12];
uniform vec4 uJs[12];
uniform float uNJo;
#endif

const float PI = 3.14159265;

float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
vec4 h24(vec2 p){
  vec4 q = fract(p.xyxy * vec4(.1031, .103, .0973, .1099));
  q += dot(q, q.wzxy + 33.33);
  return fract((q.xxyz + q.yzzw) * q.zywx);
}
float vn3(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1., 0., 0.)), f.x), mix(h31(i + vec3(0., 1., 0.)), h31(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(h31(i + vec3(0., 0., 1.)), h31(i + vec3(1., 0., 1.)), f.x), mix(h31(i + vec3(0., 1., 1.)), h31(i + vec3(1., 1., 1.)), f.x), f.y), f.z);
}

// ligne de la berge (z de l'eau selon x), donnée par le lieu (à Zeni : une avancée de terre à droite pour la cabane)
float rive(float x){ float c = (x - uRv3.y) / uRv3.z; return uRv1.x + uRv1.y * sin(x * uRv1.z + uRv1.w) + uRv2.x * sin(x * uRv2.y + uRv2.z) + uRv2.w * x * x + uRv3.x * exp(-c * c); }

#ifdef PLAGE_GRAVIER

// galets : mosaïque de cailloux (rgb = couleur, a = hauteur du galet 0..1, 0 entre les galets)
vec4 galets(vec2 q){
  vec2 c = q * 6., i = floor(c), f = fract(c), id = i;
  float b1 = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), k = i + g;
    vec4 hk = h24(k);
    vec2 r = g + hk.xy * .8 + .1 - f;
    vec2 ax = normalize(vec2(hk.z - .5, fract(hk.z * 7.31) - .5) + 1e-3);
    vec2 rr = vec2(dot(r, ax) * (.7 + .6 * fract(hk.w * 5.17)), dot(r, vec2(-ax.y, ax.x)));
    float d = mix(length(rr), max(abs(rr.x), abs(rr.y)) * 1.1, hk.y * .7) / (.42 + .3 * hk.w);
    if (d < b1) { b1 = d; id = k; }
  }
  vec4 hi = h24(id + 4.4);
  float h = hi.x, h2 = hi.y, h3 = hi.z;
  vec3 col = vec3(.62, .6, .56);
  col = mix(col, vec3(.74, .71, .64), step(.3, h));
  col = mix(col, vec3(.62, .47, .2), step(.5, h));
  col = mix(col, vec3(.5, .27, .22), step(.62, h));
  col = mix(col, vec3(.27, .37, .29), step(.72, h));
  col = mix(col, vec3(.5, .38, .26), step(.8, h));
  col = mix(col, vec3(.3, .31, .33), step(.9, h));
  col *= .85 + .3 * h2;
  col = mix(vec3(dot(col, vec3(.33))), col, .78);
  float dome = sqrt(max(0., 1. - b1 * b1));
  return vec4(col, dome * smoothstep(1., .9, b1) * (.55 + .45 * h3));
}

// gravier de la plage : beaucoup de petites pierres anguleuses serrées (rgb = couleur, a = hauteur 0..1, 0 = fente)
vec4 gravier(vec2 q){
  vec2 c = q * 26., i = floor(c), f = fract(c), id = i;
  float b1 = 9., b2 = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), k = i + g;
    vec4 hk = h24(k + 31.7);
    vec2 r = g + hk.xy * .7 + .15 - f;
    vec2 ax = normalize(vec2(hk.z - .5, fract(hk.z * 7.31) - .5) + 1e-3);
    vec2 rr = vec2(dot(r, ax) * (.75 + .5 * fract(hk.w * 5.17)), dot(r, vec2(-ax.y, ax.x)));
    float d = mix(length(rr), max(abs(rr.x), abs(rr.y)) * 1.05, .55 + .45 * hk.y) / (.5 + .25 * hk.w);
    if (d < b1) { b2 = b1; b1 = d; id = k; } else if (d < b2) b2 = d;
  }
  vec4 hi = h24(id + 2.2);
  vec3 col = vec3(.64, .62, .58);
  col = mix(col, vec3(.76, .74, .69), step(.45, hi.x));
  col = mix(col, vec3(.6, .54, .46), step(.62, hi.x));
  col = mix(col, vec3(.62, .55, .52), step(.8, hi.x));
  col = mix(col, vec3(.31, .32, .34), step(.88, hi.x));
  col = mix(col, vec3(.45, .46, .48), step(.96, hi.x));
  col *= .82 + .3 * hi.y;
  float haut = pow(max(0., 1. - b1), .7) * (.6 + .4 * hi.z);
  return vec4(col, haut * smoothstep(.0, .14, b2 - b1));
}

#endif

// berge en relief : une pente douce qui monte vers toi
// le sol continue sous l'eau : pente douce, puis plus profonde
float pente(vec2 q){ float s = rive(q.x) - q.y; return s > 0. ? min(s, uPente.y) * uPente.x : s * uPente.z - s * s * uPente.w; }
// niveau de l'eau : monte et descend doucement, en vagues qui longent la rive
float niveau(vec2 q){ return .009 * sin(uT * 1.05 + q.x * .55 - q.y * .35) + .006 * sin(uT * .63 + q.x * .21 + 1.3) + .003 * sin(uT * 2.1 + q.x * 1.7 + q.y * .9); }
// gazon : à partir d'une certaine distance de l'eau (selon le lieu), avec un bord irrégulier
float herbeM(vec2 q){ return smoothstep(uHerbe.x, uHerbe.y, rive(q.x) - q.y + (texture2D(uBruit, q * .045).g - .5) * 1.4); }
#ifdef PLAGE_GRAVIER
// gros galets ronds près de l'eau : désactivés pour l'instant (GALETS = 1. pour les remettre)
const float GALETS = 0.;
float zoneG(vec2 q){ return GALETS * smoothstep(.75, .05, rive(q.x) - q.y + (texture2D(uBruit, q * .2).b - .5) * .5); }
float hBerge(vec2 q){
  float hm = herbeM(q);
  float h = pente(q);
  if (hm < .99) {
    float r = gravier(q).a * .018, gz = zoneG(q);
    if (gz > .02) r = max(r, galets(q).a * .06 * gz);
    h += r * (1. - hm);
  }
  return h + hm * .012 * texture2D(uBruit, q * .7).r;
}
#endif
#ifdef PLAGE_HERBE
// berge herbeuse jusqu'à l'eau, une bande de vase tout au bord
float hBerge(vec2 q){
  float hm = herbeM(q);
  return pente(q) + hm * .014 * texture2D(uBruit, q * .7).r + (1. - hm) * .006 * texture2D(uBruit, q * 1.9).g;
}
#endif
#ifdef PLAGE_ROCHERS
// gros blocs anguleux (granit gris, parfois rosé, un peu de lichen) ; a = hauteur du bloc 0..1, 0 entre les blocs
vec4 blocs(vec2 q){
  vec2 c = q * 2.5, i = floor(c), f = fract(c), id = i;
  float b1 = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), k = i + g;
    vec4 hk = h24(k + 17.3);
    if (hk.w < .3) continue;
    vec2 r = g + hk.xy * .7 + .15 - f;
    vec2 ax = normalize(vec2(hk.z - .5, fract(hk.z * 7.31) - .5) + 1e-3);
    vec2 rr = vec2(dot(r, ax) * (.75 + .5 * fract(hk.w * 5.17)), dot(r, vec2(-ax.y, ax.x)));
    float d = mix(length(rr), max(abs(rr.x), abs(rr.y)) * 1.08, .2 + .45 * hk.y) / (.3 + .28 * hk.w);
    if (d < b1) { b1 = d; id = k; }
  }
  vec4 hi = h24(id + 8.1);
  vec3 col = mix(vec3(.36, .35, .34), vec3(.52, .47, .43), hi.x);
  col = mix(col, vec3(.27, .27, .28), step(.7, hi.y));
  col *= .82 + .3 * vn3(vec3(q * 9., hi.z * 10.));
  col = mix(col, vec3(.62, .6, .38), smoothstep(.7, .84, vn3(vec3(q * 4., hi.x * 9.))) * .5);
  float dome = sqrt(max(0., 1. - b1 * b1));
  return vec4(col, smoothstep(1., .55, b1) * (.55 + .45 * hi.z) * (.85 + .15 * dome));
}
float hBerge(vec2 q){ return pente(q) + blocs(q).a * .07 + .01 * texture2D(uBruit, q * 2.3).b; }
#endif
// cherche le sol entre le haut de la plage et la surface de l'eau (t1)
float marcheBerge(vec3 ro, vec3 rd, float t1){
  float t0 = max(0., (ro.y - uPlageH) / -rd.y);
  if (t1 <= t0) return -1.;
  float dt = (t1 - t0) / 7., ta = t0;
  for (int i = 1; i <= 7; i++) {
    float t = t0 + dt * float(i);
    vec3 q = ro + rd * t;
    if (q.z < rive(q.x) + 1. && q.y < hBerge(q.xz)) {
      float a = ta, b = t;
      for (int j = 0; j < 3; j++) {
        float m = .5 * (a + b);
        vec3 r = ro + rd * m;
        if (r.y < hBerge(r.xz)) b = m; else a = m;
      }
      return b;
    }
    ta = t;
  }
  return -1.;
}

#ifdef PLAGE_GRAVIER
// couleur du sol (gravier, et galets ronds près de l'eau) ; a = relief 0..1 ; g = sur une pierre
vec4 rocheCoul(vec2 q, float loin, out float g){
  vec4 gv = gravier(q);
  float gz = zoneG(q), a;
  vec4 gl = gz > .02 ? galets(q) : vec4(0.);
  vec3 col;
  if (gl.a * .06 * gz > gv.a * .018) {
    a = gl.a;
    g = smoothstep(.0, .05, gl.a);
    col = mix(vec3(.13, .11, .09), gl.rgb * (.7 + .35 * a) * (.82 + .3 * vn3(vec3(q * 70., 5.))), g);
  } else {
    a = gv.a;
    g = smoothstep(.0, .08, gv.a);
    col = mix(vec3(.15, .13, .11), gv.rgb * (.8 + .32 * gv.a), g);
  }
  vec3 moy = mix(vec3(.55, .53, .49), vec3(.52, .46, .38), gz * .6) * (.85 + .3 * vn3(vec3(q * 2., 3.)));
  g *= 1. - loin;
  return vec4(mix(col, moy, loin), mix(a, .5, loin));
}
#endif
#ifdef PLAGE_HERBE
// vase : boue sombre, feuilles mortes
vec4 rocheCoul(vec2 q, float loin, out float g){
  g = 0.;
  float n = vn3(vec3(q * 3., 1.)), m = vn3(vec3(q * 11., 2.));
  vec3 col = mix(vec3(.17, .15, .1), vec3(.27, .24, .15), n) * (.8 + .35 * m);
  col = mix(col, vec3(.36, .26, .12), step(.78, vn3(vec3(q * 5.5, 7.))) * (1. - loin) * .6);
  return vec4(col, .4 + .2 * m);
}
#endif
#ifdef PLAGE_ROCHERS
// blocs et gravier clair entre eux
vec4 rocheCoul(vec2 q, float loin, out float g){
  vec4 b = blocs(q);
  g = smoothstep(.0, .06, b.a);
  float n = vn3(vec3(q * 22., 3.));
  vec3 gr = mix(vec3(.5, .49, .46), vec3(.68, .66, .62), n) * (.8 + .3 * vn3(vec3(q * 60., 4.)));
  vec3 col = mix(gr * .72, b.rgb * (.75 + .35 * b.a), g);
  vec3 moy = vec3(.56, .55, .52) * (.85 + .3 * vn3(vec3(q * 2., 3.)));
  g *= 1. - loin;
  return vec4(mix(col, moy, loin), mix(max(b.a, .3 * n), .5, loin));
}
#endif

// ---------- ciel ----------
vec3 ciel(vec3 d){
  float e = max(d.y, 0.);
  vec3 c = mix(uHor, uZen, pow(smoothstep(0., .42, e), .55));
  float s = max(dot(d, uSun), 0.);
  float jour = 1. - uNuit;
  c += uSunC * (pow(s, 5.) * .16 + pow(s, 48.) * .3) * (.35 + .65 * jour) * step(-.15, uSun.y);
  c += uSunC * smoothstep(mix(.99965, .9997, uAstre), mix(.9999, .99985, uAstre), s) * mix(8., 2.2, uAstre);
  c += uSunC * (pow(s, 700.) * 1.1 + pow(s, 140.) * .35) * mix(1., .4, uAstre);
  if (d.y > 0.) {
    vec2 uv = d.xz / (d.y + .1) * .05 + uT * vec2(.0011, .0004);
    float n = texture2D(uBruit, uv).r * .62 + texture2D(uBruit, uv * 2.7 + .31).g * .38;
    float cov = smoothstep(.45 - uNuage * .12, .72, n) * smoothstep(.0, .1, d.y);
    float ep = smoothstep(.45, .9, n);
    vec3 bord = mix(vec3(1.) * (.62 * uSunC + uAmb * .95), uHor * .78 + uAmb * .2, ep * .55);
    c = mix(c, bord, cov * .9);
    vec2 g = d.xz / (d.y + .25) * 70.;
    vec2 id = floor(g); vec2 f = fract(g) - .5;
    float hs = h21(id);
    float star = step(.986, hs) * smoothstep(.22, .0, length(f)) * (.6 + .4 * sin(uT * 2. + hs * 40.));
    c += vec3(.9, .92, 1.) * star * uNuit * (1. - cov) * smoothstep(.04, .2, d.y);
  }
  return c;
}

// ---------- rive d'en face : forêt en vrai relief (rangées d'arbres à leur vraie distance) ----------
// distance (m) de la rive d'en face selon l'azimut
float rivLoin(float az){ return uRivD.x + uRivD.y * texture2D(uBruit, vec2(az / (2. * PI) * 2., .31)).r; }
// rayon (ro, d) contre le cylindre vertical de rayon D autour du point de vue : h = hauteur, s = position le long de la rive (m)
float cyl(vec3 ro, vec3 d, float D, out float h, out float s){
  vec2 o = ro.xz, v = d.xz;
  float a = dot(v, v);
  h = 1e9; s = 0.;
  if (a < 1e-7) return -1.;
  float b = dot(o, v), c = dot(o, o) - D * D;
  float t = (-b + sqrt(max(b * b - a * c, 0.))) / a;
  vec3 p = ro + d * t;
  h = p.y; s = atan(p.x, p.z) * D;
  return t;
}
// oiseaux au loin
vec3 oiseaux(vec3 c, float az, float e){
  for (int i = 0; i < 4; i++) {
    vec4 o = uOis[i];
    if (o.z <= 0.) continue;
    float dx = mod(az - o.x + PI, 2. * PI) - PI;
    vec2 q = vec2(dx, e - o.y) / o.z;
    if (abs(q.x) < 1. && abs(q.y) < 1.) {
      float fl = sin(uT * 6.5 + o.w);
      float y = abs(q.x) * (.25 + .35 * fl) - .45 * q.x * q.x * (1. - fl * .3);
      float th = .1 * (1. - abs(q.x) * .8);
      c = mix(c, uHor * .35 + vec3(.05), smoothstep(th, th * .3, abs(q.y - y)) * .85);
    }
  }
  return c;
}
#if defined(DECOR_ZENI) || defined(DECOR_MONTAGNE)
// une rangée d'arbres : épicéas étagés, feuillus et mélèzes jaune-vert ; vrai = un arbre couvre ce point
bool arbres(float s, float y, float sp, float hmin, float hmax, float gr, float cote, out vec3 col){
  col = vec3(0.);
  if (y < 0. || y > hmax * 1.02) return false;
  float c = floor(s / sp);
  for (int k = -1; k <= 1; k++) {
    float cc = c + float(k);
    vec4 hk = h24(vec2(cc, gr));
    float H = mix(hmin, hmax, hk.y) * (.62 + .6 * vn3(vec3(cc * sp * .025, gr, 1.))), yy = y / H;
    if (yy > 1.) continue;
    float x = s - (cc + .5 + (hk.x - .5) * .8) * sp;
    float r, et = 0.;
    bool sapin = hk.z < .9;
    if (sapin) {
      // épicéa : étages de branches qui retombent
      float W = H * (.15 + .05 * hk.w);
      et = fract(yy * (7. + 4. * hk.w) + hk.x * 3.);
      r = W * pow(1. - yy, 1.1) * (.55 + .45 * smoothstep(.0, .9, et));
      r *= .9 + .2 * vn3(vec3(s * .9, y * 1.4, cc));
      r = max(r, yy < .97 ? H * .012 : 0.);
    } else {
      // feuillu ou mélèze : couronne bosselée
      float W = H * (.24 + .08 * hk.w), q = (yy - .58) / .42;
      float a = atan(x, (yy - .58) * H);
      r = W * sqrt(max(0., 1. - q * q)) * (.75 + .3 * sin(a * 5. + hk.x * 9.) * .5 + .25 * vn3(vec3(s * .5, y * .5, cc)));
      if (yy < .3) r = max(r, H * .015);
    }
    if (abs(x) < r) {
      vec3 b = sapin ? mix(vec3(.04, .085, .05), vec3(.075, .135, .07), hk.w)
                     : (hk.z > .975 ? vec3(.36, .27, .07) : mix(vec3(.13, .2, .06), vec3(.24, .3, .09), hk.w));
      float nx = clamp(x / max(r, .05), -1., 1.);
      float lum = .55 + .45 * clamp(nx * cote * 1.4 + .1, -1., 1.);
      if (sapin) lum *= .55 + .6 * smoothstep(.15, .85, et);
      lum *= (.7 + .45 * vn3(vec3(s * 1.6, y * 2.2, cc * 3.))) * (.78 + .32 * yy);
      if (r < H * .02) { b = vec3(.08, .065, .05); lum = .8; }
      col = b * lum;
      return true;
    }
  }
  return false;
}
#endif
#ifdef DECOR_ZENI
// montagnes au loin (angulaires), un peu de neige sur les plus hautes
float cLoin(float az){
  float u = az / (2. * PI);
  return .02 + .085 * texture2D(uBruit, vec2(u * 3., .17)).r + .02 * texture2D(uBruit, vec2(u * 13., .71)).g;
}

vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = oiseaux(ciel(d), az, e);
  if (e > .42) return c;
  vec3 lum = uAmb * 1.35 + uSunC * .42;
  float cote = uSun.x * cos(az) - uSun.z * sin(az);
  // montagnes
  float hm = cLoin(az);
  if (e < hm) {
    vec3 mc = mix(vec3(.25, .28, .3), vec3(.16, .2, .17), smoothstep(hm - .02, hm - .07, e)) * lum;
    float neige = smoothstep(.075, .1, hm) * smoothstep(hm - .035, hm - .012, e + (vn3(vec3(az * 300., e * 600., 1.)) - .5) * .02);
    mc = mix(mc, vec3(.92, .94, 1.) * (uAmb * .9 + uSunC * .55), neige);
    c = mix(mc, uFog, .55);
  }
  float Ds = rivLoin(az), h, s, t;
  // colline boisée derrière la rive
  t = cyl(ro, d, Ds + 380., h, s);
  float Hc = 30. + 130. * smoothstep(.25, .8, texture2D(uBruit, vec2(az / (2. * PI) * 4., .43)).b);
  Hc += 5. * vn3(vec3(s * .12, 0., 1.)) + 3. * vn3(vec3(s * .5, 0., 2.));
  if (t > 0. && h < Hc) {
    float cime = smoothstep(Hc - 14., Hc, h);
    vec3 fc = mix(vec3(.05, .1, .06), vec3(.13, .19, .08), vn3(vec3(s * .05, h * .05, 4.)));
    fc *= .5 + .65 * vn3(vec3(s * .3, h * .45, 5.)) * (.75 + .5 * cime);
    fc *= .85 + .3 * smoothstep(0., Hc, h) * smoothstep(.3, .7, vn3(vec3(s * .006, 0., 11.)));
    c = mix(fc * lum, uFog, 1. - exp(-t * .0008));
  }
  // forêt dense (aucun trou de ciel), coiffée d'une frange de cimes
  vec3 ac;
  const float FG = .0012;
  t = cyl(ro, d, Ds + 95., h, s);
  if (t > 0.) {
    float mur = 11. + 9. * vn3(vec3(s * .03, 0., 8.)) + 3. * vn3(vec3(s * .2, 0., 9.));
    if (h < mur) {
      vec3 fc = mix(vec3(.04, .08, .05), vec3(.1, .15, .07), vn3(vec3(s * .25, h * .35, 6.)));
      fc *= .6 + .5 * vn3(vec3(s * .9, h * 1.2, 7.)) * (.6 + .4 * smoothstep(mur - 8., mur, h));
      c = mix(fc * lum, uFog, 1. - exp(-t * FG));
    } else if (arbres(s, h - mur + 3., 3.4, 6., 13., 41., cote, ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  }
  t = cyl(ro, d, Ds + 45., h, s);
  if (t > 0. && arbres(s, h - 3., 3.8, 15., 30., 17., cote, ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  t = cyl(ro, d, Ds, h, s);
  if (t > 0.) {
    if (h < .7) {
      // la rive : rochers gris et herbe, dans l'ombre des arbres
      vec3 bc = mix(vec3(.14, .19, .08), vec3(.36, .35, .31), smoothstep(.45, .7, vn3(vec3(s * .35, 0., 6.))));
      bc *= .65 + .4 * vn3(vec3(s * 1.5, h * 3., 7.));
      c = mix(bc * lum, uFog, 1. - exp(-t * FG));
    } else if (arbres(s, h - .7, 4.2, 14., 27., 5., cote, ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  }
  // bateaux (à leur vraie distance, donc reflétés exactement)
  for (int i = 0; i < 3; i++) {
    vec4 b = uBat[i];
    if (b.z <= 0.) continue;
    t = cyl(ro, d, b.y, h, s);
    if (t <= 0.) continue;
    float x = s - b.x * b.y, L = b.z;
    float coque = step(-.05, h) * step(h, .55) * step(abs(x), L * (.42 + h * .2));
    float yv = (h - .6) / (L * 1.1);
    float voile = step(0., yv) * step(yv, 1.) * step(-.06, x) * step(x, .06 + L * .42 * (1. - yv));
    vec3 cv = vec3(.95, .93, .88) * (uAmb * .9 + uSunC * .5);
    float f = 1. - exp(-t * .0012);
    c = mix(c, mix(vec3(.12, .13, .16), uFog, f), coque);
    c = mix(c, mix(cv, uFog, f), voile);
  }
  return c;
}
#endif
#if defined(DECOR_ETANG) || defined(DECOR_MONTAGNE)
// rangée d'arbres d'un type : 0 = saule (couronne arrondie, rideau de branches qui retombent), 1 = feuillu rond,
// 2 = mélèze (cône étroit et léger, vert-jaune) ; dens = part des emplacements occupés
bool rangee(float s, float y, float sp, float hmin, float hmax, float gr, float cote, float dens, float type, out vec3 col){
  col = vec3(0.);
  if (y < 0. || y > hmax * 1.02) return false;
  float c = floor(s / sp);
  for (int k = -1; k <= 1; k++) {
    float cc = c + float(k);
    vec4 hk = h24(vec2(cc, gr));
    if (fract(hk.w * 13.7) > dens) continue;
    float H = mix(hmin, hmax, hk.y), yy = y / H;
    if (yy > 1.) continue;
    float x = s - (cc + .5 + (hk.x - .5) * .7) * sp;
    float r;
    vec3 b;
    float lum;
    if (type < .5) {
      float W = H * (.36 + .1 * hk.z), q = (yy - .66) / .34;
      float dome = W * sqrt(max(0., 1. - q * q)) * (.85 + .25 * vn3(vec3(s * .8, y * .8, cc)));
      float br = vn3(vec3(s * 2.6, y * .35, cc));
      float bas = .1 + .16 * vn3(vec3(s * 2.2, 0., cc)) + .06 * br;
      float rid = (yy < .66 && yy > bas) ? W * (1. - .45 * (.66 - yy)) * (.8 + .25 * br) : 0.;
      r = max(dome, rid);
      b = mix(vec3(.19, .27, .09), vec3(.32, .4, .15), hk.z);
      lum = (.8 + .2 * br) * (.7 + .4 * yy) * (.82 + .3 * vn3(vec3(s * .9, y * .9, cc)));
    } else if (type < 1.5) {
      float W = H * (.3 + .08 * hk.z), q = (yy - .6) / .4;
      float a = atan(x, (yy - .6) * H);
      r = W * sqrt(max(0., 1. - q * q)) * (.8 + .1 * sin(a * 5. + hk.x * 9.) + .2 * vn3(vec3(s * .6, y * .6, cc)));
      if (yy < .25) r = max(r, H * .018);
      b = mix(vec3(.1, .2, .07), vec3(.2, .3, .1), hk.z);
      lum = .7 + .4 * vn3(vec3(s * 1.4, y * 1.6, cc * 3.));
    } else {
      float W = H * (.15 + .04 * hk.z);
      float et = fract(yy * (6. + 3. * hk.z) + hk.x * 3.);
      r = W * (1. - yy) * (.5 + .5 * smoothstep(.0, .8, et)) * (.8 + .35 * vn3(vec3(s * 1.2, y * 1.5, cc)));
      r = max(r, yy < .98 ? H * .011 : 0.);
      b = hk.z < .25 ? mix(vec3(.05, .1, .06), vec3(.08, .14, .07), hk.w) : mix(vec3(.3, .37, .12), vec3(.48, .5, .17), hk.z);
      lum = .6 + .5 * smoothstep(.1, .8, et);
    }
    if (abs(x) < r) {
      float nx = clamp(x / max(r, .05), -1., 1.);
      lum *= .55 + .45 * clamp(nx * cote * 1.4 + .1, -1., 1.);
      if (r < H * .022) { b = vec3(.09, .07, .05); lum = .8; }
      col = b * lum;
      return true;
    }
  }
  return false;
}
#endif
#ifdef DECOR_ETANG
// roseaux : touffes de tiges fines qui penchent un peu, quelques massettes brunes
bool roseaux(float s, float y, float sp, float hmax, float gr, float dens, out vec3 col){
  col = vec3(0.);
  if (y < 0. || y > hmax) return false;
  float touffe = smoothstep(1. - dens, 1.2 - dens, vn3(vec3(s * .35 / sp * .07, gr, 2.)));
  if (touffe <= 0.) return false;
  float c = floor(s / sp);
  for (int k = -1; k <= 1; k++) {
    float cc = c + float(k);
    vec4 hk = h24(vec2(cc, gr + 3.));
    float H = hmax * (.45 + .55 * hk.y) * touffe;
    if (y > H) continue;
    float yy = y / H;
    float x = s - (cc + .5 + (hk.x - .5) * .9) * sp - (hk.z - .5) * sp * 1.6 * yy * yy;
    float w = sp * (.17 + .1 * hk.w) * (1. - .65 * yy);
    bool mass = hk.w > .74 && yy > .64 && yy < .88;
    if (mass) w = sp * .3;
    if (abs(x) < w) {
      col = mass ? vec3(.3, .19, .1) : mix(vec3(.18, .28, .09), vec3(.5, .52, .27), yy * .75 + hk.z * .25);
      col *= .72 + .38 * (x / w * .5 + .5);
      return true;
    }
  }
  return false;
}
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = oiseaux(ciel(d), az, e);
  if (e > .42) return c;
  vec3 lum = uAmb * 1.35 + uSunC * .42;
  float cote = uSun.x * cos(az) - uSun.z * sin(az);
  float Ds = rivLoin(az), h, s, t;
  vec3 ac;
  const float FG = .0016;
  // un bois de feuillus derrière l'étang
  t = cyl(ro, d, Ds + 30., h, s);
  if (t > 0.) {
    float mur = 5. + 5. * vn3(vec3(s * .04, 0., 8.)) + 2. * vn3(vec3(s * .2, 0., 9.));
    if (h < mur) {
      vec3 fc = mix(vec3(.06, .12, .05), vec3(.15, .22, .08), vn3(vec3(s * .25, h * .35, 6.)));
      fc *= .6 + .55 * vn3(vec3(s * .9, h * 1.2, 7.)) * (.6 + .4 * smoothstep(mur - 6., mur, h));
      c = mix(fc * lum, uFog, 1. - exp(-t * FG));
    } else if (rangee(s, h - mur + 2., 4., 4., 7.5, 31., cote, 1., 1., ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  }
  // saules au bord de l'eau
  t = cyl(ro, d, Ds + 4., h, s);
  if (t > 0. && rangee(s, h + .2, 9.5, 6., 10., 23., cote, .62, 0., ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  // berge d'herbe et roseaux de la rive d'en face
  t = cyl(ro, d, Ds, h, s);
  if (t > 0.) {
    if (h < .35) {
      vec3 bc = mix(vec3(.13, .2, .07), vec3(.24, .3, .12), vn3(vec3(s * .4, h * 4., 6.)));
      c = mix(bc * lum, uFog, 1. - exp(-t * FG));
    } else if (roseaux(s, h - .35, .22, 1.9, 5., .55, ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  }
  // touffes de roseaux tout près, sur les côtés
  t = cyl(ro, d, 8., h, s);
  float sa = abs(s / 8.);
  if (t > 0. && sa > .17 && sa < 1.3 && roseaux(s, h + .05, .07, 1.5 * smoothstep(.17, .3, sa), 9., .5, ac)) c = ac * lum;
  return c;
}
#endif
#ifdef DECOR_MONTAGNE
// Montagnes : des sommets distincts (un par cellule le long de la crête, plus un grand sommet en face), chacun avec
// un profil concave et des flancs dissymétriques ; la crête est le plus haut d'entre eux, d'où des cols entre les pics.
vec4 pic(float k, float W, float sd, float h0, float hv){
  vec4 hk = h24(vec2(k, sd));
  float H = h0 + hv * hk.y * hk.y;
  return vec4((k + .5 + (hk.x - .5) * .6) * W, H, H * (1.25 + .75 * hk.z), H * (1.25 + .75 * hk.w));
}
float profil(vec4 p, float x){ float dx = x - p.x; return p.y * pow(max(0., 1. - abs(dx) / (dx < 0. ? p.z : p.w)), 1.45); }
float massif(float s, float W, float sd, float h0, float hv, vec4 grand, out vec4 dom){
  float c = floor(s / W), best = profil(grand, s);
  dom = grand;
  for (int k = -2; k <= 2; k++) {
    vec4 q = pic(c + float(k), W, sd, h0, hv);
    float v = profil(q, s);
    if (v > best) { best = v; dom = q; }
  }
  return best;
}
// crête déchiquetée : dents de rocher, plus marquées sur les hauts sommets
float dents(float s, float Hb){
  float n1 = 1. - abs(2. * texture2D(uBruit, vec2(s * .0021, .27)).g - 1.);
  float n2 = 1. - abs(2. * texture2D(uBruit, vec2(s * .0063, .81)).b - 1.);
  float n3 = texture2D(uBruit, vec2(s * .019, .43)).r;
  return Hb * (.07 * n1 * n1 + .04 * n2 + .018 * n3 - .06);
}
// crête complète : grands sommets + épaulements et aiguilles plus petits sur leurs flancs
float crete(float s, float W, float sd, float h0, float hv, vec4 grand, out vec4 P){
  vec4 Q;
  float a = massif(s, W, sd, h0, hv, grand, P), b = massif(s, W * .3, sd + 5., h0 * .35, hv * .5, vec4(0.), Q);
  if (b > a) (a = b), (P = Q);
  return a + dents(s, a);
}
// neige : bleutée à l'ombre, blanche au soleil
vec3 neigeC(float ec){ return mix(vec3(.66, .74, .9) * (uAmb * 1.7 + uSunC * .3), vec3(1., 1., 1.) * (uAmb * .9 + uSunC * .95), clamp(ec, 0., 1.)); }
// couleur d'un flanc : arêtes qui rayonnent depuis le sommet, couloirs de neige, rocher, neige selon l'altitude
vec3 flanc(float s, float h, vec4 P, float cote, vec3 lum, float neigeAlt, out float rib2){
  float dx = s - P.x, dy = max(P.y - h, 0.);
  float a = atan(dx, dy + 40.);
  // arêtes et couloirs qui rayonnent depuis le sommet, détails plus fins dessus
  float rib = texture2D(uBruit, vec2(a * 2.2 + P.x * .0013, dy * .0018 + .2)).r;
  rib2 = texture2D(uBruit, vec2(a * 7. + P.x * .0021, dy * .006 + .6)).g;
  float dr = texture2D(uBruit, vec2(a * 2.2 + P.x * .0013 + .02, dy * .0018 + .2)).r - rib;
  float side = clamp(dx / (dy * .35 + 25.), -1., 1.);
  float cs = clamp(cote * 2.5, -1., 1.);
  float ec = .58 + .32 * side * cs + clamp(dr * 18. * cs, -.3, .3) + (rib2 - .5) * .3;
  // neige : en haut, plus bas dans les couloirs ; les arêtes et les parois raides restent rocheuses
  float sn = smoothstep(neigeAlt - 25., neigeAlt + 25., h + 130. * (rib2 - .5) + 90. * (.5 - rib));
  sn *= 1. - smoothstep(.62, .74, rib) * smoothstep(.45, .7, rib2) * .9;
  sn = max(sn, smoothstep(.32, .22, rib) * smoothstep(neigeAlt * .35, neigeAlt * .65, h));
  vec3 roc = mix(vec3(.24, .22, .21), vec3(.46, .41, .36), rib2) * (.75 + .35 * rib);
  return mix(roc * lum * clamp(ec, .25, 1.2), neigeC(ec), sn);
}
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = oiseaux(ciel(d), az, e);
  if (e > .42) return c;
  vec3 lum = uAmb * 1.35 + uSunC * .42;
  float cote = uSun.x * cos(az) - uSun.z * sin(az);
  float h, s, t, r2;
  vec3 ac;
  vec4 P;
  vec3 voile = mix(uHor, uFog, .5);
  // chaîne lointaine, enneigée, voilée de bleu
  t = cyl(ro, d, 4200., h, s);
  if (t > 0.) {
    if (h < crete(s, 1300., 9., 300., 480., vec4(0.), P)) c = mix(flanc(s, h, P, cote, lum, 280., r2), voile, .5);
  }
  // le massif en face : un grand sommet, ses voisins, des cols ; forêt sombre au pied
  const float DM = 1700.;
  t = cyl(ro, d, DM, h, s);
  if (t > 0.) {
    if (h < crete(s, 700., 3., 200., 340., vec4(-60., 470., 520., 720.), P)) {
      vec3 mc = flanc(s, h, P, cote, lum, 255., r2);
      float pied = 70. + 50. * texture2D(uBruit, vec2(s * .0006, .12)).r;
      float foret = smoothstep(pied, pied - 18., h + 24. * (r2 - .5));
      vec3 fc = mix(vec3(.05, .09, .06), vec3(.1, .15, .08), r2) * lum * (.7 + .4 * texture2D(uBruit, vec2(s * .02, h * .02)).r);
      mc = mix(mc, fc, foret);
      c = mix(mc, voile, (1. - exp(-t * .00022)) * .45);
    }
  }
  float Ds = rivLoin(az);
  const float FG = .001;
  // pentes boisées basses au bord du lac
  t = cyl(ro, d, Ds + 90., h, s);
  if (t > 0.) {
    float Hs = 4. + 15. * texture2D(uBruit, vec2(s / (Ds + 90.) / (2. * PI) * 7., .66)).r + 3. * vn3(vec3(s * .05, 0., 3.));
    float cime = 2.5 * vn3(vec3(s * .5, 0., 5.)) + 1.5 * abs(sin(s * .8));
    if (h < Hs + cime) {
      vec3 fc = mix(vec3(.04, .08, .05), vec3(.1, .16, .08), vn3(vec3(s * .3, h * .4, 6.))) * (.6 + .6 * vn3(vec3(s * 1.2, h * 1.6, 7.)));
      c = mix(fc * lum, uFog, 1. - exp(-t * FG));
    }
  }
  // épicéas et mélèzes près de l'eau, par bosquets
  t = cyl(ro, d, Ds + 14., h, s);
  if (t > 0. && vn3(vec3(s * .03, 0., 11.)) > .42 && arbres(s, h - 1.2, 5.5, 8., 17., 7., cote, ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  // la rive : rochers sombres
  t = cyl(ro, d, Ds, h, s);
  if (t > 0.) {
    float hr = 1. + 1.6 * vn3(vec3(s * .12, 0., 5.)) + .6 * vn3(vec3(s * .6, 0., 6.));
    if (h < hr) {
      vec3 bc = mix(vec3(.26, .25, .24), vec3(.42, .39, .35), vn3(vec3(s * .5, h * .8, 6.))) * (.55 + .5 * smoothstep(.0, hr, h));
      c = mix(bc * lum, uFog, 1. - exp(-t * FG));
    }
  }
  return c;
}
#endif

// ---------- objets : ponton (gauche) et cabane (droite) ----------
#ifdef OBJ_ZENI
float boite(vec3 ro, vec3 rd, vec3 a, vec3 b, out vec3 n){
  vec3 r = rd + step(abs(rd), vec3(1e-6)) * 1e-6;
  vec3 ir = 1. / r;
  vec3 t0 = (a - ro) * ir, t1 = (b - ro) * ir;
  vec3 tn = min(t0, t1), tf = max(t0, t1);
  float n0 = max(max(tn.x, tn.y), tn.z), f0 = min(min(tf.x, tf.y), tf.z);
  n = vec3(0.);
  if (n0 > f0 || n0 < 0.) return -1.;
  n = -sign(r) * step(tn.yzx, tn.xyz) * step(tn.zxy, tn.xyz);
  return n0;
}
// plaque de toit tournée autour de z
float plaque(vec3 ro, vec3 rd, vec3 c, vec3 h, float an, out vec3 n){
  float cs = cos(an), sn = sin(an);
  vec3 o = ro - c;
  vec3 lo = vec3(cs * o.x + sn * o.y, -sn * o.x + cs * o.y, o.z);
  vec3 ld = vec3(cs * rd.x + sn * rd.y, -sn * rd.x + cs * rd.y, rd.z);
  vec3 ln;
  float t = boite(lo, ld, -h, h, ln);
  n = vec3(cs * ln.x - sn * ln.y, sn * ln.x + cs * ln.y, ln.z);
  return t;
}
float pignon(vec3 ro, vec3 rd, float z, out vec3 n){
  if (abs(rd.z) < 1e-5) return -1.;
  float t = (z - ro.z) / rd.z;
  if (t <= 0.) return -1.;
  vec3 p = ro + rd * t;
  float top = 2. + (1.45 - abs(p.x - 10.)) * .58;
  n = vec3(0., 0., -sign(rd.z));
  return (p.x > 8.6 && p.x < 11.4 && p.y > 1.99 && p.y < top) ? t : -1.;
}
bool objets(vec3 ro, vec3 rd, out float t, out vec3 n, out float m){
  t = 1e9; n = vec3(0., 1., 0.); m = 0.;
  bool h = false; vec3 nn; float tt;
  vec3 bb;
  if (boite(ro, rd, vec3(-7.4, -.2, 1.8), vec3(-5.6, .56, 13.2), bb) > 0. || (ro.x > -7.4 && ro.x < -5.6 && ro.z > 1.8 && ro.z < 13.2)) {
    tt = boite(ro, rd, vec3(-7.25, .34, 1.9), vec3(-5.75, .44, 13.), nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 1.; h = true; }
    for (int i = 0; i < 4; i++) {
      float z = 2.5 + float(i) * 3.4;
      tt = boite(ro, rd, vec3(-7.3, -.2, z), vec3(-7.12, .55, z + .18), nn);
      if (tt > 0. && tt < t) { t = tt; n = nn; m = 2.; h = true; }
      tt = boite(ro, rd, vec3(-5.88, -.2, z), vec3(-5.7, .55, z + .18), nn);
      if (tt > 0. && tt < t) { t = tt; n = nn; m = 2.; h = true; }
    }
  }
  if (boite(ro, rd, vec3(8.3, -.1, 5.1), vec3(11.7, 3.4, 8.3), bb) > 0. || (ro.x > 8.3 && ro.x < 11.7 && ro.z > 5.1 && ro.z < 8.3 && ro.y < 3.4)) {
    tt = boite(ro, rd, vec3(10.5, 2.3, 7.15), vec3(10.86, 3.25, 7.5), nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 5.; h = true; }
    tt = boite(ro, rd, vec3(9.45, -.05, 5.22), vec3(10.55, .2, 5.6), nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 1.; h = true; }
    tt = boite(ro, rd, vec3(8.6, -.05, 5.6), vec3(11.4, 2., 8.), nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 3.; h = true; }
    tt = plaque(ro, rd, vec3(9.22, 2.43, 6.8), vec3(.92, .05, 1.42), .524, nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 4.; h = true; }
    tt = plaque(ro, rd, vec3(10.78, 2.43, 6.8), vec3(.92, .05, 1.42), -.524, nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 4.; h = true; }
    tt = pignon(ro, rd, 5.6, nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 3.; h = true; }
    tt = pignon(ro, rd, 8., nn);
    if (tt > 0. && tt < t) { t = tt; n = nn; m = 3.; h = true; }
  }
  return h;
}

// ombre portée par le ponton et la cabane (seulement près d'eux)
float ombreObj(vec3 p){
  if (uSun.y < .03) return 1.;
  bool pres = (p.x > -9.5 && p.x < -4. && p.z > -1. && p.z < 14.) || (p.x > 6.5 && p.x < 15. && p.z > 1. && p.z < 9.);
  if (!pres) return 1.;
  float t, m; vec3 n;
  return objets(p + uSun * .02, uSun, t, n, m) ? .42 : 1.;
}
vec3 bois(float u, float v, float pl, float gr){
  vec3 b = mix(vec3(.4, .28, .19), vec3(.52, .37, .25), h21(vec2(pl, gr)));
  b = mix(b, vec3(.48, .45, .41), .45 * smoothstep(.35, .85, vn3(vec3(u * 2., v * 1.4, pl))));
  return b * (.84 + .16 * vn3(vec3(u * 45., v * 2.5, pl * 7.)));
}
vec3 objCoul(vec3 p, vec3 n, float m, vec3 rd){
  vec3 alb;
  float ao = mix(.6, 1., smoothstep(-.05, .45, p.y)), spec = 0.;
  if (m < 1.5) {
    // planches du ponton (et la marche de la cabane) : bois gris délavé, interstices sombres, clous
    float pl = floor(p.z / .24), f = fract(p.z / .24);
    alb = bois(p.x, p.z, pl, 1.);
    alb = mix(alb, vec3(.5, .49, .47), .3);
    if (n.y > .5) {
      alb *= .35 + .65 * smoothstep(.0, .06, f) * smoothstep(1., .94, f);
      vec2 cl = vec2(fract(p.x / .7 + .5), f);
      alb *= 1. - .5 * smoothstep(.03, .0, length((cl - vec2(.5, .5)) * vec2(.7 * 4., .24 * 4.)));
    } else alb *= .68;
  } else if (m < 2.5) {
    alb = vec3(.21, .17, .13) * (.75 + .35 * vn3(p * 7.));
    alb *= mix(.45, 1., smoothstep(-.02, .25, p.y));
    alb = mix(alb, vec3(.12, .16, .1), smoothstep(.12, .0, p.y) * .5);
  } else if (m < 3.5) {
    // murs : planches verticales et couvre-joints, bois grisé, bas sali, fondation en pierres
    float u = abs(n.x) > .5 ? p.z : p.x, w = .22;
    float pl = floor(u / w), fu = fract(u / w), dj = min(fu, 1. - fu);
    alb = bois(u, p.y, pl, 5.);
    alb *= mix(1.1, 1., smoothstep(.05, .09, dj)) * (1. - .45 * smoothstep(.07, .095, dj) * (1. - smoothstep(.095, .13, dj)));
    alb = mix(alb, alb * vec3(.7, .8, .66), smoothstep(.55, .1, p.y) * .7);
    alb *= 1. - .25 * smoothstep(.5, .9, vn3(vec3(u * 1.5, p.y * .4, 2.))) * smoothstep(1.9, .6, p.y);
    if (p.y < .24) {
      vec2 sq = vec2(u * 4.5 + floor(p.y * 9.) * .5, p.y * 9.);
      vec2 si = floor(sq), sf = fract(sq);
      alb = vec3(.44, .42, .39) * (.65 + .45 * h21(si)) * (1. - .55 * (1. - smoothstep(.0, .1, min(min(sf.x, 1. - sf.x), min(sf.y, 1. - sf.y)))));
    }
    // porte (côté lac) : planches peintes, cadre, poignée
    if (n.z < -.5 && abs(p.x - 10.) < .44 && p.y < 1.8 && p.y > .2) {
      if (abs(p.x - 10.) > .38 || p.y > 1.74) alb = vec3(.62, .6, .55);
      else {
        float dp = fract((p.x - 9.62) / .126);
        alb = vec3(.2, .3, .27) * (.8 + .25 * vn3(vec3(p.x * 30., p.y * 3., 1.))) * (.7 + .3 * smoothstep(.0, .08, min(dp, 1. - dp)));
        if (length(vec2(p.x - 10.27, p.y - .95)) < .028) { alb = vec3(.15); spec = .6; }
      }
    }
    // fenêtre (côté gauche) : cadre clair, croisillons, vitre qui reflète le ciel (et s'allume le soir)
    if (n.x < -.5 && abs(p.z - 6.8) < .44 && abs(p.y - 1.25) < .36) {
      float fz = abs(p.z - 6.8), fy = abs(p.y - 1.25);
      if (fz > .37 || fy > .29 || fz < .025 || fy < .022) alb = vec3(.78, .75, .68) * (.85 + .15 * vn3(p * 20.));
      else {
        vec3 r = reflect(rd, n);
        float rideau = smoothstep(.2, .3, fz) * .5;
        vec3 vitre = ciel(r) * .5 + vec3(.02, .03, .04);
        return mix(vitre, vec3(1.15, .78, .42) * (1. - rideau * .4), uFen) * (1. - .3 * smoothstep(.2, .29, fy) * (1. - uFen));
      }
    }
    ao *= mix(.55, 1., smoothstep(2.02, 1.7, p.y) + step(.5, abs(n.z)) * step(1.95, p.y));
  } else if (m < 4.5) {
    if (dot(n, vec3(0., 1., 0.)) > .3) {
      // bardeaux : rangées décalées, bord inférieur ombré, un peu de mousse
      float sl = (2.86 - p.y) * 2., row = floor(sl / .17), fr = fract(sl / .17);
      float zc = (p.z + row * .13) / .26, col = floor(zc), fz = fract(zc);
      alb = vec3(.19, .19, .21) * (.75 + .4 * h21(vec2(row, col)));
      alb *= 1. - .5 * smoothstep(.78, 1., fr);
      alb *= .7 + .3 * smoothstep(.0, .06, min(fz, 1. - fz));
      alb = mix(alb, vec3(.2, .26, .12), smoothstep(.55, .8, vn3(p * 2.3)) * smoothstep(.6, 1.6, sl) * .7);
      if (sl < .12) alb = vec3(.3, .29, .28);
    } else alb = bois(p.z, p.y, 1., 9.) * .55;
  } else {
    // cheminée en pierres
    vec2 bq = vec2((abs(n.x) > .5 ? p.z : p.x) * 7. + floor(p.y * 11.) * .5, p.y * 11.);
    vec2 bf = fract(bq);
    alb = mix(vec3(.45, .32, .26), vec3(.5, .47, .43), h21(floor(bq))) * (1. - .5 * (1. - smoothstep(.0, .09, min(min(bf.x, 1. - bf.x), min(bf.y, 1. - bf.y)))));
  }
  float sh = ombreObj(p + n * .015);
  vec3 L = uAmb * (.6 + .4 * n.y) * ao + uSunC * max(dot(n, uSun), 0.) * .95 * sh;
  vec3 c = alb * L;
  c += uSunC * spec * pow(max(dot(reflect(rd, n), uSun), 0.), 40.) * sh;
  return c;
}
#else
bool objets(vec3 ro, vec3 rd, out float t, out vec3 n, out float m){ t = 1e9; n = vec3(0., 1., 0.); m = 0.; return false; }
float ombreObj(vec3 p){ return 1.; }
vec3 objCoul(vec3 p, vec3 n, float m, vec3 rd){ return vec3(0.); }
#endif

// ---------- pierre : forme propre à chaque roche (champ de distance dans l'ellipsoïde) ----------
// uPA = anguleux, côtés, dalle, bosses ; uPB = facettes, grain, strates, pores ; uPC = brillant, mousse, translucide, irisé
// contour vu de dessus : ovale, ou polygone irrégulier (plaque d'ardoise, éclat de quartz)
float pContour(vec2 p){
  if (uPA.x < .01) return 1.;
  float N = max(uPA.y, 3.), sec = 6.2832 / N, th = atan(p.y, p.x) + 3.1416 + uPGraine;
  float k = floor(th / sec), f = th - k * sec - sec * .5;
  float rp = cos(sec * .5) / cos(f) * (.84 + .26 * h21(vec2(mod(k, N), uPGraine)));
  return mix(1., min(rp, 1.15), uPA.x);
}
float pSdf(vec3 q){
  vec3 r = uPRad;
  vec2 pn = q.xz / r.xz;
  float rr = length(pn), c = pContour(pn), rn = min(rr / c, 1.);
  float dxz = (rr - c) * min(r.x, r.z);
  // épaisseur : lentille (galet) ou plaque à bord net (ardoise)
  float ty = r.y * mix(sqrt(max(0., 1. - rn * rn)), 1. - .5 * smoothstep(.6, 1., rn), uPA.z);
  float d = max(dxz, abs(q.y) - ty);
  if (uPA.w > 0.) d -= uPA.w * r.y * .5 * (vn3(q / r.x * 2.3 + uPGraine) - .5);
  // cassures nettes : quelques plans qui taillent des facettes
  if (uPB.x > 0.) for (int i = 0; i < 5; i++) {
    vec3 nn = normalize(h24(vec2(float(i), uPGraine)).xyz - .5);
    d = max(d, (dot(q / r, nn) - .72) * r.y * 1.3 * uPB.x + d * (1. - uPB.x));
  }
  return d;
}
float pierre(vec3 ro, vec3 rd, out vec3 nW, out vec3 q){
  nW = vec3(0., 1., 0.); q = vec3(0.);
  if (uPOn < .5) return -1.;
  vec3 R1 = uPRad * 1.18, o = uPR * (ro - uPP), dd = uPR * rd;
  vec3 oo = o / R1, d1 = dd / R1;
  float a = dot(d1, d1), b = dot(oo, d1), c = dot(oo, oo) - 1., h = b * b - a * c;
  if (h < 0.) return -1.;
  float sq = sqrt(h), t = max((-b - sq) / a, 0.), t1 = (-b + sq) / a;
  if (t1 < 0.) return -1.;
  float ep = uPRad.y * .02;
  for (int i = 0; i < 36; i++) {
    vec3 p = o + dd * t;
    float ds = pSdf(p);
    if (ds < ep) {
      vec2 e = vec2(uPRad.y * .08, 0.);
      vec3 nl = normalize(vec3(pSdf(p + e.xyy) - pSdf(p - e.xyy), pSdf(p + e.yxy) - pSdf(p - e.yxy), pSdf(p + e.yyx) - pSdf(p - e.yyx)));
      q = p / uPRad;
      nW = normalize(uPRi * nl);
      return t;
    }
    t += max(ds * .85, ep * .5);
    if (t > t1) break;
  }
  return -1.;
}
vec3 pierreCoul(vec3 q, vec3 n, vec3 rd){
  vec3 s = q * 2.2 + uPGraine;
  float g1 = vn3(s * 1.6), g2 = vn3(s * 6.5 + 3.1), g3 = vn3(s * 15. + 7.7);
  vec3 alb = uPCol * (.72 + .5 * g1);
  alb = mix(alb, alb * .55, smoothstep(.6, .76, g2) * .6);
  alb = mix(alb, vec3(.92, .88, .78), smoothstep(.74, .86, g3) * .55 * (1. - uPB.y) * (1. - uPB.z) * (1. - uPC.x));
  alb = mix(alb, alb * .6, smoothstep(.62, .7, g3) * (1. - smoothstep(.7, .78, g3)) * .5);
  // granit : grains noirs (mica), blancs (quartz) et roses (feldspath)
  if (uPB.y > 0.) {
    float gr = vn3(q * 26. + uPGraine), gb = vn3(q * 21. + 13.), gp = vn3(q * 15. + 7.);
    alb = mix(alb, vec3(.06, .06, .07), smoothstep(.7, .76, gr) * uPB.y);
    alb = mix(alb, vec3(.88, .86, .82), smoothstep(.72, .78, gb) * uPB.y);
    alb = mix(alb, uPCol2, smoothstep(.5, .58, gp) * uPB.y * .8);
  }
  // feuillets (ardoise, schiste) et rubans (gneiss) dans l'épaisseur
  if (uPB.z > 0.) {
    float x = uPA.z > .6 ? q.y * 30. : dot(q, vec3(.8, .35, .5)) * 11.;
    alb = mix(alb, uPCol2, smoothstep(.2, .9, sin(x + (vn3(s * 2.) - .5) * 5.)) * uPB.z * .6);
  }
  // pores (ponce, basalte)
  float pore = uPB.w > 0. ? smoothstep(.7, .78, vn3(q * 24. + uPGraine)) * uPB.w : 0.;
  alb *= 1. - .65 * pore;
  // mousse sur le dessus
  float mo = uPC.y > 0. ? smoothstep(.0, .5, q.y) * smoothstep(.5, .64, vn3(s * 2.6 + 5.)) * uPC.y : 0.;
  alb = mix(alb, mix(vec3(.17, .3, .08), vec3(.32, .44, .14), vn3(s * 9.)), mo);
  alb *= mix(1., .58, uPMouil);
  float br = max(uPC.x, uPMouil);
  vec3 bump = vec3(vn3(s * 7.) - .5, 0., vn3(s * 7. + 9.) - .5);
  n = normalize(n + (uPRi * bump) * .18 * (1. - uPC.x * .8) * (1. + mo + pore));
  float l = max(dot(n, uSun), 0.);
  vec3 diff = uSunC * l * 1.05 + uAmb * (.55 + .45 * n.y);
  vec3 r = reflect(rd, n);
  float sp = pow(max(dot(r, uSun), 0.), mix(10., 110., br)) * mix(.06, 1.6, br) * (1. - mo);
  float fr = pow(1. - max(dot(-rd, n), 0.), 4.) * mix(.04, .45, br) * (1. - mo);
  vec3 c = alb * diff + uSunC * sp + ciel(r) * fr;
  // translucide (quartz, calcédoine) : la lumière passe un peu à travers
  c += uPCol2 * uPC.z * (uSunC * .35 * pow(max(dot(rd, uSun), 0.), 3.) + uAmb * .25);
  // irisé (labradorite) : reflets bleus et verts selon l'angle
  c += uPC.w * .16 * (.5 + .5 * cos(6.2832 * (dot(n, -rd) * 1.6 + vec3(.55, .7, .9)))) * smoothstep(.55, .75, g2) * (uAmb + uSunC * .6);
  return c;
}

#ifdef OBJETS_JEU
// ---------- objets des niveaux ----------
// léger balancement sur l'eau
float jBob(vec4 o){ return .025 * sin(uT * 1.3 + o.x * 1.7 + o.y * .9); }
// objets en relief : bouées (1) et rochers qui affleurent (4) ; renvoie t (ou -1), normale, indice
float jeuRayon(vec3 ro, vec3 rd, out vec3 n, out float id){
  float tb = 1e9;
  n = vec3(0., 1., 0.); id = -1.;
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < .5 || (o.w > 1.5 && o.w < 3.5)) continue;
    vec3 c, rad;
    if (o.w < 1.5) { c = vec3(o.x, .1 + jBob(o), o.y); rad = vec3(o.z, o.z * 1.05, o.z); }
    else { c = vec3(o.x, -.16 * o.z, o.y); rad = vec3(o.z, .62 * o.z, .85 * o.z); }
    float an = uJs[i].z, ca = cos(an), sa = sin(an);
    vec3 lo = ro - c, ld = rd;
    lo.xz = mat2(ca, -sa, sa, ca) * lo.xz;
    ld.xz = mat2(ca, -sa, sa, ca) * ld.xz;
    vec3 oo = lo / rad, dd = ld / rad;
    float a = dot(dd, dd), b = dot(oo, dd), cc = dot(oo, oo) - 1., h = b * b - a * cc;
    if (h < 0.) continue;
    float t = (-b - sqrt(h)) / a;
    if (t > 0. && t < tb) {
      tb = t;
      vec3 nl = (oo + dd * t) / rad;
      nl.xz = mat2(ca, sa, -sa, ca) * nl.xz;
      n = normalize(nl);
      id = float(i);
    }
  }
  return id < 0. ? -1. : tb;
}
vec3 jeuCoul(vec3 p, vec3 n, float id, vec3 rd){
  vec4 o = vec4(0.), s = vec4(0.);
  for (int i = 0; i < 12; i++) if (float(i) == id) { o = uJo[i]; s = uJs[i]; }
  vec3 alb;
  float spec, em = 0.;
  if (o.w < 1.5) {
    // bouée : blanche, large bande corail (dorée une fois la porte passée), petit chapeau sombre
    float y = (p.y - (.1 + jBob(o))) / o.z;
    alb = vec3(.92, .9, .86);
    alb = mix(alb, s.x > 1.5 ? vec3(.95, .74, .28) : vec3(.86, .34, .24), step(-.35, y) * step(y, .3));
    alb = mix(alb, vec3(.15, .16, .18), step(.8, y));
    alb *= .9 + .1 * vn3(p * 30.);
    spec = .5;
    em = s.x > .5 && s.x < 1.5 ? .22 * (.5 + .5 * sin(uT * 2.4)) : (s.x > 1.5 ? .14 : 0.);
  } else {
    // rocher : granit gris, lichen, bas mouillé et sombre
    vec3 q = (p - vec3(o.x, 0., o.y)) * 2.5 + s.z * 7.;
    alb = mix(vec3(.4, .39, .38), vec3(.56, .53, .5), vn3(q)) * (.8 + .3 * vn3(q * 4.));
    alb = mix(alb, vec3(.6, .6, .38), smoothstep(.68, .8, vn3(q * 1.7 + 3.)) * .6);
    float mo = smoothstep(.09, .0, p.y);
    alb *= 1. - .45 * mo;
    spec = .08 + .6 * mo;
    n = normalize(n + (vec3(vn3(q * 3.), 0., vn3(q * 3. + 5.)) - .5) * .5);
  }
  vec3 L = uAmb * (.6 + .4 * n.y) + uSunC * max(dot(n, uSun), 0.);
  vec3 c = alb * L + uSunC * spec * pow(max(dot(reflect(rd, n), uSun), 0.), 30.);
  return c + vec3(1., .8, .45) * em * (uAmb + .3);
}
// autour des objets en relief : petites rides qui tournent, écume ; sous l'eau, la masse sombre du rocher
void jeuRides(vec2 p, inout vec2 g, inout float ecume, inout float sous){
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < .5 || (o.w > 1.5 && o.w < 3.5)) continue;
    vec2 v = p - o.xy;
    float r = o.w < 1.5 ? o.z * .95 : o.z * .97;
    if (o.w > 3.5) {
      float an = uJs[i].z, ca = cos(an), sa = sin(an);
      vec2 l = mat2(ca, -sa, sa, ca) * v;
      float e = length(l / vec2(1., .85));
      sous = max(sous, smoothstep(1.15, .9, e / o.z));
    }
    float d = length(v) + 1e-4, x = d - r;
    if (x > 3.) continue;
    g += v / d * .05 * exp(-max(x, 0.) * 1.4) * sin(x * 13. - uT * 2.6) * step(0., x);
    ecume += .5 * exp(-x * x / .004);
  }
}
// objets à plat sur l'eau : cibles (2, couronnes de feuilles et de fleurs) et nénuphars (3)
vec3 jeuPlat(vec3 c, vec2 p, float fp){
  vec3 L = uAmb * .95 + uSunC * max(uSun.y, 0.) * .95;
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 1.5 || o.w > 3.5) continue;
    vec2 v = p - o.xy;
    float d = length(v);
    if (d > o.z * 1.3) continue;
    vec4 s = uJs[i];
    float an = atan(v.y, v.x), aa = max(.012, fp * 1.5);
    float tch = s.y > 0. ? exp(-max(uT - s.y, 0.) * 2.5) * step(s.y, uT) : 0.;
    if (o.w < 2.5) {
      float r0 = o.z * .76, r1 = o.z;
      float k = smoothstep(r0 - aa, r0, d) * smoothstep(r1, r1 - aa, d);
      float u = (an + PI) / (2. * PI) * 14., fa = fract(u);
      vec3 base = mix(vec3(.18, .32, .12), vec3(.3, .42, .17), vn3(vec3(an * 6., d * 8., 1.)));
      float fl = smoothstep(.4, .18, length(vec2(fa - .5, (d - (r0 + r1) * .5) / (r1 - r0) * .9)));
      vec3 fc = h21(vec2(floor(u), o.x)) > .5 ? vec3(.97, .95, .9) : vec3(.98, .8, .45);
      if (s.x > 1.5) fc = vec3(1., .82, .38);
      if (s.x < .5) fc = mix(fc, base, .45);
      vec3 col = mix(base, fc, fl) * L * (1. + tch);
      col += uSunC * .3 * pow(max(dot(reflect(normalize(vec3(p.x, 0., p.y) - uCam), vec3(0., 1., 0.)), uSun), 0.), 20.);
      c = mix(c, col, k);
      float halo = s.x > .5 && s.x < 1.5 ? smoothstep(r0, r0 * .55, d) * (.16 + .1 * sin(uT * 2.2)) : (s.x > 1.5 ? smoothstep(r0, r0 * .3, d) * .1 : 0.);
      c += vec3(1., .85, .5) * (uAmb + uSunC * .4) * (halo + tch * .3 * smoothstep(r0, 0., d));
    } else {
      float r = o.z;
      float enc = abs(mod(an - s.z + PI, 2. * PI) - PI);
      float k = smoothstep(r, r - aa, d) * (1. - step(enc, .26) * step(r * .08, d));
      vec3 col = mix(vec3(.12, .28, .08), vec3(.25, .42, .14), vn3(vec3(v * 3., o.x))) * (.86 + .14 * cos(an * 18.));
      col = mix(col, vec3(.42, .22, .14), smoothstep(r * .9, r, d) * .45);
      vec2 fpz = vec2(cos(s.z + PI), sin(s.z + PI)) * r * .3;
      vec2 vf = v - fpz;
      float df = length(vf) * (1. + .25 * cos(atan(vf.y, vf.x) * 8.));
      float pet = smoothstep(r * .24, r * .17, df);
      col = mix(col, mix(vec3(.98, .84, .9), vec3(1., .94, .55), smoothstep(r * .08, 0., df)), pet);
      col *= (1. - .35 * tch) * L;
      col += uSunC * .25 * pow(max(dot(reflect(normalize(vec3(p.x, 0., p.y) - uCam), vec3(0., 1., 0.)), uSun), 0.), 30.) * k;
      c = mix(c, col, max(k, pet));
      float halo = s.x > .5 && s.x < 1.5 ? smoothstep(r * 1.3, r, d) * step(r, d) * (.12 + .08 * sin(uT * 2.2)) : 0.;
      c += vec3(1., .85, .5) * (uAmb + uSunC * .4) * halo;
    }
  }
  return c;
}
#endif
#ifdef NENU_DECO
// nénuphars du décor : en petites colonies près des rives (pas au milieu, où l'on lance)
vec4 nenuDeco(vec2 p, float fp){
  float zone = smoothstep(.5, .66, texture2D(uBruit, p * .035 + .2).g);
  float Ds = rivLoin(atan(p.x, p.y)), L = length(p);
  zone *= max(max(smoothstep(Ds - 24., Ds - 5., L), smoothstep(-8., -2.5, rive(p.x) - p.y) * smoothstep(3., 6., abs(p.x))), smoothstep(9., 15., L) * smoothstep(1.6, 4., abs(p.x)));
  if (zone < .02) return vec4(0.);
  vec2 c = p / 1.1, i = floor(c), f = fract(c);
  vec4 hk = h24(i + 5.5);
  if (hk.w > zone) return vec4(0.);
  vec2 o = (f - (hk.xy * .4 + .3)) * 1.1;
  float r = .3 + .17 * hk.z, d = length(o);
  if (d > r) return vec4(0.);
  float an = atan(o.y, o.x), enc = abs(mod(an - hk.z * 6.28 + PI, 2. * PI) - PI);
  if (enc < .22 && d > r * .08) return vec4(0.);
  vec3 col = mix(vec3(.11, .25, .07), vec3(.22, .36, .11), hk.y) * (.86 + .14 * cos(an * 16.) * smoothstep(.2 * r, r, d));
  if (hk.x > .85) col = mix(col, vec3(.97, .85, .9), smoothstep(r * .22, r * .12, length(o + vec2(cos(hk.z * 6.28), sin(hk.z * 6.28)) * r * .3)));
  return vec4(col, smoothstep(r, r - max(.02, fp * 3.), d));
}
#endif

// ---------- eau ----------
vec3 eau(vec3 p, vec3 rd, float t, vec4 n1, vec4 n2){
  float fp = t * 2. * uTan / uRes.y / max(-rd.y, .015);
  float att = 1. / (1. + t * .04);
  vec2 g = ((n1.xy * 2. - 1.) * .5 + (n2.xy * 2. - 1.) * .5) * .42 * att;
  float ecume = 0.;
  for (int i = 0; i < 16; i++) {
    vec4 o = uOnde[i];
    if (o.w <= 0.) continue;
    float a = uT - o.z;
    if (a < 0. || a > 7.) continue;
    vec2 v = p.xz - o.xy;
    float d = length(v) + 1e-4;
    float x = d - (.04 + .8 * a);
    float l0 = .15 + .05 * a, l = max(l0, fp * 4.);
    float w = max(.09 + .2 * a, l * .9);
    float env = exp(-x * x / (w * w));
    float fa = 1. - a / 7.;
    float amp = o.w * fa * fa / (1. + .9 * a) * sqrt(l0 / l) * 1.25 / (1. + fp * 6.);
    g += v / d * amp * env * cos(x * 6.2832 / l) * .3;
    ecume += o.w * exp(-d * d / .02) * max(0., 1. - a * 1.8);
  }
  float sous = 0.;
#ifdef OBJETS_JEU
  jeuRides(p.xz, g, ecume, sous);
#endif
  vec3 N = normalize(vec3(-g.x, 1., -g.y));
  float cs = max(dot(-rd, N), 0.);
  float F = .02 + .98 * pow(1. - cs, 5.);
  vec3 R = reflect(rd, N);
  R.y = abs(R.y) + .001;
  R = normalize(R);
  vec3 rc;
  vec3 ns, qs, no; float to, mo;
  vec3 ro = p + R * .003;
  float ts = pierre(ro, R, ns, qs);
  bool ho = objets(ro, R, to, no, mo);
#ifdef OBJETS_JEU
  vec3 nj; float ij;
  float tj = jeuRayon(ro, R, nj, ij);
  if (tj > 0. && (ts < 0. || tj < ts) && (!ho || tj < to)) rc = jeuCoul(ro + R * tj, nj, ij, R);
  else
#endif
  if (ts > 0. && (!ho || ts < to)) rc = pierreCoul(qs, ns, R);
  else if (ho) rc = objCoul(ro + R * to, no, mo, R);
  else rc = fond(ro, R);
  // corps de l'eau : le sol de la plage continue dessous (gravier, galets), puis le bleu profond au large
  vec3 corps = uDeep * (1. + uSunC * .25 * max(uSun.y, 0.));
  float prof = niveau(p.xz) - pente(p.xz), bord = 0.;
  if (prof < uProfMax) {
    prof = max(prof, .002);
    bord = smoothstep(.014, .0, prof);
    vec3 rf = refract(rd, N, .75);
    float ch = prof / max(-rf.y, .25);
    vec3 b = p + rf * ch;
    float loin = smoothstep(.006, .022, fp * 1.4 + ch * .005), gg;
    vec3 fc = rocheCoul(b.xz, loin, gg).rgb;
    fc = mix(fc, fc * fc * 1.7, .35) * .78;
    fc *= (uAmb * .85 + uSunC * max(uSun.y, 0.) * .9) * (1. + .7 * pow(clamp(n1.a * n2.a * 2.3, 0., 1.), 3.));
    vec3 tr = exp(-(prof + ch) * uAbs);
    corps = fc * tr + corps * (1. - tr);
  }
  corps *= 1. - .45 * sous;
  vec3 c = mix(corps, rc, F);
  float s = max(dot(R, uSun), 0.);
  float vis = smoothstep(-.02, .04, uSun.y);
  float pa = pow(s, 2400.) * 42. * smoothstep(.55, .8, n2.a * n1.a * 2.);
  c += uSunC * (pa + pow(s, 900.) * 6. + pow(s, 160.) * .35 + pow(s, 20.) * .025) * vis * mix(1., .45, uAstre);
  // ombre de la pierre
  if (uPOn > .5 && uSun.y > .05) {
    vec3 sc = uPP - uSun * (uPP.y / uSun.y);
    float r = uPRad.x * (1.2 + uPP.y * .25);
    float sh = smoothstep(1.25, .45, length(p.xz - sc.xz) / r) * (1. - clamp(uPP.y * .35, 0., .75));
    c *= 1. - .42 * sh;
  }
  c = mix(c, vec3(.92, .95, .97) * (uAmb * .9 + uSunC * .55), clamp(ecume, 0., 1.) * .75);
  // tout au bord, l'eau est si fine qu'on voit les pierres ; un liseré clair suit les vagues
  c = mix(c, vec3(.88, .92, .95) * (uAmb + uSunC * .5), bord * .22 * smoothstep(.3, .8, n2.a));
#ifdef NENU_DECO
  vec4 nd = nenuDeco(p.xz, fp);
  if (nd.a > 0.) c = mix(c, nd.rgb * (uAmb * .95 + uSunC * max(uSun.y, 0.) * .9), nd.a);
#endif
#ifdef OBJETS_JEU
  c = jeuPlat(c, p.xz, fp);
#endif
  return c;
}

// ---------- berge ----------
vec3 berge(vec3 p, vec3 rd, float t, vec4 n1, vec4 n2){
  float dd = rive(p.x) - p.z;
  float e = .0035, h0 = hBerge(p.xz);
  vec3 N = normalize(vec3(h0 - hBerge(p.xz + vec2(e, 0.)), e, h0 - hBerge(p.xz + vec2(0., e))));
  float hm = herbeM(p.xz);
  float fp = t * 2. * uTan / uRes.y / max(-rd.y, .05);
  // gravier et galets ; de loin, une teinte moyenne (pas de scintillement)
  float loin = smoothstep(.008, .03, fp), g = 0.;
  vec4 gb = hm < .99 ? rocheCoul(p.xz, loin, g) : vec4(.5);
  vec3 col = gb.rgb;
  N = normalize(mix(N, vec3(0., 1., 0.), loin * .8));
  // gazon : touffes, brins (étirés vers l'horizon, comme des brins dressés), herbe sèche par endroits
  float pres = 1. - smoothstep(.003, .012, fp);
  float b1 = vn3(vec3(p.x * 30., p.z * 8., 1.)), b2 = vn3(vec3(p.x * 110., p.z * 26., 2.)), b3 = vn3(vec3(p.xz * 6., 3.));
  vec3 hc = mix(vec3(.13, .22, .06), vec3(.25, .35, .1), b3);
  hc = mix(hc, vec3(.42, .39, .22), smoothstep(.58, .8, vn3(vec3(p.xz * .9, 4.))) * .75);
  // touffes visibles même de loin
  hc *= .7 + .45 * vn3(vec3(p.xz * 5., 8.)) * (.7 + .3 * vn3(vec3(p.xz * 13., 9.)));
  hc *= .62 + .5 * mix(.5, b1, .3 + .7 * pres);
  hc *= mix(1., .45 + .9 * b2, pres);
  float hb = smoothstep(.3, .7, hm + (b2 - .5) * .7 * pres + (b1 - .5) * .35);
  // quelques cailloux restent visibles dans l'herbe près de la limite
  hb *= 1. - g * step(.25, gb.a) * (1. - smoothstep(.4, .9, hm));
  col = mix(col, hc, hb);
  N = normalize(mix(N, vec3(0., 1., 0.), hb * .6));
  // mouillé près de l'eau (selon la hauteur au-dessus du niveau qui bouge), film d'eau tout au bord
  float au = h0 - niveau(p.xz);
  float mouil = smoothstep(.055, .004, au) * (1. - hb);
  float film = smoothstep(.007, .0, au) * (1. - hb);
  col = mix(col, col * col * 1.6, mouil * .35) * (1. - .42 * mouil);
  // ombres : creux entre les galets, petites ombres des galets, cabane et ponton, la pierre
  float ao = mix(mix(mix(.4, 1., smoothstep(.0, .5, gb.a)), .85, loin), .8 + .2 * b1, hb);
  float sh = ombreObj(p);
  if (uSun.y > .02 && hb < .9) {
    vec3 L = normalize(uSun);
    vec3 q = p + L * .012 / max(L.y, .25);
    sh *= mix(.5, 1., smoothstep(.0, .005, q.y - hBerge(q.xz)) * (1. - loin) + loin);
  }
  if (uPOn > .5 && uSun.y > .05) {
    vec3 sc = uPP - uSun * ((uPP.y - h0) / uSun.y);
    sh *= 1. - .45 * smoothstep(1.4, .5, length(p.xz - sc.xz) / (uPRad.x * 1.6));
  }
  vec3 c = col * (uAmb * (.55 + .45 * N.y) * ao + uSunC * max(dot(N, uSun), 0.) * sh);
  // l'herbe s'illumine un peu à contre-jour
  c += hc * hb * uSunC * .18 * pow(max(dot(rd, uSun), 0.), 2.) * sh;
  vec3 rr = reflect(rd, N);
  c += uSunC * pow(max(dot(rr, uSun), 0.), mix(40., 160., mouil)) * (.08 + 1.4 * mouil) * max(g, film) * (1. - hb) * sh;
  // au soleil, les pierres sèches gardent un léger lustre, et quelques grains (quartz, mica) scintillent
  float rs = max(dot(rr, uSun), 0.), vs = smoothstep(.0, .08, uSun.y) * (1. - uAstre * .7);
  c += uSunC * pow(rs, 12.) * .05 * g * (1. - hb) * sh * vs;
  float grain = step(.965, h21(floor(p.xz * 190.))) * (1. - loin) * g * (1. - hb);
#ifdef PLAGE_ROCHERS
  grain *= .2;
#endif
  c += uSunC * pow(rs, 7.) * grain * 1.1 * sh * vs;
  c = mix(c, ciel(vec3(rr.x, abs(rr.y), rr.z)) * .9, film * .45 + mouil * g * .07);
  return c;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
  vec3 ro = uCam;
  vec3 rd = normalize(uCamM * vec3(uv * uTan, 1.));
  float tp = rd.y < -1e-4 ? -ro.y / rd.y : 1e6;
  vec3 hp = ro + rd * min(tp, 4000.);
  if (tp < 60.) { tp = (ro.y - niveau(hp.xz)) / -rd.y; hp = ro + rd * tp; }
  vec4 n1 = texture2D(uNorm, hp.xz * .085 + uT * vec2(.012, .018));
  vec4 n2 = texture2D(uNorm, hp.xz * .29 + uT * vec2(-.024, .014));
  float to, mo; vec3 no;
  bool ho = objets(ro, rd, to, no, mo);
  vec3 ns, qs;
  float ts = pierre(ro, rd, ns, qs);
#ifdef OBJETS_JEU
  vec3 nj; float ij;
  float tj = jeuRayon(ro, rd, nj, ij);
#endif
  vec3 col;
  float tmin = 1e9, k = 0.;
  bool sol = false;
  if (tp < 3000. && length(hp.xz) < rivLoin(atan(hp.x, hp.z))) {
    tmin = tp; k = 1.;
    if (tp < 12. && hp.z < rive(hp.x) + 1. && hp.z > -2.) {
      float tb = marcheBerge(ro, rd, tp);
      if (tb > 0.) { tmin = tb; sol = true; }
    }
  }
  if (ho && to < tmin) { tmin = to; k = 2.; }
#ifdef OBJETS_JEU
  if (tj > 0. && tj < tmin) { tmin = tj; k = 4.; }
#endif
  if (ts > 0. && ts < tmin) { tmin = ts; k = 3.; }
  if (k < .5) col = fond(ro, rd);
  else if (k < 1.5) {
    if (sol) col = berge(ro + rd * tmin, rd, tmin, n1, n2);
    else if (hp.z < rive(hp.x) - .3 && hp.z > -2.) col = berge(hp, rd, tp, n1, n2);
    else col = eau(hp, rd, tp, n1, n2) * mix(1., ombreObj(hp), .8);
    col = mix(col, uFog, (1. - exp(-tmin * .0009)) * .4);
  } else if (k < 2.5) {
    col = objCoul(ro + rd * to, no, mo, rd);
    col = mix(col, uFog, 1. - exp(-to * .004));
  }
#ifdef OBJETS_JEU
  else if (k > 3.5) col = mix(jeuCoul(ro + rd * tj, nj, ij, rd), uFog, 1. - exp(-tj * .004));
#endif
  else col = pierreCoul(qs, ns, rd);
#ifdef BRUME
  // brume légère qui traîne au ras de l'eau
  col = mix(col, uFog * 1.04 + uAmb * .12, clamp(uBrume * exp(-abs(rd.y) * 16.) * (1. - exp(-tmin * .03)), 0., .8));
#endif
  col *= uExpo;
  col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14);
  col = mix(vec3(dot(col, vec3(.299, .587, .114))), col, 1.18);
  vec2 vg = gl_FragCoord.xy / uRes - .5;
  col *= 1. - dot(vg, vg) * .35;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;

  // Gouttes : points, taille selon la distance, petit reflet clair
  const VSP = `
attribute vec4 aP;
attribute float aA;
uniform vec3 uCam;
uniform mat3 uCamM;
uniform float uTan;
uniform vec2 uRes;
varying float vA;
void main(){
  vec3 d = aP.xyz - uCam;
  vec3 v = vec3(dot(d, uCamM[0]), dot(d, uCamM[1]), dot(d, uCamM[2]));
  vA = aA;
  if (v.z < .06) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }
  gl_Position = vec4(v.x / (v.z * uTan * uRes.x / uRes.y), v.y / (v.z * uTan), 0., 1.);
  gl_PointSize = clamp(aP.w * .5 * uRes.y / (v.z * uTan), 1.5, 60.);
}`;
  const FSP = `
precision mediump float;
varying float vA;
uniform vec3 uSunC, uAmb, uHor;
uniform float uT;
void main(){
  vec2 q = gl_PointCoord * 2. - 1.;
  if (vA < 0.) {
    // libellule : corps fin bleu-vert, ailes claires qui battent
    float corps = smoothstep(.16, .08, abs(q.y)) * step(abs(q.x), .8);
    float ailes = smoothstep(1., .55, length(vec2(abs(q.x) - .05, (q.y - .3) * 2.4))) * step(abs(q.x), .7) * (.45 + .35 * sin(uT * 70.));
    vec3 c = mix(vec3(.85, .9, .95) * (uAmb + uSunC * .5), vec3(.06, .28, .32) * (uAmb + uSunC * .7), step(.01, corps));
    float a = max(corps, ailes * .55) * -vA;
    if (a < .02) discard;
    gl_FragColor = vec4(c, a);
    return;
  }
  float r = dot(q, q);
  if (r > 1.) discard;
  vec3 c = mix(vec3(.9, .95, 1.) * (uAmb + uSunC * .55), uHor * .7 + uAmb * .4, smoothstep(.2, 1., r) * .5);
  c += uSunC * .8 * smoothstep(.35, .0, length(q - vec2(-.3, .3)));
  gl_FragColor = vec4(c, vA * smoothstep(1., .55, r));
}`;

  // ---------- textures de bruit, périodiques (répétées sans couture) ----------
  function aleas(g) {
    let s = g >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  }
  // bruit de valeur périodique : grille px × py cellules sur N pixels
  function couche(N, px, py, rnd) {
    const L = new Float32Array(px * py);
    for (let i = 0; i < L.length; i++) L[i] = rnd();
    const o = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      const fy = (y / N) * py,
        iy = Math.floor(fy),
        ty = fy - iy,
        sy = ty * ty * (3 - 2 * ty),
        y0 = iy % py,
        y1 = (iy + 1) % py;
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * px,
          ix = Math.floor(fx),
          tx = fx - ix,
          sx = tx * tx * (3 - 2 * tx),
          x0 = ix % px,
          x1 = (ix + 1) % px;
        const a = L[y0 * px + x0] + (L[y0 * px + x1] - L[y0 * px + x0]) * sx,
          b = L[y1 * px + x0] + (L[y1 * px + x1] - L[y1 * px + x0]) * sx;
        o[y * N + x] = a + (b - a) * sy;
      }
    }
    return o;
  }
  function fbm(N, base, oct, ani, rnd) {
    const o = new Float32Array(N * N);
    let amp = 0.5,
      tot = 0;
    for (let k = 0; k < oct; k++) {
      const p = base << k,
        c = couche(N, Math.min(N, p * ani), Math.min(N, p), rnd);
      for (let i = 0; i < o.length; i++) o[i] += c[i] * amp;
      tot += amp;
      amp *= 0.5;
    }
    let mn = 1e9,
      mx = -1e9;
    for (let i = 0; i < o.length; i++) (mn = Math.min(mn, o[i])), (mx = Math.max(mx, o[i]));
    for (let i = 0; i < o.length; i++) o[i] = (o[i] - mn) / (mx - mn || 1);
    return o;
  }
  function texBruit(N) {
    const r = aleas(7),
      c = [fbm(N, 4, 5, 1, r), fbm(N, 4, 5, 1, r), fbm(N, 8, 4, 1, r), fbm(N, 4, 5, 1, r)],
      d = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = Math.round(c[k][i] * 255);
    return d;
  }
  // normal map de l'eau : petites rides un peu allongées par le vent ; alpha = hauteur
  function texNormale(N) {
    const r = aleas(31),
      h = fbm(N, 8, 4, 2, r),
      d = new Uint8Array(N * N * 4),
      S = 3.2;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x,
          dx = (h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)]) * S,
          dy = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * S,
          l = Math.hypot(dx, dy, 1);
        d[i * 4] = Math.round((-dx / l) * 127.5 + 127.5);
        d[i * 4 + 1] = Math.round((-dy / l) * 127.5 + 127.5);
        d[i * 4 + 2] = Math.round((1 / l) * 255);
        d[i * 4 + 3] = Math.round(h[i] * 255);
      }
    return d;
  }

  // le bruit est le même pour la texture et pour le JS (rive d'en face) : calculé une fois
  let BRUIT = null;
  const bruitData = () => BRUIT || (BRUIT = texBruit(256));
  // lecture bilinéaire répétée, comme texture2D(uBruit, vec2(u, v)) avec LINEAR + REPEAT
  function bruit(u, v, ch) {
    const N = 256,
      D = bruitData(),
      x = u * N - 0.5,
      y = v * N - 0.5,
      x0 = Math.floor(x),
      y0 = Math.floor(y),
      fx = x - x0,
      fy = y - y0,
      at = (i, j) => D[((((j % N) + N) % N) * N + (((i % N) + N) % N)) * 4 + ch] / 255,
      a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx,
      b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return a + (b - a) * fy;
  }
  // #define du lieu : ne garder dans le shader que ce que le lieu utilise
  const PLAGES = { gravier: "GRAVIER", herbe: "HERBE", rochers: "ROCHERS" };
  function defines(L, obj) {
    const el = L.elements || [],
      d = ["#define DECOR_" + L.decor.toUpperCase(), "#define PLAGE_" + (PLAGES[L.plage] || "GRAVIER")];
    (el.includes("ponton") || el.includes("cabane")) && d.push("#define OBJ_ZENI");
    el.includes("nenuphars") && d.push("#define NENU_DECO");
    (L.meteo === "brume" || (L.lumiere && L.lumiere.brume)) && d.push("#define BRUME");
    obj && d.push("#define OBJETS_JEU");
    return d.join("\n") + "\n";
  }

  function creer(cv) {
    const opt = { antialias: !1, alpha: !1, depth: !1, stencil: !1, premultipliedAlpha: !1, powerPreference: "high-performance" };
    const gl = cv.getContext("webgl2", opt) || cv.getContext("webgl", opt) || cv.getContext("experimental-webgl", opt);
    const R = { ok: !1, gl };
    if (!gl) return R;
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || "shader");
      return o;
    };
    const prog = (v, f) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
      const u = {},
        n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(p, i),
          k = a.name.replace(/\[0\]$/, "");
        u[k] = gl.getUniformLocation(p, a.name);
      }
      return { p, u };
    };
    let P, Q, LIEU = null;
    const PROGS = {};
    // programme du lieu (compilé une fois puis gardé) ; obj = avec les objets des niveaux
    R.lieu = (L, obj) => {
      const k = L.id + ":" + (obj ? 1 : 0);
      try {
        PROGS[k] = PROGS[k] || prog(VS, defines(L, obj) + FS);
      } catch (e) {
        R.erreur = String(e && e.message);
        return !1;
      }
      P = PROGS[k];
      LIEU = L;
      return !0;
    };
    try {
      Q = prog(VSP, FSP);
      if (!R.lieu(window.RC_LIEUX ? RC_LIEUX[0] : { id: 1, decor: "zeni", plage: "gravier", elements: ["ponton"] }, !1)) throw new Error(R.erreur);
    } catch (e) {
      R.erreur = String(e && e.message);
      return R;
    }
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const parts = gl.createBuffer();
    const tex = (data, N, mip) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      mip && gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    };
    const tB = tex(bruitData(), 256, !1),
      tN = tex(texNormale(256), 256, !0);
    R.ok = !0;
    R.taille = (w, h) => {
      w = Math.max(1, Math.round(w));
      h = Math.max(1, Math.round(h));
      if (cv.width !== w || cv.height !== h) (cv.width = w), (cv.height = h);
    };
    const v3 = (l, a) => l && gl.uniform3f(l, a[0], a[1], a[2]);
    const mul = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
    R.image = (E) => {
      const W = cv.width,
        H = cv.height,
        u = P.u,
        C = E.ciel,
        S = E.pierre;
      gl.viewport(0, 0, W, H);
      gl.disable(gl.BLEND);
      gl.useProgram(P.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const la = gl.getAttribLocation(P.p, "p");
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 2, gl.FLOAT, !1, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tB);
      gl.uniform1i(u.uBruit, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tN);
      gl.uniform1i(u.uNorm, 1);
      gl.uniform2f(u.uRes, W, H);
      gl.uniform1f(u.uT, E.t);
      v3(u.uCam, E.cam.pos);
      gl.uniformMatrix3fv(u.uCamM, !1, E.cam.m);
      gl.uniform1f(u.uTan, E.cam.tan);
      v3(u.uSun, C.sun);
      v3(u.uSunC, C.sunC);
      const L = E.lieu || LIEU,
        f = L.rive.forme,
        lu = L.lumiere || {};
      v3(u.uZen, lu.ciel ? mul(C.zen, lu.ciel) : C.zen);
      v3(u.uHor, C.hor);
      v3(u.uFog, C.fog);
      v3(u.uAmb, C.amb);
      v3(u.uDeep, mul(C.deep, L.eau.teinte));
      gl.uniform4f(u.uRv1, f[0], f[1], f[2], f[3]);
      gl.uniform4f(u.uRv2, f[4], f[5], f[6], f[7]);
      gl.uniform4f(u.uRv3, f[8], f[9], f[10], 0);
      gl.uniform2f(u.uRivD, L.rive.d[0], L.rive.d[1]);
      gl.uniform2f(u.uHerbe, L.herbe[0], L.herbe[1]);
      v3(u.uAbs, L.eau.abs);
      gl.uniform4f(u.uPente, L.pente[0], L.pente[1], L.pente[2], L.pente[3]);
      gl.uniform1f(u.uPlageH, L.pente[4]);
      gl.uniform1f(u.uProfMax, L.eau.prof);
      u.uBrume && gl.uniform1f(u.uBrume, (lu.brume || 0) * (1 + 0.5 * (C.lieu === "aube" || C.lieu === "crepuscule")));
      if (u.uJo && E.jeu) {
        gl.uniform4fv(u.uJo, E.jeu.o);
        gl.uniform4fv(u.uJs, E.jeu.s);
        gl.uniform1f(u.uNJo, E.jeu.n);
      } else u.uNJo && gl.uniform1f(u.uNJo, 0);
      v3(u.uBot, C.bot);
      gl.uniform1f(u.uNuit, C.nuit);
      gl.uniform1f(u.uNuage, C.nuage);
      gl.uniform1f(u.uAstre, C.astre);
      gl.uniform1f(u.uExpo, C.expo);
      gl.uniform1f(u.uPOn, S.on ? 1 : 0);
      v3(u.uPP, S.pos);
      v3(u.uPRad, S.rad);
      v3(u.uPCol, S.col);
      gl.uniformMatrix3fv(u.uPR, !1, S.rot);
      gl.uniformMatrix3fv(u.uPRi, !1, S.roti);
      gl.uniform1f(u.uPMouil, S.mouil);
      gl.uniform1f(u.uPGraine, S.graine);
      const A = S.asp || [[0, 0, 0.15, 0.05], [0, 0.1, 0, 0], [0.1, 0, 0, 0], [0.62, 0.6, 0.56]];
      u.uPA && gl.uniform4f(u.uPA, A[0][0], A[0][1], A[0][2], A[0][3]);
      u.uPB && gl.uniform4f(u.uPB, A[1][0], A[1][1], A[1][2], A[1][3]);
      u.uPC && gl.uniform4f(u.uPC, A[2][0], A[2][1], A[2][2], A[2][3]);
      v3(u.uPCol2, A[3]);
      gl.uniform4fv(u.uOnde, E.ondes);
      gl.uniform4fv(u.uBat, E.bateaux);
      gl.uniform4fv(u.uOis, E.oiseaux);
      gl.uniform1f(u.uFen, E.fen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(la);
      // gouttes
      const n = E.parts && E.parts.n;
      if (n) {
        const q = Q.u;
        gl.useProgram(Q.p);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindBuffer(gl.ARRAY_BUFFER, parts);
        gl.bufferData(gl.ARRAY_BUFFER, E.parts.buf.subarray(0, n * 5), gl.DYNAMIC_DRAW);
        const a = gl.getAttribLocation(Q.p, "aP"),
          b = gl.getAttribLocation(Q.p, "aA");
        gl.enableVertexAttribArray(a);
        gl.enableVertexAttribArray(b);
        gl.vertexAttribPointer(a, 4, gl.FLOAT, !1, 20, 0);
        gl.vertexAttribPointer(b, 1, gl.FLOAT, !1, 20, 16);
        v3(q.uCam, E.cam.pos);
        gl.uniformMatrix3fv(q.uCamM, !1, E.cam.m);
        gl.uniform1f(q.uTan, E.cam.tan);
        gl.uniform2f(q.uRes, W, H);
        v3(q.uSunC, C.sunC);
        v3(q.uAmb, C.amb);
        v3(q.uHor, C.hor);
        gl.uniform1f(q.uT, E.t);
        gl.drawArrays(gl.POINTS, 0, n);
        gl.disableVertexAttribArray(a);
        gl.disableVertexAttribArray(b);
      }
    };
    R.detruire = () => {
      try {
        const x = gl.getExtension("WEBGL_lose_context");
        x && x.loseContext();
      } catch (e) {}
      R.ok = !1;
    };
    return R;
  }

  window.RCRendu = { creer, bruit };
})();
