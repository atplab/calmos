// Matchalot (id « matchalot ») : la porte d'entrée, seule partie du jeu dans index.html. Le jeu lui-même (dossier matchalot/, fait par
// scripts/build-matchalot.js à partir de games/matchalot/) n'est chargé qu'à la première ouverture ; chaque monde seulement quand on y va.
// Un jeu de plus, à côté d'Aqua-match (id « match3 »), qui ne change pas : deux cartes, deux sauvegardes, rien n'est copié de l'un à l'autre.
/* LE DIFFICILE : fermé à la sortie (Naka, 28 déc. : « normal d'abord »), la lanterne dit « bientôt ». Mettre true pour l'ouvrir à ceux qui ont fini les 120 niveaux :
   c'est le seul réglage à changer (d'abord les plateaux difficiles de l'épave, de la grotte et des abysses). */
const MLDUR = !1;
const mlMu = { on: !1 }; // vrai pendant un niveau : la musique de fond de l'app se tait (preferences.js)
let mlCharge = null;
/* niveaux finis : { n : en normal, d : en difficile } */
const mlFaits = () => {
  const v = Object.values(st.get("ml:niv", {}) || {});
  return { n: v.filter((x) => +x > 0).length, d: v.filter((x) => +x > 1).length };
};
/* o.jouer = 1 : lance tout de suite le prochain niveau (▶ de « Derniers jeux ») */
function mlOuvrir(o) {
  nv("games");
  cur = "matchalot";
  theme("matchalot");
  $("#nav").hidden = !0;
  app.innerHTML = `<div class="top">${bk("home")}</div><section class="glass"><p id="mlmsg" role="status">${T("Matchalot arrive…")}</p></section>`;
  const la = () => cur === "matchalot" && !!document.getElementById("mlmsg");
  mlCharge =
    mlCharge ||
    new Promise((ok, non) => {
      const s = document.createElement("script");
      s.src = "matchalot/moteur.js";
      s.onload = ok;
      s.onerror = () => ((mlCharge = null), s.remove(), non());
      document.head.appendChild(s);
    });
  mlCharge.then(
    () => la() && MCL.ouvrir(o),
    () => la() && ($("#mlmsg").textContent = T("Matchalot n’est pas arrivé. Vérifie ta connexion, puis réessaie.")),
  );
}
/* appelé par theme() à chaque changement de page : ailleurs que dans Matchalot, le jeu se ferme */
function mlMus(on) {
  !on && window.MCL && MCL.ouvertMaintenant && MCL.ouvertMaintenant() && MCL.fermer();
}
