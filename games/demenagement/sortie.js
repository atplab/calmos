/* Ce que pont.js appelle : ouvrir, ranger, revenir en arrière, et deux images pour « Chez Zeni » */
return {
  ouvre(ecran, demande) {
    calme = CAL.calme(); lw = innerWidth; JEUX.recharge(); FIL = null; racine = ecran || "cite";
    if (ecran === "zeni") JEUX.zeni.va(demande || {}); else if (ecran === "amis" && demande) JEUX.amis.va(demande);
    const w = JEUX.voyage.etat();
    if (!ecran && !w.v && !Object.keys(JEUX.memoire().ville).length) return JEUX.voyage.reprend(); // la première fois, on joue tout de suite
    if (demande && demande.ou === "voyage") return JEUX.voyage.reprend();
    if (demande && demande.ou === "boutique") JEUX.boutique.va();
    return ouvre(demande && demande.ou === "boutique" ? "boutique" : racine);
  },
  arrete, gele, recul, JEUX, MUS, empreinte: MUS.empreinte,
  image: (g) => { const i = g.indexOf(":"); return neuf(JEUX.zeni.image([g.slice(0, i), g.slice(i + 1)])); },
  /* ce qui se joue en ce moment, pour les bulles de temps */
  temps: () => PAS || vic.classList.contains("vu") ? "" : FIL ? (FIL.visite ? "" : FIL.D.place ? "place" : FIL.seul ? "e-" + FIL.seul : "" + FIL.v) : ["bateau", "file", "boutique"].includes(enCours) ? enCours : "",
  /* sa pièce telle qu'elle est décorée, sans Zeni, dans un repère de 384 de large (sol à 344) */
  piece() {
    JEUX.recharge(); const Z = JEUX.zeni, e = Z.etat(), P = 'position:absolute;', i = (n, x, y, w) => `<img alt="" decoding="async" src="${IU(n)}" style="${P}left:${x}px;top:${y}px;width:${w}px">`, m = (n, y, h) => { const [u, p] = MUR(n); return `<div style="${P}left:-384px;top:${y}px;width:1152px;height:${h}px"><img alt="" decoding="async" src="${u}" style="${P}top:0;height:100%;max-width:none;${p}"></div>`; }, ok = (t, d) => (Z.aLui(t, e[t]) ? e[t] : d);
    const o = (id, x, y, z) => { const d = Z.OB[id]; return `<div style="${P}left:${x - d.w / 2}px;top:${y - d.h}px;width:${d.w}px;height:${d.h}px;z-index:${z}">${(d.h0 || img(d.i)).replace(/<(img|svg)/, '<$1 style="width:100%;height:100%;display:block"')}</div>`; };
    return neuf(`${m("z-mur-" + ok("mur", "soir"), -180, 524)}<div style="${P}left:87px;top:65px;width:126px;height:126px;border-radius:50%;overflow:hidden"><img alt="" src="${IU("z-vue-" + ok("vue", "aqa"))}" style="width:100%;height:100%"></div>${m("z-sol-" + ok("sol", "brun"), 344, 176)}${i("z-hublot", 62, 40, 176)}${Object.entries(e.o).filter(([id]) => Z.OB[id] && Z.aLui("m", id)).map(([id, [x, y, s]]) => { const g = Z.OB[id].g; return o(id, x, y, g === "tapis" ? 1 : g === "sol" || s ? Math.round(s && e.o[s] ? e.o[s][1] + 1 : y) : 2); }).join("")}`);
  },
};
