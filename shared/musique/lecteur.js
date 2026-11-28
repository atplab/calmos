const PLT = [
  ["m3", "Marée d’étoiles", "Constellations", () => m3Mus, "#3fc0cc", "#0e4f78"],
  ["tetris", "Blocs de glace", "Tèconta", () => ttMus, "#8fd8ff", "#3d4fa0"],
  ["g2048", "Les cloches qui doublent", "2048", () => g2Mus, "#ffd9a0", "#7a4a2a"],
  ["blocs", "Le jardin de bois", "Enligne-bloc", () => bxMus, "#c8e6b0", "#3a5a2a"],
  ["colorie", "Pinceaux d’hiver", "Coloriage", () => cbMus, "#ffb36b", "#a23d8a"],
  ["hoho", "Table de velours", "HoHo", () => unMus, "#2a9d68", "#0d3b29"],
  ["cherche", "Jardin sous la neige", "Cherche et trouve", () => chMus, "#9ad98a", "#2b6a4a"],
  ["sudoku", "Chiffres au calme", "Sudoku", () => lfMus, "#9a86e8", "#2a1f66"],
  ["chess", "La clairière", "Échecs", () => ecMus, "#7fb88a", "#2b5f45"],
  ["draughts", "Le damier du soir", "Dames", () => dmMus, "#d9a066", "#5a3320"],
  ["scrabble", "Les lettres du soir", "Motuiles", () => mtMus, "#e9d3a1", "#5a3a1a"],
  ["airhockey", "Glisse sur la glace", "Air hockey", () => ahMus, "#bfe8ff", "#3a5aa8"],
  ["brick", "Rue du givre", "Casse-briques", () => bkMus, "#c8adff", "#3f3a8f"],
  ["planetes", "Bocal de lumière", "Fusion à gogo", () => fgMus, "#ffb38a", "#4a2f70"],
  ["flow", "Fils de lumière", "Fils de couleur", () => fiMus, "#ff8fb8", "#5a3a9a"],
  ["base", "Calme d’origine", "Musique de fond de l’application", () => () => {}, "#a99cf0", "#5458AB"],
  ["pr0", "Le voyage de Zeni", "Mode histoire · Prologue", () => stMus(0), "#ffd9a0", "#5a3a8a"],
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => [
    "pr" + k,
    "Chapitre " + k,
    "Mode histoire",
    () => stMus(k),
    ["#9fd8ff", "#ffc9a0", "#c9b0ff", "#a0e8c0", "#ffb0c8", "#ffe28a"][k % 6],
    ["#2a3f8a", "#6a3a5a", "#3a2a7a", "#1f5a5a", "#7a2a5a", "#5a4a1a"][k % 6],
  ]),
];
let PLC = 0;
let PLT0 = 0;
let PLE = 0;
let PLI = 0;
function plArt(e) {
  const t = PLT.find((t) => t[0] === e),
    a = "pa" + e;
  let s = "";
  return (
    (s = /^pr\d+$/.test(e)
      ? '<path d="M50 30q-16-8-32-4v46q16-4 32 4 16-8 32-4V26q-16-4-32 4z" fill="#fff" opacity=".9"/><path d="M50 30v46" stroke="#5a3a8a" stroke-width="2" opacity=".5"/><circle cx="72" cy="20" r="4" fill="#ffe9a8"/><circle cx="24" cy="16" r="2.4" fill="#fff"/>'
      : "base" === e
        ? '<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M12 38q19-14 38 0t38 0"/><path d="M12 54q19-14 38 0t38 0" opacity=".7"/><path d="M12 70q19-14 38 0t38 0" opacity=".5"/></g><circle cx="50" cy="22" r="7" fill="#ffe9a8"/>'
        : "m3" === e
          ? '<path d="M0 70q12-8 25 0t25 0 25 0 25 0v30H0z" fill="#fff" opacity=".18"/><path d="M0 82q12-8 25 0t25 0 25 0 25 0v18H0z" fill="#fff" opacity=".18"/><path d="M50 18l4.5 11 12 .8-9.3 7.6 3 11.6L50 42l-10.2 7 3-11.6-9.3-7.6 12-.8z" fill="#ffe9a8"/><ellipse cx="26" cy="64" rx="9" ry="5.5" fill="#ffd18a"/><path d="M35 64l7-5v10z" fill="#ffd18a"/><circle cx="72" cy="56" r="4" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="80" cy="42" r="2.4" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="18" cy="38" r="2.6" fill="none" stroke="#fff" stroke-width="1.2"/>'
          : "tetris" === e
            ? '<g fill="#fff" opacity=".92"><rect x="30" y="26" width="18" height="18" rx="3"/><rect x="48" y="26" width="18" height="18" rx="3"/><rect x="66" y="26" width="18" height="18" rx="3"/><rect x="48" y="44" width="18" height="18" rx="3"/></g><g fill="#fff" opacity=".4"><rect x="12" y="66" width="18" height="18" rx="3"/><rect x="30" y="66" width="18" height="18" rx="3"/><rect x="48" y="66" width="18" height="18" rx="3"/><rect x="66" y="66" width="18" height="18" rx="3"/></g>'
            : "colorie" === e
              ? '<circle cx="38" cy="42" r="22" fill="#ff5d7a" opacity=".85"/><circle cx="62" cy="42" r="22" fill="#ffd24a" opacity=".85"/><circle cx="50" cy="62" r="22" fill="#4fc3ff" opacity=".85"/><path d="M20 88L78 22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M78 22l6-8" stroke="#5a2d1a" stroke-width="5" stroke-linecap="round"/>'
              : "hoho" === e
                ? '<g transform="rotate(-18 50 62)"><rect x="24" y="22" width="34" height="50" rx="5" fill="#e5464f"/></g><g transform="rotate(0 50 62)"><rect x="33" y="20" width="34" height="50" rx="5" fill="#ffd24a"/></g><g transform="rotate(18 50 62)"><rect x="42" y="22" width="34" height="50" rx="5" fill="#3f8cff"/></g><ellipse cx="50" cy="45" rx="9" ry="14" fill="#fff" transform="rotate(30 50 45)"/>'
                : "cherche" === e
                  ? '<g fill="#fff" opacity=".35"><circle cx="20" cy="76" r="8"/><circle cx="34" cy="84" r="6"/><circle cx="80" cy="30" r="7"/></g><circle cx="44" cy="44" r="22" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="5"/><path d="M60 60l22 22" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M36 50q8-14 16-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
                  : "sudoku" === e
                    ? '<g stroke="#fff" stroke-opacity=".6" stroke-width="1.4"><path d="M20 20h60v60H20zM40 20v60M60 20v60M20 40h60M20 60h60"/></g><g fill="#fff" font-family="Georgia,serif" font-size="14" text-anchor="middle"><text x="30" y="35">5</text><text x="50" y="55">3</text><text x="70" y="75">9</text><text x="70" y="35" opacity=".6">1</text><text x="30" y="75" opacity=".6">7</text></g>'
                    : "chess" === e
                      ? '<path d="M0 100V78l10-16 8 10 10-24 12 22 8-10 14-26 16 30 8-8 14 20v24z" fill="#0b2e22" opacity=".55"/><text x="50" y="66" font-size="54" text-anchor="middle" fill="#fff">♞</text>'
                      : "airhockey" === e
                        ? '<g stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none"><circle cx="50" cy="50" r="22"/><path d="M0 50h100"/></g><circle cx="38" cy="64" r="14" fill="#e5464f"/><circle cx="38" cy="64" r="6" fill="#a8222c"/><circle cx="66" cy="38" r="8" fill="#22283a"/>'
                        : "planetes" === e
                          ? '<rect x="24" y="22" width="52" height="62" rx="12" fill="#fff" opacity=".16" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/><circle cx="40" cy="70" r="11" fill="#ff6b7a"/><circle cx="61" cy="68" r="13" fill="#ffd24a"/><circle cx="50" cy="51" r="9" fill="#8ad0ff"/><circle cx="37" cy="66" r="3" fill="#fff" opacity=".6"/>'
                        : "brick" === e
                          ? '<g fill="#fff" opacity=".9"><rect x="10" y="16" width="24" height="10" rx="2"/><rect x="38" y="16" width="24" height="10" rx="2"/><rect x="66" y="16" width="24" height="10" rx="2"/></g><g fill="#fff" opacity=".55"><rect x="24" y="30" width="24" height="10" rx="2"/><rect x="52" y="30" width="24" height="10" rx="2"/></g><circle cx="58" cy="64" r="5" fill="#ffe9a8"/><rect x="34" y="84" width="34" height="7" rx="3.5" fill="#fff"/>'
                          : '<g fill="none" stroke-width="5" stroke-linecap="round"><path d="M22 74q14-40 30-20t26-22" stroke="#ffe9a8"/><path d="M22 28q22 6 28 26t28 14" stroke="#7fe0ff"/></g><g fill="#fff"><circle cx="22" cy="74" r="6"/><circle cx="78" cy="32" r="6"/><circle cx="22" cy="28" r="6"/><circle cx="78" cy="68" r="6"/></g>'),
    `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t[4]}"/><stop offset="1" stop-color="${t[5]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${a})"/>${s}</svg>`
  );
}
const plFmt = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0");
const plEl = () => (PLK && !PLPA ? (Date.now() - PLT0) / 1e3 : PLE);
function plSess() {
  const e = navigator.mediaSession;
  if (e)
    try {
      const t = PLT[PLC];
      if (!PLK) return ((e.metadata = null), void (e.playbackState = "none"));
      e.playbackState = PLPA ? "paused" : "playing";
      const a = plArt(t[0]).replace(
          "<svg ",
          '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" ',
        ),
        s = new Image(),
        n = (a) => {
          e.metadata = new MediaMetadata({
            title: t[1],
            artist: "Calmos · " + t[2],
            album: "Musiques des jeux",
            artwork: a ? [{ src: a, sizes: "512x512", type: "image/png" }] : [],
          });
        };
      (n(""),
        (s.onload = () => {
          try {
            const e = document.createElement("canvas");
            ((e.width = e.height = 512),
              e.getContext("2d").drawImage(s, 0, 0, 512, 512),
              n(e.toDataURL("image/png")));
          } catch (e) {}
        }),
        (s.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(a)),
        [
          ["play", () => act.plpl()],
          ["pause", () => act.plpa()],
          ["nexttrack", () => act.plnx(1)],
          ["previoustrack", () => act.plnx(-1)],
        ].forEach(([t, a]) => {
          try {
            e.setActionHandler(t, a);
          } catch (e) {}
        }));
    } catch (e) {}
}
let PLA = null;
function plTone(e) {
  try {
    if (!e) return void (PLA && PLA.pause());
    if (!PLA) {
      const e = 8e3,
        t = 60 * e * 2,
        a = new Uint8Array(44 + t),
        s = new DataView(a.buffer),
        n = (e, t) => {
          for (let a = 0; a < t.length; a++) s.setUint8(e + a, t.charCodeAt(a));
        };
      (n(0, "RIFF"),
        s.setUint32(4, 36 + t, !0),
        n(8, "WAVEfmt "),
        s.setUint32(16, 16, !0),
        s.setUint16(20, 1, !0),
        s.setUint16(22, 1, !0),
        s.setUint32(24, e, !0),
        s.setUint32(28, 2 * e, !0),
        s.setUint16(32, 2, !0),
        s.setUint16(34, 16, !0),
        n(36, "data"),
        s.setUint32(40, t, !0));
      for (let a = 0; a < t / 2; a++)
        s.setInt16(44 + 2 * a, Math.round(24 * Math.sin((2 * Math.PI * 25 * a) / e)), !0);
      ((PLA = new Audio(URL.createObjectURL(new Blob([a], { type: "audio/wav" })))),
        (PLA.loop = !0),
        PLA.setAttribute("playsinline", ""));
    }
    PLA.play().catch(() => {});
  } catch (e) {}
}
function plApply() {
  (plTone(!!PLK && !PLPA),
    PLT.forEach((e) => {
      try {
        e[3]()(
          PLK && !PLPA
            ? e[0] === PLK
            : !(PLK && document.hidden) && void 0 !== cur && cur === ("m3" === e[0] ? "match3" : e[0]),
        );
      } catch (e) {}
    }),
    "object" == typeof xmMu && xmMu.want && xmMus(!0),
    apply());
}
function plTick() {
  if (!document.getElementById("plp")) return (clearInterval(PLI), void (PLI = 0));
  const e = plEl(),
    t = document.getElementById("ple"),
    a = document.getElementById("plpb");
  (t && (t.textContent = plFmt(e)), a && (a.style.width = (((e % 240) / 240) * 100).toFixed(1) + "%"));
}
const plFav = () => {
  try {
    const e = st.get("pl:fav", []);
    return Array.isArray(e) ? e : [];
  } catch (e) {
    return [];
  }
};
const plHe = (e, t) =>
  `<button class="plhe${t.includes(e) ? " on" : ""}" data-a="plfv" data-v="${e}" aria-label="${t.includes(e) ? "Retirer des favoris" : "Ajouter aux favoris"}" aria-pressed="${t.includes(e)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg></button>`;
function plDraw() {
  let e = document.getElementById("plo");
  const t = e ? e.scrollTop : 0;
  if (!e) {
    ((e = document.createElement("div")),
      (e.id = "plo"),
      (e.className = "plo"),
      document.body.appendChild(e));
    let t = 0,
      a = 0,
      s = !1;
    (e.addEventListener(
      "touchstart",
      (n) => {
        ((s = !1),
          (a = 0),
          !(e.scrollTop <= 0 && 1 === n.touches.length) ||
            (n.target.closest && n.target.closest("input")) ||
            ((t = n.touches[0].clientY), (s = null)));
      },
      { passive: !0 },
    ),
      e.addEventListener(
        "touchmove",
        (n) => {
          if (null === s || !0 === s) {
            const o = n.touches[0].clientY - t;
            if (null === s)
              if (o > 8 && e.scrollTop <= 0) s = !0;
              else if (o < -4) return void (s = !1);
            !0 === s &&
              (n.preventDefault(),
              (a = Math.max(0, o)),
              (e.style.transition = "none"),
              (e.style.transform = "translateY(" + a + "px)"));
          }
        },
        { passive: !1 },
      ));
    const n = () => {
      (!0 === s &&
        ((e.style.transition = "transform .25s ease"), a > 110 ? act.plx() : (e.style.transform = "")),
        (s = !1));
    };
    (e.addEventListener("touchend", n), e.addEventListener("touchcancel", n));
  }
  const a = PLT[PLC],
    s = !!PLK && !PLPA,
    n = (e) => `<svg viewBox="0 0 24 24" aria-hidden="true">${e}</svg>`,
    o = plFav(),
    i = (e) =>
      `<div class="plrw"><button class="plr${PLK === e[0] ? " on" : ""}" data-a="plp" data-v="${e[0]}"><span class="plth">${plArt(e[0])}</span><span class="plrt"><b>${e[1]}</b><small>${e[2]}</small></span>${PLK !== e[0] || PLPA ? "" : '<i class="pleq"><u></u><u></u><u></u></i>'}</button>${plHe(e[0], o)}</div>`,
    r = PLT.map(i).join(""),
    l = PLT.filter((e) => o.includes(e[0]))
      .map(i)
      .join("");
  ((e.innerHTML = `<div class="plp" id="plp" style="--c1:${a[4]};--c2:${a[5]}"><div class="plh"><button class="plcl" data-a="plx" aria-label="Fermer">${n('<path d="M6 9l6 6 6-6"/>')}</button><b>Lecteur de musique</b><span></span></div>\n <div class="plcv${s ? " pl" : ""}">${plArt(a[0])}</div><div class="plti"><div><b>${a[1]}</b><span>Calmos · ${a[2]}</span></div>${plHe(a[0], o)}</div>\n <div class="plpbw"><div class="plpbr"><i id="plpb" style="width:0"></i></div><div class="plt"><span id="ple">${plFmt(plEl())}</span><span>en boucle</span></div></div>\n <div class="plct"><button data-a="plnx" data-v="-1" aria-label="Précédent">${n('<path d="M6 5v14M19 5L8 12l11 7z" fill="currentColor"/>')}</button><button class="plbig" data-a="plpl" aria-label="${s ? "Pause" : "Lecture"}">${n(s ? '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>' : '<path d="M8 5l12 7-12 7z" fill="currentColor"/>')}</button><button data-a="plnx" data-v="1" aria-label="Suivant">${n('<path d="M18 5v14M5 5l11 7-11 7z" fill="currentColor"/>')}</button></div>\n <label class="plvo">${n('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>')}<input type="range" min="0" max="100" value="${prefs().vol}" data-r="vol" aria-label="Volume"><span id="vv" hidden></span></label><button class="plbgb${!1 === prefs().pbg ? "" : " on"}" data-a="plbg" aria-pressed="${!1 !== prefs().pbg}">${n('<path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2"/>')}<span>Musique hors de l’application<small>${!1 === prefs().pbg ? "Désactivée : la musique s’arrête quand tu quittes" : "Activée : la musique continue quand tu quittes"}</small></span><i></i></button>\n ${l ? `<h3>Favoris</h3><div class="plls">${l}</div>` : ""}<h3>Toutes les musiques</h3><div class="plls">${r}</div>${PLK ? '<button class="btn alt plsp" data-a="pls">Arrêter la lecture</button>' : ""}</div>`),
    PLI || (PLI = setInterval(plTick, 1e3)),
    plTick(),
    (e.scrollTop = t),
    document.querySelectorAll(".plfab").forEach((e) => e.classList.toggle("on", !!PLK && !PLPA)));
}
function plStart(e) {
  const t = prefs();
  (t.music || ((t.music = !0), savePrefs()),
    (PLC = (e + PLT.length) % PLT.length),
    (PLK = PLT[PLC][0]),
    (PLPA = !1),
    (PLT0 = Date.now()),
    (PLE = 0),
    audio(),
    plApply(),
    plSess(),
    plDraw());
}
(Object.assign(act, {
  plbg: () => {
    const e = prefs();
    ((e.pbg = !1 === e.pbg), savePrefs(), plDraw());
  },
  plr: plDraw,
  plx: () => {
    const e = document.getElementById("plo");
    e &&
      !e.classList.contains("out") &&
      (e.classList.add("out"),
      (e.style.transition = "transform .28s ease"),
      (e.style.transform = "translateY(100%)"),
      setTimeout(() => {
        e.classList.contains("out") && e.remove();
      }, 290));
  },
  plp: (e) => {
    const t = PLT.findIndex((t) => t[0] === e);
    if (PLK === e && !PLPA) return ((PLC = t), void act.plpa());
    plStart(t);
  },
  plpl: () => {
    if (!PLK) return plStart(PLC);
    PLPA
      ? ((PLPA = !1), (PLT0 = Date.now() - 1e3 * PLE), audio(), plApply(), plSess(), plDraw())
      : act.plpa();
  },
  plpa: () => {
    PLK && ((PLE = plEl()), (PLPA = !0), plApply(), plSess(), plDraw());
  },
  plfv: (e) => {
    const t = plFav(),
      a = t.indexOf(e);
    (a < 0 ? t.push(e) : t.splice(a, 1), st.set("pl:fav", t), plDraw());
  },
  plnx: (e) => plStart(PLC + (+e || 1)),
  pls: () => {
    ((PLK = null), (PLPA = !1), (PLE = 0), plApply(), plSess(), plDraw());
  },
}),
  (act.plMode = (e) => {
    if (e && !plUnl(e))
      return msg(
        "orbite" === e
          ? "Mode Planètes : termine d’abord 35 niveaux en mode Fruits ou Sous l’eau."
          : "Mode Sous l’eau : termine d’abord 15 niveaux du mode Fruits.",
      );
    try {
      st.set("pl:mode", e || "");
    } catch (e) {}
    hub("planetes");
  }),
  (act.chDlg = (f) => {
    const d0 = document.getElementById("chdl");
    d0 && d0.remove();
    const d = document.createElement("div");
    d.id = "chdl";
    const r = () => {
      const t = CH.cfg;
      return `<div class="chdb" role="dialog" aria-label="Règles de la partie"><h2>Règles de la partie</h2><p class="note" style="margin:0 0 12px">${"*mm" === f ? "Recherche d’un adversaire en ligne." : "Défi contre " + esc(chNm(f)) + "."} Choisis avant de commencer.</p><div class="chgr"><div class="chl">Ta couleur</div><div class="chq">${[
        [1, "Blancs"],
        [-1, "Noirs"],
        [0, "Au hasard"],
      ]
        .map(
          ([v, n]) =>
            `<button class="chc${(t.col || 0) === v ? " on" : ""}" data-a="chDlgS" data-v="col:${v}">${n}</button>`,
        )
        .join(
          "",
        )}</div></div><div class="chgr"><div class="chl">Durée de la partie <span class="chs2">par joueur</span></div><div class="chq">${CHTC.map((e) => `<button class="chc${(t.tc || 0) === e ? " on" : ""}" data-a="chDlgS" data-v="tc:${e}">${chTcT(e)}</button>`).join("")}</div></div><div class="chrow" style="margin-top:14px"><button class="btn" data-a="chDlgGo" data-v="${esc(f)}">${"*mm" === f ? "Chercher une partie" : "Envoyer le défi"}</button><button class="btn alt" data-a="chDlgX">Annuler</button></div></div>`;
    };
    window.__chDlgR = r;
    d.innerHTML = r();
    document.body.appendChild(d);
  }),
  (act.chDlgS = (v) => {
    const [k, x] = String(v).split(":");
    ("col" !== k && "tc" !== k) || ((CH.cfg[k] = +x), st.set("ch:cfg", CH.cfg));
    const d = document.getElementById("chdl");
    d && window.__chDlgR && (d.innerHTML = window.__chDlgR());
  }),
  (act.chDlgX = () => {
    const d = document.getElementById("chdl");
    d && d.remove();
  }),
  (act.chDlgGo = (v) => {
    (act.chDlgX(), "*mm" === v ? chSearch2() : act.chInv(v));
  }),
  (act.socPlay = (e) => {
    const [t, a] = String(e).split(":");
    if (!a || !SO.P[a]) return;
    const s = (e, t) => setTimeout(e, t);
    "chess" === t
      ? (act.open("chess"), s(() => act.chDlg(a), 80))
      : "scrabble" === t
        ? (act.scrOpen(a),
          s(() => {
            const e = SC.G[a];
            SC.fid !== a || (e && !e.e) || act.scNew();
          }, 1e3))
        : "hoho" === t
          ? (act.open("hoho"),
            s(() => {
              ((UN.cfg.fr = [a]), act.unMake());
            }, 80))
          : "airhockey" === t
            ? (act.open("airhockey"), s(() => act.ahAsk(a), 80))
            : "galac" === t && (act.open("galac"), s(() => act.gfRcCh(a), 500));
  }));
