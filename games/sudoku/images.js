const sdPc = {};
function sdPic(t, z) {
  const k = t + ":" + z;
  if (sdPc[k]) return sdPc[k];
  const c = document.createElement("canvas");
  c.width = c.height = z;
  const x = c.getContext("2d"),
    q = z / 9;
  for (let s = 0; s < 81; s++) {
    x.fillStyle = sdPx(t, s);
    x.fillRect(Math.floor((s % 9) * q), Math.floor(((s / 9) | 0) * q), Math.ceil(q), Math.ceil(q));
  }
  return (sdPc[k] = c.toDataURL("image/png"));
}
function sdDone() {
  const n = NLS.sudoku + NLX,
    L = [];
  for (let t = 0; t < n; t++) st.get("c:sudoku:" + t, !1) && L.push(t);
  return L;
}
function sdAlbum() {
  const i = sdDone(),
    N = NLS.sudoku + NLX;
  return `<button class="albc" data-a="sdAlb" aria-label="Album photo : ${i.length} sur ${N} images terminées"><span class="albs">${(i.length ? i.slice(-3) : [null, null, null]).map((e, t, a) => `<span class="alph${null === e ? " e" : ""}" style="--r:${9 * (t - (a.length - 1) / 2)}deg;--x:${16 * (t - (a.length - 1) / 2)}px">${null === e ? "" : `<img alt="" src="${sdPic(e, 96)}">`}</span>`).join("")}</span><span class="albt"><small>Album photo</small><b>Mes images</b><i class="albp"><u style="width:${Math.round((100 * i.length) / N)}%"></u></i><em>${i.length} sur ${N} terminées</em></span><span class="albg" aria-hidden="true">›</span></button>`;
}
function sdAlbPg() {
  ((cur = "sudoku"), nv("games"), theme("sudoku"));
  const e = sdDone(),
    N = NLS.sudoku + NLX;
  ((app.innerHTML = `<div class="top stk"><button class="back" data-a="open" data-v="sudoku">‹ Retour</button><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></div><section class="glass story pt-sudoku"><i>🖼️</i><h2>Album photo</h2><p>${e.length ? `${e.length} sur ${N} images terminées. Touche une image pour la voir en grand.` : "Les images de tes sudokus terminés apparaîtront ici."}</p></section>${e.length ? `<div class="alb">${e.map((e) => `<button class="albi" data-a="sdAlbV" data-v="${e}" aria-label="${sdPxN(e)}"><img alt="" src="${sdPic(e, 198)}" style="image-rendering:pixelated"><span>${sdPxN(e)}</span></button>`).join("")}</div>` : ""}`),
    window.scrollTo(0, 0));
}
function sdAlbV(e) {
  e = +e;
  const t = sdDone(),
    a = t.indexOf(e);
  if (a < 0) return;
  let s = $("#albv");
  (s ||
    ((s = document.createElement("div")),
    (s.id = "albv"),
    (s.className = "albv"),
    s.setAttribute("role", "dialog"),
    s.setAttribute("aria-label", "Image en grand"),
    app.appendChild(s)),
    (s.innerHTML = `<img alt="${sdPxN(e)}" src="${sdPic(e, 630)}" style="image-rendering:pixelated"><b>${sdPxN(e)[0].toUpperCase() + sdPxN(e).slice(1)} · niveau ${e + 1}</b><div class="chrow">${a > 0 ? `<button class="btn alt" data-a="sdAlbV" data-v="${t[a - 1]}" aria-label="Image précédente">‹</button>` : ""}${a < t.length - 1 ? `<button class="btn alt" data-a="sdAlbV" data-v="${t[a + 1]}" aria-label="Image suivante">›</button>` : ""}<button class="btn alt" data-a="play" data-v="${e}">Rejouer</button><button class="btn" data-a="cdAlbX">Fermer</button></div>`));
}
setTimeout(() => Object.assign(act, { sdAlb: () => sdAlbPg(), sdAlbV: (e) => sdAlbV(e) }));
