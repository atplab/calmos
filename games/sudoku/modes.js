setTimeout(() =>
  Object.assign(act, {
    sdMode: (e) => {
      if ("m" === e && !sdMOk()) return msg("Les motifs se débloquent quand tous les dessins sont terminés.");
      (st.set("sd:mode", e), hub("sudoku"));
    },
    sdDd: () => document.querySelectorAll(".sddw").forEach((w) => w.classList.toggle("open")),
    sdDif: (e) => {
      (st.set("sd:dif", SDDF[e] ? e : "a"), hub("sudoku"));
    },
    sdChr: (e) => {
      const v = +st.get("sd:chrv", 10) || 10;
      if ("0" === e) st.set("sd:chr", 0);
      else if ("on" === e) st.set("sd:chr", v);
      else {
        const i = Math.max(0, SDCH.indexOf(sdChr())),
          n = SDCH[Math.max(0, Math.min(SDCH.length - 1, i + ("+" === e ? 1 : -1)))];
        (st.set("sd:chr", n), st.set("sd:chrv", n));
      }
      hub("sudoku");
    },
  }),
);
document.addEventListener("click", (e) => {
  e.target.closest && !e.target.closest(".sddw") && document.querySelectorAll(".sddw.open").forEach((w) => w.classList.remove("open"));
});
