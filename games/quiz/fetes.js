/* Quiz « La Grande Bulle » : une fête spéciale pour chaque Zeni du public (sauf l'espion), en plus des 6 fêtes de la
   maquette (civière, fusée, feu d'artifice, larmes, disco, magie, liées à leur siège dans plateau.js ; les Zeni
   au monocle et aux boucles d'oreilles ont celles-là). 16 fêtes pour les autres Zeni du public, 8 pour les remplaçants.
   Clé = accessoire du Zeni (A dans plateau.js) ; svg = décor caché dessiné dans le Zeni (repère du Zeni : pieds en 0,0,
   tête vers y = -39), montré seulement pendant sa fête ; d = durée en ms. Animations dans games/quiz/apparence.css
   (classes sp-a-<accessoire> sur .foule, a-<accessoire> sur le Zeni). Une fête par bonne réponse, tirée au hasard parmi
   les Zeni présents, jamais la même deux fois de suite (QZP.choixSpecial). */
const QZFX = (() => {
  const coeur = (x, y, s, c) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 3l-4 -4a2.5 2.5 0 0 1 4 -3a2.5 2.5 0 0 1 4 3z" fill="${c}"/>`;
  const bulle = (x, y, r, k) =>
    `<circle class="b${k}" cx="${x}" cy="${y}" r="${r}" fill="#dff8ff" fill-opacity=".35" stroke="#fff" stroke-width="1.2"/>`;
  const note = (x, y, k, c) =>
    `<g class="n${k}"><g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="2.6" ry="2" fill="${c}" transform="rotate(-20)"/><path d="M2.2 -.6v-10l5 2" stroke="${c}" stroke-width="1.4" fill="none" stroke-linecap="round"/></g></g>`;
  const flocon = (x, y, k) =>
    `<g class="f${k}"><g transform="translate(${x} ${y})"><path d="M0 -2.4v4.8M-2.1 -1.2l4.2 2.4M-2.1 1.2l4.2 -2.4" stroke="#fff" stroke-width=".9" stroke-linecap="round"/></g></g>`;
  return {
    /* 1. la casquette s'envole comme un frisbee, fait le tour et revient sur sa tête */
    casquette: { d: 6000, t: "Sa casquette s'envole comme un frisbee, fait un grand tour et retombe pile sur sa tête", svg: "" },
    /* 2. la moustache s'envole comme un papillon */
    moustache: { d: 6000, t: "Sa moustache s'envole comme un papillon, virevolte et revient se poser", svg: "" },
    /* 3. les taches font la ronde autour de sa tête */
    taches: { d: 6000, t: "Ses taches quittent son visage et font la ronde autour de sa tête", svg: "" },
    /* 4. il plonge dans le gradin, des bulles remontent, il ressort en soufflant par son tuba */
    plongee: {
      d: 6200,
      t: "Il plonge dans le gradin, des bulles remontent, puis il ressort et souffle un jet d'eau par son tuba",
      svg: `<g class="bulles">${bulle(-4, -30, 2.2, 1)}${bulle(3, -26, 1.6, 2)}${bulle(-1, -22, 2.6, 3)}</g><g class="jet"><path d="M17.5 -44v-26" stroke="#9fe6ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 3"/><circle cx="13" cy="-70" r="1.8" fill="#9fe6ff"/><circle cx="22" cy="-72" r="1.6" fill="#9fe6ff"/><circle cx="17.5" cy="-76" r="2" fill="#c8f4ff"/></g>`,
    },
    /* 5. il monte le son et secoue la tête, les notes jaillissent du casque */
    casque: {
      d: 6000,
      t: "Il monte le son de son casque et secoue la tête, des notes de musique jaillissent",
      svg: `<g class="notes">${note(-20, -26, 1, "#ff7ab0")}${note(19, -30, 2, "#7fe8ff")}${note(-17, -34, 3, "#ffd040")}${note(21, -22, 4, "#9fff9a")}</g>`,
    },
    /* 6. il souffle une bulle de gomme géante qui lui éclate au visage */
    gomme: {
      d: 6000,
      t: "Il souffle une bulle de gomme géante qui éclate et lui colle sur la figure",
      svg: `<g class="colle"><path d="M-13 -27q-3 -6 4 -5q2 -5 7 -1q5 -5 9 0q7 -2 5 5q5 4 0 7q3 6 -4 6q-2 6 -8 3q-5 5 -9 0q-7 1 -6 -5q-5 -5 2 -10z" fill="#ff9ac8" opacity=".92"/><circle cx="-6" cy="-24" r="1.4" fill="#4a4290"/><circle cx="6" cy="-24" r="1.4" fill="#4a4290"/></g>`,
    },
    /* 7. un petit nuage fait neiger sur lui seul, il tire la langue pour attraper les flocons */
    tuque: {
      d: 6000,
      t: "Un petit nuage fait neiger rien que sur lui, et il tire la langue pour attraper les flocons",
      svg: `<g class="nuage"><path d="M-16 -66q-6 0 -5 -6q0 -6 7 -5q2 -7 10 -5q5 -5 11 0q8 -1 7 6q6 2 2 8z" fill="#f4f6ff"/><path d="M-16 -66h32" stroke="#c8d0e8" stroke-width="1.4"/></g><g class="neige">${flocon(-9, -60, 1)}${flocon(2, -60, 2)}${flocon(10, -60, 3)}${flocon(-3, -60, 4)}</g><path class="langue" d="M-2.2 -15q2.2 5 4.4 0z" fill="#ff7a9a"/>`,
    },
    /* 8. son nœud devient un vrai papillon qui virevolte autour de lui */
    noeud: { d: 6000, t: "Son nœud devient un vrai papillon qui virevolte autour de sa tête avant de se reposer", svg: "" },
    /* 9. une cape royale tombe du ciel sur ses épaules, il salue sa foule */
    couronne: {
      d: 6200,
      t: "Une cape royale tombe du ciel sur ses épaules et il salue la foule comme un roi",
      svg: `<g class="cape"><path d="M-15 -14q15 6 30 0l6 13q-21 6 -42 0z" fill="#c8304a"/><path d="M-21 -1q21 6 42 0" stroke="#fff" stroke-width="2.6" fill="none"/><g fill="#2a2a36"><circle cx="-12" cy="0" r=".7"/><circle cx="-2" cy="2" r=".7"/><circle cx="8" cy="1.4" r=".7"/><circle cx="16" cy="-.6" r=".7"/></g><path d="M-15 -14q15 6 30 0" stroke="#fff" stroke-width="2.2" fill="none"/></g><g class="brille"><path d="M-22 -40l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1z M22 -44l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1z" fill="#fff6c2"/></g>`,
    },
    /* 10. un perroquet atterrit sur sa tête, bat des ailes et repart */
    bandana: {
      d: 6200,
      t: "Un perroquet de pirate atterrit sur sa tête, bat des ailes et repart",
      svg: `<g class="perroquet"><g transform="translate(2 -44)"><path d="M-4 0q-2 8 -6 13l3 -1 -1 3q6 -4 7 -12z" fill="#3a9ad8"/><ellipse cx="0" cy="-5" rx="5" ry="6.4" fill="#3cc060"/><circle cx="1" cy="-12" r="4.2" fill="#e8403a"/><path d="M4.6 -13q4 1 2 5q-1 -2 -3 -2z" fill="#ffc83d"/><circle cx="2.2" cy="-13" r="1" fill="#fff"/><circle cx="2.4" cy="-13" r=".5" fill="#222"/><path class="aile" d="M-2 -7q-10 -2 -11 6q6 0 11 -3z" fill="#2ea050"/><path d="M-1.6 1.2v2M1.6 1.2v2" stroke="#e8a020" stroke-width="1.1"/></g></g>`,
    },
    /* 11. son hélice s'emballe et il décolle un peu au-dessus de la foule */
    helice: { d: 6000, t: "Son hélice s'emballe et il décolle au-dessus de la foule, puis se repose doucement", svg: "" },
    /* 12. son écharpe devient une corde à sauter */
    echarpe: {
      d: 6000,
      t: "Son écharpe devient une corde à sauter, et il saute à la corde sur le gradin",
      svg: `<path class="corde" d="M-15 -9Q0 -74 15 -9" stroke="#ff8a5a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    },
    /* 13. un petit crabe sort du coquillage et lui pince le nez */
    coquillage: {
      d: 6000,
      t: "Un petit crabe sort de son coquillage, descend et lui pince le nez : il bondit",
      svg: `<g class="crabe"><g transform="translate(-8 -36)"><ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="#ff5a4a"/><path d="M-4 -1l-3 -3M4 -1l3 -3" stroke="#ff5a4a" stroke-width="1.3" stroke-linecap="round"/><circle cx="-7.2" cy="-4.2" r="1.5" fill="#ff5a4a"/><circle cx="7.2" cy="-4.2" r="1.5" fill="#ff5a4a"/><path d="M-1.4 -2.4v-2M1.4 -2.4v-2" stroke="#ff5a4a" stroke-width=".8"/><circle cx="-1.4" cy="-4.6" r=".7" fill="#222"/><circle cx="1.4" cy="-4.6" r=".7" fill="#222"/><path d="M-3 2.4l-2 2M3 2.4l2 2M0 2.8v2" stroke="#d04030" stroke-width=".8"/></g></g><g class="aie"><path d="M-14 -46l2 4 4 -3 0 5 5 1 -4 3 3 4 -5 -1 -1 5 -3 -4 -4 2 1 -5 -4 -2 4 -2z" fill="#fff36a"/></g>`,
    },
    /* 14. ses yeux deviennent énormes derrière ses lunettes, comme des loupes */
    lunettes: { d: 5600, t: "Ses yeux deviennent énormes derrière ses lunettes, comme des loupes", svg: "" },
    /* 15. une abeille vient butiner sa fleur et le chatouille */
    fleur: {
      d: 6000,
      t: "Une abeille vient butiner sa fleur, tourne autour de lui et le chatouille : il se tortille de rire",
      svg: `<g class="abeille"><g transform="translate(9 -42)"><ellipse class="aile" cx="-1" cy="-3.4" rx="2.4" ry="3.2" fill="#e8fbff" opacity=".85"/><ellipse class="aile" cx="2" cy="-3.4" rx="2.4" ry="3.2" fill="#e8fbff" opacity=".85"/><ellipse rx="4.4" ry="3" fill="#ffd040"/><path d="M-1.4 -2.8v5.6M1.4 -2.8v5.6" stroke="#2a2a36" stroke-width="1.2"/><circle cx="3.8" cy="-.6" r=".7" fill="#2a2a36"/><path d="M-4.4 0l-2 0" stroke="#2a2a36" stroke-width=".9"/></g></g><g class="rire"><text x="-24" y="-30" font-size="6.5" font-weight="900" font-family="Nunito,Arial" fill="#fff36a">hi hi</text></g>`,
    },
    /* 16. son collier se défait et il jongle avec ses perles */
    perles: { d: 6000, t: "Son collier de perles se défait et il jongle avec les perles au-dessus de sa tête", svg: "" },
    /* remplaçants */
    /* 17. il peint un arc-en-ciel au-dessus de la foule */
    beret: {
      d: 6200,
      t: "Il sort un pinceau et peint un arc-en-ciel au-dessus de la foule",
      svg: `<g class="arc">${["#ff5a5a", "#ffb040", "#ffe066", "#6ad050", "#4fb8f0", "#a07aff"].map((c, i) => `<path d="M${-46 + i * 3} -40A${46 - i * 3} ${46 - i * 3} 0 0 1 ${46 - i * 3} -40" stroke="${c}" stroke-width="3.2" fill="none" pathLength="100"/>`).join("")}</g><g class="pinceau"><path d="M16 -8l12 -20" stroke="#a0603a" stroke-width="2" stroke-linecap="round"/><path d="M28 -28l2 -4" stroke="#ff5a7a" stroke-width="3" stroke-linecap="round"/></g>`,
    },
    /* 18. une pelote de laine tombe, il la poursuit en tournant sur lui-même */
    chat: {
      d: 6000,
      t: "Une pelote de laine tombe devant lui, et il la poursuit en tournant sur lui-même",
      svg: `<g class="pelote"><g transform="translate(0 -8) scale(1.5)"><circle r="5" fill="#ff8ab8"/><path d="M-4 -2q4 -3 8 1M-4.6 1q5 -3 9 1M-3 3.6q3 -2 6 0" stroke="#d05a8a" stroke-width=".7" fill="none"/><path d="M4 3q8 4 14 0" stroke="#ff8ab8" stroke-width=".9" fill="none"/></g></g>`,
    },
    /* 19. des cœurs s'échappent de ses lunettes et montent en nuée */
    coeurlun: {
      d: 6000,
      t: "Des cœurs s'échappent de ses lunettes et montent en nuée",
      svg: `<g class="nuee"><g class="h1">${coeur(-6, -28, 1, "#ff4a7a")}</g><g class="h2">${coeur(6, -28, 0.8, "#ff7ab0")}</g><g class="h3">${coeur(-2, -30, 1.2, "#ff5a8a")}</g><g class="h4">${coeur(4, -30, 0.9, "#ff9ac8")}</g></g>`,
    },
    /* 20. il s'endort debout, une bulle lui sort du nez */
    nuit: {
      d: 6200,
      t: "Il s'endort debout en ronflant, avec une bulle qui gonfle et dégonfle à son nez",
      svg: `<g class="dodo"><text class="zz1" x="12" y="-40" font-size="8" font-weight="900" font-family="Nunito,Arial" fill="#c8d8ff">z</text><text class="zz2" x="16" y="-48" font-size="10" font-weight="900" font-family="Nunito,Arial" fill="#c8d8ff">z</text><text class="zz3" x="21" y="-58" font-size="12" font-weight="900" font-family="Nunito,Arial" fill="#c8d8ff">Z</text></g><circle class="nezb" cx="4" cy="-17" r="2.6" fill="#dff8ff" fill-opacity=".5" stroke="#e8fbff" stroke-width=".7"/><path class="dort" d="M-8.4 -22.4q2.6 2 5.2 0M3.2 -22.4q2.6 2 5.2 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    },
    /* 21. son nez rouge fait pouet et gonfle comme un ballon, qui le soulève */
    clown: {
      d: 6000,
      t: "Son nez rouge fait pouet et gonfle comme un ballon, qui le soulève dans les airs",
      svg: `<text class="pouet" x="10" y="-36" font-size="7" font-weight="900" font-family="Nunito,Arial" fill="#ffe066">POUET</text>`,
    },
    /* 22. il sort un marteau-piqueur et tremble de partout */
    chantier: {
      d: 5600,
      t: "Il sort un marteau-piqueur et tremble de partout dans un nuage de poussière",
      svg: `<g class="piqueur"><rect x="-5" y="-24" width="10" height="13" rx="1.6" fill="#ffc83d" stroke="#d09a20" stroke-width=".8"/><path d="M-14 -21h28" stroke="#5a5f7a" stroke-width="3" stroke-linecap="round"/><path d="M0 -11v6" stroke="#8a8fa8" stroke-width="2.6"/></g><g class="poussiere"><circle cx="-10" cy="-7" r="4" fill="#e8dcc0" opacity=".85"/><circle cx="9" cy="-8" r="4.6" fill="#e8dcc0" opacity=".8"/><circle cx="0" cy="-5" r="3.2" fill="#f4ecd8"/></g>`,
    },
    /* 23. un tournesol géant pousse sur sa tête */
    fleurs: {
      d: 6200,
      t: "Un tournesol géant pousse sur sa tête et lui fait de l'ombre",
      svg: `<g class="tige"><path d="M0 -38v-44" stroke="#5aa040" stroke-width="2.4"/><path d="M0 -55q-8 -2 -10 -8q7 0 10 5zM0 -66q8 -2 10 -8q-7 0 -10 5z" fill="#6ab84a"/></g><g class="tournesol"><g transform="translate(0 -84)">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-8" rx="2.8" ry="5.4" fill="#ffd040" transform="rotate(${i * 30})"/>`).join("")}<circle r="5.6" fill="#7a4a20"/><circle r="3.6" fill="#5a3418"/></g></g>`,
    },
    /* 24. de petites ailes lui poussent, il s'envole comme un ange */
    aureole: {
      d: 6000,
      t: "De petites ailes lui poussent et il s'envole comme un ange, puis redescend",
      svg: `<g class="ailes"><path class="ag" d="M-14 -24q-14 -12 -18 -2q-2 6 6 6q-6 4 -2 8q6 2 14 -6z" fill="#fff" stroke="#d8e0f0" stroke-width=".7"/><path class="ad" d="M14 -24q14 -12 18 -2q2 6 -6 6q6 4 2 8q-6 2 -14 -6z" fill="#fff" stroke="#d8e0f0" stroke-width=".7"/></g>`,
    },
  };
})();
