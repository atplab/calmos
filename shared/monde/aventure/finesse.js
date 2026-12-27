/* Aventure, la finesse : l'app s'adapte au téléphone, sans jamais laisser voir les pixels (2 points par pixel au moins).
   Des images régulières comptent plus que beaucoup d'images : sur un écran à 120 par seconde, un téléphone qui en perd passe
   d'abord à 60 bien égales (p = 2), avec moins de plancton. Ensuite seulement, un peu moins de netteté, et si ça n'aide pas,
   elle revient. Le rythme de l'écran se mesure quand on ne dessine rien, à l'ouverture et pendant la pause : un écran bridé à 30
   (économie de batterie) n'est pas un téléphone qui peine. */
const FINES = [
  { f: 2.7, eco: 0, p: 1 },
  { f: 2.7, eco: 1, p: 2 },
  { f: 2.3, eco: 1, p: 2 },
  { f: 2, eco: 1, p: 2 },
];
const Finesse = {
  n: 0,
  repos: 0 /* le rythme de l'écran, en ms */,
  Q: [],
  M: [],
  du: 0,
  nd: 0 /* images dessinées depuis la dernière mesure */,
  acc: 0,
  mal: 0 /* mesures lentes de suite */,
  tc: -1e9 /* le dernier changement */,
  att: 12000 /* avant de remonter */,
  fige: 0 /* jusque-là, on ne descend plus : ça n'aide pas */,
  moy: 0,
  tenu: 0 /* 2 : un gardien, une scène, un passage, la remontée ; 1 : un doigt joue. Changer la netteté refait toute la toile d'un coup, et ça se voit : on attend un moment calme */,
  facile: 0 /* tout est en laine, l'eau ne se peint plus : ça va vite, mais ça ne dit rien de la suite. On ne remonte pas là-dessus */,
  /* une image où rien n'est dessiné : c'est l'écran seul qui donne le rythme */
  calme(d) {
    this.vide();
    this.mal = 0;
    if (d > 100 || d < 3) return;
    this.Q.push(d);
    if (this.Q.length < 9) return;
    this.repos = this.Q.sort((a, b) => a - b)[4];
    this.Q = [];
  },
  vide() {
    this.M = [];
    this.du = this.nd = 0;
  },
  /* vrai : cette image-ci ne se dessine pas, pour garder 60 images par seconde bien égales */
  saute(d) {
    this.acc += d;
    if (FINES[this.n].p > 1 && this.repos <= 12 && this.acc < 13) return true;
    this.acc = 0;
    this.nd++;
    return false;
  },
  /* une image de plus : d = le temps depuis la précédente ; vrai s'il faut changer de finesse */
  image(d, ms) {
    if (this.absent || d > 400) {
      this.absent = 0;
      this.vide();
      return false;
    }
    this.M.push(d);
    this.du += d;
    if (this.du < 900 || this.nd < 8) return false;
    const T = this.M.sort((a, b) => a - b),
      m = this.du / this.nd /* le temps d'une image dessinée */,
      r = Math.max(6.5, T[Math.floor(T.length * 0.12)]);
    if (!this.repos || r < this.repos * 0.8) this.repos = r;
    this.moy = m;
    this.vide();
    const lent = m > (this.repos > 12 ? this.repos * 1.3 : FINES[this.n].p > 1 ? 19 : 11.4);
    this.mal = lent ? this.mal + 1 : 0;
    /* la netteté baissée n'a rien changé : ce n'était pas elle, on la rend */
    if (this.tenu > 1) this.juge = 0;
    if (this.n > 1 && this.juge && ms - this.tc > 1500) {
      const rend = lent && m >= this.juge * 0.93;
      if (rend && this.tenu) return false;
      this.juge = 0;
      if (rend) {
        this.n = 1;
        this.fige = ms + 60000;
        this.tc = ms;
        return true;
      }
    }
    if (this.mal > 1 && ms - this.tc > 1500) {
      if (this.n > 2 || (this.n > 0 && ms < this.fige)) return false;
      /* passer de 120 à 60 images ne refait rien ; baisser la netteté, si. Tout de suite seulement s'il peine vraiment (moins de 33 par seconde) */
      if (this.n > 0 && this.tenu && m < 30) return false;
      if (ms - this.tc < 6000 && this.monte) this.att = Math.min(this.att * 2, 240000);
      this.juge = m;
      this.n++;
      this.monte = this.mal = 0;
      this.tc = ms;
      return true;
    }
    /* remonter à 120 images ne rend pas l'image plus nette : si l'écran n'a pas suivi une fois, on ne réessaie que de loin en loin */
    if (this.n && !lent && !this.facile && !this.tenu && ms - this.tc > (this.n > 1 ? this.att : Math.max(this.att, 60000))) {
      this.n--;
      this.monte = 1;
      this.tc = ms;
      return true;
    }
    return false;
  },
};
