/* Affichages de la page Jeux (v2222, variantes choisies par Sylvain le 30 déc. 2026) : le petit bouton mauve à côté de Ranger ouvre le choix, les cartes
   changent tout de suite, sans que la page bouge. Gardé sur l'appareil seulement (pj:vue : un téléphone et une tablette n'ont pas le même besoin). Les tuiles sont
   les mêmes partout (page-jeux.js) : chaque affichage n'est qu'une classe v-… et du style (affichages-jeux.css). */
(() => {
  const C = ["#9a86e8", "#5fb7a6", "#58a9d6", "#e0a35a", "#cc5f76", "#62c48f", "#e86fc0", "#6f8fe6"];
  const r = (x, y, l, h, c, q = 3) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${q}" fill="${C[c % 8]}" stroke="#20142c" stroke-width="1.4"/>`,
    t = (x, y, l, c = "#fff") => `<rect x="${x}" y="${y}" width="${l}" height="2.6" rx="1.3" fill="${c}"/>`,
    grille = (n, m, f) => Array.from({ length: n * m }, (_, i) => f(i % n, (i / n) | 0, i)).join("");
  /* petits dessins 72 x 52 */
  /* de la plus grande carte à la plus petite, puis tous les jeux ; g1 par défaut */
  const V = {
    g1: ["Piles", grille(2, 2, (x, y, i) => `<rect x="${8 + x * 31}" y="${3 + y * 25}" width="20" height="8" rx="3" fill="#fff" opacity=".75"/>` + r(4 + x * 33, 6 + y * 25, 30, 19, i, 5) + t(8 + x * 33, 18 + y * 25, 11))],
    g3: ["Panorama", grille(1, 3, (x, y, i) => r(4, 3 + y * 16.5, 63, 13.5, i, 5) + t(9, 8.5 + y * 16.5, 18))],
    t3: ["Trio", grille(3, 2, (x, y, i) => r(4 + x * 22, 3 + y * 24, 19.5, 21, i, 5) + `<path d="M${4.7 + x * 22} ${17 + y * 24}h18.100v3q0 3.300 -3.300 3.300h-11.500q-3.300 0 -3.300 -3.300z" fill="#2b2350"/>` + t(7 + x * 22, 19 + y * 24, 9))],
    p2: ["Vignettes", grille(4, 2, (x, y, i) => r(4 + x * 16.4, 3 + y * 25, 14, 16, i, 4) + t(6 + x * 16.4, 21.5 + y * 25, 10, "#d6e4ff"))],
    p1: ["Icônes", grille(5, 3, (x, y, i) => r(4 + x * 13.2, 2 + y * 17, 10.4, 10.4, i, 3) + t(5.5 + x * 13.2, 14 + y * 17, 7.5, "#d6e4ff"))],
    az: ["De A à Z", ["A", "B", "C"].map((l, y) => `<text x="7" y="${14.5 + y * 16.5}" font-family="Fraunces,Georgia,serif" font-weight="700" font-size="12.500" fill="#ffe39a">${l}</text>` + r(20, 3 + y * 16.5, 22, 13, y + 1, 4) + r(45, 3 + y * 16.5, 22, 13, y + 4, 4)).join("")],
  };
  const ICO = {
    g: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    p: grille(3, 3, (x, y) => `<rect x="${3 + x * 6.6}" y="${3 + y * 6.6}" width="4.900" height="4.900" rx="1.400"/>`),
    t: grille(3, 2, (x, y) => `<rect x="${2.5 + x * 6.8}" y="${4 + y * 9}" width="5.400" height="7.400" rx="1.600"/>`),
    a: [3.5, 10, 16.5].map((y) => `<rect x="3" y="${y}" width="5" height="5" rx="1.500"/><rect x="10" y="${y}" width="11" height="5" rx="1.500"/>`).join(""),
  };
  const choix = (k, v) => `<button class="vuc" data-a="pjVueOk" data-v="${k}" aria-pressed="${k === v}"><svg viewBox="0 0 72 52" aria-hidden="true">${V[k][1]}</svg><span>${V[k][0]}</span></button>`;
  /* la page ne bouge jamais, ni à l'ouverture ni au changement (« le fait que ça remonte tout fait un peu mal à la tête », 30 déc. 2026) :
     le choix se pose juste au-dessus du titre, où il ne cache aucun jeu, ou au bas de l'écran si le titre est déjà en haut */
  const poser = (e) => {
    const p = e.firstChild,
      h = $("#app .gcs"),
      b = $("#app .vub");
    if (!h || !b) return;
    const t = h.getBoundingClientRect(),
      m = b.getBoundingClientRect(),
      l = document.documentElement.clientWidth,
      d = Math.max(10, l - t.right),
      sur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-area-inset-top")) || 0;
    p.style.right = l > 560 ? d + "px" : "";
    if (Math.min(t.top, m.top) - p.offsetHeight - 14 < sur + 8) return;
    e.classList.add("dessus");
    p.style.bottom = e.clientHeight - Math.min(t.top, m.top) + 12 + "px";
    p.style.setProperty("--fl", p.getBoundingClientRect().right - (m.left + m.right) / 2 + "px");
  };
  /* seules les cartes changent, à la même hauteur ; la cale garde la place quand le nouvel affichage est plus court */
  const changer = () => {
    const g = $("#gcmark"),
      y = scrollY;
    if (!g) return home();
    while (g.nextSibling) g.nextSibling.remove();
    g.insertAdjacentHTML("afterend", PJ.corps(PJ.liste()) + `<i class="vucale" style="height:${innerHeight}px"></i>`);
    PJ.placer();
    const c = $("#app .vucale");
    c.style.height = Math.max(0, y + 2 * innerHeight - document.documentElement.scrollHeight) + "px";
    scrollTo({ top: y, behavior: "instant" });
  };
  const doux = (f) => {
    if (!document.startViewTransition || document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches) return f();
    const h = document.documentElement;
    h.classList.add("vufondu");
    const v = document.startViewTransition(f);
    v.ready.catch(() => {});
    v.finished.catch(() => {}).then(() => document.startViewTransition && !h.matches(":active-view-transition") && h.classList.remove("vufondu"));
  };
  window.AFFICHAGES = {
    bouton: (v) => `<button class="vub" data-a="pjVue" aria-label="Changer l’affichage des jeux"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[v[0]]}</svg></button>`,
  };
  const fermer = () => {
    const e = $("#vuf");
    if (!e) return;
    e.remove();
    const b = $("#app .vub");
    b && b.focus({ preventScroll: !0 });
  };
  setTimeout(() =>
    Object.assign(act, {
      pjVue: () => {
        fermer();
        const v = PJ.affichage(),
          e = document.createElement("div");
        e.id = "vuf";
        e.className = "sfr vuf";
        e.setAttribute("role", "dialog");
        e.setAttribute("aria-modal", "true");
        e.setAttribute("aria-label", "Affichage des jeux");
        e.innerHTML = `<div class="vup"><div class="vut"><b>Affichage</b><button class="rgb" data-a="pjVueX">Terminé</button></div><div class="vug" role="group" aria-label="Affichage">${Object.keys(V).map((k) => choix(k, v)).join("")}</div></div>`;
        e.addEventListener("click", (x) => x.target === e && fermer());
        document.body.append(e);
        poser(e);
      },
      pjVueOk: (k) => {
        if (!V[k]) return;
        if (k === PJ.affichage()) return;
        st.set("pj:vue", k);
        PJ.ouv = "";
        doux(() => {
          changer();
          document.querySelectorAll("#vuf .vuc").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k));
        });
        try {
          sfx(560, 0.05);
        } catch (e) {}
      },
      pjVueX: fermer,
    }),
  );

  /* favori par un appui long, dans tous les affichages (les petits n'ont pas de place pour l'étoile) */
  let P = null,
    muet = 0;
  const lacher = () => P && (clearTimeout(P.t), (P = null));
  document.addEventListener(
    "pointerdown",
    (e) => {
      lacher();
      const b = e.target.closest && e.target.closest("#app .grid .tile"),
        f = b && b.parentNode.querySelector('.fl[data-a="fav"]');
      if (!f || e.button) return;
      P = { x: e.clientX, y: e.clientY };
      P.t = setTimeout(() => {
        P = null;
        muet = Date.now() + 700;
        const id = f.dataset.v,
          mis = !favs().includes(id);
        vib(15);
        act.fav(id);
        gToast(mis ? `${PJ.nom(id)} est dans tes favoris.` : `${PJ.nom(id)} n’est plus dans tes favoris.`);
      }, 480);
    },
    { passive: !0 },
  );
  document.addEventListener("pointermove", (e) => P && Math.hypot(e.clientX - P.x, e.clientY - P.y) > 10 && lacher(), { passive: !0 });
  ["pointerup", "pointercancel"].forEach((n) => document.addEventListener(n, lacher, { passive: !0 }));
  addEventListener("scroll", lacher, { passive: !0 });
  document.addEventListener("click", (e) => Date.now() < muet && e.target.closest && e.target.closest("#app") && (e.preventDefault(), e.stopImmediatePropagation()), !0);
  document.addEventListener("contextmenu", (e) => e.target.closest && e.target.closest("#app .grid .tile") && e.preventDefault());
})();
