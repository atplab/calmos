function xdecoBuild() {
  let d = $("#xdeco");
  const on = sxOn();
  d ||
    (((d = document.createElement("div")).id = "xdeco"),
    d.setAttribute("aria-hidden", "true"),
    document.body.appendChild(d));
  document.body.classList.toggle("xmd", on);
  if (!on) return ((d.innerHTML = ""), void (d.dataset.w = ""));
  const w = innerWidth,
    xt = document.body.dataset.xt || "",
    pg = Math.max(0, ["aqua", "games", "daily", "soc", "set"].indexOf(xt)),
    key = w + "|" + xt;
  if (d.dataset.w == key && d.firstChild) return;
  d.dataset.w = key;
  const n = Math.max(3, Math.round(w / (150 + 14 * pg))),
    R = rng(77 + 31 * pg);
  let o = "";
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n + (((R() - 0.5) * w) / n) * 0.5;
    /* au Bassin, fils courts : les boules restent au-dessus de la pancarte, jamais sur le nom de l'aquarium */
    o += xOrn(x, 0, pg ? 14 + 22 * R() : 2 + 3 * R(), pg ? 6.5 + 2.5 * R() : 4.5 + R(), i + pg * 2, R() * 4, 0);
  }
  const ch = d.dataset.xt !== xt;
  ((d.dataset.xt = xt),
    (d.dataset.pg = pg),
    (d.innerHTML = `<svg class="xdg${ch ? " xdn" : ""}" width="${w}" height="90" viewBox="0 0 ${w} 90">${o}</svg>`));
}
function xOrn(x, y, L, r, i, dl, sy) {
  sy |= 0;
  const c = ["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8"][i % 5],
    a = Math.min(5, L * 0.3),
    cx = x.toFixed(1),
    cy = y + L + r,
    f = (v) => v.toFixed(1);
  let B;
  if (1 === sy) {
    let q = "";
    for (let k = 0; k < 10; k++) {
      const t = -Math.PI / 2 + (k * Math.PI) / 5,
        rr = k % 2 ? 0.6 * r : 1.4 * r;
      q += (k ? "L" : "M") + f(x + rr * Math.cos(t)) + " " + f(cy + rr * Math.sin(t));
    }
    B = `<path d="${q}Z" fill="${c}"/>`;
  } else if (2 === sy)
    B = `<ellipse cx="${cx}" cy="${f(cy + 0.3 * r)}" rx="${f(0.72 * r)}" ry="${f(1.3 * r)}" fill="${c}"/><circle cx="${f(x - 0.25 * r)}" cy="${f(cy - 0.3 * r)}" r="${f(0.2 * r)}" fill="#fff" opacity=".6"/>`;
  else if (3 === sy)
    B = `<path d="M${cx} ${f(cy - 1.3 * r)}L${f(x + 0.95 * r)} ${f(cy)}L${cx} ${f(cy + 1.3 * r)}L${f(x - 0.95 * r)} ${f(cy)}Z" fill="${c}"/><path d="M${cx} ${f(cy - 1.3 * r)}V${f(cy + 1.3 * r)}" stroke="#fff" stroke-opacity=".45"/>`;
  else if (4 === sy)
    B = `<circle cx="${cx}" cy="${f(cy)}" r="${f(r)}" fill="${c}"/><path d="M${f(x - r)} ${f(cy)}H${f(x + r)}M${f(x - 0.8 * r)} ${f(cy - 0.5 * r)}H${f(x + 0.8 * r)}M${f(x - 0.8 * r)} ${f(cy + 0.5 * r)}H${f(x + 0.8 * r)}" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>`;
  else
    B = `<circle cx="${cx}" cy="${f(cy)}" r="${f(r)}" fill="${c}"/><circle cx="${f(x - 0.35 * r)}" cy="${f(cy - 0.4 * r)}" r="${f(0.28 * r)}" fill="#fff" opacity=".55"/>`;
  return `<g class="xde" style="--dx:${i % 2 ? 12 : -12}px;animation-delay:${Math.min(0.36, (i % 6) * 0.06)}s"><g class="xdo" style="--d:${f(a)}px;--s0:${((L - a) / L).toFixed(3)};--s1:${((L + a) / L).toFixed(3)};animation-delay:-${dl.toFixed(2)}s"><rect x="${f(x - 2.2)}" y="${f(y - 1)}" width="4.4" height="3.4" rx="1" fill="#e8c860"/><line class="xds" x1="${cx}" y1="${f(y + 2)}" x2="${cx}" y2="${f(y + L)}" stroke="#d9c58a" stroke-width="1"/><g class="xdk"><rect x="${f(x - 2.4)}" y="${f(y + L - 1.5)}" width="4.8" height="3.4" rx="1" fill="#e8c860"/>${B}</g></g></g>`;
}
let xgbL = 0;
function xgbBuild() {
  const a = $("#app");
  a && a.querySelectorAll("#xgb").forEach((e) => e.remove());
  if (
    !a ||
    !document.body.classList.contains("xmd") ||
    !["games", "soc", "set"].includes(document.body.dataset.xt)
  )
    return;
  const W = a.clientWidth,
    H = Math.max(
      a.scrollHeight,
      document.documentElement.scrollHeight - a.offsetTop - 90,
      innerHeight - a.offsetTop,
    );
  if (W < 200 || H < 200) return;
  const R = rng(33),
    C = ["#ff4d4d", "#3ddc84", "#ffd24a", "#5ab8ff", "#ff8ad8"],
    drop = Math.max(200, Math.min(0.95 * W, 420));
  let b = "";
  for (let y = 90, j = 0; y < H - 120; y += drop + 150 + 80 * R(), j++) {
    const dir = j % 2 ? -1 : 1,
      x0 = dir > 0 ? -14 : W + 14,
      x1 = dir > 0 ? W + 14 : -14,
      y0 = y,
      y1 = y + drop,
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2 + 0.55 * drop,
      q = (t) => [
        (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1,
        (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1,
      ],
      len = Math.hypot(x1 - x0, y1 - y0) * 1.18,
      m = Math.max(6, Math.floor(len / 34));
    b += `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#35503a" stroke-width="1.6" opacity=".9"/>`;
    for (let k = 1; k <= m; k++) {
      const [X, Y] = q(k / (m + 1)),
        c = C[(k + j) % 5];
      b += `<g class="xdb" style="animation-delay:-${((k % 7) * 0.37).toFixed(2)}s"><circle cx="${X.toFixed(1)}" cy="${(Y + 5).toFixed(1)}" r="9" fill="${c}" opacity=".3"/><rect x="${(X - 1.6).toFixed(1)}" y="${(Y - 1).toFixed(1)}" width="3.2" height="4" fill="#2a2a3a"/><ellipse cx="${X.toFixed(1)}" cy="${(Y + 6.5).toFixed(1)}" rx="3.4" ry="4.8" fill="${c}"/></g>`;
      k % 6 == 3 && (b += xOrn(X, Y, 14 + 20 * R(), 6 + 3 * R(), k + j, R() * 4));
    }
  }
  const d = document.createElement("div");
  d.id = "xgb";
  d.style.height = H + "px";
  d.setAttribute("aria-hidden", "true");
  d.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`;
  xgbL = 1;
  a.appendChild(d);
}
setTimeout(() => {
  const a = $("#app");
  if (!a) return;
  let t = 0;
  new MutationObserver(() => {
    if (xgbL) {
      xgbL = 0;
      return;
    }
    (clearTimeout(t),
      (t = setTimeout(() => {
        (xgbBuild(), setTimeout(xgbBuild, 700));
      }, 60)));
  }).observe(a, { childList: !0 });
}, 0);
addEventListener("resize", () => {
  document.body.classList.contains("xmd") && (xdecoBuild(), xgbBuild());
});
