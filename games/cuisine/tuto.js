/* Tutoriel de la Cuisine (voir shared/ui/guide.js) : le premier client, geste par geste, dans une seule étape.
   Le prochain geste vient de KZTU().suivant() (même logique que l’ampoule, sans rien changer au jeu).
   Il remplace la note d’accueil du niveau 1 (kz:t), qui est fermée au lancement. */
(() => {
  const q = (s) => document.querySelector(s);
  const K = () => (window.KZTU && KZTU()) || null;
  const nom = (id) => T(typeof KZI !== "undefined" && KZI[id] ? KZI[id].n : id);
  const sushi = () => typeof KZR !== "undefined" && KZR === 2;
  const texte = () => {
    const a = K().suivant();
    if (!a) return "";
    if (a.k === "P") return "Touche cette <b>assiette</b>.";
    if (a.k === "G") return sushi() ? "C’est tranché : touche la <b>planche</b>." : "C’est cuit : touche le <b>grill</b> !";
    if (a.k === "C") return "C’est prêt : sers le <b>client</b> !";
    if (a.k === "H") return "D’abord le plat : <b>repose</b> ça ici.";
    if (a.k === "F") return a.id === "fries" ? "Prends <b>un bol</b> ici, puis touche le client." : "Prends <b>un verre</b> ici, puis touche le client.";
    if (a.k === "W") return "Ça cuit… <b>Un petit instant</b>.";
    const k = (KZI[a.id] || {}).k;
    if (a.id === "fries" || a.id === "drink") return T("Il veut aussi ceci : touche <b>{nom}</b>.", { nom: nom(a.id) });
    if (k === "b") return T("Regarde sa bulle. D’abord : <b>{nom}</b>.", { nom: nom(a.id) });
    if (k === "p") return sushi() ? T("Puis <b>{nom}</b>, à trancher sur la planche.", { nom: nom(a.id) }) : T("Puis <b>{nom}</b>, à cuire sur le grill.", { nom: nom(a.id) });
    return T("Et par-dessus : <b>{nom}</b>.", { nom: nom(a.id) });
  };
  TJ.ajouter("cuisine", {
    ecran: () => cur === "cuisine" && playing && !!K() && K().pret && !K().fini && K().sv === 0 && !q("#kzov:not([hidden])"),
    garde: () => cur === "cuisine" && !!q("#kzg") && !!K(),
    evite: ["#kzk", "#kzcu"],
    etapes: [
      {
        // l’ancienne note d’accueil ferait doublon
        avant: () => K().note && act.kzX && act.kzX(),
        t: texte,
        cible: () => {
          const a = K().suivant();
          return a && a.s && a.k !== "W" ? GUIDE.milieu(a.s) : null;
        },
        jusqua: () => K().sv > 0 || K().fini,
      },
    ],
    fin: "Servi ! Pas de chrono : sers les autres <b>à ton rythme</b>.",
    aides: [{ id: "indice", si: (r) => r > 9, t: "Perdu ? L’<b>ampoule</b> montre le prochain geste.", sel: ".hintb" }],
  });
})();
