/* La planchette du bateau, et les deux coins du haut : retour et bulles. */
function planchette(g, s, x, y, w, h, on) { nacre(g, x - w / 2, y - h / 2, w, h - 3, { bois: 1, r: 6 }); mot(g, s, x, y - 1, { t: Math.min(16, h * .6), p: 700, f: TITRE, c: on ? '#43240c' : '#43240c', l: w - 12 }); }
VERSIONS.p1 = class {
  coins(g, f, nom) { const { W } = this, B = String(this.e.bulles), e = nacre(g, 12, 12, 46, 42, { r: 16, enfonce: this.appuye(nom) }); icone(g, 'retour', 34, 33 + e, 1.1); this.zone(4, 4, 62, 58, f, nom); g.font = `800 18px ${TEXTE}`; const w = g.measureText(B).width; g.beginPath(); g.arc(W - 42 - w, 33.5, 10, 0, 7); g.fillStyle = '#3aa9c6'; g.fill(); bulle(g, W - 42 - w, 33.5, 10); mot(g, B, W - 20, 34.5, { t: 18, a: 'right', c: '#fff', ombre: 'rgba(8,52,76,.75)', bord: 4.5 }); }
};
