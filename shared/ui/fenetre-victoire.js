/* Fenêtre « Bien joué » en bulle (v1983, maquette C2 du canevas « Calmos – bouton Niveau suivant »).
   - win() (progression.js) : le plateau du jeu reste visible derrière, figé (VW.figer copie #app avant qu'il soit
     remplacé, toiles comprises), sous un voile ; la grande bulle contient le titre, les bulles gagnées, le texte et
     « Niveau suivant » (corail) ; « Salon » (ouvre le salon du jeu) et « Accueil » en galets de sable dessous.
   - Cherche et trouve et Solitaire (niveaux) : même bulle dans leur propre fenêtre.
   - Bouteille gagnée (cartes/sources.js) : petite bulle accrochée en haut à droite, de la couleur de la bouteille,
     étincelles pour les violettes et dorées (variante 5 « Bouteille rare »). */
(function () {
  const FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const SALON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10a4 4 0 0 1 4 4v3a3 3 0 0 1-5.4 1.8L14.5 15h-5l-1.1 1.8A3 3 0 0 1 3 15v-3a4 4 0 0 1 4-4z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r=".8" fill="currentColor"/><circle cx="17.8" cy="13.5" r=".8" fill="currentColor"/></svg>';
  const MAISON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/></svg>';
  const zeni = () =>
    typeof GUYSVG === "string" ? `<span class="vwz" aria-hidden="true"><svg viewBox="-29 -46 58 68">${ZJ.h(GUYSVG)}</svg></span>` : "";
  const deco = () =>
    `<span class="vwdc" aria-hidden="true">${[
      [6, 18, 16],
      [11, 13, 10],
      [91, 58, 18],
      [87, 64, 10],
      [8, 64, 12],
    ]
      .map(([x, y, d], i) => `<i style="left:${x}%;top:${y}%;width:${d}px;height:${d}px;--d:${-i * 1.3}s"></i>`)
      .join("")}</span>`;

  /* o : { gain, texte, extra, suivant: {a, v} | null, salon: {a, v}, accueil: true } */
  function contenu(o) {
    const at = (b) => (b ? `data-a="${b.a}"${b.v !== undefined ? ` data-v="${b.v}"` : ""}` : "");
    return `${deco()}<div class="vwbx"><section class="glass story vwb" role="dialog" aria-label="Niveau réussi">${zeni()}<h2>Bien joué !</h2><p class="big">${o.gain}</p>${o.extra || ""}<p class="vwt">${o.texte}</p>${
      o.suivant ? `<button class="nxb vwn" ${at(o.suivant)}><span>Niveau suivant</span><span class="nxi" aria-hidden="true">${FL}</span></button>` : ""
    }</section><div class="vwr">${o.salon ? `<button class="vwg" ${at(o.salon)}>${SALON}<span>Salon</span></button>` : ""}<button class="vwg" data-a="tab" data-v="games" aria-label="Retour à l’accueil des jeux">${MAISON}<span>Accueil</span></button></div></div>`;
  }
  // « +7 bulles » avec la vraie icône de bulle (icone-bulle.css)
  const gain = (txt) => (/^\+|: \+/.test(txt) ? txt.replace(/\+(\d+) bulle/, '<span class="cbub">🫧</span> +$1 bulle') : txt);

  /* Copie figée de l'écran du jeu (avant que win() remplace #app) : rien n'y est cliquable ni lu.
     v2045 : la copie doit rester au pixel près à la place du jeu. Elle porte donc aussi id="app" : les marges et toutes
     les règles « #app > … », « #app:has(> …) » s'y appliquent comme sur le vrai (getElementById et $("#app") rendent
     toujours le vrai, qui la contient). Les autres id sont retirés (sinon le jeu retrouverait la copie) et gardés dans
     data-fige pour les rares règles CSS qui visent un id (#m, #nng). Défilements et animations repris où ils en étaient. */
  function figer(app) {
    try {
      if (!app || !app.children.length) return null;
      const r = app.getBoundingClientRect(),
        c = document.createElement("div"),
        src0 = [...app.querySelectorAll("*")],
        rang = new Map(src0.map((e, i) => [e, i])),
        suite = [];
      c.className = "vwfd " + app.className;
      c.id = "app";
      c.setAttribute("aria-hidden", "true");
      c.setAttribute("inert", "");
      for (const ch of app.children) c.appendChild(ch.cloneNode(true));
      const dst0 = [...c.querySelectorAll("*")];
      src0.forEach((e, i) => {
        const x = e.scrollLeft,
          y = e.scrollTop;
        (x || y) && suite.push(() => ((dst0[i].scrollLeft = x), (dst0[i].scrollTop = y)));
      });
      const anim = new Map();
      app.getAnimations &&
        app.getAnimations({ subtree: true }).forEach((a) => {
          const t = a.effect && a.effect.target;
          a.animationName && rang.has(t) && anim.set(rang.get(t) + (a.effect.pseudoElement || "") + a.animationName, a.currentTime);
        });
      suite.push(() => {
        const r2 = new Map(dst0.map((e, i) => [e, i]));
        c.getAnimations &&
          c.getAnimations({ subtree: true }).forEach((a) => {
            const t = a.effect && a.effect.target;
            if (!a.animationName || !r2.has(t)) return;
            const k = r2.get(t) + (a.effect.pseudoElement || "") + a.animationName;
            anim.has(k) ? (a.currentTime = anim.get(k)) : a.effect.getComputedTiming().endTime < Infinity && a.finish();
          });
      });
      const src = app.querySelectorAll("canvas"),
        dst = c.querySelectorAll("canvas");
      src.forEach((s, i) => {
        const d = dst[i];
        if (!d) return;
        try {
          d.width = s.width;
          d.height = s.height;
          d.getContext("2d").drawImage(s, 0, 0);
        } catch (e) {}
      });
      c.querySelectorAll("canvas#snow").forEach((e) => e.remove()); // neige.js remet la vraie dans la page
      c.querySelectorAll("[id]").forEach((e) => e instanceof SVGElement || ((e.dataset.fige = e.id), e.removeAttribute("id")));
      c.querySelectorAll("[data-a]").forEach((e) => e.removeAttribute("data-a"));
      c.querySelectorAll("[aria-live],[role=status]").forEach((e) => (e.removeAttribute("aria-live"), e.removeAttribute("role")));
      c.querySelectorAll("audio,video,iframe,script").forEach((e) => e.remove());
      c.style.left = r.left + "px";
      c.style.width = r.width + "px";
      c.style.top = r.top + "px";
      c.style.height = r.height + "px";
      const cs = getComputedStyle(app);
      c.style.padding = cs.padding;
      c.style.setProperty("--apx", cs.getPropertyValue("--apx") || "18px");
      c.reprendre = () => suite.forEach((f) => f());
      return c;
    } catch (e) {
      return null;
    }
  }
  function poser(fd, bulles) {
    const v = document.querySelector("#app .vw");
    if (!v) return;
    if (fd) {
      const ch = fd.querySelector(".chip"),
        ic = ch && ch.querySelector(".cbub");
      // l'icône de bulle déjà posée reste en place : le compte change sans que la barre bouge
      ch && bulles && (ic ? ch.replaceChildren(ic, bulles.replace(/^🫧/, "")) : (ch.innerHTML = bulles));
      v.insertBefore(fd, v.firstChild);
      try {
        fd.reprendre();
      } catch (e) {}
    } else v.classList.add("vwsf");
  }

  /* Petite bulle de bouteille (variante 5) */
  const COUL = { p: "#cfe7ea", v: "#6fd39b", b: "#8cc1ff", m: "#c5a6ff", o: "#f3c862" };
  const NOMC = { p: "petite bouteille", v: "bouteille verte", b: "bouteille bleue", m: "bouteille violette", o: "bouteille dorée" };
  const ART = { p: "bouteille-cadeau-mer", v: "bouteille-verte-mer", b: "bouteille-bleue-mer", m: "bouteille-violette-mer", o: "bouteille-doree-mer" };
  function bouteille(sec, c) {
    if (!sec || sec.querySelector(".vwbt")) return !!sec;
    const k = COUL[c] ? c : "v",
      art = window.CTART && CTART[ART[k]],
      img = art ? `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(art)}" alt="">` : window.ctMiniBouteille ? ctMiniBouteille(k) : "",
      rare = k === "m" || k === "o";
    sec.insertAdjacentHTML(
      "beforeend",
      `<div class="vwbt${rare ? " vwbr" : ""}" style="--bt:${COUL[k]}" role="img" aria-label="Une ${NOMC[k]} a rejoint tes bouteilles"><span class="vwbb">${img}${rare ? '<i class="vwsp" aria-hidden="true"></i>' : ""}</span><b>+1 ${NOMC[k]}</b></div>`,
    );
    return true;
  }

  window.VW = { contenu, figer, poser, bouteille, gain };
})();
