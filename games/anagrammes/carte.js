const anaOn = () => !0;
function anaCard() {
  const e = lvMA("ana"),
    t = [...Array(e).keys()].filter((e) => st.get(ckey("ana") + ":" + e, !1)).length;
  if (!anaOn()) {
    const e = [...Array(60).keys()].findIndex(
      (e) => !st.get(ckey("mots") + ":" + e, !1) && !st.get("k:mots:" + e, !1),
    );
    return `<section class="rc xlk" data-g="${ANA.ic}"><div class="rc-ic">🔒</div><div class="rc-t"><small>Anagramme</small><b>Débloqué au niveau 12</b><span>Tu en es au niveau ${Math.max(1, e + 1)} du Jeu de mots</span></div></section>`;
  }
  return `<section class="rc pt-ana" style="--a:${ANA.a};--b:${ANA.b}" data-g="${ANA.ic}"><div class="rc-ic">${ANA.ic}</div><div class="rc-t"><small>Nouveau mode</small><b>Anagramme</b><span>${t ? t + " niveau" + (t > 1 ? "s" : "") + " terminé" + (t > 1 ? "s" : "") : "Aucun niveau terminé"}</span></div><button class="rc-go" data-a="open" data-v="ana">${t ? "Continuer" : "Jouer"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></section>`;
}
