/* Ordinateur : les consignes écrites pour le doigt (« Touche une bouteille », « Glisse ton doigt », « pince pour
   agrandir ») sont dites pour la souris (« Clique sur une bouteille »…). Les textes du code ne changent pas : ils sont
   réécrits à l'affichage (nœuds de texte, aria-label, title, textes des toiles), par les règles RG ci-dessous.
   Jamais sur téléphone ni tablette : rien n'est branché. Contrôle : node scripts/verif-mots-ordinateur.js. */
const MotsPC = (() => {
  // Début de phrase, ou après « puis », « et », « ou », « , », « : », « ( », « • »… : un ordre donné au joueur, pas
  // « la pile touche le haut » ni « la touche Échap ».
  const AV = "(^|[.!?:;,(•·…»—–]\\s*|\\b(?:[Pp]uis|et|ou|toute seule|sinon|alors|aussi|encore|surtout)\\s+)";
  const DET = "(?=l[’']|◀|%|(?:un|une|le|la|les|ton|ta|tes|sa|son|ses|ce|cet|cette|ces|chaque|deux|d’abord|dans|n’importe)(?:\\b|$)|«|[A-ZÉÈ])";
  const m = (r, c) => (r[0] === r[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c);
  const G = "([Gg]lisse|[Pp]ose|[Gg]arde)";
  const RG = [
    // ----- jeux où la souris suffit, sans appuyer -----
    [/\b[Gg]lisse (?:le|ton) doigt pour déplacer Zeni\b/g, "Zeni suit la souris (ou les flèches)"],
    [/\bFais glisser le joystick pour diriger Zeni\b/g, "Zeni suit la souris (ou les flèches)"],
    [/\bPose le doigt n’importe où : le joystick apparaît sous ton doigt\. Glisse pour diriger Zeni ;/g, "Zeni suit la souris (ou les flèches) ;"],
    [/\bGarde ton doigt sur l’écran et glisse : il nage vers ton doigt\b/g, "Il nage vers la souris, sans cliquer (ou avec les flèches)"],
    // ----- doigt -----
    [/\b([Gg])lisse (?:ton|le|un) doigt\b/g, "$1lisse la souris"],
    [/\b([Gg])lisser (?:ton|le|un) doigt\b/g, "$1lisser la souris"],
    [/\bglissant ton doigt\b/g, "glissant la souris"],
    [/\b([Pp])ose (?:ton|le) doigt (?=sur\b)/g, (x, p) => m(p, "clique ")],
    [/\b([Pp])ose (?:ton|le) doigt n’importe où/g, (x, p) => m(p, "clique n’importe où")],
    [/\b([Pp])ose (?:ton|le) doigt\b/g, (x, p) => m(p, "clique")],
    [/\b([Gg])arde (?:ton|le) doigt (?:appuyé|posé)/g, "$1arde le bouton enfoncé"],
    [/\b([Gg])arde le doigt sur\b/g, "$1arde la souris sur"],
    [/\b(?:puis lève-le|puis lève le doigt)\b/g, "puis relâche"],
    [/\blève le doigt\b/g, "relâche"],
    [/\bFais glisser ton doigt\b/g, "Glisse la souris"],
    [/\bSuis le sentier du doigt\b/g, "Suis le sentier avec la souris"],
    [/\b(est|suit|vers|voir) ton doigt\b/g, "$1 ta souris"],
    [/\b([Aa])u doigt\b/g, (x, a) => (a === "A" ? "À" : "à") + " la souris"],
    [/\bsous ton doigt\b/g, "sous la souris"],
    [/\bdu bout du doigt\b/g, "avec la souris"],
    [/^Toucher$/, "Cliquer"],
    // ----- pincer -----
    [/\b([Pp])ince avec deux doigts : /g, (x, p) => m(p, "tourne la molette : ")],
    [/\bou pince avec deux doigts\b/g, "ou tourne la molette"],
    [/\b([Pp])ince (?:avec deux doigts )?pour\b/g, (x, p) => m(p, "molette pour")],
    // ----- toucher -----
    [new RegExp(AV + "([Tt])ouche-(?:la|le|les)(?= un par un)", "g"), (x, a, t) => a + m(t, "clique dessus,")],
    [new RegExp(AV + "([Tt])ouche-(?:la|le|les) encore\\b", "g"), (x, a, t) => a + m(t, "clique encore dessus")],
    [new RegExp(AV + "([Tt])ouche-(?:la|le|les)\\b", "g"), (x, a, t) => a + m(t, "clique dessus")],
    [new RegExp(AV + "([Tt])ouche (?:sur )?l’écran\\b", "g"), (x, a, t) => a + m(t, "clique")],
    [new RegExp(AV + "([Tt])ouche (?=(?:pour|ou|ici|vite|encore)\\b)", "g"), (x, a, t) => a + m(t, "clique ")],
    [new RegExp(AV + "([Tt])ouche " + DET, "g"), (x, a, t) => a + m(t, "clique sur ")],
    [new RegExp(AV + "([Tt])ouche(?=\\s*$)", "g"), (x, a, t) => a + m(t, "clique sur")],
    [/\b[Cc]lique sur d’abord (?=un)/g, (x) => x[0] + "lique d’abord sur "],
    [/\b[Cc]lique sur dans\b/g, (x) => x[0] + "lique dans"],
    [/\b[Cc]lique sur n’importe\b/g, (x) => x[0] + "lique n’importe"],
    [/^Toucher pour /, "Cliquer pour "],
    [/ : toucher pour /, " : cliquer pour "],
    [/\bpeux aussi toucher (?=un|la)/g, "peux aussi cliquer sur "],
    [/\bTouche-en un\b/g, "Clique dessus"],
    [/^: toucher pour /, ": cliquer pour "],
    [/\blà où tu touches\b/g, "là où tu cliques"],
    [/\bUn toucher sur\b/g, "Un clic sur"],
    // ----- divers -----
    [/\bsur ton téléphone\b/g, "sur ton appareil"],
    [/\bchacun sur son téléphone\b/g, "chacun sur son appareil"],
  ];
  const EN = [
    [/\b([Tt])ap (?:on )?/g, (x, t) => m(t, "click ")],
    [/\b([Tt])ap$/g, (x, t) => m(t, "click")],
    [/\b([Ss])wipe\b/g, (x, s) => m(s, "drag")],
    [/\b([Pp])inch to\b/g, (x, p) => m(p, "scroll to")],
    [/\b(?:your|a|the) finger\b/g, "the mouse"],
  ];
  const VITE = /joystick|ouche|oigt|ince|toucher|tap|inger|inch|wipe|téléphone/i;
  const dire = (s, code) => {
    if (!VITE.test(s) || /Tactile\s?:/.test(s)) return s; // « Souris : … Tactile : … » : déjà dit pour chacun
    let r = s;
    for (const [a, b] of code === "en" ? EN : RG) r = r.replace(a, b);
    return r;
  };
  return { dire };
})();
(() => {
  if (typeof document === "undefined" || typeof Appareil === "undefined" || Appareil.tactile() || !Appareil.souris()) return;
  const code = Langue.code,
    ATT = ["aria-label", "title", "placeholder"],
    non = (el) => el && el.closest && el.closest('[translate="no"],.notranslate,script,style,textarea'),
    texte = (n) => {
      const v = n.nodeValue;
      if (!v || v.length < 3) return;
      const r = MotsPC.dire(v, code);
      r !== v && !non(n.parentElement) && (n.nodeValue = r);
    },
    attrs = (el) => {
      for (const a of ATT) {
        const v = el.getAttribute(a);
        if (v) {
          const r = MotsPC.dire(v, code);
          r !== v && el.setAttribute(a, r);
        }
      }
    },
    arbre = (n) => {
      if (n.nodeType === 3) return texte(n);
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName)) return;
      attrs(n);
      const w = document.createTreeWalker(n, 5, { acceptNode: (e) => (/^(SCRIPT|STYLE|TEXTAREA|path|g|defs)$/.test(e.nodeName) ? 2 : 1) });
      for (let e = w.nextNode(); e; e = w.nextNode()) e.nodeType === 3 ? texte(e) : attrs(e);
    };
  const go = () => {
    arbre(document.body);
    new MutationObserver((l) => {
      for (const x of l)
        if (x.type === "childList") x.addedNodes.forEach(arbre);
        else if (x.type === "characterData") texte(x.target);
        else attrs(x.target);
    }).observe(document.body, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ATT });
  };
  document.body ? go() : document.addEventListener("DOMContentLoaded", go);
  // Textes dessinés sur une toile.
  const vus = new Map();
  for (const P of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D])
    if (P)
      for (const f of ["fillText", "strokeText", "measureText"]) {
        const o = P.prototype[f];
        P.prototype[f] = function (t, ...a) {
          if (typeof t === "string" && t.length > 4) {
            let r = vus.get(t);
            r === undefined && (vus.size > 2000 && vus.clear(), vus.set(t, (r = MotsPC.dire(t, code))));
            t = r;
          }
          return o.call(this, t, ...a);
        };
      }
})();
