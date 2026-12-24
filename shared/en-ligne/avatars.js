const SOAV = [
  "🦊",
  "🐻",
  "🦉",
  "🐧",
  "⛄",
  "🐰",
  "🦌",
  "🐱",
  "🐶",
  "🐟",
  "🐙",
  "🐢",
  "🌙",
  "⭐",
  "❄️",
  "🌲",
  "🍄",
  "🦋",
  "🐳",
  "🧸",
];
/* avatar d'un joueur : sa photo, le poisson qu'il a choisi, sinon son Zeni avec son ami (défaut depuis v2067, demandé),
   devant l'eau de l'arrière-plan choisi (déc. 2026, Social étape 4).
   av = { k: "p" photo | "f" poisson | "z" Zeni choisi | "" , v, t }. t = 0 (ou pas d'av) : jamais changé → Zeni.
   k "" avec une heure : il avait changé puis est revenu au poisson rouge, il le garde. Anciens emojis (« e ») → Zeni.
   Le look des autres joueurs vient de leur profil (champ court zj = { v, t, n }, social.js ; n = look complet s'il y en a un). */
const avSorte = (a) => (a && ("p" === a.k || "f" === a.k) ? { k: a.k, v: a.v } : a && !a.k && +a.t > 0 ? { k: "f", v: "rouge" } : { k: "z", v: "" });
const avLook = (uid, p) => (uid && uid === SO.uid ? ZJ.look() : ZJ.lire(p && p.zj && p.zj.n) || ZJ.lire(p && p.zj && p.zj.v) || ZJ.propre(null));
const avZeni = (l) => ZJ.photo(qzGuy0(""), l);
const SOEAU = { a: ["#5ad6dc", "#127897"], b: ["#3f9fd0", "#173f7a"], c: ["#6cc7b0", "#1d5c63"], d: ["#2b4f8a", "#0a1530"], e: ["#3fb6d6", "#0e4f86"], f: ["#5a4fb0", "#120d3a"], h: ["#d9764f", "#5a3050"], po: ["#9cd4f0", "#2d5f9a"] };
function socFondDe(e, a) {
  try {
    return e === SO.uid ? pjFond({ qs: pjAqs(), pf: a && a.pf }) : pjFond(a);
  } catch (x) {
    return "a";
  }
}
function socAv(e) {
  const t = st.get("soc:me", null),
    a = e === SO.uid ? t : SO.P[e],
    s = a && a.av;
  if (s && "p" === s.k) return `<span class="fr-av ph" aria-hidden="true"><img src="${s.v}" alt=""></span>`;
  const c = avSorte(s),
    w = SOEAU[socFondDe(e, a)] || SOEAU.a;
  if ("z" === c.k) return `<span class="fr-av fi" style="background:linear-gradient(170deg,${w[0]},${w[1]})" aria-hidden="true">${avZeni(avLook(e, a))}</span>`;
  const f = FISH.find((e) => e.id === c.v) || FISH.find((e) => "rouge" === e.id);
  return f
    ? `<span class="fr-av fi" style="--fb:${f.b};background:linear-gradient(170deg,${w[0]},${w[1]})" aria-hidden="true">${fishSVG(f)}</span>`
    : `<span class="fr-av" aria-hidden="true"></span>`;
}
const socSelf = (e) =>
  Object.assign(socMerge(e, null), {
    g: Object.assign(socProg(), { t: Date.now() }),
    w: socWord(),
    ...(socWordY() ? { wy: socWordY() } : {}),
    q: socAq(),
    qs: socAqs(),
  });
function socAvEd(e) {
  const t = e.av && e.av.k ? e.av : null;
  return `<div class="sy-h">Photo de profil</div><div class="pf-ed"><div class="pf-big">${socAv(SO.uid)}</div><div class="pf-eb"><label class="btn alt" for="soc-ph" role="button">Choisir une photo</label><input type="file" id="soc-ph" accept="image/*" hidden>${t && "z" !== t.k ? '<button class="lnk" data-a="socAvX">Mettre mon Zeni</button>' : ""}</div></div>${socFishAv(t)}${SO.ms ? `<p class="m${SO.mse ? " err" : ""}" role="status">${esc(SO.ms)}</p>` : ""}`;
}
function socFishAv(e) {
  const t = aqRead();
  return `<p class="note" style="margin:14px 0 8px">Ou choisis un poisson ou animal marin de ton aquarium (${FISH.filter((e) => t.f[e.id]).length} / ${FISH.length}) :</p><div class="pf-em pf-fi" role="group" aria-label="Poissons">${FISH.map(
    (a) => {
      const s = !!t.f[a.id],
        n = !(!e || "f" !== e.k || e.v !== a.id);
      return `<button class="pf-e pf-f${n ? " on" : ""}${s ? "" : " lk"}" data-a="socAvF" data-v="${a.id}" aria-pressed="${n}" aria-label="${esc(a.n)}${s ? "" : " (à débloquer dans l’aquarium)"}"${s ? "" : " disabled"}>${fishSVG(a)}${s ? "" : '<i aria-hidden="true">🔒</i>'}</button>`;
    },
  ).join("")}</div>`;
}
function socSetAv(e, t) {
  const a = st.get("soc:me", null);
  a &&
    SO.can &&
    ((a.av = { k: e, v: t, t: Math.max(Date.now(), ((a.av && a.av.t) || 0) + 1) }),
    st.set("soc:me", a),
    (SO.ms = ""),
    (SO.mse = !1),
    (SO.h = ""),
    socLater(),
    socRefresh());
}
async function socPhoto(e) {
  const t = e.files && e.files[0];
  if (((e.value = ""), t))
    try {
      let e = null;
      try {
        e = await createImageBitmap(t);
      } catch (e) {}
      e ||
        (e = await new Promise((e, a) => {
          const s = new Image(),
            n = URL.createObjectURL(t);
          ((s.onload = () => {
            (URL.revokeObjectURL(n), e(s));
          }),
            (s.onerror = a),
            (s.src = n));
        }));
      const a = e.width || e.naturalWidth,
        s = e.height || e.naturalHeight,
        n = Math.min(a, s),
        o = document.createElement("canvas");
      o.width = o.height = 96;
      const i = o.getContext("2d");
      ((i.fillStyle = "#fff"),
        i.fillRect(0, 0, 96, 96),
        i.drawImage(e, (a - n) / 2, (s - n) / 2, n, n, 0, 0, 96, 96));
      let r = 0.78,
        l = o.toDataURL("image/jpeg", r);
      for (; l.length > 9e3 && r > 0.3;) ((r -= 0.12), (l = o.toDataURL("image/jpeg", r)));
      if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{20,14000}$/.test(l)) throw 0;
      socSetAv("p", l);
    } catch (e) {
      ((SO.ms = "Cette image n’a pas pu être utilisée : essaie une autre photo."),
        (SO.mse = !0),
        (SO.h = ""),
        socRefresh());
    }
}
document.addEventListener("change", (e) => {
  e.target && "soc-ph" === e.target.id && socPhoto(e.target);
});
