/* Langues de l'app (v1945). Le français est la langue source : les textes restent écrits en français dans le code,
   entourés de T("…"). Chaque autre langue est un fichier shared/langues/<code>.js qui ajoute
   LANGUES.<code> = { nom, mots: { "texte français": "traduction", … } }.
   - T("Bonjour {n}", {n: 3}) : traduit puis remplace {n}. Texte absent du dictionnaire = français gardé.
   - Langue choisie dans Réglages (clé "langue") ; sans choix : français (v1966, à sa demande). Si le téléphone est
     dans une autre langue, shared/core/langue-depart.js propose le choix au premier démarrage (français recommandé).
   - Changer de langue recharge l'app (les textes sont lus au démarrage).
   - Contenu propre à une langue (dictionnaires des jeux de mots, citations, voix…) : Langue.contenu(id) dit si le jeu
     a son contenu dans la langue active (registre LANGUES.<code>.jeux). */
const LANGUES = { fr: { nom: "Français", mots: {}, pret: !0 } };
const Langue = (() => {
  let code = null;
  const choisie = () => {
    try {
      return st.get("langue", null);
    } catch (e) {
      return null;
    }
  };
  const tel = () => ((navigator.languages && navigator.languages[0]) || navigator.language || "fr").slice(0, 2).toLowerCase();
  const du_tel = () => "fr";
  const actif = () => {
    if (code) return code;
    const c = choisie();
    code = c && LANGUES[c] ? c : du_tel();
    try {
      document.documentElement.lang = code;
    } catch (e) {}
    return code;
  };
  return {
    get code() {
      return actif();
    },
    tel,
    choisie,
    liste: () => Object.keys(LANGUES).map((k) => [k, LANGUES[k].nom, !!LANGUES[k].pret]),
    choisir(c) {
      if (!LANGUES[c] || c === actif()) return;
      try {
        st.set("langue", c);
      } catch (e) {}
      location.reload();
    },
    contenu(id) {
      const L = LANGUES[actif()];
      return actif() === "fr" || !!(L.jeux && L.jeux[id]);
    },
  };
})();
/* Données propres à une langue (listes de mots…) : LANGUES.<code>.donnees[nom], sinon la version française. */
function LGD(k, fr) {
  const d = LANGUES[Langue.code] && LANGUES[Langue.code].donnees;
  return d && k in d ? d[k] : fr;
}
function T(s, v) {
  const L = LANGUES[Langue.code];
  let r = (L && L.mots[s]) || s;
  if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  return r;
}

