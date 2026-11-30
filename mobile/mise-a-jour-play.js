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
  var zeni =
    '<svg viewBox="0 0 200 170" width="100%" height="100%" aria-hidden="true">' +
    '<defs><radialGradient id="zgb" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6ff"/></radialGradient></defs>' +
    '<g fill="#fff"><circle cx="22" cy="30" r="3"/><circle cx="170" cy="22" r="2.5"/><circle cx="184" cy="84" r="3"/><circle cx="14" cy="96" r="2.5"/><circle cx="150" cy="52" r="2"/><circle cx="46" cy="14" r="2"/></g>' +
    '<ellipse cx="100" cy="160" rx="62" ry="8" fill="#fff" opacity=".9"/>' +
    '<ellipse cx="42" cy="104" rx="11" ry="7" fill="#c9b8ff" transform="rotate(-25 42 104)"/><ellipse cx="158" cy="104" rx="11" ry="7" fill="#c9b8ff" transform="rotate(25 158 104)"/>' +
    '<ellipse cx="78" cy="152" rx="11" ry="6" fill="#c9b8ff"/><ellipse cx="122" cy="152" rx="11" ry="6" fill="#c9b8ff"/>' +
    '<ellipse cx="100" cy="108" rx="58" ry="48" fill="url(#zgb)" stroke="#8fe9ff" stroke-width="5"/>' +
    '<path d="M44 66 Q100 -6 158 62 Q150 70 140 66 Q100 40 58 72 Z" fill="#e5293f"/>' +
    '<path d="M40 66 Q100 78 162 62 Q166 76 156 80 Q100 92 44 82 Q34 76 40 66Z" fill="#fff"/>' +
    '<circle cx="152" cy="30" r="9" fill="#fff"/>' +
    '<circle cx="78" cy="106" r="7" fill="#141433"/><circle cx="122" cy="106" r="7" fill="#141433"/><circle cx="80" cy="103" r="2.5" fill="#fff"/><circle cx="124" cy="103" r="2.5" fill="#fff"/>' +
    '<ellipse cx="62" cy="124" rx="8" ry="5" fill="#ff8ab8"/><ellipse cx="138" cy="124" rx="8" ry="5" fill="#ff8ab8"/>' +
    '<path d="M86 122 Q100 138 114 122" fill="none" stroke="#141433" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M100 2 l3.2 7 7.6.8-5.7 5.2 1.7 7.5-6.8-3.9-6.8 3.9 1.7-7.5-5.7-5.2 7.6-.8z" fill="#ffd32a" transform="translate(-12 -2) scale(1.25)"/>' +
    '<g fill="#e5293f" stroke="#fff" stroke-width="2"><circle cx="30" cy="140" r="5"/><circle cx="170" cy="140" r="5"/></g>' +
    "</svg>";
  function css() {
    if (document.getElementById("updcss")) return;
    var s = document.createElement("style");
    s.id = "updcss";
    s.textContent =
      "#updm{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(6,16,40,.72);backdrop-filter:blur(4px)}" +
      "#updm .c{width:min(92vw,360px);max-height:94vh;overflow:auto;text-align:center;color:#fff;padding:16px 18px 18px;border-radius:22px;background:linear-gradient(180deg,#1b5a8c,#0d2f5e);border:2px solid #bfe9ff;box-shadow:0 12px 40px rgba(0,0,0,.5)}" +
      "#updm .z{width:180px;height:152px;margin:0 auto 4px}" +
      "#updm h2{margin:0 0 8px;font-size:21px}#updm p{margin:0 0 8px;font-size:15px;line-height:1.4}#updm p.s{font-size:13px;opacity:.85}" +
      "#updm button{display:block;width:100%;margin-top:10px;padding:13px;border:0;border-radius:14px;font:inherit;font-size:16px;font-weight:700;cursor:pointer}" +
      "#updm .ok{background:linear-gradient(180deg,#ff5468,#d81e3a);color:#fff}#updm .no{background:rgba(255,255,255,.14);color:#e6f4ff;font-weight:500;font-size:14px}";
    document.head.appendChild(s);
  }
  function show() {
    if (document.getElementById("updm")) return;
    css();
    var d = document.createElement("div");
    d.id = "updm";
    d.innerHTML =
      '<div class="c"><div class="z">' + zeni + "</div><h2>🎄 Nouvelle version !</h2>" +
      "<p>Installe la dernière version de Calmos sur le Play Store pour profiter des nouveautés et du <b>mode de Noël dès le 1<sup>er</sup> décembre</b>.</p>" +
      '<p class="s">Tu peux la refuser et garder ta version actuelle, mais tu ne recevras plus aucune mise à jour tant qu’elle n’est pas installée.</p>' +
      '<button class="ok">Installer sur le Play Store</button><button class="no">Garder ma version actuelle</button></div>';
    d.querySelector(".ok").onclick = function () {
      window.location.href = URL;
    };
    d.querySelector(".no").onclick = function () {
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
