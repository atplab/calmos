/* Lobbies de Mémoire, Labyrinthe, Déménagement, Coloriage et Méditation (choix de Naka, 24 déc. 2026 : « leur décor,
   boutons en tuiles »). hub(), cbHub() et znHub() écrivent leur page comme avant ; mettre() en reprend les vrais boutons
   (Jouer, niveaux, flèches, livre, album, séances) et les range sur le décor (lobbies-scenes.js). Les listes vont dans
   une feuille (#vzsh). Mode Noël : la page d'avant est gardée telle quelle. Style : lobbies-decor.css. */
const LBD = (() => {
  const TXT = {
    demenage: "Une nouvelle maison, des boîtes partout. Sors les objets un à un et range-les là où ils vont.",
    colorie: "De grands dessins à numéros : touche une zone pour la colorier, pince pour zoomer.",
    medit: "Des sons d’ambiance, des séances guidées et des exercices de respiration. En test.",
  };
  const fiche = (id) => ALL.find((e) => e.id === id);
  /* petite tuile : [action, valeur, texte] */
  const tuiles = (L) =>
    `<div class="rclp">${L.map(([a, v, t]) => `<button class="rcli" data-a="${a}"${v ? ` data-v="${v}"` : ""}>${t}</button>`).join("")}</div>`;
  const jouer = (go, sous) =>
    `<button class="rclj" data-a="${go.dataset.a}" data-v="${go.dataset.v}"><b>Jouer</b><small>${sous}</small></button>`;
  let F = {},
    ouverte = "";

  /* ---------- la page ---------- */
  function mettre(id) {
    const e = document.getElementById("app");
    if (!e || RCF.noel() || !LBS[id]) return;
    const q = (s) => e.querySelector(s),
      haut = q(".top.stk"),
      go = q(".opts .rc-go");
    if (!haut || !go) return;
    const j = fiche(id),
      texte = TXT[id] || j.s,
      niveau = (q(".opts .rc-t b") || {}).textContent || "",
      note = (s) => `<p class="rclc">${(q(s) || {}).textContent || ""}</p>`;
    F = {};
    let bas = "";
    if ("medit" === id) {
      const cartes = [...e.querySelectorAll(".rc-go[data-a=znPre]")].map((b) => {
        const r = b.closest(".rc");
        return `<button class="rcls" data-a="znPre" data-v="${b.dataset.v}">${r.querySelector(".rc-ic").innerHTML}<span>${r.querySelector(".rc-t b").textContent}</span></button>`;
      });
      const suivi = [...e.querySelectorAll(".story p.note")].slice(1).map((p) => p.outerHTML);
      const essai = q(".story p.note"),
        sur = q(".znsafe");
      F.sur = ["Bon à savoir", (sur ? sur.innerHTML.replace(/<h2>.*?<\/h2>/, "") : "") + (essai ? essai.outerHTML : "")];
      bas =
        (suivi.length ? suivi.join("") : "") +
        `<div class="rclg">${cartes.join("")}</div>` +
        tuiles([
          ["znSnd", "", "Sons"],
          ["znBr", "", "Respiration"],
          ["rulesGo", "", "Règles"],
        ]) +
        '<button class="rcll" data-a="lbSh" data-v="sur">Bon à savoir</button>';
    } else {
      const dessins = "colorie" === id,
        liste = q(dessins ? "#cdl .lvg" : "#lvl .lvg"),
        fl = q(".sdseg .plseg");
      F.niv = [dessins ? "Choisir un dessin" : "Choisir un niveau", note(dessins ? "#cddd .dd-h small" : ".dd-h small") + (liste ? liste.outerHTML : "")];
      if (fl) {
        const t = q(".sdseg .rcx-t span");
        F.fl = ["Flèches à l’écran", (t ? `<p class="rclc">${t.textContent}</p>` : "") + fl.outerHTML];
      }
      bas =
        jouer(go, niveau) +
        tuiles(
          [
            ["lbSh", "niv", dessins ? "Dessins" : "Niveaux"],
            fl && ["lbSh", "fl", "Flèches"],
            "demenage" === id && ["dbook", "", "Le livre"],
            dessins && ["cdAlb", "", "Mon album"],
            ["rulesGo", "", "Règles"],
          ].filter(Boolean),
        );
    }
    const [ciel, terre] = LBS[id]();
    e.innerHTML = `<div class="rclb" data-j="${id}"><div class="rclf" aria-hidden="true">${ciel}</div>${haut.outerHTML}<div class="rcle" aria-hidden="true">${terre}</div><section class="rclt"><h2>${j.n}</h2><p>${texte}</p>${bas}</section></div>`;
    const n = document.getElementById("nav");
    n && (n.hidden = !0);
    e.classList.remove("hsw");
    RCF.poser();
    ouverte && document.getElementById("vzsh") && F[ouverte] ? feuille(ouverte) : fermer();
  }

  /* ---------- la feuille (niveaux, flèches, bon à savoir) ---------- */
  function fermer() {
    const d = document.querySelector("#vzsh.rclv");
    d && d.remove();
    ouverte = "";
  }
  function feuille(k) {
    const [titre, html] = F[k] || [];
    if (!titre) return;
    const vieille = document.getElementById("vzsh");
    /* déjà ouverte (on vient de changer un réglage) : seulement le contenu */
    if (vieille && ouverte === k) return void (vieille.querySelector(".rclq").innerHTML = html);
    vieille && vieille.remove();
    ouverte = k;
    const d = document.createElement("div");
    d.id = "vzsh";
    d.className = "vzsh rclv";
    d.innerHTML = `<div class="vzsp" role="dialog" aria-modal="true" aria-label="${titre}"><div class="vzsx"><h2>${titre}</h2><button data-a="lbShX" aria-label="Fermer">✕</button></div><div class="rclq">${html}</div></div>`;
    d.addEventListener("click", (e) => {
      (e.target === d || e.target.closest("[data-a=play],[data-a=cdLv]")) && setTimeout(fermer, 0);
    });
    document.body.appendChild(d);
    const s = d.querySelector(".lv.nx");
    s && s.scrollIntoView({ block: "center" });
  }

  /* ---------- branchement ---------- */
  const apres = (f, id) =>
    function (...x) {
      const r = f.apply(this, x),
        k = id || x[0];
      if (id || ["memo", "maze", "demenage"].includes(k))
        try {
          mettre(k);
        } catch (e) {
          console.warn("lobby", k, e);
        }
      return r;
    };
  hub = apres(hub);
  cbHub = apres(cbHub, "colorie");
  znHub = apres(znHub, "medit");
  setTimeout(() => {
    act.lbSh = (v) => feuille(v);
    act.lbShX = fermer;
  });
  /* on quitte le lobby (Retour, onglet…) : la feuille s'en va avec lui */
  addEventListener("DOMContentLoaded", () => {
    const e = document.getElementById("app");
    e &&
      new MutationObserver(() => ouverte && !e.querySelector(":scope > .rclb") && fermer()).observe(e, { childList: !0 });
  });
  return { mettre, feuille, fermer };
})();
