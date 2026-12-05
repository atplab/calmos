// Vérifie le son de Ricochets avec une Web Audio factice : 10 lieux × 4 heures (~2 min chacun), tous les événements,
// réglages Musique / Effets, jeu fermé, nombre de nœuds créés par seconde.
const fs = require("fs"),
  vm = require("vm"),
  path = require("path");
let nodes = 0,
  bad = 0;
const par = () => ({
  value: 0,
  setValueAtTime() {},
  linearRampToValueAtTime() {},
  exponentialRampToValueAtTime(v) {
    if (!(v > 0)) throw new Error("rampe exponentielle vers " + v);
  },
  setTargetAtTime() {},
  cancelScheduledValues() {},
});
const node = () => (
  nodes++,
  {
    gain: par(),
    frequency: par(),
    Q: par(),
    detune: par(),
    delayTime: par(),
    pan: par(),
    playbackRate: par(),
    connect() {},
    start() {},
    stop() {},
    type: "",
    buffer: null,
    loop: false,
  }
);
const AC = {
  currentTime: 0,
  sampleRate: 8000,
  state: "running",
  createGain: node,
  createOscillator: node,
  createBiquadFilter: node,
  createDelay: node,
  createBufferSource: node,
  createStereoPanner: node,
  createConvolver: node,
  createBuffer: (c, n, sr) => ({ duration: n / (sr || 8000), getChannelData: () => new Float32Array(n) }),
};
const pf = { music: true, sfx: true };
let ouvert = true,
  e = 20;
const body = { classList: { contains: (c) => c === "rcOn" && ouvert } };
const RICO = {
  ciel: () => ({ e }),
  pierre: () => ({ p: [2, 0, 30] }),
  cam: { pos: [0, 1.6, 0], m: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
  rebonds: () => 3,
  volcan: () => 0.5,
};
const ctx = {
  AC,
  mg: node(),
  music: node(),
  prefs: () => pf,
  bgOn: () => false,
  apply() {},
  document: { hidden: false, body },
  window: { RICO },
  RICO,
  performance: { now: () => AC.currentTime * 1000 },
  Math,
  Date,
  console,
  setTimeout: () => 1,
  clearTimeout() {},
};
vm.createContext(ctx);
vm.runInContext(
  fs.readFileSync(path.join(__dirname, "../games/ricochets/sons.js"), "utf8") +
    fs.readFileSync(path.join(__dirname, "../games/ricochets/musique.js"), "utf8") +
    "\n;globalThis.M = rcMu; globalThis.A = RCA;",
  ctx,
);
ctx.M.synchrone = true;
const M = ctx.M,
  A = ctx.A;
const ok = (c, m) => c || (bad++, console.log("ÉCHEC :", m));
const tourne = (s) => {
  for (let k = 0; k < s * 5.5; k++) {
    AC.currentTime += 0.18;
    M.T = 0;
    M.boucle();
  }
};
const LIEUX = [
  "lac",
  "etang",
  "montagne",
  "crique",
  "fjord",
  "automne",
  "riviere",
  "volcan",
  "lagune",
  "givre",
];
const EV = [
  "lancer",
  "rebond",
  "plouf",
  "record",
  "mode",
  "vague",
  "feuille",
  "souffle",
  "sable",
  "glace",
  "pose",
  "eruption",
  "cible",
  "nenuphar",
  "etoile",
  "pierre",
];
M.set(true);
let max = 0;
LIEUX.forEach((l, i) => {
  A.ambiance(l, "niveaux", { meteo: ["brume", "neige", "feuilles", null][i % 4] });
  [-12, 1, 25, 3].forEach((h) => {
    e = h;
    const n0 = nodes;
    tourne(120);
    const ps = (nodes - n0) / 120;
    max = Math.max(max, ps);
    ok(nodes > n0 + 60, l + " à " + h + "° : ça joue");
    ok(ps < 80, l + " à " + h + "° : " + ps.toFixed(1) + " nœuds/s (trop)");
  });
  ok(M.pret(), l + " : sons calculés prêts");
  const lits = Object.keys(M.L.B).join(",");
  ok(!M.prof().vent || /vent/.test(lits), l + " : vent en boucle (" + lits + ")");
  EV.forEach((k) => A.evenement(k, Math.random()));
  for (let k = 0; k < 30; k++) (A.stabilite(k / 30), tourne(0.2));
});
console.log("max " + max.toFixed(1) + " nœuds/s");
pf.music = false;
pf.sfx = false;
const n1 = nodes;
tourne(30);
EV.forEach((k) => A.evenement(k, 1));
ok(nodes === n1, "tout coupé : aucun son (" + (nodes - n1) + ")");
pf.sfx = true;
ouvert = false;
M.set(false);
const n2 = nodes;
tourne(10);
A.evenement("rebond", 1);
ok(nodes === n2, "jeu fermé, musique coupée : silence (" + (nodes - n2) + ")");
pf.music = true;
M.set(true);
const n3 = nodes;
tourne(60);
ok(nodes > n3, "lecteur : la musique joue hors du jeu");
console.log(bad ? bad + " échec(s)" : "OK");
