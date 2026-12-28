/* La barre du bas : la même dans la ville, chez Zeni, dans ta ville et dans « Rejouer ». L'onglet où on est se colore ; en haut, « Calmos » ferme le jeu
   et les bulles se voient toujours. Elle reste en place quand on change d'onglet, et s'en va dès qu'on joue ou qu'un panneau s'ouvre (style.css). */
const barre = $("#barre"), ONGLETS = [["cite", "Déménager"], ["zeni", "Chez Zeni"], ["amis", "Ta ville"], ["rejouer", "Rejouer"]];
JEUX.onglet = (id) => (FIL || (id === "zeni" && (racine === "zeni" || JEUX.zeni.visite)) ? "" : ONGLETS.some(([k]) => k === id) ? id : "");
/* sa hauteur, en points de la scène */
const basse = () => barre.offsetHeight / S.s;
{
  const croix = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 6l12 12M18 6L6 18" stroke="#0b2f4a" stroke-width="3" stroke-linecap="round"/></svg>';
  $("#retour").insertAdjacentHTML("beforeend", `<span>${croix}<b>Calmos</b></span>`); $("header").insertAdjacentHTML("beforeend", `<div class="bourse" aria-label="Tes bulles"><svg viewBox="0 0 76 76" width="28" height="28">${bulleSVG(38)}</svg><b></b></div>`);
  let garnie = 0, vu = "";
  const garnit = () => {
    garnie = 1; const I = {
      cite: '<span class="mai"></span>', zeni: `<img alt="" src="${IU("zeni")}">`, amis: `<img alt="" src="${IU("ta-theiere")}">`, rejouer: coquille("ronde", "corail", "pois"),
    };
    barre.innerHTML = neuf(ONGLETS.map(([k, n]) => `<button data-i="${k}"><i>${I[k]}</i><b>${n}</b></button>`).join("")); $(".mai", barre).append(QUAI.bateau([0, 0, 0], 2, 46, 0, false, 1.500));
  };
  JEUX.bourse = () => { $(".bourse b").textContent = String(CAL.compte()).replace(/\B(?=(\d{3})+$)/g, "\u00a0"); };
  /* appelée quand la nouvelle scène se montre */
  JEUX.barre = (id) => {
    const k = JEUX.onglet(id), j = $("#jeu"); if (k && !garnie) garnit(); j.classList.toggle("hub", !!k); j.classList.toggle("etroit", S.H < 700 && innerWidth < 440); j.dataset.hub = k; if (k) JEUX.bourse(); barre.inert = !k; $("#retour").setAttribute("aria-label", k ? "Fermer, revenir à Calmos" : "Retour");
    for (const b of barre.children) { const on = b.dataset.i === k; b.setAttribute("aria-current", on ? "page" : "false"); if (on && vu && vu !== k && !calme) b.firstChild.animate([{ translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }], { duration: 380, easing: "ease-out" }); } vu = k;
  };
  barre.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b && !PAS && b.dataset.i !== enCours) JEUX.va1(b.dataset.i); };
}
/* « Rejouer » : une étape seule, au niveau où on en est */
{
  const vignette = {
    bateau: () => { const e = el(`<img alt="" class="rfond" src="${IU("port-fond-0")}" style="width:560px;left:-196px;top:-86px"><span class="rbat"></span>${img("clown").replace("<img", '<img style="width:44px;left:92px;top:38px;transform:scaleX(-1)"')}`, "rim"); $(".rbat", e).append(QUAI.bateau([0, 0, 0, 1], 2, 48, 0, false, 1.500)); return e; },
    boutique: () => el(`<img alt="" class="rfond" src="${IU("fond-boutique-c")}" style="height:370px;left:50%;bottom:-110px;translate:-50% 0"><span class="rcoq" style="left:50%;bottom:30px;width:80px;height:80px;margin-left:-40px">${coquille("ronde", "corail", "pois")}</span>`, "rim"),
    file: () => el(`<img alt="" class="rfond" src="${IU("fond-plage-c")}" style="height:360px;left:50%;bottom:-60px;translate:-50% 0">${[["ronde", "corail", "uni", 34, 10], ["tour", "lagon", "rayures", 48, 48], ["ronde", "miel", "pois", 62, 100]].map(([a, b, c, w, x]) => `<span class="rcoq" style="left:${x}px;bottom:18px;width:${w}px;height:${w}px">${coquille(a, b, c)}</span>`).join("")}`, "rim"),
    maison: () => el(`<img alt="" class="rfond" src="${IU("ta-pres")}" style="height:420px;left:-90px;bottom:-60px"><img alt="" src="${IU("ta-phare")}" style="height:118px;left:50%;top:50%;translate:-50% -50%">`, "rim", "background:#a9dcdc"),
  };
  const L = [["bateau", "Le bateau"], ["boutique", "La boutique"], ["file", "La file des coquilles"], ["maison", "Décorer une maison"]];
  JEUX.rejouer = {
    nom: "Rejouer", niv: () => "Une étape seule", fond: () => eau(["#dff3f2", "#c4e6ea", "#a5d5de"], ["#000", "#000"]),
    jouer() {
      const n = JEUX.memoire().niv || {}, c = met(`<div class="rejg">${L.map(([k, t]) => `<button class="rej" data-i="${k}"><b>${t}</b><small>${k === "maison" ? "Pour le plaisir" : `Niveau ${(n[k] || 0) + 1}`}</small></button>`).join("")}</div>`, "rejz", `left:0;top:${-S.T}px;width:384px;height:${S.H + S.T - basse()}px;--ht:${70 / S.s + S.T}px`);
      c.querySelectorAll(".rej").forEach((b) => b.prepend(vignette[b.dataset.i]())); c.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); b && !PAS && JEUX.va1(b.dataset.i); });
    },
  };
}
JEUX.va1 = (k, n) => { if (!CAL.ouvert() && k !== "zeni" && k !== "amis") return CAL.versJeuFerme(); FIL = null; JEUX.silence && JEUX.silence(); if (k === "zeni") JEUX.zeni.va({ vue: "d", retour: "cite" }); else if (JEUX[k].va && k !== "amis") JEUX[k].va(n); enchaine(k, "droite"); };
