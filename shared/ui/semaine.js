(() => {
  /* Résumé de la semaine : notification « Ta semaine » le samedi (encore là dimanche et lundi si l'app n'a pas été ouverte).
     Nouveautés en langage joueur (NV, à tenir à jour à chaque version), poissons nourris (vt:nr) et bravos reçus (nw:br)
     du dimanche au samedi. Tout est local : 0 lecture Firestore. Toucher la notification ouvre le détail (qui). */
  /* [date AAAA-MM-JJ, n = nouveau | c = changé | f = corrigé, emoji, texte, groupe (sinon « Jeu : … »), vedette] ; une date future sort toute seule ce jour-là.
     vedette, pour une nouveauté (n) qui mérite son image : { p: importance, im, t: titre, s: sorte, c: phrase courte, a: où mène le bouton }.
     Les plus grandes importances passent en premier : la 1re en très grand, 70 et plus en carte, le reste en petite ligne.
     im = identifiant d'une fiche peinte de la page Jeux (FJI) ou chemin d'une image (nouvelles/*.webp, vraie photo de l'app, 600 px de large).
     a = jeu:<id> | nav:<onglet> | peche:<monde> | fusion:<mode> | quiz:<mode> | zeni | jardin | cartes. Sans vedette, la ligne va avec son jeu, en petit. */
  const NV = [
    ["2027-01-02", "c", "🪸", "Déco de la semaine : on la voit enfin en entier et en grand, posée sur le sable, dans l’eau du récif.", "Social"],
    ["2027-01-02", "f", "🏒", "Jouer en ligne : une seule invitation suffit à l’air hockey, même si la connexion rate au premier essai ou si vous vous invitez en même temps.", "Jeux"],
    ["2027-01-02", "f", "🎱", "Billard en ligne : on voit mieux l’autre viser et tirer, et tu vois se jouer le coup fait pendant ton absence.", "Jeux"],
    ["2027-01-02", "f", "💌", "Parties entre amis : tu peux réinviter quelqu’un qui n’a pas répondu, au billard, aux échecs, aux dames et à Motuiles.", "Jeux"],
    ["2027-01-01", "c", "🔨", "Aquarium : on entend ce que font les poissons. Le petit marteau du sculpteur, la corde à sauter, la vitre qu’on frotte, le sable qu’on creuse et l’haltère qui tombe.", "Aquariums"],
    ["2027-01-01", "n", "🏋️", "Aquarium : six poissons d’eau douce redessinés, chacun avec son âge, sa façon de vivre et ses gestes : le Platy corail, le Molly noir, le Corydoras, l’Ancistrus, le Poisson archer et le Flowerhorn. Touche-les plusieurs fois !", "Aquariums"],
    ["2027-01-01", "f", "🗂️", "Page Jeux : chaque jeu reste dans sa catégorie, même quand l’appli met du temps à s’ouvrir.", "Jeux"],
    ["2027-01-01", "f", "📦", "App Android : les mises à jour se téléchargent beaucoup plus vite. Les images et les sons d’Escale et de Matchalot arrivent une seule fois, quand tu ouvres le jeu.", "Application"],
    ["2027-01-01", "f", "⚡", "Aquarium plus fluide : il s’ouvre déjà complet, la boutique et les achats répondent plus vite, et la consigne ne cache plus la décoration que tu places.", "Aquariums"],
    ["2027-01-01", "c", "🗓️", "Les nouveautés ont maintenant des images, de la plus grosse à la plus petite. Touche-en une pour voir le détail et y aller.", "Ta semaine"],
    ["2027-01-01", "c", "🐠", "Aquariums : ils sont plus petits, et chacun se montre au complet à l’ouverture avant que la vue s’approche.", "Aquariums"],
    ["2027-01-01", "c", "👆", "Aquarium : glisse le doigt pour te promener, tes décorations ne bougent plus par accident. Pour en déplacer une, garde le doigt posé dessus un instant.", "Aquariums"],
    ["2027-01-01", "n", "🐠", "Aquarium : six petits poissons redessinés, chacun avec son âge, sa façon de vivre et ses gestes : le Néon bleu, le Tétra cardinal, le Danio zébré, le Rasbora arlequin, le Rasbora galaxie et le Poisson-hachette. Touche-les plusieurs fois !", "Aquariums", { p: 50, im: "nouvelles/poissons.webp", t: "22 poissons redessinés", s: "Aquarium", c: "Chacun a son âge, son caractère et ses gestes.", a: "nav:aqua" }],
    ["2027-01-01", "c", "🫧", "Aquarium : les poissons redessinés ont de vrais bruits d’eau, plus doux, et toucher un poisson fait une grosse bulle molle. La harpe du Gourami perlé joue moins fort, avec une main de chaque côté.", "Aquariums"],
    ["2027-01-01", "n", "🎆", "Bonne année 2027 ! Zeni offre la Lumière d’artifice du calendrier à tout le monde : elle t’attend dans ton aquarium.", "Aquariums"],
    ["2027-01-01", "f", "🗝️", "Ta clé de Zeni et tes packs restent à toi à chaque ouverture, même si ton compte s’est déconnecté.", "Aquariums"],
    ["2027-01-01", "c", "🗝️", "La fenêtre de la clé de Zeni ne s’ouvre plus toute seule.", "Aquariums"],
    ["2027-01-01", "c", "🐚", "Aquarium : les paliers montent plus doucement à partir du 35, et les poissons et les décors donnent moins de bulles. Ton palier ne change pas.", "Aquariums"],
    ["2027-01-01", "c", "🗝️", "Clé de Zeni : les bulles offertes grandissent avec les paliers, moins au début et plus vers la fin. Celles déjà reçues restent à toi.", "Aquariums"],
    ["2026-12-31", "n", "🎵", "Aquarium : le Gourami perlé joue de la vraie harpe, le Combattant lilas saute dans un cerceau de lumière et le Poisson rouge panique parfois sans savoir pourquoi.", "Aquariums"],
    ["2026-12-31", "c", "🐟", "Aquarium : les poissons redessinés nagent plus naturellement : leur corps se courbe dans les virages et leurs nageoires restent bien attachées.", "Aquariums"],
    ["2026-12-31", "f", "⚡", "Aquarium : il s’ouvre tout de suite, avec tous ses poissons déjà là. Fini l’écran vide et les à-coups du début.", "Aquariums"],
    ["2026-12-31", "n", "👑", "Aquarium : six poissons redessinés, chacun avec son âge, sa façon de vivre et ses gestes : le Combattant lilas, le Betta couronne, le Poisson-ange, le Gourami perlé, le Poisson rouge et le Discus. Touche-les plusieurs fois !", "Aquariums"],
    ["2026-12-31", "n", "🍎", "Le mode Fruits devient un verger : les fruits poussent sur leur branche et chaque niveau aide un ami, du hérisson à l’écureuil. La saison change tous les dix niveaux, avec une nouveauté à chaque fois : le hamac, les abeilles, la pluie, la neige, les lucioles… Tes niveaux réussis et tes records restent.", "Fusion à gogo", { p: 60, im: "nouvelles/verger.webp", t: "Le verger", s: "Fusion à gogo", c: "Les fruits poussent sur leur branche, une saison à la fois.", a: "fusion:" }],
    ["2026-12-31", "n", "🐙", "Sous l’eau est tout refait : chaque niveau est une petite scène. Libère Zeni, ouvre le vieux coffre, suis le courant, réveille les huîtres, redonne ses couleurs au récif, aide la baleine à retrouver son petit… Après le niveau 60, la mer continue : un tourbillon, une bulle géante, la marée, un ermite qui déménage… « Mélanger » devient « Réunir » : trois paires se rejoignent. Tes niveaux réussis et tes records restent.", "Fusion à gogo", { p: 55, im: "nouvelles/eau.webp", t: "Sous l’eau", s: "Fusion à gogo", c: "Chaque niveau est une petite scène.", a: "fusion:eau" }],
    ["2026-12-31", "f", "🔑", "Ton compte ne se déconnecte plus tout seul quand le serveur est occupé. Si ça arrive quand même, Calmos te propose de te reconnecter.", "Compte"],
    ["2026-12-31", "n", "😊", "Aquarium : les quatre poissons redessinés ont des expressions et des gestes à eux : touche-les plusieurs fois, la vieille koï pique un somme, le clown jongle, la raie fait une boucle d’aurore…", "Aquariums"],
    ["2026-12-31", "f", "🐟", "Aquarium : les poissons ne se cachent plus sous le bas de l’écran.", "Aquariums"],
    ["2026-12-31", "c", "🐠", "Aquarium : les poissons s’évitent et se contournent doucement. En vue d’ensemble, sans les boutons, ils nagent jusqu’en bas.", "Aquariums"],
    ["2026-12-31", "f", "🤹", "Aquarium : le poisson-clown jongle pour de vrai, les balles rebondissent sur sa tête.", "Aquariums"],
    ["2026-12-31", "n", "🌸", "Pêche : les Cerisiers sont tout nouveaux. Sur son radeau, Zeni suit le poisson à travers les pétales, avec 100 poissons redessinés et une musique japonaise.", "Pêche", { p: 70, im: "nouvelles/cerisiers.webp", t: "Les Cerisiers", s: "Pêche", c: "Sur son radeau, suis le poisson à travers les pétales.", a: "peche:2" }],
    ["2026-12-31", "f", "🐬", "Les dauphins et les autres pièces spéciales ne sautent plus quand tu fais un alignement. La nuit, les vers montrent seulement ce qu’ils veulent maintenant.", "Matchalot"],
    ["2026-12-31", "c", "🧩", "Dix-neuf jeux ont chacun leur décor peint : des bambous pour Sudoku, une forêt enneigée pour Mots cachés, des dunes pour 2048. Les plateaux prennent la couleur du lieu, de jour comme de nuit.", "Jeux"],
    ["2026-12-31", "c", "🎋", "Dans le salon de réflexion, chaque jeu a son lieu : une grille dans un jardin de bambous pour Sudoku, des fils bien droits pour Relie les points, une image à finir pour Nonogramme.", "Jeux"],
    ["2026-12-31", "f", "🧵", "Les petits messages ne font plus bouger le plateau pendant une partie.", "Jeux"],
    ["2026-12-31", "c", "🌊", "Les fenêtres, les panneaux et les petites pages prennent le style de la mer, de jour comme de nuit.", "Navigation"],
    ["2026-12-31", "n", "🎨", "Aquarium : la Koï céleste, la Raie aurore, le Poisson-clown et le Betta royal ont été redessinés, avec un regard, des nageoires qui ondulent et leur propre caractère.", "Aquariums"],
    ["2026-12-31", "f", "🐠", "Aquarium : touche un poisson et il fait son animation. Avant, il ne montrait souvent que des cœurs.", "Aquariums"],
    ["2026-12-30", "c", "🃏", "HoHo en ligne : les coups passent directement d’un téléphone à l’autre. Tu peux toujours quitter la table et reprendre la partie plus tard.", "HoHo"],
    ["2026-12-30", "n", "🌙", "Pêche : le Lac est tout nouveau. Zeni pêche en barque au clair de lune, avec 104 poissons redessinés, des lucioles, et sa propre musique de nuit.", "Pêche", { p: 75, im: "nouvelles/lac.webp", t: "Le Lac", s: "Pêche", c: "En barque au clair de lune, avec 104 poissons redessinés.", a: "peche:1" }],
    ["2026-12-30", "c", "🐚", "Carcaché en ligne : les coups passent directement d’un téléphone à l’autre. Si un ami quitte entre deux manches, un Zeni prend sa place.", "Carcaché"],
    ["2026-12-30", "f", "⌨️", "100 Zeni ont dit : le clavier ne cache plus ce que tu écris ni le bouton OK.", "Quiz"],
    ["2026-12-30", "n", "💯", "Nouveau jeu dans le Quiz : « 100 Zeni ont dit ». Devine les réponses les plus populaires, en solo ou en Duel de clans, avec des amis ou des Zeni.", "Quiz", { p: 65, im: "nouvelles/cent.webp", t: "100 Zeni ont dit", s: "Nouveau jeu", c: "Devine les réponses les plus populaires.", a: "quiz:z" }],
    ["2026-12-30", "n", "🌙", "Dans un salon, l’hôte peut ajouter des Zeni à HoHo, à « À vos bulles ! » et à « 100 Zeni ont dit ».", "Social"],
    ["2026-12-30", "f", "🃏", "HoHo en ligne : un salon accueille maintenant jusqu’à 4 joueurs.", "HoHo"],
    ["2026-12-30", "c", "🫧", "Quiz : chaque jeu a son dessin et sa couleur, en haut de l’écran.", "Quiz"],
    ["2026-12-30", "n", "🗝️", "La clé de Zeni, les packs et les bulles sont de retour en boutique, dans l’app Android. La fenêtre de la clé montre maintenant ses 20 tenues.", "Aquariums"],
    ["2026-12-30", "f", "🔄", "Tes appareils se passent le mot : un message, un bravo, une nouveauté ou un palier déjà vu sur l’un ne revient plus sur l’autre.", "Partout dans Calmos"],
    ["2026-12-30", "f", "📱", "Jeux sombres, en plein jour : plus de bande claire en haut de l’écran, derrière l’heure et la batterie.", "Jeux"],
    ["2026-12-30", "c", "🍔", "Cuisine, sur une tablette couchée : les clients à gauche, ta cuisine à droite, et tout en plus grand.", "Cuisine"],
    ["2026-12-30", "f", "🔤", "Motuiles à deux : à la fin, les scores disent bien « Joueur 1 » et « Joueur 2 ».", "Motuiles"],
    ["2026-12-30", "n", "🌅", "Escale s’appelle maintenant Détente, et t’attend tout en haut de la page Jeux : un endroit pour regarder, respirer ou t’endormir.", "Détente"],
    ["2026-12-30", "n", "🔎", "Choisis comment voir tes jeux : grandes cartes, trois par rangée, petites icônes, ou tous les jeux de A à Z. C’est le bouton mauve à côté de Ranger.", "Jeux"],
    ["2026-12-30", "c", "🗂️", "Range tes jeux : le bouton Ranger est à côté de Catégories. Maintiens une carte et glisse-la où tu veux, ou touche son œil pour la cacher.", "Jeux"],
    ["2026-12-30", "c", "🎄", "Le mode Noël est terminé pour cette année.", "Jeux"],
    ["2026-12-30", "n", "🌟", "Les gardiens de l’océan ont de toutes nouvelles cartes, d’une rareté à part : le Conte. Chaque gardien apaisé dans l’histoire te donne la sienne et une bouteille verte. Les anciennes ont quitté l’album ; si tu as déjà avancé, tes cartes et tes bouteilles t’attendent.", "Cartes", { p: 40, im: "cartes/img/con3.webp", t: "Les cartes des gardiens", s: "Cartes", c: "Une rareté à part : le Conte.", a: "cartes" }],
    ["2026-12-30", "c", "🍾", "Tu peux maintenant gagner cinq bouteilles par jour en jouant, au lieu de quatre.", "Cartes"],
    ["2026-12-29", "n", "🔤", "Mot du jour : une catégorie te met sur la piste, sans trop en dire.", "Mot du jour"],
    ["2026-12-29", "f", "🔎", "Mot du jour : le classement est revenu à sa vraie taille, et les textes se lisent mieux.", "Mot du jour"],
    ["2026-12-29", "f", "🎵", "Plus de petits « tics » dans les musiques : chaque musique de l’app a été réécoutée et corrigée, et elles tiennent même quand le téléphone travaille fort.", "Musique"],
    ["2026-12-29", "c", "🪨", "Le voyage de Zeni : les roches sont toutes rondes et lumineuses, et les coraux sortent d’un tapis de mousse.", "Histoire"],
    ["2026-12-29", "c", "🌙", "Chaque niveau réussi s’ouvre aussi de nuit : il change, il est plus long, et un œuf y attend. Touche un niveau réussi, ou la lanterne.", "Matchalot"],
    ["2026-12-29", "f", "📱", "Les jeux tiennent mieux sur les petits téléphones et avec un affichage agrandi : boutons, titres et niveaux ne se cachent plus. Au billard, à l’air hockey et en mode Noël, les textes se lisent bien en plein jour.", "Jeux"],
    ["2026-12-29", "f", "⚫", "Dames en ligne : tes parties en cours s’affichent bien dans tes conversations et tes défis, au lieu de « terminée ».", "Dames"],
    ["2026-12-29", "c", "🎱", "Billard en ligne : le coup de ton ami part presque tout de suite chez toi, et la partie ne se bloque plus quand la bille blanche est tombée plusieurs fois.", "Billard"],
    ["2026-12-29", "n", "🌙", "Escale, pour dormir : cinq nouvelles musiques écrites pour s’endormir, et plusieurs sons à mélanger (les vagues avec le bruit blanc, par exemple).", "Détente"],
    ["2026-12-29", "c", "🪨", "Ricochets, Empilement : plus de limite de pierres. Ta pile monte aussi haut que tu réussis à l’empiler, et la caméra monte avec elle.", "Ricochets"],
    ["2026-12-29", "f", "🃏", "Carcaché : une carte retournée reste à sa place, au lieu de filer en haut à droite.", "Carcaché"],
    ["2026-12-29", "f", "🏘️", "Port-Calmos : les carrelages, les pavés et les mosaïques sont dans le bon sens, dans les maisons, sur les grandes places et chez Zeni.", "Port-Calmos"],
    ["2026-12-29", "f", "♟️", "Échecs et Dames : le plateau garde sa taille quand tu le retournes.", "Jeux"],
    ["2026-12-28", "n", "🫧", "Protéger Zeni est ouvert à tous, dès le début : choisis-le dans la catégorie Arcade.", "Arcade", { p: 30, im: "bulles", t: "Protéger Zeni", s: "Arcade", c: "Ouvert à tous, dès le début.", a: "jeu:bulles" }],
    ["2026-12-28", "n", "🎨", "La page Jeux est repeinte : chaque jeu a son petit décor, et les catégories sont des piles de cartes.", "Jeux", { p: 35, im: "nouvelles/pagejeux.webp", t: "La page Jeux", s: "Jeux", c: "Un petit décor pour chaque jeu.", a: "nav:games" }],
    ["2026-12-28", "n", "🐚", "Profil : ta progression dans chaque histoire, avec un livre aux couleurs de chacune. Touche la carte pour les voir toutes.", "Social"],
    ["2026-12-28", "n", "🌊", "Le voyage de Zeni est de retour, tout refait : dix chapitres, cent petits jeux et des bulles à gagner en chemin.", "Histoire", { p: 90, im: "nouvelles/histoire.webp", t: "Le voyage de Zeni", s: "Histoire", c: "Dix chapitres et cent petits jeux, tout refaits.", a: "nav:daily" }],
    ["2026-12-28", "n", "🪸", "Déco de la semaine : les niveaux de l’histoire la font avancer aussi, la première fois que tu les réussis.", "Social"],
    ["2026-12-28", "n", "🏞️", "Escale arrive, à la place de Méditation : 13 vrais lieux qui bougent doucement, à regarder autant que tu veux. Respire avec eux, même les yeux fermés, ou endors-toi au son de la pluie et des vagues.", "Détente", { p: 80, im: "medit", t: "Détente", s: "Nouveau", c: "13 vrais lieux pour regarder, respirer ou dormir.", a: "jeu:medit" }],
    ["2026-12-28", "n", "🏘️", "Port-Calmos est tout nouveau : tu aides les poissons à s’installer dans quatre villes, Anse-aux-Bulles, Corail-sur-Mer, Val-Atlante et Belle-Étoile. Il est ouvert à tous, dès le début.", "Port-Calmos", { p: 95, im: "nouvelles/port.webp", t: "Port-Calmos", s: "Nouveau jeu", c: "Aide les poissons à s’installer dans quatre villes.", a: "jeu:demenage" }],
    ["2026-12-28", "n", "🛋️", "Chez Zeni : décore sa maison. Tes décors de l’aquarium y sont déjà, et des quêtes de tous les jeux donnent des meubles, des murs et des sols.", "Zeni", { p: 85, im: "nouvelles/zeni.webp", t: "Chez Zeni", s: "Nouveau", c: "Décore sa maison et gagne des meubles.", a: "zeni" }],
    ["2026-12-28", "n", "🏡", "Ta ville : une maison à tes couleurs, avec les habitants que tu as aidés comme voisins.", "Port-Calmos"],
    ["2026-12-28", "n", "🐚", "Jardin : Zeni l’emporte partout dans sa coquille ! Touche Jardin et la vue plonge dedans. On ne l’ouvre plus sans le vouloir en glissant.", "Jardin", { p: 45, im: "nouvelles/jardin.webp", t: "Le jardin dans la coquille", s: "Jardin", c: "Un vrai sol de terre, un marchand et des visiteurs.", a: "jardin" }],
    ["2026-12-28", "c", "🟤", "Jardin : un vrai sol de terre où planter, et un simple toucher suffit pour enlever une algue.", "Jardin"],
    ["2026-12-28", "n", "🏪", "Jardin : le crabe devient marchand ! Dans ton inventaire, vends-lui les plantes et les graines en trop, ou mets-les au compost.", "Jardin"],
    ["2026-12-28", "n", "🎨", "Jardin : verse du compost sur une plante en fleur. Sa couleur change peu à peu, jusqu’à une couleur rare qu’elle garde pour toujours.", "Jardin"],
    ["2026-12-28", "c", "🫧", "Jardin : chaque feuille fanée que tu coupes donne une bulle, au lieu du compost et des boutures. Tes boutures déjà reçues restent dans ton inventaire.", "Jardin"],
    ["2026-12-28", "n", "🦀", "Jardin : chaque jour, un visiteur te laisse un cadeau. C’est souvent le crabe, parfois l’hippocampe, et très rarement la tortue.", "Jardin"],
    ["2026-12-28", "c", "🐠", "Aquarium : la vue suit ton doigt au lieu de filer. Plus facile de se promener dans les grands aquariums.", "Aquariums"],
    ["2026-12-28", "f", "🌿", "Jardin : dans la boutique et l’inventaire, la barre du bas ne cache plus les dernières plantes.", "Jardin"],
    ["2026-12-28", "c", "🌱", "Jardin : les plantes prennent leur temps. L’herbe lilas fleurit en 3 jours, l’algue rubis en 1 jour. Celles que tu as déjà plantées gardent leur vitesse.", "Jardin"],
    ["2026-12-28", "f", "📱", "Les jeux tiennent en entier à l’écran, même sur un petit téléphone. Dans Port-Calmos, les consignes et les boutons ne se cachent plus derrière les barres du téléphone.", "Jeux"],
    ["2026-12-26", "f", "⛄", "Boule de neige : le jeu et sa pause ne saccadent plus.", "Boule de neige"],
    ["2026-12-26", "f", "🌊", "La fenêtre Pause monte et descend sans saccades.", "Pause"],
    ["2026-12-26", "c", "🎣", "Pêche : tous tes poissons se vendent, même la première prise d’une espèce.", "Pêche"],
    ["2026-12-26", "f", "📏", "Aquariums : les décorations ont leur vraie taille dès l’ouverture. Avant, elles étaient trop grandes, puis rapetissaient d’un coup.", "Aquariums"],
    ["2026-12-26", "c", "🪸", "Lagon, Atlantide, Sakura et Grand récif : les décorations prennent les couleurs de leur décor, le jour comme la nuit, et leur pied s’enfonce un peu dans le sable.", "Aquariums"],
    ["2026-12-26", "c", "🏛️", "Atlantide : l’arche, la statue, les ruines et la colonne fleurie sont maintenant dans le même marbre que le temple.", "Aquariums"],
    ["2026-12-26", "c", "🌸", "Le petit château devient un palais au toit doré dans l’Atlantide, et le cerisier fleurit en rose dans le Sakura.", "Aquariums"],
    ["2026-12-26", "c", "⛲", "Atlantide : une fontaine de marbre remplace la grande arche grise. Elle reste derrière tes décorations et brille la nuit.", "Aquariums"],
    ["2026-12-26", "f", "🌿", "Atlantide : un décor caché derrière la grande arche revient bien en vue, et l’arche passe derrière lui pendant que tu le places. Les algues du paysage tiennent maintenant à leurs colonnes.", "Aquariums"],
    ["2026-12-26", "f", "⚓", "Atlantide : un décor qu’on vient de poser n’est plus caché derrière la grande arche. Ceux qui étaient restés cachés sont maintenant bien en vue.", "Aquariums"],
    ["2026-12-26", "c", "🎄", "Boutique de l’aquarium : les 9 décorations et les 2 poissons de l’histoire de Noël s’achètent tout de suite avec des bulles, dans Spéciaux. Plus besoin d’avancer dans l’histoire.", "Aquariums"],
    ["2026-12-26", "c", "☁️", "Pêche, Mer de nuages : l’ombre des épiques est mauve, celle du légendaire prend ses propres couleurs, et les coffres sont plus difficiles à remonter."],
    ["2026-12-25", "f", "🃏", "Carcaché : les cartes des adversaires ont retrouvé leur taille et leur place, sans cacher la pioche ni la défausse.", "Jeux"],
    ["2026-12-25", "n", "🎣", "Pêche : une fenêtre t’annonce chaque nouveau monde débloqué, avec un bouton pour y aller tout de suite. Le Monde 1 s’appelle maintenant Lac, et le Monde 2, Cerisiers. Il s’ouvre après 15 espèces du Lac, et la Cuisine, après 20 espèces des Cerisiers."],
    ["2026-12-25", "n", "🧠", "Quiz : 700 nouvelles questions, dans tous les sujets ! 22 sujets en ont maintenant 80 chacun, Noël et le Nouvel An en ont 20 de plus, et « Qui veut gagner des bulles ? » reçoit 220 questions difficiles."],
    ["2026-12-25", "n", "☁️", "Pêche : nouveau monde, la Mer de nuages, avec 100 poissons du ciel à attraper d’un petit coup de doigt et sa propre musique. Elle s’ouvre après 25 espèces de la Cuisine."],
    ["2026-12-25", "n", "🔦", "La Grotte abyssale devient une vraie grotte : une voûte de stalactites, une seule lumière au loin et des boutons en pierre.", "Aquariums"],
    ["2026-12-25", "n", "🌸", "Le Jardin zen devient Sakura : un pont rouge et un mont enneigé sous les cerisiers en fleurs, un peu de bambou, et des pétales qui tombent au rythme de la musique.", "Aquariums"],
    ["2026-12-25", "n", "🏝️", "Le Lagon, l'Atlantide et le Grand récif ont de nouveaux décors : une île et ses palmiers, une cité en ruine et deux murs de coraux, avec des boutons en bois, en marbre et en corail.", "Aquariums"],
    ["2026-12-24", "n", "🎶", "Le Lagon, Atlantide, le Jardin zen, la Grotte abyssale et le Grand récif ont de nouvelles musiques, douces et vivantes : une pour le jour, une pour la nuit.", "Aquariums"],
    ["2026-12-24", "f", "🌇", "En fin de journée et tôt le matin, les textes restent faciles à lire sur toutes les pages.", "Navigation"],
    ["2026-12-24", "f", "⌨️", "Code multijoueur : le fond ne clignote plus quand le clavier s’ouvre.", "Jeux"],
    ["2026-12-24", "n", "🌌", "Le chemin de l’aquarium continue jusqu’au palier 60 : 10 nouveaux animaux et de nouveaux décors pour l’Aquarium des étoiles.", "Aquariums"],
    ["2026-12-24", "n", "⚜️", "Le Fleurdelisé arrive : quand y fait frette, c’est pas une raison d’arrêter de nager.", "Aquariums"],
    ["2026-12-24", "n", "🌿", "Au palier 60, un nouvel aquarium t’attend : la Mangrove, avec ses grandes racines et ses lucioles.", "Aquariums"],
    ["2026-12-24", "n", "🎻", "L’Aquarium des étoiles et la Mangrove ont chacun deux nouvelles musiques : une pour le jour, une pour la nuit.", "Aquariums"],
    ["2026-12-24", "n", "🏒", "Le hockeyeur et le gardien s’adoptent ensemble, au palier 36. Si tu as déjà le hockeyeur, tu paies seulement le gardien.", "Aquariums"],
    ["2026-12-24", "n", "🧼", "Le poisson savon t’attend au palier 47 : dérange-le et il se couvre de mousse.", "Aquariums"],
    ["2026-12-24", "f", "🌿", "Boutique de l’aquarium : dans Trouvailles, les plantes et les coraux ont retrouvé leur taille.", "Aquariums"],
    ["2026-12-24", "c", "🌊", "En pause, la marée monte sur ton jeu : Reprendre et les autres boutons sont pleins et faciles à lire, le jour comme la nuit.", "Jeux"],
    ["2026-12-24", "c", "🐚", "Règles, bienvenue et autres fenêtres : la marée monte aussi derrière elles, et leurs textes se lisent sur un fond plein.", "Navigation"],
    ["2026-12-24", "c", "🐟", "La barre du bas est une vague : elle glisse sous l’onglet que tu ouvres, et ondule doucement de temps en temps.", "Navigation"],
    ["2026-12-24", "c", "👥", "Code multijoueur : une fenêtre plus claire, et deux petits joueurs sur le bouton à la place de la clé.", "Jeux"],
    ["2026-12-24", "c", "💌", "Jeux de mots : chaque jeu a son décor dans le lobby, le moulin aux lettres, les mots sous la neige, l’igloo de glace et la poste des lettres.", "Jeux"],
    ["2026-12-24", "c", "🧊", "Jeux de blocs : dans le lobby, les boutons sont des cubes brillants, et Jouer s’écrit bloc par bloc.", "Jeux"],
    ["2026-12-24", "c", "🪸", "Douze jeux, de 2048 aux Échecs, se jouent maintenant dans l’eau du récif, sur une plaquette nacrée le jour et bleu nuit la nuit.", "Jeux"],
    ["2026-12-24", "c", "🏮", "Mémoire, Labyrinthe, Port-Calmos, Coloriage et Méditation ont chacun leur décor : lanternes, petit renard, nouvelle maison, jardin à colorier et Zeni sur le lac.", "Jeux"],
    ["2026-12-24", "c", "🫧", "Réglages et notifications : de l’eau, des bulles et des textes plus faciles à lire.", "Réglages"],
    ["2026-12-24", "f", "🐟", "Aquarium : quand tu choisis le nom d’un poisson, la fiche glisse en douceur au-dessus du clavier, sans sauter ni se vider.", "Aquariums"],
    ["2026-12-24", "f", "🗝️", "Un achat payé qui tarde à arriver est maintenant livré tout seul, et Calmos te dit pourquoi il attend.", "Boutique"],
    ["2026-12-24", "n", "🎵", "Aide les poissons a sa musique : une pour chaque jeu, douce, avec de vrais instruments. Elle commence dès le lobby, et tu peux aussi l’écouter dans le lecteur de musique.", "Jeux"],
    ["2026-12-24", "n", "👒", "Ton Zeni peut porter plusieurs choses à la fois : un chapeau, quelque chose sur le visage, au cou, sur le corps et dans le dos, et un objet dans chaque main.", "Zeni"],
    ["2026-12-24", "n", "🗝️", "La clé de Zeni offre 14 pièces de plus pour l’habiller. Dès l’achat, sa clé brille au bout de l’antenne, et une grande clé va dans sa main.", "Zeni"],
    ["2026-12-24", "c", "⭐", "Tous les tutoriels sont refaits : Zeni nage jusqu’au bon endroit et te montre le geste, pendant que tu joues. Le ✕ de sa bulle passe celui en cours, et Réglages, Jeux, Tutoriels les coupe tous. Pour en revoir un : Règles, puis Revoir le tutoriel."],
    ["2026-12-24", "c", "🎄", "La visite guidée de Noël ne s’affiche plus. Le mode Noël et le calendrier restent à leur place."],
    ["2026-12-23", "f", "🎱", "Billard en ligne : sous la table, tu vois maintenant le bon nom de ton ami et à qui c’est de jouer.", "Billard"],
    ["2026-12-23", "c", "🗂️", "Page Jeux : les catégories sont mieux rangées. Mots et Réflexion sont en premier, Aide les poissons et Bateaux sont ensemble, Arcade et Salle de jeux aussi.", "Jeux"],
    ["2026-12-23", "c", "🐠", "Page Jeux : Aide les poissons est maintenant dans les catégories. Touche-la et ses trois jeux s’ouvrent juste dessous.", "Jeux"],
    ["2026-12-23", "n", "🐠", "Trois nouveaux jeux dans Jeux, Aide les poissons : Pose les tuyaux, Réunis les familles et Bons voisins ! Des niveaux à l’infini, au calme, avec tes propres poissons.", "Jeux"],
    ["2026-12-23", "c", "🫧", "Aquarium : plus de filtre à changer. L’eau ne verdit plus, et tes poissons donnent toujours toutes leurs bulles.", "Aquariums"],
    ["2026-12-23", "n", "🌿", "Nouveau jardin, juste à droite de ton aquarium : glisse pour y aller. Tu y plantes pour vrai, tu tailles, tu désherbes, tu compostes et tu fais des bouquets. Tes anciennes plantes sont gardées, et rien ne meurt.", "Jardin"],
    ["2026-12-23", "n", "🪸", "Jardin : les 20 plantes sont redessinées. Chacune a sa fleur, son caractère, son geste et son petit son : touche-les ! Elles s’ouvrent avec tes paliers d’aquarium.", "Jardin"],
    ["2026-12-23", "n", "🪷", "La clé de Zeni ouvre 4 plantes de plus : Lotus perlier, Bonsaï corail, Fleur lanterne et Queue de paon.", "Jardin"],
    ["2026-12-23", "n", "🎮", "Page Jeux : touche une catégorie et ses jeux s’ouvrent juste dessous. Tes favoris ont leur onglet, à côté de tes derniers jeux, avec une étoile plus légère.", "Jeux"],
    ["2026-12-23", "c", "🐚", "Aquarium : la barre du bas est refaite, avec des objets de mer peints. Le grand bouton te dit quoi faire. Touche le repas pour voir tous les soins.", "Aquariums"],
    ["2026-12-23", "n", "🖥️", "Sur ordinateur, Calmos remplit mieux l’écran : tout s’agrandit avec la fenêtre, et aucun jeu n’est coupé en bas sur un petit portable."],
    ["2026-12-23", "n", "⌨️", "Sur ordinateur, presque tout se joue au clavier : écris tes mots, Entrée pour jouer, Échap pour revenir, Espace pour pêcher ou tirer au billard."],
    ["2026-12-23", "n", "🍔", "Cuisine sur ordinateur : les clients à gauche, ta cuisine à droite, et tout en plus gros."],
    ["2026-12-23", "c", "🖱️", "Avec une souris, Zeni, la raquette, le maillet et le poisson suivent le curseur sans appuyer, et les bouteilles à la mer s’éclairent quand tu les survoles."],
    ["2026-12-23", "n", "🧠", "Quiz : 406 nouvelles questions ! 22 sujets en ont maintenant 60 chacun, et tu peux jouer 60 parties de « Qui veut gagner des bulles ? » sans revoir la même. Ta progression reste là."],
    ["2026-12-23", "f", "🧠", "Quiz : les mots longs ne sont plus coupés dans les réponses.", "Quiz"],
    ["2026-12-23", "f", "🗝️", "La clé de Zeni : les rangées à flèches ne se rechargent plus au bout, et le chemin des paliers défile sans morceaux manquants.", "Aquariums"],
    ["2026-12-23", "f", "💬", "Social : la page ne saute plus quand le clavier s’ouvre ou se ferme, et il reste ouvert après chaque message envoyé."],
    ["2026-12-23", "c", "🧹", "Réglages : « Réinitialiser » repart vraiment de zéro, avec tes niveaux, tes aquariums et ton jardin. Tes achats restent, et tu peux garder tes amis, tes discussions et ton profil Social."],
    ["2026-12-23", "c", "🧩", "Mots croisés : quand tu trouves un mot, le curseur va tout seul au prochain mot à trouver, avec sa définition."],
    ["2026-12-23", "c", "💡", "Indices : dans Cuisine et Labyrinthe, revoir le même indice ne coûte plus de bulles."],
    ["2026-12-23", "c", "📅", "Mot du jour : si la page est ouverte à minuit, un petit message annonce le nouveau mot."],
    ["2026-12-23", "f", "📱", "Sur Android, la touche Retour ferme d’abord la fenêtre ouverte, sans quitter ton jeu ni ton jardin."],
    ["2026-12-23", "f", "🎁", "Les cadeaux et la visite de Noël s’ouvrent à l’accueil, plus jamais en pleine partie."],
    ["2026-12-23", "f", "🎮", "Fusion à gogo : le bouton des contrôles explique maintenant ce qu’il change."],
    ["2026-12-22", "f", "🐟", "Aquarium : plus de clignotement quand on revient de la vue d’ensemble, qu’on change d’aquarium ou qu’on place un objet, et les boutons reviennent en douceur.", "Aquariums"],
    ["2026-12-22", "f", "🏒", "Social : le bouton Jouer reste seulement sur un défi encore ouvert. Les anciens défis deviennent une ligne discrète."],
    ["2026-12-22", "n", "🔎", "Social : dans Conversations, écris le nom d’un ami pour lui parler, ou le pseudo d’un joueur pour le demander en ami (18 ans et plus). On ne te trouve que si tu l’actives dans Confidentialité."],
    ["2026-12-22", "c", "💬", "Social : la page Conversations ressemble maintenant à une discussion. Les messages à lire et les défis ressortent, et le tiroir du bas sert à trier ou à écrire à un ami."],
    ["2026-12-22", "c", "🔽", "Aquarium : la flèche à côté du nom cache ou montre la rangée de tes aquariums, et le jeu se souvient de ton choix.", "Aquariums"],
    ["2026-12-22", "n", "🐠", "Aquarium : le haut et le bas de l’écran sont refaits. Le nom s’affiche en entier, tous tes aquariums sont en images juste dessous (un toucher y va), et les boutons du bas ont chacun leur nom.", "Aquariums"],
    ["2026-12-22", "f", "🏖️", "À l’ouverture, la barre du bas et les boutons de sable s’affichent tout de suite à leur place, sans glisser.", "Jeux"],
    ["2026-12-22", "f", "🍾", "Page Jeux : à l’ouverture, Bouteilles à la mer et Chez Zeni s’affichent tout de suite à leur place, et le titre n’est plus coupé.", "Jeux"],
    ["2026-12-22", "c", "🛍️", "Boutique de l’aquarium : les décors de la clé de Zeni sont rangés tout en bas, après les autres.", "Aquariums"],
    ["2026-12-22", "c", "🌱", "Boutique de l’aquarium : les algues ondulantes sont maintenant dans Décorations.", "Aquariums"],
    ["2026-12-22", "c", "🗝️", "La clé de Zeni : touche les décors, les bulles ou les tenues pour voir ce qu’elle ouvre et à quel palier. La fenêtre tient aussi en entier sur les petits téléphones.", "Aquariums"],
    ["2026-12-22", "c", "🍾", "Page Jeux : Bouteilles à la mer et Chez Zeni ont leur vrai décor, la mer de nuit avec tes bouteilles et la maison de ton Zeni."],
    ["2026-12-22", "c", "🗝️", "Aquarium : les décors du chemin des paliers sont mieux répartis entre le côté gratuit et la clé de Zeni. Ceux que tu as déjà achetés restent à toi.", "Aquariums"],
    ["2026-12-22", "n", "🗝️", "La clé de Zeni est à 4,99 $ jusqu’au 31 janvier. Elle ouvre les cadenas dorés de ton chemin, dans l’aquarium.", "Aquariums"],
    ["2026-12-22", "n", "🗝️", "Aquarium : les niveaux s’appellent maintenant des paliers. Touche le coquillage en haut pour voir tout ton chemin, avec les récompenses gratuites et celles de la clé de Zeni.", "Aquariums"],
    ["2026-12-22", "c", "🐚", "Aquarium : les boutons du haut sont blanc nacré le jour et bleu nuit la nuit.", "Aquariums"],
    ["2026-12-22", "c", "🔒", "Aquarium : un décor sur deux demandera la clé de Zeni. Ceux que tu as déjà achetés restent à toi.", "Aquariums"],
    ["2026-12-22", "f", "🏷️", "Réglages, Jeux et Histoire : le titre de la page ne devient plus « Social » après une visite dans Social.", "Jeux"],
    ["2026-12-22", "n", "⭐", "Social : ton Zeni et son ami peuvent être ta photo de profil. C’est la photo de départ si tu n’as jamais changé la tienne, et elle suit ton Zeni quand tu l’habilles.", "Zeni"],
    ["2026-12-22", "c", "🎤", "Quiz : c’est maintenant ton Zeni, avec son ami, qui anime La Grande Bulle.", "Zeni"],
    ["2026-12-22", "n", "💬", "Social : le bouton Conversations réunit tes discussions récentes et tes messages non lus. Tu peux aussi y commencer une conversation avec un ami."],
    ["2026-12-22", "c", "🎮", "Salons : quand l’hôte lance la partie, tout le groupe arrive directement dans le jeu, sans invitation à accepter."],
    ["2026-12-22", "n", "⭐", "Zeni : crée le tien ! Choisis sa couleur, son motif, ce qui brille au bout de son antenne, ses accessoires et même un petit animal marin de ton aquarium comme compagnon. Tu le retrouves dans les histoires et les jeux, et plein de choses se gagnent en jouant. Son bouton « Chez Zeni » est sur la page Jeux : tu l’habilles et tu vois ses quêtes.", "Zeni"],
    ["2026-12-22", "c", "🏒", "Air hockey en ligne : quand vos deux téléphones n’arrivent pas à se relier, le message le dit clairement, avec un petit détail sur le réseau."],
    ["2026-12-22", "c", "🐟", "Galacfish : la course en ligne est retirée pour l’instant. Les niveaux, le mode zen, le mode infini et le classement restent."],
    ["2026-12-22", "f", "♟️", "En ligne : ta partie d’Échecs, de Dames ou de Motuiles en cours n’est plus remplacée par une nouvelle quand tu invites le même ami, et Motuiles s’ouvre bien depuis un salon."],
    ["2026-12-22", "f", "🐟", "Visite guidée : l’achat de ton premier poisson et l’étape du jardin fonctionnent de nouveau."],
    ["2026-12-22", "f", "🔍", "Regarde bien : dans la serre, plus aucun objet n’est entièrement caché derrière une grande feuille."],
    ["2026-12-22", "f", "🎄", "Tournade : les niveaux de fêtes 13 et 14 ont de vrais dessins."],
    ["2026-12-22", "f", "🌍", "Anglais : le nouveau jardin et une centaine de textes sont maintenant traduits."],
    ["2026-12-22", "f", "🔄", "Compte : ta progression est maintenant bien enregistrée en ligne, même si tu joues sur un seul appareil. Les copies de décorations, leur taille et leur rotation, ton jardin, tes étoiles et tes favoris ne se perdent plus d’un appareil à l’autre."],
    ["2026-12-22", "f", "🧩", "Jeux de mots : les niveaux de fêtes 11 à 20 de Mots cachés et les niveaux 46, 75 et 104 de Phrases mystères s’ouvrent de nouveau.", "Jeux de mots"],
    ["2026-12-22", "f", "🫧", "Bien joué : quand tu gagnes, la barre du haut et le plateau restent bien à leur place derrière la bulle.", "Jeux"],
    ["2026-12-22", "c", "🌙", "Aquariums : la nuit est en couleur. Chaque aquarium a sa teinte, la lune éclaire l’eau, et les plantes, les coraux et le plancton brillent doucement.", "Aquariums"],
    ["2026-12-22", "c", "🛍️", "Aquarium : la boutique et l’inventaire sont mieux rangés. Les animaux marins sont avec les poissons, « Décorations » garde celles du thème des aquariums, et « Trouvailles » réunit les plantes, les coraux et les objets surprenants. Presque chaque niveau ajoute une nouveauté dans les deux.", "Aquariums"],
    ["2026-12-22", "n", "🦆", "Aquarium : 50 nouvelles décorations, une de plus à chaque niveau de 1 à 50. Un xylophone où chaque coquillage joue sa note, un phare qui s’allume le soir, un appareil qui prend tes poissons en photo, un gramophone, un sous-marin, un théâtre d’ombres, une porte qui change de ciel, une station de lavage et un hamac pour tes poissons… Touche-les !", "Aquariums"],
    ["2026-12-22", "n", "🎉", "Quiz : nouveau mode en ligne « À vos bulles ! ». De 2 à 8 joueurs, 25 questions, et plus tu réponds vite, plus tu marques. Crée un salon ou entre un code.", "Quiz"],
    ["2026-12-21", "n", "🏆", "Quiz : nouveau mode « Qui veut gagner des bulles ? ». 15 questions de plus en plus dures, trois jokers, jusqu’à 200 bulles à gagner, et deux paliers où tu choisis de repartir avec tes bulles ou de les risquer.", "Quiz"],
    ["2026-12-21", "c", "🎷", "Quiz : la musique est plus calme et plus lente, pour mieux te concentrer sur les questions.", "Quiz"],
    ["2026-12-21", "f", "🎷", "Quiz : en revenant au salon, la musique ne joue plus en double pendant une seconde.", "Quiz"],
    ["2026-12-21", "n", "🎷", "Quiz : une musique swing qui grandit à chaque bonne réponse de suite, avec la foule de Zeni qui bat la mesure et des applaudissements à la fin.", "Quiz"],
    ["2026-12-21", "c", "🐠", "Aquarium : plus de clignotement quand tu fais glisser la vue."],
    ["2026-12-21", "n", "🐟", "Aquarium : les poissons prennent vie. Les cardinaux, les danios et les poissons-hachettes nagent en bancs, deux poissons jouent parfois à se poursuivre, d’autres se reposent près des plantes, fouillent au pied des rochers ou se blottissent dans l’anémone. Ils sont vifs le matin, plus calmes le soir et dorment la nuit, avec des reflets de lumière, des bulles et du sable qui se soulève.", "Aquariums"],
    ["2026-12-21", "c", "🌅", "Aquariums : des fonds plus beaux, avec un paysage plus proche et plus coloré, un sable plus doux et la lumière de la surface qui descend dans l’eau.", "Aquariums"],
    ["2026-12-21", "c", "🐠", "Aquariums : les bassins grandissent moins d’un aquarium à l’autre (Atlantide 1,1 × 1,1, Aquarium des étoiles 1,5 × 1,5), pour mieux voir tes poissons.", "Aquariums"],
    ["2026-12-21", "n", "🎆", "Quiz : 2 nouveaux sujets, Nouvel An (pendant les Fêtes) et Parler québécois, et 14 nouvelles questions dans chaque sujet. Toutes les questions ont été relues, les doublons retirés.", "Quiz"],
    ["2026-12-21", "c", "🫧", "Quiz : à la fin d’une série, Zeni te félicite avec ton score, et tu choisis de recommencer, de changer de quiz ou de revenir à l’accueil.", "Quiz"],
    ["2026-12-20", "c", "🔄", "Changer d’appareil : avec le même compte, tes tutoriels déjà vus, tes progrès dans tous les jeux, tes achats en bulles et tes records te suivent. Ton profil ne recule plus."],
    ["2026-12-20", "c", "🏅", "Profil : le Quiz compte maintenant tes bonnes réponses, une fois par question différente.", "Quiz"],
    ["2026-12-20", "f", "❄️", "Mémoire et Boule de neige : plus d’erreur quand tu quittes pendant une pause ou que tu passes en Respiration.", "Jeux"],
    ["2026-12-20", "n", "🫧", "Quiz : il a son propre salon, sorti des jeux de mots, avec 6 familles et leurs sujets et près de 900 questions, dont 217 drapeaux du monde et 468 nouvelles questions avec leur explication. Un toucher sur un sujet lance la partie, et rien ne bouge à l’écran quand tu réponds. Zeni anime « La Grande Bulle », un jeu télévisé devant une foule de Zeni qui fait la fête à chaque bonne réponse.", "Quiz"],
    ["2026-12-20", "c", "❓", "Quiz : 161 nouvelles questions écrites à la main, chacune avec son explication, à la place des questions répétitives (capitales, cris d’animaux, tables).", "Quiz"],
    ["2026-12-20", "c", "🔤", "Jeux de mots : nouveau décor sous l’eau, avec le jeu dans un hublot de cuivre et un plateau cerclé de cuivre.", "Jeux de mots"],
    ["2026-12-19", "c", "🪨", "Ricochets : le lancer suit mieux ton geste. Le même geste donne toujours le même lancer, un lancer doux fait un petit rebond ou quelques-uns au lieu de couler, et un deuxième doigt ne dévie plus la pierre.", "Ricochets"],
    ["2026-12-19", "n", "🎱", "Billard : l’ordinateur prépare son coup suivant comme un vrai joueur (force et effet choisis pour bien placer la blanche), et de nouveaux sons pour les chocs, les bandes, les poches et la queue.", "Billard"],
    ["2026-12-19", "c", "🎱", "Billard : la casse est plus puissante, le rétro et le coulé changent l’angle après la bande, le rétro tire plus fort, la ligne de visée suit l’effet de côté, et en ligne ton ami voit exactement ton coup.", "Billard"],
    ["2026-12-19", "n", "🏒", "Air hockey : la rondelle tombe sur la table au début de la partie et après chaque but, avec un petit rebond, au lieu du compte à rebours.", "Air hockey"],
    ["2026-12-19", "n", "🧀", "Pêche : le Roi des fromages peut sortir d’un coffre comme les autres légendaires, et un coffre peut maintenant donner un poisson épique du monde où tu pêches à la place des 50 bulles."],
    ["2026-12-19", "c", "🫧", "Bien joué : la victoire s’ouvre dans une grande bulle par-dessus ton plateau, avec un bouton Salon pour revenir au salon du jeu, et une petite bulle de la couleur de la bouteille quand tu en gagnes une."],
    ["2026-12-19", "c", "🔍", "Regarde bien : les 12 premiers niveaux ont 4 objets ou différences, les Différences du début sont bien plus visibles (objet remplacé, couleur franche, plus de vert sur vert) et toucher un objet ne valide plus son voisin."],
    ["2026-12-19", "c", "🌴", "Regarde bien : le tapis de la bibliothèque suit la perspective, l’allée de la serre s’arrête avant la vitre, et les arbres de la serre et du jardin japonais touchent bien le sol."],
    ["2026-12-19", "n", "🔎", "Différences : de nouvelles sortes au fil des niveaux, fenêtres allumées ou éteintes, pois et rayures, une bûche ou une planche en moins, une porte qui manque, un panneau penché.", "Regarde bien"],
    ["2026-12-19", "n", "🎱", "Billard en ligne : quand ton ami est à la table en même temps que toi, tu le vois viser en direct et son coup part tout de suite.", "Billard"],
    ["2026-12-19", "f", "🏒", "Air hockey en ligne : « Jouer » sur l’invitation d’un ami t’emmène directement à sa table, et le code à partager n’a plus que 5 caractères."],
    ["2026-12-19", "f", "🏒", "Air hockey : le jeu en ligne marche de nouveau, les boutons Créer un code, Entrer un code et Jouer répondent."],
    ["2026-12-19", "n", "🎉", "Déco de la semaine : quand tu la gagnes, un petit message te le dit à l’ouverture de Calmos, avec un bouton pour la voir."],
    ["2026-12-19", "c", "🔤", "Mot du jour : le classement Global montre tous les joueurs, et tes amis restent affichés à Aujourd’hui et Hier. En Privé, les résultats des amis sont cachés."],
    ["2026-12-19", "c", "🧩", "Motuiles, Échecs et Dames : une partie ouverte depuis Social ou « En cours » te ramène dans la ludothèque."],
    ["2026-12-19", "n", "🌍", "Calmos parle anglais : choisis English dans Réglages › Son et affichage (traduction encore en cours).", "Partout dans Calmos"],
    ["2026-12-18", "c", "🗂️", "Page des jeux : deux onglets en haut, « Tes derniers jeux » et « En cours » pour retrouver tes parties avec tes amis."],
    ["2026-12-18", "c", "🪐", "Profil : Fusion à gogo a maintenant un compteur pour chaque mode.", "Fusion à gogo"],
    ["2026-12-18", "c", "🃏", "Jeux de cartes : le bouton Skins s’affiche tout de suite avec le reste du salon."],
    ["2026-12-18", "c", "🧵", "Jeux de réflexion : le plateau est posé sur un feutre bleu bordé d’une fine ligne dorée, et le salon s’allège : plus de carte, de grands onglets soulignés d’or. Relie les points montre son logo, ou celui de ton skin, sous un ciel de constellations, et un nouveau skin Crépuscule coûte 50 bulles."],
    ["2026-12-17", "n", "🎨", "Relie les points : 3 skins à débloquer avec tes bulles (Néon doux, Aube pastel, Phares), qui changent le lobby et la grille."],
    ["2026-12-17", "c", "🔗", "Relie les points : les premiers niveaux montent en difficulté plus doucement."],
    ["2026-12-16", "n", "🔤", "Mot du jour tout neuf : tuiles de bois, clavier de galets, et les résultats de tes amis aujourd’hui et hier (avec un Bravo).", "Mot du jour"],
    ["2026-12-14", "n", "🍾", "Bouteilles à la mer : joue des niveaux, reçois des bouteilles et collectionne des cartes dans tes albums."],
    ["2026-12-14", "n", "🔁", "Échange tes cartes en double avec tes amis ou au Kiosque de Zeni.", "Bouteilles à la mer"],
    ["2026-12-14", "c", "🔤", "Motuiles et Carcaché : chaque mot posé et chaque manche comptent comme un niveau joué."],
    ["2026-12-14", "f", "🃏", "Carcaché : les emojis des cartes ne sautent plus."],
    ["2026-12-15", "c", "🍉", "Fusion à gogo : un seul visage, les fruits arrêtent de tourner sans fin, bouton des contrôles à droite."],
    ["2026-12-15", "f", "🍉", "Fusion à gogo : plus de flash en lançant une partie."],
    ["2026-12-15", "n", "🏒", "Air hockey en ligne plus fluide, avec revanche et un code à partager.", "Billard et air hockey"],
    ["2026-12-15", "c", "🎱", "Billard et air hockey : nouvel écran « En ligne avec un ami »."],
    ["2026-12-15", "f", "🕹️", "Plus de flash sombre en quittant la salle de jeux.", "Salle de jeux"],
    ["2026-12-15", "n", "🗓️", "Chaque samedi, le résumé de ta semaine dans les notifications.", "Ta semaine"],
    ["2026-12-16", "c", "🕹️", "Page des jeux : tes 10 derniers jeux défilent en haut, avec une image du jeu. Touche-en un pour l’ouvrir, ▶ pour jouer tout de suite."],
    ["2026-12-16", "c", "🎨", "Tes derniers jeux ont de nouvelles images : l’illustration du jeu sur son décor.", "Page des jeux"],
    ["2026-12-16", "c", "🔢", "Tes 6 derniers jeux montrent le niveau où tu es rendu.", "Page des jeux"],
    ["2026-12-19", "n", "⚓", "Nouvelle collection de cartes : Le port des amis.", "Bouteilles à la mer"],
    ["2026-12-19", "n", "🍲", "Pêche : nouveau monde Cuisine du géant, avec 100 poissons gourmands, les commandes de Zeni et de rares bulles de cuisson."],
    ["2026-12-19", "n", "❄️", "Déco de la semaine : la boule à neige de Zeni, à gagner ensemble au port des amis (350 niveaux)."],
    ["2026-12-19", "f", "🔍", "Regarde bien : chaque différence se voit vraiment, plus besoin d’indice pour finir un niveau."],
    ["2026-12-17", "n", "🔍", "Cherche et trouve devient Regarde bien : 12 mondes à explorer, un mode Différences, et Zeni pour te guider.", "Regarde bien"],
    ["2026-12-19", "n", "👍", "Les bravos de tes amis arrivent dans tes notifications, regroupés si tu en as reçu plusieurs.", "Social"],
    ["2026-12-19", "c", "🗓️", "Ta semaine : chaque jeu a sa carte à ses couleurs, les nouveautés d’abord.", "Ta semaine"],
    ["2026-12-19", "f", "🍉", "Fusion à gogo : Continuer en Planètes libère vraiment le bord, textes propres à Sous l’eau et à Noël, niveaux à score plus doux (5 000 pts au plus).", "Fusion à gogo"],
    ["2026-12-19", "f", "🐟", "Galacfish : sur tablette en paysage, le poisson va moins vite pour te laisser le temps de voir venir, règles qui parlent bien de la mer et des perles, et textes anglais complétés.", "Galacfish"],
    ["2026-12-20", "c", "⛵", "Bouchons au ponton : une petite poussée suffit pour avancer un bateau d’une case, un 2e doigt posé sur l’écran ne dérange plus le bateau que tu glisses, la sortie de Zeni ne compte plus comme un coup, et le niveau où tu en es s’ouvre tout de suite.", "Bouchons au ponton"],
    ["2026-12-20", "c", "🃏", "Carcaché : les adversaires Fort et Expert jouent enfin plus fort que Moyen (l’Expert compte les cartes et cherche les paires), tu choisis tes 2 cartes de départ, tu touches la défausse pour jeter une carte, une carte brille ✦ quand tu peux faire une paire, et les adversaires jouent plus vite.", "Carcaché"],
    ["2026-12-20", "c", "🏒", "Air hockey : ton maillet est plus gros et la table s’étire jusqu’aux bords de l’écran.", "Air hockey"],
    ["2026-12-20", "c", "🪸", "Déco de la semaine : si tu joues sur plusieurs appareils, ta part les additionne tous et ne baisse plus quand tu changes d’appareil."],
    ["2026-12-20", "c", "🎱", "Billard : le bouton Libre de la salle de jeux lance bien l’entraînement, et l’appli consomme moins de batterie."],
    ["2026-12-21", "c", "🫧", "Aquarium et jardin : quand une liste est vide, le message prend toute la largeur au lieu d’être coincé à gauche."],
    ["2026-12-21", "c", "🌿", "Jardin : les menus ressemblent à ceux de l’aquarium (même bouton pour fermer, on peut aussi glisser vers le bas ou toucher à côté), et les places pour planter n’apparaissent que quand tu plantes."],
    ["2026-12-22", "c", "🔊", "Sons : toutes les musiques et tous les effets sont au même volume, plus besoin de monter ou baisser le son en changeant de jeu."],
    ["2026-12-22", "n", "🎙️", "Qui veut gagner des bulles : télécharge la voix de Zeni pour l’entendre sans internet."],
    ["2026-12-26", "n", "🌊", "Nouvelle collection de cartes : Les gardiens de l’océan.", "Bouteilles à la mer"],
    ["2026-12-26", "c", "🎯", "Déco de la semaine : l’objectif passe à 800 niveaux au total."],
    ["2026-12-26", "n", "🕛", "Déco de la semaine : l’horloge de minuit."],
    ["2026-12-26", "f", "☁️", "Sauvegarde du compte : tous les poissons de la Mer de nuages te suivent d’un appareil à l’autre, comme tes niveaux et records d’arcade, de Ricochets et de Cuisine."],
    ["2026-12-28", "n", "🐳", "Nouveau jeu : plonge du lagon jusqu’aux abysses, 120 niveaux pour retrouver la perle géante.", "Matchalot", { p: 100, im: "matchalot", t: "Matchalot", s: "Nouveau jeu", c: "Plonge du lagon jusqu’aux abysses pour retrouver la perle géante.", a: "jeu:matchalot" }],
    ["2027-01-02", "n", "💎", "Nouvelle collection de cartes : Les trésors des abysses.", "Bouteilles à la mer"],
    ["2027-01-02", "n", "🪨", "Déco de la semaine : les galets 2027."],
    ["2027-01-09", "n", "🕹️", "Nouvelle collection de cartes : La salle d’arcade.", "Bouteilles à la mer"],
    ["2027-01-09", "n", "⛄", "Déco de la semaine : le bonhomme d’écume."],
    ["2027-01-16", "n", "🐟", "Nouvelle collection de cartes : Les bébés de la Pouponnière.", "Bouteilles à la mer"],
    ["2027-02-06", "n", "🐉", "Déco de la semaine : le dragon de corail, pour le Nouvel An chinois."],
    /* nouvelles pièces de Zeni : mêmes dates et mêmes nombres que DATES (shared/ui/zeni-joueur.js) */
    ["2026-12-26", "n", "🎩", "15 nouveautés pour ton Zeni, pour finir l’année : chapeau de fête, haut-de-forme, couronne, nuit étoilée et plus encore.", "Zeni"],
    ["2026-12-26", "n", "🐧", "Le Pack Polaire habille aussi ton Zeni : une capuche et un costume de manchot, et un poisson frais à tenir.", "Zeni"],
    ["2027-01-02", "n", "🎪", "15 nouveautés pour ton Zeni, entre l’hiver et le cirque : écharpe tricotée, masque de carnaval, confettis, nez rouge et plus encore.", "Zeni"],
    ["2027-01-09", "n", "🧁", "15 nouveautés pour ton Zeni, côté arcade et cuisine : écran et pupitre de jeu, crème et cerise, toque de chef et plus encore.", "Zeni"],
    ["2027-01-16", "n", "🔱", "15 nouveautés pour ton Zeni, venues de la mer : trident, bouclier de mosaïque, cape turquoise, scaphandre et plus encore.", "Zeni"],
    ["2027-01-23", "n", "🪷", "16 nouveautés pour ton Zeni, venues du jardin : un lotus où s’asseoir, une libellule, des carpes au vent, un motif pastèque et plus encore.", "Zeni"],
    ["2027-01-30", "n", "🌈", "16 nouveautés pour ton Zeni, dans le ciel : un avion en carton, un petit phare, un arc-en-ciel, une auréole et plus encore.", "Zeni"],
    ["2027-02-06", "n", "🐲", "Nouvel An lunaire : ton Zeni reçoit en cadeau la tête, l’habit et la queue de dragon, avec une lanterne sur sa perche.", "Zeni"],
  ];
  const J = 864e5,
    iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"),
    jl = (t) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / J),
    E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
    nom = (f) => {
      try {
        const n = cvNm(f);
        if (n) return n;
      } catch (e) {}
      return (window.SO && SO.P && SO.P[f] && SO.P[f].name) || "Un ami";
    };
  /* achats fermés (ACHATS_OUVERTS, boutique/produits.js) : les nouveautés de la clé et des packs ne se montrent pas */
  const VENTE = /clé de Zeni|Pack [A-ZÉ]|achat payé/;
  // samedi le plus récent (aujourd'hui si on est samedi)
  const samedi = (s) => {
    // la semaine change le samedi à 10 h : avant 10 h, le samedi d'aujourd'hui n'est pas encore commencé
    const d = s ? new Date(s + "T12:00:00") : new Date(Date.now() - 36e6);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
    return d;
  };
  function semaine(s) {
    const sa = samedi(s),
      di = new Date(sa.getTime() - 6 * J),
      a = iso(di),
      b = iso(sa),
      t0 = new Date(sa.getTime() - 7 * J).setHours(10, 0, 0, 0),
      t1 = new Date(sa).setHours(9, 59, 59, 999),
      j0 = jl(t0),
      j1 = jl(t1),
      nv = NV.filter((x) => x[0] >= a && x[0] <= b && (ACHATS_OUVERTS || !VENTE.test(x[3]))),
      grp = (m, ok) => {
        const g = {};
        Object.entries(m || {}).forEach(([k, v]) => {
          const i = k.indexOf("|"),
            f = k.slice(0, i);
          i > 0 && ok(k.slice(i + 1), v) && (g[f] = (g[f] || 0) + 1);
        });
        return Object.entries(g).sort((x, y) => y[1] - x[1]);
      };
    let nr = [],
      br = [];
    try {
      nr = grp(st.get("vt:nr", {}), (d) => +d >= j0 && +d <= j1);
      br = grp(st.get("nw:br", {}), (_, v) => v >= t0 && v <= t1);
    } catch (e) {}
    return { sa: b, nv, nr, br };
  }
  const pl = (n, s, p) => n + " " + (n > 1 ? p || s + "s" : s);
  /* Regroupe les lignes NV par jeu : 5e champ s'il existe, sinon ce qui précède « : » (« Fusion à gogo : … »), sinon « Partout dans Calmos ».
     Groupes avec une nouveauté d'abord (puis changé, puis corrigé), lignes rangées Nouveau → Changé → Corrigé dans chaque groupe. */
  const RG = { n: 0, c: 1, f: 2 };
  function groupes(nv) {
    const G = new Map();
    nv.forEach((v) => {
      let [d, t, i, x, g] = v;
      const m = !g && /^([^:]{2,40}) : (.+)$/.exec(x);
      m && ((g = m[1]), (x = m[2].charAt(0).toUpperCase() + m[2].slice(1)));
      g = g || "Partout dans Calmos";
      G.has(g) || G.set(g, { nom: g, ic: i, L: [], o: G.size });
      G.get(g).L.push([d, t, i, x]);
    });
    const R = [...G.values()];
    R.forEach((g) => {
      g.L.sort((a, b) => RG[a[1]] - RG[b[1]]);
      g.r = RG[g.L[0][1]];
      g.ic = g.L[0][2];
    });
    return R.sort((a, b) => a.r - b.r || ("Partout dans Calmos" === a.nom) - ("Partout dans Calmos" === b.nom) || a.o - b.o);
  }
  /* Nouveautés rangées de la plus grosse à la plus petite : les vedettes, puis un groupe par jeu pour les lignes sans vedette
     (celles d'un jeu qui a déjà sa vedette vont dans la fiche de celle-ci). */
  const sansJeu = (x, ...N) => {
    // « Pêche : le Lac… » sous le titre « Le Lac » : le nom du jeu n'est pas répété
    const m = /^([^:.!?]{2,30}) : (.+)$/.exec(x);
    return m && ["Nouveau jeu", ...N].some((n) => n && n.toLowerCase().replace(/s$/, "") === m[1].toLowerCase().replace(/s$/, "")) ? 1 : 0;
  };
  const dit = (x, ...N) => {
    const r = T(x),
      m = sansJeu(x, ...N) && /^[^:]{2,40}? ?: (.+)$/.exec(r);
    return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : r;
  };
  function vedettes(nv) {
    const G = groupes(nv.map((v) => v.slice(0, 5))),
      V = nv
        .filter((v) => "n" === v[1] && v[5])
        .sort((x, y) => y[5].p - x[5].p)
        .map((v) => ({ ...v[5], g: v[4] || v[5].t, x: v[3], ic: v[2], L: [] })),
      pris = new Set(V.map((v) => v.x));
    G.forEach((g) => {
      const L = g.L.filter((l) => !pris.has(l[3])),
        v = V.find((o) => o.g === g.nom);
      if (v) return void (v.L = L);
      const n = L.filter((l) => "n" === l[1]);
      n.length && V.push({ p: 0, t: g.nom, s: "", c: n[0][3], g: g.nom, x: n[0][3], ic: g.ic, L: L.filter((l) => l !== n[0]) });
    });
    return V;
  }
  const grosses = (nv, n) => vedettes(nv).filter((v) => v.p).slice(0, n);
  const resume = (nv) => {
    // « Matchalot, Port-Calmos et 32 autres nouveautés »
    const N = nv.filter((v) => "n" === v[1]).length,
      V = grosses(nv, 2),
      r = N - V.length;
    if (!V.length) return pl(nv.length, "nouveauté");
    return V.map((v) => T(v.t)).join(", ") + (r > 1 ? " " + T("et {n} autres nouveautés", { n: r }) : r ? " " + T("et une autre nouveauté") : "");
  };
  window.semNotif = () => {
    const sa = samedi();
    if (Date.now() - sa.setHours(10, 0, 0, 0) > 3 * J) return null;
    const w = semaine(),
      nb = w.br.reduce((s, x) => s + x[1], 0),
      L = [];
    w.nv.length && L.push(resume(w.nv));
    w.nr.length && L.push(1 === w.nr.length ? nom(w.nr[0][0]) + " a nourri tes poissons" : w.nr.length + " amis ont nourri tes poissons");
    nb && L.push(pl(nb, "bravo"));
    return L.length ? { id: "sem:" + w.sa, x: L.join(" · "), v: w.sa } : null;
  };
  /* Affichage « Hublot » : fond marin, chaque groupe prend le design de son jeu (couleurs --a/--b et logo du jeu dans un hublot
     en laiton) ; les groupes hors jeu ont leur propre design (DS) ; les corrections ont leur bande orange et une coche. */
  const P = () => window.PORT || {},
    POUCE = () => (window.PORT && PORT.POUCE) || "👍",
    svgOk = (x) => /^\s*</.test(x || ""),
    CAL = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="14" width="44" height="40" rx="8" fill="#fff"/><rect x="10" y="14" width="44" height="13" rx="6" fill="#ff7a6e"/><rect x="10" y="22" width="44" height="5" fill="#ff7a6e"/><rect x="19" y="9" width="5" height="11" rx="2.5" fill="#3a2a5a"/><rect x="40" y="9" width="5" height="11" rx="2.5" fill="#3a2a5a"/><g fill="#5fb8d0"><rect x="17" y="32" width="7" height="6" rx="1.5"/><rect x="28.5" y="32" width="7" height="6" rx="1.5"/><rect x="40" y="32" width="7" height="6" rx="1.5"/><rect x="17" y="42" width="7" height="6" rx="1.5"/><rect x="28.5" y="42" width="7" height="6" rx="1.5"/></g><rect x="40" y="42" width="7" height="6" rx="1.5" fill="#ffb84a"/></svg>`,
    VAGUE = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#2a8fc0"/><circle cx="44" cy="20" r="8" fill="#fff3c4"/><path d="M0 38q8-8 16 0t16 0 16 0 16 0v26H0z" fill="#5fd0e8"/><path d="M0 48q8-7 16 0t16 0 16 0 16 0v16H0z" fill="#1d6a9a"/></svg>`,
    CLE = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="currentColor"/><path d="M7 12.4l3.3 3.3L17.2 8.6" fill="none" stroke="#c8641e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    DS = {
      "Bouteilles à la mer": { a: "#7fc8ff", b: "#173f78", lg: () => (window.ctLogo ? ctLogo() : "🍾") },
      Social: { a: "#a08cf0", b: "#2e2f7e", lg: POUCE },
      "Ta semaine": { a: "#5fd0b4", b: "#14505a", lg: () => CAL },
      "Salle de jeux": { id: "sallejeux", a: "#5fd0a0", b: "#14302a" },
      "Partout dans Calmos": { a: "#8fe3ff", b: "#10406a", lg: () => VAGUE },
    },
    design = (g, ic) => {
      let j = null;
      try {
        const L = "undefined" != typeof ALL ? ALL : [],
          d = DS[g];
        j = (d && d.id && L.find((y) => y.id === d.id)) || g.split(/ et |, /).map((x) => L.find((y) => y.n && y.n.toLowerCase() === x.trim().toLowerCase())).find(Boolean);
      } catch (e) {}
      const d = DS[g] || {};
      let lg = "";
      try {
        lg = j && "function" == typeof gSv ? gSv(j) : d.lg ? d.lg() : "";
      } catch (e) {}
      return { a: (j && j.a) || d.a || "#8fe3ff", b: (j && j.b) || d.b || "#10406a", lg: svgOk(lg) ? lg : `<span class="sm-ej">${lg || ic}</span>` };
    },
    hublot = (lg, w, x = "") => `<span class="sm-hb${x}" style="width:${w}px;height:${w}px"><span>${svgOk(lg) ? lg : `<span class="sm-ej">${lg}</span>`}</span></span>`,
    av = (f) => {
      try {
        if (P().avatar) return P().avatar(f, (window.SO && SO.P && SO.P[f]) || {}, " sm-av");
      } catch (e) {}
      return `<span class="pt-av sm-av">${E(nom(f).charAt(0))}</span>`;
    },
    feuille = (lg, titre, sous, corps) => {
      const o0 = document.getElementById("semo");
      o0 && o0.remove();
      const o = document.createElement("div");
      o.className = "sm-ov";
      o.id = "semo";
      o.setAttribute("role", "dialog");
      o.setAttribute("aria-modal", "true");
      o.innerHTML = `<div class="sm-p"><div class="sm-hd">${hublot(lg, 58, " gd")}<div><h2>${titre}</h2><p>${sous}</p></div></div>${corps}<div class="sm-ac"><button class="sm-ok" data-a="semx">Merci !</button></div></div>`;
      o.addEventListener("click", (e) => {
        (e.target === o || e.target.closest("[data-a=semx]")) && o.remove();
      });
      document.body.appendChild(o);
      return o;
    },
    carte = (g, ic, corps) => {
      const d = design(g, ic);
      return `<div class="sm-c" style="--a:${d.a};--b:${d.b}"><div class="sm-ch">${hublot(d.lg, 46)}<b>${E(g)}</b></div>${corps}</div>`;
    },
    gensC = (g, ic, L, u1, uN) =>
      carte(g, ic, `<div class="sm-g">${L.map(([u, n]) => `<div class="sm-r">${av(u)}<b>${E(nom(u))}</b><em class="sm-n">${n > 1 ? n + " " + uN : "1 " + u1}</em></div>`).join("")}</div>`),
    total = () => {
      const tout = Object.values(brTous()),
        sem = tout.filter((t) => t >= Date.now() - 7 * J).length;
      return `<div class="sm-tot">${hublot(POUCE(), 46)}<span><b>${pl(tout.length, "bravo reçu", "bravos reçus")}</b><small>${sem ? "dont " + sem + " cette semaine" : "aucun cette semaine"}</small></span></div>`;
    };
  /* « Ta semaine », maquette A « À la une » (1er janv. 2027) : onglets Nouveautés / Améliorés / Réglés ; la plus grosse nouveauté en
     très grand, les suivantes en cartes, le reste en lignes. Toucher une nouveauté ouvre sa fiche (bouton pour y aller, Suivant). */
  const IMG = {
      Aquariums: "nouvelles/poissons.webp",
      Jardin: "nouvelles/jardin.webp",
      Histoire: "nouvelles/histoire.webp",
      Zeni: "nouvelles/zeni.webp",
      Jeux: "nouvelles/pagejeux.webp",
      Cartes: "cartes/img/con3.webp",
      "Bouteilles à la mer": "cartes/img/con3.webp",
      "Port-Calmos": "nouvelles/port.webp",
      "Mot du jour": "mots",
      Arcade: "sallearcade",
    },
    jeuDe = (g) => {
      try {
        return ALL.find((y) => y.n && y.n.toLowerCase() === g.toLowerCase()) || null;
      } catch (e) {
        return null;
      }
    },
    tuile = (g, ic) => {
      // pas d'image : le dessin du jeu (ou l'emoji) sur ses couleurs
      const d = design(g, ic);
      return `<span class="sv-tu" style="--a:${d.a};--b:${d.b}">${d.lg}</span>`;
    },
    image = (im, g, ic) => {
      const j = jeuDe(g),
        k = im || IMG[g] || (j && j.id),
        u = k && (/^data:|\.webp$/.test(k) ? k : window.FJI && FJI[k] && FJI[k][1]);
      return `<span class="sv-im">${u ? `<img src="${u}" alt="" decoding="async" data-g="${E(g)}" data-i="${E(ic || "")}">` : tuile(g, ic)}</span>`;
    },
    onglet = (v) => {
      const b = document.querySelector(`#nav [data-v=${v}]`);
      b && b.click();
    },
    ALLER = {
      jeu: (v) => act.open(v),
      nav: onglet,
      zeni: () => (ZJE.ouvrir({}), setTimeout(() => (document.querySelector("#zjo [data-vue=d]") || { click() {} }).click(), 60)), // sur « Décorer »
      cartes: () => ctMaree(),
      jardin: () => (onglet("aqua"), setTimeout(() => act.jdopen && act.jdopen(), 900)),
      peche: (v) => ((+v === 1 || st.get("pe:u" + v + "n", 0)) && st.set("pe:wd", +v), act.open("peche")), // monde pas encore ouvert : la pêche s'ouvre où il en est
      fusion: (v) => ((!v || plUnl(v)) && st.set("pl:mode", v), act.open("planetes")),
      quiz: (v) => (act.open("quiz"), setTimeout(() => "quiz" === cur && act.qzMode(v), 450)),
    },
    versOu = (v) => {
      // sans « a » : le jeu du groupe, sinon l'onglet où ça se passe
      const j = jeuDe(v.g);
      return v.a || (j ? "jeu:" + j.id : { Aquariums: "nav:aqua", Jardin: "jardin", Histoire: "nav:daily", Social: "nav:soc", Jeux: "nav:games", Zeni: "zeni", Cartes: "cartes", "Bouteilles à la mer": "cartes", "Mot du jour": "jeu:wordle", "Déco de la semaine": "nav:soc", Arcade: "jeu:sallearcade" }[v.g] || "");
    },
    FL = (d) => `<svg viewBox="0 0 10 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    DR = FL("M2 2l6 6-6 6"),
    GA = FL("M8 2L2 8l6 6"),
    X = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  window.semOpen = (s) => {
    const w = semaine(s),
      d = new Date(w.sa + "T12:00:00"),
      dd = new Date(d.getTime() - 6 * J),
      fr = (x, o) => x.toLocaleDateString("en" === Langue.code ? "en-CA" : "fr-CA", o),
      V = vedettes(w.nv),
      nb = (k) => w.nv.filter((x) => k === x[1]).length,
      par = (k) => groupes(w.nv.filter((x) => k === x[1]).map((v) => v.slice(0, 5))),
      amis =
        (w.nr.length ? `<h3 class="sm-h">Ils ont nourri tes poissons</h3>` + gensC("Ton aquarium", "🐟", w.nr, "fois", "fois") : "") +
        (w.br.length ? `<h3 class="sm-h">Bravos reçus</h3>` + gensC("Social", "👍", w.br, "bravo", "bravos") : ""),
      txt = (v) => `${v.s ? `<em class="sv-s">${E(T(v.s))}</em>` : ""}<b>${E(T(v.t))}</b><small>${E(dit(v.c, v.t, v.g))}</small>`,
      // gros = la 1re ; cartes = 70 et plus ; lignes = le reste
      gros = V.length && V[0].p ? [V[0]] : [],
      cartes = V.filter((v, i) => i && v.p >= 70),
      lignes = V.filter((v) => !gros.includes(v) && !cartes.includes(v)),
      bt = (v, c, t) => `<button class="${c}" data-s="f" data-i="${V.indexOf(v)}">${image(v.im, v.g, v.ic)}<span class="sv-t">${t || txt(v)}</span>${"sv-l" === c ? DR : ""}</button>`,
      une = () =>
        gros.map((v) => bt(v, "sv-g")).join("") +
        (cartes.length ? `<div class="sv-c">${cartes.map((v) => bt(v, "sv-m")).join("")}</div>` : "") +
        (lignes.length ? (gros.length ? `<h3 class="sv-h">Aussi cette semaine</h3>` : "") + `<div class="sv-r">${lignes.map((v) => bt(v, "sv-l", `<b>${E(T(v.t))}</b><small>${E(dit(v.c, v.t, v.g))}</small>`)).join("")}</div>` : "") +
        amis,
      mieux = () =>
        `<div class="sv-r">${par("c")
          .map((g) => {
            const t = `<b>${E(T(g.nom))}</b>`,
              L = g.L.map((l) => E(dit(l[3], g.nom)));
            return 1 === L.length
              ? `<div class="sv-l">${image("", g.nom, g.ic)}<span class="sv-t">${t}<small>${L[0]}</small></span></div>`
              : `<details class="sv-d"><summary class="sv-l">${image("", g.nom, g.ic)}<span class="sv-t">${t}<small>${E(T("{n} améliorations", { n: L.length }))}</small></span>${DR}</summary><ul>${L.map((x) => `<li>${x}</li>`).join("")}</ul></details>`;
          })
          .join("")}</div>`,
      regles = () =>
        `<ul class="sv-k">${par("f")
          .map((g) => `<li>${CLE}<div><b>${E(T(g.nom))}</b>${g.L.map((l) => `<p>${E(dit(l[3], g.nom))}</p>`).join("")}</div></li>`)
          .join("")}</ul>`,
      fiche = (i) => {
        const v = V[i],
          a = versOu(v),
          ET = { n: "Aussi nouveau", c: "Amélioré", f: "Réglé" };
        return `<div class="sv-sc"><div class="sv-hi">${image(v.im, v.g, v.ic)}<button class="sv-re" data-a="semr">${GA}<span>Ta semaine</span></button></div><div class="sv-co">${v.s ? `<em class="sv-s">${E(T(v.s))}</em>` : ""}<h2>${E(T(v.t))}</h2><p>${E(dit(v.x, v.t, v.g))}</p>${
          v.L.length ? `<h3 class="sv-h">Dans le détail</h3>${v.L.slice(0, 6).map((l) => `<div class="sv-x"><em class="${l[1]}">${ET[l[1]]}</em><span>${E(dit(l[3], v.t, v.g))}</span></div>`).join("")}` : ""
        }</div></div><div class="sv-pi">${a ? `<button class="sm-ok" data-s="v" data-i="${i}">${/^(jeu|peche|fusion|quiz):/.test(a) && "jeu:medit" !== a ? "Jouer" : "Y aller"}</button>` : ""}${V.length > 1 ? `<button class="sv-su" data-s="f" data-i="${(i + 1) % V.length}">Suivant</button>` : ""}</div>`;
      },
      O = [V.length || amis ? ["n", "Nouveautés", 0, une] : 0, nb("c") ? ["c", "Améliorés", nb("c"), mieux] : 0, nb("f") ? ["f", "Réglés", nb("f"), regles] : 0].filter(Boolean),
      o0 = document.getElementById("semo"),
      o = document.createElement("div");
    o0 && o0.remove();
    o.className = "sm-ov sv-ov";
    o.id = "semo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Ta semaine");
    o.innerHTML = `<div class="sm-p sv-p"><div class="sv-li"><div class="sv-hd"><div><h2>Ta semaine</h2><p>${T("du {a} au {b}", { a: fr(dd, { day: "numeric", month: "long" }), b: fr(d, { day: "numeric", month: "long" }) })}</p></div><button class="sv-fe" data-a="semx" aria-label="Fermer">${X}</button></div>${
      O.length > 1 ? `<div class="sv-o" role="tablist">${O.map((x) => `<button role="tab" data-s="o" data-i="${x[0]}"><span>${x[1]}</span>${x[2] ? `<i>${x[2]}</i>` : ""}</button>`).join("")}</div>` : ""
    }<div class="sv-sc sv-b"></div></div><div class="sv-fi" hidden></div></div>`;
    const q = (x) => o.querySelector(x),
      va = (k) => {
        const x = O.find((y) => y[0] === k);
        q(".sv-b").innerHTML = x ? x[3]() : `<p class="sm-vide">Une semaine tranquille. Rien de nouveau ici.</p>`;
        q(".sv-b").scrollTop = 0;
        o.querySelectorAll('[data-s="o"]').forEach((b) => b.setAttribute("aria-selected", b.dataset.i === k));
      },
      ouvre = (i) => {
        q(".sv-li").hidden = i >= 0;
        q(".sv-fi").hidden = !(i >= 0);
        q(".sv-fi").innerHTML = i >= 0 ? fiche(i) : "";
      };
    // image absente (hors ligne, ancienne version) : la fiche peinte du jeu, sinon son dessin
    o.addEventListener(
      "error",
      (e) => {
        const im = e.target;
        if (!im.matches || !im.matches(".sv-im img")) return;
        const j = jeuDe(im.dataset.g),
          u = j && window.FJI && FJI[j.id] && FJI[j.id][1];
        u && im.getAttribute("src") !== u ? (im.src = u) : (im.parentNode.innerHTML = tuile(im.dataset.g, im.dataset.i));
      },
      !0,
    );
    o.addEventListener("click", (e) => {
      if (e.target === o || e.target.closest("[data-a=semx]")) return o.remove();
      if (e.target.closest("[data-a=semr]")) return ouvre(-1);
      const b = e.target.closest("[data-s]");
      if (!b) return;
      if ("o" === b.dataset.s) return va(b.dataset.i);
      if ("f" === b.dataset.s) return ouvre(+b.dataset.i);
      const [k, x] = versOu(V[+b.dataset.i]).split(":");
      o.remove();
      try {
        ALLER[k](x);
      } catch (r) {}
    });
    document.body.appendChild(o);
    va(O.length ? O[0][0] : "");
  };
  /* la ligne « Ta semaine » de la cloche, en carte avec les images des plus grosses nouveautés (modules-demarrage.js) ; "" = ligne ordinaire */
  window.semCarte = (sa, x) => {
    const V = grosses(semaine(sa).nv, 3);
    return V.length < 3
      ? ""
      : `<span class="sv-cl"><span class="sv-cm">${V.map((v) => image(v.im, v.g, v.ic)).join("")}</span><span class="sv-ct"><span><strong>Ta semaine est arrivée</strong><u>${E(x)}</u></span><u class="v">Voir</u></span></span>`;
  };
  /* le petit message en haut de l'écran : l'image de la plus grosse nouveauté à la place de l'emoji */
  window.semVignette = (sa) => {
    const v = grosses(semaine(sa).nv, 1)[0];
    return v ? image(v.im, v.g, v.ic) : "";
  };
  DS["Ton aquarium"] = { a: "#5ad6dc", b: "#0f4f6e", lg: () => "🐟" };
  const s = document.createElement("style");
  s.textContent = `.sm-ov{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:rgba(3,14,30,.6)}
.sm-p{width:min(520px,100%);box-sizing:border-box;max-height:calc(calc(100dvh / var(--zp, 1)) - 24px);overflow:auto;margin:0 8px calc(8px + env(safe-area-inset-bottom,0px));padding:18px 14px 14px;border-radius:26px;background:#0b2a4a;color:#fff;font-family:"Nunito Sans",system-ui,sans-serif;box-shadow:0 0 0 3px #c99a4a,0 -8px 30px rgba(0,10,30,.5);text-align:left}
.sm-hd{display:flex;align-items:center;gap:14px;margin:0 2px 10px}.sm-hd h2{margin:0;font:900 23px/1.1 "Nunito Sans",system-ui,sans-serif;color:#fff}.sm-hd p{margin:3px 0 0;font-size:13.5px;font-weight:700;color:#a9cbe6}
.sm-hb{flex:none;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe3a0,#c99a4a 45%,#7a531c);box-shadow:0 3px 6px rgba(0,0,0,.35)}
.sm-hb>span{width:80%;height:80%;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#0a1f3a;box-shadow:inset 0 2px 5px rgba(0,0,0,.5)}
.sm-hb>span>svg{width:100%;height:100%;display:block}.sm-hb>span>svg[viewBox="0 0 24 24"]{width:78%;height:78%}.sm-hb>span>svg.ctb-fd{position:static;width:100%;height:100%}
.sm-hb.gd>span{background:#fff}
.sm-ej{font-size:24px;line-height:1}.sm-hb.gd .sm-ej{font-size:30px}
.sm-h{margin:14px 4px 8px;font:900 14px "Nunito Sans",system-ui,sans-serif;color:#8fd0f0}
.sm-c{border-radius:20px;padding:10px 12px 8px;margin:0 0 10px;color:#fff;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 45%,var(--b)),var(--b));border:1.5px solid color-mix(in srgb,var(--a) 55%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 6px 14px rgba(0,0,0,.25)}
.sm-ch{display:flex;align-items:center;gap:10px}.sm-ch b{font-size:16.5px;font-weight:900;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.sm-g{margin:6px 0 2px}.sm-r{display:flex;align-items:center;gap:10px;padding:6px 2px}.sm-r+.sm-r{border-top:1px solid rgba(255,255,255,.15)}.sm-r b{flex:1;min-width:0;font-size:15px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sm-av{width:36px;height:36px;flex:none;color:#fff;font-weight:900}
.sm-n{flex:none;padding:2px 10px;border-radius:999px;background:var(--a);color:var(--b);font:900 12.5px "Nunito Sans",system-ui,sans-serif;font-style:normal}
.sm-tot{display:flex;align-items:center;gap:12px;margin:2px 0 0;padding:10px 12px;border-radius:20px;background:linear-gradient(165deg,#8a72e8,#3a3f9e);box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}.sm-tot b{display:block;font-size:18px;font-weight:900}.sm-tot small{font-size:12.5px;font-weight:800;color:#e4ddff}
.sm-vide{margin:8px 4px 14px;font-weight:700;color:#cfe6f7}
.sm-ac{display:flex;justify-content:flex-end;margin-top:12px}.sm-ok{border:0;border-radius:999px;height:44px;padding:0 22px;font:900 15px "Nunito Sans",system-ui,sans-serif;color:#3a2410;background:linear-gradient(180deg,#ffe3a0,#d9a441);box-shadow:inset 0 -3px 0 #9a6a22,0 3px 8px rgba(0,0,0,.3)}
.sv-p{display:flex;flex-direction:column;padding:0;overflow:hidden;height:calc(calc(100dvh / var(--zp, 1)) - 24px);height:min(880px,calc(calc(100dvh / var(--zp, 1)) - 24px));border-radius:28px}
.sv-li,.sv-fi{flex:1;min-height:0;display:flex;flex-direction:column}.sv-li[hidden],.sv-fi[hidden]{display:none}
.sv-p button{font-family:inherit;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sv-hd{display:flex;align-items:center;gap:12px;padding:14px 14px 12px}.sv-hd>div{flex:1;min-width:0}
.sv-hd h2,.sv-co h2{margin:0;font:700 27px/1.1 Fraunces,Georgia,serif;color:#fff}.sv-hd p{margin:3px 0 0;font-size:14px;font-weight:700;color:#b9d6ee}
.sv-fe{flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#1b4570;display:grid;place-items:center}.sv-fe svg{width:18px;height:18px}
.sv-o{display:flex;gap:4px;margin:0 14px 12px;padding:4px;border-radius:999px;background:#071d35}
.sv-o button{flex:1 1 auto;min-height:44px;padding:0 8px;border:0;border-radius:999px;background:none;color:#cfe3f4;font-size:14px;font-weight:800;white-space:nowrap}
.sv-o i{font-style:normal;margin-left:5px;opacity:.8}.sv-o [aria-selected=true]{background:#ffd07a;color:#3a2410}
.sv-sc{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}.sv-sc::-webkit-scrollbar{display:none}.sv-b{padding:0 14px 18px}
.sv-im{display:block;overflow:hidden;background:#123a61}.sv-im img{display:block;width:100%;height:100%;object-fit:cover}
.sv-tu{display:grid;place-items:center;width:100%;height:100%;background:linear-gradient(160deg,color-mix(in srgb,var(--a) 55%,var(--b)),var(--b))}.sv-tu svg{height:74%;width:auto;max-width:80%}.sv-tu .sm-ej{font-size:30px}
.sv-g,.sv-m{display:block;width:100%;padding:0;border:0;overflow:hidden;background:#14406a;text-align:left}
.sv-t b,.sv-t small,.sv-s{display:block}.sv-t small{font-weight:700;color:#cfe3f4}
.sv-g{border-radius:22px}.sv-g .sv-im{height:clamp(190px,58vw,270px)}.sv-g .sv-t{display:block;padding:13px 15px 15px}.sv-g b{margin-top:8px;font:700 27px/1.1 Fraunces,Georgia,serif}.sv-g small{margin-top:5px;font-size:15.5px;line-height:1.35}
.sv-g .sv-s,.sv-co .sv-s{width:max-content;max-width:100%;padding:3px 11px;border-radius:999px;background:#ffd98a;color:#3a2410;font:900 13px/1.5 "Nunito Sans",system-ui,sans-serif}
.sv-c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.sv-m{border-radius:18px;display:flex;flex-direction:column}.sv-m .sv-im{flex:none;width:100%;height:112px}.sv-m .sv-t{display:block;padding:9px 11px 12px}
.sv-m:last-child:nth-child(odd){grid-column:1/-1}.sv-m .sv-s{font:800 12.5px/1.3 "Nunito Sans",system-ui,sans-serif;color:#ffd98a}.sv-m b{margin-top:2px;font:700 18px/1.15 Fraunces,Georgia,serif}.sv-m small{margin-top:4px;font-size:13.5px;line-height:1.3}
.sv-h{margin:20px 2px 10px;font:700 19px/1.2 Fraunces,Georgia,serif;color:#fff}
.sv-r{display:flex;flex-direction:column;gap:8px}.sv-l{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:7px;border:0;border-radius:16px;background:#10355a;text-align:left;color:#fff}
.sv-l .sv-im{flex:none;width:88px;height:62px;border-radius:11px}.sv-l .sv-t{flex:1;min-width:0}.sv-l b{font-size:15.5px;line-height:1.2;font-weight:900}.sv-l small{margin-top:3px;font-size:13.5px;line-height:1.3}
button.sv-l small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sv-l>svg{flex:none;width:10px;height:16px;margin-right:6px;color:#8fc3e6}
.sv-d{border-radius:16px;background:#10355a}.sv-d summary{list-style:none;cursor:pointer}.sv-d summary::-webkit-details-marker{display:none}.sv-d summary>svg{transition:transform .2s}.sv-d[open] summary>svg{transform:rotate(90deg)}
.sv-d ul{margin:0;padding:2px 14px 12px 28px}.sv-d li{padding:5px 0;font-size:14px;line-height:1.35;font-weight:700;color:#e3f0fa}
.sv-k{margin:0;padding:4px 14px;border-radius:18px;background:#10355a;list-style:none}.sv-k li{display:flex;gap:11px;padding:11px 0}.sv-k li+li{border-top:1px solid #1f4c78}.sv-k svg{flex:none;width:22px;height:22px;margin-top:1px;color:#fff}.sv-k b{font-size:15px;font-weight:900}.sv-k p{margin:2px 0 0;font-size:14px;line-height:1.35;font-weight:700;color:#cfe3f4}.sv-k p+p{margin-top:7px}
.sv-hi{position:relative}.sv-hi .sv-im{height:clamp(200px,64vw,300px)}
.sv-re{position:absolute;left:12px;top:12px;display:flex;align-items:center;gap:7px;min-height:44px;padding:0 17px 0 13px;border:0;border-radius:999px;background:#0b2a4a;font-size:15px;font-weight:900}.sv-re svg{width:10px;height:16px}
.sv-co{padding:16px 16px 20px}.sv-co h2{margin-top:9px;font-size:29px}.sv-co>p{margin:8px 0 0;font-size:16px;line-height:1.45;font-weight:700;color:#e3f0fa}
.sv-x{margin-top:8px;padding:10px 13px;border-radius:14px;background:#14406a;font-size:14.5px;line-height:1.36;font-weight:700;color:#fff}.sv-x em{display:block;font-style:normal;font-size:12.5px;font-weight:900;color:#ffd98a}.sv-x em.c{color:#a9dcf5}.sv-x em.f{color:#8fe6c8}
.sv-pi{display:flex;gap:10px;padding:12px 14px 14px;background:#071d35}.sv-p .sv-pi button{flex:1;min-height:50px;border:0;border-radius:999px;font-size:16.5px;font-weight:900}.sv-p .sv-pi .sm-ok{color:#3a2410}.sv-su{background:#1b4570}
.sv-s{font-style:normal}
.nti.sv-nt{display:block!important;padding:8px!important}.sv-cl{display:block!important;width:100%;overflow:hidden;border-radius:18px;background:#0b2a4a;box-shadow:0 0 0 2.5px #c99a4a;color:#fff}
.sv-cl .sv-cm{display:grid!important;grid-template:84px 84px/2fr 1fr;gap:3px}.sv-cl .sv-cm .sv-im{display:block!important;min-width:0}.sv-cl .sv-cm .sv-im:first-child{grid-row:1/3}.sv-cm .sv-im img{object-position:74% center}
.sv-cl .sv-ct{display:flex!important;flex-direction:row!important;align-items:center;gap:12px;padding:11px 13px 13px;text-align:left}.sv-ct>span{flex:1;min-width:0}.sv-ct strong{display:block;font:700 19px/1.15 Fraunces,Georgia,serif;color:#fff}.sv-ct u{text-decoration:none}
.sv-ct strong+u{display:block;margin-top:3px;font-size:14px;line-height:1.3;font-weight:700;color:#cfe3f4}.sv-ct .v{flex:none;padding:10px 17px;border-radius:999px;background:#ffd07a;color:#3a2410;font:900 15px/1.2 "Nunito Sans",system-ui,sans-serif}
#ntt i.sv-vi{width:64px;height:52px;padding:0;overflow:hidden;border-radius:11px}#ntt .sv-vi .sv-im{display:block;width:100%;height:100%}#ntt .sv-vi .sv-im img{object-position:74% center}
@media (min-width:700px){.sv-ov{align-items:center}.sv-p{width:min(640px,100%);margin:0 8px}.sv-g .sv-im{height:300px}.sv-g .sv-im img{object-position:50% 78%}.sv-m .sv-im{height:150px}}
@media (min-width:700px) and (max-height:700px){.sv-g .sv-im,.sv-hi .sv-im{height:220px}}`;
  document.head.appendChild(s);
  setTimeout(() => {
    act.semx = () => {
      const o = document.getElementById("semo");
      o && o.remove();
    };
  }, 500);
  /* Sur le téléphone (APK avec @capacitor/local-notifications) : notification locale le samedi à 10 h, nouveautés seulement (replanifiée à chaque ouverture ; aucune si la semaine n'en a pas)
     (réglage « Résumé du samedi » dans Notifications, clé sem de nt:p), qui ouvre semOpen quand on la touche. */
  const LN = () => {
    const C = window.Capacitor;
    return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LocalNotifications;
  };
  async function tel() {
    const L = LN();
    if (!L) return;
    try {
      const p = Object.assign({ on: 1, sem: 1 }, st.get("nt:p", {}) || {}),
        on = !!(p.on && p.sem),
        q = await L.getPending(),
        la = (q.notifications || []).some((n) => 7001 === n.id);
      if (!on) return void (la && (await L.cancel({ notifications: [{ id: 7001 }] })));
      const pr = new Date();
      pr.setHours(10, 0, 0, 0);
      pr.setDate(pr.getDate() + ((6 - pr.getDay() + 7) % 7));
      pr.getTime() <= Date.now() && pr.setDate(pr.getDate() + 7);
      const nv = semaine(iso(pr)).nv,
        n = nv.length,
        V = grosses(nv, 4),
        v = V[0],
        reste = nv.filter((x) => "n" === x[1]).length - V.length,
        cle = iso(pr) + ":" + n + ":" + V.map((x) => x.t).join();
      if (!n) return void (la && (await L.cancel({ notifications: [{ id: 7001 }] })));
      if (la && cle === st.get("sem:pl", "")) return;
      let r = await L.checkPermissions();
      if ("granted" !== r.display && !st.get("sem:ask", 0)) {
        st.set("sem:ask", 1);
        r = await L.requestPermissions();
      }
      if ("granted" !== r.display) return;
      la && (await L.cancel({ notifications: [{ id: 7001 }] }));
      await L.schedule({
        notifications: [
          {
            id: 7001,
            title: v ? (v.s && v.s !== v.t ? T(v.s) + " : " : "") + T(v.t) : T("Les nouveautés de la semaine"),
            body: v ? resume(nv) : pl(n, "nouveauté") + " dans Calmos cette semaine. Touche pour voir le résumé.",
            ...(v ? { largeBody: [...V.slice(1).map((x) => T(x.t) + " : " + dit(x.c)), reste > 1 ? T("et {n} autres nouveautés", { n: reste }) : ""].filter(Boolean).join("\n") } : {}),
            schedule: { at: pr, allowWhileIdle: !0 },
            extra: { k: "sem" },
          },
        ],
      });
      st.set("sem:pl", cle);
    } catch (e) {}
  }
  window.semTel = tel;
  setTimeout(() => {
    const L = LN();
    if (!L) return;
    try {
      L.addListener("localNotificationActionPerformed", (e) => {
        const x = e && e.notification && e.notification.extra;
        x && "sem" === x.k && setTimeout(() => window.semOpen && semOpen(), 600);
      });
    } catch (e) {}
    tel();
  }, 9000);
  /* Bravos reçus (nw:br, rempli sans lecture Firestore de plus) : une notification « Bravos reçus » qui regroupe ceux pas encore vus
     (nw:bl = déjà montrés, partagé entre les appareils, deja-vu.js : pour chaque ami, l'heure de son dernier bravo vu, et une
     case par aquarium ; au premier passage, tout l'existant est noté comme vu ; nw:brv = l'ancienne liste, reprise une fois). La toucher ouvre le résumé (qui, combien). */
  const brTous = () => st.get("nw:br", {}) || {};
  const brAq = (k) => /\|aq.$/.test(k); // bravo à un aquarium : son heure est celle de l'appareil, pas celle de l'ami
  const brNote = (L, v) => {
    const r = Object.assign({}, v);
    L.forEach(([k, t]) => {
      const f = k.slice(0, k.indexOf("|"));
      brAq(k) ? (r[k] = 1) : f && +t > (r[f] || 0) && (r[f] = +t);
    });
    return r;
  };
  const brVus = () => {
    let v = st.get("nw:bl", null);
    if (v) return v;
    const a = st.get("nw:brv", null);
    if (!a && !(window.SO && SO.got && DVU.debut())) return null; // appareil neuf : les bravos reçus ne sont pas encore lus
    v = brNote(Object.entries(brTous()).filter(([k]) => !a || a[k]), {});
    st.set("nw:bl", v);
    return v;
  };
  const brNeufs = () => {
    const v = brVus();
    return v ? Object.entries(brTous()).filter(([k, t]) => !(brAq(k) ? v[k] : +t <= (v[k.slice(0, k.indexOf("|"))] || 0))) : [];
  };
  window.brVu = () => {
    const v = brVus();
    v && st.set("nw:bl", brNote(Object.entries(brTous()), v));
  };
  st.get("nw:brv", null) && brVus();
  const parAmi = (L) => {
    const g = {};
    L.forEach(([k]) => {
      const f = k.slice(0, k.indexOf("|"));
      f && (g[f] = (g[f] || 0) + 1);
    });
    return Object.entries(g).sort((x, y) => y[1] - x[1]);
  };
  window.brNotif = () => {
    const N = brNeufs();
    if (!N.length) return null;
    const A = parAmi(N),
      n = N.length,
      cle = [...N.map(([k]) => k).sort().join()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36), // la même sur tous les appareils
      qui =
        1 === A.length
          ? nom(A[0][0])
          : 2 === A.length
            ? nom(A[0][0]) + " et " + nom(A[1][0])
            : nom(A[0][0]) + ", " + nom(A[1][0]) + " et " + pl(A.length - 2, "autre ami", "autres amis");
    return { id: "br:" + n + ":" + cle, x: (1 === A.length ? qui + " t’a donné " : qui + " t’ont donné ") + (1 === n ? "un bravo" : n + " bravos"), v: "" };
  };
  window.brOpen = () => {
    const N = brNeufs(),
      A = parAmi(N);
    window.brVu();
    feuille(
      POUCE(),
      "Bravos reçus",
      N.length ? pl(N.length, "nouveau bravo", "nouveaux bravos") + " depuis ta dernière visite" : "Rien de nouveau depuis ta dernière visite",
      (A.length ? gensC("Social", "👍", A, "bravo", "bravos") : "") + total(),
    );
  };
  window.SEM = { NV, semaine, groupes, vedettes };
  document.getElementById("ntp") && window.ntVu && ntVu(); // cloche ouverte pendant le chargement : la carte avec images remplace la ligne
})();
