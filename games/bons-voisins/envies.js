// Bons voisins : l'envie de chaque espèce (toujours la même, pour qu'on apprenne à les connaître), et l'ordre de « Mon carnet »
// (une espèce de plus aux niveaux 2, 4, 6…, 30 en tout). Lettres : voir regles.js. Une nouvelle espèce s'ajoute ici ; sinon « a ».
const VoisinsEnvies = (() => {
  const E = {};
  Object.entries({
    a: "clown chirurgien hippo discus gourami rouge lamantin mainrouge",
    c: "papillon gramma napoleon noel ck40 sapin cristalf",
    r: "perroquet rascasse axolotl devil gardien seiche channa",
    s: "coffre cory molly kombucha etoile etoile2d lumignon boule",
    t: "ange danio requinb narval phoque royal",
    x: "globe betta lune flowerhorn pompidou scie",
    h: "hachette volant archer koiciel manchot raieaur meduse loutre",
    b: "ancistrus limace raie lanterne levres",
    m: "mandarin cardinal platy rasbora neon bebeping beluga hockey",
  }).forEach(([w, l]) => l.split(" ").forEach((id) => (E[id] = w)));
  const CARNET = "clown globe papillon gramma chirurgien perroquet betta ange rascasse hippo coffre cory danio discus axolotl hachette ancistrus volant napoleon limace mandarin cardinal lune archer devil platy gourami rasbora neon molly".split(" ");
  return { E, CARNET, de: (id) => E[id] || "a" };
})();
if (typeof globalThis !== "undefined") globalThis.VoisinsEnvies = VoisinsEnvies;
