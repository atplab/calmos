/* Les musiques du monde, jouées pendant les niveaux. Le moteur (aqm.js) et la partition (monde.partition) viennent de la page « Musiques de Matchalot », sans changement. Chaque musique ne charge que ses instruments. Même sortie audio que les sons du jeu. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f; else racine.AquaMusique = f(racine.AQM, racine.AQM_TABLE); })(typeof self !== 'undefined' ? self : this, function (A, TABLE) {
  const SONS = (typeof self !== 'undefined' ? self : globalThis).AquaMonde.musiques; // { nom de la musique : ses instruments }, dans monde.js
  function creer(o) { // o.chemin : où sont les fichiers ; o.sortie() : où brancher la musique (l'app y règle le volume) ; o.ctx() : le contexte audio des sons du jeu ; o.muette ; o.change
    A.charger(TABLE); let L = null, V = null, force = o.force == null ? 1 : o.force, essai = force, id = null, muette = !!o.muette, veut = false, demande = 0; const sons = {}, attente = {};
    const son = (ctx, f) => (sons[f] ? Promise.resolve() : attente[f] || (attente[f] = (o.prend || fetch)((o.chemin || 'sons/') + f + '.ogg').then(r => { if (!r.ok) throw Error(f); return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => { const p = ctx.decodeAudioData(b, ok, ko); if (p && p.catch) p.catch(() => { }); })).then(b => { sons[f] = b; }).finally(() => { delete attente[f]; })));
    function lancer() {
      const ctx = o.ctx(); if (!ctx || !veut || muette || !id) return; const k = id, n = ++demande;
      if (!L) { const c = ctx.createDynamicsCompressor(), g = ctx.createGain(); c.threshold.value = -3; c.knee.value = 2; c.ratio.value = 8; c.attack.value = .003; c.release.value = .15; g.gain.value = .75; V = ctx.createGain(); V.gain.value = Math.pow(force, 1.5); g.connect(c); c.connect(V); V.connect(o.sortie && o.sortie() || ctx.destination); L = A.creer(ctx, g, sons); L.profondeur(0, .01); }
      if (L.etat.on && L.etat.id === k) return; if (L.etat.on) L.arreter();
      Promise.all(SONS[k].map(f => son(ctx, f))).then(() => { if (n === demande && veut && !muette && id === k) L.jouer(k); }, () => { /* pas de musique : le jeu continue ; on réessaie au prochain niveau */ });
    }
    const taire = () => { demande++; if (L && L.etat.on) L.arreter(); };
    return {
      jouer(k) { veut = true; id = k; lancer(); }, arreter() { veut = false; taire(); }, debrancher() { this.arreter(); const v = V; L = V = null; if (v) setTimeout(() => v.disconnect(), 1500); } /* on quitte le monde : plus aucun calcul */, reveil() { if (veut && !(L && L.etat.on && L.etat.id === id)) lancer(); },
      muette: () => muette, /* la force de la musique, de 0 à 1 (le curseur de Paramètres), toujours en glissant : aucun tic. 0 se tait sans oublier l'ancienne */
      force(v) { if (v == null) return force; if (v > 0) essai = v; if (V) V.gain.setTargetAtTime(Math.pow(v, 1.5), V.context.currentTime, .05); }, garder() { force = essai; if (o.garde) o.garde(force); },
      couper(v, silence) { muette = v == null ? !muette : !!v; if (muette) taire(); else { if (!silence) this.force(force); lancer(); } if (o.change) o.change(muette); },
      echelle: () => (L && L.etat.on ? L.echelle() : null), etat: () => ({ id, on: !!(L && L.etat.on), L }),
    };
  }
  return { creer, SONS };
});
