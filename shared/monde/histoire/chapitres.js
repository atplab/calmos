function sChap(k) {
  const i = Math.max(1, Math.min(10, k)) - 1;
  return sBk(pcPages(i), { k: i + 1, end: "Continuer", lb: "ch." + (i + 1) + " : " + CHP[i].t });
}
function sBookAll() {
  const e = styRead(),
    ks = Object.keys(STORY)
      .map(Number)
      .filter((t) => UNL() || (t <= e.p && (t % 10 != 0 || e.bw >= t)))
      .map((t) => t / 10),
    pro = prPages();
  let P = pro.map((x) => ({ ...x, k: 0, l: "Prologue" }));
  ks.forEach((t) => {
    P = P.concat(pcPages(t - 1));
  });
  return sBk(P, { k: 0, x: 1, end: "Fermer", lb: "Le livre de l’histoire" });
}
function sOv(e, t) {
  const a = $("#nav");
  a && (a.hidden = !0);
  const s = $("#sfr");
  s && s.remove();
  const n = document.createElement("div");
  ((n.className = "sfr"),
    (n.id = "sfr"),
    n.setAttribute("role", "dialog"),
    n.setAttribute("aria-modal", "true"),
    (n.innerHTML = `<div class="glass sfc">${e}<button class="btn" data-a="sfx">${t || "Continuer"}</button></div>`),
    app.appendChild(n));
}
