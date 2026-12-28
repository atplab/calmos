/* La maison de Zeni : ce qui se gagne avec des quêtes, à côté des tenues (shared/ui/zeni-joueur.js). Hors du jeu de déménagement,
   parce que « Chez Zeni » et les annonces en ont besoin sans l'ouvrir.
   Une récompense = « sorte:id » : m meuble, tapis ou cadre, mur, sol, vue par le hublot, fac maison de la ville des amis. Gagnée, elle va
   dans zj:g avec les tenues, et n'est jamais reprise ; zj:mn garde les nouveautés pas encore vues. Les décors et les aquariums ne sont pas
   des quêtes : acheté une fois dans l'aquarium, un décor est aussi chez Zeni ; un aquarium débloqué se voit par son hublot.
   Les compteurs des autres jeux sont ceux des tenues (ZJ.compte). */
window.ZQ = (() => {
  const NL = 15, // déménagements dans la ville du Lagon
    n0 = (x) => Math.max(0, Math.floor(+x) || 0);
  /* décors de l'aquarium qui vont chez Zeni ; les deux derniers y portent un autre nom que dans DECO */
  const DECOS = "canard moulin bocal benitier paillote xylophone photo phare olivier coffre cafe velo sablier lampions carillon hamac theatre nuage champis scaphandre meduse bathysphere ammonite cinema kaleidoscope orgue etoile fusee manege reverbere telescope soucoupe planetaire banc etoiletombee balancoire arbretoiles cerfvolant ballon plante".split(" "),
    ALIAS = { ballon: "montgolfiere", plante: "planetepot" };
  const BASSINS = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"];
  const etat = () => st.get("dg:s", null) || {};
  const villes = () => Object.keys(etat().ville || {}).map(Number).filter((v) => v < NL);
  const deco = (id) => ALIAS[id] || id;
  /* acheté au moins une fois, dans n'importe lequel de ses aquariums */
  const aDeco = (id) => BASSINS.some((k) => { const e = st.get(k, null); return !!(e && e.d && deco(id) in e.d); });
  const poses = () => Object.keys((etat().zeni || {}).o || {}).filter((id) => DECOS.includes(id) || /^d_/.test(id)).length;
  const petites = (k) => { const q = (etat().zeni || {}).q || {}; return "clients" === k ? n0(q.clients) : (q.visites || []).length; };
  /* [récompense, nom, jeu, but, phrase, compteur, où on va] ; sans phrase, celle du jeu */
  const DEM = "m:lit mur:coquilles sol:miel m:table m:ph_colocs mur:vagues mur:varech m:t_vagues m:ph_amis sol:acajou mur:algues m:ph_petit m:canape m:ph_perroquets vue:ville".split(" ");
  const NOMS = {
    "m:lit": "Lit", "m:table": "Table", "m:canape": "Canapé", "m:etagere": "Étagère", "m:t_vagues": "Tapis vagues", "m:t_losanges": "Tapis carreaux", "m:t_tuiles": "Tapis de lettres", "m:t_galaxie": "Tapis galaxie", "m:t_corail": "Tapis corail",
    "m:ph_colocs": "Les colocataires", "m:ph_amis": "Clown et mandarin", "m:ph_petit": "Chirurgien et son petit", "m:ph_perroquets": "Famille perroquet", "m:ph_hippos": "Famille hippocampe", "m:p_baie": "La baie", "m:p_automne": "Le lac en automne", "m:p_poisson": "Poisson encadré", "m:p_lettres": "Abécédaire", "m:p_mosaique": "Poisson en mosaïque",
    "mur:coquilles": "Coquilles", "mur:etoiles": "Étoiles de mer", "mur:vagues": "Petites vagues", "mur:algues": "Algues en fleurs", "mur:anemones": "Anémones", "mur:varech": "Rameaux de varech", "mur:briques": "Briques", "mur:fruits": "Petits fruits", "mur:flocons": "Flocons", "mur:taches": "Taches de couleur",
    "sol:miel": "Planches miel", "sol:bleu": "Planches du ponton", "sol:damier": "Damier", "sol:galets": "Galets", "sol:menthe": "Carreaux menthe", "sol:acajou": "Planches acajou", "vue:nuit": "La nuit", "vue:ville": "La ville",
    "fac:jarre": "Maison jarre", "fac:lanterne": "Maison lanterne", "fac:casque": "Maison casque", "fac:barque": "Maison barque", "fac:chateau": "Maison château", "fac:huitre": "Maison huître", "fac:sousmarin": "Maison sous-marin",
  };
  const PETITES = [
    ["m:etagere", 1, "Placer un décor de l’aquarium chez Zeni", poses, "deco"],
    ["m:t_corail", 3, "Rendre visite à 3 habitants de la ville", () => petites("visites"), "cite"],
    ["mur:etoiles", 8, "Servir 8 clients à la boutique de coquilles", () => petites("clients"), "boutique"],
    ["mur:anemones", 5, "Placer 5 décors de l’aquarium chez Zeni", poses, "deco"],
    ["m:ph_hippos", 3, "Aider 3 familles avec des petits", () => Object.keys(etat().ville || {}).filter((v) => [11, 13, 14, 25, 28, 29].includes(+v)).length, "cite"],
    ["sol:galets", 1, "Décorer la grande place", () => ((etat().pl || {}).fait ? 1 : 0), "cite"],
    ["fac:lanterne", 6, "Rendre visite à 6 habitants de la ville", () => petites("visites"), "cite"],
  ];
  /* venant des autres jeux : la première récompense arrive vite, avant les tenues */
  const AUTRES = [
    ["peche", 5, "m:p_poisson"], ["mot", 3, "m:t_tuiles"], ["ricochets", 3, "m:p_automne"], ["ricochets", 15, "m:p_baie"], ["draughts", 2, "sol:damier"], ["canal", 10, "sol:bleu"], ["cuisine", 5, "sol:menthe"], ["brick", 5, "mur:briques"], ["planetes", 10, "mur:fruits"], ["colorie", 3, "mur:taches"], ["neige", 5, "mur:flocons"], ["solitaire", 5, "m:t_losanges"], ["galac", 10, "m:t_galaxie"], ["caches", 10, "m:p_lettres"], ["nono", 3, "m:p_mosaique"], ["medit", 3, "vue:nuit"],
    ["cuisine", 15, "fac:jarre"], ["peche", 30, "fac:casque"], ["canal", 30, "fac:barque"], ["brick", 20, "fac:chateau"], ["aqua", 12, "fac:huitre"], ["garde", 10, "fac:sousmarin"],
  ];
  /* même forme que les lignes de ZJ.LISTE : { id, n nom, par, cle jeu, but, t phrase, fait compteur, ou } */
  const L = DEM.map((id, v) => ({ id, cle: "demenage", but: v + 1, t: v ? "Finir {n} déménagements" : "Finir un premier déménagement", fait: () => villes().length, ou: "voyage" }))
    .concat(PETITES.map(([id, but, t, fait, ou]) => ({ id, cle: "maison", but, t, fait, ou })))
    .concat(AUTRES.map(([cle, but, id]) => { const c = ZJ.compte(cle); return { id, cle, but, t: c.t, jeu: c.jeu, fait: c.fait, ou: "jeu" }; }))
    .map((x) => Object.assign(x, { n: NOMS[x.id], par: "jeu", maison: 1 }));
  const de = (id) => L.find((x) => x.id === id),
    av = (x) => { try { return Math.min(x.but, n0(x.fait())); } catch (e) { return 0; } },
    a = (id) => UNL() || ZJ.gagnes().includes(id),
    phrase = (x) => T(x.t, { n: x.but, x: x.jeu ? T((ALL.find((g) => g.id === x.jeu) || {}).n || x.jeu) : "" });
  const neufs = () => st.get("zj:mn", []) || [];
  const vu = (id) => neufs().includes(id) && st.set("zj:mn", neufs().filter((k) => k !== id));
  /* note ce qui vient d'être réussi ; renvoie les nouvelles récompenses. Une maison de la ville ne se compte pas comme nouveauté chez Zeni */
  const verifier = () => {
    const g = ZJ.gagnes(),
      nv = L.filter((x) => !g.includes(x.id) && av(x) >= x.but).map((x) => x.id);
    if (nv.length) {
      st.set("zj:g", g.concat(nv));
      st.set("zj:mn", neufs().concat(nv.filter((id) => !id.startsWith("fac:"))));
    }
    return nv;
  };
  return { NL, L, de, av, a, phrase, DECOS, deco, aDeco, villes, verifier, neufs, vu };
})();
