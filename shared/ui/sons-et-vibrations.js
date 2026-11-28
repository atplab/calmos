function sfx(e = 520, t = 0.25) {
  if (!AC || !mg || !prefs().sfx) return;
  if ("object" == typeof xmMu && xmMu.on) return xmMu.fx(e, t);
  if ("object" == typeof aqMu && aqMu.on) return aqMu.fx(e, t);
  const a = AC.createOscillator(),
    s = AC.createGain(),
    n = AC.currentTime;
  ((a.frequency.value = e), (t = Math.max(t, 0.09)));
  const o = Math.min(0.006, t / 4);
  (s.gain.setValueAtTime(0, n),
    s.gain.linearRampToValueAtTime(0.2, n + o),
    s.gain.setTargetAtTime(0, n + o, t / 6),
    a.connect(s),
    s.connect(mg),
    a.start(n),
    a.stop(n + t + 0.2));
}
const vib = (e) => {
  prefs().vib && navigator.vibrate && navigator.vibrate(e);
};
// Glisser sur une grille (Mots cachés, Labyrinthe) : le jeu en cours expose wsG { down, move, up, cancel, … }.
