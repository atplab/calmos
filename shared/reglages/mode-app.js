const DMSTIM = ["airhockey", "cuisine", "tetris", "brick", "galac"];
const APM = () => "reg";
const dmR = (e, t) => ("calm" === APM() && DMSTIM.includes(e) ? 0 : t);
try {
  st.get("mig:hoho") ||
    (st.set(
      "g:hide",
      st.get("g:hide", []).filter((e) => "hoho" !== e),
    ),
    st.set("mig:hoho", 1));
} catch (e) {}
function apMode(e) {
  const t = new Set(st.get("g:hide", []));
  (DMSTIM.forEach((a) => ("calm" === e ? t.add(a) : t.delete(a))),
    st.set("g:hide", [...t]),
    st.set("app:mode", e));
}
/* Conditions d'utilisation, ouvertes depuis la bienvenue (shared/ui/debut.js) */
function apCond() {
  if (document.getElementById("apm")) return;
  const e = document.createElement("div");
  e.className = "sfr";
  e.id = "apm";
  e.setAttribute("role", "dialog");
  e.setAttribute("aria-modal", "true");
  e.innerHTML =
      '<div class="glass sfc apmc"><h2>Conditions d’utilisation</h2><p class="apd2">En utilisant le jeu, tu acceptes ces conditions.</p><ul class="apl apt2"><li><div><span>Calmos s’adresse aux personnes de 14 ans et plus. Si tu as moins de 14 ans, demande l’accord d’un parent ou d’un tuteur avant de créer un compte, d’acheter ou d’utiliser les fonctions sociales.</span></div></li><li><div><span>Le jeu est fourni pour un usage personnel, tel quel, sans garantie de disponibilité continue.</span></div></li><li><div><span>Pas de triche ni d’abus qui fausseraient les classements ou perturberaient les autres joueurs. Nextonset peut suspendre un compte en cas d’abus.</span></div></li><li><div><span>Les bulles 🫧 sont une monnaie virtuelle du jeu : ils n’ont aucune valeur réelle, ne sont ni échangeables contre de l’argent, ni transférables entre comptes.</span></div></li><li><div><span>Nextonset peut modifier le jeu, ses niveaux, ses contenus (y compris les packs et les contenus achetés) et ces conditions, en tout temps. L’utilisation continue du jeu vaut acceptation.</span></div></li><li><div><span>Un achat (bulles, packs) te donne une licence d’utilisation dans le jeu, pas la propriété du contenu. Nextonset peut, en tout temps, modifier, retirer ou révoquer un pack, son contenu ou un contenu acheté ; en achetant, tu l’acceptes.</span></div></li><li><div><span>Ces conditions sont régies par les lois du Québec et les lois fédérales du Canada qui s’y appliquent. Si tu es consommateur, tu conserves les droits que la loi t’accorde, y compris celui d’agir devant le tribunal de ton lieu de résidence.</span></div></li></ul><p class="note">Les achats, les packs, les remboursements et la confidentialité sont détaillés dans Réglages › À propos.</p><button class="btn" data-a="apTermsBack">Retour</button></div>';
  document.body.appendChild(e);
}
setTimeout(() => {
  try {
    /* nouveau joueur : c'est le début de l'app (shared/ui/debut.js) qui pose app:mode */
    st.get("app:mode", null) !== null && st.get("app:wel2", 0) && "reg" !== st.get("app:mode", "reg") && apMode("reg");
  } catch (e) {}
}, 700);
