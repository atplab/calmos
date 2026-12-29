function plModeSeg() {
  const e = plMd();
  return `<div class="rcx-m"><div class="rcx-t"><small>Mode de jeu</small><span>${"orbite" === e ? "Planètes attirées vers le centre" : "eau" === e ? "Les objets remontent vers la surface" : "Les fruits tombent au fond"}</span></div><div class="plseg"><button class="${e ? "" : "on"}" data-a="plMode" data-v="">Fruits</button><button class="${"eau" === e ? "on" : ""}" data-a="plMode" data-v="eau">Sous l’eau${plLk("eau", 15)}</button><button class="${"orbite" === e ? "on" : ""}" data-a="plMode" data-v="orbite">Planètes${plLk("orbite", 35)}</button></div></div>`;
}
function anaArea() {
  const e = lvMA("ana"),
    t = [...Array(e).keys()].filter((e) => st.get(ckey("ana") + ":" + e, !1)).length;
  if (!anaOn()) {
    const e = [...Array(60).keys()].findIndex(
      (e) => !st.get(ckey("mots") + ":" + e, !1) && !st.get("k:mots:" + e, !1),
    );
    return `<div class="rcx-b"><div class="rcx-r"><div class="rcx-t"><small>Mode Anagramme 🔒</small><span>Débloqué au niveau 12 · tu en es au niveau ${Math.max(1, e + 1)}</span></div></div></div>`;
  }
  return `<div class="rcx-b"><div class="rcx-r"><div class="rcx-t"><small>Mode Anagramme</small><span>${t ? t + " niveau" + (t > 1 ? "x" : "") + " terminé" + (t > 1 ? "s" : "") : "Aucun niveau terminé"}</span></div><button class="rc-go" data-a="open" data-v="ana">${t ? "Continuer" : "Jouer"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>`;
}
function wdArea(e) {
  const t = anaOn(),
    a = [...Array(60).keys()].findIndex(
      (e) => !st.get(ckey("mots") + ":" + e, !1) && !st.get("k:mots:" + e, !1),
    );
  return `<div class="rcx-b"><div class="rcx-m"><div class="rcx-t"><small>Mode de jeu</small><span>${"ana" === e ? "Mots entremêlés" : "Relie les lettres"}</span></div><div class="plseg"><button class="${"mots" === e ? "on" : ""}" data-a="wdMode" data-v="mots">Roue des mots</button><button class="${"ana" === e ? "on" : ""}" data-a="wdMode" data-v="ana">${t ? "" : "🔒 "}Anagramme</button></div></div>${t ? "" : `<p class="note" style="margin:0">Anagramme se débloque au niveau 12 de la Roue des mots (tu en es au niveau ${Math.max(1, a + 1)}).</p>`}</div>`;
}
function infArea(e) {
  if ("mots" === e || "ana" === e) return wdArea(e);
  const t = infOk(e),
    a = infBest(e),
    s = t
      ? `<div class="rcx-r"><div class="rcx-t"><small>Mode infini</small><span>${a ? "Record : " + a + " pts" : "Pas encore de record"}</span></div><button class="rc-go" data-a="infGo" data-v="${e}">Jouer ∞</button><button class="rcx-lb" data-a="infBd" data-v="${e}" aria-label="Classement">${IC_LB}</button></div>`
      : `<div class="rcx-r"><div class="rcx-t"><small>Mode infini 🔒</small><span>Termine 10 niveaux (${infDone(e)} / 10)</span></div><button class="rcx-lb" data-a="infBd" data-v="${e}" aria-label="Classement">${IC_LB}</button></div>`;
  return `<div class="rcx-b">${"planetes" === e ? plModeSeg() : "caches" === e ? caSeg() : ""}${"caches" !== e ? s : ""}</div>`;
}
function caSeg() {
  const e = caOn();
  return `<div class="rcx-m"><div class="rcx-t"><small>Mode de jeu</small><span>${e ? "Les lettres tombent" : "Relie les lettres"}</span></div><div class="plseg"><button class="${e ? "" : "on"}" data-a="caMode" data-v="">Classique</button><button class="${e ? "on" : ""}${caUnl() ? "" : " lk"}" data-a="caMode" data-v="${caUnl() ? "cascade" : "lk"}">${caUnl() ? "" : "🔒 "}Cascade</button></div></div>`;
}
((act.caMode = (e) => {
  if ("lk" !== e) {
    try {
      st.set("ca:mode", "cascade" === e ? "cascade" : "");
    } catch (e) {}
    hub("caches");
  } else msg("Le mode Cascade se débloque après avoir terminé le niveau 100.");
}),
  (act.wdMode = (e) => {
    ("mots" !== e && "ana" !== e) || hub(e);
  }),
  (act.infGo = (e) => {
    if ("galac" === e) {
      if ("" === infShr() && window.claude && window.claude.use) return void ($("#infd") || infAsk(e));
      return void act.gfPlay();
    }
    if (INFN[e] && !gLock(e) && !gHid(e) && infOk(e)) {
      if ("" === infShr() && window.claude && window.claude.use) return infAsk(e);
      ((INFG = e),
        (cur = e),
        (daily = !1),
        (lv = 0),
        (playing = !0),
        (wsG = null),
        theme(e, !1),
        { g2048: p2048, tetris: pTeconta, planetes: pPlan, caches: pCasc, blocs: pBlocs }[e](void 0),
        window.scrollTo(0, 0));
    }
  }),
  /* au chargement complet aussi : les musiques des jeux déclarés plus loin dans la page dorment comme les autres */
  [0, 1].forEach((fin) => {
    const f = () => Object.keys(window)
      .filter((e) => /Mu$/.test(e))
      .forEach((e) => {
        const t = window[e];
        if (!t || "function" != typeof t.set || "function" != typeof t.build || t._dz0) return;
        t._dz0 = 1;
        const a = t.set;
        t.set = function (e) {
          if (e && !this.on)
            Object.keys(window)
              .filter((k) => /Mu$/.test(k))
              .forEach((k) => {
                const o = window[k];
                if (o && o !== this && o.on && "function" == typeof o.set)
                  try {
                    o.set(!1);
                  } catch (e) {}
              });
          if (e && this.L && this.L.out && this._dc && void 0 !== mgm && mgm) {
            try {
              this.L.out.connect(this.L.vers || mgm);
            } catch (e) {}
            this._dc = !1;
          }
          const t = a.call(this, e);
          return (
            clearTimeout(this._dz),
            !this.on &&
              this.L &&
              this.L.out &&
              !this._dc &&
              (this._dz = setTimeout(() => {
                if (!this.on && this.L && !this._dc) {
                  try {
                    (this.L.out.gain.cancelScheduledValues(AM.currentTime),
                      this.L.out.gain.setTargetAtTime(0, AM.currentTime, 0.02));
                  } catch (e) {}
                  this._dz = setTimeout(() => {
                    if (!this.on && this.L && !this._dc) {
                      try {
                        this.L.out.disconnect();
                      } catch (e) {}
                      this._dc = !0;
                    }
                  }, 350);
                }
              }, 3e3)),
            t
          );
        };
      });
    fin ? window.addEventListener("load", f) : setTimeout(f, 0);
  }));
