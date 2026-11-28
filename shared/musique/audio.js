let AC;
let mg;
let music;
let PLK = null;
let PLPA = !1;
const bgOn = () => !(!PLK || !1 === prefs().pbg);
function acHold() {
  try {
    "function" == typeof plTone && (plTone(!0), (AC.__tn = 1));
  } catch (e) {}
}
function acFree() {
  try {
    AC && AC.__tn && (!PLK || PLPA) && (plTone(!1), (AC.__tn = 0));
  } catch (e) {}
  if (AC && AC.__md) {
    try {
      (mg.connect(AC.destination), AC.__md.pause(), (AC.__md.srcObject = null));
    } catch (e) {}
    AC.__md = null;
  }
}
(document.addEventListener("visibilitychange", () => {
  try {
    bgOn() && document.hidden ? acHold() : acFree();
  } catch (e) {}
}),
  document.addEventListener("visibilitychange", () => {
    try {
      PLK && PLPA && plApply();
    } catch (e) {}
    try {
      if (!AC) return;
      if (document.hidden) {
        if (bgOn()) return;
        (mg.gain.cancelScheduledValues(AC.currentTime),
          mg.gain.setTargetAtTime(0, AC.currentTime, 0.025),
          clearTimeout(window.__acT),
          (window.__acT = setTimeout(() => {
            document.hidden && !bgOn() && AC.suspend();
          }, 200)));
      } else
        (clearTimeout(window.__acT), "suspended" === AC.state ? AC.resume().then(apply, apply) : apply());
    } catch (e) {}
  }));
const stMus = (k) => (on) => {
  if ("object" != typeof prMu) return;
  if (on) ((prMu.nk = k), (prMu.__pl = 1), prMu.set(!0));
  else if (prMu.__pl && !(PLK && !PLPA && /^pr\d+$/.test(PLK))) {
    prMu.__pl = 0;
    prMu.set(!1);
  }
};
