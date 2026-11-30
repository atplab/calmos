/* Visite guidée de Noël par Zeni (dès le 1er décembre, une seule fois) : mode Noël, calendrier, récompenses, nouveautés, prologue. */
(function () {
  window.zeniNoel = function () {
    var g = typeof GUYSVG === "string" ? GUYSVG.replace(/id="(\w+)"/g, 'id="u$1"').replace(/url\(#(\w+)\)/g, "url(#u$1)") : "";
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
  function snow(n) { var f = "", i; for (i = 0; i < n; i++) f += '<circle cx="' + ((i * 41) % 100) + '" cy="' + ((i * 29 + 7) % 60) + '" r="' + (0.8 + (i % 3) * 0.6) + '" fill="#fff" opacity=".7"/>'; return f; }
  var IMG = [
    /* 1 : bouton Passer en mode Noël */
    '<div class="m"><div class="mb"><span>🎄</span><b>Passer en mode Noël</b></div><div class="ar">👆</div></div>',
    /* 2 : calendrier de l'avent */
    '<div class="m"><div class="cal"><svg viewBox="0 0 64 64" width="64" height="64"><rect x="10" y="26" width="44" height="30" rx="4" fill="#e5293f"/><rect x="6" y="18" width="52" height="12" rx="4" fill="#ff5468"/><rect x="29" y="18" width="6" height="38" fill="#ffd32a"/><path d="M32 18c-8-12-18-6-12 0M32 18c8-12 18-6 12 0" fill="none" stroke="#ffd32a" stroke-width="4" stroke-linecap="round"/></svg></div><div class="ar">👆</div></div>',
    /* 3 : cadeaux avec silhouettes */
    '<div class="gf">' +
      [
        ['<circle cx="20" cy="26" r="11"/><rect x="16" y="10" width="8" height="6" rx="2"/>', "Décorations"],
        ['<ellipse cx="20" cy="26" rx="14" ry="9"/><path d="M34 26l8-8v16z"/><path d="M8 20q12-16 24-4z"/>', "Poisson Père Noël"],
        ['<path d="M20 8l11 16h-6l9 14H6l9-14H9z"/><rect x="17" y="38" width="6" height="5"/>', "Sapin + fond"],
      ]
        .map(function (g) {
          return '<div class="g"><svg viewBox="0 0 40 46" width="84" height="97"><rect x="4" y="14" width="32" height="30" rx="3" fill="#e5293f"/><rect x="2" y="8" width="36" height="9" rx="3" fill="#ff5468"/><rect x="17" y="8" width="6" height="36" fill="#ffd32a"/><g fill="#2a1a4a" opacity=".92" transform="translate(7 14) scale(.65)">' + g[0] + "</g></svg><small>" + g[1] + "</small></div>";
        })
        .join("") + "</div>",
    /* 4 : bataille de neige */
    '<svg viewBox="0 0 220 110" width="100%" height="100%"><rect width="220" height="110" fill="#bfe3ff" rx="12"/><g>' + snow(14).replace(/cy="(\d+)"/g, 'cy="$1"') + '</g><path d="M0 90Q60 74 120 88T220 84V110H0Z" fill="#fff"/><g fill="#fff" stroke="#8fb4d6" stroke-width="1.5"><circle cx="170" cy="76" r="16"/><circle cx="170" cy="52" r="11"/></g><rect x="158" y="36" width="24" height="8" rx="2" fill="#2a3a7a"/><circle cx="166" cy="50" r="1.6" fill="#222"/><circle cx="174" cy="50" r="1.6" fill="#222"/><path d="M170 54l9 2-9 2z" fill="#ff8a2a"/><g fill="#fff" stroke="#8fb4d6" stroke-width="1.5"><circle cx="96" cy="48" r="7"/><circle cx="124" cy="40" r="6"/><circle cx="76" cy="56" r="5"/></g><path d="M40 60h26M30 70h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>',
    /* 5 : skins */
    '<div class="sk"><span>🎱</span><span>♟️</span><span>🏒</span><span>🃏</span></div>',
    /* 6 : joyeux Noël */
    '<div class="jn">🎁 🎄 ⭐</div>',
    /* 7 : prologue */
    '<svg viewBox="0 0 220 110" width="100%" height="100%"><rect width="220" height="110" fill="#0e2a52" rx="12"/><g>' + snow(22) + '</g><path d="M0 92Q70 76 130 90T220 86V110H0Z" fill="#eaf6ff"/><g fill="#0d4a30"><path d="M30 92l14-40 14 40z"/><path d="M178 90l12-34 12 34z"/></g><g fill="#7a5230"><rect x="60" y="78" width="40" height="5"/><rect x="64" y="83" width="3" height="9"/><rect x="93" y="83" width="3" height="9"/></g><circle cx="196" cy="22" r="10" fill="#fff7dc"/></svg>',
  ];
  var T = [
    "Salut, c’est Zeni ! Pour passer en mode Noël, appuie sur « Passer en mode Noël » dans la page des jeux.",
    "Chaque jour, ouvre ton cadeau du jour dans le calendrier de l’avent.",
    "Chaque jeu a une version spéciale de Noël : elle donne des boules de Noël (10 boules font un sapin) pour avancer dans l’histoire et gagner des récompenses exclusives… à toi de les découvrir !",
    "Nouveauté : la bataille de neige ! Lance des boules de neige sur tes ennemis dans ce nouveau jeu de Noël.",
    "Certains jeux ont aussi des skins de Noël : billard, échecs, air hockey, cartes et plus encore.",
    "Joyeux Noël ! 🎄",
    "Noël arrive, mais ça n’importe peu pour Zeni. Seul, il décide d’aller se promener au parc du village.",
  ];
  function css() {
    if (document.getElementById("vnlcss")) return;
    var s = document.createElement("style");
    s.id = "vnlcss";
    s.textContent =
      "#vnl{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,12,30,.8);backdrop-filter:blur(4px)}" +
      "#vnl .c{position:relative;width:min(92vw,380px);max-height:96vh;overflow:auto;text-align:center;color:#fff;padding:14px 16px 16px;border-radius:22px;border:2px solid #ffd9a0;box-shadow:0 12px 40px rgba(0,0,0,.55);background:linear-gradient(180deg,#0b2a4f 0%,#14507a 55%,#1d6a5a 100%)}" +
      "#vnl .bg{position:absolute;inset:0;pointer-events:none;border-radius:20px;overflow:hidden}#vnl .bg svg{width:100%;height:100%}#vnl .c>*:not(.bg){position:relative}" +
      "#vnl .x{position:absolute;top:8px;left:50%;margin-left:-17px;width:34px;height:34px;padding:0;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font-size:20px;line-height:34px;border:1px solid rgba(255,255,255,.5)}" +
      "#vnl .z{width:120px;height:140px;margin:34px auto 6px}" +
      "#vnl .im{height:128px;margin:0 auto 8px;display:flex;align-items:center;justify-content:center;border-radius:14px;overflow:hidden;background:rgba(5,16,40,.45)}" +
      "#vnl .t{padding:12px 12px 14px;border-radius:16px;background:rgba(5,16,40,.76)}#vnl p{margin:0;font-size:16px;line-height:1.42;min-height:92px;display:flex;align-items:center;justify-content:center}" +
      "#vnl .d{display:flex;gap:6px;justify-content:center;margin:10px 0 0}#vnl .d i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.35)}#vnl .d i.on{background:#ffd32a}" +
      "#vnl button{cursor:pointer;font:inherit}#vnl .ok{display:block;width:100%;margin-top:12px;padding:13px;border:0;border-radius:14px;font-size:16px;font-weight:700;background:linear-gradient(180deg,#ff5468,#d81e3a);color:#fff;box-shadow:0 3px 0 #8f1126}" +
      "#vnl .m{display:flex;align-items:center;gap:8px}#vnl .mb{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.16);border:1.5px solid #ffd9a0;font-size:15px}#vnl .ar{font-size:30px;animation:vnb 1s ease-in-out infinite}@keyframes vnb{50%{transform:translateY(-6px)}}" +
      "#vnl .gf{display:flex;gap:10px}#vnl .g{display:flex;flex-direction:column;align-items:center}#vnl .g small{font-size:11px;opacity:.9;max-width:90px;line-height:1.1}" +
      "#vnl .sk{display:flex;gap:14px;font-size:40px}#vnl .jn{font-size:42px}";
    document.head.appendChild(s);
  }
  function fin() {
    try { localStorage.setItem(K, "1"); } catch (e) {}
    try { st.set("stx:i", 1); } catch (e) {}
    var d = document.getElementById("vnl");
    d && d.remove();
  }
  function show() {
    if (document.getElementById("vnl")) return;
    css();
    var i = 0, d = document.createElement("div");
    d.id = "vnl";
    function draw() {
      var last = i === T.length - 1, dots = "";
      T.forEach(function (_, k) { dots += "<i" + (k === i ? ' class="on"' : "") + "></i>"; });
      d.innerHTML =
        '<div class="c"><div class="bg">' + window.fondNoel() + '</div><button class="x" aria-label="Passer">✕</button><div class="z">' + window.zeniNoel() + '</div><div class="im">' + IMG[i] + '</div><div class="t"><p>' + T[i] + '</p><button class="ok">' + (last ? "Commencer l’histoire" : "Suivant") + '</button><div class="d">' + dots + "</div></div></div>";
      d.querySelector(".ok").onclick = function () { last ? fin() : (i++, draw()); };
      d.querySelector(".x").onclick = fin;
    }
    draw();
    document.body.appendChild(d);
  }
  function go() {
    try { if (!apercu && localStorage.getItem(K)) return; } catch (e) {}
    if (!apercu) { try { if (!xmasOn()) return; } catch (e) { return; } }
    setTimeout(show, 4000);
  }
  var C = window.Capacitor;
  if (!apercu && C && C.isNativePlatform && C.isNativePlatform()) {
    var A = (C.Plugins || {}).App;
    if (A && A.getInfo) A.getInfo().then(function (i) { (parseInt(i && i.build, 10) || 0) >= MIN && go(); }, function () {});
  } else go();
})();
