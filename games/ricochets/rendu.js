// Ricochets : moteur de rendu WebGL embarqué (aucune librairie, rien à charger : marche hors ligne).
// Une passe plein écran calcule chaque pixel par lancer de rayons : ciel, nuages, collines et arbres en
// silhouettes, bateaux et oiseaux lointains, eau (normal maps animées en deux couches, Fresnel, reflets,
// ondes qui déforment la surface et les reflets, scintillement du soleil), berge en galets, ponton, cabane
// et la pierre (galet aplati à texture minérale, ombre et reflet sur l'eau). Une deuxième passe dessine
// les gouttes (éclaboussures) en points.
// Le shader est compilé par lieu (RC_LIEUX, lieux.js) : des #define choisis d'après les données du lieu ne gardent que
// ses variantes (DECOR_*, PLAGE_*, OBJ_ZENI, NENU_DECO, BRUME, OBJETS_JEU) ; les valeurs (rive, eau, pente…) sont des
// uniformes. Le lac de Zeni (lieu 1, sans objets de jeu) donne exactement le rendu d'origine.
// API : const R = RCRendu.creer(canvas) ; R.ok ; R.lieu(L, objets, graine) (compile si besoin, peint le décor des lieux
// « peint » avec la graine (peinture.js), renvoie vrai) ; R.preparer(L, objets, graine) → Promise : peint le décor dans
// un worker et compile le programme sans bloquer (KHR_parallel_shader_compile), pendant le fondu ; R.lieu est alors
// immédiat ; R.compiler(L, objets) → Promise (compilation seule, en arrière-plan) ; R.taille(l, h) ;
// R.image(E) ; R.detruire(). RCRendu.bruit(u, v, canal) = même bruit que la texture uBruit (rive d'en face côté JS).
// E (préparé par jeu.js) : t, cam {pos, m (9 nombres, colonnes droite/haut/avant), tan}, ciel {...},
// pierre {on, pos, rot, roti, rad, col, mouil, graine}, ondes (Float32Array 64), bateaux (12), oiseaux (16),
// fen (0..1, fenêtre éclairée), eruption (0..1, lac volcanique), parts {buf: Float32Array (x, y, z, taille, alpha ; alpha < 0 = libellule), n},
// lieu (entrée de RC_LIEUX), jeu {o: Float32Array 48 (x, z, rayon, type), s: Float32Array 48 (état, instant touché,
// angle, 0), n} : type 1 bouée, 2 cible, 3 nénuphar, 4 rocher ; état 0 normal, 1 prochain, 2 fait.
// pile {n, e: Float32Array (8 vec4 par pierre)} : pierres de l'Empilement (empilement.js), dessinées par une troisième
// passe à part (FSE, compilée à la demande par R.pilePrete() ; autant de pierres qu'on veut, dessinées par carreaux) ;
// le shader des lieux (FS) n'en sait rien.
// Cabane (cabane.js) : E.cadre = [x, y, l, h] limite le calcul du lac à la fenêtre (scissor) ; R.vignette(d, l, h, o) =
// une pierre seule rendue par le programme des pierres dans une image à part (canvas 2D) pour les étagères.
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
#ifdef DECOR_FALAISES
uniform vec4 uFal, uFal2;
#endif
#ifdef DECOR_PEINT
uniform sampler2D uTx0, uTx1, uTx2, uTx3;
uniform vec4 uLy1, uLy2, uLy3;
uniform float uPOuv;
#endif
#ifdef DECOR_VOLCAN
uniform vec4 uVolc;
#endif

const float PI = 3.14159265;
#ifdef DECOR_RIVIERE
const vec2 OMBRE_RIVE = vec2(.12, 6.);
const vec3 RETOUCHE = vec3(1.01, 1., .98);
#endif
#ifdef DECOR_VOLCAN
const vec2 OMBRE_RIVE = vec2(.15, 12.);
const vec3 RETOUCHE = vec3(1.02, .99, .97);
#endif
#ifdef DECOR_LAGUNE
const vec2 OMBRE_RIVE = vec2(.1, 10.);
const vec3 RETOUCHE = vec3(.99, 1., 1.01);
#endif
#ifdef DECOR_GIVRE
const vec2 OMBRE_RIVE = vec2(.12, 12.);
const vec3 RETOUCHE = vec3(.97, .98, 1.03);
#endif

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
#if defined(DECOR_FALAISES) || defined(DECOR_AUTOMNE) || defined(DECOR_MONTAGNE) || defined(DECOR_PEINT)
// bruit lisse à une dimension (dérivée continue : pas de facettes ni de rayures sur les parois)
float vn1(float x, float s){ float i = floor(x), f = fract(x); return mix(h21(vec2(i, s)), h21(vec2(i + 1., s)), f * f * (3. - 2. * f)); }
#endif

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
#ifndef DECOR_CRIQUE
float niveau(vec2 q){ return .009 * sin(uT * 1.05 + q.x * .55 - q.y * .35) + .006 * sin(uT * .63 + q.x * .21 + 1.3) + .003 * sin(uT * 2.1 + q.x * 1.7 + q.y * .9); }
#endif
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
#ifdef PLAGE_NEIGE
// neige : congères douces modelées par le vent
float hBerge(vec2 q){
  float s = rive(q.x) - q.y;
  return pente(q) + (vn3(vec3(q * vec2(.3, .8), 1.)) * .05 + vn3(vec3(q * 1.6, 2.)) * .01) * smoothstep(-.3, .9, s);
}
#endif
#ifdef PLAGE_SABLE
// sable clair et fin (crique) : petites rides laissées par les vagues, quelques galets blancs polis ;
// sous l'eau, le même sable, des taches sombres d'herbiers (posidonies) au large et des rochers au pied des falaises
float ridesS(vec2 q){
  float w = q.y * 3.1 + 1.3 * sin(q.x * .37 + q.y * .21) + .6 * texture2D(uBruit, q * .05).r;
  return .5 + .5 * sin(w * 6.2832 / 1.7);
}
// galet blanc posé sur le sable : a = hauteur 0..1 (0 = pas de galet)
float galetS(vec2 q){
  vec2 c = q * 2.2, i = floor(c), f = fract(c);
  vec4 hk = h24(i + 3.7);
  if (hk.w > .42) return 0.;
  vec2 r = (f - (hk.xy * .5 + .25)) * vec2(1. + hk.z * .6, 1.);
  float d = length(r) / (.07 + .09 * hk.z);
  return sqrt(max(0., 1. - d * d));
}
float hBerge(vec2 q){
  float s = rive(q.x) - q.y;
  return pente(q) + .006 * ridesS(q) * smoothstep(-.5, .6, s) + galetS(q) * .022 * smoothstep(-1., .4, s);
}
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

#if defined(PLAGE_SABLE) && !defined(SABLE_NOIR)
vec4 rocheCoul(vec2 q, float loin, out float g){
  float s = rive(q.x) - q.y;
  float n = vn3(vec3(q * 1.3, 1.)), m = vn3(vec3(q * 9., 2.));
  vec3 col = mix(vec3(.86, .8, .67), vec3(.96, .92, .82), n) * (.9 + .14 * m);
#ifdef SABLE_BLANC
  // lagune : sable corallien presque blanc
  col = mix(vec3(.74, .74, .69), vec3(.85, .84, .78), n) * (.93 + .09 * m);
#endif
  col *= .93 + .1 * ridesS(q) * (1. - loin);
  // grains plus sombres
  col *= 1. - .18 * step(.9, h21(floor(q * 70.))) * (1. - loin);
  float gs = galetS(q) * (1. - loin) * smoothstep(-1., .4, s);
  g = smoothstep(.0, .2, gs);
  col = mix(col, vec3(.93, .91, .86) * (.85 + .25 * vn3(vec3(q * 30., 4.))), g);
#ifndef SABLE_BLANC
  // herbiers sombres au large (pas tout près du bord), en grandes taches
  float her = smoothstep(.56, .66, texture2D(uBruit, q * .021 + .4).b) * smoothstep(-9., -16., s);
  col = mix(col, mix(vec3(.12, .15, .07), vec3(.2, .22, .1), m), her * .85);
#else
  // patates de corail éparses au large : brun-vert, contour flou
  float cor = smoothstep(.64, .72, vn3(vec3(q * .16, 4.)) * .75 + vn3(vec3(q * .7, 5.)) * .25) * smoothstep(-5., -11., s);
  col = mix(col, mix(vec3(.36, .33, .24), vec3(.52, .46, .34), m), cor * .75);
#endif
#ifdef DECOR_FALAISES
  // rochers clairs au pied des falaises
  float bord = abs(q.x) - (uFal.x + uFal.y * max(q.y, 0.));
  float roc = smoothstep(-7., -2.5, bord + 3. * (texture2D(uBruit, q * .09).g - .5));
  col = mix(col, mix(vec3(.5, .5, .46), vec3(.72, .7, .64), vn3(vec3(q * 2.5, 6.))) * (.7 + .4 * m), roc);
#endif
  return vec4(col, .35 + .3 * m);
}
#endif
#ifdef SABLE_NOIR
// sable volcanique noir (lac volcanique) : grains fins, mat au sec, noir et luisant mouillé ; galets de lave arrondis ;
// au large, roche de lave et dépôts roux
vec4 rocheCoul(vec2 q, float loin, out float g){
  float s = rive(q.x) - q.y;
  float n = vn3(vec3(q * 1.1, 1.)), m = vn3(vec3(q * 8., 2.));
  vec3 col = mix(vec3(.075, .072, .07), vec3(.16, .15, .14), n) * (.85 + .3 * m);
  col *= .94 + .1 * ridesS(q) * (1. - loin);
  // quelques grains clairs (olivine, verre volcanique)
  col += vec3(.09, .1, .07) * step(.94, h21(floor(q * 80.))) * (1. - loin) * .6;
  float gs = galetS(q) * (1. - loin) * smoothstep(-1., .4, s);
  g = smoothstep(.0, .2, gs);
  col = mix(col, vec3(.05, .05, .055) * (.8 + .5 * vn3(vec3(q * 25., 4.))), g);
  float lv = smoothstep(.55, .7, vn3(vec3(q * .15, 6.))) * smoothstep(-5., -12., s);
  col = mix(col, mix(vec3(.12, .08, .06), vec3(.2, .12, .07), m), lv * .7);
  return vec4(col, .35 + .3 * m);
}
#endif
#ifdef PLAGE_NEIGE
// berge enneigée (lac gelé) : neige poudreuse en congères douces, une frange de glace contre l'eau ; sous l'eau, des
// galets sombres. g = grains de neige qui scintillent
vec4 rocheCoul(vec2 q, float loin, out float g){
  float s = rive(q.x) - q.y;
  float n = vn3(vec3(q * 2., 1.)), m = vn3(vec3(q * 9., 2.));
  vec3 fondc = mix(vec3(.2, .2, .22), vec3(.34, .33, .32), n) * (.8 + .3 * m);
  vec3 ne = vec3(.92, .95, 1.) * (.93 + .07 * m) * (.96 + .05 * vn3(vec3(q * .6, 3.)));
  float k = smoothstep(-.1, .3, s + (n - .5) * .35);
  vec3 gl = mix(vec3(.5, .62, .72), vec3(.78, .86, .93), m);
  float fr = smoothstep(-.7, -.2, s + (n - .5) * .3) * (1. - k);
  vec3 col = mix(mix(fondc, gl, fr), ne, k);
  g = k * step(.975, h21(floor(q * 150.))) * (1. - loin);
  return vec4(col, .4 + .2 * m);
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
#ifndef DECOR_PEINT
    vec2 uv = d.xz / (d.y + .1) * .05 + uT * vec2(.0011, .0004);
    float n = texture2D(uBruit, uv).r * .62 + texture2D(uBruit, uv * 2.7 + .31).g * .38;
    float cov = smoothstep(.45 - uNuage * .12, .72, n) * smoothstep(.0, .1, d.y);
    float ep = smoothstep(.45, .9, n);
    vec3 bord = mix(vec3(1.) * (.62 * uSunC + uAmb * .95), uHor * .78 + uAmb * .2, ep * .55);
    c = mix(c, bord, cov * .9);
#else
    float cov = 0.;
#endif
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
#ifdef DECOR_RIVIERE
// rivière : la berge d'en face est droite (z = uRivD.x) ; l'eau passe un peu sous la berge peinte (pas de liseré)
float rivLoin(float az){ return (uRivD.x + 1.) / max(cos(az), .1); }
#else
float rivLoin(float az){ return uRivD.x + uRivD.y * texture2D(uBruit, vec2(az / (2. * PI) * 2., .31)).r; }
#endif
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
// Montagnes : des sommets distincts (un par cellule le long de la crête, plus un grand sommet en face), au profil concave
// et aux flancs dissymétriques, avec épaulements et crêtes déchiquetées. Chaque pic reste dans les cellules lues
// (demi-largeur bornée) : aucune coupure verticale. Les flancs suivent la pente : couloirs, éperons, névés.
float rid(float x, float s){ return 1. - abs(2. * vn1(x, s) - 1.); }
vec4 pic(float k, float W, float sd, float h0, float hv){
  vec4 hk = h24(vec2(k, sd));
  float H = h0 + hv * hk.y * hk.y;
  return vec4((k + .5 + (hk.x - .5) * .6) * W, H, min(H * (1.2 + .7 * hk.z), W * 2.1), min(H * (1.2 + .7 * hk.w), W * 2.1));
}
float profil(vec4 p, float x){
  float dx = x - p.x, w = dx < 0. ? p.z : p.w, u = max(0., 1. - abs(dx) / w);
  // flanc concave, plus raide sous le sommet ; un épaulement à mi-pente
  float ep = vn1(x * .0021 + p.x * .01, 41.);
  return p.y * (pow(u, 1.35 + .5 * ep) * .82 + .18 * smoothstep(.1, .75, u) * (.6 + .8 * vn1(x * .006, 42.)));
}
float massif(float s, float W, float sd, float h0, float hv, vec4 grand, out vec4 dom){
  float c = floor(s / W), best = grand.y > 0. ? profil(grand, s) : 0.;
  dom = grand;
  for (int k = -3; k <= 3; k++) {
    vec4 q = pic(c + float(k), W, sd, h0, hv);
    float v = profil(q, s);
    if (v > best) { best = v; dom = q; }
  }
  return best;
}
// crête déchiquetée : arêtes nettes (bruit « ridgé »), plus marquées sur les hauts sommets
float dents(float s, float Hb){
  float r1 = rid(s * .0032, 1.);
  return Hb * (.12 * r1 * r1 + .055 * rid(s * .011, 2.) + .022 * rid(s * .037, 3.) + .008 * rid(s * .11, 4.) - .09);
}
// détail fractal « ridgé » de la crête : tours, aiguilles et brèches à toutes les échelles
float rfbm1(float x, float sd){
  float v = 0., a = .5, f = 1.;
  for (int i = 0; i < 5; i++) {
    float n = 1. - abs(2. * texture2D(uBruit, vec2(x * f, sd + float(i) * .13)).r - 1.);
    v += a * n * n;
    a *= .5;
    f *= 2.3;
  }
  return v / .97;
}
float crete(float s, float W, float sd, float h0, float hv, vec4 grand, out vec4 P){
  vec4 Q;
  float a = massif(s, W, sd, h0, hv, grand, P), b = massif(s, W * .32, sd + 5., h0 * .3, hv * .45, vec4(0.), Q);
  if (b > a) { a = b; P = Q; }
  return a * (.84 + .36 * (rfbm1(s * .00021, sd * .07 + .2) - .45));
}
// relief fractal de la paroi (s, h en m) : arêtes et ravines à plusieurs échelles
float roche(vec2 q, float ech){
  float v = 0., a = .55, f = .0009 * ech;
  for (int i = 0; i < 4; i++) {
    float n = 1. - abs(2. * texture2D(uBruit, q * f + float(i) * .37).r - 1.);
    v += a * n;
    a *= .5;
    f *= 2.1;
  }
  return v;
}
// pente de la crête du pic dominant (+ : la crête monte vers la droite), adoucie au sommet (pas de couture)
float penteP(vec4 P, float s){
  float dx = s - P.x, w = dx < 0. ? P.z : P.w, u = max(0., 1. - abs(dx) / w);
  float d = P.y * 1.35 * pow(u, .5) / w;
  return (dx < 0. ? d : -d) * smoothstep(0., .12 * w, abs(dx));
}
// neige : bleutée à l'ombre, blanche au soleil
vec3 neigeC(float ec){ return mix(vec3(.66, .74, .9) * (uAmb * 1.7 + uSunC * .3), vec3(1., 1., 1.) * (uAmb * .9 + uSunC * .95), clamp(ec, 0., 1.)); }
// un flanc : relief fractal éclairé par le soleil ; la neige tient sur les replats tournés vers le haut et couvre presque
// tout au-dessus de neigeAlt ; la roche sombre reste visible dans les faces raides (comme une vraie paroi enneigée)
vec3 flanc(float s, float h, float top, vec4 P, vec3 Ls, vec3 lum, float neigeAlt, float ech, out float rib2){
  // relief étiré vers le bas : ravines et arêtes qui descendent
  float pe0 = penteP(P, s);
  vec2 q = vec2(s, h * .62);
  float e = 7. / ech;
  float r0 = roche(q, ech), gx = (roche(q + vec2(e, 0.), ech) - r0) / e, gy = (roche(q + vec2(0., e), ech) - r0) / e;
  rib2 = r0;
  // orientation du flanc (côté du pic) + relief local
  float side = -clamp(pe0 * 1.2, -1., 1.);
  vec3 n = normalize(vec3(-gx * 150. / ech + side * .55, -gy * 110. / ech + .3, 1.));
  float dif = max(dot(n, Ls), 0.);
  float fine = texture2D(uBruit, q * .008 * ech + .5).g;
  // neige : sur ce qui regarde vers le haut, de plus en plus en montant
  float sn = smoothstep(.1, .28, n.y + (h - neigeAlt) / 260. + .3 * (fine - .5) + .15 * (r0 - .5));
  sn *= smoothstep(neigeAlt * .3, neigeAlt * .6, h);
  // roche : granit gris, parfois brun, plus sombre dans les ravines
  vec3 roc = mix(vec3(.26, .27, .29), vec3(.47, .46, .44), smoothstep(.25, .75, r0)) * (.8 + .35 * fine);
  roc = mix(roc, roc * vec3(1.1, .95, .82), smoothstep(.6, .75, texture2D(uBruit, q * .0019 * ech + .2).b) * .5);
  vec3 L = uAmb * (.5 + .5 * n.y) + uSunC * dif * 1.05;
  vec3 neige = vec3(.95, .97, 1.) * (uAmb * (.75 + .5 * n.y) * 1.2 + uSunC * dif * 1.15);
  return mix(roc * L, neige, sn);
}
// forêt d'épicéas (et quelques mélèzes) sur une pente : chaque arbre est un cône dentelé, en rangées étagées ;
// les arbres du bas passent devant ceux du dessus, le haut de la forêt se découpe arbre par arbre
bool canopee(float s, float h, float Hs, float sp, float gr, float cote, out vec3 col){
  col = vec3(0.);
  float ROW = sp * .85, r0 = floor(h / ROW), c = floor(s / sp);
  bool hit = false;
  for (int j = 0; j <= 2; j++) {
    float row = r0 - float(j), yb = row * ROW;
    if (yb > Hs || yb < -2. * ROW) continue;
    for (int k = -1; k <= 1; k++) {
      float cc = c + float(k);
      vec4 hk = h24(vec2(cc, row * 1.37 + gr));
      if (hk.w < .08) continue;
      float base = yb + (hk.z - .3) * ROW * .9;
      float Ht = sp * (2.2 + 1.6 * hk.y) * (1. - .35 * smoothstep(Hs - 3. * ROW, Hs, base));
      float yy = (h - base) / Ht;
      if (yy < 0. || yy > 1.) continue;
      float x = s - (cc + .5 + (hk.x - .5) * .95 + fract(row * .618) ) * sp;
      float et = fract(yy * (5. + 2. * hk.w) + hk.x * 3.);
      float r = Ht * .16 * pow(1. - yy, 1.05) * (.62 + .38 * smoothstep(.0, .85, et));
      if (abs(x) < r) {
        float lum = (.55 + .45 * clamp(x / r * cote * 1.4 + .1, -1., 1.)) * (.6 + .5 * smoothstep(.1, .9, et)) * (.72 + .35 * yy);
        vec3 b = hk.y > .96 ? mix(vec3(.16, .2, .08), vec3(.24, .27, .1), hk.z) : mix(vec3(.03, .065, .04), vec3(.07, .115, .06), hk.z * hk.w);
        col = b * lum;
        hit = true;
      }
    }
  }
  return hit;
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
  // le soleil dans le repère d'une paroi vue de face : x à droite, y en haut, z vers nous
  vec3 Ls = normalize(vec3(cote, max(uSun.y, .02), -(uSun.x * sin(az) + uSun.z * cos(az))));
  // chaîne lointaine, enneigée, voilée de bleu
  t = cyl(ro, d, 4200., h, s);
  if (t > 0.) {
    float top = crete(s, 1300., 9., 300., 480., vec4(0.), P);
    if (h < top) c = mix(flanc(s, h, top, P, Ls, lum, 250., .5, r2), voile, .5);
  }
  // le massif en face : un grand sommet, ses voisins, des cols ; forêt sombre au pied, limite des arbres irrégulière
  const float DM = 1700.;
  t = cyl(ro, d, DM, h, s);
  if (t > 0.) {
    float top = crete(s, 700., 3., 260., 420., vec4(-60., 640., 640., 860.), P);
    // épaule du grand sommet : un second pic plus bas, à droite (sommet double, comme souvent)
    vec4 P2 = vec4(300., 520., 320., 520.);
    float t2 = profil(P2, s);
    t2 += dents(s + 77., t2);
    if (t2 > top) { top = t2; P = P2; }
    if (h < top) {
      vec3 mc = flanc(s, h, top, P, Ls, lum, 190., 1., r2);
      float pied = 75. + 45. * vn1(s * .004, 21.) + 20. * vn1(s * .02, 22.);
      float lim = pied + 30. * (r2 - .5) + 22. * (vn3(vec3(s * .05, h * .04, 4.)) - .5);
      float foret = smoothstep(lim + 4., lim - 4., h);
      float cr = vn3(vec3(s * .35, h * .45, 6.)) * .6 + vn3(vec3(s * 1.1, h * 1.3, 7.)) * .4;
      vec3 fc = mix(vec3(.04, .08, .05), vec3(.1, .15, .08), smoothstep(.3, .7, cr)) * lum * (.7 + .4 * cr);
      fc = mix(fc, vec3(.3, .33, .12) * lum, smoothstep(.72, .8, vn3(vec3(s * .08, h * .1, 8.))) * .5);
      mc = mix(mc, fc, foret);
      c = mix(mc, voile, (1. - exp(-t * .00022)) * .42);
    }
    // nuages accrochés aux sommets, qui dérivent lentement
    float nb = texture2D(uBruit, vec2(s * .0005 + uT * .0012, h * .0011 + .15)).r * .65 + texture2D(uBruit, vec2(s * .0017 - uT * .002, h * .003 + .55)).g * .35;
    float zone = smoothstep(top * .5, top * .8, h) * smoothstep(top + 160., top + 20., h);
    float nu = smoothstep(.58, .8, nb) * zone;
    c = mix(c, vec3(1.) * (uAmb * 1.05 + uSunC * .6), nu * .85);
  }
  float Ds = rivLoin(az);
  const float FG = .001;
  // pentes boisées basses au bord du lac : une vraie forêt d'épicéas, arbre par arbre
  t = cyl(ro, d, Ds + 90., h, s);
  if (t > 0.) {
    float Hs = 6. + 17. * vn1(s * .011, 31.) + 5. * vn1(s * .05, 32.);
    vec3 fc;
    if (h < Hs + 14. && canopee(s, h, Hs, 3.4, 11., cote, fc)) c = mix(fc * lum, uFog, 1. - exp(-t * FG));
    else if (h < Hs) c = mix(vec3(.02, .035, .025) * lum, uFog, 1. - exp(-t * FG));
  }
  // épicéas et mélèzes près de l'eau, par bosquets
  t = cyl(ro, d, Ds + 14., h, s);
  if (t > 0. && vn3(vec3(s * .03, 0., 11.)) > .42 && arbres(s, h - 1.2, 5.5, 8., 17., 7., cote, ac)) c = mix(ac * lum, uFog, 1. - exp(-t * FG));
  // la rive : rochers sombres
  t = cyl(ro, d, Ds, h, s);
  if (t > 0.) {
    float hr = .6 + 1.4 * vn3(vec3(s * .12, 0., 5.)) + .9 * pow(vn3(vec3(s * .7, 0., 6.)), 2.);
    if (h < hr) {
      // blocs : sommets arrondis, ombre entre eux, bas mouillé et sombre
      float bl = vn3(vec3(s * 1.1, h * 1.4, 6.)), ob = smoothstep(.35, .15, vn3(vec3(s * 2.3, 0., 9.)));
      vec3 bc = mix(vec3(.2, .19, .18), vec3(.36, .34, .31), bl) * (.45 + .55 * smoothstep(.0, hr, h)) * (1. - .45 * ob);
      c = mix(bc * lum, uFog, (1. - exp(-t * FG)) * .8);
    }
  }
  return c;
}
#endif
#ifdef DECOR_FALAISES
// ---------- falaises de part et d'autre du plan d'eau (crique, fjord) : parois en vrai relief ----------
// uFal = demi-largeur au départ (m), évasement (m de plus par m vers le large), z où finissent les falaises (crique :
// l'entrée de la calanque ; fjord : le fond), hauteur moyenne (m) ; uFal2 = recul de la paroi par m de hauteur,
// amplitude des anses et des pointes (m), saillie et recul maximaux du profil (m). Côté : -1 à gauche, 1 à droite ;
// la paroi est en x = côté × falX(y, z). Mêmes formules (sans le bruit) côté JS : jeu.js, rivLoin().
float gFalT = -1., gFalC = 1.;
bool gFalOn = false;
float falB(float z, float c){
  float zz = max(z, 0.);
  float n = vn1(zz * .011, c + 1.) * .65 + vn1(zz * .023, c + 2.) * .35 - .5;
  float n2 = vn1(zz * .06, c + 3.) - .5;
  float n3 = vn1(zz * .21, c + 4.) - .5;
  return uFal.x + uFal.y * zz + (uFal2.y * (n * 1.7 + n2 * .55) + 1.6 * n3) * smoothstep(-5., 25., zz);
}
#ifdef DECOR_CRIQUE
// bancs calcaires en gradins (chaque banc avance ou recule un peu, bords adoucis) et encoche creusée par la mer
float falP(float y, float z, float c){
  float sy = y + 2.2 * (vn1(z * .045, c + 5.) - .5);
  float b = floor(sy / 3.2), f = fract(sy / 3.2);
  float av = mix(h21(vec2(b, c * 7.1)), h21(vec2(b + 1., c * 7.1)), smoothstep(.8, 1., f)) - .5;
  return -2. * av + .9 * exp(-(y - .5) * (y - .5) / .6);
}
// haut de la falaise : buissons de garrigue au bord ; à l'entrée de la calanque, la pointe descend vers la mer
float falH(float z, float c){
  float zz = max(z, 0.);
  float H = uFal.w * (.72 + .55 * vn1(zz * .018, c + 6.));
  H += 1.6 * vn3(vec3(zz * .45, c, 3.)) + .8 * vn3(vec3(zz * 1.7, c, 4.));
  return H * sqrt(clamp((uFal.z - z) / 55., 0., 1.));
}
#endif
#ifdef DECOR_FJORD
// pied de la paroi : éboulis boisés qui s'avancent en pente dans l'eau, puis rocher presque vertical, contreforts
float falTalus(float z, float c){ return 70. + 60. * vn1(z * .009, c + 7.); }
float falP(float y, float z, float c){
  float u = max(0., 1. - y / falTalus(z, c));
  return -30. * u * u + 16. * (vn3(vec3(z * .016, y * .011, c)) - .5);
}
float falH(float z, float c){
  float zz = max(z, 0.);
  return uFal.w * (.75 + .5 * vn1(zz * .0025, c + 8.)) + 70. * (vn1(zz * .012, c + 9.) - .5);
}
#endif
float falX(float y, float z, float c){ return falB(z, c) + uFal2.x * max(y, 0.) + falP(y, z, c); }
// premier point de paroi touché par le rayon : t (ou -1) ; c = côté
float falT(vec3 ro, vec3 rd, out float c){
  c = rd.x < 0. ? -1. : 1.;
  float den = c * rd.x - uFal.y * rd.z - uFal2.x * rd.y;
  if (den < 1e-4) return -1.;
  float k = uFal.x + uFal.y * max(ro.z, 0.) + uFal2.x * ro.y - c * ro.x;
  float m = uFal2.y * 1.13 + .8;
  float ta = max((k - m - uFal2.z) / den, 0.), tb = (k + m + uFal2.w) / den;
  if (tb <= ta) return -1.;
  float dt = (tb - ta) / 12.;
  for (int i = 0; i <= 12; i++) {
    float t = ta + dt * float(i);
    vec3 p = ro + rd * t;
    if (c * p.x - falX(p.y, p.z, c) > 0.) {
      float a = i == 0 ? t : t - dt, b = t;
      for (int j = 0; j < 7; j++) {
        float mm = .5 * (a + b);
        vec3 q = ro + rd * mm;
        if (c * q.x - falX(q.y, q.z, c) > 0.) b = mm; else a = mm;
      }
      vec3 h = ro + rd * b;
      if (h.z > uFal.z || h.y > falH(h.z, c)) return -1.;
      return b;
    }
  }
  return -1.;
}
// ombre portée par la paroi du côté du soleil (approchée par son plan moyen) ; propre = côté du point (0 = eau, plage)
float ombreFal(vec3 p, float propre){
  if (uSun.y < .02) return 1.;
  float c = uSun.x < 0. ? -1. : 1.;
  if (c == propre) return 1.;
  float den = c * uSun.x - uFal.y * uSun.z - uFal2.x * uSun.y;
  if (den < 1e-4) return 1.;
  float t = (uFal.x + uFal.y * max(p.z, 0.) + uFal2.x * p.y - c * p.x) / den;
  if (t < 0.) return 1.;
  vec3 q = p + uSun * t;
  if (q.z > uFal.z) return 1.;
  return smoothstep(-1.5, 1.5, q.y - falH(q.z, c));
}
// normale de la paroi au point p (vers le plan d'eau)
vec3 falN(vec3 p, float c, float t){
  float e = .25 + t * .004, X0 = falX(p.y, p.z, c);
  return normalize(vec3(-c, (falX(p.y + e, p.z, c) - X0) / e, (falX(p.y, p.z + e, c) - X0) / e));
}
#endif

#ifdef DECOR_CRIQUE
// ---------- crique méditerranéenne : falaises calcaires blanches, pins parasols, la mer ouverte au loin ----------
// petites vagues qui viennent du large
float niveau(vec2 q){ return .012 * sin(uT * 1.25 + q.y * .95 - q.x * .12) + .007 * sin(uT * 1.9 + q.y * 1.6 + q.x * .3 + 1.7) + .004 * sin(uT * .7 + q.x * .4 + 2.); }
vec2 houle(vec2 q){
  float a = .012 * .95 * cos(uT * 1.25 + q.y * .95 - q.x * .12), b = .007 * 1.6 * cos(uT * 1.9 + q.y * 1.6 + q.x * .3 + 1.7);
  return vec2(-.12 * a / .95 + .3 * b / 1.6, a + b) * 5.;
}
vec3 falCoul(vec3 p, float c, float t, vec3 rd){
  vec3 n = falN(p, c, t);
  // rugosité du calcaire : petites bosses et creux, effacés au loin
  float rf = smoothstep(120., 20., t);
  vec3 q3 = vec3(p.z * 1.4, p.y * 1.7, c);
  n = normalize(n + rf * .55 * vec3(0., vn3(q3) - .5, vn3(q3 + 9.) - .5) + rf * .25 * vec3(0., vn3(q3 * 3.) - .5, vn3(q3 * 3. + 4.) - .5));
  // bancs : la couleur suit les gradins du relief
  float sy = p.y + 2.2 * (vn1(p.z * .045, c + 5.) - .5);
  float b = floor(sy / 3.2), f = fract(sy / 3.2), lay = h21(vec2(b, c * 3.3));
  vec3 alb = mix(vec3(.74, .71, .64), vec3(.9, .88, .82), lay);
  alb = mix(alb, vec3(.86, .73, .56), smoothstep(.8, .9, lay) * .55);
  alb *= 1. - .3 * smoothstep(.06, .0, f) - .12 * smoothstep(.94, 1., f);
  // grain de la roche, petites cavités
  float g1 = vn3(vec3(p.z * .9, p.y * .9, c)), g2 = vn3(vec3(p.z * 4., p.y * 4., c + 2.));
  alb *= .8 + .24 * g1 + .1 * g2;
  // grandes plaques plus chaudes (oxydes) ou plus grises
  float pl = vn3(vec3(p.z * .05, p.y * .07, c + 12.));
  alb = mix(alb, alb * vec3(1.04, .9, .74), smoothstep(.55, .75, pl) * .6);
  alb = mix(alb, alb * vec3(.78, .79, .8), smoothstep(.45, .25, pl) * .5);
  // cavités rares, allongées dans les bancs
  alb *= 1. - .45 * smoothstep(.8, .86, vn3(vec3(p.z * .6, p.y * 2.4, c + 8.))) * step(.6, h21(vec2(b, c + 2.)));
  // coulures grises (eau de pluie), longues et verticales ; fissures courtes
  float cou = vn3(vec3(p.z * .35, p.y * .025, c + 5.)) * vn3(vec3(p.z * 1.3, p.y * .07, c + 6.));
  alb = mix(alb, alb * vec3(.52, .52, .55), smoothstep(.3, .55, cou) * .7);
  alb *= 1. - .3 * smoothstep(.02, .0, abs(vn3(vec3(p.z * .6, p.y * .09, c + 9.)) - .5)) * smoothstep(.55, .7, vn3(vec3(p.z * .2, p.y * .15, c + 10.)));
  // garrigue : buissons sombres sur les replats et tout en haut
  float H = falH(p.z, c);
  float veg = smoothstep(.35, .7, n.y) * smoothstep(.6, .72, vn3(vec3(p.z * .9, p.y * .9, c + 3.)));
  veg = max(veg, smoothstep(H - 3.8, H - 1.4, p.y + 1.6 * (vn3(vec3(p.z * .8, 0., c + 4.)) - .5)));
  alb = mix(alb, mix(vec3(.09, .12, .06), vec3(.19, .22, .1), vn3(vec3(p.z * 2.5, p.y * 2.5, c + 7.))), veg);
  // bande sombre des lichens au ras de l'eau, roche mouillée tout en bas
  alb = mix(alb, vec3(.2, .2, .18), smoothstep(1.9, .8, p.y + .9 * (vn3(vec3(p.z * .7, 0., c + 11.)) - .5) + .3 * g2) * smoothstep(-.1, .2, p.y) * .8);
  alb *= 1. - .35 * smoothstep(.35, .0, p.y);
  float sh = ombreFal(p, c);
  vec3 L = uAmb * (.6 + .4 * max(n.y, -.3)) * (.7 + .3 * smoothstep(-.5, .3, n.y + n.z)) + uSunC * max(dot(n, uSun), 0.) * sh;
  // lumière renvoyée par l'eau claire sur le bas des falaises
  L += (uSunC * .1 + uAmb * .1) * smoothstep(10., 0., p.y) * max(uSun.y, 0.);
  return mix(alb * L, uFog, 1. - exp(-t * .0014));
}
// pin parasol vu de côté : tronc fin qui penche, deux branches, houppier plat en parasol aux bords en touffes
bool pin(vec2 q, float H, vec4 hk, out vec3 col){
  col = vec3(0.);
  if (q.y < 0. || q.y > H * 1.08) return false;
  float y = q.y / H, pen = (hk.x - .5) * .75;
  float xc = q.x - pen * q.y;
  float W = H * (.36 + .13 * hk.y);
  float cx = (q.x - pen * H * .8) / W, cy = (y - .84) / .17;
  float bord = .8 + .32 * vn3(vec3(q * .55, hk.z * 9.)) + .14 * vn3(vec3(q * 1.7, hk.w * 7.));
  float f = pow(abs(cx), 2.4) + pow(abs(cy), cy > 0. ? 1.7 : 3.4);
  if (f < bord && vn3(vec3(q * .8, hk.x * 5.)) > .34 * smoothstep(.5, 1., f / bord)) {
    float lum = (.55 + .45 * smoothstep(-.8, .9, cy)) * (.72 + .45 * vn3(vec3(q * 1.3, hk.y * 3.)));
    col = mix(vec3(.07, .12, .05), vec3(.17, .24, .09), hk.w) * lum;
    return true;
  }
  float tw = H * .021 * (1.3 - y);
  if (y < .76 && abs(xc) < tw) { col = vec3(.3, .22, .16) * (.65 + .35 * vn3(vec3(q * 4., hk.z))); return true; }
  if (y > .5 && y < .82) {
    float br = (y - .5) * H * (.8 + .4 * hk.z);
    if (abs(xc - br) < tw * .75 || abs(xc + br * .75) < tw * .7) { col = vec3(.25, .19, .14); return true; }
  }
  return false;
}
// pins au bord des falaises, côté où va le rayon ; chaque arbre est vu de face (le houppier garde sa largeur)
bool pins(vec3 ro, vec3 d, out vec3 col, out float tt){
  col = vec3(0.); tt = 1e9;
  float c = d.x < 0. ? -1. : 1.;
  float L = length(d.xz);
  if (L < 1e-4) return false;
  vec2 dh = d.xz / L;
  float den = c * dh.x - uFal.y * dh.y;
  if (den < 1e-3) return false;
  float zc = ro.z + dh.y * (uFal.x + uFal.y * max(ro.z, 0.) + uFal2.x * uFal.w + 5.5 - c * ro.x) / den;
  float SP = 10., k0 = floor(zc / SP);
  bool hit = false;
  for (int k = -3; k <= 3; k++) {
    float cell = k0 + float(k);
    vec4 hk = h24(vec2(cell, c * 3.1 + 11.));
    // par bosquets, plus nombreux vers le fond de la crique
    if (hk.w > .75 * smoothstep(.25, .55, texture2D(uBruit, vec2(cell * .047 + c * .3, .52)).g)) continue;
    float zt = (cell + .5 + (hk.x - .5) * .6) * SP;
    if (zt < 4. || zt > uFal.z - 30.) continue;
    float yt = falH(zt, c) - 1.2;
    float xt = c * (falB(zt, c) + uFal2.x * yt + 2. + hk.y * 7.);
    vec2 v = vec2(xt, zt) - ro.xz;
    float tb = dot(v, dh), H = 9. + 7. * hk.z;
    if (tb <= 0. || tb > tt) continue;
    float lat = v.x * dh.y - v.y * dh.x;
    if (abs(lat) > H * .7) continue;
    vec3 pc;
    if (pin(vec2(lat, ro.y + d.y * tb / L - yt), H, hk, pc)) { tt = tb; col = pc; hit = true; }
  }
  tt /= L;
  return hit;
}
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = oiseaux(ciel(d), az, e);
  float cote, t;
  if (gFalOn) { t = gFalT; cote = gFalC; gFalOn = false; } else t = falT(ro, d, cote);
  if (t > 0.) return falCoul(ro + d * t, cote, t, d);
  vec3 lum = uAmb * 1.35 + uSunC * .42;
  vec3 pc; float tp;
  if (e > -.02 && pins(ro, d, pc, tp)) return mix(pc * lum, uFog, 1. - exp(-tp * .0014));
  // au large : une île rocheuse, basse et voilée de bleu
  float h, s;
  t = cyl(ro, d, 7000., h, s);
  if (t > 0. && e < .04 && e > -.002 && ro.y > .3) {
    float u = (s / 7000. + .04) / .085;
    float hi = 150. * pow(max(0., 1. - abs(u) * (1. - .25 * u)), .55) * (.7 + .3 * vn1(s * .004, 3.) + .12 * vn1(s * .03, 4.)) - 8.;
    float u2 = (s / 7000. - .085) / .022;
    hi = max(hi, 55. * max(0., 1. - u2 * u2) * (.8 + .3 * vn1(s * .02, 5.)) - 4.);
    if (h < hi) {
      // calcaire au soleil d'un côté, ombre de l'autre, maquis sombre en bas
      float sl = vn1(s * .006, 6.) - vn1(s * .006 + .05, 6.);
      vec3 ic = vec3(.66, .63, .56) * (uAmb * 1.1 + uSunC * .5 * (.6 + 4. * sl * (uSun.x < 0. ? -1. : 1.)));
      ic = mix(ic, vec3(.2, .24, .16) * lum, smoothstep(hi * .45, hi * .1, h) * .55);
      c = mix(ic, mix(uFog, uHor, .5), .38);
    }
  }
  // la mer, au-delà des 3 km dessinés, jusqu'à l'horizon
  if (e < 0.) c = mix(mix(uDeep, ciel(vec3(d.x, -d.y, d.z)), .8), uFog, .3);
  return c;
}
#endif

#ifdef DECOR_FJORD
// ---------- fjord : parois immenses et sombres, cascades, brume accrochée à mi-hauteur ----------
// une cascade : un ruban d'eau qui tombe du haut de la paroi, toujours vu de face (comme les pins de la crique),
// posé juste devant la roche ; renvoie la part d'eau blanche (0 = pas de cascade), t = distance sur le rayon
float cascade(vec3 ro, vec3 d, float zc, float cote, float w, out float t){
  t = 1e9;
  float L = length(d.xz);
  if (L < 1e-4 || (d.x < 0. ? -1. : 1.) != cote) return 0.;
  vec2 dh = d.xz / L;
  float H = falH(zc, cote), y = H * .5, tb = 0., lat = 0.;
  for (int i = 0; i < 2; i++) {
    vec2 v = vec2(cote * (falB(zc, cote) + uFal2.x * y - 4.), zc) - ro.xz;
    tb = dot(v, dh);
    lat = v.x * dh.y - v.y * dh.x;
    y = ro.y + d.y * tb / L;
  }
  if (tb <= 0. || y < -1. || y > H) return 0.;
  // le ruban ondule et s'élargit en bas ; l'eau file vers le bas ; embruns au pied
  float u = lat + 2.2 * sin(y * .021 + zc) + 1. * sin(y * .07 + zc * .3);
  float W = w * (.7 + .6 * smoothstep(H, 0., y));
  float f = vn3(vec3(u * 1.1, (y + uT * 14.) * .05, zc)) * .6 + vn3(vec3(u * 3., (y + uT * 19.) * .13, zc + 1.)) * .4;
  float a = smoothstep(W, W * .25, abs(u)) * smoothstep(H + 1., H - 10., y) * (.45 + .7 * f);
  a = max(a, exp(-u * u / (W * W * 6.)) * smoothstep(55., 0., y) * .6);
  t = tb / L;
  return clamp(a, 0., 1.);
}
float cascades(vec3 ro, vec3 d, out float t){
  float a = 0., tt;
  t = 1e9;
  float k = cascade(ro, d, 520., -1., 6., tt); if (k > a) { a = k; t = tt; }
  k = cascade(ro, d, 760., 1., 9., tt); if (k > a) { a = k; t = tt; }
  k = cascade(ro, d, 1250., -1., 8., tt); if (k > a) { a = k; t = tt; }
  k = cascade(ro, d, 1750., 1., 11., tt); if (k > a) { a = k; t = tt; }
  return a;
}
vec3 brumeC(){ return uFog * 1.04 + uAmb * .22; }
// banc de brume accroché aux parois, à mi-hauteur : traversé par le rayon entre 0 et t
vec3 brumeF(vec3 col, vec3 ro, vec3 d, float t){
  if (abs(d.y) < 1e-4) return col;
  float yb = 250. + 60. * texture2D(uBruit, vec2(uT * .0015, .8)).r;
  float t0 = (yb - 28. - ro.y) / d.y, t1 = (yb + 28. - ro.y) / d.y;
  float a = clamp(min(t0, t1), 0., t), b = clamp(max(t0, t1), 0., t);
  if (b - a < .5) return col;
  vec3 m = ro + d * (.5 * (a + b));
  float dens = smoothstep(.45, .8, texture2D(uBruit, vec2(m.z * .0011 - uT * .002, m.x * .0013 + .4)).r * .7 + texture2D(uBruit, vec2(m.z * .004 + uT * .003, .2)).g * .3);
  dens *= smoothstep(uFal.x + 60., uFal.x - 20., abs(m.x) - uFal.y * m.z);
  return mix(col, brumeC(), (1. - exp(-(b - a) * .01)) * dens * .6);
}
vec3 falCoul(vec3 p, float c, float t, vec3 rd){
  vec3 n = falN(p, c, t);
  float H = falH(p.z, c);
  // gneiss sombre : grandes plaques plus claires, veines, coulures noires
  float g1 = vn3(vec3(p.z * .02, p.y * .02, c)), g2 = vn3(vec3(p.z * .11, p.y * .09, c + 2.)), g3 = vn3(vec3(p.z * .5, p.y * .45, c + 4.));
  vec3 alb = mix(vec3(.22, .23, .24), vec3(.42, .41, .39), g1) * (.78 + .32 * g2) * (.85 + .22 * g3);
  alb *= 1. - .45 * smoothstep(.55, .78, vn3(vec3(p.z * .08, p.y * .004, c + 5.)));
  // forêt sur les éboulis du bas, mousse et herbe sur les replats
  float pied = smoothstep(falTalus(p.z, c) * 1.15 + 25. * (g2 - .5), falTalus(p.z, c) * .7, p.y);
  float rep = smoothstep(.35, .6, n.y) * smoothstep(.45, .6, g2);
  vec3 vg = mix(vec3(.06, .11, .05), vec3(.15, .21, .08), g3) * (.7 + .45 * vn3(vec3(p.z * 1.3, p.y * 1.1, c + 8.)));
  alb = mix(alb, vg, max(pied, rep * .85));
  // neige dans les couloirs du haut
  float sn = smoothstep(H - 120., H - 40., p.y + 80. * (g2 - .5)) * smoothstep(.55, .7, vn3(vec3(p.z * .03, p.y * .015, c + 9.)));
  alb = mix(alb, vec3(.9, .92, .95), sn * .9);
  float sh = ombreFal(p, c);
  vec3 L = uAmb * (.62 + .38 * max(n.y, -.3)) + uSunC * max(dot(n, uSun), 0.) * sh;
  vec3 col = alb * L;
  return mix(col, uFog, (1. - exp(-t * .00045)) * .75);
}
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = oiseaux(ciel(d), az, e);
  float cote, t;
  if (gFalOn) { t = gFalT; cote = gFalC; gFalOn = false; } else t = falT(ro, d, cote);
  float tc, ac = cascades(ro, d, tc);
  vec3 bl = vec3(.9, .94, .97) * (uAmb * 1.25 + uSunC * .5);
  if (t > 0.) {
    vec3 col = falCoul(ro + d * t, cote, t, d);
    if (ac > 0. && tc < t + 8.) col = mix(col, mix(bl, uFog, (1. - exp(-tc * .0006)) * .85), ac);
    return brumeF(col, ro, d, t);
  }
  vec3 lum = uAmb * 1.35 + uSunC * .42;
  vec3 voile = mix(uFog, uHor, .35);
  float h, s;
  // sommets au-delà des parois, enneigés et voilés
  t = cyl(ro, d, 6000., h, s);
  if (t > 0.) {
    float hs = 1050. + 380. * texture2D(uBruit, vec2(s * .00021, .33)).r + 120. * texture2D(uBruit, vec2(s * .0011, .71)).g;
    if (h < hs) {
      float sn = smoothstep(hs - 260., hs - 90., h + 140. * (texture2D(uBruit, vec2(s * .002, h * .002)).b - .5));
      vec3 mc = mix(vec3(.3, .31, .33) * lum, vec3(.9, .92, .96) * (uAmb + uSunC * .7), sn);
      c = mix(mc, voile, .62);
    }
  }
  // le fond du fjord (il tourne) : une paroi lointaine dans la brume
  if (d.z > 0.) {
    t = (uFal.z - ro.z) / d.z;
    vec3 p = ro + d * t;
    float hf = 560. + 260. * texture2D(uBruit, vec2(p.x * .0007 + .3, .15)).r + 90. * texture2D(uBruit, vec2(p.x * .003, .55)).g;
    if (p.y < hf) {
      float sn = smoothstep(hf - 150., hf - 40., p.y) * step(.5, texture2D(uBruit, vec2(p.x * .004, p.y * .003)).r);
      vec3 fc = mix(mix(vec3(.2, .22, .22), vec3(.08, .13, .08), smoothstep(150., 60., p.y)) * lum, vec3(.9, .92, .95) * (uAmb + uSunC * .6), sn * .8);
      c = mix(fc, voile, .72);
      return brumeF(c, ro, d, t);
    }
  }
  return brumeF(c, ro, d, 3000.);
}
#endif

#ifdef DECOR_AUTOMNE
// ---------- lac d'automne : érables rouges et orange, bouleaux jaunes, collines en taches de couleurs ----------
// couleur d'un bois d'automne selon x : épicéas sombres, érables rouges, orange, jaunes, un peu de vert
vec3 automneC(float x){
  vec3 c = vec3(.06, .11, .06);
  c = mix(c, vec3(.5, .08, .05), smoothstep(.14, .2, x));
  c = mix(c, vec3(.74, .22, .05), smoothstep(.34, .42, x));
  c = mix(c, vec3(.84, .45, .08), smoothstep(.5, .58, x));
  c = mix(c, vec3(.86, .66, .14), smoothstep(.66, .74, x));
  c = mix(c, vec3(.42, .46, .13), smoothstep(.86, .93, x));
  return c;
}
// une rangée d'arbres d'automne : érables (couronne large faite de touffes), bouleaux (tronc blanc marqué de noir,
// feuillage jaune léger), quelques épicéas. Renvoie la couverture 0..1 (bords adoucis) ; w = taille d'un pixel (m) à
// cette distance : les détails plus fins qu'un pixel s'effacent (pas de scintillement ni d'effet pixelisé).
float arbresA(float s, float y, float sp, float hmin, float hmax, float gr, float cote, float dens, float w, out vec3 col){
  col = vec3(0.);
  if (y < -w || y > hmax * 1.05) return 0.;
  float c = floor(s / sp), cov = 0.;
  float fin = smoothstep(.7, .25, w);   // détails d'un demi-mètre : seulement s'ils couvrent assez de pixels
  for (int k = -1; k <= 1; k++) {
    float cc = c + float(k);
    vec4 hk = h24(vec2(cc, gr));
    if (fract(hk.w * 13.7) > dens) continue;
    float H = mix(hmin, hmax, hk.y), yy = y / H;
    if (yy > 1.05) continue;
    float x = s - (cc + .5 + (hk.x - .5) * .7) * sp;
    float ty = fract(hk.z * 7.13), a = 0., lum = 1.;
    vec3 b = vec3(0.);
    if (ty < .58) {
      // érable : enveloppe ronde ; à l'intérieur, des touffes (bruit lisse) plus clairsemées vers le bord
      float W = H * (.38 + .1 * hk.w), q = (yy - .58) / .42;
      float env = W * sqrt(max(0., 1. - q * q)) * (.86 + .22 * vn3(vec3(s * .22, y * .22, cc)));
      vec2 qq = vec2(s, y) + hk.xy * 61.;
      float pres = smoothstep(.12, .04, w);
      float D = vn3(vec3(qq * .75, cc)) * .62 + vn3(vec3(qq * 1.9, cc + 3.)) * .38 * fin + .19 * (1. - fin);
      D += (vn3(vec3(qq * 6.5, cc + 9.)) - .5) * .22 * pres;
      float br = abs(x) / max(env, .05);
      float seuil = .28 + .3 * br * br + .2 * smoothstep(.65, 1., abs(q));
      float kd = .05 + w * .35;
      a = smoothstep(seuil - kd, seuil + kd, D) * smoothstep(1.2, 1.05, br) * step(abs(q), 1.);
      float hue = clamp(.22 + .62 * fract(hk.w * 3.7 + hk.y * .31) + (vn3(vec3(qq * .28, cc + 7.)) - .5) * .5, .18, .84);
      b = automneC(hue);
      b = mix(b, vec3(.24, .33, .09), smoothstep(.55, .0, br) * smoothstep(.6, .2, yy) * .45 * hk.z);
      float dd = clamp((D - seuil) * 3., 0., 1.);
      lum = (.5 + .5 * yy) * (.6 + .55 * dd);
      b = mix(b, b * vec3(1.15, 1.08, .85) + vec3(.05, .03, 0.), dd * .5);
      // de près : chaque feuille a sa teinte et son éclat
      b *= 1. + (vn3(vec3(qq * 9., cc + 11.)) - .5) * .45 * pres;
      // tronc et branches dans les trous du feuillage
      float y0 = (yy - .3) * H, bw = H * .012 * (1.2 - yy);
      float bd = yy > .3 ? min(min(abs(x - y0 * (.55 + .3 * hk.x)), abs(x + y0 * (.5 + .3 * hk.z))), abs(x - y0 * .08 * (hk.w - .5))) : abs(x);
      if (yy < .3) bw = H * .024;
      float ab = clamp((bw - bd) / w + .5, 0., 1.) * min(1., 2. * bw / w) * step(yy, .85) * step(br, .95);
      if (ab > a) { b = vec3(.13, .1, .08); lum = .75; a = ab; }
    } else if (ty < .86) {
      // bouleau : couronne étroite et légère, tronc blanc
      float W = H * (.2 + .05 * hk.w), q = (yy - .66) / .34;
      float cr = W * sqrt(max(0., 1. - q * q)) * (.75 + .35 * vn3(vec3(s * .9, y * .9, cc)));
      float D = vn3(vec3(s * 1.6, y * 1.6, cc + 4.)) * fin + .55 * (1. - fin);
      a = smoothstep(cr + w, cr - w, abs(x)) * smoothstep(.28, .42, D);
      b = mix(vec3(.82, .6, .13), vec3(.9, .76, .25), hk.w) * (.75 + .35 * vn3(vec3(s * 2., y * 2., cc * 5.)) * fin);
      lum = .7 + .4 * yy;
      float tw = H * .018 * (1.1 - yy * .6);
      float at = clamp((tw - abs(x)) / w + .5, 0., 1.) * min(1., 2. * tw / w) * step(yy, .92);
      if (at > a * .8) {
        b = vec3(.86, .85, .8) * (1. - .8 * smoothstep(.62, .75, vn3(vec3(x * 3., y * 6., cc))) * fin);
        lum = .95;
        a = max(a, at);
      }
    } else {
      // épicéa : étages de branches, bords adoucis
      float W = H * (.16 + .04 * hk.w), et = fract(yy * (7. + 3. * hk.w) + hk.x * 3.);
      // branches qui débordent irrégulièrement (pas d'étages réguliers en pagode)
      float r = W * pow(max(1. - yy, 0.), 1.05) * (.78 + .32 * vn3(vec3(s * 1.4, y * 1.6, cc)) + .12 * (vn3(vec3(s * 3.5, y * 3.5, cc + 6.)) - .5) * fin);
      r = max(r, yy < .97 ? H * .012 : 0.);
      a = smoothstep(r + w, r - w, abs(x)) * step(yy, 1.);
      b = vec3(.05, .1, .06);
      lum = (.65 + .35 * mix(.5, smoothstep(.15, .85, et), fin)) * (.8 + .3 * vn3(vec3(s * 2.2, y * 2.2, cc + 2.)) * fin);
    }
    if (a > .001) {
      float nx = clamp(x / max(H * .3, .05), -1., 1.);
      vec3 cc3 = b * lum * (.58 + .42 * clamp(nx * cote * 1.4 + .1, -1., 1.));
      col = mix(col, cc3, a);
      cov = max(cov, a);
    }
  }
  // couleur non prémultipliée (la couverture sert au mélange avec le fond)
  if (cov > .001) col /= cov;
  return cov;
}
// palette d'une forêt d'automne vue de loin (conifères vert sombre, cramoisi, rouge, orange, or, vert-jaune)
vec3 paletteA(float x){
  vec3 c = vec3(.07, .14, .08);
  c = mix(c, vec3(.42, .07, .07), smoothstep(.16, .22, x));
  c = mix(c, vec3(.66, .14, .06), smoothstep(.3, .38, x));
  c = mix(c, vec3(.86, .4, .08), smoothstep(.46, .54, x));
  c = mix(c, vec3(.88, .64, .15), smoothstep(.62, .7, x));
  c = mix(c, vec3(.5, .55, .16), smoothstep(.8, .88, x));
  c = mix(c, vec3(.2, .3, .12), smoothstep(.92, .98, x));
  return c;
}
// une colline boisée : silhouette arrondie hérissée de cimes, couverte de couronnes d'arbres (cellules) aux couleurs
// par taches ; brume dans les creux et au pied. Renvoie la couverture (bord adouci au pixel) ; col = couleur finale.
float colline(vec3 ro, vec3 d, float D, float h0, float amp, float sd, float cote, vec3 lum, float pxA, out vec3 col){
  float h, s;
  col = vec3(0.);
  float t = cyl(ro, d, D, h, s);
  if (t <= 0.) return 0.;
  float u = s / D, w = t * pxA;
  float H = h0 + amp * (vn1(u * 4. + sd, sd) * .6 + vn1(u * 11. + sd, sd + 1.) * .3 + vn1(u * 29., sd + 2.) * .1);
  // cimes sur la crête (arbres de ~6 m), effacées si plus petites qu'un pixel
  float cim = smoothstep(3., 1., w);
  H += (2.5 * vn1(s / 5.5, sd + 3.) + 1.2 * vn1(s / 2.2, sd + 4.)) * cim;
  float a = clamp((H - h) / w + .5, 0., 1.);
  if (a <= 0. || h < -2.) return 0.;
  // grandes taches de couleur (essences), puis chaque couronne avec sa nuance
  float m = vn3(vec3(s * .008, h * .012, sd)) * .5 + vn3(vec3(s * .022, h * .03, sd + 1.)) * .32 + vn3(vec3(s * .06, h * .08, sd + 2.)) * .18;
  m = clamp(m * 1.35 - .16, 0., 1.);
  // grille des couronnes déformée (tailles et rangs irréguliers)
  vec2 q = vec2(s, h * 1.25) / 3.6;
  q += (vec2(vn3(vec3(q * .35, sd + 6.)), vn3(vec3(q * .35, sd + 8.))) - .5) * 1.6;
  vec2 ci = floor(q), cf = fract(q);
  float best = 9.;
  vec2 bid = ci, bo = vec2(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = h24(ci + g + sd).xy * .8 + .1, v = g + o - cf;
    float dd = dot(v, v);
    if (dd < best) { best = dd; bid = ci + g; bo = v; }
  }
  float id = h21(bid + sd * 3.1);
  float fc = smoothstep(1.8, .8, w);   // couronnes visibles seulement si elles couvrent quelques pixels
  vec3 c = paletteA(clamp(m + (id - .5) * .1 * fc, 0., 1.));
  c = mix(c, vec3(dot(c, vec3(.33))), .12);
  // chaque couronne : ronde et bombée, éclairée du côté du soleil ; creux d'ombre entre les couronnes
  float r = sqrt(best);
  float dome = smoothstep(.75, .1, r);
  float sun = clamp(-bo.x * cote * 1.2 + bo.y * .7, -1., 1.);
  // bosquets : groupes de couronnes plus ou moins éclairés, trouées d'ombre
  float bq = vn3(vec3(s * .09, h * .11, sd + 9.));
  c *= mix(.85, (.62 + .42 * dome) * (.9 + .2 * sun * dome), fc) * (.72 + .45 * bq);
  // relief de la colline : creux plus sombres, croupes au soleil
  float rel = vn1(u * 9. + sd * 2., sd + 5.) - vn1(u * 9. + sd * 2. + .03, sd + 5.);
  c *= .82 + .3 * clamp(.5 + rel * 25. * cote, 0., 1.);
  c *= lum;
  // perspective aérienne : plus c'est loin, plus c'est pâle et bleuté
  vec3 air = mix(uFog, uHor, .45) * 1.02;
  c = mix(c, air, (1. - exp(-t * .0013)) * .88);
  // brume : au pied de la colline et en lambeaux qui s'accrochent aux pentes, elle dérive doucement
  float hb = (h - h0 * .2) / (amp * .9 + h0);
  float nb = texture2D(uBruit, vec2(s * .0011 + uT * .0007 + sd, h * .006 + .2)).r * .65 + texture2D(uBruit, vec2(s * .0035 - uT * .001, h * .015 + sd)).g * .35;
  float bru = smoothstep(.45, .05, hb) * .75 + smoothstep(.56, .78, nb) * smoothstep(.85, .25, hb) * .7;
  c = mix(c, uFog * 1.06 + uAmb * .22, clamp(bru, 0., .9));
  col = c;
  return a;
}
#ifndef DECOR_PEINT
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = oiseaux(ciel(d), az, e);
  if (e > .42) return c;
  vec3 lum = uAmb * 1.35 + uSunC * .42;
  float cote = uSun.x * cos(az) - uSun.z * sin(az);
  float Ds = rivLoin(az), h, s, t;
  vec3 ac;
  const float FG = .0012;
  float pxA = 2. * uTan / uRes.y * (ro.y < .3 ? 2. : 1.2);
  // trois rangs de collines boisées, du plus lointain au plus proche, la brume dans les creux
  vec3 hc;
  float ah = colline(ro, d, Ds + 1400., 170., 360., 7., cote, lum, pxA, hc);
  c = mix(c, hc, ah);
  ah = colline(ro, d, Ds + 600., 60., 210., 3., cote, lum, pxA, hc);
  c = mix(c, hc, ah);
  ah = colline(ro, d, Ds + 200., 18., 75., 11., cote, lum, pxA, hc);
  c = mix(c, hc, ah);
  // lisière de la forêt derrière la rive : couronnes serrées de toutes les couleurs ; dans les trous, le sous-bois
  // sombre et des troncs (quelques bouleaux blancs) ; coiffée d'arbres qui dépassent
  t = cyl(ro, d, Ds + 26., h, s);
  if (t > 0.) {
    float w = t * pxA, fin = smoothstep(.7, .25, w);
    float mur = 7. + 6. * vn3(vec3(s * .04, 0., 8.)) + 2. * vn3(vec3(s * .2, 0., 9.));
    float am = clamp((mur - h) / w + .5, 0., 1.);
    if (am > 0.) {
      vec2 qq = vec2(s, h);
      float D = vn3(vec3(qq * .5, 6.)) * .6 + vn3(vec3(qq * 1.3, 7.)) * .4 * fin + .2 * (1. - fin) + (vn3(vec3(qq * 5., 8.)) - .5) * .2 * smoothstep(.12, .04, w);
      float hue = clamp(vn3(vec3(qq * .09, 9.)) * .8 + vn3(vec3(qq * .3, 10.)) * .25 - .02, .16, .9);
      float yr = clamp(h / mur, 0., 1.);
      vec3 cou = automneC(hue) * (.45 + .7 * D) * (.7 + .35 * yr);
      // sous-bois : sombre, troncs verticaux (gris, parfois blancs)
      float ct = floor(s / 1.6), xt = s - (ct + .5 + (h21(vec2(ct, 3.)) - .5) * .6) * 1.6;
      float tw = .11 + .06 * h21(vec2(ct, 4.));
      float at = clamp((tw - abs(xt)) / w + .5, 0., 1.) * min(1., 2. * tw / w);
      vec3 sb = mix(vec3(.05, .04, .03), h21(vec2(ct, 5.)) > .75 ? vec3(.7, .68, .62) : vec3(.16, .13, .1), at);
      float trou = smoothstep(.46, .3, D) * (.35 + .65 * smoothstep(.65, .15, yr));
      vec3 fc = mix(cou, sb, trou);
      c = mix(c, mix(fc * lum, uFog, 1. - exp(-t * FG)), am);
    }
    float a = arbresA(s, h - mur + 3., 4.2, 6., 12., 41., cote, 1., w, ac);
    c = mix(c, mix(ac * lum, uFog, 1. - exp(-t * FG)), a);
  }
  // arbres à mi-distance, puis grands arbres au bord de l'eau, espacés irrégulièrement
  t = cyl(ro, d, Ds + 13., h, s);
  if (t > 0.) { float a = arbresA(s, h - .8, 5.3, 9., 17., 29., cote, .8, t * pxA, ac); c = mix(c, mix(ac * lum, uFog, 1. - exp(-t * FG)), a); }
  t = cyl(ro, d, Ds + 4. + 3. * vn1(atan(d.x, d.z) * 40., 2.), h, s);
  if (t > 0.) { float a = arbresA(s, h - .4, 8.5, 10., 21., 17., cote, .62, t * pxA, ac); c = mix(c, mix(ac * lum, uFog, 1. - exp(-t * FG)), a); }
  // la rive : herbe sèche, feuilles tombées
  t = cyl(ro, d, Ds, h, s);
  if (t > 0.) {
    float hr = .6 + .3 * vn3(vec3(s * .3, 0., 4.)), ar = clamp((hr - h) / (t * pxA) + .5, 0., 1.);
    vec3 bc = mix(vec3(.25, .26, .1), vec3(.45, .38, .2), vn3(vec3(s * .4, h * 3., 6.)));
    bc = mix(bc, vec3(.6, .24, .07), smoothstep(.62, .75, vn3(vec3(s * 1.2, h * 4., 8.))) * .55);
    c = mix(c, mix(bc * lum, uFog, 1. - exp(-t * FG)), ar);
  }
  return c;
}
#else
// ---------- décor peint (peinture.js) : couches précalculées posées sur des cylindres ----------
// tx : texture d'une couche (couleurs prémultipliées), ly = (distance, hauteur min, hauteur max, demi-ouverture) ;
// dans un reflet (ref = 1), l'image est étirée à la verticale et floue, de plus en plus près de nous
vec4 couche(sampler2D tx, vec4 ly, vec3 ro, vec3 d, float ref, float flou){
  float h, s;
  float t = cyl(ro, d, ly.x, h, s);
  if (t <= 0.) return vec4(0.);
  float u = (s / ly.x) / (2. * ly.w) + .5, v = 1. - (h - ly.y) / (ly.z - ly.y);
  if (v < 0. || v > 1.) return vec4(0.);
  if (ref < .5) return texture2D(tx, vec2(u, v));
  float dv = (.004 + .01 * flou) * (ly.x < 200. ? 1. : .5);
  return (texture2D(tx, vec2(u, v), flou) * .4 + texture2D(tx, vec2(u, clamp(v - dv, 0., 1.)), flou) * .3 + texture2D(tx, vec2(u, clamp(v + dv, 0., 1.)), flou) * .3);
}
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = ciel(d);
  // ciel d'automne : bleu doux qui blanchit (laiteux) vers l'horizon ; nuages peints, fins et vaporeux
  c = mix(c, mix(uHor, vec3(1.) * (uAmb * 1.15 + uSunC * .3), .5), smoothstep(.3, 0., e) * .55 * (1. - uNuit * .8));
  if (e > 0.) {
    float nu = texture2D(uTx0, vec2(az / (2. * uPOuv) + .5, 1. - clamp(e / .7, 0., 1.))).a;
    c = mix(c, vec3(1.) * (.6 * uSunC + uAmb * .95), nu * .85);
  }
  c = oiseaux(c, az, e);
  // couleurs peintes de jour : éclairées selon l'heure
  vec3 lumN = (uAmb * 1.35 + uSunC * .42) / vec3(1.17, 1.24, 1.33);
  float ref = ro.y < .3 ? 1. : 0.;
  float fl = ref * clamp(2.6 - length(ro.xz - uCam.xz) * .045, 0., 2.6);
  vec4 m = couche(uTx1, uLy1, ro, d, ref, fl);
  c = c * (1. - m.a) + m.rgb * lumN;
  m = couche(uTx2, uLy2, ro, d, ref, fl);
  c = c * (1. - m.a) + m.rgb * lumN;
  m = couche(uTx3, uLy3, ro, d, ref, fl);
  c = c * (1. - m.a) + m.rgb * lumN;
  // le reflet est un peu plus sombre que le paysage
  return c * (1. - .12 * ref);
}
#endif
#endif
#if defined(DECOR_PEINT) && !defined(DECOR_AUTOMNE)
// ---------- décors peints des lieux 7 à 10 (peinture.js) : couches précalculées posées sur des cylindres, ou sur un
// plan pour la berge droite d'une rivière (ly.x < 0 : plan z = -ly.x, texture rangée par azimut vu du départ) ----------
vec4 coucheP(sampler2D tx, vec4 ly, vec3 ro, vec3 d, float ref, float flou){
  float h, u, t;
  if (ly.x < 0.) {
    if (d.z < 1e-4) return vec4(0.);
    t = (-ly.x - ro.z) / d.z;
    if (t <= 0.) return vec4(0.);
    vec3 p = ro + d * t;
    h = p.y;
    u = atan(p.x, -ly.x) / (2. * ly.w) + .5;
  } else {
    float s;
    t = cyl(ro, d, ly.x, h, s);
    if (t <= 0.) return vec4(0.);
    u = (s / ly.x) / (2. * ly.w) + .5;
  }
  float v = 1. - (h - ly.y) / (ly.z - ly.y);
  if (v < 0. || v > 1.) return vec4(0.);
  if (ref < .5) return texture2D(tx, vec2(u, v));
  float dv = (.004 + .01 * flou) * (abs(ly.x) < 200. ? 1. : .5);
  vec4 m = texture2D(tx, vec2(u, v), flou) * .4 + texture2D(tx, vec2(u, clamp(v - dv, 0., 1.)), flou) * .3 + texture2D(tx, vec2(u, clamp(v + dv, 0., 1.)), flou) * .3;
  // au bord de l'eau, la texture peut être lue dans un mipmap trop flou (moyenne à demi transparente) : dans le reflet,
  // on rend l'opacité franche (pas de liseré de ciel sous la berge)
  float a = min(1., m.a * 2.5);
  return vec4(m.rgb / max(m.a, .02) * a, a);
}
#ifdef DECOR_GIVRE
// aurore boréale : deux rideaux verts qui ondulent lentement, plis verticaux qui glissent, frange rose en haut ;
// visible la nuit, faible dès le crépuscule
vec3 aurore(vec3 d){
  float e = d.y;
  if (e < .015) return vec3(0.);
  float k = max(uNuit, smoothstep(.12, -.03, uSun.y) * (1. - uNuit) * .45);
  if (k < .01) return vec3(0.);
  float az = atan(d.x, d.z);
  vec3 a = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float fi = float(i), u = az * (1.3 + fi * .5) + fi * 2.1;
    float eb = .15 + fi * .11 + .07 * vn1(u * 1.3 + uT * .02, 3. + fi) + .035 * vn1(u * 4.1 - uT * .035, 5. + fi);
    float x = e - eb;
    float bas = smoothstep(-.014, .008, x);
    float haut = exp(-max(x, 0.) / (.08 + .06 * vn1(u * 2.7 + 1.3, 9. + fi)));
    float r = .4 + .6 * vn1(u * 34. + uT * .22 + vn1(u * 3., 11.) * 6., 13. + fi);
    r *= .55 + .45 * vn1(u * 8. - uT * .1, 15. + fi);
    float I = bas * haut * r * (.45 + .55 * vn1(u * .7 + uT * .012, 17. + fi));
    vec3 col = mix(vec3(.12, 1., .42), vec3(.7, .22, .62), smoothstep(.03, .2, x));
    a += col * I * (fi < .5 ? 1. : .5);
  }
  return a * k * .6 * smoothstep(.015, .09, e);
}
#endif
#ifdef DECOR_VOLCAN
// fumerolle du décor : un panache de vapeur qui monte d'un point (azimut a0, hauteur h0, à la distance D), couché par un
// peu de vent, qui grossit et se dissipe ; rgba prémultiplié
vec4 panache(vec3 ro, vec3 d, float D, float a0, float h0, float H, float w0, float gr){
  float h, s;
  float t = cyl(ro, d, D, h, s);
  if (t <= 0. || h < h0 - 3. || h > h0 + H * 1.8) return vec4(0.);
  float y = max(h - h0, 0.), yn = y / H;
  float x = s - a0 * D - y * y / H * .08 * (1. + .3 * vn1(uT * .04, gr)) - w0 * .5 * (vn1(y / w0 * .35 - uT * .25, gr + 5.) - .5);
  float w = w0 * (1. + yn * 1.2);
  if (abs(x) > w * 2.5) return vec4(0.);
  float n = vn3(vec3(x / w * 1.4 + gr, y / w * .7 - uT * .3, uT * .04 + gr)) * .6 + vn3(vec3(x / w * 3.2, y / w * 1.6 - uT * .6, gr + 3.)) * .4;
  float a = exp(-x * x / (w * w)) * smoothstep(h0 - 2., h0 + w0, h) * exp(-yn * 1.8) * smoothstep(.3, .72, n + .1 - yn * .15);
  a = clamp(a * .85, 0., 1.);
  vec3 col = vec3(.9, .9, .89) * (uAmb * 1.25 + uSunC * (.35 + .35 * n));
  return vec4(col * a, a);
}
#endif
#ifdef DECOR_VOLCAN
// éruption du grand volcan (uVolc = azimut du cratère, hauteur, distance, intensité 0..1) : panache de cendre qui
// monte en volutes et se couche avec le vent, fontaines de lave et lueur au cratère, coulée qui rougeoie sur le flanc.
// Rien de brusque : l'intensité monte et descend sur plusieurs secondes (jeu.js). Couleurs prémultipliées (rgb, a).
vec4 eruption(vec3 ro, vec3 d){
  float I = uVolc.w, D = uVolc.z, Hs = uVolc.y;
  float h, s;
  float t = cyl(ro, d, D, h, s);
  if (t <= 0.) return vec4(0.);
  float x = s - uVolc.x * D, y = h - Hs;
  if (abs(x) > 2600. || y < -900.) return vec4(0.);
  float sombre = max(uNuit, smoothstep(.15, -.02, uSun.y));
  vec3 lave = vec3(1., .42, .12);
  vec4 acc = vec4(0.);
  // coulée sur le flanc : un filet qui serpente vers le bas, incandescent la nuit, sombre et fumant le jour
  if (y < 0. && y > -700. * I - 60.) {
    float yy = -y, xc = yy * .3 * (vn1(yy * .005, 7.) - .5) * 2. + 40. + 25. * (vn1(yy * .02, 8.) - .5), w = 8. + yy * .01;
    float k = exp(-pow((x - xc) / w, 2.)) * smoothstep(-700. * I - 60., -700. * I + 140., y) * (.45 + .55 * vn1(yy * .03 - uT * .3, 9.));
    acc.rgb += mix(vec3(.5, .12, .05), lave, sombre) * k * (.15 + 2.2 * sombre) * I;
  }
  // fontaines de lave et lueur au cratère
  float fo = smoothstep(.62, .9, vn3(vec3(x * .045, y * .03 - uT * 1.6, uT * .4))) * exp(-x * x / 3600.) * smoothstep(170. * I + 10., 0., y) * smoothstep(-30., 0., y);
  acc.rgb += mix(lave, vec3(1., .85, .4), fo) * fo * I * (.5 + 2.5 * sombre);
  // panache : volutes qui montent (≈ 12 m/s), s'élargissent et se couchent vers la droite en haut
  float H = 500. + 1600. * I;
  if (y > -20. && y < H * 1.3) {
    float yp = max(y, 0.), w = 90. + yp * .32, xp = x - yp * yp * .00012 - 60. * (vn1(yp * .002 - uT * .02, 3.) - .5);
    if (abs(xp) < w * 2.6) {
      float n = vn3(vec3(xp / w * 1.3, yp * .0035 - uT * .045, 1.)) * .6 + vn3(vec3(xp / w * 3., yp * .009 - uT * .1, 4.)) * .4;
      float a = exp(-xp * xp / (w * w)) * smoothstep(-20., 60., y) * smoothstep(H * 1.3, H * .55, yp) * smoothstep(.28, .66, n + .05) * (.35 + .6 * I);
      a = clamp(a, 0., .92);
      vec3 cen = mix(vec3(.36, .33, .31), vec3(.72, .7, .67), n) * (uAmb * 1.15 + uSunC * (.3 + .4 * n));
      // le bas du panache est éclairé par la lave
      cen += lave * (.15 + 1.6 * sombre) * I * exp(-yp / 260.) * (.6 + .4 * n);
      acc.rgb = acc.rgb * (1. - a) + cen * a;
      acc.a = max(acc.a, a);
    }
  }
  // halo orangé autour du cratère, la nuit
  float r = length(vec2(x, y - 40.)) / 600.;
  acc.rgb += lave * exp(-r * r) * .22 * sombre * I;
  return acc;
}
#endif
vec3 fond(vec3 ro, vec3 d){
  float e = d.y, az = atan(d.x, d.z);
  vec3 c = ciel(d);
#ifdef DECOR_LAGUNE
  // ciel des tropiques : bleu profond en haut, blanc doré au ras de l'horizon
  c = mix(c, mix(uHor, vec3(1.) * (uAmb * 1.15 + uSunC * .35), .45), smoothstep(.22, 0., e) * .4 * (1. - uNuit * .8));
#else
  // un peu de voile laiteux vers l'horizon
  c = mix(c, mix(uHor, vec3(1.) * (uAmb * 1.15 + uSunC * .3), .5), smoothstep(.25, 0., e) * .35 * (1. - uNuit * .8));
#endif
#ifdef DECOR_GIVRE
  c += aurore(d);
#endif
  if (e > 0.) {
    // nuages : alpha = couverture, rgb = ombrage peint (base plus grise, bords éclairés)
    vec4 nt = texture2D(uTx0, vec2(az / (2. * uPOuv) + .5, 1. - clamp(e / .7, 0., 1.)));
    float nu = nt.a, sh = nt.r / max(nt.a, .02);
    vec3 nc = vec3(1.) * (.62 * uSunC * sh + uAmb * (.8 + .15 * sh));
    c = mix(c, nc, nu * .92);
  }
  c = oiseaux(c, az, e);
  // couleurs peintes de jour : éclairées selon l'heure
  vec3 lumN = (uAmb * 1.35 + uSunC * .42) / vec3(1.17, 1.24, 1.33);
  float ref = ro.y < .3 ? 1. : 0.;
  float fl = ref * clamp(2.6 - length(ro.xz - uCam.xz) * .045, 0., 2.6);
  vec4 m = coucheP(uTx1, uLy1, ro, d, ref, fl);
  c = c * (1. - m.a) + m.rgb * lumN;
#ifdef DECOR_VOLCAN
  vec4 er = eruption(ro, d);
  c = c * (1. - er.a) + er.rgb;
  vec4 pv = panache(ro, d, 1150., .14, 45., 80., 16., 1.);
  c = c * (1. - pv.a) + pv.rgb;
#endif
  m = coucheP(uTx2, uLy2, ro, d, ref, fl);
  c = c * (1. - m.a) + m.rgb * lumN;
#ifdef DECOR_VOLCAN
  float Dv = uLy3.x + 26.;
  pv = panache(ro, d, Dv, -.27, 1., 18., 4.5, 2.);
  c = c * (1. - pv.a) + pv.rgb;
  pv = panache(ro, d, Dv + 40., .42, 2., 24., 6., 3.);
  c = c * (1. - pv.a) + pv.rgb;
  pv = panache(ro, d, Dv + 8., .05, .5, 10., 3., 4.);
  c = c * (1. - pv.a) + pv.rgb;
#endif
  m = coucheP(uTx3, uLy3, ro, d, ref, fl);
  c = c * (1. - m.a) + m.rgb * lumN;
  return c * (1. - .12 * ref);
}
#endif
#ifdef FEUILLES_DECO
// petites feuilles mortes (érable, bouleau) : o = position dans la feuille, r = taille ; a = couverture
vec4 feuilleP(vec2 o, float r, vec4 hk, float aa){
  float an = atan(o.y, o.x) + hk.z * 6.2832, d = length(o);
  float er = hk.w > .62 ? (.68 + .32 * pow(.5 + .5 * cos(5. * an), .55)) * (.86 + .14 * sin(an)) : .42 + .58 * pow(abs(cos(an * .5 + .3)), .7);
  float k = smoothstep(r * er, r * er - aa, d);
  float h = fract(hk.x * 5.3);
  vec3 c = h < .2 ? vec3(.5, .1, .05) : h < .45 ? vec3(.7, .28, .07) : h < .7 ? vec3(.78, .55, .14) : vec3(.38, .26, .13);
  return vec4(c * (.7 + .3 * hk.y), k);
}
// feuilles qui flottent et dérivent doucement, plus nombreuses près des rives
vec4 feuillesEau(vec2 p, float fp){
  if (fp > .07) return vec4(0.);
  vec2 q = p + uT * vec2(.025, -.012);
  float zone = .25 + .55 * smoothstep(.35, .75, texture2D(uBruit, q * .03 + .6).g) + .35 * smoothstep(-6., 0., rive(p.x) - p.y);
  vec2 c = q / .6, i = floor(c), f = fract(c);
  vec4 hk = h24(i + 9.1);
  if (hk.w > zone * .45) return vec4(0.);
  vec4 l = feuilleP((f - (hk.xy * .5 + .25)) * .6, .06 + .05 * hk.z, h24(i + 2.3), max(.006, fp * 1.5));
  l.a *= smoothstep(.07, .03, fp);
  return l;
}
// feuilles tombées dans l'herbe de la berge
vec4 feuillesSol(vec2 p, float fp){
  vec2 c = p / .32, i = floor(c), f = fract(c);
  vec4 hk = h24(i + 4.7);
  if (hk.w > .5 || fp > .05) return vec4(0.);
  vec4 l = feuilleP((f - (hk.xy * .5 + .25)) * .32, .045 + .035 * hk.z, h24(i + 8.8), max(.004, fp * 1.5));
  l.a *= smoothstep(.05, .02, fp);
  return l;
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
  // normale calculée hors de la boucle : le pilote ne la recopie pas à chaque pas
  bool tr = false;
  vec3 p;
  for (int i = 0; i < 36; i++) {
    p = o + dd * t;
    float ds = pSdf(p);
    if (ds < ep) { tr = true; break; }
    t += max(ds * .85, ep * .5);
    if (t > t1) break;
  }
  if (!tr) return -1.;
  vec2 e = vec2(uPRad.y * .08, 0.);
  vec3 nl = normalize(vec3(pSdf(p + e.xyy) - pSdf(p - e.xyy), pSdf(p + e.yxy) - pSdf(p - e.yxy), pSdf(p + e.yyx) - pSdf(p - e.yyx)));
  q = p / uPRad;
  nW = normalize(uPRi * nl);
  return t;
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
#ifdef JEU_NOUVEAUX
    if (o.w > 4.5) continue;
#endif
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
#ifdef DECOR_CRIQUE
    alb = mix(vec3(.72, .7, .64), vec3(.9, .88, .82), vn3(q)) * (.78 + .3 * vn3(q * 4.));
    alb *= 1. - .45 * smoothstep(.7, .78, vn3(q * 3.3 + 2.));
#endif
#ifdef DECOR_FJORD
    alb = mix(vec3(.2, .21, .22), vec3(.36, .36, .35), vn3(q)) * (.8 + .3 * vn3(q * 4.));
    alb = mix(alb, vec3(.14, .22, .1), smoothstep(.62, .75, vn3(q * 1.3 + 7.)) * smoothstep(.1, .4, p.y) * .7);
#endif
#ifdef DECOR_VOLCAN
    // lave : noire, bulleuse, reflets roux
    alb = mix(vec3(.07, .065, .06), vec3(.2, .15, .12), vn3(q)) * (.7 + .5 * vn3(q * 5.));
    alb *= .75 + .4 * smoothstep(.35, .65, vn3(q * 9.));
#endif
#ifdef DECOR_RIVIERE
    // gros galet de rivière, mousse verte au-dessus de l'eau
    alb = mix(vec3(.4, .38, .34), vec3(.55, .52, .46), vn3(q)) * (.85 + .25 * vn3(q * 4.));
    alb = mix(alb, vec3(.2, .3, .1), smoothstep(.55, .72, vn3(q * 1.5 + 3.)) * smoothstep(.06, .3, p.y) * .8);
#endif
#ifdef DECOR_GIVRE
    // rocher sombre coiffé de neige
    alb = mix(vec3(.2, .2, .22), vec3(.32, .31, .3), vn3(q)) * (.85 + .25 * vn3(q * 4.));
    alb = mix(alb, vec3(.9, .93, 1.), smoothstep(.45, .75, n.y + (vn3(q * 2.) - .5) * .5) * smoothstep(.05, .2, p.y));
#endif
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
#ifdef JEU_NOUVEAUX
    if (o.w > 4.5) continue;
#endif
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
#if defined(OBJETS_JEU) && (defined(JEU_VAGUES) || defined(JEU_COURANT))
// vaguelettes (5) : quelques crêtes qui roulent vers la plage ; o.z = demi-longueur, angle = sens de la crête.
// courant (6) : une bande où l'eau file ; o.z = demi-largeur, angle = sens du courant, s.w = force (m/s).
void jeuEaux(vec2 p, inout vec2 g, inout float ecume){
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 4.5 || o.w > 6.5) continue;
    vec4 s = uJs[i];
    float ca = cos(s.z), sa = sin(s.z);
    vec2 v = p - o.xy;
    vec2 l = vec2(ca * v.x + sa * v.y, -sa * v.x + ca * v.y), nrm = vec2(-sa, ca);
    float tch = s.y > 0. ? exp(-max(uT - s.y, 0.) * 2.) * step(s.y, uT) : 0.;
    if (o.w < 5.5) {
      if (abs(l.y) > 2.6 || abs(l.x) > o.z + 1.5) continue;
      float env = smoothstep(o.z + 1.2, o.z - 1.2, abs(l.x)) * exp(-l.y * l.y / 1.3);
      float ph = l.y * 5.2 + uT * 2.4 + .4 * sin(l.x * .9 + uT * .7);
      g += nrm * cos(ph) * .17 * env * (1. + tch);
      float lueur = s.x > .5 && s.x < 1.5 ? .25 + .15 * sin(uT * 2.2) : 0.;
      ecume += pow(max(sin(ph), 0.), 10.) * env * (.4 + lueur) + tch * .35 * env;
    } else {
      float w = o.z, Lc = 30.;
      if (abs(l.y) > w + 1.5 || abs(l.x) > Lc + 4.) continue;
      float env = smoothstep(w + .8, w - .8, abs(l.y)) * smoothstep(Lc + 4., Lc - 4., abs(l.x));
      float vit = .8 + .5 * (s.w > 0. ? s.w : 1.5);
      float n1 = texture2D(uBruit, vec2(l.x * .045 - uT * vit * .045, l.y * .35 + o.x * .1)).r;
      float n2 = texture2D(uBruit, vec2(l.x * .11 - uT * vit * .11, l.y * .9 + .5)).g;
      // l'eau file : rides allongées dans le sens du courant, traînées d'écume, remous sur les bords
      g = mix(g, g * .4, env);
      g += nrm * (n2 - .5) * .24 * env + vec2(ca, sa) * (n1 - .5) * .05 * env;
      float n3 = texture2D(uBruit, vec2(l.x * .02 - uT * vit * .02, l.y * .12 + .7)).b;
      ecume += smoothstep(.66, .85, n1 * .6 + n2 * .5) * .35 * env * smoothstep(.35, .6, n3);
      float eb = abs(l.y) - w + 1.2 * (n3 - .5);
      ecume += exp(-eb * eb / .08) * .22 * smoothstep(Lc, Lc - 6., abs(l.x)) * smoothstep(.3, .8, n2);
    }
  }
}
#endif
#if defined(OBJETS_JEU) && defined(JEU_FEUILLES)
// grandes feuilles d'érable posées sur l'eau (7) : elles relancent la pierre, un peu moins qu'un nénuphar
// contour d'une feuille d'érable : 5 lobes larges terminés en pointe, petites dents, creux du pétiole en bas
float lobesE(float an){
  float k = .5 + .5 * cos(5. * (an - 1.5708));
  float r = (.6 + .4 * pow(k, .55)) * (.8 + .2 * sin(an)) + .045 * pow(k, 6.);
  r -= .22 * exp(-pow((an + 1.5708) / .3, 2.)) + .22 * exp(-pow((an - 4.7124) / .3, 2.));
  return r + .025 * cos(an * 30.);
}
vec3 jeuFeuilles(vec3 c, vec2 p, float fp){
  vec3 L = uAmb * .95 + uSunC * max(uSun.y, 0.) * .95;
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 6.5) continue;
    vec2 v = p - o.xy;
    float d = length(v), r = o.z;
    if (d > r * 1.5) continue;
    vec4 s = uJs[i];
    float ca = cos(s.z), sa = sin(s.z);
    vec2 l = vec2(ca * v.x + sa * v.y, -sa * v.x + ca * v.y);
    float an = atan(l.y, l.x), R = r * lobesE(an), aa = max(.012, fp * 1.5);
    float k = smoothstep(R, R - aa, d);
    // pétiole, vers le bas de la feuille
    float pet = smoothstep(.03 * r + aa, .015 * r, abs(l.x)) * smoothstep(-1.32 * r, -1.25 * r, l.y) * step(l.y, -.2 * r);
    float tch = s.y > 0. ? exp(-max(uT - s.y, 0.) * 2.5) * step(s.y, uT) : 0.;
    float hue = h21(o.xy * 1.7);
    vec3 col = hue < .45 ? mix(vec3(.62, .1, .05), vec3(.8, .27, .06), hue / .45) : mix(vec3(.83, .38, .07), vec3(.87, .62, .12), (hue - .45) / .55);
    col *= .85 + .25 * vn3(vec3(l * 5., o.x));
    // nervures : du centre vers la pointe de chaque lobe ; bords plus sombres
    float dl = abs(mod(an - 1.5708 + .6283, 1.2566) - .6283) * d;
    col = mix(col, col * 1.3 + vec3(.06, .05, 0.), smoothstep(.022 * r + aa * .5, 0., dl) * smoothstep(.05 * r, .2 * r, d) * .6);
    col = mix(col, col * .55 + vec3(.06, .03, .01), smoothstep(R * .75, R, d) * .5);
    col *= L * (1. + tch);
    col += uSunC * .2 * pow(max(dot(reflect(normalize(vec3(p.x, 0., p.y) - uCam), vec3(0., 1., 0.)), uSun), 0.), 25.) * k;
    c *= 1. - .16 * smoothstep(R * 1.14, R * .95, d) * (1. - k);
    c = mix(c, vec3(.35, .15, .06) * L, pet * (1. - k));
    c = mix(c, col, k);
    float halo = s.x > .5 && s.x < 1.5 ? smoothstep(R * 1.35, R, d) * step(R, d) * (.12 + .08 * sin(uT * 2.2)) : 0.;
    c += vec3(1., .85, .5) * (uAmb + uSunC * .4) * halo;
  }
  return c;
}
#endif
#if defined(OBJETS_JEU) && defined(JEU_FUMEROLLES)
// fumerolles (8) : de l'eau tiède monte en bouillonnant (anneaux, bulles, eau laiteuse) ; au-dessus, une colonne de
// vapeur qui se dissipe. Quand la pierre la traverse, le souffle la soulève (niveaux.js).
void jeuBulles(vec2 p, inout vec2 g, inout float ecume, inout float lait){
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 7.5 || o.w > 8.5) continue;
    vec2 v = p - o.xy;
    float d = length(v) + 1e-4, k = d / o.z;
    if (k > 3.) continue;
    g += v / d * .06 * exp(-k * 1.1) * sin(d * 8. - uT * 2.8);
    ecume += smoothstep(.72, .86, vn3(vec3(p * 8., uT * 2.2))) * exp(-k * k * .9) * .55;
    lait = max(lait, exp(-k * k * .4));
  }
}
// colonne de vapeur : densité au point du rayon le plus proche de l'axe de chaque fumerolle (rgba prémultiplié)
vec4 vapeur(vec3 ro, vec3 rd, float tmax){
  vec4 acc = vec4(0.);
  float dd = dot(rd.xz, rd.xz);
  if (dd < 1e-6) return acc;
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 7.5 || o.w > 8.5) continue;
    float t = dot(o.xy - ro.xz, rd.xz) / dd;
    if (t <= 0. || t > tmax) continue;
    vec3 q = ro + rd * t;
    float y = q.y;
    if (y < -.1 || y > 4.5) continue;
    float r = o.z * (.32 + .14 * y);
    vec2 v = q.xz - o.xy;
    float x = length(v);
    if (x > r * 2.2) continue;
    float n = vn3(vec3(v * 1.6 / (.4 + .25 * y), y * .9 - uT * .8)) * .6 + vn3(vec3(v * 3.4, y * 2. - uT * 1.5) + 4.) * .4;
    vec4 s = uJs[i];
    float tch = s.y > 0. ? exp(-max(uT - s.y, 0.) * 1.5) * step(s.y, uT) : 0.;
    float a = exp(-x * x / (r * r)) * exp(-y / 1.7) * smoothstep(4.5, 2.5, y) * smoothstep(-.05, .45, y) * smoothstep(.3, .68, n + .08) * (.85 + .4 * tch);
    // la caméra qui suit la pierre peut traverser la colonne : de près, la vapeur s'efface (pas d'écran tout blanc)
    a *= smoothstep(1.5, 7., t);
    float lueur = s.x > .5 && s.x < 1.5 ? .14 + .07 * sin(uT * 2.2) : 0.;
    vec3 col = vec3(.86, .87, .88) * (uAmb * 1.05 + uSunC * (.25 + .25 * n)) + vec3(1., .85, .5) * lueur * (uAmb + .3);
    a = clamp(a, 0., .92);
    acc.rgb += (1. - acc.a) * col * a;
    acc.a += (1. - acc.a) * a;
  }
  return acc;
}
#endif
#if defined(OBJETS_JEU) && defined(JEU_ILOTS)
// îlots de sable (9) : bancs allongés qui affleurent (o.z = rayon, angle = sens) ; distance au bord, en rayons
float ilotD(vec2 p, vec4 o, float an){
  vec2 v = p - o.xy;
  float ca = cos(an), sa = sin(an);
  vec2 l = vec2(ca * v.x + sa * v.y, -sa * v.x + ca * v.y) / vec2(1.35, .8);
  float d = length(l);
  vec2 u = l / max(d, 1e-4);
  return d / (o.z * (.9 + .12 * vn3(vec3(u * 1.5, o.x))));
}
#endif
#if defined(DECOR_GIVRE) || (defined(OBJETS_JEU) && defined(JEU_GLACE))
// glace posée sur l'eau : noire et transparente où elle est lisse (elle garde un reflet doux), blanche où la neige
// l'a saupoudrée, fêlures fines (adoucies au pixel) ; reflet du soleil étalé
vec3 glaceC(vec2 p, vec3 rd, float fp, float gr, vec3 rc, float nb){
  float n = vn3(vec3(p * .45, gr)), m = vn3(vec3(p * 2.3, gr + 3.));
  float neige = smoothstep(.36, .7, n * .7 + m * .4 + nb);
  vec3 L = uAmb * 1.05 + uSunC * max(uSun.y, 0.) * .9;
  vec3 col = mix(vec3(.04, .08, .11) + rc * .3, vec3(.86, .9, .96) * (.9 + .1 * m) * L, neige);
  float aa = max(fp * 2.5, .006);
  float f1 = abs(vn3(vec3(p * .7, gr + 7.)) - .5), f2 = abs(vn3(vec3(p * 1.9, gr + 9.)) - .5);
  float fe = (1. - smoothstep(0., aa * .7 + .004, f1)) * .7 + (1. - smoothstep(0., aa * 1.5 + .004, f2)) * .35 * smoothstep(.05, .01, fp);
  col = mix(col, vec3(.78, .86, .94) * L, fe * (1. - neige) * .5);
  col += uSunC * pow(max(dot(reflect(rd, vec3(0., 1., 0.)), uSun), 0.), 60.) * .45 * (1. - neige * .7);
  return col;
}
#endif
#if defined(OBJETS_JEU) && defined(JEU_GLACE)
// plaques de glace (10) : contour irrégulier autour du rayon o.z ; la pierre glisse loin dessus
float glaceK(vec2 p, vec4 o, float aa){
  vec2 v = p - o.xy;
  float d = length(v);
  if (d > o.z * 1.25) return 0.;
  vec2 u = v / max(d, 1e-4);
  float R = o.z * (.8 + .26 * vn3(vec3(u * 1.4, o.x)) + .08 * vn3(vec3(u * 4.5, o.y)));
  return smoothstep(R + aa, R - aa, d);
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
#ifdef DECOR_FJORD
  g *= .5;
#endif
#ifdef DECOR_PEINT
  g *= .6;
#endif
#ifdef DECOR_CRIQUE
  g = g * 1.15 + houle(p.xz) * att * smoothstep(.12, .02, fp);
#endif
  float ecume = 0.;
#ifdef DECOR_VOLCAN
  // houle d'une éruption : des crêtes parallèles arrivent du large vers la plage (mêmes crêtes que houle() de jeu.js)
  {
    float hI = smoothstep(.3, .8, uVolc.w) * smoothstep(3., 8., p.z) * smoothstep(60., 25., p.z);
    if (hI > 0.) {
      // crêtes irrégulières : plus ou moins hautes le long de la vague, jamais un motif régulier
      float ph = p.z * .55 + uT * 1.6 + .25 * sin(p.x * .21 + uT * .3),
        ampl = .35 + .65 * vn3(vec3(p.x * .09, p.z * .05, uT * .08));
      g += vec2(0., cos(ph)) * .14 * hI * ampl * att;
      ecume += smoothstep(.7, 1., sin(ph)) * .14 * hI * ampl * smoothstep(.05, .015, fp) * vn3(vec3(p.xz * .8, uT * .3));
    }
  }
#endif
#ifdef DECOR_RIVIERE
  // la rivière file vers la droite : bandes d'eau lisse et d'eau ridée, petites bulles d'écume emportées
  vec2 fq = vec2(p.x - uT * .45, p.z);
  float bande = vn3(vec3(fq.x * .035, fq.y * .5, 3.));
  g *= .5 + .8 * smoothstep(.3, .7, bande);
  ecume += smoothstep(.84, .93, vn3(vec3(fq * vec2(2.2, 4.5), 7.))) * smoothstep(.5, .7, bande) * smoothstep(.04, .012, fp) * .18;
#endif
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
#if defined(JEU_VAGUES) || defined(JEU_COURANT)
  jeuEaux(p.xz, g, ecume);
#endif
#endif
#if defined(OBJETS_JEU) && defined(JEU_FUMEROLLES)
  float lait = 0.;
  jeuBulles(p.xz, g, ecume, lait);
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
#if defined(OBJETS_JEU) && defined(JEU_FUMEROLLES)
  vec4 vpr = vapeur(ro, R, 1e9);
  rc = rc * (1. - vpr.a) + vpr.rgb;
#endif
  // corps de l'eau : le sol de la plage continue dessous (gravier, galets), puis le bleu profond au large
  vec3 corps = uDeep * (1. + uSunC * .25 * max(uSun.y, 0.));
#ifdef DECOR_FALAISES
  float sF = ombreFal(p, 0.);
  corps *= .8 + .2 * sF;
#endif
  float prof = niveau(p.xz) - pente(p.xz), bord = 0.;
#ifdef DECOR_LAGUNE
  // bancs de sable : l'eau est tantôt très claire, tantôt plus profonde
  float bn = vn3(vec3(p.xz * .03, 2.)) * .65 + vn3(vec3(p.xz * .09, 5.)) * .35;
  prof = min(prof, mix(1.1, prof, smoothstep(.55, .72, bn)));
#endif
#if defined(OBJETS_JEU) && defined(JEU_ILOTS)
  float ilN = 9.;
  vec4 ilO = vec4(0.), ilS = vec4(0.);
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 8.5 || o.w > 9.5) continue;
    float dn = ilotD(p.xz, o, uJs[i].z);
    if (dn < ilN) { ilN = dn; ilO = o; ilS = uJs[i]; }
  }
  // haut-fond clair autour de l'îlot
  prof = min(prof, mix(.03, prof, smoothstep(.95, 2.6, ilN)));
#endif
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
#ifdef DECOR_FALAISES
    fc *= .45 + .55 * sF;
#endif
    vec3 tr = exp(-(prof + ch) * uAbs);
    corps = fc * tr + corps * (1. - tr);
  }
  corps *= 1. - .45 * sous;
#if defined(OBJETS_JEU) && defined(JEU_FUMEROLLES)
  corps = mix(corps, vec3(.3, .46, .42) * (uAmb * .9 + uSunC * max(uSun.y, 0.) * .6), lait * .55);
#endif
  vec3 c = mix(corps, rc, F);
  float s = max(dot(R, uSun), 0.);
  float vis = smoothstep(-.02, .04, uSun.y);
#ifdef DECOR_FALAISES
  vis *= sF;
#endif
  float pa = pow(s, 2400.) * 42. * smoothstep(.55, .8, n2.a * n1.a * 2.);
  c += uSunC * (pa + pow(s, 900.) * 6. + pow(s, 160.) * .35 + pow(s, 20.) * .025) * vis * mix(1., .45, uAstre);
#ifdef DECOR_GIVRE
  {
    // le lac est pris par la glace au loin ; l'eau libre devant toi ; une frange de glace contre la plage
    float Dg = rivLoin(atan(p.x, p.z)), Lg = length(p.xz), aa = max(fp * 3., .02);
    float ag = atan(p.x, p.z), lim = Dg - 118. + 14. * sin(ag * 3.1 + 1.) + 7. * sin(ag * 7.3 + 2.) + 1.5 * (vn3(vec3(p.xz * .3, 22.)) - .5);
    float gk = smoothstep(lim - aa * 3., lim + aa * 3., Lg);
    float lim2 = -1.1 - 1.6 * vn3(vec3(p.x * .15, 0., 23.));
    gk = max(gk, smoothstep(lim2 - aa, lim2 + aa, rive(p.x) - p.z));
    if (gk > 0.) c = mix(c, glaceC(p.xz, rd, fp, 1., rc, .22), gk);
  }
#endif
#if defined(OBJETS_JEU) && defined(JEU_GLACE)
  for (int i = 0; i < 12; i++) {
    if (float(i) >= uNJo) break;
    vec4 o = uJo[i];
    if (o.w < 9.5) continue;
    float aa = max(fp * 2., .01), k = glaceK(p.xz, o, aa);
    vec4 sj = uJs[i];
    float d = length(p.xz - o.xy);
    if (d > o.z * 1.6) continue;
    // ombre claire de la plaque dans l'eau autour, bord un peu épais et lumineux
    float bordG = k * (1. - glaceK(p.xz, o * vec4(1., 1., .94, 1.), aa));
    vec3 gc = glaceC(p.xz, rd, fp, o.x * 3.1, rc, .08);
    gc = mix(gc, vec3(.84, .91, .98) * (uAmb + uSunC * .6), bordG * .35);
    float tch = sj.y > 0. ? exp(-max(uT - sj.y, 0.) * 2.) * step(sj.y, uT) : 0.;
    c = mix(c, gc * (1. + tch * .4), k);
    float halo = sj.x > .5 && sj.x < 1.5 ? smoothstep(o.z * 1.3, o.z * 1.02, d) * (1. - k) * (.06 + .04 * sin(uT * 2.2)) : 0.;
    c += vec3(1., .85, .5) * (uAmb + uSunC * .4) * halo;
  }
#endif
#if defined(OBJETS_JEU) && defined(JEU_ILOTS)
  if (ilN < 1.2) {
    float aa = max(fp * 2., .01) / max(ilO.z, .5);
    float k = smoothstep(1. + aa, 1. - aa, ilN);
    vec2 v = p.xz - ilO.xy;
    vec3 Nn = normalize(vec3(v.x * .1 / ilO.z, 1., v.y * .1 / ilO.z));
    float m = vn3(vec3(p.xz * 3., 7.)), n2 = vn3(vec3(p.xz * .8, 8.));
    float mo = smoothstep(.55, .95, ilN + (n2 - .5) * .15);
    vec3 sab = mix(vec3(.95, .92, .84), vec3(1., .98, .92), m) * (.9 + .1 * n2);
    sab = mix(sab, vec3(.72, .68, .58), mo * .6);
    // débris de corail et coquillages, seulement de près
    sab = mix(sab, vec3(.86, .72, .64), smoothstep(.86, .93, vn3(vec3(p.xz * 14., 9.))) * (1. - mo) * smoothstep(.02, .006, fp) * .6);
    vec3 sc = sab * (uAmb * (.55 + .45 * Nn.y) + uSunC * max(dot(Nn, uSun), 0.));
    sc += uSunC * pow(max(dot(reflect(rd, Nn), uSun), 0.), 40.) * .45 * mo;
    float ec = exp(-pow((ilN - 1. - .045 * sin(uT * 1.3 + ilO.x)) * 9., 2.)) * (.5 + .5 * vn3(vec3(p.xz * 4., uT * .6)));
    c = mix(c, sc, k);
    c = mix(c, vec3(.95, .97, .98) * (uAmb + uSunC * .5), ec * .5);
    float tch = ilS.y > 0. ? exp(-max(uT - ilS.y, 0.) * 2.) * step(ilS.y, uT) : 0.;
    float halo = ilS.x > .5 && ilS.x < 1.5 ? smoothstep(1.35, 1.02, ilN) * step(1., ilN) * (.12 + .08 * sin(uT * 2.2)) : 0.;
    c += vec3(1., .85, .5) * (uAmb + uSunC * .4) * (halo + tch * .2 * k);
  }
#endif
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
#ifdef DECOR_PEINT
  // ombre portée par la rive d'en face (les arbres) sur l'eau, fondue
  float rl = rivLoin(atan(p.x, p.z));
#ifdef DECOR_AUTOMNE
  c *= 1. - .3 * smoothstep(rl - 16., rl - 1., length(p.xz));
#else
  c *= 1. - OMBRE_RIVE.x * smoothstep(rl - OMBRE_RIVE.y, rl - 1., length(p.xz));
#endif
#endif
#ifdef FEUILLES_DECO
  vec4 fd = feuillesEau(p.xz, fp);
  if (fd.a > 0.) c = mix(c, fd.rgb * (uAmb * .95 + uSunC * max(uSun.y, 0.) * .9), fd.a);
#endif
#ifdef OBJETS_JEU
  c = jeuPlat(c, p.xz, fp);
#ifdef JEU_FEUILLES
  c = jeuFeuilles(c, p.xz, fp);
#endif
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
#ifdef FEUILLES_DECO
  vec4 fs = feuillesSol(p.xz, fp);
  col = mix(col, fs.rgb, fs.a * smoothstep(.2, .6, hb));
#endif
  N = normalize(mix(N, vec3(0., 1., 0.), hb * .6));
  // mouillé près de l'eau (selon la hauteur au-dessus du niveau qui bouge), film d'eau tout au bord
  float au = h0 - niveau(p.xz);
  float mouil = smoothstep(.055, .004, au) * (1. - hb);
  float film = smoothstep(.007, .0, au) * (1. - hb);
  col = mix(col, col * col * 1.6, mouil * .35) * (1. - .42 * mouil);
  // ombres : creux entre les galets, petites ombres des galets, cabane et ponton, la pierre
  float ao = mix(mix(mix(.4, 1., smoothstep(.0, .5, gb.a)), .85, loin), .8 + .2 * b1, hb);
  float sh = ombreObj(p);
#ifdef DECOR_FALAISES
  sh *= ombreFal(p, 0.);
#endif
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
#ifdef DECOR_RIVIERE
  // rivière : rides étirées dans le sens du courant et emportées vers la droite
  vec4 n1 = texture2D(uNorm, hp.xz * vec2(.06, .1) - uT * vec2(.027, -.003));
  vec4 n2 = texture2D(uNorm, hp.xz * vec2(.2, .33) - uT * vec2(.1, .008));
#else
  vec4 n1 = texture2D(uNorm, hp.xz * .085 + uT * vec2(.012, .018));
  vec4 n2 = texture2D(uNorm, hp.xz * .29 + uT * vec2(-.024, .014));
#endif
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
#if defined(DECOR_PEINT) && !defined(DECOR_AUTOMNE)
  // décor peint : calculé pour tous les pixels, sinon les dérivées des textures se perdent au bord de l'eau (mipmap
  // le plus flou, liseré clair)
  vec3 fondC = fond(ro, rd);
#endif
  if (tp < 3000. && length(hp.xz) < rivLoin(atan(hp.x, hp.z))) {
    tmin = tp; k = 1.;
    if (tp < 12. && hp.z < rive(hp.x) + 1. && hp.z > -60.) {
      float tb = marcheBerge(ro, rd, tp);
      if (tb > 0.) { tmin = tb; sol = true; }
    }
  }
#ifdef DECOR_FALAISES
  float fC;
  float tF = falT(ro, rd, fC);
  if (tF > 0. && tF < tmin) { tmin = tF; k = 0.; sol = false; }
  gFalT = tF; gFalC = fC;
#endif
  if (ho && to < tmin) { tmin = to; k = 2.; }
#ifdef OBJETS_JEU
  if (tj > 0. && tj < tmin) { tmin = tj; k = 4.; }
#endif
  if (ts > 0. && ts < tmin) { tmin = ts; k = 3.; }
#ifdef DECOR_FALAISES
  gFalOn = k < .5;
#endif
#if defined(DECOR_PEINT) && !defined(DECOR_AUTOMNE)
  if (k < .5) col = fondC;
#else
  if (k < .5) col = fond(ro, rd);
#endif
  else if (k < 1.5) {
    if (sol) col = berge(ro + rd * tmin, rd, tmin, n1, n2);
    else if (hp.z < rive(hp.x) - .3 && hp.z > -60.) col = berge(hp, rd, tp, n1, n2);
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
#if defined(OBJETS_JEU) && defined(JEU_FUMEROLLES)
  vec4 vp = vapeur(ro, rd, tmin);
  col = col * (1. - vp.a) + vp.rgb;
#endif
#ifdef BRUME
  // brume légère qui traîne au ras de l'eau
  col = mix(col, uFog * 1.04 + uAmb * .12, clamp(uBrume * exp(-abs(rd.y) * 16.) * (1. - exp(-tmin * .03)), 0., .8));
#endif
  col *= uExpo;
  col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14);
  col = mix(vec3(dot(col, vec3(.299, .587, .114))), col, 1.18);
  vec2 vg = gl_FragCoord.xy / uRes - .5;
  col *= 1. - dot(vg, vg) * .35;
#ifdef DECOR_PEINT
  // retouche douce : vignette très légère, couleurs un peu chaudes, grain très fin
  col /= 1. - dot(vg, vg) * .35;
#ifdef DECOR_AUTOMNE
  col *= (1. - dot(vg, vg) * .14) * vec3(1.03, 1., .95);
#else
  col *= (1. - dot(vg, vg) * .14) * RETOUCHE;
#endif
  col += (h21(gl_FragCoord.xy + fract(uT * 7.) * 91.) - .5) * .012;
#endif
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
#ifdef FLOCONS
  if (vA < -3.5) {
    // flocon : disque doux, plus flou de près
    float r = dot(q, q);
    if (r > 1.) discard;
    gl_FragColor = vec4(vec3(.95, .97, 1.) * (uAmb * 1.15 + uSunC * .45), (-vA - 4.) * smoothstep(1., .15, r));
    return;
  }
#endif
  if (vA < -1.5) {
    // feuille qui tombe en tournoyant (vA = -2 - teinte : 0 rouge … 1 jaune), elle se retourne en tombant
    float h = -vA - 2., a = uT * (1.6 + 2.4 * h) + h * 40.;
    vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    r.y /= max(.22, abs(cos(uT * (2.6 + 2. * h) + h * 9.)));
    float an = atan(r.y, r.x), d = length(r);
    if (d > .85 * (.45 + .55 * pow(.5 + .5 * cos(5. * (an - 1.5708)), 1.5))) discard;
    vec3 c = h < .5 ? mix(vec3(.6, .1, .05), vec3(.85, .38, .07), h * 2.) : mix(vec3(.85, .38, .07), vec3(.88, .66, .14), h * 2. - 1.);
    gl_FragColor = vec4(c * (uAmb + uSunC * .7), .95);
    return;
  }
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

  // ---------- pierres de l'Empilement : une passe à part, posée sur l'image du lac ----------
  // Chaque pixel du cadre des pierres (scissor) cherche la pierre la plus proche (sphère englobante, puis marche dans
  // le champ de distance de sa forme, comme la pierre en main), l'éclaire (soleil, ciel, ombres des autres pierres,
  // creux aux contacts) ; ailleurs, il assombrit le sol : ombre portée des pierres et ombre de contact sous elles.
  // Le sol suit la pente de la berge du lieu (mêmes formules que pente() du lac) : la partie enterrée d'une pierre
  // est cachée. Même retouche finale que le lac (exposition, courbe, saturation, vignette).
  // uE : 8 vec4 par pierre : [pos, graine], [quaternion local → monde], [demi-axes, opacité], A, B, C (aspect),
  // [couleur, mouillé], [couleur 2, lueur].
  const FSE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform vec3 uCam;
uniform mat3 uCamM;
uniform float uTan;
uniform vec3 uSun, uSunC, uZen, uHor, uAmb;
uniform float uNuit, uAstre, uExpo, uNE;
uniform vec4 uRv1, uRv2, uRv3, uPente;
uniform vec4 uRet;
uniform vec4 uE[NE * 8];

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
float rive(float x){ float c = (x - uRv3.y) / uRv3.z; return uRv1.x + uRv1.y * sin(x * uRv1.z + uRv1.w) + uRv2.x * sin(x * uRv2.y + uRv2.z) + uRv2.w * x * x + uRv3.x * exp(-c * c); }
float sol(vec2 q){ float s = rive(q.x) - q.y; return s > 0. ? min(s, uPente.y) * uPente.x : s * uPente.z - s * s * uPente.w; }
vec3 qrot(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

// forme d'une pierre (même calcul que pContour / pSdf du lac, avec les données de la pierre)
float eCont(vec2 p, vec4 A, float g){
  if (A.x < .01) return 1.;
  float N = max(A.y, 3.), sec = 6.2832 / N, th = atan(p.y, p.x) + 3.1416 + g;
  float k = floor(th / sec), f = th - k * sec - sec * .5;
  float rp = cos(sec * .5) / cos(f) * (.84 + .26 * h21(vec2(mod(k, N), g)));
  return mix(1., min(rp, 1.15), A.x);
}
float eSdf(vec3 q, vec3 r, vec4 A, vec4 B, float g){
  vec2 pn = q.xz / r.xz;
  float rr = length(pn), c = eCont(pn, A, g), rn = min(rr / c, 1.);
  float dxz = (rr - c) * min(r.x, r.z);
  float ty = r.y * mix(sqrt(max(0., 1. - rn * rn)), 1. - .5 * smoothstep(.6, 1., rn), A.z);
  float d = max(dxz, abs(q.y) - ty);
  if (A.w > 0.) d -= A.w * r.y * .5 * (vn3(q / r.x * 2.3 + g) - .5);
  if (B.x > 0.) for (int i = 0; i < 5; i++) {
    vec3 nn = normalize(h24(vec2(float(i), g)).xyz - .5);
    d = max(d, (dot(q / r, nn) - .72) * r.y * 1.3 * B.x + d * (1. - B.x));
  }
  return d;
}
// rayon (local) contre une pierre : distance, normale locale
float eMarche(vec3 o, vec3 dd, vec3 r, vec4 A, vec4 B, float g, out vec3 nl){
  nl = vec3(0., 1., 0.);
  vec3 R1 = r * 1.18, oo = o / R1, d1 = dd / R1;
  float a = dot(d1, d1), b = dot(oo, d1), c = dot(oo, oo) - 1., h = b * b - a * c;
  if (h < 0.) return -1.;
  float sq = sqrt(h), t = max((-b - sq) / a, 0.), t1 = (-b + sq) / a;
  if (t1 < 0.) return -1.;
  float ep = r.y * .02;
  bool tr = false;
  vec3 p;
  for (int i = 0; i < 40; i++) {
    p = o + dd * t;
    float ds = eSdf(p, r, A, B, g);
    if (ds < ep) { tr = true; break; }
    t += max(ds * .85, ep * .5);
    if (t > t1) break;
  }
  if (!tr) return -1.;
  vec2 e = vec2(r.y * .08, 0.);
  nl = normalize(vec3(eSdf(p + e.xyy, r, A, B, g) - eSdf(p - e.xyy, r, A, B, g), eSdf(p + e.yxy, r, A, B, g) - eSdf(p - e.yxy, r, A, B, g), eSdf(p + e.yyx, r, A, B, g) - eSdf(p - e.yyx, r, A, B, g)));
  return t;
}
// ombre douce d'une pierre sur un rayon p → L (1 = au soleil), d'après son ellipsoïde
float eOmb(vec3 p, vec3 L, vec4 e0, vec4 e1, vec4 e2){
  vec4 qi = vec4(-e1.xyz, e1.w);
  vec3 r = e2.xyz * vec3(.95, .9, .95), o = qrot(qi, p - e0.xyz) / r, d = qrot(qi, L) / r;
  float t = -dot(o, d) / dot(d, d);
  if (t < 0.) return 1.;
  return mix(1., smoothstep(.55, 1.1, length(o + d * t)), e2.w);
}
vec3 ciel(vec3 d){
  float e = max(d.y, 0.);
  vec3 c = mix(uHor, uZen, pow(smoothstep(0., .42, e), .55));
  float s = max(dot(d, uSun), 0.);
  c += uSunC * (pow(s, 5.) * .16 + pow(s, 48.) * .3) * (.35 + .65 * (1. - uNuit)) * step(-.15, uSun.y);
  return c;
}
vec3 eCoul(vec3 q, vec3 n, vec3 rd, vec4 e1, vec4 A, vec4 B, vec4 C, vec4 K, vec4 K2, float g, float ombre, float ao){
  vec3 s = q * 2.2 + g;
  float g1 = vn3(s * 1.6), g2 = vn3(s * 6.5 + 3.1), g3 = vn3(s * 15. + 7.7);
  vec3 alb = K.rgb * (.72 + .5 * g1);
  alb = mix(alb, alb * .55, smoothstep(.6, .76, g2) * .6);
  alb = mix(alb, vec3(.92, .88, .78), smoothstep(.74, .86, g3) * .55 * (1. - B.y) * (1. - B.z) * (1. - C.x));
  alb = mix(alb, alb * .6, smoothstep(.62, .7, g3) * (1. - smoothstep(.7, .78, g3)) * .5);
  if (B.y > 0.) {
    float gr = vn3(q * 26. + g), gb = vn3(q * 21. + 13.), gp = vn3(q * 15. + 7.);
    alb = mix(alb, vec3(.06, .06, .07), smoothstep(.7, .76, gr) * B.y);
    alb = mix(alb, vec3(.88, .86, .82), smoothstep(.72, .78, gb) * B.y);
    alb = mix(alb, K2.rgb, smoothstep(.5, .58, gp) * B.y * .8);
  }
  if (B.z > 0.) {
    float x = A.z > .6 ? q.y * 30. : dot(q, vec3(.8, .35, .5)) * 11.;
    alb = mix(alb, K2.rgb, smoothstep(.2, .9, sin(x + (vn3(s * 2.) - .5) * 5.)) * B.z * .6);
  }
  float pore = B.w > 0. ? smoothstep(.7, .78, vn3(q * 24. + g)) * B.w : 0.;
  alb *= 1. - .65 * pore;
  float mo = C.y > 0. ? smoothstep(.0, .5, q.y) * smoothstep(.5, .64, vn3(s * 2.6 + 5.)) * C.y : 0.;
  alb = mix(alb, mix(vec3(.17, .3, .08), vec3(.32, .44, .14), vn3(s * 9.)), mo);
  alb *= mix(1., .58, K.w);
  float br = max(C.x, K.w);
  vec3 bump = vec3(vn3(s * 7.) - .5, 0., vn3(s * 7. + 9.) - .5);
  n = normalize(n + qrot(e1, bump) * .18 * (1. - C.x * .8) * (1. + mo + pore));
  float l = max(dot(n, uSun), 0.) * ombre;
  vec3 diff = uSunC * l * 1.05 + uAmb * (.55 + .45 * n.y) * ao;
  vec3 r = reflect(rd, n);
  float sp = pow(max(dot(r, uSun), 0.), mix(10., 110., br)) * mix(.06, 1.6, br) * (1. - mo) * ombre;
  float fr = pow(1. - max(dot(-rd, n), 0.), 4.) * mix(.04, .45, br) * (1. - mo) * ao;
  vec3 c = alb * diff + uSunC * sp + ciel(r) * fr;
  c += K2.rgb * C.z * (uSunC * .35 * pow(max(dot(rd, uSun), 0.), 3.) + uAmb * .25);
  c += C.w * .16 * (.5 + .5 * cos(6.2832 * (dot(n, -rd) * 1.6 + vec3(.55, .7, .9)))) * smoothstep(.55, .75, g2) * (uAmb + uSunC * .6);
  // lueur douce (pierre que l'on vient de poser)
  c += vec3(1., .93, .78) * K2.w * (.25 + .35 * pow(1. - max(dot(-rd, n), 0.), 2.)) * (uAmb + uSunC * .3);
  return c;
}
vec3 retouche(vec3 col){
  col *= uExpo;
  col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14);
  col = mix(vec3(dot(col, vec3(.299, .587, .114))), col, 1.18);
  vec2 vg = gl_FragCoord.xy / uRes - .5;
  col *= 1. - dot(vg, vg) * .35;
  if (uRet.x > .5) col = col / (1. - dot(vg, vg) * .35) * (1. - dot(vg, vg) * .14) * uRet.yzw;
  return clamp(col, 0., 1.);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
  vec3 ro = uCam, rd = normalize(uCamM * vec3(uv * uTan, 1.));
  vec3 L = normalize(uSun);
  float best = 1e9, bi = -1.;
  vec4 b0, b1, b2, bA, bB, bC, bK, bK2;
  vec3 bq, bn;
  for (int i = 0; i < NE; i++) {
    if (float(i) >= uNE) break;
    vec4 e0 = uE[i * 8], e2 = uE[i * 8 + 2];
    if (e2.w < .01) continue;
    vec3 oc = ro - e0.xyz;
    float R = max(e2.x, max(e2.y, e2.z)) * 1.25, b = dot(oc, rd), h = b * b - dot(oc, oc) + R * R;
    if (h < 0. || -b - sqrt(h) > best) continue;
    vec4 e1 = uE[i * 8 + 1], qi = vec4(-e1.xyz, e1.w);
    vec4 A = uE[i * 8 + 3], B = uE[i * 8 + 4];
    vec3 o = qrot(qi, oc), d = qrot(qi, rd), nl;
    float t = eMarche(o, d, e2.xyz, A, B, e0.w, nl);
    if (t < 0. || t >= best) continue;
    vec3 wp = ro + rd * t;
    // la partie sous le sol est cachée par la berge
    if (wp.y < sol(wp.xz) - .004) continue;
    best = t; bi = float(i);
    b0 = e0; b1 = e1; b2 = e2; bA = A; bB = B; bC = uE[i * 8 + 5]; bK = uE[i * 8 + 6]; bK2 = uE[i * 8 + 7];
    bq = (o + d * t) / e2.xyz; bn = normalize(qrot(e1, nl));
  }
  if (bi >= 0.) {
    vec3 p = ro + rd * best;
    // ombres des autres pierres, creux aux contacts (pierres et sol)
    float om = 1., ao = .55 + .45 * smoothstep(.0, .035, p.y - sol(p.xz));
    for (int i = 0; i < NE; i++) {
      if (float(i) >= uNE) break;
      if (float(i) == bi) continue;
      vec4 e0 = uE[i * 8], e1 = uE[i * 8 + 1], e2 = uE[i * 8 + 2];
      if (e2.w < .01) continue;
      if (uSun.y > .03) om = min(om, eOmb(p + bn * .004, L, e0, e1, e2));
      vec3 lo = qrot(vec4(-e1.xyz, e1.w), p - e0.xyz) / e2.xyz;
      float dm = (length(lo) - 1.) * min(e2.x, min(e2.y, e2.z));
      ao *= mix(1., .5 + .5 * smoothstep(.0, .022, dm), e2.w);
    }
    om = mix(1., om, smoothstep(.03, .12, uSun.y));
    vec3 c = eCoul(bq, bn, rd, b1, bA, bB, bC, bK, bK2, b0.w, om, ao);
    gl_FragColor = vec4(retouche(c) * b2.w, b2.w);
    return;
  }
  // pas de pierre : le sol, assombri par leurs ombres
  if (rd.y > -.01) discard;
  float t = (ro.y - sol(ro.xz)) / -rd.y;
  for (int k = 0; k < 3; k++) { vec3 g = ro + rd * t; t = (ro.y - sol(g.xz)) / -rd.y; }
  vec3 g = ro + rd * t;
  float om = 1., ao = 1.;
  for (int i = 0; i < NE; i++) {
    if (float(i) >= uNE) break;
    vec4 e0 = uE[i * 8], e1 = uE[i * 8 + 1], e2 = uE[i * 8 + 2];
    if (e2.w < .01) continue;
    // une ombre portée de très loin (haut d'une grande pile, soleil bas) s'efface : OMB_L dans carreaux()
    if (uSun.y > .03) om = min(om, mix(eOmb(g, L, e0, e1, e2), 1., smoothstep(6., 9., distance(g, e0.xyz))));
    vec3 lo = qrot(vec4(-e1.xyz, e1.w), g - e0.xyz) / (e2.xyz * vec3(1.3, 1.6, 1.3));
    float bas = smoothstep(.06, .0, e0.y - e2.y - sol(e0.xz));
    ao *= mix(1., mix(.45, 1., smoothstep(.7, 1.25, length(lo))), bas * e2.w);
  }
  float a = (1. - om) * .44 * smoothstep(.03, .12, uSun.y) + (1. - ao) * .7;
  if (a < .004) discard;
  gl_FragColor = vec4(0., 0., 0., clamp(a, 0., .8));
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
    for (let i = 0; i < o.length; i++) ((mn = Math.min(mn, o[i])), (mx = Math.max(mx, o[i])));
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
  const PLAGES = {
    gravier: "GRAVIER",
    herbe: "HERBE",
    rochers: "ROCHERS",
    sable: "SABLE",
    "sable-noir": "SABLE",
    neige: "NEIGE",
  };
  // objets des niveaux propres à certains lieux (types du shader : 5 vaguelettes, 6 courant, 7 grande feuille)
  // (8 fumerolle, 9 îlot de sable, 10 plaque de glace)
  const OBJ_DEF = {
    vague: "JEU_VAGUES",
    courant: "JEU_COURANT",
    feuille: "JEU_FEUILLES",
    fumerolle: "JEU_FUMEROLLES",
    ilot: "JEU_ILOTS",
    glace: "JEU_GLACE",
  };
  function defines(L, obj, peint) {
    const el = L.elements || [],
      d = ["#define DECOR_" + L.decor.toUpperCase(), "#define PLAGE_" + (PLAGES[L.plage] || "GRAVIER")];
    (el.includes("ponton") || el.includes("cabane")) && d.push("#define OBJ_ZENI");
    el.includes("nenuphars") && d.push("#define NENU_DECO");
    (L.meteo === "brume" || (L.lumiere && L.lumiere.brume)) && d.push("#define BRUME");
    (L.decor === "crique" || L.decor === "fjord") && d.push("#define DECOR_FALAISES");
    el.includes("feuilles-sur-l-eau") && d.push("#define FEUILLES_DECO");
    L.plage === "sable-noir" && d.push("#define SABLE_NOIR");
    L.sable === "blanc" && d.push("#define SABLE_BLANC");
    peint && d.push("#define DECOR_PEINT");
    obj && d.push("#define OBJETS_JEU");
    if (obj) {
      const o = (L.objets || []).filter((k) => OBJ_DEF[k]);
      o.forEach((k) => d.push("#define " + OBJ_DEF[k]));
      o.length && d.push("#define JEU_NOUVEAUX");
    }
    return d.join("\n") + "\n";
  }

  function creer(cv, oc) {
    const opt = {
      antialias: !1,
      alpha: !1,
      depth: !1,
      stencil: !1,
      premultipliedAlpha: !1,
      powerPreference: "high-performance",
    };
    const gl =
      cv.getContext("webgl2", opt) || cv.getContext("webgl", opt) || cv.getContext("experimental-webgl", opt);
    const R = { ok: !1, gl };
    if (!gl) return R;
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || "shader");
      return o;
    };
    // compilation en deux temps : lancer (sans attendre le pilote), puis finir (vérifier, lire les uniformes)
    const PAR = gl.getExtension("KHR_parallel_shader_compile");
    // En WebGL 2, les shaders sont compilés en GLSL 3 (même calcul, mêmes pixels) : sous Windows, le pilote Direct3D
    // déroule entièrement les boucles qui lisent une texture (dérivées) ou dont la longueur est fixe, ce qui peut
    // prendre des dizaines de secondes. Ici : bruit lu avec textureLod (sans dérivées ; il n'a pas de mipmaps),
    // boucles des objets de longueur uNJo (non déroulables).
    const ES3 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
    const es3 = (src, frag) => {
      let s = src
        .replace(/\battribute\b/g, "in")
        .replace(/\bvarying\b/g, frag ? "in" : "out")
        .replace(
          /for \(int i = 0; i < 12; i\+\+\) \{\s*if \(float\(i\) >= uNJo\) break;/g,
          "for (int i = 0; i < int(uNJo); i++) {",
        );
      // texture2D(uBruit, …) → textureLod(uBruit, …, 0.) (parenthèses équilibrées), les autres → texture(…)
      let o = "",
        i = 0;
      for (;;) {
        const j = s.indexOf("texture2D(", i);
        if (j < 0) break;
        o += s.slice(i, j);
        let k = j + 10,
          n = 1;
        while (n && k < s.length) (s[k] === "(" ? n++ : s[k] === ")" ? n-- : 0, k++);
        const arg = s.slice(j + 10, k - 1);
        o += /^\s*uBruit\s*,/.test(arg) ? "textureLod(" + arg + ", 0.)" : "texture(" + arg + ")";
        i = k;
      }
      s = o + s.slice(i);
      if (frag) {
        s = s.replace(/\bgl_FragColor\b/g, "oC");
        const a = s.indexOf("\nuniform "),
          b = s.indexOf("precision mediump float;");
        const at = a >= 0 ? a : b + "precision mediump float;".length;
        s = s.slice(0, at) + "\nout vec4 oC;" + s.slice(at);
      }
      // boucles de 4 tours ou plus : borne lue dans un uniforme toujours nul (uZ), pour que le pilote ne les déroule
      // pas (sur téléphone, le dérouler multipliait la taille du programme et figeait le navigateur à l'ouverture)
      s = s.replace(/for \((int (\w+) = (-?\d+); \2 (<=?) )(\d+);/g, (m, a, v, d, op, b) =>
        +b - +d + (op === "<=" ? 1 : 0) >= 4 ? "for (" + a + "(" + b + " + uZ);" : m,
      );
      return "#version 300 es\n" + (/\buZ\b/.test(s) ? "uniform int uZ;\n" : "") + s;
    };
    R.tempsCompil = {};
    const lancerProg = (v, f) => {
      if (ES3) ((v = es3(v, 0)), (f = es3(f, 1)));
      const p = gl.createProgram(),
        a = gl.createShader(gl.VERTEX_SHADER),
        b = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(a, v);
      gl.compileShader(a);
      gl.shaderSource(b, f);
      gl.compileShader(b);
      gl.attachShader(p, a);
      gl.attachShader(p, b);
      gl.linkProgram(p);
      return { p, a, b, pret: () => !PAR || gl.getProgramParameter(p, PAR.COMPLETION_STATUS_KHR) };
    };
    const finirProg = (q) => {
      const p = q.p,
        t0 = performance.now();
      const lie = gl.getProgramParameter(p, gl.LINK_STATUS);
      R.tempsCompil[Object.keys(R.tempsCompil).length] = Math.round(performance.now() - t0);
      if (!lie) {
        if (!gl.getShaderParameter(q.b, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(q.b) || "shader");
        if (!gl.getShaderParameter(q.a, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(q.a) || "shader");
        throw new Error(gl.getProgramInfoLog(p) || "link");
      }
      const u = {},
        n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(p, i),
          k = a.name.replace(/\[0\]$/, "");
        u[k] = gl.getUniformLocation(p, a.name);
      }
      return { p, u };
    };
    const prog = (v, f) => finirProg(lancerProg(v, f));
    let P,
      Q,
      LIEU = null,
      Q0 = null, // gouttes (tous les lieux)
      QN = null; // gouttes + flocons (météo « neige »)
    const PROGS = {};
    // décor peint (peinture.js) : 4 textures (nuages, montagnes, collines, arbres), unités 2 à 5
    const TX = [];
    let PEINT = null, // couches chargées dans les textures
      PEINTL = null; // couches du lieu affiché (null = décor calculé)
    // une couche dans sa texture (unité 2 + i)
    function chargerCouche(c, i) {
      {
        TX[i] = TX[i] || gl.createTexture();
        gl.activeTexture(gl.TEXTURE2 + i);
        gl.bindTexture(gl.TEXTURE_2D, TX[i]);
        if (c.data)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, c.w, c.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, c.data); // déjà prémultipliés
        else {
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.cv);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1);
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      gl.activeTexture(gl.TEXTURE0);
    }
    function charger(pe) {
      pe.couches.forEach(chargerCouche);
      PEINT = pe;
    }
    // envoi progressif (une couche par image, derrière le fondu) d'un décor préparé par le worker
    R.envoyer = (L, graine) => {
      const pe = L.peint ? PRETS[clePeinte(L, graine)] : null;
      if (!pe || pe === PEINT) return Promise.resolve();
      PEINT = null;
      let i = 0;
      return new Promise((res) => {
        const pas = () => {
          if (i < pe.couches.length) (chargerCouche(pe.couches[i], i), i++, requestAnimationFrame(pas));
          else ((PEINT = pe), res());
        };
        requestAnimationFrame(pas);
      });
    };
    // programme du lieu (compilé une fois puis gardé) ; obj = avec les objets des niveaux ; graine = décor peint
    // ---------- préparation sans bloquer : peinture dans un worker, compilation en parallèle ----------
    const PRETS = {}; // décors peints par le worker : clé lieu:graine
    let WK = null,
      wkN = 0;
    const wkAttente = {};
    function worker() {
      if (WK !== null) return WK;
      try {
        if (typeof OffscreenCanvas === "undefined" || typeof window.RC_PEINTURE !== "function") throw 0;
        const src =
          '"use strict";const RCP=(' +
          RC_PEINTURE.toString() +
          ')();onmessage=(e)=>{const{id,L,graine}=e.data;try{const r=RCP.peindre(L,graine),T=[],couches=r.couches.map((c)=>{const w=c.cv.width,h=c.cv.height,d=c.cv.getContext("2d").getImageData(0,0,w,h).data;for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;d[i]=Math.round(d[i]*a);d[i+1]=Math.round(d[i+1]*a);d[i+2]=Math.round(d[i+2]*a);}T.push(d.buffer);return{w,h,data:d,D:c.D,hmin:c.hmin,hmax:c.hmax,sommet:c.sommet};});postMessage({id,A:r.A,couches},T);}catch(x){postMessage({id,err:String(x&&x.message||x)});}};';
        const u = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
        WK = new Worker(u);
        WK.onmessage = (e) => {
          const f = wkAttente[e.data.id];
          delete wkAttente[e.data.id];
          f && f(e.data.err ? null : e.data);
        };
        WK.onerror = () => {
          for (const k in wkAttente) (wkAttente[k](null), delete wkAttente[k]);
          WK = !1;
        };
      } catch (e) {
        WK = !1;
      }
      return WK;
    }
    const clePeinte = (L, graine) => L.id + ":" + (graine == null ? L.id * 1000 : graine);
    function peindreAsync(L, graine) {
      const k = clePeinte(L, graine);
      if (PRETS[k] || (PEINT && PEINT.cle === k)) return Promise.resolve(!0);
      const w = worker();
      if (!w) return Promise.resolve(!1);
      return new Promise((res) => {
        const id = ++wkN;
        wkAttente[id] = (r) => {
          if (r) {
            // on ne garde que ce décor et celui qui est affiché (mémoire du téléphone)
            for (const x in PRETS) PRETS[x] !== PEINT && delete PRETS[x];
            PRETS[k] = { A: r.A, couches: r.couches, cle: k };
          }
          res(!!r);
        };
        w.postMessage({
          id,
          L: JSON.parse(JSON.stringify(L)),
          graine: graine == null ? L.id * 1000 : graine,
        });
      });
    }
    const ENCOURS = {};
    R.preparer = (L, obj, graine) =>
      (L.peint ? peindreAsync(L, graine) : Promise.resolve(!1)).then((ok) => {
        const peint = L.peint && (ok || !worker()),
          k = L.id + ":" + (obj ? 1 : 0) + (peint ? ":p" : "");
        if (PROGS[k]) return;
        const q = ENCOURS[k] || (ENCOURS[k] = lancerProg(VS, defines(L, obj, peint) + FS));
        return new Promise((res) => {
          const voir = () => {
            if (!q.pret() && !gl.isContextLost()) return setTimeout(voir, 30);
            if (ENCOURS[k] === q) {
              delete ENCOURS[k];
              try {
                PROGS[k] = finirProg(q);
              } catch (e) {}
            }
            res();
          };
          voir();
        });
      });
    // compilation seule, en arrière-plan (sans peindre) ; R.parallele = le pilote compile sans bloquer la page
    R.parallele = !!PAR;
    R.compiler = (L, obj) => {
      const peint = !!(L.peint && window.RCPeinture),
        k = L.id + ":" + (obj ? 1 : 0) + (peint ? ":p" : "");
      if (PROGS[k]) return Promise.resolve();
      const q = ENCOURS[k] || (ENCOURS[k] = lancerProg(VS, defines(L, obj, peint) + FS));
      return new Promise((res) => {
        const voir = () => {
          if (!q.pret() && !gl.isContextLost()) return setTimeout(voir, 60);
          if (ENCOURS[k] === q) {
            delete ENCOURS[k];
            try {
              PROGS[k] = finirProg(q);
            } catch (e) {}
          }
          res();
        };
        voir();
      });
    };
    R.lieu = (L, obj, graine) => {
      let pe = null;
      if (L.peint && window.RCPeinture) {
        const kp = clePeinte(L, graine);
        if (PEINT && PEINT.cle === kp) pe = PEINT;
        else if (PRETS[kp]) pe = PRETS[kp];
        else
          try {
            pe = RCPeinture.peindre(L, graine == null ? L.id * 1000 : graine);
            pe.cle = kp;
          } catch (e) {
            R.erreurPeinture = String(e && e.message);
            pe = null;
          }
      }
      const k = L.id + ":" + (obj ? 1 : 0) + (pe ? ":p" : "");
      try {
        PROGS[k] = PROGS[k] || prog(VS, defines(L, obj, !!pe) + FS);
      } catch (e) {
        R.erreur = String(e && e.message);
        return !1;
      }
      if (pe && pe !== PEINT) charger(pe);
      PEINTL = pe;
      P = PROGS[k];
      LIEU = L;
      if (Q0) {
        try {
          Q = L.meteo === "neige" ? QN || (QN = prog(VSP, "#define FLOCONS\n" + FSP)) : Q0;
        } catch (e) {
          Q = Q0;
        }
      }
      return !0;
    };
    try {
      Q = Q0 = prog(VSP, FSP);
      const L0 = window.RC_LIEUX ? RC_LIEUX[0] : { id: 1, decor: "zeni", plage: "gravier", elements: ["ponton"] };
      // oc.attendre : le programme du lac se compile sans figer la page (le pilote du téléphone peut y passer
      // de longues secondes) ; R.pret passe à vrai quand R.attente est résolue (jeu.js montre un voile en attendant)
      if (oc && oc.attendre && PAR) {
        R.pret = !1;
        R.attente = R.preparer(L0, 0).then(() => {
          if (gl.isContextLost()) return !1;
          const ok = R.lieu(L0, !1);
          R.pret = ok;
          return ok;
        });
      } else if (!R.lieu(L0, !1)) throw new Error(R.erreur);
      else R.pret = !0;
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
      if (cv.width !== w || cv.height !== h) ((cv.width = w), (cv.height = h));
    };
    const v3 = (l, a) => l && gl.uniform3f(l, a[0], a[1], a[2]);
    const mul = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
    R.image = (E) => {
      if (!P) return;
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
      const L = E.lieu || LIEU,
        f = L.rive.forme,
        lu = L.lumiere || {};
      // lu.az : le soleil (et la lune) tournent autour du lac ; lu.teinte : lumière teintée (dorée en automne), pas la nuit
      const so = lu.az
          ? [
              C.sun[0] * Math.cos(lu.az) + C.sun[2] * Math.sin(lu.az),
              C.sun[1],
              C.sun[2] * Math.cos(lu.az) - C.sun[0] * Math.sin(lu.az),
            ]
          : C.sun,
        te = lu.teinte ? lu.teinte.map((x) => 1 + (x - 1) * (1 - C.nuit)) : null;
      const lum = {
        so,
        sunC: te ? mul(C.sunC, te) : C.sunC,
        zen: lu.ciel ? mul(C.zen, lu.ciel) : C.zen,
        hor: te
          ? mul(
              C.hor,
              te.map((x) => 1 + (x - 1) * 0.6),
            )
          : C.hor,
        amb: te
          ? mul(
              C.amb,
              te.map((x) => 1 + (x - 1) * 0.4),
            )
          : C.amb,
      };
      v3(u.uSun, so);
      v3(u.uSunC, lum.sunC);
      v3(u.uZen, lum.zen);
      v3(u.uHor, lum.hor);
      v3(
        u.uFog,
        te
          ? mul(
              C.fog,
              te.map((x) => 1 + (x - 1) * 0.5),
            )
          : C.fog,
      );
      v3(u.uAmb, lum.amb);
      if (u.uFal && L.falaise) {
        const F = L.falaise;
        gl.uniform4f(u.uFal, F[0], F[1], F[2], F[3]);
        gl.uniform4f(u.uFal2, F[4], F[5], F[6], F[7]);
      }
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
      u.uBrume &&
        gl.uniform1f(u.uBrume, (lu.brume || 0) * (1 + 0.5 * (C.lieu === "aube" || C.lieu === "crepuscule")));
      if (u.uJo && E.jeu) {
        gl.uniform4fv(u.uJo, E.jeu.o);
        gl.uniform4fv(u.uJs, E.jeu.s);
        gl.uniform1f(u.uNJo, E.jeu.n);
      } else u.uNJo && gl.uniform1f(u.uNJo, 0);
      if (u.uTx0 && PEINTL) {
        for (let i = 0; i < 4; i++) {
          gl.activeTexture(gl.TEXTURE2 + i);
          gl.bindTexture(gl.TEXTURE_2D, TX[i]);
          gl.uniform1i(u["uTx" + i], 2 + i);
        }
        gl.activeTexture(gl.TEXTURE0);
        const C2 = PEINTL.couches;
        for (let i = 1; i < 4; i++) gl.uniform4f(u["uLy" + i], C2[i].D, C2[i].hmin, C2[i].hmax, PEINTL.A);
        gl.uniform1f(u.uPOuv, PEINTL.A);
        const So = C2[1].sommet;
        So && u.uVolc && gl.uniform4f(u.uVolc, So[0], So[1], So[2], E.eruption || 0);
      }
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
      const A = S.asp || [
        [0, 0, 0.15, 0.05],
        [0, 0.1, 0, 0],
        [0.1, 0, 0, 0],
        [0.62, 0.6, 0.56],
      ];
      u.uPA && gl.uniform4f(u.uPA, A[0][0], A[0][1], A[0][2], A[0][3]);
      u.uPB && gl.uniform4f(u.uPB, A[1][0], A[1][1], A[1][2], A[1][3]);
      u.uPC && gl.uniform4f(u.uPC, A[2][0], A[2][1], A[2][2], A[2][3]);
      v3(u.uPCol2, A[3]);
      gl.uniform4fv(u.uOnde, E.ondes);
      gl.uniform4fv(u.uBat, E.bateaux);
      gl.uniform4fv(u.uOis, E.oiseaux);
      gl.uniform1f(u.uFen, E.fen);
      // E.cadre = [x, y, l, h] (pixels, origine en bas) : seul ce cadre est calculé (la fenêtre de la Cabane)
      E.cadre && (gl.enable(gl.SCISSOR_TEST), gl.scissor(E.cadre[0], E.cadre[1], E.cadre[2], E.cadre[3]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      E.cadre && gl.disable(gl.SCISSOR_TEST);
      gl.disableVertexAttribArray(la);
      // pierres de l'Empilement
      E.pile && E.pile.n && dessinerPile(E, L, lum, W, H);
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
    // ---------- pierres de l'Empilement (programme à part, compilé à la demande, sans figer la page) ----------
    // NE = pierres reçues par le programme à chaque carreau (voir carreaux()), selon la place pour les uniformes de la
    // carte graphique (8 vec4 par pierre) ; ce n'est pas une limite pour la pile
    const NE = Math.max(
      4,
      Math.min(24, Math.floor(((gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) || 64) - 32) / 8)),
    );
    const RET = { automne: [1.03, 1, 0.95] };
    FS.replace(
      /#ifdef DECOR_(\w+)\nconst vec2 OMBRE_RIVE[^\n]*\nconst vec3 RETOUCHE = vec3\(([^)]*)\);/g,
      (m, k, v) => {
        RET[k.toLowerCase()] = v.split(",").map(Number);
      },
    );
    let PE = null, // programme prêt { p, u }
      PEl = null; // compilation lancée
    // lance la compilation (vrai quand le programme est prêt)
    R.pilePrete = () => {
      if (PE) return !0;
      try {
        if (!PEl) {
          let f = "#define NE " + NE + "\n" + FSE;
          if (ES3)
            f = f.replace(
              /for \(int i = 0; i < NE; i\+\+\) \{\s*if \(float\(i\) >= uNE\) break;/g,
              "for (int i = 0; i < int(uNE); i++) {",
            );
          PEl = lancerProg(VS, f);
        }
        if (!PEl.pret()) return !1;
        PE = finirProg(PEl);
      } catch (e) {
        R.erreurPile = String(e && e.message);
        PE = null;
        PEl = { pret: () => !1 };
        return !1;
      }
      return !0;
    };
    // ---------- carreaux : une pile sans plafond ----------
    // Le programme ne reçoit que NE pierres à la fois. L'image des pierres est donc découpée en carreaux (scissor) et
    // chaque carreau ne reçoit que les pierres qui y comptent : celles qu'on y voit (V), celles qui leur font de l'ombre
    // ou les touchent (liste de chaque pierre), celles dont l'ombre tombe sur le sol du carreau (S). Le résultat est le
    // même qu'avec toutes les pierres, et le temps de dessin dépend de ce qu'on voit, pas de la hauteur de la pile.
    const OMB_L = 9, // longueur au bout de laquelle une ombre portée sur le sol a disparu (m, voir FSE)
      CIBLE = Math.min(NE, 5), // au-dessous, un carreau n'est plus redécoupé
      TB = new Float32Array(NE * 32);
    // boîte à l'écran (pixels, origine en bas) d'un ellipsoïde (centre c, demi-axes ax, ay, az en mètres) ;
    // null = derrière la caméra ou hors du cadre
    function boite(cam, W, H, c, A) {
      const m = cam.m,
        x = c[0] - cam.pos[0],
        y = c[1] - cam.pos[1],
        z = c[2] - cam.pos[2],
        d = [0, 1, 2].map((k) => x * m[k * 3] + y * m[k * 3 + 1] + z * m[k * 3 + 2]),
        // demi-axes dans le repère de la caméra : a[k][i] = composante k (droite, haut, avant) de l'axe i
        a = [0, 1, 2].map((k) => A.map((v) => v[0] * m[k * 3] + v[1] * m[k * 3 + 1] + v[2] * m[k * 3 + 2])),
        F = a[2],
        ff = F[0] * F[0] + F[1] * F[1] + F[2] * F[2],
        rz = Math.sqrt(ff);
      if (d[2] + rz < 0.02) return null;
      if (d[2] - rz < 0.02) return [0, 0, W, H];
      const k = H / 2 / cam.tan,
        q = d[2] * d[2] - ff,
        b = [];
      for (let i = 0; i < 2; i++) {
        const s = a[i],
          B = d[i] * d[2] - (s[0] * F[0] + s[1] * F[1] + s[2] * F[2]),
          C = d[i] * d[i] - (s[0] * s[0] + s[1] * s[1] + s[2] * s[2]),
          D = Math.sqrt(Math.max(0, B * B - q * C)),
          o = i ? H / 2 : W / 2;
        b[i] = Math.max(0, Math.floor(o + (k * (B - D)) / q - 1));
        b[i + 2] = Math.min(i ? H : W, Math.ceil(o + (k * (B + D)) / q + 1));
      }
      return b[2] > b[0] && b[3] > b[1] ? b : null;
    }
    // demi-étendue de la pierre dans la direction u
    const etendue = (p, u) => {
      const a = p.A;
      let s = 0;
      for (let i = 0; i < 3; i++) {
        const v = a[i][0] * u[0] + a[i][1] * u[1] + a[i][2] * u[2];
        s += v * v;
      }
      return Math.sqrt(s);
    };
    // so = direction du soleil ; renvoie [{ x, y, l, h, ids }]
    function carreaux(E, L, so, W, H) {
      const e = E.pile.e,
        cam = E.cam,
        f = L.rive.forme,
        pt = L.pente,
        ls = Math.hypot(so[0], so[1], so[2]) || 1,
        S = [so[0] / ls, so[1] / ls, so[2] / ls],
        ombre = so[1] > 0.03,
        P = [],
        BT = []; // boîtes : [x0, y0, x1, y1, pierre, sorte (0 vue, 1 sol)]
      // sol de la berge : même formule que sol() du shader
      const sol = (x, z) => {
        const c = (x - f[9]) / f[10],
          s =
            f[0] +
            f[1] * Math.sin(x * f[2] + f[3]) +
            f[4] * Math.sin(x * f[5] + f[6]) +
            f[7] * x * x +
            f[8] * Math.exp(-c * c) -
            z;
        return s > 0 ? Math.min(s, pt[1]) * pt[0] : s * pt[2] - s * s * pt[3];
      };
      const ech = (A, a, b) => [A[0].map((v) => v * a), A[1].map((v) => v * b), A[2].map((v) => v * a)];
      for (let i = 0; i < E.pile.n; i++) {
        const o = i * 32;
        if (e[o + 11] < 0.01) continue;
        const x = e[o + 4],
          y = e[o + 5],
          z = e[o + 6],
          w = e[o + 7],
          r = [e[o + 8], e[o + 9], e[o + 10]],
          p = {
            i,
            c: [e[o], e[o + 1], e[o + 2]],
            // demi-axes de la pierre dans le monde
            A: [
              [(1 - 2 * (y * y + z * z)) * r[0], 2 * (x * y + z * w) * r[0], 2 * (x * z - y * w) * r[0]],
              [2 * (x * y - z * w) * r[1], (1 - 2 * (x * x + z * z)) * r[1], 2 * (y * z + x * w) * r[1]],
              [2 * (x * z + y * w) * r[2], 2 * (y * z - x * w) * r[2], (1 - 2 * (x * x + y * y)) * r[2]],
            ],
            R: Math.max(r[0], r[1], r[2]),
            mi: Math.min(r[0], r[1], r[2]),
            v: 0,
            l: null,
          };
        P.push(p);
        const j = P.length - 1,
          b = boite(cam, W, H, p.c, ech(p.A, 1.18, 1.18));
        if (b) ((p.v = 1), BT.push([b[0], b[1], b[2], b[3], j, 0]));
        // ombre de contact, sous une pierre posée sur le sol
        const g0 = sol(p.c[0], p.c[2]);
        if (p.c[1] - r[1] - g0 < 0.07) {
          const c = boite(cam, W, H, p.c, ech(p.A, 1.64, 2.02));
          c && BT.push([c[0], c[1], c[2], c[3], j, 1]);
        }
        // ombre portée sur le sol : la pierre glisse le long du rayon jusqu'au sol (qui n'est pas plat)
        if (ombre) {
          let t = Math.max(0, p.c[1] - g0) / S[1],
            t0 = 1e9,
            t1 = 0;
          const R = p.R * 1.1;
          for (let k = 0; k < 5; k++) {
            const gx = p.c[0] - S[0] * t,
              gz = p.c[2] - S[2] * t;
            t = Math.max(0, p.c[1] - sol(gx, gz)) / S[1];
            if (k < 2) continue;
            for (const [dx, dz] of [
              [0, 0],
              [R, 0],
              [-R, 0],
              [0, R],
              [0, -R],
            ]) {
              const h = Math.max(0, p.c[1] - sol(p.c[0] - S[0] * t + dx, p.c[2] - S[2] * t + dz)) / S[1];
              t0 = Math.min(t0, h);
              t1 = Math.max(t1, h);
            }
          }
          t0 = Math.max(0, t0 - R / S[1]);
          t1 = Math.min(OMB_L + R, t1 + R / S[1]);
          // la traînée de t0 à t1, par petits bouts
          if (t0 < OMB_L) {
            const n = Math.min(8, Math.max(1, Math.ceil((t1 - t0) / (4 * R)))),
              d = (t1 - t0) / n / 2;
            for (let k = 0; k < n; k++) {
              const t2 = t0 + (2 * k + 1) * d,
                q = 1.05,
                l = Math.SQRT2; // ellipsoïde qui contient la pierre étirée de ±d le long du rayon
              const D = p.R * q + d,
                // repère : S, puis deux directions perpendiculaires
                u = Math.abs(S[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
                n1 = [S[1] * u[2] - S[2] * u[1], S[2] * u[0] - S[0] * u[2], S[0] * u[1] - S[1] * u[0]],
                h = Math.hypot(n1[0], n1[1], n1[2]),
                n2 = [
                  (S[1] * n1[2] - S[2] * n1[1]) / h,
                  (S[2] * n1[0] - S[0] * n1[2]) / h,
                  (S[0] * n1[1] - S[1] * n1[0]) / h,
                ],
                c = boite(
                  cam,
                  W,
                  H,
                  [p.c[0] - S[0] * t2, p.c[1] - S[1] * t2, p.c[2] - S[2] * t2],
                  [S.map((v) => v * D * l), n1.map((v) => (v / h) * p.R * q * l), n2.map((v) => v * p.R * q * l)],
                );
              c && BT.push([c[0], c[1], c[2], c[3], j, 1]);
            }
          }
        }
      }
      // pierres qui comptent pour l'éclairage de la pierre p : voisines (creux aux contacts) et ombres, la plus proche d'abord
      const voisines = (p) => {
        const o = [];
        for (let j = 0; j < P.length; j++) {
          const q = P[j];
          if (q === p) continue;
          const d = [q.c[0] - p.c[0], q.c[1] - p.c[1], q.c[2] - p.c[2]],
            D = Math.hypot(d[0], d[1], d[2]) || 1e-6,
            kc = 1 + 0.0225 / q.mi;
          let ok = D < p.R * 1.18 + q.R * kc;
          if (ok) {
            const u = d.map((v) => v / D);
            ok = D < etendue(p, u) * 1.18 + etendue(q, u) * kc;
          }
          if (!ok && ombre) {
            const t = d[0] * S[0] + d[1] * S[1] + d[2] * S[2];
            if (t > -(p.R + q.R) * 1.2) {
              const v = [d[0] - S[0] * t, d[1] - S[1] * t, d[2] - S[2] * t],
                h = Math.hypot(v[0], v[1], v[2]);
              ok = h < p.R * 1.18 + q.R * 1.06 + 0.005;
              if (ok && h > 1e-4) {
                const u = v.map((x) => x / h);
                ok = h < etendue(p, u) * 1.18 + etendue(q, u) * 1.06 + 0.005;
              }
            }
          }
          ok && o.push([D, j]);
        }
        return o.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      };
      // pierres d'un carreau (indices dans P), les plus importantes d'abord : vues, puis leurs voisines, puis les ombres
      const marque = new Int32Array(P.length);
      let tour = 0;
      const liste = (B) => {
        const o = [];
        tour++;
        const met = (j) => marque[j] !== tour && ((marque[j] = tour), o.push(j));
        for (const b of B) b[5] || met(b[4]);
        const nv = o.length,
          vues = o.map((j) => P[j].l || (P[j].l = voisines(P[j])));
        for (let k = 0, encore = 1; encore; k++) {
          encore = 0;
          for (const l of vues) k < l.length && ((encore = 1), met(l[k]));
        }
        for (const b of B) b[5] && met(b[4]);
        o.nv = nv;
        return o;
      };
      const sortie = [];
      // redécoupe tant que cela fait gagner du temps (surface × pierres) ; 900 ≈ le prix d'un carreau de plus
      const couper = (B, x0, y0, x1, y1, prof) => {
        // serrer le cadre autour de ce qu'il contient
        let a = 1e9,
          b = 1e9,
          c = -1e9,
          d = -1e9;
        for (const q of B)
          ((a = Math.min(a, q[0])), (b = Math.min(b, q[1])), (c = Math.max(c, q[2])), (d = Math.max(d, q[3])));
        x0 = Math.max(x0, a);
        y0 = Math.max(y0, b);
        x1 = Math.min(x1, c);
        y1 = Math.min(y1, d);
        if (x1 <= x0 || y1 <= y0) return;
        const ids = liste(B),
          l = x1 - x0,
          h = y1 - y0;
        const force = ids.length > NE;
        // petite carte graphique : dans un petit carreau, on laisse tomber les ombres les moins importantes
        const assez = NE < 12 && force && ids.nv < NE && l * h < 2500,
          mini = force ? 4 : 12;
        if (ids.length > CIBLE && !assez && prof < 16 && (l > mini || h > mini)) {
          let mieux = null,
            prix = force ? 1e18 : l * h * (3 + ids.length) - 900;
          for (let ax = 0; ax < 2; ax++) {
            const lo = ax ? y0 : x0,
              t = ax ? h : l;
            if (t <= mini) continue;
            for (const fr of [0.25, 0.5, 0.75]) {
              const m = Math.round(lo + t * fr),
                B1 = B.filter((q) => q[ax] < m),
                B2 = B.filter((q) => q[ax + 2] > m),
                p =
                  l * h * 3 + (l * h) * (fr * liste(B1).length + (1 - fr) * liste(B2).length);
              if (p < prix) ((prix = p), (mieux = [ax, m, B1, B2]));
            }
          }
          if (mieux) {
            const [ax, m, B1, B2] = mieux;
            B1.length && couper(B1, x0, y0, ax ? x1 : m, ax ? m : y1, prof + 1);
            B2.length && couper(B2, ax ? x0 : m, ax ? m : y0, x1, y1, prof + 1);
            return;
          }
        }
        sortie.push({ x: x0, y: y0, l, h, ids: ids.slice(0, NE).map((j) => P[j].i), trop: Math.max(0, ids.length - NE) });
      };
      BT.length && couper(BT, 0, 0, W, H, 0);
      return sortie;
    }
    function dessinerPile(E, L, lum, W, H) {
      if (!R.pilePrete()) return;
      const cx = carreaux(E, L, lum.so, W, H);
      R.carreaux = cx; // tests
      if (!cx.length) return;
      const u = PE.u,
        C = E.ciel,
        f = L.rive.forme,
        rt = L.peint ? RET[L.decor] || [1, 1, 1] : null;
      gl.useProgram(PE.p);
      gl.enable(gl.SCISSOR_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const la = gl.getAttribLocation(PE.p, "p");
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 2, gl.FLOAT, !1, 0, 0);
      gl.uniform2f(u.uRes, W, H);
      v3(u.uCam, E.cam.pos);
      gl.uniformMatrix3fv(u.uCamM, !1, E.cam.m);
      gl.uniform1f(u.uTan, E.cam.tan);
      v3(u.uSun, lum.so);
      v3(u.uSunC, lum.sunC);
      v3(u.uZen, lum.zen);
      v3(u.uHor, lum.hor);
      v3(u.uAmb, lum.amb);
      gl.uniform1f(u.uNuit, C.nuit);
      gl.uniform1f(u.uAstre, C.astre);
      gl.uniform1f(u.uExpo, C.expo);
      gl.uniform4f(u.uRv1, f[0], f[1], f[2], f[3]);
      gl.uniform4f(u.uRv2, f[4], f[5], f[6], f[7]);
      gl.uniform4f(u.uRv3, f[8], f[9], f[10], 0);
      gl.uniform4f(u.uPente, L.pente[0], L.pente[1], L.pente[2], L.pente[3]);
      gl.uniform4f(u.uRet, rt ? 1 : 0, rt ? rt[0] : 1, rt ? rt[1] : 1, rt ? rt[2] : 1);
      for (const c of cx) {
        const n = c.ids.length;
        for (let i = 0; i < n; i++) TB.set(E.pile.e.subarray(c.ids[i] * 32, c.ids[i] * 32 + 32), i * 32);
        gl.scissor(c.x, c.y, c.l, c.h);
        gl.uniform1f(u.uNE, n);
        gl.uniform4fv(u.uE, TB.subarray(0, n * 32));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.disableVertexAttribArray(la);
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    }
    // ---------- vignette d'une pierre (étagère de la Cabane) : le programme des pierres, dans une image à part ----------
    // d = 8 vec4 (comme une pierre de la pile, posée vers (0, 1, 0)), w × h pixels ; o = { pitch, dist, tan, sun,
    // sunC, amb, ref, expo } ; renvoie un canvas 2D (alpha non prémultiplié), ou null si le programme n'est pas prêt.
    let FBv = null;
    R.vignette = (d, w, h, o) => {
      if (!R.pilePrete()) return null;
      o = o || {};
      w = Math.max(8, Math.min(1024, Math.round(w)));
      h = Math.max(8, Math.min(1024, Math.round(h)));
      if (!FBv || FBv.w < w || FBv.h < h) {
        FBv && (gl.deleteTexture(FBv.t), gl.deleteFramebuffer(FBv.f));
        const W2 = Math.max(w, FBv ? FBv.w : 0),
          H2 = Math.max(h, FBv ? FBv.h : 0),
          t = gl.createTexture(),
          f = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W2, H2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        FBv = { t, f, w: W2, h: H2 };
      }
      const u = PE.u,
        pi = o.pitch == null ? -0.5 : o.pitch,
        D = o.dist || 1,
        fw = [0, Math.sin(pi), Math.cos(pi)],
        up = [0, Math.cos(pi), -Math.sin(pi)],
        c = [-fw[0] * D, 1 - fw[1] * D, -fw[2] * D],
        so = o.sun || [-0.35, 0.85, -0.4],
        ls = Math.hypot(so[0], so[1], so[2]),
        ref = o.ref || [0.5, 0.47, 0.43];
      gl.bindFramebuffer(gl.FRAMEBUFFER, FBv.f);
      gl.viewport(0, 0, w, h);
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(PE.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const la = gl.getAttribLocation(PE.p, "p");
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 2, gl.FLOAT, !1, 0, 0);
      gl.uniform2f(u.uRes, w, h);
      v3(u.uCam, c);
      gl.uniformMatrix3fv(u.uCamM, !1, [1, 0, 0, ...up, ...fw]);
      gl.uniform1f(u.uTan, o.tan || 0.1);
      v3(u.uSun, [so[0] / ls, so[1] / ls, so[2] / ls]);
      v3(u.uSunC, o.sunC || [1.05, 1, 0.92]);
      v3(u.uZen, ref);
      v3(u.uHor, ref);
      v3(u.uAmb, o.amb || [0.42, 0.42, 0.45]);
      gl.uniform1f(u.uNuit, 0);
      gl.uniform1f(u.uAstre, 0);
      gl.uniform1f(u.uExpo, o.expo || 1);
      gl.uniform4f(u.uRv1, 0, 0, 0, 0);
      gl.uniform4f(u.uRv2, 0, 0, 0, 0);
      gl.uniform4f(u.uRv3, 0, 0, 1, 0);
      gl.uniform4f(u.uPente, 0, 0, 0, 0);
      gl.uniform4f(u.uRet, 0, 1, 1, 1);
      gl.uniform1f(u.uNE, 1);
      const e = new Float32Array(NE * 32);
      e.set(d.subarray ? d.subarray(0, 32) : d);
      gl.uniform4fv(u.uE, e);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(la);
      const px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const cv2 = document.createElement("canvas");
      cv2.width = w;
      cv2.height = h;
      const x2 = cv2.getContext("2d"),
        im = x2.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        const s = (h - 1 - y) * w * 4,
          t = y * w * 4;
        for (let i = 0; i < w * 4; i += 4) {
          const a = px[s + i + 3];
          if (!a) continue;
          const k = 255 / a;
          im.data[t + i] = Math.min(255, px[s + i] * k);
          im.data[t + i + 1] = Math.min(255, px[s + i + 1] * k);
          im.data[t + i + 2] = Math.min(255, px[s + i + 2] * k);
          im.data[t + i + 3] = a;
        }
      }
      x2.putImageData(im, 0, 0);
      return cv2;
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
