(() => {
  /* Journal des nouveautés (ouvert depuis la notification « Nouveautés ») */
  const CL = [
    [
      "5 décembre 2026",
      [
        [
          "🪨",
          "Nouveau jeu : Ricochets",
          "Fais ricocher des pierres sur l’eau : mode libre, 100 niveaux dans des lieux tous différents, pierres à collectionner, Empilement et Cabane, avec des sons de nature.",
        ],
        [
          "⛵",
          "Nouveau jeu : Bouchons au ponton",
          "Fais glisser les bateaux pour dégager le canal et aider Zeni à sortir par l’écluse, niveau après niveau.",
        ],
      ],
    ],
  ];
  window.chgOpen = () => {
    const o0 = document.getElementById("chgo");
    o0 && o0.remove();
    const o = document.createElement("div");
    o.className = "sfr";
    o.id = "chgo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.innerHTML = `<div class="glass sfc chgc"><h2>Nouveautés</h2>${CL.map(([d, L]) => `<p class="chgd">${d}</p><ul class="chgl">${L.map(([i, t, x]) => `<li><i>${i}</i><div><b>${t}</b><span>${x}</span></div></li>`).join("")}</ul>`).join("")}<button class="btn" data-a="chgx">Super !</button></div>`;
    o.addEventListener("click", (e) => {
      (e.target === o || e.target.closest("[data-a=chgx]")) && o.remove();
    });
    document.body.appendChild(o);
  };
  const s = document.createElement("style");
  s.textContent = `.chgc{max-height:86dvh;overflow:auto;text-align:left}.chgc h2{margin:0 0 2px;text-align:center}.chgd{margin:0 0 10px;text-align:center;opacity:.7;font-size:13px}.chgl{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:10px}.chgl li{display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:14px;background:rgba(255,255,255,.07)}.chgl i{font-style:normal;font-size:22px;line-height:1.1;flex:none;width:28px;text-align:center}.chgl b{display:block;font-size:14px;margin-bottom:2px}.chgl span{font-size:12.5px;opacity:.82;line-height:1.4}.chgc .btn{width:100%}`;
  document.head.appendChild(s);
  setTimeout(() => {
    act.chgx = () => {
      const o = document.getElementById("chgo");
      o && o.remove();
    };
  }, 500);
})();
