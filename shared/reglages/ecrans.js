/* numéro de version affiché dans Réglages (à changer à chaque modif) */
const APPV = "v2284 · gs1537";
const ABOUT_MAIL = "nextonset@pm.me";
function aboutScreen() {
  ((cur = null),
    nv("set"),
    (app.innerHTML =
      '<header class="top pfh"><h1>À propos</h1></header><section class="glass play pf ab rcpg">\n<h2>Nextonset · Atplab</h2><p>« Calmos » est un jeu de détente en français, édité par <b>Nextonset</b> (Atplab). Le jeu est gratuit ; les achats de bulles sont facultatifs.</p>\n<h2>Conditions d’utilisation</h2>\n<p>En utilisant le jeu, tu acceptes ces conditions.</p>\n<ul><li>Calmos s’adresse aux personnes de 14 ans et plus. Si tu as moins de 14 ans, demande l’accord d’un parent ou d’un tuteur avant de créer un compte, d’acheter ou d’utiliser les fonctions sociales.</li><li>Le jeu est fourni pour un usage personnel, tel quel, sans garantie de disponibilité continue.</li><li>Pas de triche ni d’abus qui fausseraient les classements ou perturberaient les autres joueurs. Nextonset peut suspendre un compte en cas d’abus.</li><li>Reste respectueux dans ton pseudo et tes messages : pas d’insultes, de harcèlement, de menaces, ni de contenu haineux ou sexuel. Tu peux signaler ou bloquer un joueur en tout temps.</li><li>Les bulles 🫧 sont une monnaie virtuelle du jeu : ils n’ont aucune valeur réelle, ne sont ni échangeables contre de l’argent, ni transférables entre comptes.</li><li>Nextonset peut modifier le jeu, ses niveaux, ses contenus (y compris les packs et les contenus achetés) et ces conditions, en tout temps. L’utilisation continue du jeu vaut acceptation.</li><li>Ces conditions sont régies par les lois du Québec et les lois fédérales du Canada qui s’y appliquent. Si tu es consommateur, tu conserves les droits que la loi t’accorde, y compris celui d’agir devant le tribunal de ton lieu de résidence.</li></ul>\n<h2 id="abAch">Achats, packs et contenus achetés</h2>\n<ul><li>Les achats (bulles, packs et autres contenus) se font dans l’application Android par Google Play, ou sur la version web par le service de paiement sécurisé Stripe, en dollars canadiens (CAD). Les taxes applicables peuvent s’ajouter.</li><li>Il faut être connecté à un compte. Le contenu acheté est ajouté automatiquement après la confirmation du paiement, en quelques secondes.</li><li>Un achat te donne seulement une licence personnelle, limitée, non exclusive, non transférable et révocable d’utiliser le contenu dans Calmos. Il ne te donne aucun droit de propriété sur ce contenu, qui n’a aucune valeur en dehors du jeu.</li><li>Nextonset peut, en tout temps, modifier, mettre à jour, remplacer, rééquilibrer, renommer, retirer ou cesser d’offrir un pack ou tout contenu acheté ou obtenu avec des bulles : son contenu (poissons, animaux, décorations, aquariums, bulles offertes), son apparence, ses animations, son prix, sa disponibilité et sa date de vente.</li><li>Nextonset peut, en tout temps, suspendre ou révoquer l’accès à un achat ou à un contenu acheté, notamment en cas de remboursement, de rétrofacturation, de fraude, de triche, d’abus, d’erreur de prix ou de livraison, d’obligation légale, ou d’arrêt du jeu ou d’un de ses services.</li><li>En effectuant un achat, tu reconnais avoir lu et accepté ces conditions, y compris le fait que les packs, les contenus achetés et les achats peuvent être modifiés, retirés ou révoqués en tout temps.</li><li>Les achats sont finaux et non remboursables, sauf en cas d’erreur de facturation, de paiement en double ou de contenu non reçu. Dans ces cas, contacte-nous (nextonset@pm.me) : nous corrigerons ou rembourserons. Sur Android, les règles de remboursement de Google Play s’appliquent aussi.</li><li>Les bulles n’expirent pas tant que ton compte existe et que le jeu est offert.</li><li>Ces clauses s’appliquent dans la mesure permise par la loi : elles ne retirent aucun droit que la loi applicable t’accorde comme consommateur.</li></ul>\n<h2>Politique de confidentialité</h2>\n<p>La politique de confidentialité de Calmos est disponible sur une page publique distincte. Elle explique quelles données sont traitées, pourquoi elles le sont, avec quels fournisseurs et comment exercer tes droits.</p>\n<p><a class="btn" href="./politique-confidentialite/" target="_blank" rel="noopener">Consulter la politique de confidentialité</a></p>\n<button class="btn alt" data-a="adOff">Retirer mon consentement aux pubs</button>\n<h2>Bien-être et santé</h2><p>Calmos est un jeu de détente. Les séances guidées, les sons et la respiration ne remplacent pas un avis, un diagnostic ou un traitement médical. Si tu ne te sens pas bien, parles-en à un professionnel de la santé.</p>\n<h2>Crédits et marques</h2><ul><li>Polices Fraunces et Nunito Sans (licence SIL Open Font), chargées depuis Google Fonts.</li><li>Voix SIWIS de Piper (licence CC-BY 4.0), décrite plus bas.</li><li>Calmos n’est affilié à aucun éditeur de jeux ni à aucune marque. Les noms cités appartiennent à leurs propriétaires.</li></ul>\n<h2>Transparence sur l’utilisation de l’IA</h2><p>Calmos est imaginé, dirigé et testé par une personne, avec l’aide d’outils d’intelligence artificielle. Voici où l’IA intervient :</p><ul><li><b>Code et design :</b> une grande partie du code, des graphismes dessinés en code (poissons, décors, icônes, plateaux de jeu) et des animations a été écrite avec Claude, un assistant IA d’Anthropic, à partir des idées, des choix et des retours de Nextonset.</li><li><b>Textes :</b> certains textes (histoires, règles et consignes, descriptions) ont été rédigés ou retravaillés avec l’aide de l’IA, puis relus.</li><li><b>Musiques et sons :</b> les musiques et les sons d’ambiance sont produits en direct par le code de l’application, conçu avec l’aide de l’IA.</li><li><b>Détente :</b> photos en CC0 du WordPress Photo Directory, sons de Joseph Sardin (BigSoundBank, CC0) et « Rain » d’alex36917 (Freesound, CC BY 4.0, éditée par Porrumentzio pour Blanket). Musiques assemblées avec de vrais instruments de Versilian Studios (CC0).</li><li><b>Voix :</b> Les voix du salon de HoHo ont été générées avec ElevenLabs, un service de voix par IA.</li><li><b>Pendant que tu joues :</b> aucune IA ne fonctionne dans l’application. Rien ne lit tes parties ni n’analyse tes données ; les bots adverses suivent de simples règles programmées.</li></ul><p>Je suis un passionné de jeux vidéo. La plupart des jeux mobiles sont remplis de pubs, de transactions et semblent incomplets. Les jeux ne sont pas faits pour être appréciés, mais pour dépenser. Mon entourage et moi-même n’avons jamais aimé nous faire interrompre une partie par une pub, ou rester bloqués à un niveau pendant des jours. Derrière mon jeu, je voulais créer une expérience mémorable, amusante et addictive, pour que tout le monde puisse s’amuser, se relaxer avant d’aller dormir ou faire réfléchir ses neurones.</p><p>À la base, ce ne devait être qu’une application compilant des jeux de mots pour ma mère, puis je l’ai développée en application regroupant tous les jeux relaxants que j’aime. Puis, plusieurs personnes de mon entourage voulaient l’installer, et c’est là que l’idée de la commercialiser m’est venue.</p><p>Malheureusement, je n’ai pas les compétences pour créer un jeu avec du code, sans intelligence artificielle. Je l’utilise pour faire prendre vie à mes idées, pas pour me remplacer. Étant designer interactif, je m’assure que l’expérience soit la plus agréable possible, car la frustration d’avoir un bouton qui ne fonctionne pas irait à l’encontre du but de Calmos.</p><p>Mon seul objectif : que Calmos soit le jeu principal que je veux ouvrir pour me reposer, me changer les idées, m’amuser et passer un bon moment, en espérant que tu l’apprécies tout autant que moi. Chaque nouveauté, je l’essaie, la refais, la peaufine jusqu’à ce qu’elle me convienne totalement. Une question, une idée, un coup de cœur ? N’hésite pas à me contacter.</p>\n<h2>Contact</h2><p>Courriel : <b>nextonset@pm.me</b><br>Projet : github.com/atplab/calmonos</p>\n<h2>Mentions légales</h2>\n<p><b>Éditeur :</b> Emmanuel Ricard, qui exploite « Calmos » sous les noms Nextonset et Atplab (Québec, Canada).<br><b>Courriel :</b> nextonset@pm.me<br><b>Responsable de la protection des renseignements personnels :</b> Emmanuel Ricard, nextonset@pm.me</p>\n<p class="ab-s">© 2026 Nextonset · Atplab. Tous droits réservés.</p></section><button class="btn alt" data-a="aboutBack">Retour aux réglages</button>'),
    window.scrollTo(0, 0));
}
function prefScreen() {
  ((cur = null), nv("set"));
  const e = prefs(),
    t = (t, a, s) =>
      `<button class="tg ${e[t] ? "on" : ""}" role="switch" aria-checked="${!!e[t]}" data-a="tg" data-v="${t}"><span>${a}${s ? `<small>${s}</small>` : ""}</span><i></i></button>`,
    a = (t, a) =>
      `<button class="pt ${e[t] ? "on" : ""}" role="switch" aria-checked="${!!e[t]}" data-a="tg" data-v="${t}"><span>${a}</span><i></i></button>`;
  ((app.innerHTML = `<header class="top pfh"><h1>Réglages</h1></header><section class="glass play pf"><div class="cmrow">${t("calm", "Mode calme", "Animations adoucies et moins de distractions. Les jeux plus dynamiques demandent une confirmation avant de s’ouvrir.")}</div><label class="vol"><span>Volume <b id="vv">${e.vol} %</b></span><input type="range" min="0" max="100" value="${e.vol}" data-r="vol" aria-label="Volume"></label><div class="pg">${a("music", "Musique")}${a("sfx", "Effets sonores")}${a("vib", "Vibrations")}${a("snow", "Bulles animées")}</div><div class="tg pk"><span>Scores du mode infini<small>Qui peut voir tes records</small></span><div class="seg" role="radiogroup" aria-label="Partage des scores">${[
    ["p", "Global"],
    ["f", "Amis"],
    ["n", "Privé"],
  ]
    .map(
      ([e, t]) =>
        `<button role="radio" aria-checked="${(infShr() || "n") === e}" class="${(infShr() || "n") === e ? "on" : ""}" data-a="infSet" data-v="${e}">${t}</button>`,
    )
    .join(
      "",
    )}</div></div>${t("breath", "Respiration entre les niveaux", "Inspire 4 s, retiens 2 s, expire 4 s")}<div class="tg pk"><span>Jour et nuit<small>Aquarium et histoire</small></span><div class="seg" role="radiogroup" aria-label="Jour et nuit">${[
    ["auto", "Auto"],
    ["day", "Jour"],
    ["night", "Nuit"],
    ["sys", "Système"],
  ]
    .map(
      ([t, a]) =>
        `<button role="radio" aria-checked="${e.sky === t}" class="${e.sky === t ? "on" : ""}" data-a="sky" data-v="${t}">${a}</button>`,
    )
    .join(
      "",
    )}</div></div><button class="tg" data-a="kbl"><span>Clavier du mot du jour</span><b>${"azerty" === e.kbd ? "AZERTY" : "QWERTY"}</b></button></section>${syncHTML()}<section class="glass play pf" style="margin:0 0 12px"><button class="tg" data-a="ntSet"><span>Notifications<small>Choisir celles reçues hors de l’appli</small></span><b>›</b></button></section>${window.CalmosUpdate ? '<section class="glass play pf" style="margin:0 0 12px"><button class="tg" data-a="otaCheck"><span>Mettre à jour l’application<small id="otas">Vérifier si une nouvelle version est disponible</small></span><b>↻</b></button></section>' : ""}<section class="glass play pf"><button class="tg" data-a="oth"><span>Autres paramètres et informations<small>Âge et protection familiale, publicité, à propos, compte</small></span><b>›</b></button></section><p id="appv" style="text-align:center;font-size:12px;opacity:.55;margin:18px 0 6px">Version ${APPV}${window.__ota ? " · maj : " + window.__ota : ""}</p>`),
    (() => {
      try {
        caches.keys().then((k) => {
          const c = k
              .filter((x) => /^nds-gs/.test(x))
              .sort()
              .pop(),
            p = document.getElementById("appv");
          p && c && (p.textContent = T("Version {v} · cache actif : {c}", { v: APPV, c: c.replace("nds-", "") }));
        });
      } catch (e) {}
    })());
}
function othScreen() {
  ((cur = null),
    nv("set"),
    (app.innerHTML = `<header class="top pfh"><button class="back" data-a="othBack" aria-label="Retour aux réglages"></button><h1>Autres paramètres</h1></header><section class="glass play pf abt oth"><button class="tg" data-a="about"><span>À propos<small>Nextonset, conditions, confidentialité, contact</small></span><b>›</b></button><button class="tg" id="adpo" data-a="adPriv" hidden><span>Gérer mes choix de publicité<small>Modifier ou retirer ton consentement</small></span><b>›</b></button></section><button class="btn alt" data-a="rst">Réinitialiser la progression</button>${window.__fb && window.__fb.u ? `<button class="btn alt" data-a="delAcc">${DLA ? "Confirmer : supprimer mon compte" : "Supprimer mon compte et mes données"}</button>` : ""}<button class="btn" data-a="othBack">Retour aux réglages</button>`),
    window.scrollTo(0, 0));
  try {
    const c = window.CalmosAds;
    c &&
      c.privacyRequired &&
      c.privacyRequired().then((v) => {
        const b = document.getElementById("adpo");
        b && v && (b.hidden = !1);
      });
  } catch (e) {}
}
((act.oth = othScreen), (act.othBack = () => prefScreen()));
((act.about = aboutScreen), (act.aboutBack = () => othScreen()));
