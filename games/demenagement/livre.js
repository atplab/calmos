const DBT = [
  "La chambre",
  "La salle de bain",
  "La cuisine",
  "Le condo",
  "La chambre des parents",
  "Ta chambre",
  "La salle de bain",
  "La cuisine",
  "Le salon",
  "La cour",
];
function demBook() {
  const e = G.find((e) => "demenage" === e.id),
    t = DRM.length,
    a = [...Array(t).keys()].filter((e) => st.get(ckey("demenage") + ":" + e, !1)),
    s = [...Array(t).keys()].find((e) => !a.includes(e)),
    n = [
      { k: "cov" },
      { k: "pro" },
      ...a.map((e) => ({ k: "fr", n: e })),
      void 0 !== s ? { k: "lk", n: s } : { k: "end" },
    ];
  storyBook({
    ks: a,
    P: n,
    pg: (t, a, s) =>
      "cov" === t.k
        ? '<div class="bki"><svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M8 32 32 10l24 22" fill="none" stroke="#ffe9a0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 30v24h36V30" fill="#e8b98a" stroke="#ffe9a0" stroke-width="3" stroke-linejoin="round"/><rect x="26" y="38" width="12" height="16" rx="3" fill="#9a5f3a"/></svg><h2>Le déménagement</h2><p>l’histoire d’une maison qui se remplit</p><p class="bkh">Fais glisser ou touche un bord pour ouvrir</p></div>'
        : "pro" === t.k
          ? `<div class="bki"><span class="bke">Prologue</span><p class="bkt">${e.s}</p>${s}</div>`
          : "fr" === t.k
            ? `<div class="bki"><span class="bke">Niveau ${t.n + 1} · ${DBT[t.n]}</span><p class="bkt">${e.wl[t.n]}</p>${s}</div>`
            : "lk" === t.k
              ? `<div class="bki"><span class="bke">Niveau ${t.n + 1}</span><p class="bkt" style="margin-top:34px">Cette page s’écrira quand tu auras rangé cette pièce.</p>${s}</div>`
              : `<div class="bki"><span class="bke">La maison est complète</span><p class="bkt" style="margin-top:34px">Tout est rangé. Bonne nuit, et bienvenue chez toi.</p>${s}</div>`,
  });
}
