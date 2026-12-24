// Barre de navigation « la vague » (choix de Naka, 24 déc. 2026) : l'eau du récif en bas de l'écran, avec une crête sous
// l'onglet ouvert. La vague est un seul dessin, deux fois plus large que l'écran, crête au milieu : changer d'onglet le fait
// glisser (transform et transition CSS), le code ne calcule que la position d'arrivée. Styles : barre-vague.css.
// La classe « plage » reste : la mise en page de barre-plage.css (hauteur, onglets, bulle de notification) sert toujours.
(() => {
  const n = document.getElementById("nav");
  if (!n || n.querySelector(".nvv")) return;
  n.classList.add("plage", "vague");
  const n1 = (x) => +x.toFixed(1),
    H = 134, // hauteur du dessin ; la ligne d'eau est à 60
    Y0 = 60;
  let M = 0; // milieu du dessin = la crête

  /* ---------- la vague ---------- */
  const dessin = (L) => {
    const X = L / 2;
    let gr = 12;
    const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647,
      G = (x) => Math.exp(-(((x - X) / 36) ** 2)),
      creux = (x, c) => 5 * Math.exp(-(((x - X - c) / 18) ** 2)),
      f = (x, k) => Y0 + 2.4 * Math.sin(x / 19 + k) + 1.5 * Math.sin(x / 8.5 + 2 * k) - 33 * G(x) + creux(x, 52) + creux(x, -52),
      T = (k, dy, h = 1) => {
        let s = "";
        for (let x = -6; x <= L + 6; x += Math.abs(x - X) < 110 ? 4 : 7) s += (s ? "L" : "M") + n1(x) + " " + n1(Y0 + (f(x, k) - Y0) * h + dy);
        return s;
      };
    let om = "",
      mo = "",
      go = "",
      re = "";
    for (let x = X - 100; x < X + 100; x += 3.6) {
      const y = f(x, 0),
        u = Math.max(0, G(x + 4) - 0.1 + 0.1 * Math.sin(x / 9)),
        k = al(),
        r = 1 + 5.4 * u * (0.35 + 0.65 * al());
      if (u > 0.1) {
        om += `<circle cx="${n1(x + 1.5)}" cy="${n1(y + r * 0.5 + 3)}" r="${n1(r * 1.1)}"/>`;
        mo += `<circle cx="${n1(x)}" cy="${n1(y + r * 0.2)}" r="${n1(r)}"/>`;
      }
      if (u > 0.5 && k > 0.55) go += `<circle cx="${n1(x - 8 + 16 * al())}" cy="${n1(y - r - 9 * al() - 2)}" r="${n1(0.8 + 1.3 * al())}"/>`;
    }
    for (let x = 4; x < L; x += 9.5) if (al() > 0.62) re += `<ellipse cx="${n1(x)}" cy="${n1(f(x, 0) + 11 + 26 * al())}" rx="${n1(2 + 6 * al())}" ry="1.2"/>`;
    /* trois couches : l'eau du fond, celle du milieu, puis la vague devant (la houle les déplace séparément) */
    const svg = (k, c) => `<div class="nvw ${k}"><svg width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" aria-hidden="true">${c}</svg></div>`;
    return (
      svg("w1", `<path class="nvva" d="${T(2.1, -9, 0.9)}V${H}H-6Z"/><path d="${T(2.1, -9, 0.9)}" fill="none" stroke="#fff" stroke-width="1.8" opacity=".7"/>`) +
      svg("w2", `<path class="nvvb" d="${T(4, -3, 0.96)}V${H}H-6Z"/>`) +
      svg(
        "w3",
        `<defs><linearGradient id="nvvg" x1="0" y1="24" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0"/><stop offset=".28"/><stop offset=".7"/><stop offset="1"/></linearGradient></defs><path d="${T(0, 0)}V${H}H-6Z" fill="url(#nvvg)"/><path d="${T(0, 10)}" fill="none" stroke="#fff" stroke-width="8" opacity=".16"/><g fill="#fff" opacity=".4">${re}</g><g class="nvvo">${om}</g><path class="nvvl" d="${T(0, 1)}" fill="none" stroke-width="3" stroke-linejoin="round"/><g class="nvvm">${mo}${go}</g>`,
      )
    );
  };
  const eau = document.createElement("div");
  eau.className = "nvv";
  eau.setAttribute("aria-hidden", "true");
  eau.innerHTML = "<div></div>";
  n.insertBefore(eau, n.firstChild);
  const bande = eau.firstChild;

  /* ---------- la crête va sous l'onglet ouvert ---------- */
  let vu = -1;
  const placer = () => {
    if (n.hidden) return;
    const W = n.clientWidth || innerWidth,
      L = 2 * Math.ceil(W / 100) * 100 + 200;
    if (L !== M * 2) {
      M = L / 2;
      bande.innerHTML = dessin(L);
      bande.style.width = L + "px";
      vu = -1;
    }
    const b = n.querySelector(":scope > button.on") || n.querySelector(':scope > button[data-v="games"]'),
      x = Math.round(b.offsetLeft + b.offsetWidth / 2 - M);
    if (x === vu) return;
    /* première pose, écran tourné ou barre qui revient : sans glisser */
    const net = vu === -1;
    vu = x;
    net && (bande.style.transition = "none");
    bande.style.transform = `translate3d(${x}px,0,0)`;
    net && (void bande.offsetWidth, (bande.style.transition = ""));
  };

  /* ---------- la houle (demande de Naka, 24 déc. : « assez discret », « vraiment pas gourmand ») : 6,5 s de mouvement joué par
     le navigateur (transform sur les trois couches), puis 24 s sans rien qui bouge. Un seul minuteur, arrêté quand la barre
     n'est pas à l'écran ; rien en Mode calme, pendant une partie ni quand une fenêtre recouvre la barre. ---------- */
  const HOULE = 6500,
    REPOS = 24000;
  let min = 0;
  const plat = () => eau.classList.remove("houle"),
    libre = () => {
      if (n.hidden || document.hidden || playing || (window.APLD && APLD.calme())) return !1;
      const r = n.getBoundingClientRect(),
        e = document.elementFromPoint(r.left + r.width / 2, r.top + 34);
      return !!e && n.contains(e);
    },
    houle = () => {
      min = setTimeout(houle, HOULE + REPOS);
      if (eau.classList.contains("houle")) plat(), void eau.offsetWidth;
      libre() && eau.classList.add("houle");
    },
    veiller = () => {
      const oui = !n.hidden && !document.hidden;
      if (oui === !!min) return;
      clearTimeout(min);
      min = oui ? setTimeout(houle, 3000) : 0;
      oui || plat();
    };
  eau.addEventListener("animationend", (e) => e.target.classList.contains("w1") && plat());
  document.addEventListener("visibilitychange", veiller);

  let cache = n.hidden;
  new MutationObserver(() => {
    cache && !n.hidden && (vu = -1);
    cache = n.hidden;
    placer();
    veiller();
  }).observe(n, { attributes: !0, attributeFilter: ["class", "hidden"], subtree: !0 });
  let large = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === large) return; // le clavier ne change que la hauteur
    large = innerWidth;
    vu = -1;
    placer();
  });
  placer();
  veiller();

  /* ---------- icônes en autocollant : un contour clair dessous, pour se détacher de l'eau ---------- */
  n.querySelectorAll(":scope > button .ic svg").forEach((s) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "nvc");
    [...s.children].forEach((e) => {
      const c = e.cloneNode(!0),
        t = +(e.getAttribute("stroke-width") || 0),
        vide = e.getAttribute("fill") === "none" || ("path" === e.tagName && !e.getAttribute("fill"));
      c.removeAttribute("stroke-dasharray");
      c.setAttribute("fill", vide ? "none" : "#f4fbff");
      c.setAttribute("stroke", "#f4fbff");
      c.setAttribute("stroke-width", n1(t + 2.8));
      c.setAttribute("stroke-linejoin", "round");
      c.setAttribute("stroke-linecap", "round");
      g.appendChild(c);
    });
    s.insertBefore(g, s.firstChild);
  });
})();
