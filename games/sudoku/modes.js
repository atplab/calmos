setTimeout(() =>
  Object.assign(act, {
    sdMode: (e) => {
      if ("m" === e && !sdMOk()) return msg("Les motifs se débloquent quand tous les dessins sont terminés.");
      (st.set("sd:mode", e), hub("sudoku"));
    },
  }),
);
