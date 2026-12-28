/* Profil, « Mes histoires » : les livres sur leur étagère (v2196, « mieux les décorer pour que ça fasse moins IA »).
   Les couvertures sont les VRAIES scènes du jeu (page Histoire, cartes/img/_hs-<i>.webp), le titre imprimé dessus ; les objets
   posés autour sont ceux de l'aquarium (DECO). En cours = le ruban dépasse ; finie = une étoile pend au ruban et la tranche est
   dorée ; fermée = ficelée. Dessous, la guirlande : une étoile par chapitre. Zeni n'a pas de bras : deux mains rondes.
   HSLIVRE.petit(id, état 0-2, fermée) ; HSLIVRE.etagere([{id, t, e, f, k étapes, m en tout}]) = une étagère de trois livres au
   plus ; les objets occupent la place libre. Nouvelle histoire : une ligne dans LIV et son image. */
window.HSLIVRE = (() => {
  let n = 0;
  const p = (d, f, o) => `<path d="${d}" fill="${f}"${o ? ` opacity="${o}"` : ""}/>`,
    t = (d, c, w, o, x) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o ? ` opacity="${o}"` : ""}${x || ""}/>`,
    deco = (id, x, y, l, r) => {
      const D = "undefined" != typeof DECO && DECO.find((d) => d.id === id);
      return D ? `<g transform="translate(${x} ${y}) rotate(${r || 0})"><svg width="${l}" height="${l}" viewBox="${D.vb || "0 0 100 100"}" overflow="visible">${D.svg}</svg></g>` : "";
    };
  /* w h = taille ; d dos en toile, dd son ombre, b broderie ; r ruban ; y titre : hauteur des deux lignes, s taille */
  const LIV = {
    voyage: { i: "voyage", w: 78, h: 110, d: "#d99a62", dd: "#a96d42", b: "#fbe3b4", r: "#e98a5e", y: [90, 102], s: 11.5 },
    raccommode: { i: "monde", w: 76, h: 103, d: "#e58d80", dd: "#b35f5a", b: "#ffe6cf", r: "#f0b56a", y: [85, 95], s: 11 },
  };
  /* trois places par étagère : le coin gauche de chacune, et de combien le livre penche */
  const PLACES = [[9, -1.4], [98, 0.6], [186, -0.5]];

  const corde = (d, w) => t(d, "#7d5a36", w + 1.3) + t(d, "#d9b985", w) + t(d, "#f1dcb2", w * 0.45, ".9", ` stroke-dasharray="${w * 0.7} ${w * 0.9}"`);
  const ETO = "M0-7C1.5-4 2-2.6 2.6-2.2 4-2 6-2.1 7.2-1.4 6 .3 4 1.5 3.5 2.5 3.6 4 4.8 5.8 4.3 7.1 2.6 6.8 1.2 5.3 0 5.2-1.3 5.3-2.7 7-4.4 6.9-4.8 5.5-3.4 3.9-3.5 2.4-4.1 1.3-6.3 .2-7-1.5-5.7-2.3-3.8-1.9-2.6-2.3-1.9-3-1.3-5.8 0-7z";
  const etoile = (x, y, s, r = 8) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${p(ETO, "#f2b93f")}${p("M-.3-4.8C.6-3 .8-1.6 1.5-.9 0-.6-2.4-.2-4.3-.8-2.6-1.5-1.3-2-.3-4.8z", "#fbdd8f")}</g>`;
  /* le titre sur deux lignes à peu près égales */
  const lignes = (s) => {
    const m = s.split(" ");
    let k = 1,
      d = 1e9;
    for (let i = 1; i < m.length; i++) {
      const e = Math.abs(m.slice(0, i).join(" ").length - m.slice(i).join(" ").length);
      e < d && ((d = e), (k = i));
    }
    return m.length > 1 ? [m.slice(0, k).join(" "), m.slice(k).join(" ")] : ["", s];
  };

  /* taille du titre : mesurée avec la vraie police, pour tenir entre le dos et le bord (toutes les langues) */
  let cx = null;
  const taille = (L, max, place) => {
    try {
      cx = cx || document.createElement("canvas").getContext("2d");
      cx.font = "600 20px Fraunces, Georgia, serif";
      return Math.min(max, (place / Math.max(...L.map((l) => cx.measureText(l).width))) * 20);
    } catch (e) {
      return max * 0.75;
    }
  };

  /* un livre dessiné de 0 0 à w h ; titre vide = petit format */
  function corps(id, e, ferme, titre) {
    const o = LIV[id],
      { w, h } = o,
      m = !titre,
      c = "hsv" + ++n,
      cou = `M.8 1C${w * 0.3} .2 ${w * 0.7} .8 ${w - 2} .4 ${w - 0.4} .5 ${w} 1.3 ${w - 0.1} 2.4 ${w + 0.4} ${h * 0.4} ${w - 0.5} ${h * 0.7} ${w} ${h - 2} ${w - 0.1} ${h - 0.4} ${w - 0.8} ${h} ${w - 2} ${h - 0.1} ${w * 0.6} ${h + 0.3} ${w * 0.3} ${h - 0.5} .4 ${h}-.2 ${h * 0.6} .4 ${h * 0.3} .8 1z`;
    let s = p(`M5 3.4L${w + 4.6} 2.8C${w + 5.4} 3 ${w + 5.6} 3.6 ${w + 5.5} 4.6 ${w + 5.8} ${h * 0.4} ${w + 5} ${h * 0.8} ${w + 5.5} ${h + 0.4}L5 ${h + 0.7}z`, o.dd);
    s += p(`M5 4.6L${w + 3.8} 4.2C${w + 4.2} ${h * 0.5} ${w + 3.4} ${h * 0.8} ${w + 3.9} ${h - 1}L5 ${h - 0.6}z`, 2 === e ? "#e6b955" : "#efe0c2");
    m || (s += t(`M${w + 1.2} 6C${w + 1.5} ${h * 0.4} ${w + 0.8} ${h * 0.7} ${w + 1.3} ${h - 2}M${w + 2.2} 8C${w + 2.5} ${h * 0.3} ${w + 1.9} ${h * 0.5} ${w + 2.3} ${h * 0.66}M${w + 3} 12C${w + 3.1} ${h * 0.5} ${w + 2.7} ${h * 0.6} ${w + 3} ${h - 7}`, 2 === e ? "#b98a34" : "#c4aa7c", 0.45));
    s += `<clipPath id="${c}"><path d="${cou}"/></clipPath><g clip-path="url(#${c})"><image href="cartes/img/_hs-${o.i}.webp" x="${m ? 0 : 7}" y="-1" width="${m ? w + 1 : w - 6}" height="${h + 2}" preserveAspectRatio="xMidYMid slice"/>`;
    /* le dos en toile, qui déborde sur la couverture d'un bord irrégulier */
    const b = 11;
    s += p(`M0 0H${b}C${b - 0.7} ${h * 0.2} ${b + 0.5} ${h * 0.45} ${b - 0.2} ${h * 0.6} ${b + 0.6} ${h * 0.8} ${b - 0.3} ${h * 0.9} ${b + 0.2} ${h + 1}H0z`, o.d) + p(`M0 0H3.4C2.8 ${h * 0.4} 3.9 ${h * 0.7} 3 ${h + 1}H0z`, o.dd, ".6");
    if (!m) {
      /* trame de la toile, broderie cousue à la main, pli, bords usés */
      let q = "",
        z = "";
      for (let y = 2; y < h; y += 2.1) q += `M.5 ${y}H${b - 0.6}`;
      const g = (i) => Math.sin(i * 12.9 + w) * 0.55; /* la main qui coud : rien n'est tout à fait droit */
      for (let k = 7, i = 0, y; k < h - 5; k += 7.4 + g(i) * 0.8, i++) (y = k + g(i + 3)), (z += i % 2 ? `M6.4 ${y - 1.7}L8.2 ${y}L6.5 ${y + 1.8}L4.9 ${y + 0.1}z` : `M${5.2 + g(i)} ${y - 1.4}L7.9 ${y + 1.3 + g(i + 1)}M7.9 ${y - 1.3}L${5.1 + g(i + 2)} ${y + 1.4}`);
      s += t(q, o.dd, 0.35, ".45") + t(z, o.b, 0.75) + p(`M${b} 0H${b + 2.6}C${b + 1.7} ${h * 0.3} ${b + 2.9} ${h * 0.6} ${b + 2.2} ${h + 1}H${b}z`, "#120c2c", ".3") + t(`M${b + 4} 0C${b + 3.4} ${h * 0.4} ${b + 4.3} ${h * 0.7} ${b + 3.8} ${h}`, "#fff", 0.5, ".22");
      s += p(`M${w - 4} 0C${w - 2.6} .9 ${w - 1.2} 2 ${w + 1} 5.5V0zM${w + 1} ${h - 5}C${w - 1.2} ${h - 3.4} ${w - 2} ${h - 1.7} ${w - 3} ${h + 1}H${w + 1}z`, "#e9d5b0", ".8") + t(`M${w * 0.4} .5H${w * 0.52}M${w * 0.7} .4H${w * 0.76}M${w - 0.4} ${h * 0.36}V${h * 0.43}`, "#e9d5b0", 0.7, ".7");
      const [l1, l2] = lignes(titre),
        x = (b + 3 + w) / 2,
        fs = taille([l1, l2], o.s, w - b - 11);
      s += `<g font-family="Fraunces,Georgia,serif" font-weight="600" font-size="${fs}" text-anchor="middle" fill="#fdebc4" style="paint-order:stroke" stroke="#1b1547" stroke-opacity=".45" stroke-width="1.6" stroke-linejoin="round"><text x="${x}" y="${o.y[1] - fs * 1.06}">${esc(l1)}</text><text x="${x}" y="${o.y[1]}">${esc(l2)}</text></g>`;
    }
    s += "</g>";
    if (ferme) {
      const y = h * 0.2,
        x = w * 0.72,
        k = m ? 4.5 : 1.7;
      s += corde(`M-.2 ${y + 0.8}C${w * 0.3} ${y - 0.4} ${w * 0.7} ${y + 1} ${w + 5.6} ${y}`, k);
      m || (s += corde(`M${x} ${y}C${x - 7} ${y - 9} ${x - 16} ${y - 6} ${x - 14} ${y + 1} ${x - 12} ${y + 5} ${x - 5} ${y + 2} ${x} ${y} ${x + 4} ${y - 9} ${x + 11} ${y - 11} ${x + 13} ${y - 6} ${x + 14} ${y - 1} ${x + 6} ${y + 1} ${x} ${y}C${x - 4} ${y + 5} ${x - 4} ${y + 9} ${x - 9} ${y + 13}M${x} ${y}C${x + 4} ${y + 4} ${x + 3} ${y + 10} ${x + 7} ${y + 16}`, 1.4) + p(`M${x - 1.9} ${y - 1.5}C${x - 0.6} ${y - 2.6} ${x + 1.4} ${y - 2.2} ${x + 2} ${y - 0.6} ${x + 2.2} ${y + 1.2} ${x + 0.6} ${y + 2.3} ${x - 0.9} ${y + 2} ${x - 2.3} ${y + 1.4} ${x - 2.6} ${y - 0.4} ${x - 1.9} ${y - 1.5}z`, "#c9a56e"));
    } else if (e)
      s += `<g transform="translate(${w * 0.66} ${h - 1}) scale(${m ? 1.6 : 1})">${2 === e ? t("M1 0C2 4 0 7 1 10", o.r, 1.6) + etoile(1, 14, 0.85) : p("M-1 0C.5 5-2 9-.6 16L2 13.6 5.2 16.4C4 10 6.5 5 5 0z", o.r) + p("M-1 0C-.4 1.6-.5 3.2-.7 4.8 1.5 3.6 3.5 3.8 5.5 3.5 5.6 2.2 5.4 1 5 0z", "#3a1c14", ".25") + t("M3.6 5C3 8.5 4 11 3.6 13.5", "#fff", 0.5, ".35")}</g>`;
    return s.replace(/(\d*\.\d\d)\d+/g, "$1");
  }
  const petit = (id, e, f) => {
    const { w, h } = LIV[id];
    return `<svg viewBox="-1 -1 ${w + 8} ${h + 3}" style="width:${((w + 8) * 0.19).toFixed(1)}px;height:${((h + 3) * 0.19).toFixed(1)}px" aria-hidden="true">${corps(id, e, f)}</svg>`;
  };

  /* la guirlande sous un livre, accrochée à la planche : une étoile par chapitre ; allumée = fini, celle du chapitre en cours se
     remplit, puis le fil n'est plus que ficelle et perles éteintes */
  function guirlande(X, w, k, m, ch) {
    const a = X + 1,
      b = X + w + 3,
      y0 = 160,
      px = (u) => a + (b - a) * u,
      py = (u) => y0 + 1 + 4 * 17 * u * (1 - u) * (1 + 0.12 * Math.sin(u * 9 + X)),
      fil = (u, v) => Array.from({ length: 25 }, (_, i) => u + ((v - u) * i) / 24).map((q, i) => (i ? "L" : "M") + px(q).toFixed(1) + " " + py(q).toFixed(1)).join(""),
      U = (i) => (i + 0.5) / ch,
      q = k / m,
      c = "hsg" + ++n;
    let s = t(fil(0, 1), "#a98a63", 0.7, ".75", ' stroke-dasharray="2.6 1.1"') + (k ? t(fil(0, Math.min(1, q >= 1 ? 1 : U(q * ch - 0.5) + 0.02)), "#d79a2e", 1.1) : "") + p(`M${a - 1.2} ${y0 - 0.5}a1.3 1.2 0 1 1 .1 0zM${b - 1.2} ${y0 - 0.7}a1.3 1.2 0 1 1 .1 0z`, "#5a3a22");
    for (let i = 0; i < ch; i++) {
      const f = Math.max(0, Math.min(1, q * ch - i)),
        x = px(U(i)),
        y = py(U(i)) + 2.4,
        g = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((i * 37 + X) % 26) - 13})`;
      if (f >= 1) s += p(`M${x - 5} ${y}a5 5 0 1 1 0 .1z`, "#ffd873", ".3") + etoile(x, y, 0.56, ((i * 37 + X) % 26) - 13);
      else if (f || (!f && i === Math.floor(q * ch)))
        s += `<g transform="${g} scale(.62)">${p(ETO, "#dcc6a0")}<clipPath id="${c}"><path d="M-8 ${7.5 - 14.8 * f}H8V9H-8z"/></clipPath><g clip-path="url(#${c})">${p(ETO, "#f2b93f")}</g>${t(ETO, "#a9793a", 0.9)}</g>`;
      else s += p(`M${x - 2} ${y - 0.6}a2 2.1 0 1 1 0 .1z`, "#cbb189") + p(`M${x - 1.2} ${y - 1.2}a.6 .6 0 1 1 0 .1z`, "#f0e1c3");
    }
    return s;
  }

  const SOL = 147; /* le dessus de la planche */
  function etagere(L) {
    const livre = (x, i) => {
        const { w, h } = LIV[x.id],
          [X, r] = PLACES[i];
        return p(`M${X - 2} ${SOL + 0.6}C${X + w * 0.4} ${SOL - 1.5} ${X + w} ${SOL - 1.5} ${X + w + 17} ${SOL + 1} ${X + w} ${SOL + 4} ${X + w * 0.3} ${SOL + 4} ${X - 2} ${SOL + 0.6}z`, "#4a2a18", ".32") + `<g transform="translate(${X} ${SOL - h}) rotate(${r} 0 ${h})">${corps(x.id, x.e, x.f, T(x.t))}</g>`;
      },
      bois =
        p("M3 146C50 143.5 110 146.5 150 144.5 200 143 240 146 269 144.5L273 150C272 156 268 157 270 162 225 166 170 162.5 125 164.5 80 166 40 163 5 164.5 7 159 .5 156 1 151z", "#8f623c") +
        p("M3 146C50 143.5 110 146.5 150 144.5 200 143 240 146 269 144.5L273 150C225 153 170 150.5 125 152 80 153 40 150.5 1 151z", "#c0905c") +
        t("M12 147.5C50 146 80 148.5 118 147.3M150 147C190 145.8 220 148 262 146.6M60 149.3C80 148.6 100 150 122 149.4", "#e0b684", 0.7, ".7") +
        t("M8 154.5C50 153 90 156.5 128 155M140 158.5C180 160 215 156 262 157.5M20 160.5C55 159 75 161.5 104 160.5M150 154.6C175 153.6 195 155.5 214 154.5M226 161.6C240 162 250 161 264 161", "#6b4527", 0.7, ".6") +
        p("M203 158.2C206 155.8 211 156 213 158.3 211 161 206 161 203 158.2z", "#6b4527", ".75") +
        t("M200 158.3C204 153.9 213 154.2 216 158.2", "#6b4527", 0.5, ".6");
    return `<svg class="hs-et" viewBox="0 30 274 156" role="img" aria-label="${esc(L.map((x) => T(x.t)).join(", "))}">${bois}${L.map((x, i) => (x.f ? "" : guirlande(PLACES[i][0], LIV[x.id].w, x.k, x.m, 10))).join("")}${L.map(livre).join("")}${L.length < 3 ? deco("coquillage", 222, 113.5, 35, 4) + deco("pelote", 183, 103, 57, 0) + deco("etoile", 250, 129, 21, -8) : ""}</svg>`;
  }
  return { petit, etagere };
})();
