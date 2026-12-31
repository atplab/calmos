// m : jeu d'Aide les poissons montré par le lobby (sa musique, sans les couleurs du jeu)
function theme(e, t, m) {
  const a = xmAll();
  (m3Mus(PLK && !PLPA ? "match3" === PLK : "match3" === e && !t && !a),
    ttMus(PLK && !PLPA ? "tetris" === PLK : "tetris" === e && !t && !a),
    "function" == typeof g2Mus && g2Mus(PLK && !PLPA ? "g2048" === PLK : "g2048" === e && !t && !a),
    "function" == typeof bxMus && bxMus(PLK && !PLPA ? "blocs" === PLK : "blocs" === e && !t && !a),
    cbMus(PLK && !PLPA ? "colorie" === PLK : "colorie" === e && !t && !a),
    unMus(PLK && !PLPA ? "hoho" === PLK : "hoho" === e && !t && !a),
    chMus(PLK && !PLPA ? "cherche" === PLK : "cherche" === e && !t && !a),
    lfMus(PLK && !PLPA ? "sudoku" === PLK : "sudoku" === e && !t && !a),
    ecMus(PLK && !PLPA ? "chess" === PLK : "chess" === e && !t && !a),
    dmMus(PLK && !PLPA ? "draughts" === PLK : "draughts" === e && !t && !a),
    mtMus(PLK && !PLPA ? "scrabble" === PLK : "scrabble" === e && !t && !a),
    ahMus(PLK && !PLPA ? "airhockey" === PLK : "airhockey" === e && !t && !a),
    bkMus(!1),
    "function" == typeof ccMus && ccMus(PLK && !PLPA ? "carcache" === PLK : "carcache" === e && !t && !a),
    "function" == typeof blMus && blMus(PLK && !PLPA ? "billard" === PLK : "billard" === e && !t && !a),
    "function" == typeof soMus && soMus(PLK && !PLPA ? "solitaire" === PLK : "solitaire" === e && !t && !a),
    "function" == typeof zrMus && zrMus(PLK && !PLPA ? "recif" === PLK : "recif" === e && !t && !a),
    "function" == typeof kbMus && kbMus(PLK && !PLPA ? "brick" === PLK : "brick" === e && !t && !a),
    "function" == typeof zgMus && zgMus(PLK && !PLPA ? "garde" === PLK : "garde" === e && !t && !a),
    "function" == typeof zcMus && zcMus(PLK && !PLPA ? "crabes" === PLK : "crabes" === e && !t && !a),
    "function" == typeof rcMus && rcMus(PLK && !PLPA ? "ricochets" === PLK : "ricochets" === e && !t && !a),
    "function" == typeof mlMus && mlMus("matchalot" === e && !t),
    "function" == typeof cnlMus && cnlMus(PLK && !PLPA ? "canal" === PLK : "canal" === e && !t && !a),
    "object" == typeof APLM && APLM.theme(t || a ? null : e || m),
    "function" == typeof nbMus && nbMus(PLK && !PLPA ? "neige" === PLK : "neige" === e && !t),
    "function" == typeof bzMus && bzMus(PLK && !PLPA ? "bulles" === PLK : "bulles" === e && !t && !a),
    "function" == typeof qzMus && qzMus(PLK && !PLPA ? "quiz" === PLK : "quiz" === e && !t && !a),
    gfMus(PLK && !PLPA ? /^galac/.test(PLK) : "galac" === e && !t && !a),
    fiMus(PLK && !PLPA ? "flow" === PLK : "flow" === e && !t && !a),
    "function" == typeof fgMus && fgMus(PLK && !PLPA ? ["planetes", "fgeau", "fgorb"].includes(PLK) : "planetes" === e && !t && !a),
    "function" == typeof mnMus && mnMus(!(PLK && !PLPA) && "peche" === e && !t && !a && mnMu.veut()), // Mer de nuages : sa musique à elle
    "function" == typeof lcMus && lcMus(!(PLK && !PLPA) && "peche" === e && !t && !a && lcMu.veut()), // Lac : la sienne aussi
    "function" == typeof ceMus && ceMus(!(PLK && !PLPA) && "peche" === e && !t && !a && ceMu.veut()), // Cerisiers : la sienne aussi
    kzMus(PLK && !PLPA ? "cuisine" === PLK : !(("cuisine" !== e && "peche" !== e) || t || a || ("peche" === e && (("object" == typeof mnMu && mnMu.on) || ("object" == typeof lcMu && lcMu.on) || ("object" == typeof ceMu && ceMu.on))))),
    xmMus((!!t || a) && "neige" !== e));
  const s = ALL.find((t) => t.id === e),
    n = document.body.style;
  document.body.dataset.jeu = s ? e : ""; // la couleur des boutons (recif-parties.js)
  if (
    (n.setProperty("--a", t ? "#d9453d" : s ? s.a : "#a99cf0"),
    n.setProperty("--b", t ? "#1f8a52" : s ? s.b : "#5458AB"),
    $("#tint").classList.toggle("on", !!s),
    document.body.classList.toggle("g", !!s),
    document.body.classList.toggle("seabg", "match3" === e),
    document.body.classList.toggle("felt", "hoho" === e),
    document.body.classList.toggle("chbg", "chess" === e || "draughts" === e),
    "match3" === e && !document.getElementById("seadeco"))
  ) {
    const e = document.createElement("div");
    ((e.id = "seadeco"),
      (e.className = "m3sea seadeco"),
      e.setAttribute("aria-hidden", "true"),
      (e.innerHTML =
        [8, 22, 35, 50, 63, 77, 90]
          .map(
            (e, t) =>
              `<span class="m3bu" style="left:${e}%;--s:${6 + (t % 3) * 4}px;--d:${5 + (t % 4) * 1.7}s;animation-delay:-${1.3 * t}s"></span>`,
          )
          .join("") +
        [
          ["tortue", "", 20, 34, 0],
          ["meduse", " r", 52, 26, -9],
          ["raie", "", 80, 30, -17],
        ]
          .map(
            (e) =>
              `<span class="m3fi${e[1]}" style="top:${e[2]}%;--t:${e[3]}s;animation-delay:${e[4]}s">${fishSVG(FISH.find((t) => t.id === e[0]))}</span>`,
          )
          .join("")),
      document.body.appendChild(e));
  }
  document.body.classList.toggle("xm", !!t);
  const o = $("#pat");
  s ? (o.className = "pt-" + e + " on") : o.classList.remove("on");
}
