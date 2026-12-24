/* Fiche des plantes du jardin (v2016, demandé : « une description des plantes avec un écran similaire aux poissons ») :
   même écran que l'adoption d'un poisson (adoption-v2.js, #aqnm.aqad) : grand dessin sur l'eau turquoise en haut,
   pastille, rond X, fiche nacrée avec nom, nom latin, lieu d'origine, petit texte vrai, 3 tuiles, Annuler / Acheter.
   Ouverte depuis la boutique (achat) et en touchant une plante (lecture). Les plantes inventées pour Calmos le disent (« Née dans Calmos »). */
(() => {
  const J = window.JD;
  if (!J) return;
  /* l : lieu d'origine réel ; la : nom latin ; d : texte ; t : taille ; e : eau ; inv : inventée pour Calmos */
  const PF = {
    rubis: { inv: 1, d: "Inspirée des algues rouges : leur couleur vient d’un pigment qui capte la lumière bleue, celle qui descend le plus loin sous l’eau.", t: "Petite touffe", e: "De mer" },
    laitue: { la: "Ulva lactuca", l: "Côtes rocheuses du monde entier", d: "Une algue verte fine comme du papier : ses feuilles n’ont que deux couches de cellules. Dans plusieurs pays, on la mange en salade.", t: "10 à 30 cm", e: "De mer" },
    raisin: { la: "Caulerpa lentillifera", l: "Pacifique, de l’Asie du Sud-Est au Japon", d: "Ses petites perles éclatent sous la dent. Au Japon, on l’appelle umi-budō, « raisin de mer », et on la mange crue.", t: "3 à 10 cm", e: "De mer" },
    champi: { la: "Fungia fungites", l: "Récifs de l’océan Indien et du Pacifique", d: "Contrairement à la plupart des coraux, il vit seul, posé sur le sable, et il peut se retourner tout seul si une vague le renverse.", t: "10 à 25 cm", e: "De mer" },
    anubias: { la: "Anubias barteri", l: "Rivières d’Afrique de l’Ouest", d: "Elle pousse lentement mais vit des années. Ses feuilles sont si coriaces que presque aucun poisson ne les mange.", t: "10 à 40 cm", e: "Douce" },
    anemone: { la: "Heteractis magnifica", l: "Récifs de l’océan Indien et du Pacifique", d: "C’est un animal, pas une plante. Ses tentacules piquent, mais le poisson-clown est protégé par le mucus qui couvre sa peau.", t: "Jusqu’à 1 m", e: "De mer" },
    cabomba: { la: "Cabomba caroliniana", l: "Rivières et étangs d’Amérique", d: "Ses feuilles découpées en fins éventails lui donnent l’air d’une plume. En été, elle ouvre de petites fleurs blanches à la surface.", t: "Tiges de plus d’1 m", e: "Douce" },
    tube: { la: "Aplysina fistularis", l: "Mer des Caraïbes", d: "Une éponge est un animal qui se nourrit en filtrant l’eau. Elle en fait passer à travers son corps des milliers de litres chaque jour.", t: "Grands tubes", e: "De mer" },
    fougere: { la: "Microsorum pteropus", l: "Ruisseaux d’Asie du Sud-Est", d: "Elle ne se plante pas dans le sable : elle s’accroche aux pierres et au bois avec ses racines. Celle-ci a pris le bleu de Calmos.", t: "15 à 30 cm", e: "Douce" },
    posidonie: { la: "Posidonia oceanica", l: "Mer Méditerranée, et nulle part ailleurs", d: "Ce n’est pas une algue mais une vraie plante à fleurs. Certains de ses herbiers auraient des dizaines de milliers d’années.", t: "Feuilles jusqu’à 1 m", e: "De mer" },
    gorgone: { la: "Gorgonia ventalina", l: "Mer des Caraïbes", d: "Cet éventail est une colonie de minuscules animaux, les polypes. Il se place en travers du courant pour attraper sa nourriture.", t: "Jusqu’à 1,5 m", e: "De mer" },
    kelp: { la: "Ordre des Laminariales", l: "Mers froides du monde entier", d: "Les kelps sont des algues géantes. De petites poches d’air les font tenir debout, vers la lumière, comme des arbres sous l’eau.", t: "Plusieurs mètres", e: "De mer" },
    plumerose: { la: "Cabomba furcata", l: "Rivières d’Amérique du Sud", d: "Une cousine du cabomba aux tiges roses et rouges : plus elle reçoit de lumière, plus sa couleur devient vive.", t: "Tiges de 50 cm et plus", e: "Douce" },
    lilas: { inv: 1, d: "Imaginée d’après les vallisnéries, des plantes d’eau douce dont les longues feuilles en rubans ondulent au moindre courant.", t: "Longs rubans", e: "Douce" },
    kelpgeant: { la: "Macrocystis pyrifera", l: "Côte pacifique des Amériques", d: "Il peut pousser d’environ 50 cm en un seul jour et dépasser 30 m de long : c’est l’une des algues qui grandissent le plus vite.", t: "Plus de 30 m", e: "De mer" },
    laminaire: { la: "Laminaria digitata", l: "Atlantique Nord, jusqu’en Bretagne", d: "On la récolte en Bretagne depuis des siècles. Elle sert encore aujourd’hui à épaissir des crèmes et des desserts.", t: "1 à 2 m", e: "De mer" },
    champilune: { inv: 1, d: "Inspiré des êtres vivants qui brillent dans le noir, comme certains champignons : on appelle ça la bioluminescence.", t: "Petites clochettes", e: "De mer" },
    anemonelune: { inv: 1, d: "Dans la nature aussi, certaines anémones brillent sous une lumière bleue, grâce à des protéines fluorescentes.", t: "Touffe moyenne", e: "De mer" },
    arcenciel: { inv: 1, d: "Imaginée d’après les gorgones des Caraïbes, qui peuvent être violettes, jaunes ou rouges selon les espèces.", t: "Grand éventail", e: "De mer" },
    table: { la: "Acropora hyacinthus", l: "Récifs de l’océan Indien et du Pacifique", d: "Ses larges plateaux font de l’ombre aux poissons. C’est l’un des coraux qui grandissent le plus vite.", t: "Jusqu’à 2 m de large", e: "De mer" },
    lotus: { inv: 1, d: "Dans la nature, le lotus sacré ferme sa fleur le soir et la rouvre le matin. Sur ses feuilles, l’eau roule en billes sans jamais les mouiller.", t: "Fleur sur sa tige", e: "Douce" },
    bonsai: { inv: 1, d: "Un bonsaï est un arbre qu’on garde petit en le taillant avec patience, souvent pendant des dizaines d’années.", t: "Petit arbre", e: "De mer" },
    lanterne: { inv: 1, d: "Inspirée du physalis, qu’on appelle aussi amour-en-cage : ses fruits mûrissent dans une petite lanterne de papier.", t: "Hautes tiges", e: "De mer" },
    paon: { inv: 1, d: "Les plumes du paon doivent leurs couleurs à leur structure, qui joue avec la lumière. Il existe aussi une algue appelée queue de paon, en Méditerranée.", t: "Grand éventail", e: "De mer" },
  };
  J.PF = PF;
  const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5Z"/></svg>';
  const ETOILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 L14.3 8.7 L19.9 9.2 L15.7 12.9 L17 18.4 L12 15.5 L7 18.4 L8.3 12.9 L4.1 9.2 L9.7 8.7 Z"/></svg>';
  const HORLOGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="#fff3d6" stroke="#c9775a" stroke-width="1.4"/><path d="M12 7v5l3 2" fill="none" stroke="#c9775a" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const esc2 = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fleurit = (sp) => (sp.h < 24 ? sp.h + " h" : String(Math.round((sp.h / 24) * 10) / 10).replace(".", ",") + " j");
  const CARA = [["Facile", "Facile : pousse sans qu’on s’en occupe."], ["Coquette", "Coquette : aime être taillée souvent, et donne plus de boutures de couleur rare."], ["Exigeante", "Exigeante : aime une visite par jour, et donne alors moitié plus de bulles."]];
  /* geste propre à chaque plante quand on la touche (plantes/mouvements.js) */
  const GESTE = {
    rubis: "Timide : quand tu la touches, elle referme ses feuilles.",
    laitue: "Danseuse : touche-la, elle part en valse.",
    raisin: "Joueur : touche ses perles, elles rebondissent en musique.",
    champi: "Couche-tard : il somnole le jour et s’allume la nuit.",
    anubias: "Tranquille : touche-la, ses feuilles font oui, sans se presser.",
    cabomba: "Chatouilleuse : touche-la, elle rit de la tête aux pieds.",
    plumerose: "Émotive : touche-la, elle rougit et se blottit.",
    fougere: "Curieuse : touche-la, ses crosses se tendent vers toi.",
    posidonie: "Sage : touche-la, une longue vague la traverse.",
    lilas: "Pleine de ressort : touche-la, elle rebondit.",
    tube: "Musicienne : touche-la, chaque tuyau souffle sa note.",
    anemone: "Câline : touche-la, elle serre tout doucement.",
    anemonelune: "Rêveuse : touche-la, ses fils montent et flottent.",
    gorgone: "Fière : touche-la, elle déploie son éventail.",
    arcenciel: "Festive : touche-la, ses doigts font la ola.",
    table: "Accueillant : touche-le, un petit poisson sort dire bonjour.",
    champilune: "Somnambule : touche-le, ses chapeaux battent comme des méduses.",
    kelp: "Frimeur : touche-le, il secoue sa chevelure.",
    kelpgeant: "Poli : touche-le, il fait une révérence.",
    laminaire: "Bon public : touche-la, elle applaudit.",
    lotus: "Généreux : touche-le, il s’ouvre et te tend sa perle.",
    bonsai: "Soigné : touche-le, il s’ébouriffe et sème quelques pétales.",
    lanterne: "Veilleuse : touche-la, ses lanternes s’allument une à une.",
    paon: "Vedette : touche-la, elle fait la roue.",
  };
  /* mode : "achat" (boutique) ou "voir" (plante) */
  function ouvrir(e, mode) {
    const sp = J.ES[e], F = PF[e] || {};
    if (!sp) return;
    const a = document.querySelector("#aqnm");
    a && a.remove();
    const nav = document.querySelector("#nav");
    nav && (nav.hidden = !0);
    const un = typeof UNL === "function" && UNL(), pr = J.prix ? J.prix(sp) : sp.p;
    const ligne = F.inv ? `<p class="aqadl">${ETOILE}<span><b>Née dans Calmos</b></span></p>` : F.l ? `<p class="aqadl">${GLOBE}<span><b>${esc2(F.l)}</b></span></p>` : "";
    const cases = `<div class="aqadc"><div><small>Taille</small><b>${esc2(F.t || sp.s)}</b></div><div><small>Eau</small><b>${esc2(F.e || "De mer")}</b></div><div><small>Caractère</small><b>${CARA[sp.ca][0]}</b></div></div>`;
    const lib = J.libre(J.lire());
    const bas =
      mode === "achat"
        ? `${lib > 0 ? "" : '<p class="aqadpo jdpfn">Toutes tes places sont prises : elle ira dans ton inventaire.</p>'}<div class="aqadg"><button class="aqadc0" data-a="aqnc">Annuler</button><button class="aqady" data-a="jdachok">Acheter · ${un ? 0 : pr} <i class="aqadb" aria-hidden="true"></i></button></div>`
        : `<div class="aqadg jdpf1"><button class="aqadc0" data-a="aqnc">Fermer</button></div>`;
    const o = document.createElement("div");
    o.className = "sfr aqad jdpf";
    o.id = "aqnm";
    o.dataset.f = "jd-" + e;
    o.dataset.v = e;
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "aqnt");
    o.style.setProperty("--w1", "#5ad6dc");
    o.style.setProperty("--w2", "#127897");
    o.innerHTML =
      `<div class="aqadw"><div class="aqadv"><i class="aqadfd" aria-hidden="true"></i><i class="aqadr" aria-hidden="true"></i><div class="aqad2 jdpfa" role="button" tabindex="0" data-a="jdtch" data-v="${e}" aria-label="Toucher la plante">${J.mini(e, 4)}</div>` +
      `<span class="aqadx">${HORLOGE}Fleurit en ${fleurit(sp)}</span><button class="aqadf" data-a="aqnc" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>` +
      `<div class="aqadp"><button class="aqadhb" aria-label="Baisser la fiche pour observer"><i class="aqadh" aria-hidden="true"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button><div class="aqadt"><h2 id="aqnt">${esc2(sp.n)}</h2>${F.la ? `<i class="aqadla">${esc2(F.la)}</i>` : ""}</div>${ligne}` +
      (F.d ? `<p class="aqadd">${esc2(F.d)}</p>` : "") +
      `<p class="aqadd jdpca"><span>${GESTE[e]}</span> <span>${CARA[sp.ca][1]}</span></p>` +
      cases +
      bas +
      `</div></div>`;
    (document.querySelector("#app") || document.body).appendChild(o);
    o.addEventListener("click", (x) => {
      x.target === o && typeof aqNameClose === "function" && aqNameClose();
    });
    o.addEventListener("keydown", (x) => "Escape" === x.key && (x.preventDefault(), typeof aqNameClose === "function" && aqNameClose()));
    const y = o.querySelector(mode === "achat" ? "[data-a=jdachok]" : "[data-a=aqnc]");
    y && y.focus({ preventScroll: !0 });
    try {
      typeof window.AQADFICHE === "function" && window.AQADFICHE(o);
    } catch (x) {}
  }
  J.ficheP = ouvrir;
  setTimeout(() => Object.assign(act, { jdfc: (e) => J.ES[e] && ouvrir(e, "voir"), jdtch: (e) => J.ES[e] && JPV.essai(document.querySelector("#aqnm .jdpfa svg"), e, JPL.E[e].pal, COINJ.calme()) }), 0);
})();
