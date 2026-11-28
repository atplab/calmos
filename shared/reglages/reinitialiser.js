function rsAsk() {
  const o = document.getElementById("rsmo");
  o && o.remove();
  const e = document.createElement("div");
  e.id = "rsmo";
  e.className = "sfr";
  e.setAttribute("role", "dialog");
  e.setAttribute("aria-modal", "true");
  e.innerHTML =
    '<div class="glass sfc"><div class="pecard rsc"><small style="color:#ff9a9a">Attention</small><h2>Réinitialiser la progression ?</h2><p>Tes bulles, ton aquarium, tes jardins, tes scores et ton histoire seront effacés sur cet appareil. Cette action est définitive.' +
    (st.get("sync:acc", !1) ? " La sauvegarde de ton compte sera remise à zéro aussi." : "") +
    '</p><p class="kzsm">Le Poisson cristal, offert aux comptes existants, est conservé.</p><div class="rsb"><button class="btn alt" data-a="rstNo">Annuler</button><button class="btn rsd" data-a="rstGo">Oui, tout effacer</button></div></div></div>';
  document.body.appendChild(e);
}
