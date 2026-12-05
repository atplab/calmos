(Object.assign(act, {
  scrFrom: (e) => {
    (scrInstall(), scrOpen(e));
  },
  socMe: () => {
    ((SO.pf = SO.uid),
      (SO.rm = ""),
      (SO.ms = ""),
      (SO.mse = !1),
      (SO.h = ""),
      socRefresh(),
      window.scrollTo(0, 0));
  },
  socAvE: (e) => {
    SOAV.includes(e) && socSetAv("e", e);
  },
  socAvX: () => socSetAv("", ""),
  socAvF: (e) => {
    FISH.some((t) => t.id === e) && aqRead().f[e] && socSetAv("f", e);
  },
  socPt: (e) => {
    ((SO.pt = SO.pt === e ? "" : e), socRefresh());
  },
  socPl: (e) => {
    ((SO.pf = e), (SO.pt = e), (SO.rm = ""), (SO.ms = ""), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
  },
  socProf: (e) => {
    ((SO.pf = e), (SO.pt = ""), (SO.rm = ""), (SO.ms = ""), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
  },
  socPb: () => {
    ((SO.pf = ""), (SO.rm = ""), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
  },
  socCp: async () => {
    const e = st.get("soc:me", null);
    if (!(e && e.code && e.nt > 0)) return;
    let t = !1;
    try {
      (await navigator.clipboard.writeText(socFmt(e.code)), (t = !0));
    } catch (e) {}
    if (!t)
      try {
        const e = document.createRange();
        e.selectNodeContents($("#soc-code"));
        const t = getSelection();
        (t.removeAllRanges(), t.addRange(e));
      } catch (e) {}
    const a = $("#soc-cp");
    a &&
      ((a.textContent = t ? "Copié ✓" : "Sélectionné"),
      setTimeout(() => {
        const e = $("#soc-cp");
        e && (e.textContent = "Copier");
      }, 2200));
  },
  socNm: () => {
    const e = st.get("soc:me", null);
    if (!e || !SO.can) return;
    const t = String(null === SO.nm ? (e.nt > 0 ? e.name : "") : SO.nm)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 20);
    if (!t) return ((SO.ms = "Choisis un pseudo (20 caractères au maximum)."), (SO.mse = !0), socRefresh());
    const a = e.nt > 0;
    ((e.name = t),
      (e.nt = Math.max(Date.now(), e.nt + 1)),
      st.set("soc:me", e),
      (SO.nm = null),
      (SO.ms = a ? "Pseudo enregistré ✓" : "Pseudo enregistré ✓ Ton code ami est débloqué."),
      (SO.mse = !1),
      socLater(),
      (SO.h = ""),
      socRefresh());
  },
  socAdd: () => {
    const e = st.get("soc:me", null),
      t = socNorm(SO.in),
      a = (e) => {
        ((SO.m = e), (SO.merr = !0), socRefresh());
      };
    if (!(e && SO.can && SO.got && SO.col)) return a("Le Social n’est pas prêt : réessaie dans un instant.");
    if (!(e.nt > 0)) return a("Choisis d’abord ton pseudo pour pouvoir ajouter un ami.");
    if (!t) return a("Saisis le code de ton ami.");
    if (!SOR.test(t))
      return a("Ce code n’est pas valide : il fait 8 lettres et chiffres, comme " + socFmt("KQ7M4XD2") + ".");
    if (t === e.code) return a("C’est ton propre code ! Donne-le plutôt à un ami.");
    const s = (e) => {
        if (!e)
          return a("Aucun ami avec ce code. Vérifie-le, et demande-lui d’ouvrir d’abord l’onglet Social.");
        const t = socAddId(e),
          s = (SO.P[e] && SO.P[e].name) || "Ton ami";
        return "dup" === t
          ? a(s + " est déjà dans tes amis.")
          : "max" === t
            ? a("Tu as atteint la limite de 30 amis.")
            : ((SO.in = ""),
              (SO.m = s + " ajouté(e) à tes amis ✓"),
              (SO.merr = !1),
              (SO.h = ""),
              void socRefresh());
      },
      n = Object.keys(SO.P).find((e) => e !== SO.uid && SO.P[e].code === t);
    return !n && window.__fb && window.__fb.lookup
      ? ((SO.m = "Recherche…"),
        (SO.merr = !1),
        socRefresh(),
        window.__fb.lookup(t).then(
          (e) => s(e && e !== SO.uid ? e : null),
          () => a("Recherche impossible pour l’instant : réessaie dans un moment."),
        ))
      : s(n);
  },
  socBack: (e) => {
    if (st.get("soc:me", null) && SO.can && SO.got && SO.col && SO.P[e])
      return "max" === socAddId(e)
        ? socFail("Tu as atteint la limite de 30 amis.")
        : ((SO.ms = SO.P[e].name + " ajouté(e) à tes amis ✓"), (SO.mse = !1), void socRefresh());
  },
  socRm: (e) => {
    const t = st.get("soc:me", null);
    if (t && t.fr[e] > 0) {
      if (SO.rm !== e)
        return (
          (SO.rm = e),
          clearTimeout(SO.rmt),
          (SO.rmt = setTimeout(() => {
            ((SO.rm = ""), socRefresh());
          }, 3500)),
          socRefresh()
        );
      (clearTimeout(SO.rmt),
        (SO.rm = ""),
        (t.fr[e] = -Math.max(Date.now(), Math.abs(t.fr[e]) + 1)),
        st.set("soc:me", t),
        (SO.cf = ""),
        (SO.pf = ""),
        (SO.ms = "Ami retiré."),
        (SO.mse = !1),
        (SO.h = ""),
        socLater(),
        socRefresh(),
        window.scrollTo(0, 0));
    }
  },
  socSend: (e) => {
    const t = st.get("soc:me", null),
      a = SO.P[e];
    if (!(t && SO.can && SO.got && SO.col))
      return socFail("Le Social n’est pas prêt : réessaie dans un instant.");
    if (!(t.fr[e] > 0 && a)) return socFail("Cet ami n’est plus dans ta liste.");
    if (((t.d = t.d || {}), (t.d[e] || "") >= socDay()))
      return socFail("Tu as déjà offert un cadeau à " + a.name + " aujourd’hui. Reviens demain !");
    const s = socDev(),
      n = t.s[s] || (t.s[s] = {});
    if ((n[e] || 0) + 5 > SCAP) return socFail("Tu as déjà beaucoup gâté cet ami !");
    ((n[e] = (n[e] || 0) + 5),
      (t.d[e] = socDay()),
      st.set("soc:me", t),
      (SO.ms = ""),
      (SO.mse = !1),
      sfx(660, 0.4),
      vib(20),
      socLater(),
      socRefresh());
  },
}),
  document.addEventListener("input", (e) => {
    const t = e.target;
    if ("soc-in" === t.id) {
      if (((SO.in = t.value), SO.merr && SO.m)) {
        ((SO.m = ""), (SO.merr = !1), (SO.h = ""));
        const e = $("#soc-m");
        e && ((e.textContent = ""), e.classList.remove("err"));
      }
    } else "soc-nm" === t.id && (SO.nm = t.value);
  }),
  document.addEventListener("keydown", (e) => {
    "Enter" === e.key &&
      ("soc-in" === e.target.id
        ? (e.preventDefault(), act.socAdd())
        : "soc-nm" === e.target.id && (e.preventDefault(), act.socNm()));
  }),
  skyBody(),
  setInterval(() => {
    (skyBody(), $("#stg") && sSky());
  }, 6e4),
  document.addEventListener("visibilitychange", () => {
    document.hidden || (skyBody(), $("#stg") && sSky());
  }),
  home(),
  aqDot(aqAlert()),
  (st.get("soc:on", !1) || st.get("sync:acc", !1)) && setTimeout(socInit, 0));
