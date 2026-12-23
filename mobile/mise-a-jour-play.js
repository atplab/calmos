/* Message « Nouvelle version sur le Play Store » (app Android seulement).
   play.json (publié par `npm run play` quand l'AAB est en ligne) donne le versionCode disponible ; si la version
   installée est plus ancienne, on propose de l'installer. ✕ = « plus tard » : le message revient 3 jours après.
   Aperçu dans le navigateur : index.html#maj */
(function () {
  var ID = "com.nextonset.calmos",
    URL = "https://play.google.com/store/apps/details?id=" + ID,
    PLAY = "https://atplab.github.io/calmos-updates/play.json",
    K = "nds:upd:later",
    DELAI = 3 * 864e5;
  var C = window.Capacitor;
  var apercu = location.hash === "#maj";
  if (!apercu && (!C || !C.isNativePlatform || !C.isNativePlatform())) return;
  var ZENI =
    '<svg viewBox="-28 -66 56 68" aria-hidden="true"><defs><radialGradient id="upzb" cx=".36" cy=".26" r=".98"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f7f7fb"/><stop offset="1" stop-color="#cfd3e2"/></radialGradient><radialGradient id="upzs" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffc83d"/></radialGradient><radialGradient id="upzg"><stop offset="0" stop-color="#fff3c0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient></defs><ellipse cx="0" cy="-1" rx="12" ry="2.2" fill="rgba(0,0,0,.2)"/><path d="M1 -38Q6 -46 4 -52" stroke="#a79bdc" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="4" cy="-55" r="9" fill="url(#upzg)"/><polygon points="4.0,-60.8 5.6,-57.3 9.5,-56.8 6.7,-54.1 7.4,-50.3 4.0,-52.2 0.6,-50.3 1.3,-54.1 -1.5,-56.8 2.4,-57.3" fill="url(#upzs)" stroke="#ffc83d" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z" fill="url(#upzb)"/><ellipse cx="-6.4" cy="-30" rx="3.2" ry="5.4" fill="#fff" opacity=".6" transform="rotate(18 -6.4 -30)"/><path d="M-9.2 -22q3.4 -3.8 6.8 0M2.4 -22q3.4 -3.8 6.8 0" stroke="#4a4290" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M-2.8 -16.4q2.8 2.6 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="#efb63e"><circle cx="-11.8" cy="-18.4" r="1.1"/><circle cx="-9.6" cy="-16" r="1.1"/><circle cx="-12.6" cy="-15.2" r=".9"/><circle cx="11.8" cy="-18.4" r="1.1"/><circle cx="9.6" cy="-16" r="1.1"/><circle cx="12.6" cy="-15.2" r=".9"/></g><circle cx="-14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/><circle cx="14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/></svg>';
  function css() {
    if (document.getElementById("updcss")) return;
    var s = document.createElement("style");
    s.id = "updcss";
    s.textContent =
      "#updm{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,30,.72);backdrop-filter:blur(5px);animation:updin .45s ease-out}" +
      "@keyframes updin{from{opacity:0}to{opacity:1}}" +
      "#updm .c{position:relative;width:min(calc(92vw / var(--zp, 1)),350px);max-height:calc(94vh / var(--zp, 1));overflow:hidden;text-align:center;color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;padding:22px 18px 18px;border-radius:26px;border:1px solid rgba(255,255,255,.22);box-shadow:0 16px 44px rgba(0,0,0,.5);background:linear-gradient(180deg,#26389a 0%,#141a5a 58%,#0e0f34 100%);animation:updup .5s cubic-bezier(.2,.9,.3,1.2)}" +
      "@keyframes updup{from{transform:translateY(24px) scale(.96)}to{transform:none}}" +
      "#updm .c>*{position:relative;z-index:1}#updm .c>.w,#updm .c>.b{z-index:0}" +
      "#updm .c>.w{position:absolute;left:-10%;right:-10%;bottom:-14px;height:64px;border-radius:50% 50% 0 0;background:rgba(143,233,255,.1);animation:updw 6s ease-in-out infinite alternate}" +
      "@keyframes updw{from{transform:translateX(-4%)}to{transform:translateX(4%)}}" +
      "#updm .c>.b{position:absolute;bottom:-20px;border-radius:50%;border:1.5px solid rgba(255,255,255,.3);background:rgba(255,255,255,.05);animation:updb linear infinite}" +
      "@keyframes updb{0%{transform:translateY(0);opacity:0}15%{opacity:.6}60%{opacity:.25}100%{transform:translateY(-520px) translateX(14px);opacity:0}}" +
      "#updm .x{position:absolute;top:12px;right:12px;width:36px;height:36px;padding:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:17px;line-height:36px;border:0}" +
      "#updm .z{width:96px;height:116px;margin:4px auto 6px;filter:drop-shadow(0 0 14px rgba(143,233,255,.5));animation:updz 3.6s ease-in-out infinite}#updm .z svg{width:100%;height:100%}" +
      "@keyframes updz{0%,100%{transform:translateY(5px) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}" +
      "#updm .v{display:inline-block;margin-bottom:8px;padding:3px 11px;border-radius:99px;background:rgba(143,233,255,.16);color:#bff3ff;font-size:12.5px;font-weight:600}" +
      "#updm h2{margin:0 0 8px;font-size:23px;font-weight:800;font-family:inherit}#updm p{margin:0 0 10px;font-size:15px;line-height:1.45;opacity:.95}#updm p.s{font-size:12.5px;opacity:.7;margin:0}" +
      "#updm button{cursor:pointer;font:inherit}" +
      "#updm .ok{display:block;width:100%;margin:14px 0 8px;padding:14px;border:0;border-radius:16px;font-size:16px;font-weight:700;background:linear-gradient(180deg,#8fe9ff,#5a8dff);color:#0e0f34;box-shadow:0 4px 0 #2f4fb0,0 0 18px rgba(143,233,255,.35)}" +
      "#updm .ok:active{transform:translateY(3px);box-shadow:0 1px 0 #2f4fb0}" +
      "#updm .lt{background:none;border:0;color:#fff;opacity:.75;font-size:14px;padding:6px 12px}" +
      "@media(prefers-reduced-motion:reduce){#updm *{animation:none!important}}";
    document.head.appendChild(s);
  }
  function plusTard(v) {
    try { localStorage.setItem(K, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }
  function show(v) {
    if (document.getElementById("updm")) return;
    css();
    var d = document.createElement("div"), h = "", i;
    for (i = 0; i < 6; i++) {
      var sz = 10 + ((i * 7) % 16);
      h += '<i class="b" style="left:' + ((i * 17 + 6) % 90) + "%;width:" + sz + "px;height:" + sz + "px;animation-duration:" + (6 + (i % 3) * 1.6) + "s;animation-delay:-" + (i * 1.3).toFixed(1) + 's"></i>';
    }
    d.id = "updm";
    d.innerHTML =
      '<div class="c" role="dialog" aria-labelledby="updt"><div class="w"></div>' + h +
      '<button class="x" aria-label="Fermer">✕</button><div class="z">' + ZENI + "</div>" +
      (v ? '<div class="v">Version ' + v + "</div>" : "") +
      '<h2 id="updt">Nouvelle version !</h2>' +
      "<p>Une nouvelle version de Calmos est disponible sur le Play Store. Installe-la pour profiter des nouveautés et des corrections.</p>" +
      '<p class="s">Tant qu’elle n’est pas installée, ta version actuelle ne reçoit plus de mises à jour.</p>' +
      '<button class="ok">Mettre à jour sur le Play Store</button><button class="lt">Plus tard</button></div>';
    d.querySelector(".ok").onclick = function () {
      window.location.href = URL;
    };
    d.querySelector(".x").onclick = d.querySelector(".lt").onclick = function () {
      plusTard(v);
      d.remove();
    };
    document.body.appendChild(d);
  }
  /* attend que l'écran de mise à jour OTA (#cmo) soit parti avant d'afficher le message */
  function quandLibre(fn) {
    var n = 0;
    (function t() {
      if (!document.getElementById("cmo") || ++n > 40) fn();
      else setTimeout(t, 1500);
    })();
  }
  if (apercu) return setTimeout(function () { show("1.0.8"); }, 800);
  var A = (C.Plugins || {}).App;
  if (!A || !A.getInfo || !window.fetch) return;
  setTimeout(function () {
    Promise.all([
      A.getInfo(),
      fetch(PLAY + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); })
    ]).then(function (r) {
      var b = parseInt(r[0] && r[0].build, 10) || 0, p = r[1] || {};
      if (!p.build || b >= p.build) return;
      try {
        var l = JSON.parse(localStorage.getItem(K) || "null");
        if (l && l.v === p.version && Date.now() - l.t < DELAI) return;
      } catch (e) {}
      quandLibre(function () { show(p.version); });
    }, function () {});
  }, 2500);
})();
