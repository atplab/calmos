// Vérifie la musique du canal avec une Web Audio factice : 12 décors, ~3 min de musique chacun, coup / arrêt / sortie, réglages.
const fs = require("fs"), vm = require("vm"), path = require("path");
const D = require("../games/canal/decors.js");
let nodes = 0, starts = 0, bad = 0;
const par = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
const node = () => (nodes++, { gain: par(), frequency: par(), Q: par(), detune: par(), delayTime: par(), connect() {}, start() { starts++; }, stop() {}, type: "", buffer: null, loop: false });
const AC = { currentTime: 0, sampleRate: 8000, state: "running", createGain: node, createOscillator: node, createBiquadFilter: node, createDelay: node, createBufferSource: node,
  createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
const pf = { music: true, sfx: true };
for (const f of ["Gain", "Oscillator", "BiquadFilter", "Delay", "BufferSource"]) AC["create" + f] = () => Object.assign(node(), { context: AC });
const ctx = { AC, AM: AC, mg: node(), mgm: node(), music: node(), prefs: () => pf, bgOn: () => false, apply() {}, document: { hidden: false }, window: {}, Math, Date, console, setTimeout, clearTimeout };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../games/canal/musique.js"), "utf8") + "\n;globalThis.M = cnlMu; globalThis.S = window.cnlSon;", ctx);
const M = ctx.M, S = ctx.window.cnlSon;
const ok = (c, m) => c || (bad++, console.log("ÉCHEC :", m));
ok(typeof S === "function", "window.cnlSon défini");
S("coup", 1); ok(nodes < 5, "aucun son hors partie");
for (let i = 0; i < D.nombre; i++) {
  const d = D.decor(i * 5 + 1);
  M.set(false); M.decor(d.mu, d.graine); M.set(true); M.s = 0; M.t = 0; M.hold = 0; AC.currentTime = 0;
  const n0 = nodes;
  for (let k = 0; k < 1800; k++) { AC.currentTime += 0.1; M.loop(); clearTimeout(M.T); }
  ok(nodes > n0 + 200, "décor " + i + " joue");
  ["coup", "arret", "sortie"].forEach((k) => S(k, i % 4));
  for (let k = 0; k < 120; k++) { AC.currentTime += 0.1; M.loop(); clearTimeout(M.T); }
  ok(M.hold > 0 && M.s < 32, "reprend après la sortie");
}
pf.music = false; const n1 = nodes; M.loop(); clearTimeout(M.T); AC.currentTime += 1; M.loop(); clearTimeout(M.T);
ok(nodes === n1, "musique coupée : aucun instrument"); S("arret", 0); ok(nodes > n1, "clapotis gardés musique coupée");
pf.sfx = false; const n2 = nodes; S("arret", 0); ok(nodes === n2, "effets coupés : silence");
M.set(false); clearTimeout(M.T);
console.log(bad ? "bad " + bad : "OK musique (" + D.nombre + " décors, " + nodes + " nœuds, " + starts + " départs)");
process.exit(bad ? 1 : 0);
