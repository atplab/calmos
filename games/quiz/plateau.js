/* La Grande Bulle : plateau du quiz (maquette validée, variante C « bulle néon »).
   Zeni anime dans une grande bulle, la question sort de la bulle dans un phylactère, quatre réponses en bulles 2 × 2,
   et une foule de 22 Zeni sur trois gradins réagit (chacun à sa façon ; l’espion à lunettes de soleil, jamais content,
   fait de temps en temps un geste rare). Une fête spéciale à chaque bonne réponse ; celui qui s’évanouit ou s’envole
   est remplacé par un nouveau spectateur. La foule est dessinée une seule fois par visite : répondre ou passer à la
   question suivante ne coupe aucune animation. */
const QZP = (() => {
const QZH = {"ask": "<svg viewBox=\"-28 -66 56 68\" aria-hidden=\"true\"><defs><radialGradient id=\"qzhb\" cx=\".36\" cy=\".26\" r=\".98\"><stop offset=\"0\" stop-color=\"#fff\"/><stop offset=\".55\" stop-color=\"#ece6ff\"/><stop offset=\"1\" stop-color=\"#b9acec\"/></radialGradient><radialGradient id=\"qzhs\" cx=\".35\" cy=\".3\" r=\".9\"><stop offset=\"0\" stop-color=\"#fff6c2\"/><stop offset=\"1\" stop-color=\"#ffc83d\"/></radialGradient><radialGradient id=\"qzhg\"><stop offset=\"0\" stop-color=\"#fff3c0\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#fff3c0\" stop-opacity=\"0\"/></radialGradient></defs><ellipse cx=\"0\" cy=\"-1\" rx=\"12\" ry=\"2.2\" fill=\"rgba(0,0,0,.2)\"/><path d=\"M1 -38Q6 -46 4 -52\" stroke=\"#a79bdc\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"4\" cy=\"-55\" r=\"9\" fill=\"url(#qzhg)\"/><polygon points=\"4.0,-60.8 5.6,-57.3 9.5,-56.8 6.7,-54.1 7.4,-50.3 4.0,-52.2 0.6,-50.3 1.3,-54.1 -1.5,-56.8 2.4,-57.3\" fill=\"url(#qzhs)\" stroke=\"#ffc83d\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z\" fill=\"url(#qzhb)\"/><ellipse cx=\"-6.4\" cy=\"-30\" rx=\"3.2\" ry=\"5.4\" fill=\"#fff\" opacity=\".6\" transform=\"rotate(18 -6.4 -30)\"/><path d=\"M-13.6 -9.2Q0 -6.4 13.6 -9.2C12.4 -4.2 7.2 -2 0 -2C-7.2 -2 -12.4 -4.2 -13.6 -9.2Z\" fill=\"#ffffff\"/><path d=\"M-13.6 -9.2C-12.4 -4.2 -7.2 -2 -3.2 -2.1L-4 -8.2Z\" fill=\"#26346a\"/><path d=\"M13.6 -9.2C12.4 -4.2 7.2 -2 3.2 -2.1L4 -8.2Z\" fill=\"#26346a\"/><path d=\"M-4.6 -8.9L-1.1 -8.2L-2.8 -6Z\" fill=\"#fff\" stroke=\"#c9d2e0\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M4.6 -8.9L1.1 -8.2L2.8 -6Z\" fill=\"#fff\" stroke=\"#c9d2e0\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M-1.4 -8.4H1.4L1 -6.6H-1Z\" fill=\"#1fb0e0\"/><path d=\"M-1 -6.6H1L1.9 -3.4L0 -2.1L-1.9 -3.4Z\" fill=\"#1fb0e0\"/><path d=\"M-.2 -6.4L.5 -6.4L1.2 -3.6L.2 -2.9Z\" fill=\"#7fe0ff\" opacity=\".6\"/><ellipse cx=\"-5.8\" cy=\"-23\" rx=\"2.1\" ry=\"2.9\" fill=\"#4a4290\"/><ellipse cx=\"5.8\" cy=\"-23\" rx=\"2.1\" ry=\"2.9\" fill=\"#4a4290\"/><circle cx=\"-5.1\" cy=\"-24.2\" r=\".85\" fill=\"#fff\"/><circle cx=\"6.5\" cy=\"-24.2\" r=\".85\" fill=\"#fff\"/><path d=\"M-2.8 -16.4q2.8 2.6 5.6 0\" stroke=\"#7a6cc0\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\"/><g fill=\"#efb63e\"><circle cx=\"-11.8\" cy=\"-18.4\" r=\"1.1\"/><circle cx=\"-9.6\" cy=\"-16\" r=\"1.1\"/><circle cx=\"-12.6\" cy=\"-15.2\" r=\".9\"/><circle cx=\"11.8\" cy=\"-18.4\" r=\"1.1\"/><circle cx=\"9.6\" cy=\"-16\" r=\"1.1\"/><circle cx=\"12.6\" cy=\"-15.2\" r=\".9\"/></g><circle cx=\"-14.8\" cy=\"-10\" r=\"4.6\" fill=\"#e6defc\" stroke=\"#c7bbf0\" stroke-width=\"1\"/><path d=\"M14.8 -10L13.600000000000001 -20.5\" stroke=\"#2b2f3a\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"13.000000000000002\" cy=\"-22.1\" r=\"3\" fill=\"#aab4c2\" stroke=\"#5a6272\" stroke-width=\".7\"/><path d=\"M11.000000000000002 -22.1h4M13.000000000000002 -24.1v4\" stroke=\"#5a6272\" stroke-width=\".5\"/><circle cx=\"12.000000000000002\" cy=\"-23.1\" r=\".8\" fill=\"#fff\" opacity=\".7\"/><circle cx=\"14.8\" cy=\"-10\" r=\"4.6\" fill=\"#e6defc\" stroke=\"#c7bbf0\" stroke-width=\"1\"/></svg>", "ok": "<svg viewBox=\"-28 -66 56 68\" aria-hidden=\"true\"><defs><radialGradient id=\"qzhb\" cx=\".36\" cy=\".26\" r=\".98\"><stop offset=\"0\" stop-color=\"#fff\"/><stop offset=\".55\" stop-color=\"#ece6ff\"/><stop offset=\"1\" stop-color=\"#b9acec\"/></radialGradient><radialGradient id=\"qzhs\" cx=\".35\" cy=\".3\" r=\".9\"><stop offset=\"0\" stop-color=\"#fff6c2\"/><stop offset=\"1\" stop-color=\"#ffc83d\"/></radialGradient><radialGradient id=\"qzhg\"><stop offset=\"0\" stop-color=\"#fff3c0\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#fff3c0\" stop-opacity=\"0\"/></radialGradient></defs><ellipse cx=\"0\" cy=\"-1\" rx=\"12\" ry=\"2.2\" fill=\"rgba(0,0,0,.2)\"/><path d=\"M1 -38Q6 -46 4 -52\" stroke=\"#a79bdc\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"4\" cy=\"-55\" r=\"9\" fill=\"url(#qzhg)\"/><polygon points=\"4.0,-60.8 5.6,-57.3 9.5,-56.8 6.7,-54.1 7.4,-50.3 4.0,-52.2 0.6,-50.3 1.3,-54.1 -1.5,-56.8 2.4,-57.3\" fill=\"url(#qzhs)\" stroke=\"#ffc83d\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z\" fill=\"url(#qzhb)\"/><ellipse cx=\"-6.4\" cy=\"-30\" rx=\"3.2\" ry=\"5.4\" fill=\"#fff\" opacity=\".6\" transform=\"rotate(18 -6.4 -30)\"/><path d=\"M-13.6 -9.2Q0 -6.4 13.6 -9.2C12.4 -4.2 7.2 -2 0 -2C-7.2 -2 -12.4 -4.2 -13.6 -9.2Z\" fill=\"#ffffff\"/><path d=\"M-13.6 -9.2C-12.4 -4.2 -7.2 -2 -3.2 -2.1L-4 -8.2Z\" fill=\"#26346a\"/><path d=\"M13.6 -9.2C12.4 -4.2 7.2 -2 3.2 -2.1L4 -8.2Z\" fill=\"#26346a\"/><path d=\"M-4.6 -8.9L-1.1 -8.2L-2.8 -6Z\" fill=\"#fff\" stroke=\"#c9d2e0\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M4.6 -8.9L1.1 -8.2L2.8 -6Z\" fill=\"#fff\" stroke=\"#c9d2e0\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M-1.4 -8.4H1.4L1 -6.6H-1Z\" fill=\"#1fb0e0\"/><path d=\"M-1 -6.6H1L1.9 -3.4L0 -2.1L-1.9 -3.4Z\" fill=\"#1fb0e0\"/><path d=\"M-.2 -6.4L.5 -6.4L1.2 -3.6L.2 -2.9Z\" fill=\"#7fe0ff\" opacity=\".6\"/><path d=\"M-9.2 -21.4q3.4 -4.2 6.8 0M2.4 -21.4q3.4 -4.2 6.8 0\" stroke=\"#4a4290\" stroke-width=\"1.9\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-4.6 -17.6Q0 -9.4 4.6 -17.6Z\" fill=\"#b8456a\" stroke=\"#b8456a\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M-2.2 -13.4q2.2 -2.2 4.4 0q-2.2 1.8 -4.4 0z\" fill=\"#ff8fa8\"/><ellipse cx=\"-11\" cy=\"-16.6\" rx=\"2.7\" ry=\"1.7\" fill=\"#ff9db8\" opacity=\".7\"/><ellipse cx=\"11\" cy=\"-16.6\" rx=\"2.7\" ry=\"1.7\" fill=\"#ff9db8\" opacity=\".7\"/><g fill=\"#efb63e\"><circle cx=\"-11.8\" cy=\"-18.4\" r=\"1.1\"/><circle cx=\"-9.6\" cy=\"-16\" r=\"1.1\"/><circle cx=\"-12.6\" cy=\"-15.2\" r=\".9\"/><circle cx=\"11.8\" cy=\"-18.4\" r=\"1.1\"/><circle cx=\"9.6\" cy=\"-16\" r=\"1.1\"/><circle cx=\"12.6\" cy=\"-15.2\" r=\".9\"/></g><circle cx=\"-17.6\" cy=\"-27\" r=\"4.6\" fill=\"#e6defc\" stroke=\"#c7bbf0\" stroke-width=\"1\"/><path d=\"M17.6 -27L16.400000000000002 -37.5\" stroke=\"#2b2f3a\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"15.800000000000002\" cy=\"-39.1\" r=\"3\" fill=\"#aab4c2\" stroke=\"#5a6272\" stroke-width=\".7\"/><path d=\"M13.800000000000002 -39.1h4M15.800000000000002 -41.1v4\" stroke=\"#5a6272\" stroke-width=\".5\"/><circle cx=\"14.800000000000002\" cy=\"-40.1\" r=\".8\" fill=\"#fff\" opacity=\".7\"/><circle cx=\"17.6\" cy=\"-27\" r=\"4.6\" fill=\"#e6defc\" stroke=\"#c7bbf0\" stroke-width=\"1\"/><path class=\"qzsp\" d=\"M-21 -44l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z\" fill=\"#ffe27a\"/><path class=\"qzsp s2\" d=\"M22 -36l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z\" fill=\"#ffe27a\"/><path class=\"qzsp s3\" d=\"M20 -8l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z\" fill=\"#fff6c8\"/></svg>", "no": "<svg viewBox=\"-28 -66 56 68\" aria-hidden=\"true\"><defs><radialGradient id=\"qzhb\" cx=\".36\" cy=\".26\" r=\".98\"><stop offset=\"0\" stop-color=\"#fff\"/><stop offset=\".55\" stop-color=\"#ece6ff\"/><stop offset=\"1\" stop-color=\"#b9acec\"/></radialGradient><radialGradient id=\"qzhs\" cx=\".35\" cy=\".3\" r=\".9\"><stop offset=\"0\" stop-color=\"#fff6c2\"/><stop offset=\"1\" stop-color=\"#ffc83d\"/></radialGradient><radialGradient id=\"qzhg\"><stop offset=\"0\" stop-color=\"#fff3c0\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#fff3c0\" stop-opacity=\"0\"/></radialGradient></defs><ellipse cx=\"0\" cy=\"-1\" rx=\"12\" ry=\"2.2\" fill=\"rgba(0,0,0,.2)\"/><path d=\"M1 -38Q9 -42 12 -36\" stroke=\"#a79bdc\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><polygon points=\"13.0,-38.8 14.4,-35.9 17.6,-35.5 15.2,-33.3 15.8,-30.1 13.0,-31.7 10.2,-30.1 10.8,-33.3 8.4,-35.5 11.6,-35.9\" fill=\"url(#qzhs)\" stroke=\"#ffc83d\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z\" fill=\"url(#qzhb)\"/><ellipse cx=\"-6.4\" cy=\"-30\" rx=\"3.2\" ry=\"5.4\" fill=\"#fff\" opacity=\".6\" transform=\"rotate(18 -6.4 -30)\"/><path d=\"M-13.6 -9.2Q0 -6.4 13.6 -9.2C12.4 -4.2 7.2 -2 0 -2C-7.2 -2 -12.4 -4.2 -13.6 -9.2Z\" fill=\"#ffffff\"/><path d=\"M-13.6 -9.2C-12.4 -4.2 -7.2 -2 -3.2 -2.1L-4 -8.2Z\" fill=\"#26346a\"/><path d=\"M13.6 -9.2C12.4 -4.2 7.2 -2 3.2 -2.1L4 -8.2Z\" fill=\"#26346a\"/><path d=\"M-4.6 -8.9L-1.1 -8.2L-2.8 -6Z\" fill=\"#fff\" stroke=\"#c9d2e0\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M4.6 -8.9L1.1 -8.2L2.8 -6Z\" fill=\"#fff\" stroke=\"#c9d2e0\" stroke-width=\".5\" stroke-linejoin=\"round\"/><path d=\"M-1.4 -8.4H1.4L1 -6.6H-1Z\" fill=\"#1fb0e0\"/><path d=\"M-1 -6.6H1L1.9 -3.4L0 -2.1L-1.9 -3.4Z\" fill=\"#1fb0e0\"/><path d=\"M-.2 -6.4L.5 -6.4L1.2 -3.6L.2 -2.9Z\" fill=\"#7fe0ff\" opacity=\".6\"/><ellipse cx=\"-5.8\" cy=\"-21\" rx=\"1.9\" ry=\"2.6\" fill=\"#4a4290\"/><ellipse cx=\"5.8\" cy=\"-21\" rx=\"1.9\" ry=\"2.6\" fill=\"#4a4290\"/><circle cx=\"-5.2\" cy=\"-22\" r=\".75\" fill=\"#fff\"/><circle cx=\"6.4\" cy=\"-22\" r=\".75\" fill=\"#fff\"/><path d=\"M-10.4 -24.2L-3.6 -27.4M10.4 -24.2L3.6 -27.4\" stroke=\"#4a4290\" stroke-width=\"1.9\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-3.8 -13Q0 -17.2 3.8 -13\" stroke=\"#7a6cc0\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M-9.8 -17.6q2.2 2.8 0 4.6q-2.2 -1.8 0 -4.6z\" fill=\"#8fd0ff\" stroke=\"#5aa8e0\" stroke-width=\".7\"/><g fill=\"#efb63e\"><circle cx=\"-11.8\" cy=\"-18.4\" r=\"1.1\"/><circle cx=\"-9.6\" cy=\"-16\" r=\"1.1\"/><circle cx=\"-12.6\" cy=\"-15.2\" r=\".9\"/><circle cx=\"11.8\" cy=\"-18.4\" r=\"1.1\"/><circle cx=\"9.6\" cy=\"-16\" r=\"1.1\"/><circle cx=\"12.6\" cy=\"-15.2\" r=\".9\"/></g><circle cx=\"-13.6\" cy=\"-5.5\" r=\"4.6\" fill=\"#e6defc\" stroke=\"#c7bbf0\" stroke-width=\"1\"/><path d=\"M13.6 -5.5L12.4 -16\" stroke=\"#2b2f3a\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"11.8\" cy=\"-17.6\" r=\"3\" fill=\"#aab4c2\" stroke=\"#5a6272\" stroke-width=\".7\"/><path d=\"M9.8 -17.6h4M11.8 -19.6v4\" stroke=\"#5a6272\" stroke-width=\".5\"/><circle cx=\"10.8\" cy=\"-18.6\" r=\".8\" fill=\"#fff\" opacity=\".7\"/><circle cx=\"13.6\" cy=\"-5.5\" r=\"4.6\" fill=\"#e6defc\" stroke=\"#c7bbf0\" stroke-width=\"1\"/></svg>"};
const REAC = (() => { const m = ["h-up","h-clap","h-wave","h-up","h-clap","h-down"], f = ["f-yj","f-ys"]; const o = []; let n = 0; for (let k = 0; k < 23; k++) { if (k === 18) { o.push(""); continue; } o.push(`r${n} ${m[n % 6]} ${f[n % 2]}`); n++; } return o; })();
const SPECIAUX = [["evanoui",20,"Un Zeni est si heureux qu'il tombe dans les pommes, et deux sauveteurs arrivent derrière le premier rang, le hissent sur une civière et l'emportent, les yeux toujours en cœur, puis un nouveau spectateur arrive par la gauche et prend sa place"],["fusee",10,"Un Zeni décolle comme une fusée et ne revient pas : un nouveau spectateur arrive par la droite et prend sa place"],["feux",4,"L'étoile d'un Zeni part en feu d'artifice, puis repousse"],["larmes",22,"Un Zeni pleure de joie en deux fontaines, et un petit poisson saute dans la flaque"],["disco",14,"Une boule disco descend du plafond et un Zeni se met à danser"],["magie",3,"Un Zeni fait un tour de magie : un poisson sort de son haut-de-forme"]];
const FOULEF = (() => {
  const st = (cx, cy, R, r) => Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;return (cx+Math.cos(a)*q).toFixed(1)+","+(cy+Math.sin(a)*q).toFixed(1)}).join(" ");
  const corps = ["#b9acec","#93d8bc","#f0b08e","#9cc4ec","#eea2c4","#e8c878","#a8a8c8","#8fd4e0","#d0a0e8","#f4a0a0","#b8d880","#e0b4f4"];
  const clair = ["#ece6ff","#dff8ee","#ffe9dc","#e2f1ff","#ffe4f0","#fff4d6","#e8e8f4","#dcf6fa","#f4e4ff","#ffe2e2","#eef8d8","#f8eaff"];
  const etoiles = [["#fff6c2","#ffc83d"],["#ffe0f0","#ff7ab0"],["#dcfbff","#4fd0f0"],["#e4ffd8","#6ad050"],["#f0e4ff","#a07aff"],["#ffe6cc","#ff9a3c"],["#ffffff","#c8d0e0"],["#ffe8e8","#ff5a5a"]];
  const A = {
    taches:c=>`<g fill="${c}" opacity=".7"><circle cx="-4" cy="-34" r="1.5"/><circle cx="3" cy="-36" r="1.2"/><circle cx="7.5" cy="-31" r="1.6"/><circle cx="-9" cy="-29" r="1.1"/></g>`,
    noeud:()=>`<path d="M-9 -38l-6 -4v8zM-9 -38l6 -4v8z" fill="#ff6a8a"/><circle cx="-9" cy="-38" r="1.8" fill="#e04a6a"/>`,
    lunettes:()=>`<circle cx="-5.8" cy="-23" r="4" fill="none" stroke="#3a3f6a" stroke-width="1.3"/><circle cx="5.8" cy="-23" r="4" fill="none" stroke="#3a3f6a" stroke-width="1.3"/><path d="M-1.8 -23h3.6" stroke="#3a3f6a" stroke-width="1.3"/>`,
    casquette:()=>`<path d="M-11 -33q11 -12 22 0z" fill="#3f8fe0"/><path d="M8 -33q8 0 10 2h-10z" fill="#2f6fb8"/>`,
    echarpe:()=>`<path d="M-13 -9q13 5 26 0v4q-13 5 -26 0z" fill="#ff8a5a"/><path d="M6 -6l3 9h-4l-2 -8z" fill="#e06a3a"/>`,
    casque:()=>`<path d="M-15 -20q0 -22 15 -22t15 22" fill="none" stroke="#5a5f7a" stroke-width="2.2"/><rect x="-17.5" y="-24" width="5" height="9" rx="2.4" fill="#ff7a6a"/><rect x="12.5" y="-24" width="5" height="9" rx="2.4" fill="#ff7a6a"/>`,
    fleur:()=>`<g transform="translate(9 -36)"><circle r="2.2" cy="-2.6" fill="#fff"/><circle r="2.2" cx="2.5" fill="#fff"/><circle r="2.2" cy="2.6" fill="#fff"/><circle r="2.2" cx="-2.5" fill="#fff"/><circle r="1.8" fill="#ffc83d"/></g>`,
    hautforme:()=>`<g class="zhf"><rect x="-8" y="-51" width="16" height="13" rx="1.5" fill="#2a2a3a"/><rect x="-8" y="-43" width="16" height="2.6" fill="#e04a5a"/><rect x="-12.5" y="-40" width="25" height="3" rx="1.5" fill="#2a2a3a"/></g>`,
    couronne:()=>`<path d="M-9 -35V-44l4 4 5 -7 5 7 4 -4V-35z" fill="#ffd040" stroke="#d09a20" stroke-width=".8" stroke-linejoin="round"/><circle cx="0" cy="-38" r="1.4" fill="#ff5a7a"/>`,
    tuque:()=>`<path d="M-14 -29q14 -20 28 0z" fill="#e05a5a"/><rect x="-14.5" y="-31" width="29" height="4.5" rx="2.2" fill="#f4f0e8"/><circle cx="-6" cy="-42" r="3.4" fill="#f4f0e8"/>`,
    soleil:()=>`<rect x="-10.5" y="-26.5" width="9" height="6.5" rx="3" fill="#1d2140"/><rect x="1.5" y="-26.5" width="9" height="6.5" rx="3" fill="#1d2140"/><path d="M-1.5 -24h3" stroke="#1d2140" stroke-width="1.3"/><path d="M-9 -25.5l3 0" stroke="#fff" stroke-width=".8" opacity=".7"/>`,
    moustache:()=>`<path d="M0 -17.4c-2 -2.6 -6 -3 -9 -.4c3 2 6.4 1.6 9 .4c2.6 1.2 6 1.6 9 -.4c-3 -2.6 -7 -2.2 -9 .4z" fill="#6a4a30"/>`,
    bandana:()=>`<path d="M-15.2 -31q15 -5 30.4 0v4.4q-15 -5 -30.4 0z" fill="#d04a4a"/><circle cx="-11" cy="-29.4" r=".7" fill="#fff"/><circle cx="-3" cy="-31" r=".7" fill="#fff"/><circle cx="6" cy="-30.6" r=".7" fill="#fff"/><path d="M14.6 -29l5 -3 -1 5z" fill="#b03a3a"/>`,
    fete:()=>`<path d="M-9 -35l7 -15 7 13z" fill="#6ad0ff"/><path d="M-6.5 -40.5l9.5 1.8M-4 -46l5 1" stroke="#ffe066" stroke-width="2"/><circle cx="-2" cy="-50.5" r="2.2" fill="#ff7ab0"/>`,
    plongee:()=>`<rect x="-12" y="-28.5" width="24" height="11" rx="5" fill="#9fe6ff" fill-opacity=".55" stroke="#2f8fb8" stroke-width="1.6"/><path d="M-15 -24h3M12 -24h3" stroke="#2f8fb8" stroke-width="2"/><path d="M14.5 -26v-12q0 -3 3 -3" stroke="#ffb040" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    monocle:()=>`<circle cx="5.8" cy="-23" r="4.4" fill="#e8f6ff" fill-opacity=".35" stroke="#c09020" stroke-width="1.2"/><path d="M10 -21q3 6 1 12" stroke="#c09020" stroke-width=".8" fill="none"/>`,
    bandeau:()=>`<path d="M-15.4 -29q15.4 -4 30.8 0v3.6q-15.4 -4 -30.8 0z" fill="#fff"/><path d="M-15.4 -27.6q15.4 -4 30.8 0" stroke="#3f8fe0" stroke-width="1.2" fill="none"/>`,
    coquillage:()=>`<g transform="translate(-8 -37) rotate(-18)"><path d="M0 0l-6 -2q6 -9 12 0z" fill="#ffb4c0"/><path d="M0 0l-3.4 -7M0 0v-8M0 0l3.4 -7" stroke="#e07a90" stroke-width=".7"/></g>`,
    perles:()=>`<g fill="#fffaf0" stroke="#d8d0c0" stroke-width=".4">${[-11,-7.5,-4,0,4,7.5,11].map((x,i)=>`<circle cx="${x}" cy="${(-8.6+Math.abs(x)*-.12+ (i%2?0:.3)).toFixed(1)}" r="1.6"/>`).join("")}</g>`,
    papillon:()=>`<path d="M0 -6.5l-5 -3v6zM0 -6.5l5 -3v6z" fill="#e04a6a"/><circle cx="0" cy="-6.5" r="1.4" fill="#b03050"/>`,
    helice:()=>`<path d="M-11 -32q11 -13 22 0z" fill="#ffd040"/><path d="M-11 -32q11 -13 22 0" fill="none" stroke="#e05a5a" stroke-width="1.4"/><path d="M0 -41v-4" stroke="#5a5f7a" stroke-width="1.4"/><path class="pr" d="M-8 -46h16" stroke="#3f8fe0" stroke-width="2.6" stroke-linecap="round"/>`,
    oreilles:()=>`<circle cx="-15.4" cy="-15" r="1.8" fill="#ffd040"/><circle cx="15.4" cy="-15" r="1.8" fill="#ffd040"/>`,
    beret:()=>`<path d="M-12 -33q11 -11 25 -3q-3 3 -25 3z" fill="#3a3a5a"/><path d="M2 -40v-3" stroke="#3a3a5a" stroke-width="2" stroke-linecap="round"/>`,
    chat:()=>`<path d="M-12 -30l1.5 -12 7.5 7.5z M12 -30l-1.5 -12 -7.5 7.5z" fill="#5a4a6a"/><path d="M-10.6 -32l1 -6 3.6 3.6z M10.6 -32l-1 -6 -3.6 3.6z" fill="#ffa0c0"/>`,
    coeurlun:()=>`<path d="M-5.8 -19l-4.4 -4.4a2.6 2.6 0 0 1 4.4 -2.8a2.6 2.6 0 0 1 4.4 2.8z" fill="#ff7ab0" fill-opacity=".55" stroke="#e0407a" stroke-width="1.1"/><path d="M5.8 -19l-4.4 -4.4a2.6 2.6 0 0 1 4.4 -2.8a2.6 2.6 0 0 1 4.4 2.8z" fill="#ff7ab0" fill-opacity=".55" stroke="#e0407a" stroke-width="1.1"/><path d="M-1.4 -24h2.8" stroke="#e0407a" stroke-width="1.1"/>`,
    nuit:()=>`<path d="M-13 -30q2 -14 14 -12q10 2 16 10q-3 -2 -6 1q-8 -6 -24 1z" fill="#6a8ad8"/><path d="M-13 -30q12 -5 24 -1" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="17" cy="-32" r="3" fill="#fff"/>`,
    clown:()=>`<circle cx="0" cy="-18.6" r="3" fill="#e83a3a"/><circle cx="-1" cy="-19.6" r="1" fill="#fff" opacity=".6"/>`,
    chantier:()=>`<path d="M-13 -31q13 -16 26 0z" fill="#ffc83d"/><rect x="-15" y="-32.5" width="30" height="3" rx="1.5" fill="#e8a820"/><path d="M0 -42v9" stroke="#e8a820" stroke-width="2"/>`,
    fleurs:()=>`${[[-11,-31,"#ff7ab0"],[-6,-36,"#ffd040"],[0,-38,"#7fd0ff"],[6,-36,"#ff9a3c"],[11,-31,"#b48cff"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x}" cy="${y}" r="1" fill="#fff"/>`).join("")}`,
    aureole:()=>`<ellipse cx="-2" cy="-45" rx="9" ry="2.6" fill="none" stroke="#ffd040" stroke-width="2"/>`,
    gomme:()=>`<circle class="gm" cx="0" cy="-12.5" r="4.2" fill="#ff9ac8" stroke="#e070a8" stroke-width=".6"/><circle cx="-1.4" cy="-14" r="1" fill="#fff" opacity=".7"/>`
  };
  const accs = ["taches","noeud","lunettes","casquette","echarpe","casque","fleur","hautforme","couronne","tuque","soleil","moustache","bandana","fete","plongee","monocle","bandeau","coquillage","perles","papillon","helice","oreilles","gomme"];
  const cachent = ["lunettes","soleil","plongee","monocle"];
  const yeux = [
    `<ellipse cx="-5.8" cy="-23" rx="2.1" ry="2.9" fill="#4a4290"/><ellipse cx="5.8" cy="-23" rx="2.1" ry="2.9" fill="#4a4290"/><circle cx="-5.1" cy="-24.2" r=".85" fill="#fff"/><circle cx="6.5" cy="-24.2" r=".85" fill="#fff"/>`,
    `<ellipse cx="-5.8" cy="-23" rx="2.8" ry="3.6" fill="#4a4290"/><ellipse cx="5.8" cy="-23" rx="2.8" ry="3.6" fill="#4a4290"/><circle cx="-4.8" cy="-24.6" r="1.2" fill="#fff"/><circle cx="6.8" cy="-24.6" r="1.2" fill="#fff"/><circle cx="-6.6" cy="-21.6" r=".6" fill="#fff"/><circle cx="5" cy="-21.6" r=".6" fill="#fff"/>`,
    `<path d="M-8.4 -23.4q2.6 2 5.2 0M3.2 -23.4q2.6 2 5.2 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    `<ellipse cx="-5.8" cy="-23" rx="2.1" ry="2.9" fill="#4a4290"/><path d="M3.2 -23q2.6 -2.4 5.2 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="-5.1" cy="-24.2" r=".85" fill="#fff"/>`
  ];
  const rows = [{y:56,s:.62,n:9,off:0},{y:92,s:.78,n:8,off:.5},{y:132,s:.95,n:6,off:0}];
  let defs = "";
  corps.forEach((c,i)=>defs+=`<radialGradient id="qzf-c${i}" cx=".36" cy=".26" r=".98"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${clair[i]}"/><stop offset="1" stop-color="${c}"/></radialGradient>`);
  etoiles.forEach((c,i)=>defs+=`<radialGradient id="qzf-s${i}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient>`);

  const ESPION = c => `<g class="carnet"><rect x="-22" y="-25" width="12" height="15" rx="1.5" fill="#fffaf0" stroke="#9a8a70" stroke-width=".7"/><path d="M-20 -21h8M-20 -18h8M-20 -15h6" stroke="#9ab0d0" stroke-width=".7"/><g class="crayon"><path d="M-3 -10L-12 -18" stroke="#ffc83d" stroke-width="2.2" stroke-linecap="round"/><path d="M-12 -18l1.2 1" stroke="#4a4a5a" stroke-width="2.2" stroke-linecap="round"/></g></g>
    <g class="photo"><rect x="-10" y="-28" width="20" height="13" rx="2.5" fill="#2a2a36"/><circle cx="0" cy="-21.5" r="4.4" fill="#5a6a8a" stroke="#c8d0e0" stroke-width="1"/><circle cx="-1.2" cy="-22.8" r="1.2" fill="#fff" opacity=".7"/><rect x="4" y="-30.5" width="5" height="3" rx="1" fill="#2a2a36"/><circle class="flash" cx="6.5" cy="-29" r="4.5" fill="#fffbe0"/></g>
    <g class="talkie"><rect x="6.5" y="-22" width="5.5" height="10" rx="1.4" fill="#2a2a36"/><path d="M11 -22v-5" stroke="#2a2a36" stroke-width="1.3" stroke-linecap="round"/><rect x="7.6" y="-20.6" width="3.3" height="2.4" rx=".6" fill="#7fe8a8"/><path d="M7.8 -16.4h3M7.8 -14.6h3" stroke="#555566" stroke-width=".6"/></g>
    <text class="psst" x="13" y="-27" font-size="5.6" font-weight="800" font-style="italic" font-family="Nunito,Arial" fill="#c8d0f0">psst</text>
    <g class="journal"><path fill-rule="evenodd" d="M-17 -33h34v26h-34zM-8.6 -23a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM3 -23a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0z" fill="#f2efe4" stroke="#b8b09a" stroke-width=".6"/><path d="M-15 -30.5h30" stroke="#3a3a48" stroke-width="2"/><path d="M-15 -17h13M2 -17h13M-15 -14.5h13M2 -14.5h13M-15 -12h13M2 -12h10M-15 -27h6M11 -27h4" stroke="#a8a8b4" stroke-width=".7"/><path d="M0 -29v21" stroke="#d8d2c0" stroke-width=".5"/></g>
    <g class="jumelles"><circle cx="-5.8" cy="-23" r="3.9" fill="#2a2a36"/><circle cx="5.8" cy="-23" r="3.9" fill="#2a2a36"/><rect x="-2.2" y="-25" width="4.4" height="3.6" rx="1" fill="#2a2a36"/><circle cx="-5.8" cy="-23" r="2.4" fill="#5a6a8a" stroke="#c8d0e0" stroke-width=".7"/><circle cx="5.8" cy="-23" r="2.4" fill="#5a6a8a" stroke="#c8d0e0" stroke-width=".7"/><circle cx="-6.6" cy="-23.8" r=".7" fill="#fff" opacity=".8"/><circle cx="5" cy="-23.8" r=".7" fill="#fff" opacity=".8"/></g>
    <g class="moustache"><path d="M0 -17.6c-1.6 -1.6 -4.2 -2.2 -6 -.8c-1.2 .9 -2.6 1 -3.6 .2c.6 2.4 3.8 3.6 6.4 2.2c1.4 -.8 2.4 -1.2 3.2 -1.2c.8 0 1.8 .4 3.2 1.2c2.6 1.4 5.8 .2 6.4 -2.2c-1 .8 -2.4 .7 -3.6 -.2c-1.8 -1.4 -4.4 -.8 -6 .8z" fill="#3a2a22"/></g>`;
  const PROPS = (k, c) => ({
    20:`<g class="coeurs"><path class="c1" d="M-5.8 -19.6l-3.4 -3.4a2.1 2.1 0 0 1 3.4 -2.7a2.1 2.1 0 0 1 3.4 2.7z" fill="#ff4a7a" stroke="#d8305e" stroke-width=".5" stroke-linejoin="round"/><circle cx="-7.4" cy="-24" r=".7" fill="#fff" opacity=".8"/><path class="c1" d="M5.8 -19.6l-3.4 -3.4a2.1 2.1 0 0 1 3.4 -2.7a2.1 2.1 0 0 1 3.4 2.7z" fill="#ff4a7a" stroke="#d8305e" stroke-width=".5" stroke-linejoin="round"/><circle cx="4.199999999999999" cy="-24" r=".7" fill="#fff" opacity=".8"/></g>`,
    10:`<g class="flamme"><path d="M-6 -2q6 22 12 0z" fill="#ffb040"/><path d="M-3 -2q3 12 6 0z" fill="#fff2a0"/><circle cx="-8" cy="12" r="4" fill="#dde4f0" opacity=".7"/><circle cx="7" cy="15" r="5" fill="#dde4f0" opacity=".6"/></g><g class="para"><path d="M-26 -78q26 -30 52 0q-6 -4 -13 0q-6 -4 -13 0q-7 -4 -13 0q-7 -4 -13 0z" fill="#ff7a6a"/><path d="M-13 -78q13 -26 0 0M13 -78q-13 -26 0 0" fill="#ffd36a"/><path d="M-26 -78L-12 -30M-13 -78L-6 -36M13 -78L6 -36M26 -78L12 -30" stroke="#e8e8f0" stroke-width=".8"/></g>`,
    4:`<g class="feu" transform="translate(4 -120)">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,cs=["#ffd36a","#ff7ab0","#7fe8ff","#9fff9a"];return `<path d="M${(Math.cos(a)*6).toFixed(1)} ${(Math.sin(a)*6).toFixed(1)}L${(Math.cos(a)*22).toFixed(1)} ${(Math.sin(a)*22).toFixed(1)}" stroke="${cs[i%4]}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${(Math.cos(a)*27).toFixed(1)}" cy="${(Math.sin(a)*27).toFixed(1)}" r="2.2" fill="${cs[(i+1)%4]}"/>`}).join("")}</g>`,
    22:`<g class="flaque"><ellipse cx="0" cy="4" rx="26" ry="4" fill="#7fd0ff" opacity=".8"/><ellipse cx="-6" cy="3" rx="8" ry="1.2" fill="#fff" opacity=".6"/></g><g class="jets"><path d="M-7 -21q-14 -10 -28 16" stroke="#7fd0ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="4 3"/><path d="M7 -21q14 -10 28 16" stroke="#7fd0ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="4 3"/></g><g class="pois"><path d="M-4 0q4 -4 9 0q-5 4 -9 0z" fill="#ff9a3c"/><path d="M5 0l4 -3v6z" fill="#ff9a3c"/><circle cx="-1.5" cy="-.5" r=".7" fill="#222"/></g>`,
    14:`<circle class="spot" cx="0" cy="-20" r="30" fill="url(#qzf-spot)"/>`,
    3:`<g class="magie"><path d="M-5 0q5 -5 10 0q-5 5 -10 0z" fill="#ff9a3c"/><path d="M5 0l5 -4v8z" fill="#ff7a2a"/><circle cx="-2" cy="-.6" r=".9" fill="#222"/><path d="M-8 -6l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1z M9 -8l.8 1.6 1.6.8 -1.6.8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8z" fill="#fff6c8"/></g>`
  })[k] || "";
  const ordre = [3,11,0,7,19,14,5,22,9, 1,16,8,12,20,13,4,17, 2,10,6,15,18,21];
  const POS = [];
  rows.forEach((r, ri) => { const w = 340 / r.n; for (let i = 0; i < r.n; i++) POS.push({ x: 10 + w * (i + .5) + (r.off ? w * .02 : 0), y: r.y, s: r.s, ri, i }); });
  const NOUV = [["beret",8,2,1,"r6 h-wave f-ys",1],["chat",9,4,2,"r12 h-up f-yj",0],["coeurlun",11,1,0,"r18 h-clap f-ys",0],["nuit",3,5,3,"r9 h-up f-yj",2],["clown",10,3,1,"r3 h-wave f-ys",1],["chantier",5,0,2,"r20 h-clap f-yj",0],["fleurs",4,6,0,"r15 h-up f-ys",3],["aureole",7,7,3,"r1 h-wave f-yj",1]];
  /* un Zeni = un identifiant : « o<k> » = le Zeni dessiné pour le siège k dans la maquette, « n<i> » = un des 8 remplaçants (NOUV) */
  const perso = (pid) => {
    if (pid[0] === "o") { const k = +pid.slice(1), ac = accs[ordre[k]]; return { j: k, ac, cb: (k * 5) % corps.length, et: (k * 3 + POS[k].ri) % etoiles.length, tg: k % 4, lx: [1, 1.12, .9, 1.05, .95][k % 5], ly: [1, .92, 1.1, 1.04, .96][(k * 2) % 5], scf: [1, .9, 1.06, .95, 1.1, .86][k % 6], vue: cachent.includes(ac) ? 0 : k % 4, reac: REAC[k], deux: k % 7 === 2, pc: k === 17 || k === 21 }; }
    const n = +pid.slice(1), v = NOUV[n % NOUV.length]; return { j: -1, n, ac: v[0], cb: v[1], et: v[2], tg: v[3], lx: [1.08, .94, 1, 1.12, .9, 1.04, .96, 1][n % 8], ly: [.96, 1.08, 1, .92, 1.1, 1, 1.06, .98][n % 8], scf: 1, vue: v[0] === "coeurlun" ? 0 : v[5], reac: v[4], deux: false, pc: false };
  };
  const membre = (k, P, cls, sty) => {
    const neutre = P.ac === "soleil", cb = P.cb, et = P.et, tg = P.tg, sx = [4, -4, 7, 1][tg], sy = [-55, -54, -51, -57][tg], ri = POS[k].ri;
    const tige = tg === 3 ? `<path d="M1 -38q-5 -4 0 -8t0 -8" stroke="#a79bdc" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<path d="M1 -38Q${sx+2} -46 ${sx} ${sy+3}" stroke="#a79bdc" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const deux = P.deux ? `<path d="M-2 -38Q-8 -44 -9 -49" stroke="#a79bdc" stroke-width="1.8" fill="none" stroke-linecap="round"/><polygon points="${st(-9.5, -51, 4.2, 2)}" fill="url(#qzf-s${(et+3)%etoiles.length})" stroke="${etoiles[(et+3)%etoiles.length][1]}" stroke-width="1.1" stroke-linejoin="round"/>` : "";
    const pc = P.pc ? `<g class="zpc"><path d="M0 -44V-60" stroke="#c9a06a" stroke-width="2.2"/><rect x="-15" y="-76" width="30" height="16" rx="3" fill="#fff"/><text x="0" y="-64.5" font-size="9" font-weight="900" font-family="Nunito,Arial" text-anchor="middle" fill="#1f9a62">BRAVO</text></g>` : "";
    const c = cls === null ? "copie" : `m ${cls} ${neutre ? "neutre" : P.reac} a-${P.ac}`;
    return `<g class="${c}"${sty || ""}>
        ${pc}${tige}${deux}<polygon class="et" points="${st(tg===3?1:sx, tg===3?-57:sy, 5.6, 2.7)}" fill="url(#qzf-s${et})" stroke="${etoiles[et][1]}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z" fill="url(#qzf-c${cb})"/>
        <ellipse cx="-6.4" cy="-30" rx="3.2" ry="5.4" fill="#fff" opacity=".6" transform="rotate(18 -6.4 -30)"/>
        <g class="ys">${yeux[P.vue]}</g>
        ${neutre ? `<path d="M-10 -29.5l6.4 2M10 -29.5l-6.4 2" stroke="#4a4290" stroke-width="1.4" stroke-linecap="round"/>` : `<path class="yj" d="M-9.2 -22.4q3.4 -4.2 6.8 0M2.4 -22.4q3.4 -4.2 6.8 0" stroke="#4a4290" stroke-width="1.9" fill="none" stroke-linecap="round"/>`}
        ${neutre ? `<path class="grogne" d="M-3 -14.4q3 -2.2 6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><path class="sour" d="M-2.4 -15.4q2.4 1.6 4.8 0" stroke="#7a6cc0" stroke-width="1.3" fill="none" stroke-linecap="round"/>` : `<path class="ms" d="M-2.8 -16.4q2.8 2.6 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><path class="mo" d="M-4.6 -17.6Q0 -9.4 4.6 -17.6Z" fill="#b8456a"/><ellipse class="mn" cx="0" cy="-14.5" rx="2.1" ry="2.7" fill="#7a6cc0"/>`}
        <g fill="#efb63e"><circle cx="-11.8" cy="-18.4" r="1.1"/><circle cx="-9.6" cy="-16" r="1.1"/><circle cx="11.8" cy="-18.4" r="1.1"/><circle cx="9.6" cy="-16" r="1.1"/></g>
        ${cls === null ? `<g class="coeurs yc"><path class="c1" d="M-5.8 -19.6l-3.4 -3.4a2.1 2.1 0 0 1 3.4 -2.7a2.1 2.1 0 0 1 3.4 2.7z" fill="#ff4a7a" stroke="#d8305e" stroke-width=".5" stroke-linejoin="round"/><circle cx="-7.4" cy="-24" r=".7" fill="#fff" opacity=".8"/><path class="c1" d="M5.8 -19.6l-3.4 -3.4a2.1 2.1 0 0 1 3.4 -2.7a2.1 2.1 0 0 1 3.4 2.7z" fill="#ff4a7a" stroke="#d8305e" stroke-width=".5" stroke-linejoin="round"/><circle cx="4.199999999999999" cy="-24" r=".7" fill="#fff" opacity=".8"/></g>` : ""}<g class="acc">${A[P.ac](corps[cb])}</g>${neutre && cls !== null ? ESPION(corps[cb]) : ""}${cls !== null && cls.startsWith("z") && P.j >= 0 ? PROPS(P.j, corps[cb]) : ""}${cls !== null && cls !== "s" && !neutre && QZFX[P.ac] && QZFX[P.ac].svg ? `<g class="fx">${QZFX[P.ac].svg}</g>` : ""}
        <g class="bb"><circle class="hl" cx="-14.8" cy="-10" r="4.6" fill="${clair[cb]}" stroke="${corps[cb]}"/><circle class="hr" cx="14.8" cy="-10" r="4.6" fill="${clair[cb]}" stroke="${corps[cb]}"/></g>
        ${neutre ? "" : `<g class="bh"><circle class="hl" cx="-18" cy="-30" r="4.6" fill="${clair[cb]}" stroke="${corps[cb]}"/><circle class="hr" cx="18" cy="-30" r="4.6" fill="${clair[cb]}" stroke="${corps[cb]}"/></g>`}
      </g>`;
  };
  defs += `<radialGradient id="qzf-spot"><stop offset="0" stop-color="#fff6c0" stop-opacity=".75"/><stop offset=".6" stop-color="#ff9ae0" stop-opacity=".25"/><stop offset="1" stop-color="#ff9ae0" stop-opacity="0"/></radialGradient>`;
  rows.forEach((r, ri) => defs += `<linearGradient id="qzf-g${ri}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${["#5a62d8","#4a52c8","#3c44b8"][ri]}"/><stop offset="1" stop-color="${["#3a3fa8","#2f3498","#262a88"][ri]}"/></linearGradient>`);
  const sres = dx => `<g transform="translate(${dx} 0) scale(1.3)"><g class="pas"><path d="M0 -26C7 -26 10.5 -19 10.5 -12C10.5 -4 6 0 0 0C-6 0 -10.5 -4 -10.5 -12C-10.5 -19 -7 -26 0 -26Z" fill="#f4f6fa"/><path d="M-8 -21q8 -9 16 0z" fill="#fff"/><path d="M-1 -25h2v-3h3v-2h-3v-3h-2v3h-3v2h3z" fill="#e8404a" transform="translate(0 5)"/><rect x="-10" y="-9" width="20" height="5" rx="2" fill="#ff8a3a"/><ellipse cx="-3.4" cy="-15" rx="1.4" ry="2" fill="#4a4290"/><ellipse cx="3.4" cy="-15" rx="1.4" ry="2" fill="#4a4290"/><path d="M-2 -10.6q2 1.6 4 0" stroke="#7a6cc0" stroke-width="1.1" fill="none"/></g></g>`;
  /* place : siège -> Zeni assis (« o<k> » ou « n<i> ») ; part : siège qui s'en va ce tour ; nv : Zeni qui arrive */
  const siege = (k, place) => { const q = POS[k], P = perso(place[k]), sc = q.s * P.scf, d = ((k * 0.137) % 0.6).toFixed(2);
    return `<g data-k="${k}" transform="translate(${q.x.toFixed(1)} ${q.y}) scale(${(sc*P.lx).toFixed(2)} ${(sc*P.ly).toFixed(2)})">${membre(k, P, P.j >= 0 ? `z${P.j}` : `zn${P.n}`, ` style="--d:${d}s"`)}</g>`; };
  const arrivant = (k, nv, sp) => { const q = POS[k], N = perso(nv), scn = q.s, edge = sp === "evanoui" ? -30 : 390, from = ((edge - q.x) / (scn * N.lx)).toFixed(0);
    return `<g data-nk="${k}" transform="translate(${q.x.toFixed(1)} ${q.y}) scale(${(scn*N.lx).toFixed(2)} ${(scn*N.ly).toFixed(2)})"><g class="arrive ${sp === "evanoui" ? "arr-g" : "arr-d"}" style="--from:${from}px">${membre(k, N, `nv${k}`, ` style="--d:0s"`)}</g></g>`; };
  const secours = place => { const s20 = place.indexOf("o20"); if (s20 < 0) return `<g class="secours"></g>`; const b = POS[s20], Pb = perso("o20");
    return `<g class="secours" style="--sx:${b.x.toFixed(0)}px"><rect x="-30" y="-14" width="60" height="5" rx="2" fill="#e8e8f0"/><rect x="-26" y="-16" width="52" height="3" rx="1.5" fill="#c84a4a"/><g class="blesse"><g class="glisse"><g transform="translate(19 ${(-16 - 15.5 * b.s * Pb.scf).toFixed(1)}) rotate(-90) scale(${(b.s * Pb.scf).toFixed(2)})">${membre(s20, Pb, null)}</g></g></g>${sres(-38)}${sres(38)}</g>`; };
  const R = (rempl, part, nv, sp) => {
    let s = "";
    rows.forEach((r, ri) => {
      if (ri === rows.length - 1) s += secours(rempl);
      POS.forEach((q, k) => {
        if (q.ri !== ri) return;
        s += siege(k, rempl);
        if (k === part) s += arrivant(k, nv, sp);
      });
      const gy = r.y - 6 * r.s, gh = 16 * r.s + 6;
      s += `<rect x="-10" y="${gy.toFixed(1)}" width="380" height="${gh.toFixed(1)}" rx="4" fill="url(#qzf-g${ri})"/><rect x="-10" y="${gy.toFixed(1)}" width="380" height="2.4" fill="#9ff4ff" opacity=".9"/><rect x="-10" y="${(gy+gh-2).toFixed(1)}" width="380" height="2" fill="#0d1048" opacity=".5"/>`;
      if (ri === rows.length - 1) s += `<rect x="-10" y="${(gy+gh-.5).toFixed(1)}" width="380" height="20" fill="#1c1f6a"/>`;
    });
    const dz = POS[Math.max(0, rempl.indexOf("o14"))];
    s += `<g class="disco" style="--dx:${dz.x.toFixed(0)}px"><path d="M0 -300V-62" stroke="#c8d0e0" stroke-width="1"/><circle cx="0" cy="-52" r="10" fill="#c8d0e0"/>${[-6,-2,2,6].map(x=>`<path d="M${x} -61V-43" stroke="#7a8aa8" stroke-width=".8"/>`).join("")}${[-57,-52,-47].map(y=>`<path d="M-9 ${y}H9" stroke="#7a8aa8" stroke-width=".8"/>`).join("")}<circle cx="-3" cy="-56" r="2" fill="#fff"/><circle cx="4" cy="-49" r="1.4" fill="#9ff4ff"/></g>`;
    return `<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${defs}<clipPath id="qzf-bas"><rect x="-500" y="-500" width="1360" height="650"/></clipPath></defs><g clip-path="url(#qzf-bas)">${s}</g></svg>`;
  };
  /* une nouvelle foule à chaque partie : 22 Zeni tirés au hasard parmi les 30 (22 de la maquette + 8 remplaçants), placés
     au hasard ; l'espion (o18) garde toujours son siège ; celui qui tombe dans les pommes (o20) reste au premier rang,
     où passe la civière. place[k] = Zeni assis au siège k. */
  const TOUS = [...Array(23).keys()].filter((k) => k !== 18).map((k) => "o" + k).concat(NOUV.map((_, n) => "n" + n));
  const melange = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const distribue = () => {
    const place = Array(23).fill(null);
    place[18] = "o18";
    const choisis = melange(TOUS.slice()).slice(0, 22);
    let libres = melange([...Array(23).keys()].filter((k) => k !== 18));
    const i20 = choisis.indexOf("o20");
    if (i20 >= 0) {
      const devant = libres.filter((k) => POS[k].ri === rows.length - 1);
      const k = devant[0];
      place[k] = "o20";
      choisis.splice(i20, 1);
      libres = libres.filter((x) => x !== k);
    }
    choisis.forEach((pid, i) => (place[libres[i]] = pid));
    return place;
  };
  /* un Zeni seul (joueurs de « À vos bulles ! », games/quiz/en-ligne.js) : ses dégradés sont dans R.defs, posés une fois sur l’écran */
  R.seul = (pid) => `<svg viewBox="-25 -66 50 70">${membre(0, perso(pid), "s", "")}</svg>`; R.defs = defs;
  R.siege = siege; R.arrivant = arrivant; R.secours = secours; R.perso = perso; R.distribue = distribue; R.tous = TOUS;
  return R;
})();

  const E = { tour: 0, rempl: FOULEF.distribue(), rep: "" };
  const VENUS = new Set();
  /* fêtes spéciales : chacune va jusqu’au bout, même si on répond ou passe à la suite */
  const DUREE = { evanoui: 10400, fusee: 8000, feux: 6000, larmes: 7000, disco: 7800, magie: 9000 };
  const ACTIFS = new Set();
  const foule = () => document.querySelector(".qzp .foule");
  const majFoule = () => {
    const f = foule();
    if (f) f.setAttribute("class", ["foule", E.rep, ...[...ACTIFS].map((x) => "sp-" + x)].filter(Boolean).join(" "));
  };
  function lanceSpecial(spc) {
    const f = foule();
    if (!f || ACTIFS.has(spc[0])) return;
    const svg = f.querySelector("svg"),
      k = spc[1];
    let n = null;
    if (spc[0] === "evanoui" || spc[0] === "fusee") {
      /* le remplaçant : un Zeni qui n'est pas déjà dans la foule */
      const libres = FOULEF.tous.filter((p) => !E.rempl.includes(p) && !VENUS.has(p));
      n = libres.length ? libres[Math.floor(Math.random() * libres.length)] : null;
    }
    if (n) {
      VENUS.add(n);
      const premier = k < 9 ? 0 : k < 17 ? 9 : 17;
      const p = svg.querySelector(`[data-k="${premier}"]`);
      p && p.insertAdjacentHTML("beforebegin", FOULEF.arrivant(k, n, spc[0]));
    }
    ACTIFS.add(spc[0]);
    majFoule();
    setTimeout(() => {
      ACTIFS.delete(spc[0]);
      if (n) {
        VENUS.delete(n);
        E.rempl[k] = n;
        const vieux = svg.querySelector(`[data-k="${k}"]`),
          nouveau = svg.querySelector(`[data-nk="${k}"]`);
        if (vieux) {
          vieux.insertAdjacentHTML("beforebegin", FOULEF.siege(k, E.rempl));
          vieux.remove();
        }
        nouveau && nouveau.remove();
        if (spc[0] === "evanoui") {
          const sec = svg.querySelector(".secours");
          if (sec) {
            sec.insertAdjacentHTML("beforebegin", FOULEF.secours(E.rempl));
            sec.remove();
          }
        }
      }
      majFoule();
    }, DUREE[spc[0]] || (QZFX[spc[0].slice(2)] || {}).d || 8000);
  }
  /* fête de cette bonne réponse : une au hasard parmi les Zeni présents (pas l'espion), jamais la même deux fois de suite.
     Les 6 fêtes de la maquette suivent leur Zeni (o20 civière, o10 fusée, o4 feu d'artifice, o22 larmes, o14 disco, o3 magie) ; les autres Zeni,
     remplaçants compris, ont la leur (games/quiz/fetes.js, clé = accessoire). */
  const SIEGE_SP = { 20: "evanoui", 10: "fusee", 4: "feux", 22: "larmes", 14: "disco", 3: "magie" };
  let spAvant = "";
  function choixSpecial() {
    const L = [];
    for (let k = 0; k < 23; k++) {
      if (k === 18) continue;
      const P = FOULEF.perso(E.rempl[k]);
      if (P.j >= 0 && SIEGE_SP[P.j]) {
        L.push([SIEGE_SP[P.j], k]);
        continue;
      }
      QZFX[P.ac] && L.push(["a-" + P.ac, k]);
    }
    let c = L.filter((s) => !ACTIFS.has(s[0]) && s[0] !== spAvant);
    if (!c.length) return null;
    const s = c[Math.floor(Math.random() * c.length)];
    spAvant = s[0];
    return s;
  }
  /* l’espion : un geste rare au hasard toutes les 7 à 14 secondes, tant que le plateau est affiché */
  const GESTES = { carnet: 5500, photo: 4500, talkie: 5000, journal: 5500, jumelles: 4500, moustache: 5000, sourire: 3000 };
  let gesteAvant = "",
    espionLance = !1;
  function espion() {
    if (espionLance) return;
    espionLance = !0;
    const calme = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const suite = () => setTimeout(geste, 7000 + Math.random() * 7000);
    const geste = () => {
      if (!foule()) return (espionLance = !1);
      const m = document.querySelector(".qzp .foule .m.neutre");
      if (!m || calme() || document.hidden) return suite();
      const choix = Object.keys(GESTES).filter((g) => g !== gesteAvant),
        g = choix[Math.floor(Math.random() * choix.length)];
      gesteAvant = g;
      m.classList.add("g-" + g);
      setTimeout(() => {
        m.classList.remove("g-" + g);
        suite();
      }, GESTES[g] + 100);
    };
    setTimeout(geste, 3000);
  }
  /* une façon différente de féliciter à chaque bonne réponse, écrite sur l’arc de la grande bulle */
  const MOTS = ["Ça pétille !", "Pile dans la bulle !", "Bulle d’or !", "Plouf, gagné !"];
  const CHEV =
    '<svg class="x-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const bulle = (etat, arc) =>
    `<div class="x-bulle qz-h${etat === "ok" ? " x-ok" : ""}"><svg class="x-cadre" viewBox="0 0 236 222" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><path id="qzp-arc" d="M38 114A80 80 0 0 1 198 114"/><radialGradient id="qzp-bulle" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#7fe8ff" stop-opacity=".06"/><stop offset="1" stop-color="#7fe8ff" stop-opacity=".26"/></radialGradient><radialGradient id="qzp-socle"><stop offset="0" stop-color="#bff8ff" stop-opacity=".8"/><stop offset="1" stop-color="#7fe8ff" stop-opacity="0"/></radialGradient></defs><circle class="x-bc" cx="118" cy="114" r="104" fill="url(#qzp-bulle)" stroke-width="2.5"/><path class="x-bh" d="M206 142A92 92 0 0 1 176 186" stroke-width="4" stroke-linecap="round" fill="none"/><circle class="x-bh2" cx="166" cy="194" r="2.2"/><ellipse cx="118" cy="190" rx="62" ry="10" fill="url(#qzp-socle)"/><ellipse class="x-s2" cx="118" cy="190" rx="46" ry="6" fill="none" stroke-width="1.5"/><text class="x-bt${etat === "ok" ? " x-bravo" : ""}" font-family="Nunito,sans-serif" font-weight="900" font-size="15" letter-spacing="3"><textPath href="#qzp-arc" startOffset="50%" text-anchor="middle">${arc}</textPath></text></svg><span class="x-bp" style="width:16px;height:16px;left:-14px;top:84px"></span><span class="x-bp" style="width:10px;height:10px;left:2px;top:52px"></span><span class="x-bp" style="width:12px;height:12px;right:-12px;top:66px"></span><div class="zeni">${QZH[etat]}</div></div>`;
  const confettis = () =>
    `<div class="confettis">${Array.from({ length: 30 }, (_, i) => {
      const x = ((i * 53) % 340) + 10,
        dx = ((i * 37) % 120) - 60,
        c = ["#7fe8ff", "#ffd36a", "#ff8fb8", "#7fe0a8", "#b48cff"][i % 5];
      return `<i class="${i % 4 === 0 ? "bu" : ""}" style="left:calc(50% - 180px + ${x}px);background:${c};--x:${dx}px;--d:${((i * 0.07) % 1).toFixed(2)}s"></i>`;
    }).join("")}</div>`;
  /* Q = { etat: "ask"|"ok"|"no", num, question, image, reps: [texte…], bon, choix, res } */
  const ecran = (Q) => {
    const fait = Q.etat !== "ask",
      arc = (Q.etat === "ok" ? T(MOTS[E.tour % MOTS.length]) : T("La Grande Bulle")).toUpperCase();
    const reps = Q.reps
      .map(
        (r, k) =>
          `<button class="qz-b${fait ? (k === Q.bon ? " ok" : k === Q.choix ? " no" : " dim") : ""}" data-a="qa" data-v="${k}"${fait ? " disabled" : ""}><i>${"ABCD"[k]}</i><span class="x-tx">${r}</span></button>`,
      )
      .join("");
    return `<span class="x-num">${Q.num}</span>${bulle(Q.etat, arc)}<div class="x-dit">${
      fait
        ? `<div class="x-res qz-fb${Q.etat === "ok" ? "" : " rate"}" role="status" aria-live="polite"><span class="x-tx">${Q.res}</span></div><button class="re x-sv x-sv0 qz-next" data-a="qn"><span>${T("Suivant")}</span>${CHEV}</button>`
        : `<p class="qz-q"><span class="x-tx">${Q.question}</span></p>${Q.image || ""}`
    }</div><div class="x-sp"></div><div class="x-rep qz-ch" role="group" aria-label="${T("Réponses")}">${reps}</div>`;
  };
  /* taille fixe pour l’explication, la question et chaque réponse : rien ne bouge quand on répond ;
     un texte trop long rapetisse un peu pour tenir dans sa place */
  const ajuste = (el, min) => {
    el.style.fontSize = "";
    let f = parseFloat(getComputedStyle(el).fontSize),
      n = 0;
    while (el.scrollHeight > el.clientHeight + 1 && f > min && n++ < 24) {
      f -= 0.5;
      el.style.fontSize = f + "px";
    }
  };
  const ajusteTout = () => {
    document.querySelectorAll(".qzp .x-dit .qz-q,.qzp .x-dit .x-res").forEach((e) => ajuste(e, 11));
    document.querySelectorAll(".qzp .x-rep .x-tx").forEach((e) => ajuste(e, 11));
  };
  let rz = 0;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(ajusteTout, 150);
  });
  /* pose le plateau dans la section du jeu (la foule n’est dessinée qu’à l’arrivée sur l’écran) */
  /* fin d'une série : Zeni dit bravo, le score, « Recommencer » à la place de « Suivant »,
     « Changer de quiz » (salon) et « Accueil » à la place des réponses */
  const ICO_SALON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="4.2"/><circle cx="16.5" cy="8" r="3.2"/><circle cx="14" cy="16" r="4.6"/></svg>';
  const ICO_MAISON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/></svg>';
  const ecranFin = (F) => {
    const r = F.tot ? F.bonnes / F.tot : 0,
      mot = r >= 0.9 ? "Presque parfait, la foule est en délire !" : r >= 0.6 ? "Très beau score !" : "Chaque série t’apprend quelque chose.";
    return `<span class="x-num">${T("Série terminée")}</span>${bulle("ok", T("Bravo !").toUpperCase())}<div class="x-dit"><div class="x-res qz-fin" role="status" aria-live="polite"><span class="x-tx"><b>${T("Tu as fini : {nom}", { nom: F.nom })}</b><span class="qz-sc">${F.bonnes} / ${F.tot}</span> ${T(F.bonnes > 1 ? "bonnes réponses" : "bonne réponse")}. ${T(mot)}</span></div><button class="re x-sv x-sv0 qz-next qz-re" data-a="qzRe"><span>${T("Recommencer")}</span>${CHEV}</button></div><div class="x-sp"></div><div class="x-rep qz-ch qz-finb" role="group" aria-label="${T("Et maintenant ?")}"><button class="qz-b" data-a="pick"><i>${ICO_SALON}</i><span class="x-tx">${T("Changer de quiz")}</span></button><button class="qz-b" data-a="tab" data-v="games"><i>${ICO_MAISON}</i><span class="x-tx">${T("Accueil")}</span></button></div>`;
  };
  const monte = (sec, Q, html) => {
    let p = sec.querySelector(".qzp");
    if (!p) {
      E.rep = "";
      sec.insertAdjacentHTML(
        "beforeend",
        `<div class="qzp"><div class="qzp-fond" aria-hidden="true"><div class="bokeh"></div><div class="led"></div></div><div class="qzp-dyn"></div><div class="foule" aria-hidden="true">${FOULEF(E.rempl, -1, 0, "")}</div><div class="qzp-conf"></div></div>`,
      );
      p = sec.querySelector(".qzp");
      espion();
    }
    p.querySelector(".qzp-dyn").innerHTML = html || ecran(Q);
    ajusteTout();
    try {
      document.fonts && document.fonts.ready.then(ajusteTout);
    } catch (e) {}
    majFoule();
    return p;
  };
  /* bonne ou mauvaise réponse : la foule réagit, confettis et fête spéciale si c’est bon */
  const reponse = (ok) => {
    E.rep = ok ? "joie" : "oh";
    majFoule();
    const c = document.querySelector(".qzp .qzp-conf");
    if (c) c.innerHTML = ok ? confettis() : "";
    const sp = ok && choixSpecial();
    sp && lanceSpecial(sp);
  };
  const suivant = () => {
    E.rep = "";
    E.tour++;
    const c = document.querySelector(".qzp .qzp-conf");
    c && (c.innerHTML = "");
    majFoule();
  };
  /* la foule seule, au repos (salon du quiz) */
  const fouleSeule = () => FOULEF(E.rempl, -1, 0, "");
  /* nouvelle foule (salon du quiz, à chaque visite) : seulement si aucune fête n'est en cours */
  const nouvelleFoule = () => {
    if (ACTIFS.size || VENUS.size) return;
    E.rempl = FOULEF.distribue();
  };
  /* écran de fin + grande fête de la foule */
  const fin = (sec, F, fete) => {
    const p = monte(sec, null, ecranFin(F));
    if (fete) {
      E.rep = "joie";
      majFoule();
      const c = document.querySelector(".qzp .qzp-conf");
      c && (c.innerHTML = confettis());
      const sp = choixSpecial();
      sp && lanceSpecial(sp);
    }
    return p;
  };
  return { ecran, monte, fin, reponse, suivant, E, foule: fouleSeule, lanceSpecial, choixSpecial, nouvelleFoule, bulle, chev: CHEV, zeni: (e) => QZH[e], ajuste, seul: FOULEF.seul, defs: FOULEF.defs, zenis: FOULEF.tous };
})();
