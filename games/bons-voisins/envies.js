// Bons voisins : l'envie de chaque espèce (toujours la même, pour qu'on apprenne à les connaître), et l'ordre de « Mon carnet »
// (une espèce de plus aux niveaux 2, 4, 6…, 30 en tout). Lettres : voir regles.js. Une nouvelle espèce s'ajoute ici ; sinon « a ».
const VoisinsEnvies = (() => {
  const E = {};
  Object.entries({
    a: "clown chirurgien hippo discus gourami rouge lamantin mainrouge dragonf",
    c: "papillon gramma napoleon noel ck40 sapin cristalf trompette",
    r: "perroquet rascasse axolotl devil gardien seiche channa ananas",
    s: "coffre cory molly kombucha etoile etoile2d lumignon boule pieuvre",
    t: "ange danio requinb narval phoque royal fleurdelise",
    x: "globe betta lune flowerhorn pompidou scie bettagal regalec",
    h: "hachette volant archer koiciel manchot raieaur meduse loutre cachalot",
    b: "ancistrus limace raie lanterne levres urano",
    m: "mandarin cardinal platy rasbora neon bebeping beluga hockey galaxie",
  }).forEach(([w, l]) => l.split(" ").forEach((id) => (E[id] = w)));
  const CARNET = "clown globe papillon gramma chirurgien perroquet betta ange rascasse hippo coffre cory danio discus axolotl hachette ancistrus volant napoleon limace mandarin cardinal lune archer devil platy gourami rasbora neon molly".split(" ");
  return { E, CARNET, de: (id) => E[id] || "a" };
})();
if (typeof globalThis !== "undefined") globalThis.VoisinsEnvies = VoisinsEnvies;
