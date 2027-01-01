function shopOpen() {
  /* achats fermés : seulement les bulles déjà payées qui attendent (livraison.js) */
  if (!ACHATS_OUVERTS) {
    const x = SHOPP.find((x) => LIV.attente(x[0]));
    return void (x && LIV.fiche(x[0]));
  }
  let e = document.getElementById("shpo");
  (e && e.remove(),
    (e = document.createElement("div")),
    (e.id = "shpo"),
    (e.className = "sfr"),
    e.setAttribute("role", "dialog"),
    e.setAttribute("aria-modal", "true"),
    (e.innerHTML = `<div class="glass sfc shpc"><div class="shph"><h2>🫧 Bulles</h2><button class="shpx" data-a="shopX" aria-label="Fermer">✕</button></div><p class="note">Tu as <b>${FLX()}</b> bulles. Ajoute-en pour débloquer des indices, des poissons et des décorations.</p>${shopOn() ? "" : '<p class="note" style="padding:8px 12px;border-radius:12px;background:rgba(255,200,90,.16);border:1px dashed rgba(255,214,140,.6);color:#ffe3a8">🚧 Boutique en construction : elle n’est pas encore terminée.</p>'}${window.pkCard ? pkCard("polaire", 1) : ""}<div class="shad" id="shad"></div><div class="shpl">${SHOPP.map(([e, t, a, s]) => `<button class="shpi${"Le plus populaire" === s ? " hot" : ""}" data-a="shopBuy" data-v="${e}"><span class="shpn">🫧 ${t.toLocaleString("fr-CA")}</span>${s ? `<small>${s}</small>` : "<small>&nbsp;</small>"}<b>${shopOn() ? a : a + "<i>Bientôt</i>"}</b></button>`).join("")}</div><p class="note shpm">${shopOn() ? (inStore() ? "Paiement sécurisé par Google Play" : "Paiement sécurisé par Stripe · carte de crédit, Apple Pay, Google Pay") : "Carte de crédit · Apple Pay · Google Pay"}</p><p class="note shpm shpl2">Prix en dollars canadiens (CAD), taxes applicables en sus. Les bulles sont une monnaie virtuelle sans valeur réelle. Les achats sont finaux et non remboursables, sauf erreur de facturation, paiement en double ou bulles non reçues (nextonset@pm.me). En achetant, tu acceptes les <button class="lnk apk" data-a="shopTerms">conditions d’utilisation</button>.</p></div>`),
    e.addEventListener("click", (t) => {
      t.target === e && e.remove();
    }),
    document.body.appendChild(e),
    adsCard(),
    adsLoad());
}
((act.shopTerms = () => {
  const e = document.getElementById("shpo");
  (e && e.remove(), aboutScreen(), setTimeout(() => { const h = document.getElementById("abAch"); h && h.scrollIntoView({ block: "start" }); }, 60));
}),
  (act.shopX = () => {
    const e = document.getElementById("shpo");
    e && e.remove();
  }));
const shToast = (e) => {
  "function" == typeof gToast ? gToast(e) : "function" == typeof msg && msg(e);
};
const inStore = () => {
  try {
    return (
      document.referrer.startsWith("android-app://") && sessionStorage.setItem("twa", "1"),
      "1" === sessionStorage.getItem("twa") || /[?&]src=(play|ios)/.test(location.search)
    );
  } catch (e) {
    return !1;
  }
};
inStore();
const shopOn = () => ACHATS_OUVERTS && !!window.fbShop && window.fbShop.live && (!inStore() || !!window.CalmosBilling);
/* achats ouverts ou refermés par un changement de compte (ACHATS_OUVERTS, produits.js) : les écrans déjà ouverts suivent.
   Refermés : aucune fenêtre de vente ne reste. */
function achCompte() {
  const essaie = (f) => {
    try {
      f();
    } catch (x) {}
  };
  if (!ACHATS_OUVERTS) {
    act.shopX();
    essaie(() => CLEZ.fermerPop(1));
    essaie(() => BQPOP.fermer());
    essaie(() => $("#jdsh:not([hidden])") && JD.fermer());
    essaie(() => ZJE.retour());
  }
  essaie(() => CLEZ.maj());
  essaie(() => BQPOP.maj());
}
function buyCredit() {
  const e = +st.get("buy:t", 0) || 0,
    t = Math.max(0, e - (+st.get("buy:b", 0) || 0)),
    a = +st.get("buy:c", 0) || 0;
  /* t < a après un remboursement (v1882, functions reprendre) : rien à retirer ici, les bulles remboursées sont
     déduites des prochains achats (le total doit d'abord remonter au-dessus de buy:c). */
  if (t <= a) return;
  const s = t - a;
  (st.set("buy:c", t), (fl = Math.min(1e8, fl + s)), st.set("fl", fl));
  try {
    chip();
  } catch (e) {}
  shToast("+" + s.toLocaleString("fr-CA") + " 🫧 — merci énormément pour ton soutien !");
  try {
    schedulePush(1);
  } catch (e) {}
}
/* Packs confirmés par le serveur (v2124) : ouverts une fois la page toute chargée, chacun à part. Avant, une réponse arrivée pendant
   le chargement (Firestore la sort de son cache) passait avant cle-de-zeni.js et polaire.js : la clé payée ne s'ouvrait pas, et rien
   ne la redemandait. Test : la réponse avant et après le chargement. */
let pkSrv = null,
  pkT = 0;
function pkDonner(pk) {
  if (pk) pkSrv = pk;
  if (!pkSrv) return;
  if (!window.CLEZ || "loading" === document.readyState) {
    pkT = pkT || setTimeout(() => ((pkT = 0), pkDonner()), 250);
    return;
  }
  Object.keys(pkSrv).forEach((k) => {
    try {
      pkSrv[k] && !st.get("pk:" + k, 0) && aqPkGrant(k);
    } catch (x) {}
  });
}
((act.shopBuy = async (e) => {
  if (!ACHATS_OUVERTS) return void LIV.fiche(e);
  if (!shopOn()) return shToast("Les achats arrivent bientôt ✦");
  const t = document.querySelector('[data-a="shopBuy"][data-v="' + e + '"]');
  if (t) {
    if (t.dataset.busy) return;
    ((t.dataset.busy = 1), (t.style.opacity = 0.6));
  }
  const a = await (inStore() && window.CalmosBilling ? window.CalmosBilling.buy(e) : window.fbShop.buy(e));
  (t && (delete t.dataset.busy, (t.style.opacity = "")),
    a && "login" === a.err
      ? shToast("Connecte-toi à ton compte (Réglages) pour acheter des bulles.")
      : a && "att" === a.err
        ? LIV.fiche(e)
        : a && a.err && shToast("Le paiement n’a pas pu démarrer. Réessaie dans un instant."));
}),
  window.fbShop &&
    window.fbShop.watch((e, d) => {
      (st.set("buy:t", e), buyCredit());
      /* compte connecté : reprendre un achat payé qui attendait (calmos-native.js ; ne fait rien s'il n'y en a pas) */
      try {
        window.CalmosBilling && CalmosBilling.relancer && CalmosBilling.relancer();
      } catch (x) {}
      pkDonner((d && d.pk) || {});
    }));
/* Achat Google Play confirmé par le serveur pour ce compte, même si sa fiche (buys/<uid>.pk) n'a pas le pack (v2266, 1er janv. 2027 : la
   clé de Zeni partait à chaque ouverture, puis revenait après la vérification). pk:gp = { pack: uid }, sur cet appareil. Le pack reste ;
   à chaque ouverture, on le redemande une fois à Google Play et au serveur (CalmosBilling.possede), qui peuvent encore le reprendre. */
function pkPreuve(k, u) {
  const g = Object.assign({}, st.get("pk:gp", {}));
  u ? (g[k] = u) : delete g[k];
  st.set("pk:gp", g);
}
let pkDer = {};
const pkVu = {};
function pkGarder(k, u) {
  const B = window.CalmosBilling,
    g = (st.get("pk:gp", {}) || {})[k];
  if (!B || !B.possede || !u || (g && g !== u)) return false;
  pkVu[k + u] =
    pkVu[k + u] ||
    B.possede(k).then((v) => {
      if (!window.__fb || __fb.id !== u || pkDer[k]) return;
      if (true === v) return pkPreuve(k, u);
      if ("play" === v || (null === v && g === u)) return;
      pkPreuve(k, 0);
      st.set("pk:" + k, 0);
      try {
        CLEZ.maj();
      } catch (x) {}
    });
  return true;
}
/* Packs vérifiés par le serveur (déc. 2026, audit sécurité, demandé) : un pack payant n'est gardé dans l'appareil que
   si buys/<uid>.pk le confirme (écrit seulement par les Cloud Functions après un vrai paiement). Exceptions : les packs
   offerts (Pouponnière des joueurs actuels, cad:pou ≥ 1 ; cadeaux de gifts.json, notés dans pk:don) et le mode
   illimité des artifacts. On retire seulement le droit au pack (pk:<id>) : les poissons et décors déjà placés
   restent dans l'aquarium.
   Qui le perd (v2266, signalé le 1er janv. 2027 : « chaque fois je rouvre l'appli je ne l'ai plus », la clé de Zeni) :
   - le serveur répond, buys/<uid>.pk ne l'a pas (remboursé, ou autre compte), et Google Play ne dit pas le contraire (pkGarder) ;
   - le joueur est parti lui-même (r.parti : « Me déconnecter », compte supprimé) : rendu à la reconnexion ;
   - l'appareil n'a jamais été relié à un compte (sync:uid vide) : aucun achat possible sans compte.
   Une connexion perdue toute seule ne retire plus rien. Avant, elle retirait la clé et les packs payés à chaque ouverture.
   pk:sv = 1 : le serveur a déjà répondu ici depuis la v2266, l'appareil dit donc vrai. Sans ça, une clé déjà prise (cle:nv) mais
   retirée par l'ancienne version revient, même avant la reconnexion. */
window.fbShop &&
  window.fbShop.pkWatch &&
  window.fbShop.pkWatch((r) => {
    try {
      if (!r || ("function" == typeof UNL && UNL())) return;
      if (r.out && !r.parti && st.get("sync:uid", "")) {
        st.get("sync:acc", !1) && !st.get("pk:sv", 0) && +st.get("cle:nv", 0) > 0 && pkDonner({ cle_zeni: 1 });
        return;
      }
      if (r.out) pkSrv = null;
      else st.set("pk:sv", 1);
      const srv = (pkDer = (r && r.pk) || {}),
        don = st.get("pk:don", []),
        offert = (k) => (Array.isArray(don) && don.includes(k)) || ("pouponniere" === k && +st.get("cad:pou", 0) >= 1),
        ids = new Set(["polaire", "crustaces", "pouponniere", "cle_zeni"].concat(Object.keys(window.PKS || {})));
      ids.forEach((k) => {
        if (!st.get("pk:" + k, 0) || offert(k)) return;
        if (r.out || (!srv[k] && !pkGarder(k, r.u))) st.set("pk:" + k, 0);
      });
      r.out || pkDonner(srv);
    } catch (x) {}
  });
try {
  const e = new URLSearchParams(location.search).get("achat");
  e &&
    (history.replaceState(null, "", location.pathname),
    setTimeout(
      () =>
        shToast("ok" === e ? "Paiement reçu ✦ Tes bulles arrivent dans quelques secondes." : "Achat annulé."),
      900,
    ));
} catch (e) {}
