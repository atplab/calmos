/* Visite guidée de Noël par Zeni (dès le 1er décembre, une seule fois) : mode Noël, calendrier, récompenses, nouveautés, prologue. */
(function () {
  window.zeniNoel = function () {
    var g = typeof GUYSVG === "string" ? GUYSVG.replace(/id="(\w+)"/g, 'id="u$1"').replace(/url\(#(\w+)\)/g, "url(#u$1)") : "";
    if (typeof ZJ === "object") g = ZJ.h(g, { sans: "tete ami" }); // le Zeni du joueur, avec le bonnet de Noël
    return (
      '<svg viewBox="-34 -72 68 80" width="100%" height="100%" aria-hidden="true"><ellipse cx="0" cy="1" rx="22" ry="3.4" fill="#fff" opacity=".9"/>' +
      g +
      '<g transform="translate(-8 -37) rotate(-22)"><path d="M-9 0Q-7 -15 5 -17Q12 -17 14 -9Q6 -12 5 0Z" fill="#e5293f"/><rect x="-11" y="-2.5" width="24" height="5.5" rx="2.7" fill="#fff"/><circle cx="14.5" cy="-9" r="3" fill="#fff"/></g></svg>'
    );
  };
  window.fondNoel = function () {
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
  };
  var K = "nds:visite:noel", MIN = 7;
  var apercu = location.hash === "#visite";
  function snow(n) { var f = "", i; for (i = 0; i < n; i++) f += '<circle cx="' + ((i * 41) % 100) * 2.2 + '" cy="' + ((i * 29 + 7) % 60) + '" r="' + (0.8 + (i % 3) * 0.6) + '" fill="#fff" opacity=".7"/>'; return f; }
  var gifts = [
    ['<circle cx="20" cy="26" r="11"/><rect x="16" y="10" width="8" height="6" rx="2"/>', "Décorations"],
    ['<ellipse cx="20" cy="26" rx="14" ry="9"/><path d="M34 26l8-8v16z"/><path d="M8 20q12-16 24-4z"/>', "Poisson Père Noël"],
    ['<path d="M20 8l11 16h-6l9 14H6l9-14H9z"/><rect x="17" y="38" width="6" height="5"/>', "Sapin et fond de Noël"],
  ]
    .map(function (g) {
      return '<span style="display:flex;flex-direction:column;align-items:center"><svg viewBox="0 0 40 46" width="84" height="97"><rect x="4" y="14" width="32" height="30" rx="3" fill="#e5293f"/><rect x="2" y="8" width="36" height="9" rx="3" fill="#ff5468"/><rect x="17" y="8" width="6" height="36" fill="#ffd32a"/><g fill="#2a1a4a" opacity=".92" transform="translate(7 14) scale(.65)">' + g[0] + "</g></svg><small style=\"font-size:11px;max-width:90px;line-height:1.1\">" + g[1] + "</small></span>";
    })
    .join("");
  var box = function (h) { return '<span style="display:flex;gap:12px;align-items:center;justify-content:center;height:122px;margin:0 0 8px;border-radius:14px;overflow:hidden;background:rgba(5,16,40,.45)">' + h + "</span>"; };
  var scene = function (bg, inner, ground) { return box('<svg viewBox="0 0 220 110" width="100%" height="100%"><rect width="220" height="110" fill="' + bg + '" rx="12"/>' + snow(16) + '<path d="M0 90Q60 74 120 88T220 84V110H0Z" fill="' + ground + '"/>' + inner + "</svg>"); };
  var I = {
    gifts: box(gifts),
    battle: scene("#bfe3ff", '<g fill="#fff" stroke="#8fb4d6" stroke-width="1.5"><circle cx="170" cy="76" r="16"/><circle cx="170" cy="52" r="11"/><circle cx="96" cy="48" r="7"/><circle cx="124" cy="40" r="6"/><circle cx="76" cy="56" r="5"/></g><rect x="158" y="36" width="24" height="8" rx="2" fill="#2a3a7a"/><circle cx="166" cy="50" r="1.6" fill="#222"/><circle cx="174" cy="50" r="1.6" fill="#222"/><path d="M170 54l9 2-9 2z" fill="#ff8a2a"/>', "#fff"),
    skins: box('<span style="display:flex;gap:14px;font-size:40px"><span>🎱</span><span>♟️</span><span>🏒</span><span>🃏</span></span>'),
    joy: box('<span style="font-size:42px">🎁 🎄 ⭐</span>'),
    pro: scene("#0e2a52", '<g fill="#0d4a30"><path d="M30 92l14-40 14 40z"/><path d="M178 90l12-34 12 34z"/></g><g fill="#7a5230"><rect x="60" y="78" width="40" height="5"/><rect x="64" y="83" width="3" height="9"/><rect x="93" y="83" width="3" height="9"/></g><circle cx="196" cy="22" r="10" fill="#fff7dc"/>', "#eaf6ff"),
  };
  var L = [
    { go: "daily", sel: ".xmmd[data-a=xmTog]", pos: "top", click: 1, skip: function () { return typeof sxOn === "function" && sxOn(); }, t: "Salut, c’est Zeni ! Touche le bouton <b>Mode Noël</b> pour passer en mode Noël." },
    { go: "daily", sel: "[data-a=adv]", click: 1, t: "Oh, un <b>calendrier de l’avent</b> ! Un cadeau s’y trouve chaque jour. Allons ouvrir celui d’aujourd’hui !" },
    { sel: ".advd.rd", pos: "bot2", click: 1, skip: function () { return typeof advWait === "function" && !advWait(); }, t: "Touche la case du jour pour ouvrir ton <b>cadeau du jour</b>." },
    { sel: "[data-a=advX]", noblur: 1, click: 1, t: "Bravo ! Prends ton cadeau avec <b>Super !</b>" },
    { t: I.gifts + "Chaque jeu a une version spéciale de Noël : elle donne des <b>boules de Noël</b> (10 boules font un sapin) pour avancer dans l’histoire et gagner des <b>récompenses exclusives</b>. À toi de les découvrir !" },
    { t: I.battle + "Nouveauté : la <b>bataille de neige</b> ! Lance des boules de neige sur tes ennemis dans ce nouveau jeu de Noël." },
    { t: I.skins + "Certains jeux ont aussi des <b>skins de Noël</b> : billard, échecs, air hockey, cartes et plus encore." },
    { btn: "Lire l’histoire", end: 1, t: I.joy + "<b>Joyeux Noël !</b> 🎄" },
  ];
  var nbOuv = 1, nouveau = false;
  try {
    var n0 = localStorage.getItem("nds:visite:n");
    if (n0 === null) {
      nouveau = !st.get("sty:i", 0);
      localStorage.setItem("nds:visite:new", nouveau ? "1" : "");
    } else nouveau = !!localStorage.getItem("nds:visite:new");
    nbOuv = (+n0 || 0) + 1;
    localStorage.setItem("nds:visite:n", String(nbOuv));
  } catch (e) {}
  function touche() {
    try {
      var e = styRead();
      return sxOn() || (e.xe || 0) > 0 || (e.xp || 0) > 0;
    } catch (x) { return false; }
  }
  function fin() { try { localStorage.setItem(K, "1"); } catch (e) {} }
  function go() {
    var n = 0;
    try { if (!apercu && localStorage.getItem(K)) return; } catch (e) {}
    if (!apercu) { try { if (!xmasOn()) return; } catch (e) { return; } if (nouveau && nbOuv < 2) return; }
    setTimeout(function try_() {
      if (!window.TU || !TU.run) return;
      if (!apercu && !surAccueil()) return setTimeout(try_, 1500); // jamais par-dessus une partie (v2086, demandé)
      if (TU.busy() || document.getElementById("tuc") || document.getElementById("apm") || document.getElementById("zjo")) return ++n < 6 ? setTimeout(try_, 5000) : 0;
      if (!apercu && touche()) return fin();
      fin();
      TU.run(L);
      var iv = setInterval(function () {
        if (TU.busy()) return;
        clearInterval(iv);
        try { st.set("stx:i", 1); if (typeof xPro === "function") xPro(); } catch (e) {}
      }, 600);
    }, apercu ? 2000 : 4000);
  }
  var C = window.Capacitor;
  if (!apercu && C && C.isNativePlatform && C.isNativePlatform()) {
    var A = (C.Plugins || {}).App;
    if (A && A.getInfo) A.getInfo().then(function (i) { (parseInt(i && i.build, 10) || 0) >= MIN && go(); }, function () {});
  } else go();
})();
