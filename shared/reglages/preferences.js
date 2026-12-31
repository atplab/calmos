const DEF = {
  vol: 60,
  music: !0,
  sfx: !0,
  vib: !0,
  snow: !0,
  breath: !1,
  kbd: "qwerty",
  sky: "auto",
  bg: !1,
};
let PF = null;
const prefs = () =>
  PF ||
  (PF = (() => {
    const e = st.get("set", {}) || {},
      t = Object.assign({}, DEF, e);
    return (22 !== e.m && ((t.breath = !1), (t.m = 22), st.set("set", t)), t);
  })());
const savePrefs = () => st.set("set", prefs());
function audio() {
  if (AC) ("suspended" === AC.state && AC.resume(), "suspended" === AM.state && AM.resume());
  else
    try {
      ((AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: SONLAT.fx })),
        (mg = AC.createGain()),
        (mg.gain.value = prefs().vol / 100),
        mg.connect(AC.destination),
        (AM = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: SONLAT.mus })),
        (AM.__mus = 1),
        (mgm = AM.createGain()),
        (mgm.gain.value = prefs().vol / 100),
        mgm.connect(AM.destination),
        SONLAT.suivre(AC, "fx"),
        SONLAT.suivre(AM, "mus"),
        (music = AM.createGain()),
        (music.gain.value = 0),
        music.connect(mgm),
        [110, 165, 220, 277.2, 330].forEach((e, t) => {
          const a = AM.createOscillator(),
            s = AM.createGain(),
            n = AM.createOscillator(),
            o = AM.createGain();
          ((a.frequency.value = e),
            (s.gain.value = 0.05),
            (n.frequency.value = 0.06 + 0.03 * t),
            (o.gain.value = 0.03),
            n.connect(o),
            o.connect(s.gain),
            a.connect(s),
            s.connect(music),
            a.start(),
            n.start());
        }),
        apply());
    } catch (e) {}
}
function apply() {
  if (!AC || !music) return;
  try {
    bgOn() && document.hidden ? acHold() : acFree();
  } catch (e) {}
  const e = prefs(),
    t = AM.currentTime;
  (mg.gain.setTargetAtTime(e.vol / 100, AC.currentTime, 0.1),
    mgm.gain.setTargetAtTime(e.vol / 100, t, 0.1),
    music.gain.setTargetAtTime(
      window.ZNON
        ? 0
        : e.music && (!PLK || ("base" === PLK && !PLPA) || (PLPA && !document.hidden))
          ? ("object" == typeof prMu && prMu.on) ||
            ("object" == typeof aqMT && aqMT.on) ||
            ("object" == typeof aqMu && aqMu.on) ||
            ("object" == typeof xmMu && xmMu.on) ||
            ("object" == typeof ttMu && ttMu.on) ||
            ("object" == typeof g2Mu && g2Mu.on) ||
            ("object" == typeof bxMu && bxMu.on) ||
            ("object" == typeof cbMu && cbMu.on) ||
            ("object" == typeof unMu && unMu.on) ||
            ("object" == typeof chMu && chMu.on) ||
            ("object" == typeof CTSND && CTSND.on()) ||
            ("object" == typeof fgMu && fgMu.on) ||
            ("object" == typeof lfMu && lfMu.on) ||
            ("object" == typeof ecMu && ecMu.on) ||
            ("object" == typeof dmMu && dmMu.on) ||
            ("object" == typeof mtMu && mtMu.on) ||
            ("object" == typeof ahMu && ahMu.on) ||
            ("object" == typeof qzMu && qzMu.on) ||
            ("object" == typeof bkMu && bkMu.on) ||
            ("object" == typeof ccMu && ccMu.on) ||
            ("object" == typeof blMu && blMu.on) ||
            ("object" == typeof soMu && soMu.on) ||
            ("object" == typeof zrMu && zrMu.on) ||
            ("object" == typeof kbMu && kbMu.on) ||
            ("object" == typeof zgMu && zgMu.on) ||
            ("object" == typeof zcMu && zcMu.on) ||
            ("object" == typeof bzMu && bzMu.on) ||
            ("object" == typeof nbMu && nbMu.on) ||
            ("object" == typeof cnlMu && cnlMu.on) ||
            ("object" == typeof tuyMu && tuyMu.on) ||
            ("object" == typeof fmyMu && fmyMu.on) ||
            ("object" == typeof vsnMu && vsnMu.on) ||
            ("object" == typeof gfMu && gfMu.on) ||
            ("object" == typeof fiMu && fiMu.on) ||
            ("object" == typeof kzMu && kzMu.on) ||
            ("object" == typeof mnMu && mnMu.on) ||
            ("object" == typeof lcMu && lcMu.on) ||
            ("object" == typeof ceMu && ceMu.on) ||
            ("object" == typeof mlMu && mlMu.on) ||
            ("object" == typeof rcMu && rcMu.on)
            ? ("object" == typeof ccMu && ccMu.on) ||
              ("object" == typeof mlMu && mlMu.on) ||
              ("object" == typeof rcMu && rcMu.on) ||
              ("object" == typeof soMu && soMu.on) ||
              ("object" == typeof unMu && unMu.on)
              ? 0
              : 0.0167
            : 0.6
          : 0,
      t,
      "object" == typeof APLM && APLM.joue() ? 0.3 : 1.2, // Aide les poissons : la musique de l'appli s'efface avant que celle du jeu entre
    ),
    "object" == typeof aqMu && aqMu.vol(e.music),
    "object" == typeof aqMT && aqMT.vol(),
    "object" == typeof xmMu && xmMu.vol(e.music),
    "object" == typeof ttMu && ttMu.vol(e.music),
    "object" == typeof g2Mu && g2Mu.vol(e.music),
    "object" == typeof bxMu && bxMu.vol(e.music),
    "object" == typeof cbMu && cbMu.vol(e.music),
    "object" == typeof unMu && unMu.vol(e.music),
    "object" == typeof chMu && chMu.vol(e.music),
    "object" == typeof CTSND && CTSND.vol(e.music),
    "object" == typeof fgMu && fgMu.vol(e.music),
    "object" == typeof lfMu && lfMu.vol(e.music),
    "object" == typeof ecMu && ecMu.vol(e.music),
    "object" == typeof dmMu && dmMu.vol(e.music),
    "object" == typeof mtMu && mtMu.vol(e.music),
    "object" == typeof ahMu && ahMu.vol(e.music),
    "object" == typeof qzMu && qzMu.vol(e.music),
    "object" == typeof bkMu && bkMu.vol(e.music),
    "object" == typeof ccMu && ccMu.vol(e.music),
    "object" == typeof blMu && blMu.vol(e.music),
    "object" == typeof soMu && soMu.vol(e.music),
    "object" == typeof zrMu && zrMu.vol(e.music),
    "object" == typeof kbMu && kbMu.vol(e.music),
    "object" == typeof zgMu && zgMu.vol(e.music),
    "object" == typeof zcMu && zcMu.vol(e.music),
    "object" == typeof bzMu && bzMu.vol(e.music),
    "object" == typeof nbMu && nbMu.vol(e.music),
    "object" == typeof cnlMu && cnlMu.vol(e.music),
    "object" == typeof tuyMu && tuyMu.vol(e.music),
    "object" == typeof fmyMu && fmyMu.vol(e.music),
    "object" == typeof vsnMu && vsnMu.vol(e.music),
    "object" == typeof gfMu && gfMu.vol(e.music),
    "object" == typeof fiMu && fiMu.vol(e.music),
    "object" == typeof kzMu && kzMu.vol(e.music),
    "object" == typeof mnMu && mnMu.vol(e.music),
    "object" == typeof lcMu && lcMu.vol(e.music),
    "object" == typeof ceMu && ceMu.vol(e.music),
    "object" == typeof rcMu && rcMu.vol(e.music));
}
