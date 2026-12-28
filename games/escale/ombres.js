// Les images animées : un programme (shader) par scène. Chaque photo reste une vraie photo ;
// on ne déplace que ce qui bouge vraiment (nuages, brume, eau, lumière, flamme).
const OMBRES = {};
const COMMUN = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 R;        // taille en pixels
uniform float T, E, F, K; // temps, évolution 0→1→0 en 10 min, fondu, ampleur des mouvements (mode calme)
uniform vec4 U;        // cadrage de la photo
uniform vec4 D[8];     // touchers : x, y (photo), heure, force
uniform vec2 Ha;       // souffle : x = poumons (0 vides, 1 pleins), y = présence (0 = on regarde, sans respirer)
uniform sampler2D P, M, N;
#define PI 3.14159265
vec3 ph(vec2 u){ return texture(P, clamp(u, .001, .999)).rgb; }
vec4 no(vec2 u){ return texture(N, u); }
float br(vec2 u, float t){ return no(u + vec2(t, t*.13)).r*.6 + no(u*2.1 + vec2(-t*.7, t*.31)).g*.4; }
// courant sans fin : deux copies décalées qui se relaient, donc jamais de retour en arrière visible
vec3 courant(vec2 u, vec2 d, float per){
  float a = fract(T/per), b = fract(T/per+.5);
  return mix(ph(u - d*(a-.5)), ph(u - d*(b-.5)), abs(a*2.-1.));
}
void fin(vec3 c){
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)) + fract(T)*7.)*43758.5453);
  vec2 q = v-.5; c *= 1. - dot(q,q)*.35;
  o = vec4(c*F + (g-.5)/200., 1.);
}
`;

OMBRES.lac = COMMUN + `uniform float Pl;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
const float H = .548;
uniform vec4 B; // oiseaux : x, y, taille, visibles
float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
float brume(vec2 u){
  float n = br(vec2(u.x*.55, u.y*1.5), T*.0045), m = br(vec2(u.x*1.1+.4, u.y*2.6), -T*.007);
  float bas = exp(-pow((u.y-mix(.475, mix(.522,.405,Ha.x), Ha.y))/mix(.075, mix(.026,.118,Ha.x), Ha.y), 2.)), haut = smoothstep(.1,.42,u.y)*mix(.35, .02+.34*Ha.x, Ha.y);
  float ep = mix(.75 + .55*sin(T*.011), .62+.40*Ha.x, Ha.y); n += (Ha.x*.12-.02)*Ha.y; m += Ha.x*.05*Ha.y;
  return smoothstep(H, H-.045, u.y)*clamp((smoothstep(.34,.72,n)*.75 + smoothstep(.4,.75,m)*.45)*(bas+haut)*ep, 0., mix(.9,.80,Ha.y));
}
void main(){
  vec2 u = v*U.xy + U.zw; vec3 c; vec3 cb = vec3(.60,.64,.68);
  if(u.y < H){
    float k = texture(M, u).r*K;
    vec2 d = vec2(.05, .004) + (no(u*.7).rg-.5)*.03;
    c = k > .01 ? mix(ph(u), courant(u, d*k, 46.), k) : ph(u);
    if(B.w > 0.) for(int i=0;i<6;i++){
      float f = float(i); vec2 q = (u - B.xy - vec2(-abs(f-2.)*.016 - f*.003, (f-2.)*.0085))/B.z; q.x *= .75;
      float w = sin(T*5.2 + f*1.7)*.38;
      float s = min(seg(q, vec2(0.), vec2(-.9, -.35-w)), seg(q, vec2(0.), vec2(.9, -.35-w)));
      c = mix(c, vec3(.16,.18,.21), smoothstep(.16,.05,s)*.75*B.w);
    }
    c = mix(c, cb, brume(u));
  } else {
    float d = (u.y-H)/(1.-H), z = 1./(d+.075);
    vec2 p = vec2((u.x-.5)*.75*z*1.3, z);
    vec2 n = (no(p*vec2(.16,.30) + vec2(T*.010, T*.013)).rg + no(p*vec2(.33,.55) - vec2(T*.013,-T*.009)).ba - 1.);
    vec2 n2 = no(p*vec2(.07,.10) + vec2(-T*.006,T*.004)).rg - .5;
    float am = mix(.10, 1., smoothstep(0.,.75,d))*K; float br_ = 0.;
    vec2 di = vec2(n.x*.010, n.y*.022)*am*(.55+n2.x*1.6);
    for(int i=0;i<8;i++){
      float a = T-D[i].z; if(D[i].w<=0.||a>5.) continue; // un doigt posé : quelques cercles fins, vite calmés
    float dd = max((D[i].y-H)/(1.-H),.02), zz = 1./(dd+.075); vec2 w = p-vec2((D[i].x-.5)*.75*zz*1.3,zz); float r0 = length(w)+1e-4, r = r0/zz*(1.+n.y*.10+n2.x*.12);
    float la = .021+.006*a, fr = .052*(1.-exp(-a*1.5))+.026*a, s = sin((r-fr)/la*6.283)*smoothstep(fr+la*.9,fr-la*.3,r)*exp(-max(fr-r,0.)/(la*1.9))*exp(-a*.95)*smoothstep(0.,.10,a)*(.7+.6*clamp(n.x+.5,0.,1.)); di += (w/r0)*vec2(.0036,.0042)*s*D[i].w; br_ += s*D[i].w*.034; }
    if(Pl > .01) for(int i=0;i<3;i++){ float f = float(i); vec2 g = p*vec2(3.4,1.7)*(1.+f*.45)+f*7.3, k0 = floor(g); float h = h2(k0+f), t = T*(.75+.3*h)+h*9., k = floor(t); t = fract(t);
      vec2 w = fract(g)-.5-(vec2(h2(k0+k*1.7),h2(k0+k*2.9+4.))-.5)*.5; float r = length(w), s = sin((r-t*.42)*62.)*smoothstep(.10,.0,abs(r-t*.40))*(1.-t)*step(h2(k0+k*3.1+f),Pl*.85)*smoothstep(0.,.12,d); di += w/(r+.01)*s*vec2(.0013,.0018); br_ += s*.045*mix(.5,1.,d); }
    vec2 q = u + di; q.y = max(q.y, H+.003);
    c = ph(q);
    float mi = brume(vec2(q.x, 2.*H - q.y - .012));
    c = mix(c, cb*.62, mi*.55*exp(-d*1.6));
    c += (n.y*.5+n2.y)*.05*am*mix(1.,.3,d) + br_*vec3(.8,.9,1.);
    // voile de brume qui glisse à la surface
    float va = smoothstep(.45,.8,br(vec2(u.x*.8, d*1.4), T*.012))*smoothstep(0.,.035,d)*exp(-pow((d-.04)/.10,2.));
    c = mix(c, cb*.92, va*.55);
  }
  float or_ = exp(-pow((E-.5)/.2,2.)), soir = smoothstep(.62,1.,E);
  float so = exp(-dot((v-vec2(.42,.22))*vec2(1.3,1.),(v-vec2(.42,.22))*vec2(1.3,1.))*5.);
  c = mix(c, c*vec3(1.18,1.03,.84) + vec3(.11,.055,.0)*so, or_*.9);
  c = mix(c, c*vec3(.44,.53,.70), soir*.85);
  fin(c*mix(1.04, .90+.24*Ha.x, Ha.y));
}`;

OMBRES.foret = COMMUN + `
uniform vec2 V; // balayage du rayon
void main(){
  vec2 u = v*U.xy + U.zw;
  float bas = smoothstep(.72,.95,u.y), cime = smoothstep(.16,.0,u.y)*.6;
  vec2 fr = (no(u*1.7 + vec2(T*.021,T*.012)).rg-.5)*.0052*(bas+cime)*K*(.7+.5*sin(T*.21+u.x*5.));
  float z = texture(M, u+fr).r; vec3 c = ph(u + fr);
  vec3 cb = mix(vec3(.70,.73,.78), vec3(.80,.77,.72), smoothstep(.2,.7,E));
  // trois nappes de brume, de la plus lointaine à la plus proche ; les troncs proches restent devant
  float a = br(vec2(u.x*.55, u.y*.8), T*.0075), b = br(vec2(u.x*.9+.3, u.y*1.3), -T*.0105), d = br(vec2(u.x*.4+.7,u.y*1.8), T*.014);
  float so = 0.;
  for(int i=0;i<8;i++){ float g = T-D[i].z; if(D[i].w<=0.||g>14.) continue; vec2 w=(u-D[i].xy)*vec2(.75,1.);
    so += D[i].w*exp(-dot(w,w)/(.004+.0035*g))*smoothstep(0.,.8,g)*exp(-g*.24); }
  float f = smoothstep(.33,.74,a)*smoothstep(.12,.75,z)*.62 + smoothstep(.38,.76,b)*smoothstep(.02,.5,z)*.40
          + smoothstep(.45,.8,d)*exp(-pow((u.y-.80)/.13,2.))*.34;
  f *= (.8+.45*sin(T*.013+1.))*(1.-clamp(so,0.,1.)*.9);
  c = mix(c, c*c*1.15, clamp(so,0.,1.)*.35*z);
  c = mix(c, cb, clamp(f,0.,.86));
  // rayons de lumière depuis la trouée du haut
  vec2 s = u - vec2(V.x,-.10); float an = atan(s.x, s.y), r = length(s*vec2(.75,1.));
  float ra = no(vec2(an*.95 + T*.0016, T*.0021)).r*.6 + no(vec2(an*2.3 - T*.0023, .3+T*.0017)).g*.5;
  ra = smoothstep(.50,.82,ra)*smoothstep(1.15,.12,r)*smoothstep(0.,.25,r);
  float fo = V.y*(.35+.65*z)*(.6+.55*b);
  c += vec3(1.,.90,.70)*ra*fo*.55;
  float soir = smoothstep(.75,1.,E);
  c = mix(c, c*vec3(.52,.59,.72), soir*.7);
  fin(c*1.02);
}`;

OMBRES.aurore = COMMUN + `
// L'aurore est calculée comme en vrai : de grands rideaux verticaux, très hauts, vus en perspective depuis le sol.
uniform vec4 G; // étoile filante : x, y, avancée, éclat
float pli(float x, float j, float t){ return .42*sin(x*.75+t*.050+j*2.1)+.22*sin(x*1.75-t*.066+j*4.3)+.075*sin(x*4.1+t*.10+j*1.3); }
float pente(float x, float j, float t){ return .315*cos(x*.75+t*.050+j*2.1)+.385*cos(x*1.75-t*.066+j*4.3)+.307*cos(x*4.1+t*.10+j*1.3); }
void main(){
  vec2 u = v*U.xy+U.zw; float a = R.x/R.y, t = T*K; vec3 rd = normalize(vec3((v.x-.5)*a*1.30, (.86-v.y)*1.22, 1.)), au = vec3(0.);
  float to = 0.; for(int i=0;i<8;i++){ float g=T-D[i].z; if(D[i].w<=0.||g>12.) continue; vec2 w=(u-D[i].xy)*vec2(.72,1.); to += D[i].w*exp(-dot(w,w)*14.)*smoothstep(0.,2.2,g)*smoothstep(12.,3.,g); }
  to = min(to,1.);
  float an[6] = float[6](.62,-.44,.20,-.78,.42,-.12), di[6] = float[6](1.25,1.75,2.5,3.1,4.4,6.2);
  for(int i=0;i<6;i++){
    // chaque rideau a sa direction : certains filent vers nous, d'autres traversent le ciel
    float j = float(i), Y = di[i], th = an[i]+.10*sin(t*.017+j*1.9); vec2 dr = vec2(cos(th),-sin(th)), nr = vec2(sin(th),cos(th)); float q = max(dot(rd.xz,nr),.12), z = Y/q;
    for(int k=0;k<4;k++) z = (Y+pli(dot(rd.xz,dr)*z+j*3.7, j, t))/q; // où le regard traverse le rideau
    float x = dot(rd.xz,dr)*z+j*3.7, h = rd.y*z, s = pente(x,j,t); if(z < 0.) continue;
    float gros = no(vec2(x*.060-t*.0026, j*.23+t*.0007)).b, ray = no(vec2(x*.52+t*.0065, j*.31+t*.0016)).r, fin_ = no(vec2(x*1.9-t*.0095, j*.47+t*.0030)).g;
    float ra = smoothstep(.22,.82,ray*.62+fin_*.42), am = smoothstep(.30,.74,gros+.08*E)*(1.-j*.09);
    float k = (h-1.02-.10*(ray-.5)-.05*(gros-.5))/1.55;
    float bas = smoothstep(-.012,.045,k), ht = exp(-max(k,0.)*mix(5.2,1.75,ra)*mix(1., 1.55-.85*Ha.x, Ha.y));
    vec2 nn = normalize(nr-dr*s); float ep = 1./max(abs(dot(nn,normalize(rd.xz))),.24); // un pli vu de côté brille plus
    vec3 co = mix(vec3(.13,1.,.44), vec3(.10,.78,.66), smoothstep(.10,.42,k)); co = mix(co, vec3(.56,.26,.92), smoothstep(.34,.95,k)*.85);
    co += vec3(.55,.05,.28)*smoothstep(.07,.0,k)*ra*.55;
    au += co*bas*ht*(.16+.84*ra)*am*mix(1.,ep,.75)*(1.+to*.7);
    au += vec3(.05,.30,.17)*am*exp(-pow((k-.05)/.34,2.))*.17; // lueur diffuse autour
  }
  au *= .70*mix(.86+.10*sin(T*.11)+.06*sin(T*.043), .26+1.06*Ha.x, Ha.y); au = 1.-exp(-au*1.25);
  vec3 c = mix(vec3(.012,.018,.044), vec3(.022,.050,.070), smoothstep(.0,.75,v.y));
  float vo = 1.-clamp(au.g*1.1,0.,.8);
  for(int i=0;i<2;i++){ float f = float(i); vec2 g = vec2(v.x*a,v.y)*(46.+f*50.)+f*3.7, id = floor(g), h = fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3))))*43758.5453);
    float l = length(fract(g)-.5-(h-.5)*.7), e = fract(h.x*17.3); c += mix(vec3(.75,.85,1.),vec3(1.,.93,.82),h.y)*smoothstep(.030+.05*e*e*e,.0,l)*step(.74,e)*(.20+.8*e*e*e)*(.72+.28*sin(T*(1.+h.x)+h.y*50.))*vo; }
  c += au;
  if(G.w>0.){ vec2 q=(v-G.xy)*vec2(a,1.), n=normalize(vec2(.83,.42)); float l=dot(q,n)-G.z*.30, p=abs(dot(q,vec2(-n.y,n.x))); c += vec3(.95,1.,1.)*G.w*smoothstep(.0013,.0,p)*smoothstep(-.11,0.,l)*step(l,0.); }
  // la montagne, la nuit, éclairée par l'aurore
  float te = texture(M, clamp(u,.001,.999)).r; vec3 pm = ph(u); float lm = dot(pm,vec3(.33));
  vec3 mo = pm*vec3(.22,.29,.42) + lm*lm*vec3(.12,.80,.46)*mix(.62+.18*sin(T*.043), .22+.95*Ha.x, Ha.y)+lm*lm*vec3(.12,.80,.46)*.35*to;
  mo += vec3(.010,.022,.026)*smoothstep(.62,1.,v.y)*0.;
  fin(mix(c, mo, te));
}`;

OMBRES.bougie = COMMUN + `
uniform vec4 Q; // flamme : inclinaison, hauteur, éclat, tremblement
void main(){
  vec2 u = v*U.xy + U.zw; const vec2 W = vec2(.4785,.752); // pied de la flamme
  float h = (W.y-u.y)/.145, x = (u.x-W.x)/.045;
  // la flamme penche de plus en plus vers sa pointe ; le reste de la photo ne bouge pas
  float hh = clamp(h,0.,1.9), pr = exp(-pow((x-Q.x*hh*hh*.55)/2.3,2.))*smoothstep(-.02,.22,h)*smoothstep(2.1,1.35,h);
  vec2 d = vec2(Q.x*hh*hh*.45 + sin(h*5.5-T*6.)*.05*hh*Q.w, 0.)*.045;
  float ha = (Q.y-1.)*hh*.145, pe = exp(-pow((x-Q.x*hh*hh*.55)/mix(.95,1.7,smoothstep(.45,1.3,h)),2.))*smoothstep(.10,.50,h)*smoothstep(2.3,1.5,h); // l'étirement ne touche que la flamme, pas la coupelle
  vec2 q = u - vec2(d.x*pr, -ha*pe);
  vec3 c = ph(q);
  // reflet dans la coupelle : il suit, en plus petit
  float re = exp(-pow((u.x-W.x)/.05,2.)-pow((u.y-.795)/.022,2.));
  c = mix(c, ph(u + vec2(Q.x*.004*(u.y-.77)/.03, 0.)), re);
  vec2 g = (u-vec2(W.x+Q.x*.02,.69))*vec2(.75,1.); float r = length(g);
  float n = br(u*.8, T*.01);
  c *= mix(1., Q.z, smoothstep(.02,.12,r)*.9+.1);
  c += vec3(.30,.105,.022)*(exp(-r*6.5)*.55 + exp(-r*2.3)*.20*(.8+n*.5))*Q.z;
  c += vec3(1.,.45,.12)*exp(-r*r*260.)*.10*Q.z;
  fin(max(c-.006,0.)*mix(1.,.9,E));
}`;

// ---------- pluie : gouttes calculées une à une, puis la vitre ----------
OMBRES.gouttesV = `#version 300 es
in vec4 a; in vec2 b; uniform vec2 S; out vec3 s; // a : x, y, rayon, graine ; b : étirement, opacité
void main(){ gl_Position = vec4(a.x*S.x*2.-1., a.y*2.-1., 0., 1.); /* bas de l'écran = haut de la texture */ gl_PointSize = max(a.z*2.*S.y*b.x*1.15, 1.5); s = vec3(b, a.w); }`;
OMBRES.gouttesF = `#version 300 es
precision highp float; in vec3 s; out vec4 o;
void main(){
  vec2 p = (gl_PointCoord*2.-1.)*vec2(1.15,-1.15); float e = s.x; // p.y vers le bas de l'écran
  p.x *= e*(1.+ (e-1.)*.28*(-p.y)); // une goutte qui coule est plus étroite en haut
  float an = atan(p.y,p.x), r = length(p)*(1. + .075*sin(an*2.+s.z*40.) + .035*sin(an*3.+s.z*91.));
  float a = smoothstep(1.02,.84,r); if(a<=0.) discard;
  vec2 n = p*min(1., .35+r*.75);
  o = vec4(n*.5+.5, 1.-r*r, a*s.y);
}`;
OMBRES.bueeF = `#version 300 es
precision highp float; in vec3 s; out vec4 o;
void main(){ float r = length(gl_PointCoord*2.-1.); o = vec4(0.,0.,0., smoothstep(1.,.35,r)*s.y); }`;
OMBRES.uniF = `#version 300 es
precision highp float; uniform vec4 C; out vec4 o; void main(){ o = C; }`;
OMBRES.pluie = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform vec2 R; uniform float T, F, S, I; // S = soir, I = force de la pluie
uniform vec4 U, L; // L : lueur d'une barque qui passe
uniform sampler2D J, JF, Z, ZF, G, A, N;
float al(vec2 u){ return texture(N,u).r; }
vec3 net(vec2 u){ u=clamp(u,.002,.998); return mix(texture(J,u).rgb, texture(Z,u).rgb, S); }
vec3 flou(vec2 u){ u=clamp(u,.002,.998); vec3 c = mix(texture(JF,u).rgb, texture(ZF,u).rgb, S);
  vec2 d=(u-L.xy)*vec2(1.5,1.); c += vec3(1.,.72,.38)*L.w*(smoothstep(.020,.016,length(d))*.75 + exp(-dot(d,d)*900.)*.35);
  d=(u-vec2(L.x,L.y+.10))*vec2(1.5,.42); c += vec3(1.,.66,.32)*L.w*exp(-dot(d,d)*2600.)*.35; return c; }
vec3 doux(vec2 u, float l){ return mix(textureLod(JF,u,l).rgb, textureLod(ZF,u,l+1.).rgb, S); }
vec3 voile(vec2 u){ // buée : on ne voit plus que des taches de lumière
  vec3 c = doux(u,2.6); for(int i=0;i<7;i++){ float a=float(i)*.8976+.4; c += doux(clamp(u+vec2(cos(a)*.67,sin(a))*.036,.01,.99),3.); } return c/8.; }
void main(){
  vec2 u = v*U.xy+U.zw; vec2 w = vec2(v.x*R.x/R.y, v.y);
  // rideau de pluie, dehors
  float r1 = al(vec2(w.x*2.6+w.y*.10, w.y*.10-T*.62)), r2 = al(vec2(w.x*4.7+w.y*.16+.3, w.y*.13-T*.85));
  float ri = (smoothstep(.56,.85,r1)+smoothstep(.58,.88,r2)*.7)*I;
  vec3 a = flou(u); a = mix(a, a*.93+mix(vec3(.10),vec3(.022,.03,.05),S), ri*.55);
  float b0 = texture(A, v).r, b = b0; a = mix(a, max(mix(textureLod(J,u,1.2).rgb, textureLod(Z,u,1.2).rgb, S), a*S), smoothstep(.17,.03,b0)*.9); b *= .82+.36*al(w*1.3);
  vec3 vo = voile(u); vec3 bl = mix(vec3(.80,.83,.86), vec3(.10,.13,.20), S);
  vec3 c = mix(a, mix(vo*mix(1.,1.18,S), bl, mix(.46,.16,S)), clamp(b,0.,1.));
  vec4 g = texture(G, v); float k = smoothstep(.30,.72,g.a);
  if(k>.0){
    vec2 n = (g.rg/max(g.a,.01)-.5)*2.; float h = g.b/max(g.a,.01);
    // dans la goutte, le paysage est net et à l'envers
    vec2 q = u - n*vec2(.67,1.)*.17; vec3 d = net(q); d = max(d, flou(q)*.9*S);
    float bo = smoothstep(.55,1.,length(n));
    d *= mix(1.08, .50, bo*smoothstep(-.5,.7,-n.y)); 
    d += mix(vec3(.30),vec3(.07,.09,.13),S)*bo*smoothstep(.1,.9,n.y)*.75;
    float sp = smoothstep(.16,.05,length(n-vec2(-.30,-.42))); d += sp*mix(.55,.22,S);
    c = mix(c, d, k);
  }
  float gr = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))+fract(T)*7.)*43758.5453);
  vec2 e = v-.5; c *= 1.-dot(e,e)*.45;
  o = vec4(c*F+(gr-.5)/200.,1.);
}`;
OMBRES.uni = OMBRES.uniF;

// Eau vue en perspective : rides, vagues qui partent d'un point (une cascade) et ronds du doigt. Rend le déplacement et l'éclat.
const EAU = `
uniform float Pl; // pluie qui tombe dehors
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec3 eau(vec2 u, float H, vec2 src, float fs){
  float d = clamp((u.y-H)/(1.-H),0.,1.), z = 1./(d+.075); vec2 p = vec2((u.x-.5)*.75*z*1.3, z);
  vec2 n = no(p*vec2(.16,.30)+vec2(T*.010,T*.013)).rg + no(p*vec2(.33,.55)-vec2(T*.013,-T*.009)).ba - 1.;
  vec2 n2 = no(p*vec2(.07,.10)+vec2(-T*.006,T*.004)).rg-.5; float am = mix(.10,1.,smoothstep(0.,.75,d))*K, b = 0.;
  vec2 di = vec2(n.x*.010,n.y*.022)*am*(.55+n2.x*1.6);
  if(fs > 0.){ vec2 w = (u-src)*vec2(.75,2.6); float r = length(w)+1e-4, s = sin(r*95. - T*3.1 + n.x*2.2)*exp(-r*3.4)*smoothstep(.0,.07,r)*fs*K; di += w/r*vec2(.0045,.0035)*s; b += s*.045; }
  for(int i=0;i<8;i++){ float a = T-D[i].z; if(D[i].w<=0.||a>5.) continue; // un doigt posé : quelques cercles fins, vite calmés
    float dd = max((D[i].y-H)/(1.-H),.02), zz = 1./(dd+.075); vec2 w = p-vec2((D[i].x-.5)*.75*zz*1.3,zz); float r0 = length(w)+1e-4, r = r0/zz*(1.+n.y*.10+n2.x*.12);
    float la = .021+.006*a, fr = .052*(1.-exp(-a*1.5))+.026*a, s = sin((r-fr)/la*6.283)*smoothstep(fr+la*.9,fr-la*.3,r)*exp(-max(fr-r,0.)/(la*1.9))*exp(-a*.95)*smoothstep(0.,.10,a)*(.7+.6*clamp(n.x+.5,0.,1.)); di += (w/r0)*vec2(.0046,.0054)*s*D[i].w; b += s*D[i].w*.050; }
  if(Pl > .01) for(int i=0;i<3;i++){ float f = float(i); vec2 q = p*vec2(3.4,1.7)*(1.+f*.45)+f*7.3, c = floor(q); float h = h2(c+f), t = T*(.75+.3*h)+h*9., k = floor(t); t = fract(t);
    vec2 w = fract(q)-.5-(vec2(h2(c+k*1.7),h2(c+k*2.9+4.))-.5)*.5; float r = length(w), s = sin((r-t*.42)*62.)*smoothstep(.10,.0,abs(r-t*.40))*(1.-t)*step(h2(c+k*3.1+f),Pl*.85)*smoothstep(0.,.12,d); di += w/(r+.01)*s*vec2(.0013,.0018); b += s*.045*mix(.5,1.,d); }
  return vec3(di, b + (n.y*.5+n2.y)*.045*am*mix(1.,.4,d));
}
`;

OMBRES.cascade = COMMUN + EAU + `
uniform sampler2D X; // la matière de l'eau, prise dans la photo et redressée : elle défile vers le bas, sans jamais revenir en arrière
void main(){
  vec2 u = v*U.xy+U.zw; vec3 m = texture(M,u).rgb; // R chute, G bassin, B feuillage
  vec2 fr = (no(u*2.1+vec2(T*.027,T*.016)).rg-.5)*.0045*m.b*K*(.6+.5*sin(T*.23+u.x*6.));
  vec3 e = m.g > .01 ? eau(u, .628, vec2(.562,.640), 1.) : vec3(0.);
  vec3 c = ph(u + fr + e.xy*m.g); c += e.z*m.g*vec3(.85,1.,.95);
  float yn = (u.y-.080)/.560, xl = mix(.502,.456,yn), xr = mix(.627,.667,yn), s = (u.x-xl)/(xr-xl);
  if(yn > -.02 && yn < 1.12 && s > -.25 && s < 1.25){
    float ch = sqrt(max(yn,0.)*.95+.05); // l'eau accélère en tombant
    float o1 = (no(vec2(s*.6, T*.02)).r-.5)*.05;
    float e1 = texture(X, vec2(clamp(s,.02,.98)+o1, ch*1.02-T*.37)).r, e2 = texture(X, vec2(clamp(1.-s*.82-.06,.02,.98), ch*1.42-T*.49+.37)).r, e3 = texture(X, vec2(clamp(s*.55+.25,.02,.98), ch*.62-T*.27+.71)).r;
    float d = (e1-.5)*.62+(e2-.5)*.46+(e3-.5)*.40; vec3 ba = textureLod(P,u,4.2).rgb; float cl = smoothstep(.02,.22,yn);
    ba = mix(ba, vec3(dot(ba,vec3(.33)))*vec3(.98,1.,1.02), .8); vec3 f = ba*(.96+d*mix(.28,.72,cl))+vec3(.03)+max(d,0.)*.16;
    float bo = min(s,1.-s), am = smoothstep(-.10,.10,bo+d*.16); c = mix(c, min(f,vec3(1.)), am*smoothstep(-.01,.03,yn)*smoothstep(1.03,.90,yn+d*.10));
  }
  // embruns : des bouffées qui montent du pied de la chute et se dissipent
  vec2 w = (u-vec2(.562,.632))*vec2(.75,1.); float e1 = no(vec2(u.x*1.7+T*.011, u.y*2.1+T*.034)).r, e2 = no(vec2(u.x*3.6-T*.019, u.y*4.2+T*.061)).g, em = smoothstep(.28,.86,e1*.62+e2*.42);
  float zo = exp(-pow(w.x/.17,2.)-pow(w.y/(w.y<0.?.115:.050),2.)), lo = exp(-pow(w.x/.34,2.)-pow(w.y/(w.y<0.?.16:.085),2.));
  c = mix(c, vec3(.84,.89,.90), clamp(em*zo*.72+zo*.12+em*lo*.26,0.,.86));
  float or_ = exp(-pow((E-.42)/.24,2.)), soir = smoothstep(.58,1.,E);
  vec2 s0 = u-vec2(.15,-.15); float ra = smoothstep(.5,.8,no(vec2(atan(s0.x,s0.y)*1.1+T*.0015,T*.002)).r)*smoothstep(1.,.15,length(s0));
  c += vec3(1.,.90,.62)*ra*or_*.20; c = mix(c, c*vec3(1.08,1.02,.88), or_*.7); c = mix(c, c*vec3(.26,.38,.46), soir*.92);
  fin(c);
}`;

OMBRES.riviere = COMMUN + EAU + `
void main(){
  vec2 u = v*U.xy+U.zw; vec3 m = texture(M,u).rgb; // R eau, G lointain dans la brume
  vec3 e = m.r > .01 ? eau(u, .592, vec2(0.), 0.) : vec3(0.);
  vec2 q = u + e.xy*m.r*1.15; vec3 c = ph(q);
  if(m.r > .01){ // le courant : de longs reflets glissent vers nous
    float d = (u.y-.592)/.408, z = 1./(d+.10); float l = no(vec2(u.x*z*.16+z*.05-T*.010, z*.42+T*.030)).r*.6+no(vec2(u.x*z*.33-T*.017, z*.9+T*.045)).g*.4;
    c += ((l-.5)*.20*mix(1.,.45,d) + e.z*1.2)*m.r*vec3(.75,1.,1.); }
  float a = br(vec2(u.x*.6,u.y*1.1), T*.0085), b = br(vec2(u.x*1.1+.4,u.y*2.2), -T*.0115);
  float f = (smoothstep(.34,.72,a)*.62+smoothstep(.42,.78,b)*.38)*m.g*smoothstep(0.,.16,u.y)*(.85+.3*sin(T*.015));
  c = mix(c, vec3(.76,.82,.86), clamp(f,0.,.85));
  // une nappe plus basse passe devant les arbres et sur l'eau
  float n = br(vec2(u.x*.6+.7,u.y*1.15), T*.0135); c = mix(c, vec3(.62,.70,.73), smoothstep(.36,.80,n)*exp(-pow((u.y-.575)/.060,2.))*.50);
  float or_ = exp(-pow((E-.5)/.22,2.)), soir = smoothstep(.62,1.,E);
  c = mix(c, c*vec3(1.17,1.03,.86)+vec3(.05,.025,0.)*m.g, or_*.85); c = mix(c, c*vec3(.40,.50,.68), soir*.88);
  fin(c*1.03);
}`;

// La neige : des flocons irréguliers (petits amas), beaucoup de très fins au loin et peu de gros, flous, tout près. Chacun tombe à sa
// vitesse, se balance et tourne sur lui-même ; par moments elle tombe plus serrée.
const NEIGE = `
vec4 h4(vec2 p){ vec4 q = fract(p.xyxy*vec4(.1031,.1030,.0973,.1099)); q += dot(q,q.wzxy+33.33); return fract((q.xxyz+q.yzzw)*q.zywx); }
// e finesse, vi chute (hauteurs d'écran par seconde), g graine, r taille, fl flou (0 net, 1 tout près de l'œil), den part des cases remplies
float couche(vec2 p, float e, float vi, float g, float r, float fl, float den){
  p.x += (sin(T*.17+g)*.030+sin(T*.29+p.y*2.1+g*2.)*.012)*(.5+vi*5.) - T*vi*.16;
  float X = p.x*e, c = floor(X)+400.; float a = fract(sin(c*12.9898+g)*43758.5453), Y = (p.y-T*vi*(.74+.52*a))*e*.8+a*571., k = mod(floor(Y),197.); vec4 h = h4(vec2(c+g*17.,k+g*3.7));
  if(h.x > den) return 0.;
  vec2 d = vec2(fract(X)-.5-(h.z-.5)*.40-sin(T*(.45+.8*h.w)+h.y*40.)*.10, (fract(Y)-.5-(h.w-.5)*.32)*1.12); float s = r*(.50+.90*h.y*h.y), l = dot(d,d)/(s*s);
  if(l > 3.) return 0.;
  float t = h.z*6.28+T*(h.w-.5)*1.1, q = cos(t), w = sin(t); d = mat2(q,w,-w,q)*d/s; d.x *= 1.+.30*abs(sin(T*(.3+.6*h.y)+h.w*9.));
  float m = exp(-dot(d,d)*1.9); if(e < 40.){ vec2 u = d-vec2(.55,.16+.3*h.w), z = d+vec2(.30,.52*(.6+.6*h.y)); m = m*.82+.42*exp(-dot(u,u)*4.2)+.36*exp(-dot(z,z)*4.6); } // un amas, jamais un rond parfait
  return mix(smoothstep(.22,1.02,m), smoothstep(.05,1.15,m)*.9, fl)*(.42+.58*h.w);
}
// x : au loin, y : entre les deux, z : tout près
vec3 neige(vec2 p){
  float d = .66+.50*smoothstep(.34,.66,no(vec2(p.x*.55-T*.010,p.y*.40-T*.030)).r);
  return vec3(couche(p,64.,.040,1.,.13,.3,.80*d)*.60+couche(p,45.,.052,2.3,.125,.2,.72*d)*.75+couche(p,31.,.066,4.1,.12,.1,.58*d)*.90, couche(p,20.,.088,7.7,.115,.15,.46*d)*.90+couche(p,12.5,.112,9.2,.11,.5,.34*d)*.66, couche(p,6.2,.155,12.9,.125,1.,.26)*.36);
}
`;

OMBRES.neige = COMMUN + NEIGE + `
void main(){
  vec2 u = v*U.xy+U.zw, a = vec2(.688,1.), dp = vec2(0.); float so = 0.;
  for(int i=0;i<8;i++){ float g = T-D[i].z; if(D[i].w<=0.||g>12.) continue; vec2 w = (u-D[i].xy)*a; float d2 = dot(w,w);
    so += D[i].w*exp(-d2/(.004+.003*g))*smoothstep(0.,.6,g)*exp(-g*.3); dp += w*D[i].w*exp(-d2*26.)*smoothstep(0.,.9,g)*exp(-g*.42)*.55; }
  vec2 fr = (no(u*1.9+vec2(T*.019,T*.011)).rg-.5)*.0020*K; vec3 c = ph(u+fr);
  float la = exp(-pow((u.x-.447)/(.075+.16*max(u.y,0.)),2.))*smoothstep(.62,-.02,u.y), re = .92+.08*sin(T*.21)+.05*sin(T*.083);
  c *= 1.12; c += c*la*.12*re + vec3(.085,.055,.028)*la*re*(.6+.7*br(u*vec2(.8,1.2),T*.012));
  float qt = .62+.38*smoothstep(0.,.5,E); vec2 p = u*a-dp; so = clamp(so,0.,1.);
  vec3 f = neige(p)*qt*(1.-so*.92)*mix(.8,1.,K); float li = clamp(la*1.5,0.,1.);
  c = mix(c, vec3(.150,.140,.150)+vec3(.10,.07,.04)*la, .10*qt); // l'air chargé de neige
  c += mix(vec3(.34,.36,.43), vec3(1.30,1.04,.74), li)*(f.x*mix(.75,1.1,li)+f.y+f.z*mix(.55,.9,li));
  c = mix(c, c*vec3(.80,.92,1.22), smoothstep(.5,1.,E)*(1.-la)*.75);
  fin(c);
}`;

// Un lieu simple à partir d'une photo et de son masque : R eau, V nuages ou brume, B feuillage. Pour ajouter un lieu, il suffit de ces deux images.
OMBRES.photo = COMMUN + EAU + `
uniform float Hz, Et; uniform vec4 Cv; uniform vec3 So; // horizon de l'eau, scintillement ; nuages : vitesse x, y, durée, brume ; teinte du soir
void main(){
  vec2 u = v*U.xy+U.zw; vec3 m = texture(M,u).rgb;
  vec2 fr = m.b > .01 ? (vec2(sin(T*.47+u.y*2.3)+.5*sin(T*.83+u.x*3.1), .5*sin(T*.39+u.x*2.7))*.0042+(no(u*1.6+vec2(T*.024,T*.015)).rg-.5)*.0060)*m.b*K : vec2(0.);
  vec3 e = m.r > .01 ? eau(u, Hz, vec2(0.), 0.) : vec3(0.); vec2 q = u+fr+e.xy*m.r; vec3 c = ph(q);
  if(m.g > .01){ vec2 d = (Cv.xy+(no(u*.6).rg-.5)*.012)*K; float a = fract(T/Cv.z), b = fract(a+.5); c = mix(c, mix(ph(u-d*(a-.5)*m.g), ph(u-d*(b-.5)*m.g), abs(a*2.-1.)), m.g); }
  float l = dot(c,vec3(.33)); c += e.z*m.r*(.5+l);
  if(Et > 0.){ float d = max((u.y-Hz)/(1.-Hz),0.), z = 1./(d+.075); vec2 p = vec2((u.x-.5)*z*4.2, z*6.5); float s = no(p*.21+vec2(T*.021,T*.050)).r*no(p*.37-vec2(T*.034,-T*.027)).g; c += vec3(1.,.86,.60)*smoothstep(.34,.60,s)*smoothstep(.42,.85,l)*m.r*Et; }
  float a = br(vec2(u.x*.6,u.y*1.1), T*.0085), b = br(vec2(u.x*1.1+.4,u.y*2.1), -T*.0115);
  c = mix(c, vec3(.78,.82,.87)*(.35+.75*smoothstep(.0,.55,l+.2)), clamp((smoothstep(.36,.74,a)*.6+smoothstep(.42,.80,b)*.4)*m.g*Cv.w,0.,.85));
  float or_ = exp(-pow((E-.5)/.22,2.)); c = mix(c, c*vec3(1.12,1.02,.90), or_*.6); c = mix(c, c*So, smoothstep(.60,1.,E)*.9);
  fin(c);
}`;

// La lune ne bouge pas : ce sont les nuages qui défilent devant elle, et sa lumière les traverse là où ils sont minces.
OMBRES.lune = COMMUN + `
void main(){
  float a = R.x/R.y; vec2 p = vec2(v.x*a,v.y), w = p-vec2(.5*a,.36); float r = length(w), to = 0.;
  vec2 q = p*vec2(1.852,1.)*.60, g = vec2(T*.0062,-T*.0002)*K;
  vec2 u = v*U.xy+U.zw; for(int i=0;i<8;i++){ float t=T-D[i].z; if(D[i].w<=0.||t>14.) continue; vec2 z=(v-(D[i].xy-U.zw)/U.xy)*vec2(a,1.); to += D[i].w*exp(-dot(z,z)*(70.-t*3.5))*smoothstep(0.,1.4,t)*exp(-t*.20); }
  float d1 = texture(P,q+vec2(.05,.10)-g).r, d2 = texture(P,q*.55+vec2(.42,.31)-g*.45).r; float d = clamp(smoothstep(.10,.98,d1)*.95+(d2-.40)*.42,0.,1.)*(1.-min(to,1.)*.85);
  float tr = exp(-d*2.3), il = .82*exp(-r*7.5)+.44*exp(-r*2.9)+.055;
  vec3 c = vec3(.012,.017,.032)+vec3(.05,.07,.11)*exp(-r*3.)*.6;
  vec2 s = p*62., id = floor(s), h = fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3))))*43758.5453); c += smoothstep(.09,.0,length(fract(s)-.5-(h-.5)*.7))*step(.72,fract(h.x*17.3))*(.2+.6*h.y)*(.75+.25*sin(T+h.y*50.))*tr*tr*smoothstep(.10,.30,r);
  c += d*(1.-.42*d)*il*mix(vec3(.62,.72,.92),vec3(1.,.95,.86),exp(-r*8.))*1.35;
  float R0 = .036, di = smoothstep(R0,R0-.0016,r); vec2 z = w/R0; float me = no(z*.085+vec2(.31,.62)).r*.65+no(z*.23+.2).g*.35;
  vec3 lu = vec3(1.02,.99,.92)*(1.-.36*smoothstep(.44,.60,me))*(.80+.20*sqrt(max(1.-dot(z,z),0.)));
  c = mix(c, lu*(.34+.78*tr)+c*.42, di); c += vec3(.95,.90,.78)*exp(-max(r-R0,0.)*40.)*.40*tr*(1.-di);
  fin(c*mix(1.,.86,smoothstep(.6,1.,E)));
}`;

// ---------- ce qu'on ajoute par-dessus un lieu ----------
OMBRES.meteo = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 R; uniform float T, F, K; uniform vec4 Q; // pluie, neige, brume, lucioles
uniform vec4 U, D[8]; uniform sampler2D S, N;
float ha(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec4 no(vec2 u){ return texture(N,u); }
float traits(vec2 w, float n, float vi, float g){ w.x += w.y*.055; float c = floor(w.x*n), h = ha(vec2(c,g)), y = w.y*(2.1+.9*h)-T*vi*(.85+.35*h)+h*9., k = floor(y); y = fract(y);
  float x = abs(fract(w.x*n)-.5-(ha(vec2(c,k+g))-.5)*.5); return step(.45,ha(vec2(c+3.,k+g)))*smoothstep(.10,.0,x)*smoothstep(.80,.985,y)*smoothstep(1.,.985,y)*(.4+.6*h); }
`+NEIGE+`
void main(){
  float a = R.x/R.y; vec2 w = vec2(v.x*a,v.y); vec3 c = texture(S,vec2(v.x,1.-v.y)).rgb, am = textureLod(S,vec2(.5),9.).rgb; float lm = dot(am,vec3(.33)); vec2 dp = vec2(0.); float so = 0.;
  for(int i=0;i<8;i++){ float g=T-D[i].z; if(D[i].w<=0.||g>12.) continue; vec2 z = (v-(D[i].xy-U.zw)/U.xy)*vec2(a,1.); float d2 = dot(z,z); so += D[i].w*exp(-d2/(.004+.003*g))*smoothstep(0.,.6,g)*exp(-g*.3); dp += z*D[i].w*exp(-d2*26.)*smoothstep(0.,.9,g)*exp(-g*.42)*.55; }
  so = clamp(so,0.,1.);
  if(Q.x > .01){ vec3 vo = mix(am, vec3(lm)*vec3(.94,1.,1.06), .6)*1.12; float n = no(vec2(w.x*.9+w.y*.05,w.y*.22-T*.55)).r*.6+no(vec2(w.x*2.3,w.y*.35-T*.8)).g*.4;
    c = mix(c, c*vec3(.86,.90,.94), Q.x*.7); c = mix(c, vo, Q.x*(.10+.22*smoothstep(.40,.78,n))*smoothstep(1.15,.25,v.y));
    float t = traits(w,150.,3.0,1.)*.34+traits(w,95.,3.7,5.)*.42+traits(w,52.,4.6,9.)*.42+traits(w,26.,5.6,13.)*.26; c += t*Q.x*(vec3(.10,.11,.12)+am*.75)*mix(.75,1.,K); }
  if(Q.y > .01){ vec3 f = neige(w-dp)*Q.y*(1.-so*.92), lo = textureLod(S,vec2(v.x,1.-v.y),6.).rgb, ci = mix(vec3(lm),am,.35)*vec3(.97,1.,1.04); float ld = dot(lo,vec3(.33)), vo = no(vec2(w.x*.5-T*.012,w.y*.35-T*.034)).r;
    c = mix(c, mix(vec3(dot(c,vec3(.33))),c,.62), Q.y); c = mix(c, ci*1.12+.03, Q.y*(.16+.20*smoothstep(.35,.70,vo))*smoothstep(1.25,.2,v.y)); // ciel de neige : moins de couleurs, lointains voilés
    vec3 bl = vec3(.95,.98,1.03)*clamp(.10+lm*.85+ld*.42,0.,.97); c = mix(c, bl, clamp(f.x*.80+f.y*.92,0.,.95)); c = mix(c, bl, clamp(f.z,0.,.5)); }
  if(Q.z > .01){ float n = no(vec2(w.x*.55+T*.0085,w.y*.9+T*.001)).r*.6+no(vec2(w.x*1.2-T*.012,w.y*1.9)).g*.4, m = no(vec2(w.x*.32-T*.006+.5,w.y*.6)).b;
    float b = (smoothstep(.30,.75,n)*.70+smoothstep(.35,.75,m)*.35+.10)*mix(.55,1.,smoothstep(.15,.75,v.y))*(1.-so*.9); c = mix(c, mix(am,vec3(lm),.5)*1.10+vec3(.10)*smoothstep(.05,.4,lm), clamp(b*Q.z,0.,.80)); }
  if(Q.w > .01) for(int i=0;i<20;i++){ float f = float(i), h = fract(f*.618+.1), k = fract(f*.377+.2); vec2 l = vec2((.06+.88*h)*a, .42+.50*k)+vec2(sin(T*.13+f*2.1)+sin(T*.071+f)+.4*sin(T*.37+f*3.),cos(T*.11+f*1.7)+.5*cos(T*.29+f))*vec2(.032,.022);
    float r = length(w-l), e = pow(max(0.,sin(T*(.36+.12*h)+f*1.9)),3.)*Q.w, z = .6+.8*k; c += vec3(.84,1.,.40)*e*(smoothstep(.0030*z,.0006,r)+exp(-r*110./z)*.42+exp(-r*26./z)*.055); }
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))+fract(T)*7.)*43758.5453); o = vec4(c*F+(g-.5)/220.,1.);
}`;
OMBRES.vitre = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 R; uniform float T, F, I; uniform sampler2D S, G, A, N; // S : le lieu, vu à travers la vitre
vec3 vu(vec2 u, float l){ u = clamp(u,.004,.996); return textureLod(S,vec2(u.x,1.-u.y),l).rgb; }
vec3 flou(vec2 u, float r, float l){ vec3 c = vu(u,l); float a = R.x/R.y; for(int i=0;i<8;i++){ float t = float(i)*.7854+.3; c += vu(u+vec2(cos(t)/a,sin(t))*r*(mod(float(i),2.)<.5?1.:.58),l); } return c/9.; }
void main(){
  float a = R.x/R.y, l = dot(textureLod(S,vec2(.5),10.).rgb,vec3(.33)), cl = smoothstep(.06,.42,l); vec2 w = vec2(v.x*a,v.y);
  float b0 = texture(A,v).r, b = b0*(.82+.36*texture(N,w*1.3).r);
  vec3 net = mix(flou(v,.0075,2.4), vu(v,1.), smoothstep(.17,.03,b0)*.9), bl = mix(vec3(l)*vec3(.95,1.05,1.25)+.035, vec3(.80,.83,.86)*(.35+.65*cl), cl);
  vec3 c = mix(net, mix(flou(v,.034,4.6)*mix(1.15,1.,cl), bl, mix(.18,.42,cl)), clamp(b,0.,1.));
  vec4 g = texture(G,v); float k = smoothstep(.30,.72,g.a);
  if(k > 0.){ vec2 n = (g.rg/max(g.a,.01)-.5)*2.; vec3 d = vu(v-n*vec2(1./a,1.)*.17, 1.5); float bo = smoothstep(.55,1.,length(n));
    d *= mix(1.10,.50,bo*smoothstep(-.5,.7,-n.y)); d += mix(vec3(.05,.065,.09),vec3(.28),cl)*bo*smoothstep(.1,.9,n.y)*.75; d += smoothstep(.16,.05,length(n-vec2(-.30,-.42)))*mix(.20,.55,cl); c = mix(c,d,k); }
  float gr = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))+fract(T)*7.)*43758.5453); vec2 e = v-.5; c *= 1.-dot(e,e)*.30; o = vec4(c*F+(gr-.5)/200.,1.);
}`;
