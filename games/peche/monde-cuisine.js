// Pêche : monde Cuisine (4), « la cuisine du géant » : décor, ponton, moulin à poivre, vapeur, mini-tutoriel.
// Le lac est une grande marmite de bouillon posée sur un comptoir. SVG généré une fois à l'entrée :
// textures par motifs (carrelage, bois), pas de filtre, animations en transform/opacité seulement.
// Branché par monde-2.js (peBg, pePlay) ; déblocage et choix du monde dans jeu.js (peU4, peWd).
(function () {
  try {
    function citron(x, y, r, a, d) {
      // rondelle de citron qui flotte : <g> extérieur = position, <g> intérieur = animation
      var s = "";
      for (var i = 0; i < 6; i++) {
        var t = (i * Math.PI) / 3;
        s += "M0 0L" + (r * 0.82 * Math.cos(t)).toFixed(1) + " " + (r * 0.82 * Math.sin(t)).toFixed(1);
      }
      return (
        '<g transform="translate(' + x + " " + y + ')"><ellipse rx="' + (r * 1.35).toFixed(1) + '" ry="' + (r * 0.5).toFixed(1) + '" fill="#fff3c4" opacity=".28"/><ellipse cy="' + (r * 0.16).toFixed(1) + '" rx="' + (r * 1.04).toFixed(1) + '" ry="' + (r * 0.46).toFixed(1) + '" fill="#8a4a10" opacity=".22"/>' +
        '<g transform="scale(1 .42) rotate(' + a + ')"><g class="pcub" style="animation-delay:' + d + 's">' +
        '<circle r="' + r + '" fill="#fff6c8"/><circle r="' + (r * 0.84).toFixed(1) + '" fill="#f6dc4a"/>' +
        '<path d="' + s + '" stroke="#fff6c8" stroke-width="' + (r * 0.1).toFixed(1) + '"/>' +
        '<circle r="' + (r * 0.16).toFixed(1) + '" fill="#fff6c8"/></g></g></g>'
      );
    }
    function laurier(x, y, a, d, k) {
      return (
        '<g transform="translate(' + x + " " + y + ') scale(' + (k || 1) + ')"><ellipse cy="2" rx="24" ry="5" fill="#8a4a10" opacity=".18"/><g transform="scale(1 .45) rotate(' + a + ')"><g class="pcub" style="animation-delay:' + d + 's">' +
        '<path d="M-22 0q22 -14 44 0q-22 13 -44 0z" fill="#5f8a36"/><path d="M-20 0q20 -3 42 0" stroke="#3e6a24" stroke-width="1.2" fill="none"/>' +
        '<path d="M-8 -1l4 -5M2 -1l4 -5M-8 1l4 4M2 1l4 4" stroke="#3e6a24" stroke-width=".8"/></g></g></g>'
      );
    }
    function bg() {
      var i, o = "";
      // gouttelettes de gras du bouillon (les « yeux »)
      var Y = [[60, 420, 7], [74, 428, 4], [312, 470, 9], [328, 460, 4], [150, 560, 6], [250, 600, 8], [262, 612, 4], [90, 640, 5], [340, 660, 7], [200, 470, 5]];
      Y.forEach(function (p) {
        o += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + (p[2] * 0.45).toFixed(1) + '" fill="#ffe7a0" opacity=".55"/><ellipse cx="' + (p[0] - p[2] * 0.3).toFixed(1) + '" cy="' + (p[1] - p[2] * 0.15).toFixed(1) + '" rx="' + (p[2] * 0.35).toFixed(1) + '" ry="' + (p[2] * 0.12).toFixed(1) + '" fill="#fff" opacity=".7"/>';
      });
      // grains de poivre et brins de persil
      var G = [[132, 452], [140, 458], [286, 540], [292, 534], [48, 560], [222, 680], [370, 590]];
      G.forEach(function (p, k) {
        o += k % 3 === 2 ? '<path d="M' + p[0] + " " + p[1] + 'q4 -6 9 -2q-3 6 -9 2z" fill="#4f8a2e"/>' : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#3a2414"/>';
      });
      // ronds dans le bouillon (classe perp des autres mondes)
      var R = "";
      for (i = 0; i < 10; i++)
        R += '<path class="perp" style="animation-delay:' + (-0.8 * i).toFixed(1) + 's" d="M' + (((71 * i) % 360) + 16) + " " + (360 + ((57 * i) % 320)) + 'q11 -4 22 0" stroke="#fff3c4" stroke-opacity=".5" stroke-width="1.6" fill="none"/>';
      // petites bulles qui montent (frémissement léger)
      var B = "";
      [[110, 520, 3.5, 0], [118, 528, 2.2, -1.1], [300, 600, 3, -0.6], [208, 430, 2.6, -1.8], [56, 680, 3, -2.3]].forEach(function (p) {
        B += '<circle class="pcubu" cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#fff6d0" style="animation-delay:' + p[3] + 's"/>';
      });
      return (
        '<svg class="pebg" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<pattern id="pcuT" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#f1dcb8"/><path d="M0 .6h26M.6 0v26" stroke="#d3b78c" stroke-width="1.2"/><rect x="3" y="3" width="9" height="3.5" rx="1.7" fill="#fff6e4" opacity=".55"/></pattern>' +
        '<pattern id="pcuW" width="64" height="14" patternUnits="userSpaceOnUse"><rect width="64" height="14" fill="#a8683a"/><path d="M0 4q16 -2 32 0t32 0M0 10q20 2 40 0t24 0" stroke="#8a5028" stroke-width="1.2" fill="none"/></pattern>' +
        '<linearGradient id="pcuC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb46a"/><stop offset=".6" stop-color="#ff8c78"/><stop offset="1" stop-color="#c46c98"/></linearGradient>' +
        '<linearGradient id="pcuO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8c95c"/><stop offset=".45" stop-color="#e29c36"/><stop offset="1" stop-color="#9e5a18"/></linearGradient>' +
        '<linearGradient id="pcuK" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7e3816"/><stop offset=".45" stop-color="#ec9a5e"/><stop offset="1" stop-color="#6e3014"/></linearGradient>' +
        '<radialGradient id="pcuL" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff0c4" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="pcuS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3a1c08" stop-opacity=".5"/><stop offset="1" stop-color="#3a1c08" stop-opacity="0"/></radialGradient>' +
        "</defs>" +
        // mur carrelé, fenêtre au coucher du soleil, rideaux
        '<rect width="400" height="320" fill="url(#pcuT)"/>' +
        '<rect x="128" y="40" width="144" height="122" rx="8" fill="url(#pcuC)"/><circle cx="200" cy="128" r="25" fill="#ffe8a0" opacity=".9"/>' +
        '<path d="M128 134q40 -14 72 -4t72 -6v38h-144z" fill="#b46888" opacity=".55"/>' +
        '<rect x="128" y="40" width="144" height="122" rx="8" fill="none" stroke="#7a4a2a" stroke-width="8"/><path d="M200 40v122M128 100h144" stroke="#7a4a2a" stroke-width="5"/>' +
        '<path d="M112 32q16 70 4 140h18q-8 -70 6 -140z" fill="#d6684a"/><path d="M288 32q-16 70 -4 140h-18q8 -70 -6 -140z" fill="#d6684a"/>' +
        '<path d="M118 60q6 50 0 100M282 60q-6 50 0 100" stroke="#b44e34" stroke-width="2" fill="none"/>' +
        '<path d="M110 32h180" stroke="#5a3418" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="200" cy="110" rx="160" ry="120" fill="url(#pcuL)"/>' +
        // étagère de gauche : bocaux
        '<rect x="6" y="206" width="108" height="9" rx="2" fill="#7a4a2a"/><path d="M14 215l6 12M100 215l-6 12" stroke="#5a3418" stroke-width="3"/>' +
        '<rect x="14" y="172" width="25" height="34" rx="5" fill="#eef4ee" opacity=".85"/><rect x="14" y="188" width="25" height="18" rx="3" fill="#dc5a3a"/><rect x="12" y="168" width="29" height="6" rx="2" fill="#c9935a"/>' +
        '<rect x="47" y="160" width="27" height="46" rx="6" fill="#eef4ee" opacity=".85"/><rect x="47" y="178" width="27" height="28" rx="4" fill="#f0c24a"/><circle cx="56" cy="190" r="2" fill="#fff6c8"/><circle cx="66" cy="198" r="2" fill="#fff6c8"/><rect x="45" y="156" width="31" height="6" rx="2" fill="#5a8a4a"/>' +
        '<rect x="82" y="178" width="23" height="28" rx="5" fill="#eef4ee" opacity=".85"/><rect x="82" y="192" width="23" height="14" rx="3" fill="#86467a"/><rect x="80" y="174" width="27" height="5" rx="2" fill="#c9935a"/>' +
        // tresse d'ail
        '<path d="M30 8q5 50 -2 102" stroke="#c9a070" stroke-width="2" fill="none"/>' +
        '<circle cx="28" cy="48" r="9" fill="#fff4e0"/><circle cx="31" cy="66" r="10" fill="#f6e8cf"/><circle cx="27" cy="85" r="9" fill="#fff4e0"/><circle cx="30" cy="102" r="8" fill="#f6e8cf"/>' +
        '<path d="M28 40v16M31 57v18M27 77v16" stroke="#e2cfae" stroke-width="1" fill="none"/>' +
        // casseroles en cuivre suspendues
        '<path d="M300 24h88" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/><path d="M318 24v18M360 24v12" stroke="#5a3418" stroke-width="2"/>' +
        '<circle cx="318" cy="68" r="24" fill="url(#pcuK)"/><rect x="314" y="40" width="8" height="10" rx="2" fill="#5a2a10"/><ellipse cx="309" cy="59" rx="8" ry="5" fill="#ffd2a0" opacity=".5"/>' +
        '<circle cx="360" cy="56" r="18" fill="url(#pcuK)"/><rect x="356" y="34" width="8" height="8" rx="2" fill="#5a2a10"/><ellipse cx="354" cy="50" rx="6" ry="4" fill="#ffd2a0" opacity=".5"/>' +
        // étagère de droite : herbes en pot, miche de pain
        '<rect x="298" y="206" width="96" height="9" rx="2" fill="#7a4a2a"/>' +
        '<path d="M312 206q-6 -26 8 -34q12 8 6 34z" fill="#5a9a4a"/><path d="M328 206q0 -30 14 -36q8 14 -2 36z" fill="#78b658"/><rect x="308" y="196" width="40" height="12" rx="3" fill="#c6673a"/>' +
        '<ellipse cx="372" cy="196" rx="15" ry="10" fill="#dcb47a"/><path d="M362 192q10 -6 20 0M364 198q8 -4 16 0" stroke="#a8784a" stroke-width="1.5" fill="none"/>' +
        // comptoir en bois
        '<rect y="268" width="400" height="44" fill="url(#pcuW)"/><rect y="268" width="400" height="5" fill="#c98a4a"/>' +
        // marmite : bord en cuivre, bouillon
        '<ellipse cx="200" cy="314" rx="238" ry="30" fill="url(#pcuK)"/>' +
        '<rect y="314" width="400" height="386" fill="url(#pcuO)"/>' +
        '<ellipse cx="200" cy="322" rx="226" ry="20" fill="#fad27c"/>' +
        '<path d="M-24 326q224 28 448 0" stroke="#fff3c4" stroke-width="3" fill="none" opacity=".7"/>' +
        '<ellipse cx="200" cy="700" rx="260" ry="90" fill="url(#pcuS)"/>' +
        // reflet de la fenêtre
        '<path d="M282 372h40M290 390h28M278 408h46M286 426h30" stroke="#fff6d0" stroke-width="3" stroke-linecap="round" opacity=".42"/>' +
        o + R + B +
        citron(300, 372, 13, 10, 0) + citron(78, 440, 18, -24, -1.6) + citron(318, 500, 22, 40, -3.1) +
        laurier(150, 360, -12, -0.8, 0.7) + laurier(232, 452, 20, -2.2, 0.9) + laurier(56, 392, 160, -3.4, 0.8) +
        "</svg>"
      );
    }
    function pier() {
      // ponton : grande planche à découper (s'étire comme le ponton du monde 1)
      return (
        '<svg class="pepi pcupi" viewBox="0 0 150 140" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M0 0h138q12 0 12 12v128H0Z" fill="#c98e52"/>' +
        [16, 34, 52, 70, 88, 106, 124].map(function (y, k) {
          return '<path d="M0 ' + y + "q" + (40 + 10 * (k % 3)) + " -" + (2 + (k % 2)) + " 80 0t70 " + (k % 2 ? 1 : -1) + '" stroke="#a8703a" stroke-width="1.3" fill="none" vector-effect="non-scaling-stroke"/>';
        }).join("") +
        '<ellipse cx="128" cy="26" rx="7" ry="6" fill="#7a4a22"/><path d="M0 0h140" stroke="#e8b878" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
        "</svg>"
      );
    }
    function moulin() {
      // remplace la lanterne du ponton : moulin à poivre
      return (
        '<svg class="pelmp pcumo" viewBox="0 0 40 70" aria-hidden="true">' +
        '<ellipse cx="20" cy="67" rx="12" ry="3" fill="#000" opacity=".25"/>' +
        '<path d="M12 66q-2 -16 3 -26q-4 -8 0 -16h10q4 8 0 16q5 10 3 26z" fill="#6a3a1e"/>' +
        '<path d="M15 24q5 -3 10 0" stroke="#9a5a2e" stroke-width="2" fill="none"/><rect x="14" y="40" width="12" height="3" rx="1.5" fill="#c9935a"/>' +
        '<rect x="16" y="14" width="8" height="10" rx="2" fill="#8a4e26"/><circle cx="20" cy="11" r="4" fill="#c9935a"/>' +
        '<path d="M15 30q2 14 0 30" stroke="#a8683a" stroke-width="1.5" fill="none" opacity=".7"/></svg>'
      );
    }
    function monter(sc) {
      sc.classList.add("pewd4");
      var pg = document.getElementById("peg");
      if (pg) pg.classList.add("pewd4");
      var a = sc.querySelector(".pepi"),
        b = sc.querySelector(".pelmp");
      if (a) {
        a.insertAdjacentHTML("beforebegin", pier());
        a.remove();
      }
      if (b) {
        b.insertAdjacentHTML("beforebegin", moulin());
        b.remove();
      }
      // vapeur : 5 volutes douces qui montent du bouillon
      for (var i = 0; i < 5; i++) {
        var v = document.createElement("i");
        v.className = "pcuv";
        v.style.left = 6 + i * 19 + (i % 2) * 4 + "%";
        v.style.animationDuration = 8 + (i % 3) * 1.6 + "s";
        v.style.animationDelay = -i * 1.9 + "s";
        sc.appendChild(v);
      }
      topT = 0;
      majTicket();
      majBulle();
      // message du monde posé tout de suite (pas de remplacement visible après l'ouverture)
      try {
        var m = document.getElementById("m");
        if (m)
          m.textContent = peCuF()
            ? "🍲 La cuisine du géant : touche le bouillon pour lancer."
            : "🍲 Aperçu du décor : les poissons gourmands arrivent bientôt. Touche le bouillon pour lancer.";
      } catch (x) {}
    }
    window.PECU = { bg: bg, monter: monter };

    /* ---------- Commande de Zeni : 3 poissons par famille, sans chrono ; remplie = un coffre ---------- */
    // familles = blocs de 20 espèces du monde Cuisine (ck01–ck20 boulangerie, … ck81–ck100 sucré)
    var FAM = [
      ["🥖", "boulanger", "boulangers"],
      ["🧀", "fromager", "fromagers"],
      ["🍓", "fruité", "fruités"],
      ["🧂", "salé", "salés"],
      ["🍬", "sucré", "sucrés"],
    ];
    var famDe = function (f) {
      var m = f && 4 === f.wd && /^ck(\d+)$/.exec(f.id);
      return m ? Math.min(4, Math.floor((+m[1] - 1) / 20)) : -1;
    };
    var lire = function () {
      var c = st.get("pe:cmd", null);
      if (!c || !c.f || 3 !== c.f.length) {
        c = { f: [], g: [0, 0, 0], n: (c && c.n) || 0 };
        for (var i = 0; i < 3; i++) c.f.push(Math.floor(Math.random() * 5));
        c.f.sort();
        st.set("pe:cmd", c);
      }
      return c;
    };
    var phrase = function (c) {
      var n = {},
        o = [];
      c.f.forEach(function (k) {
        n[k] = (n[k] || 0) + 1;
      });
      Object.keys(n).forEach(function (k) {
        var F = FAM[k],
          q = n[k];
        o.push(1 === q ? "un poisson " + F[1] : (2 === q ? "deux" : "trois") + " poissons " + F[2]);
      });
      var t = o.length > 1 ? o.slice(0, -1).join(", ") + " et " + o[o.length - 1] : o[0];
      return t.charAt(0).toUpperCase() + t.slice(1);
    };
    var ticket = function () {
      var c = lire(),
        nb = c.g.filter(Boolean).length;
      return (
        '<button class="pccm" data-a="peCmd" aria-label="Commande de Zeni : ' + phrase(c) + ", " + nb + ' sur 3">' +
        '<b>🧾 Commande de Zeni</b><span class="pccm-i">' +
        c.f
          .map(function (k, i) {
            // case remplie : le dessin du poisson pêché ; sinon l'image de la famille demandée
            var f = c.g[i] && PEF.find(function (x) {
              return x.id === c.g[i];
            });
            return f ? '<i class="ok" title="' + f.n + '">' + fishSVG(f) + "</i>" : "<i" + (c.g[i] ? ' class="ok"' : "") + ">" + FAM[k][0] + "</i>";
          })
          .join("") +
        "</span><small>" + nb + " / 3</small></button>"
      );
    };
    // position du ticket : sous le bouton Règles. Le ticket reste caché tant que la barre du haut
    // n'est pas en place, pour apparaître directement au bon endroit (sans saut).
    var topT = 0;
    var placer = function () {
      var sc = document.getElementById("pesc"),
        n = sc && sc.querySelector(".pccm");
      if (!n) return !0;
      var bas = 0,
        rl = document.querySelector("#peg .rlb");
      document.querySelectorAll("#peg .pet, #peg .pet .back, #peg .rlb").forEach(function (x) {
        bas = Math.max(bas, x.getBoundingClientRect().bottom);
      });
      if (!rl || !bas) return !1;
      // le ticket est penché : on laisse 18 px de marge sous le bouton Règles
      topT = Math.max(8, Math.round(bas - sc.getBoundingClientRect().top + 18));
      n.style.top = topT + "px";
      n.style.visibility = "";
      return !0;
    };
    var majTicket = function () {
      var sc = document.getElementById("pesc");
      if (!sc || !sc.classList.contains("pewd4") || !peCuF()) return;
      var t = sc.querySelector(".pccm");
      t ? (t.outerHTML = ticket()) : sc.insertAdjacentHTML("beforeend", ticket());
      var n = sc.querySelector(".pccm");
      if (topT) return void (n.style.top = topT + "px");
      n.style.visibility = "hidden";
      var k = 0,
        boucle = function () {
          try {
            if (placer()) return;
          } catch (x) {}
          // au bout d'environ une seconde, on l'affiche quand même à sa place par défaut
          if (++k > 60) return void (n.style.visibility = "");
          requestAnimationFrame(boucle);
        };
      boucle();
    };
    /* ---------- Bulles de cuisson (rares) : un endroit du bouillon frémit ; y lancer donne plus de chances d'un poisson rare.
       Les bulles restent (même après avoir quitté) jusqu'à ce qu'on y pêche un poisson. ---------- */
    var RG = { c: 0, u: 1, r: 2, e: 3, l: 4 };
    var bulle = function () {
      var b = st.get("pe:bub", null);
      return b && "number" == typeof b.x ? b : null;
    };
    var majBulle = function () {
      var sc = document.getElementById("pesc");
      if (!sc) return;
      var n = sc.querySelector(".pcbb"),
        b = sc.classList.contains("pewd4") && peCuF() && bulle();
      if (!b) return void (n && n.remove());
      if (!n) {
        n = document.createElement("div");
        n.className = "pcbb";
        n.setAttribute("aria-hidden", "true");
        n.innerHTML = "<s></s><s></s>" + [0, 1, 2, 3, 4, 5].map(function (k) {
          return '<i style="left:' + (18 + ((k * 37) % 64)) + "%;animation-delay:" + (-k * 0.45).toFixed(2) + 's"></i>';
        }).join("");
        sc.appendChild(n);
      }
      n.style.left = b.x * 100 + "%";
      n.style.top = b.y * 100 + "%";
    };
    var dansBulle = function () {
      var b = bulle(),
        p = window.PELT,
        sc = document.getElementById("pesc");
      if (!b || !p || !sc) return !1;
      var w = sc.clientWidth,
        h = sc.clientHeight,
        dx = (p.x - b.x) * w,
        dy = (p.y - b.y) * h;
      return Math.sqrt(dx * dx + dy * dy) < Math.max(40, 0.12 * w);
    };
    var bulleVisee = "";
    if ("function" == typeof peRoll) {
      var roll0 = peRoll;
      peRoll = function () {
        var r = roll0();
        bulleVisee = "";
        try {
          if (4 === peWd() && peCuF() && dansBulle()) {
            // trois tirages, on garde le plus rare
            for (var k = 0; k < 2; k++) {
              var o = roll0();
              if (o && r && RG[o.r] > RG[r.r]) r = o;
            }
            bulleVisee = r && r.id;
          }
        } catch (x) {}
        return r;
      };
    }
    // à chaque prise du monde Cuisine : bulles pêchées, ou compteur jusqu'aux prochaines bulles
    var priseBulle = function (f) {
      if (!f || 4 !== f.wd || 4 !== peWd()) return "";
      if (bulleVisee && bulleVisee === f.id && bulle()) {
        bulleVisee = "";
        st.set("pe:bub", null);
        setTimeout(majBulle, 0);
        return '<p class="pccm-l">🫧 Pêché dans les bulles de cuisson !</p>';
      }
      bulleVisee = "";
      if (bulle()) return "";
      var c = (st.get("pe:bubc", 0) | 0) + 1,
        seuil = st.get("pe:bubn", 3) | 0 || 3;
      if (c < seuil) return void st.set("pe:bubc", c), "";
      st.set("pe:bubc", 0);
      st.set("pe:bubn", 8 + Math.floor(Math.random() * 7));
      st.set("pe:bub", { x: +(0.5 + Math.random() * 0.34).toFixed(3), y: +(0.6 + Math.random() * 0.2).toFixed(3) });
      setTimeout(majBulle, 0);
      return '<p class="pccm-l">🫧 Le bouillon se met à frémir quelque part…</p>';
    };

    window.PECMD = {
      ticket: majTicket,
      // appelé à chaque prise (jeu.js) ; renvoie une ligne pour la fiche de prise
      prise: function (f) {
        var bl = "";
        try {
          bl = priseBulle(f) || "";
        } catch (x) {}
        return bl + priseCmd(f);
      },
      bulle: majBulle,
    };
    var priseCmd = function (f) {
        try {
          var k = famDe(f);
          if (k < 0 || 4 !== peWd()) return "";
          var c = lire(),
            i = c.f.findIndex(function (x, j) {
              return x === k && !c.g[j];
            });
          if (i < 0) return "";
          c.g[i] = f.id;
          var fini = c.g.every(Boolean);
          if (fini) {
            st.set("pe:cmd", { f: [], g: [], n: (c.n || 0) + 1 });
            st.set("pe:cmdr", 1);
          } else st.set("pe:cmd", c);
          setTimeout(majTicket, 0);
          return (
            '<p class="pccm-l">🧾 ' +
            (fini ? "Commande de Zeni remplie ! Un coffre t’attend." : "Pour la commande de Zeni : " + c.g.filter(Boolean).length + " / 3") +
            "</p>"
          );
        } catch (x) {
          return "";
        }
    };
    Object.assign(window.PECMD, {
      // à la fermeture de la fiche : vrai s'il faut ouvrir le coffre de la commande
      recompense: function () {
        if (!st.get("pe:cmdr", 0)) return !1;
        st.set("pe:cmdr", 0);
        setTimeout(majTicket, 0);
        return !0;
      },
    });
    if (window.act)
      act.peCmd = function () {
        var c = lire();
        msg("🧾 Zeni voudrait : " + phrase(c).charAt(0).toLowerCase() + phrase(c).slice(1) + ". Pas de chrono, prends ton temps !");
      };

    // Mini-tutoriel du monde (après le tutoriel de la Pêche)
    if (window.TJ) {
      var q = function (s) {
        return document.querySelector(s);
      };
      var P = function () {
        return (window.PETU && PETU()) || {};
      };
      TJ.ajouter("peche-cuisine", {
        pause: !0,
        ecran: function () {
          return (
            cur === "peche" &&
            TJ.vu("peche") !== 0 &&
            !!q("#pesc.pewd4") &&
            P().st === "idle" &&
            !q("#peov:not([hidden])")
          );
        },
        garde: function () {
          return cur === "peche" && !!q("#pesc.pewd4");
        },
        etapes: [
          {
            sel: "#pesc",
            t: "Bienvenue dans la <b>cuisine du géant</b> ! Ici, le lac est une grande marmite de bouillon.",
          },
          {
            sel: "#pesc",
            geste: "toucher",
            cible: function () {
              var a = q("#pesc");
              if (!a) return null;
              var r = a.getBoundingClientRect();
              return [r.left + r.width * 0.68, r.top + r.height * 0.7];
            },
            until: function () {
              return P().st !== "idle";
            },
            t: "Touche le <b>bouillon</b> pour lancer ta ligne, comme sur le lac.",
          },
        ],
      });
      TJ.ajouter("peche-commande", {
        pause: !0,
        ecran: function () {
          return (
            cur === "peche" &&
            TJ.vu("peche-cuisine") !== 0 &&
            !!q("#pesc.pewd4 .pccm") &&
            P().st === "idle" &&
            !q("#peov:not([hidden])")
          );
        },
        garde: function () {
          return cur === "peche" && !!q("#pesc.pewd4 .pccm");
        },
        etapes: [
          {
            sel: ".pccm",
            t: "Zeni a passé une <b>commande</b> ! Chaque image montre une famille de poissons : 🥖 boulanger, 🧀 fromager, 🍓 fruité, 🧂 salé, 🍬 sucré.",
          },
          {
            sel: ".pccm",
            t: "Pêche-les dans l’ordre que tu veux, sans chrono. Une commande remplie te donne un <b>coffre</b>, puis Zeni en passe une autre.",
          },
        ],
      });
      TJ.ajouter("peche-bulles", {
        pause: !0,
        ecran: function () {
          return (
            cur === "peche" &&
            TJ.vu("peche-cuisine") !== 0 &&
            !!q("#pesc.pewd4 .pcbb") &&
            P().st === "idle" &&
            !q("#peov:not([hidden])")
          );
        },
        garde: function () {
          return cur === "peche" && !!q("#pesc.pewd4 .pcbb");
        },
        etapes: [
          {
            sel: ".pcbb",
            t: "Regarde, le bouillon <b>frémit</b> ici ! Ce sont des <b>bulles de cuisson</b>. Elles sont rares.",
          },
          {
            sel: ".pcbb",
            geste: "toucher",
            cible: function () {
              var a = q(".pcbb");
              if (!a) return null;
              var r = a.getBoundingClientRect();
              return [r.left + r.width / 2, r.top + r.height / 2];
            },
            until: function () {
              return P().st !== "idle";
            },
            t: "Lance ta ligne dedans : les poissons <b>rares</b> y viennent plus souvent. Les bulles restent jusqu’à ce que tu y pêches un poisson.",
          },
        ],
      });
    }
  } catch (err) {
    try {
      console.error("pecu", err);
    } catch (e) {}
  }
})();
