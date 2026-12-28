/* Le crabe marchand (v2193, demandé le 28 déc. 2026 : « vendre des plantes, genre un marchand », « La 1 et la 2 ») : celui qui creuse déjà
   dans le jardin tient un étal de bois flotté en haut de l'inventaire.
   Toucher l'étal : l'inventaire montre ses offres au lieu de « Planter ». Toucher une plante : elle se pose sur le comptoir, et le joueur
   choisit, des bulles ou du compost, ou la garde. Trois touchers voulus, jamais un seul. Prix et règles : jardin.js (offre, ceder). */
window.JDM = (() => {
  if (!window.JD || !window.CJV || !window.CJC) return null;
  const J = JD, $1 = (q, r = document) => r.querySelector(q), { son, pulse, attends, COQUILLE, monter } = CJC, calme = () => COINJ.calme();
  let nb = 0;
  /* ---------- l'étal ---------- */
  const bulle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fd0f2"/><path d="M${x - r * 0.95} ${y}a${r * 0.95} ${r * 0.95} 0 0 0 ${r * 1.9} 0a${r} ${r * 0.72} 0 0 1 ${-r * 1.9} 0z" fill="#4d9fd6" opacity=".55"/><ellipse cx="${x - r * 0.32}" cy="${y - r * 0.38}" rx="${r * 0.34}" ry="${r * 0.24}" fill="#fff"/>`;
  const poteau = (x) => `<path d="M${x - 3.6} 24C${x - 3} 50 ${x - 4.4} 76 ${x - 3.8} 104h8C${x + 3.4} 76 ${x + 4.4} 50 ${x + 3.4} 24z" fill="#c49c69"/><path d="M${x + 0.8} 24C${x + 1.6} 50 ${x + 0.4} 76 ${x + 1} 104h3.2C${x + 3.4} 76 ${x + 4.4} 50 ${x + 3.4} 24z" fill="#8d6a41"/><path d="M${x - 2} 40c.6 9-.6 16 0 24" stroke="#ecd6b0" stroke-width=".9" fill="none" opacity=".7"/>${[0, 1, 2, 3].map((i) => `<path d="M${x - 4.2} ${39 + i * 2.4}q4.200 1.600 8.300 -.6" stroke="${i % 2 ? "#cdb07a" : "#ecd9ab"}" stroke-width="2.100" fill="none" stroke-linecap="round"/>`).join("")}`;
  /* auvent de l'icône Boutique : crème et turquoise, un feston par bande */
  const auvent = () => {
    const N = 9, X = (i, y) => 100 + (i - N / 2) * (y ? 20.6 : 16.8), C = ["#fff4e0", "#2fa39f"];
    let h = "";
    for (let i = 0; i < N; i++) h += `<path d="M${X(i).toFixed(1)} 7L${X(i + 1).toFixed(1)} 7L${X(i + 1, 1).toFixed(1)} 25a10.300 8.500 0 0 1-20.600 0z" fill="${C[i % 2]}"/>`;
    return `<path d="M20 24V38Q100 45 180 38V24z" fill="#06344a" opacity=".22"/>${h}<path d="M${X(N - 1).toFixed(1)} 7H${X(N).toFixed(1)}L${X(N, 1).toFixed(1)} 25a10.300 8.500 0 0 1-20.600 0z" fill="#0c4a4a" opacity=".18"/><path d="M${(X(0) - 3).toFixed(1)} 8.500Q100 3.500 ${(X(N) + 3).toFixed(1)} 8.500" stroke="#8d6a41" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${(X(0) - 2).toFixed(1)} 7.300Q100 2.300 ${(X(N) + 2).toFixed(1)} 7.300" stroke="#dcbd8d" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  };
  /* comptoir : deux planches usées par l'eau, une étoile de mer, un bénitier plein de bulles */
  const comptoir = () =>
    `<path d="M10 82C60 80 140 80 190 82L188 109C140 111 60 111 12 109z" fill="#b8966a"/><path d="M11 95.500C60 97.500 140 93.500 189 95.800L188 109C140 111 60 111 12 109z" fill="#a17c50"/><path d="M10.500 95.500C60 97.500 140 93.500 189.500 95.800" stroke="#73532f" stroke-width="1.300" fill="none"/><path d="M22 88c10 .8 18-.6 30 .2M70 87.500c14 .8 22-.5 36 .1M128 88.400c12-.8 24 .6 46 0M26 102.500c14-.8 24 .6 40 0M84 103.500c10 .5 24-.6 34 0M134 102c14 .7 26-.6 42 0" stroke="#7d5b34" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".7"/><g fill="#6b4c2a"><circle cx="17.500" cy="88.500" r="1.100"/><circle cx="182.500" cy="88.500" r="1.100"/><circle cx="18" cy="102.500" r="1.100"/><circle cx="182" cy="102.500" r="1.100"/></g>` +
    `<path d="M4 76.500C60 73.500 140 73.500 196 76.500L194.500 83C140 80.500 60 80.500 5.500 83z" fill="#dcbf92"/><path d="M4.800 80.300C60 77.500 140 77.500 195.200 80.300L194.500 83C140 80.500 60 80.500 5.500 83z" fill="#a07a4c"/><path d="M14 77.200c30-1.300 50-1.600 70-1.600M118 75.800c22 .1 40 .7 60 1.600" stroke="#f3e2c1" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  const benitier = `<g transform="translate(164 77)"><ellipse cx="0" cy="1.200" rx="16" ry="2.200" fill="#5c3f20" opacity=".35"/><path d="M-14 -13C-9 -16.500 9 -16.500 14 -13L12 -10H-12z" fill="#8a4a40"/>${bulle(-6.5, -15, 4.6)}${bulle(5.5, -15.5, 5.2)}${bulle(-0.6, -19.5, 4.4)}${bulle(-0.8, -13.4, 4.2)}<path d="M-15.500 -13.500c2.400 2.300 4 .6 6 2.300 2-1.700 3.900 1 6-.4 2.300 1.700 4.700 1.700 7 0 2.100 1.400 4-1.300 6 .4 2-1.800 3.600 0 6-2.300C15.500 -4 9.500 1 0 1s-15.500-5-15.500-14.500z" fill="#fbe0d0"/><path d="M15.500 -13.500C15.500 -4 9.500 1 0 1c5.600-2.800 8.700-7 9.700-12.200 2-1.800 3.400 0 5.800-2.300z" fill="#dba58c" opacity=".7"/><path d="M-9 -11c1 5 3.600 9 7 11.400M-3 -11.400c.4 4.800 1.400 8.800 3 12M4 -11.500c-.4 5-1.600 9-3.300 12" stroke="#c98a70" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
  const scene = (devant = "") => {
    const crabe = CJV.crabe().replace("<svg ", '<svg x="50" y="30" width="100" height="55" ');
    return `<svg viewBox="0 0 200 118" aria-hidden="true" class="jdet"><defs><radialGradient id="jdeo${++nb}"><stop offset="0" stop-color="#0a2434" stop-opacity=".4"/><stop offset="1" stop-color="#0a2434" stop-opacity="0"/></radialGradient></defs><ellipse cx="100" cy="109" rx="100" ry="8" fill="url(#jdeo${nb})"/>${poteau(16)}${poteau(184)}${crabe}${auvent()}${comptoir()}${benitier}${devant}</svg>`;
  };
  /* bandeau en haut de l'inventaire ; vente : on est en train de vendre */
  const etal = (vente) =>
    `<div class="bqc jdma jg-lagon${vente ? " jdvt" : ""}" data-a="jdve" data-v="${vente ? 0 : 1}" role="button" tabindex="0"><span class="jdms">${scene()}</span><span class="jdmt"><b>${T("Le crabe marchand")}</b><small>${T(vente ? "Touche ce que tu veux lui vendre." : "Une plante en trop ? Il te la rachète.")}</small><span class="bqp">${T(vente ? "J’ai fini" : "Vendre")}</span></span></div>`;
  /* ---------- le comptoir ---------- */
  const defile = () => $1("#jdsh .bqg");
  const montrer = (v) => {
    const g = defile(), y = g ? g.scrollTop : 0, x = g ? g.scrollLeft : 0;
    J.rangees(v);
    const h = defile();
    h && ((h.scrollTop = y), (h.scrollLeft = x));
    v && !calme() && saluer($1("#jdsh .jdma"));
  };
  const saluer = (o) => {
    const c = o && $1(".vcr", o);
    c && (c.classList.remove("salue"), void c.getBoundingClientRect(), c.classList.add("salue"));
  };
  const lePlant = (x) => (x.su ? CJV.graine("-58 -140 116 146") : J.artP(x.e, J.palette(x)));
  const fermer = () => {
    const o = $1("#jdcp");
    o && o.remove();
  };
  function proposer(c) {
    const s = J.lire(), x = s.r.find((y) => J.cleP(y) === c), p = $1("#jdsh .jdpan");
    if (!x || !p) return;
    fermer();
    const o = J.offre(x), sp = J.ES[x.e], nom = T(J.nomP(x));
    const dit = x.su ? T("Personne ne sait ce qu’elle cache, pas même le crabe.") : x.gt ? T("C’est un cadeau de la tortue : le crabe en donne un quart de son prix.") : x.c ? T("Pour cette couleur rare, le crabe te rend tout son prix.") : T("Le crabe t’en offre la moitié de son prix.");
    const perd = x.n ? " " + T(x.n > 1 ? "Les {n} composts déjà versés partiront avec elle." : "Le compost déjà versé partira avec elle.", { n: x.n }) : "";
    const reprendre = x.su ? "" : `<p class="jdcr">${T(x.c ? "La boutique garde sa graine pour {n} bulles, sans cette couleur." : "La boutique garde sa graine pour {n} bulles.", { n: sp.p })}</p>`;
    p.insertAdjacentHTML(
      "beforeend",
      `<div class="jdcp" id="jdcp" role="dialog" aria-modal="true" aria-labelledby="jdcn"><i class="jdcf" data-a="jdvx"></i><div class="jdcc"><div class="jdcs"><div class="jdce">${scene()}<span class="jdcl">${lePlant(x)}</span></div></div>` +
        `<div class="jdct"><h2 id="jdcn">${nom}</h2><p>${dit}${perd}</p>${reprendre}` +
        `<div class="jdcb"><button class="aqady" data-a="jdvo" data-v="b"><span>${T("Vendre")}</span><b>+${o.b} <i class="aqadb" aria-hidden="true"></i></b></button><button class="aqady jdco" data-a="jdvo" data-v="c"><span>${T("Au compost")}</span><b>+${o.c} ${COQUILLE(1)}</b></button></div>` +
        `<button class="jdcg" data-a="jdvx">${T("La garder")}</button></div></div></div>`,
    );
    const d = $1("#jdcp");
    d.dataset.c = c;
    d.addEventListener("keydown", (e) => "Escape" === e.key && (e.preventDefault(), e.stopPropagation(), fermer()));
    $1(".jdcg", d).focus({ preventScroll: !0 });
    son(330, 0.06);
  }
  /* c'est fait tout de suite ; la suite n'est que du spectacle */
  async function conclure(q) {
    const d = $1("#jdcp:not([data-fini])");
    if (!d) return;
    const r = J.ceder(d.dataset.c, q);
    if (!r) return fermer(), montrer(1);
    d.dataset.fini = 1;
    COINJ.barre();
    const l = $1(".jdcl", d), S = l.getBoundingClientRect(), but = q === "b" ? [S.width * 0.9, -S.height * 0.12] : [0, S.height * 0.3];
    pulse([10, 20, 15]);
    calme() || l.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${but[0] * 0.5}px,${but[1] - 22}px) scale(.7)`, opacity: 1, offset: 0.55 }, { transform: `translate(${but[0]}px,${but[1]}px) scale(.12)`, opacity: 0 }], { duration: q === "b" ? 520 : 420, easing: "ease-in-out", fill: "forwards" });
    q === "b" ? saluer(d) : son(196, 0.12);
    await attends(q === "b" ? 480 : 420);
    if (q === "b") {
      son(660, 0.12);
      setTimeout(() => son(988, 0.2), 90);
      const h = $1("#jdsh .bqsol"), c = h && h.getBoundingClientRect();
      if (c && !calme())
        for (let i = 0; i < 6; i++) {
          const b = document.createElement("i"), x = S.right + S.width * 0.9, y = S.bottom - 24;
          b.className = "cjv jdcv";
          document.body.appendChild(b);
          b.animate([{ transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x + (i % 2 ? 24 : -24)}px,${y - 70 - i * 6}px) scale(1.1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${c.left + c.width - 28}px,${c.top + c.height / 2 - 8}px) scale(.7)`, opacity: 0.7 }], { duration: 720 + i * 70, delay: i * 45, easing: "ease-in-out", fill: "backwards" }).onfinish = () => b.remove();
        }
      await attends(620);
    } else son(392, 0.18), await attends(260);
    if (!d.isConnected) return;
    fermer();
    typeof chip === "function" && chip();
    montrer(1);
    msg(q === "b" ? "+" + r.n + " 🫧" : T(r.n > 1 ? "+{n} composts" : "+{n} compost", { n: r.n }));
  }
  setTimeout(() => Object.assign(act, { jdve: (v) => montrer(+v), jdvp: proposer, jdvx: fermer, jdvo: conclure }), 0);
  return { etal };
})();
