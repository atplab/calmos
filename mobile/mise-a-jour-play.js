/* Message « Installe la dernière version » (app Android seulement) : renvoie vers le Play Store tant que la version installée est plus ancienne que MIN. */
(function () {
  var MIN = 7,
    ID = "com.nextonset.calmos",
    URL = "https://play.google.com/store/apps/details?id=" + ID,
    K = "nds:upd:later",
    DELAI = 7 * 864e5;
  var C = window.Capacitor;
  var apercu = location.hash === "#maj";
  if (!apercu && (!C || !C.isNativePlatform || !C.isNativePlatform())) return;
  var zeni = function () { return window.zeniNoel(); }, fond = function () { return window.fondNoel(); };
  function css() {
    if (document.getElementById("updcss")) return;
    var s = document.createElement("style");
    s.id = "updcss";
    s.textContent =
      "#updm{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,12,30,.78);backdrop-filter:blur(4px)}" +
      "#updm .c{position:relative;width:min(92vw,360px);max-height:94vh;overflow:auto;text-align:center;color:#fff;padding:14px 16px 18px;border-radius:22px;border:2px solid #ffd9a0;box-shadow:0 12px 40px rgba(0,0,0,.55);background:linear-gradient(180deg,#0b2a4f 0%,#14507a 55%,#1d6a5a 100%)}" +
      "#updm .bg{position:absolute;inset:0;pointer-events:none;border-radius:20px;overflow:hidden}#updm .bg svg{width:100%;height:100%}" +
      "#updm .c>*:not(.bg){position:relative}" +
      "#updm .x{position:absolute;top:8px;left:50%;margin-left:-17px;width:34px;height:34px;padding:0;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font-size:20px;line-height:34px;border:1px solid rgba(255,255,255,.5)}" +
      "#updm .z{width:170px;height:200px;margin:34px auto 10px}" +
      "#updm .t{margin-top:6px;padding:12px 12px 14px;border-radius:16px;background:rgba(5,16,40,.72)}" +
      "#updm h2{margin:0 0 8px;font-size:21px}#updm p{margin:0 0 8px;font-size:15px;line-height:1.4}#updm p.s{font-size:13px;opacity:.9;margin:0}" +
      "#updm button{cursor:pointer;font:inherit}#updm .ok{display:block;width:100%;margin-top:12px;padding:13px;border:0;border-radius:14px;font-size:16px;font-weight:700;background:linear-gradient(180deg,#ff5468,#d81e3a);color:#fff;box-shadow:0 3px 0 #8f1126}";
    document.head.appendChild(s);
  }
  function show() {
    if (document.getElementById("updm")) return;
    css();
    var d = document.createElement("div");
    d.id = "updm";
    d.innerHTML =
      '<div class="c"><div class="bg">' + fond() + '</div><button class="x" aria-label="Fermer">✕</button><div class="z">' + zeni() + '</div><div class="t"><h2>🎄 Nouvelle version !</h2>' +
      "<p>Installe la dernière version de Calmos sur le Play Store pour profiter des nouveautés et du <b>mode de Noël dès le 1<sup>er</sup> décembre</b>.</p>" +
      '<p class="s">Tu peux fermer ce message (✕) et garder ta version actuelle, mais tu ne recevras plus aucune mise à jour tant qu’elle n’est pas installée.</p>' +
      '<button class="ok">Installer sur le Play Store</button></div></div>';
    d.querySelector(".ok").onclick = function () {
      window.location.href = URL;
    };
    d.querySelector(".x").onclick = function () {
      try { localStorage.setItem(K, String(Date.now())); } catch (e) {}
      d.remove();
    };
    document.body.appendChild(d);
  }
  function go() {
    try {
      var t = +localStorage.getItem(K) || 0;
      if (t && Date.now() - t < DELAI) return;
    } catch (e) {}
    var d = new Date(2026, 10, 30, 12, 0, 0).getTime() - Date.now();
    setTimeout(show, Math.max(3500, d));
  }
  if (apercu) return setTimeout(show, 1500);
  var A = (C.Plugins || {}).App;
  if (A && A.getInfo) {
    A.getInfo().then(function (i) { if ((parseInt(i && i.build, 10) || 0) < MIN) go(); }, go);
  } else go();
})();
