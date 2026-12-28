function start(e, t, a, s) {
  return (
    (INFG = ""),
    "ana" === e && (!anaOn() || a >= nl(e))
      ? hub(anaOn() ? "ana" : "mots")
      : !t && a >= nl(e) && !xmasOn()
        ? hub(e)
        : ((cur = e),
          (daily = t),
          (lv = a),
          (playing = !0),
          (wsG = null),
          s || t || st.get(ckey(e) + ":" + a, !1) || (s = st.get("p:" + e + ":" + a, null) || void 0),
          theme(e, !t && a >= nl(e)),
          {
            ana: pAna2,
            nono: pNono,
            flow: pFlow,
            cuisine: pCuis,
            blocs: pBlocs,
            g2048: p2048,
            tetris: pTeconta,
            brick: pBrick,
            planetes: pPlan,
            mots: pRoue,
            croises: pCross,
            phrase: pPhrase,
            tournade: pTourne,
            tuyaux: pTuyaux,
            familles: pFamilles,
            voisins: pVoisins,
            maze: pMaze,
            memo: pMemo,
            sudoku: pSudoku,
            caches: pSearch,
            match3: pMatch,
            demenage: () => DMG.ouvrir(),
            quiz: pQuiz,
            cherche: () => ("function" == typeof ctOuvrir ? ctOuvrir() : pCherche(s)),
          }[e](s),
          void window.scrollTo(0, 0))
  );
}
