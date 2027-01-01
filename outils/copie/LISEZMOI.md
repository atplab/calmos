# Calmos copie : une seule page d'essai, toujours la même

Artifact privé « Calmos copie », slug `81d5d5b7-ce75-4652-b7c0-af705cbb26ee`. Ne jamais en créer un autre, ni publier `index.html` seul : Port-Calmos n'aurait plus ses images et le travail des autres conversations s'effacerait.

1. `mcp__claude-artifacts__get_artifact` (slug) : noter `version`.
2. Lire ce qui est en ligne : `read_file` avec `paths: ["copie/etat.json", "copie/en-cours.patch.txt"]` (le lecteur les enregistre ; les copier sous ces deux noms dans un dossier vide), puis `read_artifact` avec `limit: 3` et prendre le texte de `<meta name="calmos-copie" content="…">` au tout début de la page.
3. `git pull --rebase`, puis assembler :
   `node outils/copie/assembler.js <sortie> --avant <dossier> --tampon <texte lu>`
   `<sortie>` : un dossier vide, là où `publish_files` a le droit de lire (le dossier de travail de la session ; il refuse ailleurs).
   - « contient un travail pas encore poussé… » : c'est celui d'une autre conversation. Faire le `git apply -3` indiqué, garder les deux, recommencer.
   - « publié index.html seul » : quelqu'un n'a pas suivi ce mode d'emploi. Regarder ce que la page en ligne avait de plus avant de la remplacer.
   - « places libres », « il manque… », « l'app a changé à cet endroit » : le message dit quoi corriger.
4. Publier chaque lot de `<sortie>/a-publier.json`, dans l'ordre, avec `publish_files` (slug, `files` = le lot, `base_version` = la version de l'étape 1 puis celle rendue par le lot précédent, `label`) ; `remove` va avec le dernier lot. D'habitude il n'y a que trois ou quatre fichiers.

## Ce que fait l'assembleur
- La page de l'app, plus les ajouts réservés à la copie (`ajouts/`) : amis fictifs de Social, « Essayer le nouveau début » dans Réglages, raccourcis d'essai de Port-Calmos et de la Pêche, barre d'état de 34 px.
- Tous les fichiers de l'app, rien de laissé de côté : Matchalot, Escale et ses 8 musiques, cartes, voix, musiques, images de « Ta semaine ».
- Les images de Port-Calmos en une dizaine de paquets (`copie/port-calmos-N.json`, mêmes images à l'octet près, sans les .webp des vieux navigateurs), pris seulement quand on ouvre le jeu. L'ordre est dans `ordre-port-calmos.json` ; une image absente de cette liste va à la fin, rien à faire pour une nouvelle.
- `copie/en-cours.patch.txt` : tout ce qui n'est pas encore sur `main`. C'est lui qui empêche une conversation d'effacer l'essai d'une autre.

Limite : 512 fichiers par artifact ; l'assembleur s'arrête quand il en resterait moins de 60. Un nouveau dossier d'images chargé par l'app s'ajoute à l'étape 3 de `assembler.js`.
