// Ricochets : points d'accroche audio. Volontairement vides : l'étape Musique les remplira
// (sons de l'eau, rebonds, ambiance du lac selon l'heure et le mode). jeu.js les appelle déjà.
//   RCA.evenement(nom, force)        nom = "lancer" | "rebond" | "plouf" | "record" | "mode" ; force 0..1
//                                    mode Niveaux : "cible" (couronne ou porte de bouées) | "nenuphar" | "etoile" | "pierre"
//                                    | "vague" (une vaguelette soulève la pierre) | "feuille" (une grande feuille la relance)
//   RCA.ambiance(lieu, mode, meteo)  lieu = "lac" (Zeni) | clé du lieu de RC_LIEUX ("etang", "montagne"…), appelé à
//                                    chaque changement de lieu ou de mode ; mode = libre | niveaux | empilement | cabane ;
//                                    meteo = { moment: "aube" | "jour" | "crepuscule" | "nuit", nuage: 0..1, meteo: null | "brume"… }
//   RCA.stabilite(x)                 pendant le vol : 0 = pierre qui vacille, 1 = pierre bien stable
// rcMus(on) est appelé par theme() (shared/musique/theme.js) comme les musiques des autres jeux.
const RCA = {
  evenement() {},
  ambiance() {},
  stabilite() {},
};
function rcMus(on) {}
