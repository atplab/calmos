# Bilan Firebase du Social « Le port des amis » (12 déc. 2026, v1819)

## Hypothèses : joueur type du Social
5 amis, 2 ouvertures de l'appli par jour, 40 min d'appli en tout, 10 niveaux finis, 4 changements de jeu,
3 messages envoyés et 2 reçus en ligne, 1 visite d'aquarium, 1 défi tous les 2 jours. Un ami est en ligne
en même temps que lui environ 15 % du temps. Cache persistant de Firestore : une reconnexion moins de 30 min
après ne relit que ce qui a changé ; au-delà, tout est relu (cas compté ici).

## Lectures par jour (un joueur)
| Poste | Détail | Lectures |
|---|---|---|
| Ouverture de l'appli (×2) | mon profil + inbox + 5 profils d'amis + 10 discussions (cvSync écoute cv/<a>_<b>_<auteur> × 2 par ami, jusqu'à 24 amis) + zn/news + av/<uid> | 38 |
| Profils d'amis mis à jour | chaque écriture d'un ami en ligne en même temps (15 × 5 × 15 %) | 11 |
| Écho de mes écritures | mon profil écouté par moi-même (peut-être non facturé) | 15 |
| Compteur de la déco | deco/<semaine> relu toutes les 10 min d'appli (socMine), 2 min sur la page | 6 |
| Discussions | messages reçus + écho de mes messages | 5 |
| Fonction pushCv | 2 lectures par message envoyé (profil de l'auteur + pt/<destinataire>) | 6 |
| Visite d'aquarium | vitrine/<uid>, une lecture par visite | 1 |
| **Total** | | **≈ 82** |

## Écritures par jour (un joueur)
| Poste | Détail | Écritures |
|---|---|---|
| Profil | présence toutes les 10 min, jeu en cours, niveaux (g.n, au plus 1 / 90 s), défis, bravos, nourrir | 15 |
| Compteur de la déco | au plus 1 / 10 min, seulement si ma part a monté | 3 |
| Messages | 1 par message (cv) | 3 |
| Vitrine | seulement si un aquarium change, au plus 1 / 2 min | 1 |
| **Total** | | **≈ 22** |

## Pour 10, 100 et 1 000 joueurs
| Joueurs | Lectures / jour | Écritures / jour | Sous 3 000 lectures ? |
|---|---|---|---|
| 10 | ≈ 820 | ≈ 220 | oui |
| 100 | ≈ 8 200 | ≈ 2 200 | non |
| 1 000 | ≈ 82 000 | ≈ 22 000 | non (quota gratuit dépassé) |

Seuil des 3 000 lectures : ≈ 35 joueurs actifs du Social. Quota gratuit de Firestore : 50 000 lectures et
20 000 écritures par jour ; au-delà, quelques centimes par jour à 1 000 joueurs.
Hors Social (non comptés) : synchronisation data/users, classements lb/, parties sc/, achats buys/.

## Économies proposées (par joueur et par jour)
1. FAIT (v1821) : discussions : n'écouter que celles qui ont servi depuis 30 jours ; pour les autres, l'expéditeur
   d'un premier message pose cm = {destinataire: heure} dans son profil (déjà écouté par l'ami).
   ≈ −12 lectures.
2. FAIT (v1821) : compteur de la déco : le lire seulement quand le port ou la page de la déco est affiché. ≈ −4.
3. FAIT (v1821) : profil : progression (g, dk) publiée au plus toutes les 5 min, présence toutes les 15 min
   (seuil « en ligne » à 17 min). ≈ −4 écritures, ≈ −5 lectures (écho + amis).
4. FAIT (v1820) : avis Zeni (av/<uid>) lu seulement en ouvrant la discussion avec Zeni ou avant d'en envoyer un. ≈ −2.
5. FAIT (v1820) : pushCv : le nom de l'auteur voyage avec le dernier message (champ n), la fonction ne relit plus son profil (repli pName pour les anciennes versions). ≈ −3. À déployer : `firebase deploy --only functions`.
6. FAIT (v1821) : ne plus écouter les anciens expéditeurs de l'inbox qui ne sont plus amis (variable).

Avec 1 à 5 : ≈ 56 lectures par joueur → 100 joueurs ≈ 5 600, seuil des 3 000 ≈ 55 joueurs.
Pour tenir 100 joueurs sous 3 000 (≈ 30 par joueur), il faudrait aussi ne plus écouter les profils en
permanence : lecture simple à l'ouverture du port et toutes les 2 min sur le Social (perte : présence et
pastilles en direct hors du Social).

## À déployer
- `firebase deploy --only firestore:rules` : vitrine/{uid} (étape 8) et deco/{w} (étape 9), déjà dans firestore.rules.
- `firebase deploy --only functions` : pushCv lit le nom dans le message (v1820).

## Fait en v1821 (en plus de 1 à 6)
- Mon propre profil lu une fois (et à chaque reprise du suivi), plus suivi en continu ; après chaque écriture,
  mien() le remplace par ce qui a été écrit.
- Suivi des profils et des discussions coupé après 2 min en arrière-plan, repris au retour.
Estimation : ≈ 36 lectures par joueur et par jour → 100 joueurs ≈ 3 600, 1 000 joueurs ≈ 36 000.
