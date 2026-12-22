var sCa = null, // carte de l’histoire gardée entre deux ouvertures (dayScreen, sSky)
  sCaK = {}; // v1762 : une carte gardée par mode (s = normal, x = Noël) : passer de l’un à l’autre ne la reconstruit plus
function dayScreen() {
  ((cur = null), (origin = "day"), nv("daily"), (mt = "m"), (sBusy = !1), clearTimeout(sMT));
  const e = styRead(),
    t = sxOn();
  xmMus(t);
  t ||
    ("object" == typeof prMu && ((prMu.__pg = 1), (prMu.__pk = e.p < 1 ? 0 : Math.min(11, sCh(e.p) + 1))),
    prMus(!0, prMu.__pk));
  try {
    skyChap();
  } catch (e) {}
  // Carte gardée entre deux ouvertures (v1721) : les deux cartes (jour, nuit) font ~8 600 éléments SVG, longues à
  // construire et à mettre en page sur téléphone. Si leur code n'a pas changé, on reprend les mêmes nœuds. La carte
  // qui ne se voit pas à cette heure (nuit en plein jour, jour en pleine nuit) n'est remplie qu'au besoin (sSky).
  const md = t ? xMapSVG(e, "d") : sMapSVG(e, "d"),
    mn = t ? xMapSVG(e, "n") : sMapSVG(e, "n"),
    sk = aqSky(),
    ck = t ? "x" : "s",
    ca = sCaK[ck],
    re = ca && ca.d === md && ca.n === mn && ca.el ? ca.el : null,
    coq = (v) => v.slice(0, v.indexOf(">")) + ' data-lz="1"></svg>';
  app.innerHTML = `${re ? '<div id="stg"></div>' : `<div class="stg" id="stg" data-ph="${sk.ph}" style="--sun:${sk.s.toFixed(3)}"${t ? ' data-x="1"' : ""}><div class="smv" id="smv">${"night" === sk.ph ? coq(md) : md}${"day" === sk.ph ? coq(mn) : mn}<div class="sgy" id="guy"><svg viewBox="-100 -68 130 100" aria-hidden="true">${ZJ.h(t ? GUYSVG : GUYAQ)}</svg></div></div></div>`}${t ? xHud(e) : sHud(e)}${aquaRemind()}${xmasOn() && sxOk(e) ? `<button class="xmfl xmmd${t ? " on" : ""}" data-a="xmTog"><span aria-hidden="true">🎄</span>${t ? "Mode normal" : "Mode Noël"}</button>` : ""}<div class="xmfw">${advOn() ? advBtn() : ""}</div><p class="m shm" id="m" role="status" aria-live="polite"></p>${t ? xBar(e) : sBar(e)}`;
  re ? $("#stg").replaceWith(re) : (sCaK[ck] = { d: md, n: mn, el: $("#stg") });
  ZJE.rafraichir();
  sCa = sCaK[ck];
  sCa.lz = { smap: md, smapn: mn };
  const a = $("#stg"),
    s = SGY.NXY[t ? e.xp || 0 : e.p];
  if (
    (a.__pd ||
      ((a.__pd = 1),
      ["touchmove", "wheel", "gesturestart"].forEach((e) =>
        a.addEventListener(e, (e) => e.preventDefault(), { passive: !1 }),
      )),
    sSky(),
    sHudPos(),
    sPlace(s[0], s[1]),
    sWide(),
    window.__sRz ||
      ((window.__sRz = 1),
      addEventListener("resize", () => {
        ($("#stg") && sWide(), $("#stg") && SGY && SGY.cur && (sHudPos(), sPlace(SGY.cur[0], SGY.cur[1])));
      })),
    window.__sSk ||
      ((window.__sSk = 1),
      setInterval(() => {
        $("#stg") && sSky();
      }, 6e4),
      document.addEventListener("visibilitychange", () => {
        !document.hidden && $("#stg") && sSky();
      })),
    t && xFr)
  ) {
    const e = xFr;
    ((xFr = 0), xChOpen(e));
  } else if (t && !st.get("stx:i", 0)) (st.set("stx:i", 1), ZJE.avant(xPro));
  else if (!t && sFrag) {
    const e = sFrag;
    ((sFrag = 0), sChap(e / 10));
  } else st.get("sty:i", 0) || 0 !== e.p || 0 !== e.e || (st.set("sty:i", 1), ZJE.avant(sPro));
}
function sRef() {
  const e = styRead();
  try {
    skyChap();
  } catch (e) {}
  const t = document.createElement("div");
  t.innerHTML = sBar(e);
  const a = $("#sbar"),
    s = t.querySelector("#sbar");
  a && s && a.replaceWith(s);
  document.querySelectorAll(".sgt").forEach((e) => e.remove());
  const n = t.querySelector(".sgt");
  n && (a && s ? $("#sbar").after(n) : 0);
  const o = $(".shc small");
  o && (o.textContent = `${CHP[sCh(e.p)].t} · étape ${e.p} / ${SMX} ▾`);
  const i = $(".sty-bar b");
  i && (i.style.width = ((e.p / SMX) * 100).toFixed(1) + "%");
  const r = $(".shud .chip");
  r && (r.textContent = "🫧 " + FLX());
  sSky();
}
function sArrive(e, f) {
  sBusy = !1;
  const t = e % 5 == 0 && e % 10 != 0;
  let a = 0;
  for (let k = null == f ? e : f + 1; k <= e; k++) a += k % 5 == 0 && k % 10 != 0 ? 6 : 1;
  ((fl += a),
    st.set("fl", fl),
    $("#smap")
      ? (sfx(t ? 784 : 660, 0.5),
        vib([20, 40, 20]),
        sRef(),
        t
          ? ((mt = "m"), sMsg("+" + a + " 🫧 · étape " + e))
          : e % 10 == 0
            ? ((mt = "m"), sMsg(BOSS[sCh(e)].n.replace(/^le/, "Le") + " bloque le chemin."))
            : ((mt = "m"), sMsg("+1 🫧 · étape " + e)))
      : 0);
  try {
    gStepNotify(f, e);
  } catch (x) {}
}
function sGo() {
  if (sxOn()) return xGo();
  if (sBusy) return;
  const e = styRead();
  if (((mt = "m"), styGate(e))) return bossScreen();
  if (e.p >= SMX) return sMsg("Le voyage continue bientôt… d’autres histoires sont à venir ✦");
  if (styDust(e) < 10) {
    const t = 10 - (styDust(e) % 10);
    return sMsg(
      "Il faut une perle (10 fragments de nacre) : encore " +
        t +
        " fragment" +
        (t > 1 ? "s" : "") +
        ". Termine des niveaux dans les jeux.",
    );
  }
  sBusy = !0;
  const t = e.p,
    nd = Math.min(Math.floor(styDust(e) / 10), 10 * (Math.floor(t / 10) + 1) - t, SMX - t);
  ((e.p += Math.max(1, nd)), styWrite(e));
  const a = $("#sbar button");
  (a && (a.disabled = !0), sWalk(t, e.p, () => sArrive(e.p, t)));
}
