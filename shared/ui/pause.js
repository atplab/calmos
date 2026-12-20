(() => {
  try {
    const oR = window.requestAnimationFrame.bind(window),
      oC = window.cancelAnimationFrame.bind(window),
      oT = window.setTimeout,
      oCT = window.clearTimeout,
      oI = window.setInterval,
      pn = performance.now.bind(performance),
      dn = Date.now.bind(Date);
    let PZ = 0,
      OFF = 0,
      T0 = 0,
      QT = [];
    const QR = new Map();
    window.requestAnimationFrame = (cb) => {
      const id = oR((ts) => {
        if (PZ) {
          QR.set(id, cb);
          return;
        }
        QR.delete(id);
        cb(ts - OFF);
      });
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      QR.delete(id);
      oC(id);
    };
    window.setTimeout = function (f, t) {
      if (typeof f !== "function") return oT.apply(window, arguments);
      const a = Array.prototype.slice.call(arguments, 2),
        id = oT(function () {
          if (PZ) {
            QT.push({ id, f, a, th: this });
            return;
          }
          f.apply(this, a);
        }, t);
      return id;
    };
    // v2000 (batterie) : les vérifications à intervalle de 101 ms à 2 s (une vingtaine en permanence) partagent un seul
    // minuteur qui les lance ensemble (jusqu'à 40 ms en avance) au lieu de réveiller le téléphone ~55 fois par seconde,
    // et elles dorment quand l'appli est en arrière-plan (document.hidden), puis reprennent au retour.
    const oCI = window.clearInterval,
      FI = new Map();
    let fiN = 1e9,
      fiT = null,
      fiDue = Infinity;
    const fiArm = () => {
      if (document.hidden) return;
      let n = Infinity;
      for (const v of FI.values()) n = Math.min(n, v.n);
      if (n === Infinity || (fiT && n >= fiDue)) return;
      fiT && oCT(fiT);
      fiDue = n;
      fiT = oT(fiRun, Math.max(0, n - dn()));
    };
    const fiRun = () => {
      fiT = null;
      fiDue = Infinity;
      if (document.hidden) return;
      const now = dn();
      for (const [id, v] of [...FI.entries()]) {
        if (v.n > now + 40 || !FI.has(id)) continue;
        v.n += v.t;
        if (v.n < now) v.n = now + v.t;
        if (PZ) continue;
        try {
          v.f.apply(window, v.a);
        } catch (e) {
          oT(() => {
            throw e;
          }, 0);
        }
      }
      fiArm();
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        fiT && oCT(fiT);
        fiT = null;
        fiDue = Infinity;
        return;
      }
      const now = dn();
      for (const v of FI.values()) v.n = Math.min(v.n, now + 50);
      fiArm();
    });
    window.clearTimeout = function (id) {
      if (FI.delete(id)) return;
      QT = QT.filter((q) => q.id !== id);
      return oCT(id);
    };
    window.setInterval = function (f, t) {
      if (typeof f !== "function") return oI.apply(window, arguments);
      const a = Array.prototype.slice.call(arguments, 2);
      if (t > 100 && t <= 2000) {
        const id = ++fiN;
        FI.set(id, { f, a, t: +t, n: dn() + +t });
        fiArm();
        return id;
      }
      return oI(function () {
        if (!PZ) f.apply(this, a);
      }, t);
    };
    window.clearInterval = function (id) {
      if (FI.delete(id)) return;
      return oCI(id);
    };
    performance.now = () => pn() - OFF;
    Date.now = () => dn() - OFF;
    const SEL = ".zrg,.pg-planetes,.pg-match3,.ung,.vzf.game,.sog,.nbg",
      QS = ["zrQ", "zgQ", "zcQ", "bzQ", "nbQ", "back", "unBk", "ccQuit", "soBk"];
    let btn = null,
      ov = null;
    const stop = () => {
      if (!PZ) return;
      PZ = 0;
      OFF += pn() - T0 - (pn() - T0 > 0 ? 0 : 0);
      document.documentElement.classList.remove("pzon");
      ov && ov.remove();
      ov = null;
      const q = [...QR.entries()];
      QR.clear();
      q.forEach((e) => oR((ts) => e[1](ts - OFF)));
      const t = QT;
      QT = [];
      t.forEach((q) => {
        try {
          q.f.apply(q.th, q.a);
        } catch (e) {}
      });
    };
    const go = () => {
      if (PZ) return;
      PZ = 1;
      T0 = pn();
      document.documentElement.classList.add("pzon");
      ov = document.createElement("div");
      ov.id = "pzo";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-label", "Pause");
      ov.innerHTML =
        '<div class="pzc"><b>Pause</b><p>Le jeu t’attend.</p><button class="btn" id="pzr">Reprendre</button><button class="btn alt" id="pzq">Quitter</button></div>';
      document.body.appendChild(ov);
      ov.querySelector("#pzr").onclick = stop;
      ov.querySelector("#pzq").onclick = () => {
        stop();
        window.__pzq = 1;
        try {
          for (const a of QS) {
            const e = document.querySelector('#app [data-a="' + a + '"]');
            if (e) {
              e.click();
              break;
            }
          }
        } finally {
          window.__pzq = 0;
        }
      };
    };
    /* pause silencieuse (sans fenêtre) pour les tutoriels, et minuteries d'origine qui ne s'arrêtent jamais */
    window.__pzSil = {
      on: () => {
        if (PZ) return;
        PZ = 2;
        T0 = pn();
      },
      off: () => PZ === 2 && stop(),
    };
    window.__pzRaw = { rAF: oR, sT: oT, sI: oI, now: dn };
    OFF = 0;
    const st = document.createElement("style");
    st.textContent =
      ".pzon *{animation-play-state:paused!important}#pzb{position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 56px);z-index:40;width:42px;height:42px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(10,10,45,.78);box-shadow:0 0 12px rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:0}#pzb svg{width:20px;height:20px;stroke:#fff;stroke-width:3;fill:none;stroke-linecap:round}#pzb.on{display:flex}#pzo{position:fixed;inset:0;z-index:9999;background:rgba(6,6,28,.8);display:flex;align-items:center;justify-content:center}.pzc{background:rgba(24,24,70,.96);color:#fff;border-radius:20px;padding:22px 26px;text-align:center;display:flex;flex-direction:column;gap:10px;min-width:220px}.pzc b{font-size:22px}.pzc p{margin:0 0 6px;opacity:.85}";
    const init = () => {
      document.head.appendChild(st);
      btn = document.createElement("button");
      btn.id = "pzb";
      btn.setAttribute("aria-label", "Pause");
      btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>';
      btn.onclick = go;
      document.body.appendChild(btn);
      document.addEventListener(
        "click",
        (e) => {
          const b = e.target.closest && e.target.closest("#app .back[data-pz]");
          if (b && !window.__pzq) {
            e.preventDefault();
            e.stopImmediatePropagation();
            go();
          }
        },
        !0,
      );
      oI(() => {
        const on = !!document.querySelector("#app " + SEL.split(",").join(",#app "));
        const arc = !!document.querySelector("#app .zrg");
        if (on)
          document.querySelectorAll("#app .back:not([data-pz])").forEach((b) => {
            b.dataset.pz = 1;
            b.classList.add("pzbk");
            b.setAttribute("aria-label", "Pause (retour)");
          });
        btn.classList.toggle("on", on && !document.querySelector("#app .back[data-pz]"));
        // la pause silencieuse d'un tutoriel (PZ = 2) vaut aussi hors de la salle d'arcade
        if (!on && PZ === 1) stop();
        if (!on && !PZ && !(window.TU && TU.busy())) OFF = 0;
      }, 400);
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
  } catch (e) {}
})();
