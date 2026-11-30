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
  function zeni() {
    var g = typeof GUYSVG === "string" ? GUYSVG.replace(/id="(\w+)"/g, 'id="u$1"').replace(/url\(#(\w+)\)/g, "url(#u$1)") : "";
    return (
      '<svg viewBox="-34 -72 68 80" width="100%" height="100%" aria-hidden="true"><ellipse cx="0" cy="1" rx="22" ry="3.4" fill="#fff" opacity=".9"/>' +
      g +
      '<g transform="translate(-8 -37) rotate(-22)"><path d="M-9 0Q-7 -15 5 -17Q12 -17 14 -9Q6 -12 5 0Z" fill="#e5293f"/><rect x="-11" y="-2.5" width="24" height="5.5" rx="2.7" fill="#fff"/><circle cx="14.5" cy="-9" r="3" fill="#fff"/></g></svg>'
    );
  }
  function fond() {
    var f = "", i, x, y;
    for (i = 0; i < 34; i++) {
      x = (i * 53) % 100; y = (i * 37 + 11) % 100;
      f += '<circle cx="' + x + '%" cy="' + y + '%" r="' + (1 + (i % 3) * 0.9) + '" fill="#fff" opacity="' + (0.35 + (i % 4) * 0.15) + '"/>';
    }
    var lum = "";
    ["#ff5468", "#ffd32a", "#5fe08a", "#6ec6ff", "#ff9bd0"].forEach(function (c, k) {
      for (i = 0; i < 4; i++) lum += '<circle cx="' + (k * 4 + i) * 5.3 + '%" cy="' + (14 + 4 * Math.sin((k * 4 + i) * 0.9)) + '" r="3.4" fill="' + c + '"/>';
    });
    return (
      '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><svg x="0" y="0" width="100" height="100" viewBox="0 0 100 100">' + f.replace(/%/g, "") + "</svg></svg>" +
      '<svg style="position:absolute;left:0;top:0" width="100%" height="30" preserveAspectRatio="none"><path d="M0 8Q50 26 100 8" fill="none"/><rect width="100%" height="2" y="6" fill="#2d6b3a" opacity=".9"/>' + lum + "</svg>" +
      '<svg style="position:absolute;left:0;bottom:0" width="100%" height="70" viewBox="0 0 300 70" preserveAspectRatio="none"><path d="M0 70V50Q60 38 150 48T300 44V70Z" fill="#eaf6ff" opacity=".95"/>' +
      '<g fill="#0d4a30"><path d="M30 52l14-34 14 34z"/><path d="M250 50l12-30 12 30z"/><path d="M60 54l9-22 9 22z"/></g></svg>'
    );
  }
  function css() {
    if (document.getElementById("updcss")) return;
    var s = document.createElement("style");
    s.id = "updcss";
    s.textContent =
      "#updm{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,12,30,.78);backdrop-filter:blur(4px)}" +
      "#updm .c{position:relative;width:min(92vw,360px);max-height:94vh;overflow:auto;text-align:center;color:#fff;padding:14px 16px 18px;border-radius:22px;border:2px solid #ffd9a0;box-shadow:0 12px 40px rgba(0,0,0,.55);background:linear-gradient(180deg,#0b2a4f 0%,#14507a 55%,#1d6a5a 100%)}" +
      "#updm .bg{position:absolute;inset:0;pointer-events:none;border-radius:20px;overflow:hidden}#updm .bg svg{width:100%;height:100%}" +
      "#updm .c>*:not(.bg){position:relative}" +
      "#updm .x{position:absolute;top:8px;right:8px;width:34px;height:34px;padding:0;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font-size:20px;line-height:34px;border:1px solid rgba(255,255,255,.5)}" +
      "#updm .z{width:170px;height:200px;margin:2px auto 10px}" +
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
    setTimeout(show, 3500);
  }
  if (apercu) return setTimeout(show, 1500);
  var A = (C.Plugins || {}).App;
  if (A && A.getInfo) {
    A.getInfo().then(function (i) { if ((parseInt(i && i.build, 10) || 0) < MIN) go(); }, go);
  } else go();
})();
