/* « Range tes jeux » (v2222, maquette validée le 30 déc. 2026) : le bouton Ranger, à côté de « Catégories », ouvre les vraies cartes de la page
   Jeux en petit. On maintient une carte et on la glisse ; l'œil la cache ou la montre. Les catégories et les jeux se rangent chacun de leur
   côté, comme sur la page. Gardé tout de suite (g:ord, g:hide) ; la page Jeux est redessinée une seule fois, en fermant.
   Une carte se lève après TENIR ms sans bouger, ou dès qu'on la tire de côté : glisser vers le haut ou le bas fait défiler. */
(() => {
  const TENIR = 190,
    OEIL = '<path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
    BARRE = '<path d="M3 3l18 18M10.6 6.2A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3.2 3.6M6.4 8.4C4.4 10 3 12 3 12s4 6 9 6a9 9 0 0 0 3.5-.7"/>',
    boite = () => $("#gordo"),
    caches = () => [].concat(st.get("g:hide", []) || []),
    nom = (id, c) => (c ? PJ.CATS[id].n : PJ.nom(id));
  let change = false,
    P = null; // la carte tenue

  const oeil = (id, c, h) =>
    `<button class="rgo" data-a="gHide" data-v="${id}" aria-pressed="${h}" aria-label="${h ? "Afficher" : "Masquer"} ${esc(nom(id, c))}"><svg viewBox="0 0 24 24" aria-hidden="true">${h ? BARRE : OEIL}</svg></button>`;
  const carte = (id, c, H, fixe) => {
    const g = PJ.jeu(id),
      h = H.includes(id);
    return `<li class="rgc fj-${PJ.fiche(id, c)}${c ? " pile" : ""}${h ? " off" : ""}" data-id="${id}" style="--a:${g.a};--b:${g.b}"${fixe ? "" : ' tabindex="0"'}><b>${esc(nom(id, c))}</b>${oeil(id, c, h)}</li>`;
  };
  function dessiner() {
    const b = boite();
    if (!b) return;
    const H = caches(),
      L = gOrd(GD.filter((e) => !e.soon && PJ.place(e.id) && !gHid0(e.id))).map((e) => e.id),
      bloc = (t, L, c, fixe) => (L.length ? `<h3>${t}</h3><ol class="rgg"${fixe ? "" : ' data-g="1"'}>${L.map((id) => carte(id, c, H, fixe)).join("")}</ol>` : ""),
      /* cachés avant d'être rangés dans une catégorie : sans cette liste, on ne pourrait plus les revoir */
      D = [...new Set(Object.keys(PJ.CATS).flatMap((c) => PJ.CATS[c].L() || []))].filter((id) => "canal" !== id && H.includes(id) && PJ.jeu(id) && !gHid0(id));
    b.querySelector(".rgl").innerHTML =
      bloc("Catégories", L.filter((id) => PJ.CATS[id]), 1) + bloc("Autres jeux", L.filter((id) => !PJ.CATS[id]), 0) + bloc("Cachés dans une catégorie", D, 0, 1);
  }
  const garder = () => {
    change = true;
    st.set("g:ord", [...boite().querySelectorAll(".rgg[data-g] .rgc")].map((l) => l.dataset.id));
  };

  /* ---------- déplacer ---------- */
  /* fait passer li devant ou derrière x ; les cartes qui se poussent glissent vers leur nouvelle place */
  function placer(li, x) {
    const G = li.parentNode,
      L = [...G.children],
      av = new Map(L.map((e) => [e, [e.offsetLeft, e.offsetTop]]));
    G.insertBefore(li, L.indexOf(li) < L.indexOf(x) ? x.nextSibling : x);
    if (PJ.calme()) return;
    L.forEach((e) => {
      const [l, t] = av.get(e),
        dx = l - e.offsetLeft,
        dy = t - e.offsetTop;
      if (e !== li && (dx || dy)) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 190, easing: "cubic-bezier(.3,.1,.3,1)" });
    });
  }
  function viser() {
    const G = P.li.parentNode,
      r = G.getBoundingClientRect(),
      x = P.x - r.left,
      y = P.y - r.top;
    let m = 1e9,
      c = null;
    for (const e of G.children) {
      const d = Math.hypot(e.offsetLeft + e.offsetWidth / 2 - x, e.offsetTop + e.offsetHeight / 2 - y);
      d < m && ((m = d), (c = e));
    }
    c && c !== P.li && (placer(P.li, c), sfx(440, 0.03));
  }
  const suivre = () => (P.v.style.translate = `${P.x - P.x0}px ${P.y - P.y0}px`);
  function lever() {
    clearTimeout(P.t);
    const { li } = P,
      r = li.getBoundingClientRect(),
      v = li.cloneNode(true);
    v.classList.add("leve");
    v.removeAttribute("tabindex");
    v.setAttribute("aria-hidden", "true");
    v.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    boite().append(v);
    li.classList.add("trou");
    P.v = v;
    P.x0 = P.x;
    P.y0 = P.y;
    vib(12);
    /* près du haut ou du bas : la liste défile toute seule */
    const l = boite().querySelector(".rgl"),
      pas = () => {
        if (!P || P.v !== v) return;
        const b = l.getBoundingClientRect(),
          h = b.top + 56 - P.y,
          d = P.y - (b.bottom - 76),
          k = h > 0 && P.y < P.y0 - 8 ? -Math.min(h, 56) : d > 0 && P.y > P.y0 + 8 ? Math.min(d, 56) : 0;
        if (k) {
          const s = l.scrollTop;
          l.scrollTop += k * 0.22;
          s !== l.scrollTop && viser();
        }
        requestAnimationFrame(pas);
      };
    requestAnimationFrame(pas);
  }
  function poser() {
    if (!P) return;
    clearTimeout(P.t);
    const { li, v } = P;
    P = null;
    if (!v) return;
    garder();
    const fin = () => {
        v.remove();
        li.classList.remove("trou");
      },
      a = v.getBoundingClientRect(),
      b = li.getBoundingClientRect();
    if (PJ.calme() || !b.width) return fin();
    const [x, y] = (v.style.translate || "0px 0px").split(" ").map(parseFloat);
    v.classList.add("pose");
    v.animate([{ translate: `${x}px ${y}px` }, { translate: `${x + b.left + b.width / 2 - a.left - a.width / 2}px ${y + b.top + b.height / 2 - a.top - a.height / 2}px` }], {
      duration: 170,
      easing: "cubic-bezier(.3,.1,.3,1)",
      fill: "forwards",
    }).onfinish = fin;
    setTimeout(fin, 400);
  }
  function ecouter(b) {
    b.addEventListener("pointerdown", (e) => {
      const li = e.target.closest(".rgg[data-g] .rgc");
      if (P || !li || e.target.closest("button") || e.button) return;
      P = { li, id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
      P.t = setTimeout(() => P && !P.v && lever(), "mouse" === e.pointerType ? 0 : TENIR);
    });
    addEventListener("pointermove", b.bouge = (e) => {
      if (!P || e.pointerId !== P.id) return;
      P.x = e.clientX;
      P.y = e.clientY;
      if (!P.v) {
        const dx = Math.abs(P.x - P.sx),
          dy = Math.abs(P.y - P.sy);
        if (dx > 8 && dx > dy * 1.4) lever();
        else if (dy > 8) return clearTimeout(P.t), void (P = null);
        else return;
      }
      suivre();
      viser();
    });
    addEventListener("pointerup", (b.lache = (e) => P && e.pointerId === P.id && poser()));
    addEventListener("pointercancel", b.lache);
    /* carte levée : le doigt la déplace, la liste ne défile plus */
    b.addEventListener("touchmove", (e) => P && P.v && e.cancelable && e.preventDefault(), { passive: false });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.addEventListener("keydown", (e) => {
      const li = e.target,
        k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!k || !li.matches || !li.matches(".rgg[data-g] .rgc")) return;
      e.preventDefault();
      const x = k < 0 ? li.previousElementSibling : li.nextElementSibling;
      x && (placer(li, x), garder(), li.focus());
    });
  }

  /* ---------- la fenêtre ---------- */
  function fermer() {
    const b = boite();
    if (!b) return;
    P && (clearTimeout(P.t), (P = null));
    removeEventListener("pointermove", b.bouge);
    removeEventListener("pointerup", b.lache);
    removeEventListener("pointercancel", b.lache);
    b.remove();
    document.documentElement.classList.remove("rgouv");
    if (change && null === cur && document.querySelector("#app .zjr")) {
      const y = scrollY;
      home();
      scrollTo({ top: y, behavior: "instant" });
    }
    change = false;
    const r = $("#app .rgb");
    r && r.focus({ preventScroll: true });
  }
  setTimeout(() =>
    Object.assign(act, {
      gOrd: () => {
        fermer();
        const b = document.createElement("div");
        b.className = "sfr rgj";
        b.id = "gordo";
        b.setAttribute("role", "dialog");
        b.setAttribute("aria-modal", "true");
        b.setAttribute("aria-label", "Range tes jeux");
        b.innerHTML =
          '<div class="rgp"><span><b>Range tes jeux</b><small>Maintiens une carte, puis glisse-la.</small><small>L’œil la cache ou la montre.</small></span><button class="rgb" data-a="gOrdX">Terminé</button></div><div class="rgl"></div><button class="rgr" data-a="gOrdR">Remettre l’ordre d’origine</button>';
        document.body.append(b);
        document.documentElement.classList.add("rgouv");
        ecouter(b);
        dessiner();
      },
      gHide: (id) => {
        const H = caches(),
          i = H.indexOf(id),
          b = boite();
        i < 0 ? H.push(id) : H.splice(i, 1);
        st.set("g:hide", H);
        change = true;
        if (!b) return;
        const li = b.querySelector(`.rgc[data-id="${id}"]`),
          o = li && li.querySelector(".rgo");
        if (!o) return;
        li.classList.toggle("off", i < 0);
        o.outerHTML = oeil(id, li.classList.contains("pile"), i < 0);
        li.querySelector(".rgo").focus({ preventScroll: true });
      },
      gOrdR: () => {
        st.set("g:ord", []);
        change = true;
        dessiner();
        const l = $("#gordo .rgl");
        l && (l.scrollTop = 0);
      },
      gOrdX: fermer,
    }),
  );
})();
