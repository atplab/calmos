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
let APS = null;
let APT = !1;
let DLA = !1;
const APD = {
  calm: {
    ic: "🌙",
    n: "Mode calme",
    tg: "Plus casual, à ton rythme",
    svg: '<svg viewBox="0 0 320 110" aria-hidden="true"><defs><linearGradient id="apg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f5e"/><stop offset="1" stop-color="#5a4fa8"/></linearGradient></defs><rect width="320" height="110" fill="url(#apg1)"/><circle cx="252" cy="34" r="19" fill="#fff6d0"/><circle cx="260" cy="29" r="17" fill="#2a2a78" opacity=".55"/><g fill="#fff"><circle cx="40" cy="22" r="1.8"/><circle cx="92" cy="40" r="1.3"/><circle cx="150" cy="16" r="2"/><circle cx="196" cy="48" r="1.3"/><circle cx="118" cy="62" r="1.5"/><circle cx="290" cy="70" r="1.4"/></g><path d="M0 92C50 66 100 74 150 86S250 70 320 84V110H0Z" fill="#2c2f7a"/><path d="M0 102C60 88 130 98 190 94S280 88 320 98V110H0Z" fill="#3b3b94"/></svg>',
    d: "Le mode calme est plus casual : pour jouer sans pression et se détendre, le soir comme le jour. Pas de rythme imposé, pas de course au score.",
    pts: [
      ["🧘", "Rythme tranquille", "Des jeux de réflexion et de détente, sans pression."],
      [
        "🔒",
        "Jeux stimulants cachés",
        "HoHo, air hockey, cuisine, Tèconta, casse-briques et Galacfish n’apparaissent pas.",
      ],
      ["🎄", "Noël en douceur", "Histoire de Noël en 20 étapes et 10 chapitres."],
    ],
    g: [
      ["🔤", "Mots"],
      ["🌀", "Labyrinthe"],
      ["🔢", "Sudoku"],
      ["🃏", "Mémoire"],
      ["🧩", "Puzzles"],
    ],
  },
  reg: {
    ic: "✦",
    n: "Mode régulier",
    tg: "Pour les joueurs réguliers",
    svg: '<svg viewBox="0 0 320 110" aria-hidden="true"><defs><linearGradient id="apg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="1" stop-color="#7a2fb8"/></linearGradient></defs><rect width="320" height="110" fill="url(#apg2)"/><g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"><path d="M20 90L70 40"/><path d="M60 100L130 30"/><path d="M200 100L270 30"/></g><path d="M160 14l9 24 26 1-21 16 8 25-22-15-22 15 8-25-21-16 26-1z" fill="#ffe27a"/><circle cx="262" cy="26" r="6" fill="#fff" opacity=".8"/><circle cx="46" cy="30" r="4" fill="#fff" opacity=".7"/></svg>',
    d: "Des jeux pour tous les moments, des plus calmes aux plus rapides, avec leurs bulles de récompense.",
    pts: [
      ["🎮", "Tout est accessible", "Les jeux calmes comme les plus stimulants."],
      ["🏆", "Classement global", "Compare tes scores avec les autres joueurs."],
      ["🎄", "Noël complet", "Histoire de Noël en 40 étapes et 20 chapitres, avec 100 🫧 de plus au final."],
    ],
    g: [
      ["🎈", "HoHo"],
      ["🏒", "Air hockey"],
      ["🍳", "Cuisine"],
      ["🧱", "Tèconta"],
      ["🏓", "Casse-briques"],
      ["🐟", "Galacfish"],
    ],
  },
};
function apR() {
  const e = document.getElementById("apm");
  if (!e) return;
  if (APT)
    return void (e.innerHTML =
      '<div class="glass sfc apmc"><h2>Conditions d’utilisation</h2><p class="apd2">En utilisant le jeu, tu acceptes ces conditions.</p><ul class="apl apt2"><li><div><span>Calmos s’adresse aux personnes de 14 ans et plus. Si tu as moins de 14 ans, demande l’accord d’un parent ou d’un tuteur avant de créer un compte, d’acheter ou d’utiliser les fonctions sociales.</span></div></li><li><div><span>Le jeu est fourni pour un usage personnel, tel quel, sans garantie de disponibilité continue.</span></div></li><li><div><span>Pas de triche ni d’abus qui fausseraient les classements ou perturberaient les autres joueurs. Nextonset peut suspendre un compte en cas d’abus.</span></div></li><li><div><span>Les bulles 🫧 sont une monnaie virtuelle du jeu : ils n’ont aucune valeur réelle, ne sont ni échangeables contre de l’argent, ni transférables entre comptes.</span></div></li><li><div><span>Nextonset peut modifier le jeu, ses niveaux, ses contenus (y compris les packs et les contenus achetés) et ces conditions, en tout temps. L’utilisation continue du jeu vaut acceptation.</span></div></li><li><div><span>Un achat (bulles, packs) te donne une licence d’utilisation dans le jeu, pas la propriété du contenu. Nextonset peut, en tout temps, modifier, retirer ou révoquer un pack, son contenu ou un contenu acheté ; en achetant, tu l’acceptes.</span></div></li><li><div><span>Ces conditions sont régies par les lois du Québec et les lois fédérales du Canada qui s’y appliquent. Si tu es consommateur, tu conserves les droits que la loi t’accorde, y compris celui d’agir devant le tribunal de ton lieu de résidence.</span></div></li></ul><p class="note">Les achats, les packs, les remboursements et la confidentialité sont détaillés dans Réglages › À propos.</p><button class="btn" data-a="apTermsBack">Retour</button></div>');
  const t = APS && APD[APS],
    a = []
      .map(
        (e) =>
          `<button class="apt${APS === e ? " on" : ""}" data-a="apSel" data-v="${e}" aria-pressed="${APS === e}"><i>${APD[e].ic}</i><b>${APD[e].n}</b><span>${APD[e].tg}</span></button>`,
      )
      .join("");
  e.innerHTML = `<div class="glass sfc apmc apw"><small>Bienvenue</small><h2>Bienvenue dans Calmos</h2><p class="apwt">Des jeux doux pour se détendre, le soir comme le jour, à ton rythme.</p><div class="apwh">${APD.calm.svg.replace("<svg ", '<svg style="width:100%!important;height:auto!important;max-height:none!important;display:block" ')}</div><ul class="apl">${[
    [
      "🧩",
      "Des dizaines de jeux",
      "Mots, blocs, cartes, salle d’arcade, jeux de société, casse-tête et plus encore.",
    ],
    ["📖", "Une histoire d’hiver", "Avance de chapitre en chapitre et découvre l’aquarium et ses habitants."],
    [
      "🫧",
      "Des bulles à gagner",
      "Chaque partie rapporte des bulles pour débloquer des thèmes et des skins.",
    ],
    ["👥", "Avec tes amis", "Défie-les, joue chacun ton tour et compare vos scores dans les classements."],
    [
      "🌙",
      "Sans pression",
      "Une ambiance calme, des musiques apaisantes et une respiration entre les niveaux.",
    ],
  ]
    .map((x) => `<li><i>${FEN.icone({ "🧩": "games", "📖": "daily", "👥": "soc", "🌙": "aqua" }[x[0]]) || x[0]}</i><div><b>${x[1]}</b><span>${x[2]}</span></div></li>`)
    .join(
      "",
    )}</ul><div class="cmch"><b>Comment veux-tu jouer ?</b><button class="cmc cmr${(window.CMSEL || "reg") === "reg" ? " on" : ""}" data-a="cmPick" data-v="reg"><i>✨</i><span><b>Mode régulier <em class="cmrec">Recommandé</em></b><small>Toutes les animations et tous les effets, sans interruption avant les jeux.</small></span></button><button class="cmc${(window.CMSEL || "reg") === "calm" ? " on" : ""}" data-a="cmPick" data-v="calm"><i>🌙</i><span><b>Mode calme</b><small>Animations adoucies, le moins de distractions possible. Avant un jeu plus dynamique, on te demande si tu veux continuer.</small></span></button><small class="cmn">Tu pourras changer à tout moment dans les Réglages.</small></div><button class="btn" data-a="apSet" data-v="reg">Commencer</button><p class="note apn">En commençant, tu acceptes les <button class="lnk apk" data-a="apTerms">conditions d’utilisation</button>.</p></div>`;
}
function apChoose() {
  if (document.getElementById("apm")) return;
  ((APS = "reg"), (APT = !1));
  const e = document.createElement("div");
  ((e.className = "sfr"),
    (e.id = "apm"),
    e.setAttribute("role", "dialog"),
    e.setAttribute("aria-modal", "true"),
    document.body.appendChild(e),
    apR());
}
setTimeout(() => {
  try {
    null === st.get("app:mode", null) || !st.get("app:wel2", 0)
      ? ((window.CMSEL = (() => {
          try {
            return prefs().calm ? "calm" : "reg";
          } catch (e) {
            return "reg";
          }
        })()),
        apChoose())
      : "reg" !== st.get("app:mode", "reg") && apMode("reg");
  } catch (e) {}
}, 700);
