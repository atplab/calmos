/* Touche Retour d'Android (v2086, demandé) : la fenêtre du dessus se ferme d'abord, la page derrière ne bouge pas.
   bkFen() renvoie 1 = une fenêtre fermée, -1 = fenêtre à laquelle il faut répondre (âge, bienvenue, langue : Retour ne
   fait alors que proposer de quitter), 0 = aucune fenêtre. Appelé en premier par bkH (modules-demarrage.js).
   Une fenêtre ajoutée au <body> avec role="dialog" est prise en compte toute seule : on touche son bouton de fermeture
   (BKFER, sinon « Fermer », « Annuler », « Plus tard »…, sinon son seul bouton). Les fenêtres qui ont leur propre
   window.__calmosBack (marée, albums, échanges, aquariums, vitrine) gardent le leur. */
const BKFER =
  '[data-a$="ShX"],[data-a="gOrdX"],[data-a="pjVueX"],[data-a="gUnlX"],[data-a="mpx"],[data-a="ntClose"],[data-a="chgx"],[data-a="semr"],[data-a="semx"],[data-a="stEndX"],[data-a="advX"],[data-a="aqnc"],[data-a="jdachno"],[data-a="jdx"],[data-a="adNo"],[data-a="shopX"],[data-a="chDlgX"],[data-a="rstNo"],[data-a="pvX"],[data-a="ptAideX"],[data-a="dsbvX"],[data-a="flSkX"],[data-a="avbReste"],[data-a="dmx"],[data-a="peMoX"],[data-a="cdAlbX"],[data-a="infX"],[data-a="pfEdX"],[data-a="wlShX"],[data-a="ctmChancesFin"],[data-a="pouCad"]:not([data-v="aq"]),#dlno,#fbx,#pzr,.rlx,[data-x="n"],[data-pp],#updm .x,[data-fam="cancel"]';
const BKTXT =
  /^(✕|×|‹?\s*retour|fermer|annuler|plus tard|pas maintenant|non|non merci|rester|reprendre|ok|merci( !)?|super( !)?|compris|c’est compris|d’accord|close|cancel|back|later|not now|no|no thanks|stay|resume|thanks!?|thank you!?|great!?|got it)$/i;
function bkFen() {
  if (window.DEBUT && DEBUT.actif() && !document.getElementById("apm")) return -1; // début de l'app : on ne sort pas du petit niveau en route
  const vu = (x) => !x.hidden && !x.closest("[hidden],.out") && x.getClientRects().length && "hidden" !== getComputedStyle(x).visibility,
    haut = (x) => {
      for (; x.parentElement && x.parentElement !== document.body; ) x = x.parentElement;
      return x;
    },
    L = [];
  document.querySelectorAll('[role="dialog"],[role="alertdialog"],.sfr,#famlock').forEach((x) => {
    const r = haut(x);
    // dans la page : seulement les panneaux posés par-dessus (jardin, profil, scores)
    if ("app" === r.id ? !x.matches(".jdpan,.pf2-sh,.infin,.pemo") : /^(sfr|plo|aqsh|nav|zjo)$/.test(r.id)) return;
    vu(x) && !L.some((o) => o.r === r && o.x.contains(x)) && L.push({ x, r, z: +getComputedStyle(r).zIndex || 0 });
  });
  if (!L.length) return 0;
  const o = L.reduce((a, b) => (b.z >= a.z ? b : a)),
    d = "app" === o.r.id ? o.x : o.r;
  if (d.matches("#lgdep,#apsc") || ("famlock" === d.id && !d.querySelector('[data-fam="cancel"]'))) return -1;
  const B = [...d.querySelectorAll("button,[data-a]")].filter((b) => !b.disabled && !b.closest("[hidden]")),
    nom = (b) => (b.getAttribute("aria-label") || b.textContent || "").replace(/\s+/g, " ").trim(),
    b = d.querySelector('[data-a="jdvx"]') /* le comptoir du crabe, posé sur l'inventaire */ || [...d.querySelectorAll(BKFER)].find((b) => !b.closest("[hidden]")) || B.find((b) => /^(fermer|close)/i.test(nom(b))) || B.find((b) => BKTXT.test(nom(b)) || BKTXT.test(b.textContent.trim())) || (1 === B.length ? B[0] : null);
  b ? b.click() : d.id && "infd" === d.id ? d.remove() : d.click();
  return 1;
}
