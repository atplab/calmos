// Quiz (id « quiz ») : questions écrites QZ (culture générale, rangées par catégorie dans games/quiz/categories.js) et QZX (fêtes, en mode Noël), chacune avec son explication ; drapeaux QZD dans games/quiz/drapeaux.js ; tirage qzDeck par catégorie, écran pQuiz (plateau La Grande Bulle : games/quiz/plateau.js).
const QZ = LGD("QZ", [
  [
    "Quelle est la capitale de l’Australie ?",
    ["Canberra", "Sydney", "Melbourne", "Perth"],
    "Canberra a été choisie comme compromis entre Sydney et Melbourne.",
  ],
  [
    "Quel est le plus grand océan du monde ?",
    ["L’océan Pacifique", "L’océan Atlantique", "L’océan Indien", "L’océan Arctique"],
    "Il couvre environ un tiers de la surface de la Terre.",
  ],
  [
    "Qui a peint la Joconde ?",
    ["Léonard de Vinci", "Michel-Ange", "Raphaël", "Botticelli"],
    "Elle est exposée au musée du Louvre, à Paris.",
  ],
  [
    "Quelle planète est surnommée la planète rouge ?",
    ["Mars", "Vénus", "Jupiter", "Mercure"],
    "Sa couleur vient de l’oxyde de fer présent à sa surface.",
  ],
  ["Combien de côtés a un hexagone ?", ["6", "5", "7", "8"], "Les abeilles construisent les alvéoles de leurs ruches en forme d’hexagone."],
  [
    "Quel est le plus long fleuve de France ?",
    ["La Loire", "La Seine", "Le Rhône", "La Garonne"],
    "La Loire mesure environ 1 000 km.",
  ],
  [
    "Dans quel pays se trouve le Machu Picchu ?",
    ["Le Pérou", "Le Mexique", "La Bolivie", "Le Chili"],
    "Cette cité inca est perchée dans les Andes.",
  ],
  [
    "Quel gaz les plantes absorbent-elles pour la photosynthèse ?",
    ["Le dioxyde de carbone", "L’oxygène", "L’azote", "L’hélium"],
    "Elles captent le CO₂ et rejettent de l’oxygène.",
  ],
  [
    "Qui a écrit « Le Petit Prince » ?",
    ["Antoine de Saint-Exupéry", "Jules Verne", "Victor Hugo", "Albert Camus"],
    "Le livre est paru en 1943 et a été traduit dans des centaines de langues.",
  ],
  [
    "Quel est l’animal terrestre le plus rapide ?",
    ["Le guépard", "Le lion", "L’antilope", "Le cheval"],
    "Il peut dépasser 100 km/h sur de courtes distances.",
  ],
  [
    "En quelle année l’être humain a-t-il marché sur la Lune pour la première fois ?",
    ["1969", "1965", "1972", "1959"],
    "Neil Armstrong a posé le pied sur la Lune en juillet 1969.",
  ],
  [
    "Quelle langue compte le plus de locuteurs natifs dans le monde ?",
    ["Le mandarin", "L’anglais", "L’espagnol", "Le hindi"],
    "Près d’un milliard de personnes l’ont pour langue maternelle. En comptant ceux qui l’apprennent, c’est l’anglais qui est le plus parlé.",
  ],
  ["Combien de joueurs une équipe de soccer aligne-t-elle sur le terrain ?", ["11", "10", "9", "12"], "Dix joueurs de champ et un gardien de but."],
  ["Quel est le symbole chimique de l’or ?", ["Au", "Or", "Ag", "Fe"], "Au vient du mot latin « aurum »."],
  ["Quelle ville est surnommée la Ville lumière ?", ["Paris", "Lyon", "Rome", "Vienne"], "Le surnom viendrait de son éclairage public, l’un des premiers d’Europe, et de son rôle au siècle des Lumières."],
  [
    "Combien de touches compte un piano standard ?",
    ["88", "76", "92", "100"],
    "52 touches blanches et 36 touches noires.",
  ],
  [
    "Quel est le plus grand mammifère du monde ?",
    ["La baleine bleue", "L’éléphant d’Afrique", "La girafe", "Le requin-baleine"],
    "Elle peut mesurer près de 30 mètres.",
  ],
  ["Quel pays a la forme d’une botte ?", ["L’Italie", "L’Espagne", "La Grèce", "Le Portugal"], "Au bout de la botte, la Sicile ressemble à un ballon prêt à être frappé."],
  [
    "Qui a atteint l’Amérique en 1492 pour le compte de l’Espagne ?",
    ["Christophe Colomb", "Magellan", "Vasco de Gama", "Jacques Cartier"],
    "Il pensait avoir atteint les Indes, d’où le nom d’« Indiens » donné aux peuples d’Amérique.",
  ],
  ["Combien de cordes a une guitare classique ?", ["6", "4", "5", "7"], "Elles sont en nylon, alors que la guitare folk a des cordes en métal."],
  [
    "À quelle température l’eau bout-elle au niveau de la mer ?",
    ["100 °C", "90 °C", "110 °C", "120 °C"],
    "C’est à la pression atmosphérique normale.",
  ],
  [
    "Quel peintre a réalisé « La Nuit étoilée » ?",
    ["Vincent van Gogh", "Claude Monet", "Paul Cézanne", "Pablo Picasso"],
    "Il l’a peinte en 1889.",
  ],
  [
    "Quel est le plus petit pays du monde ?",
    ["Le Vatican", "Monaco", "Saint-Marin", "Le Liechtenstein"],
    "Il couvre à peine plus de 0,4 km².",
  ],
  [
    "Quelle est la capitale du Canada ?",
    ["Ottawa", "Toronto", "Montréal", "Québec"],
    "Ottawa se trouve en Ontario, juste en face du Québec.",
  ],
  ["Combien d’os compte le squelette d’un adulte ?", ["206", "186", "226", "256"], "Un bébé en a près de 300 à la naissance : certains se soudent en grandissant."],
  [
    "Qui a écrit « Les Misérables » ?",
    ["Victor Hugo", "Émile Zola", "Alexandre Dumas", "Gustave Flaubert"],
    "Le roman a été publié en 1862.",
  ],
  [
    "Quelle planète est connue pour ses anneaux spectaculaires ?",
    ["Saturne", "Mars", "Mercure", "Vénus"],
    "Ses anneaux sont faits surtout de morceaux de glace et de roche.",
  ],
  [
    "Quel est le plus vaste désert chaud du monde ?",
    ["Le Sahara", "Le Gobi", "Le Kalahari", "L’Atacama"],
    "Il s’étend sur environ 9 millions de km².",
  ],
  [
    "En quelle année a débuté la Révolution française ?",
    ["1789", "1799", "1769", "1815"],
    "La prise de la Bastille a eu lieu le 14 juillet 1789.",
  ],
  [
    "Quel est le plus grand organe du corps humain ?",
    ["La peau", "Le foie", "Le cerveau", "Les poumons"],
    "Chez un adulte, la peau couvre entre 1,5 et 2 m².",
  ],
  ["Quelle est la monnaie du Japon ?", ["Le yen", "Le won", "Le yuan", "Le baht"], "Son symbole est ¥."],
  [
    "Quelle est la plus haute montagne du monde ?",
    ["L’Everest", "Le K2", "Le mont Blanc", "Le Kilimandjaro"],
    "Elle culmine à environ 8 849 mètres.",
  ],
  [
    "Quel animal pond des œufs tout en allaitant ses petits ?",
    ["L’ornithorynque", "Le kangourou", "La chauve-souris", "Le pingouin"],
    "Il vit en Australie et a un bec qui ressemble à celui d’un canard.",
  ],
  [
    "Combien de minutes compte une journée ?",
    ["1 440", "1 240", "1 640", "1 340"],
    "24 heures × 60 minutes.",
  ],
  ["Quel fleuve traverse Le Caire ?", ["Le Nil", "Le Tigre", "Le Congo", "Le Niger"], "C’est l’un des plus longs fleuves du monde, avec environ 6 650 km."],
  [
    "Quel est l’élément chimique le plus abondant de l’univers ?",
    ["L’hydrogène", "L’hélium", "L’oxygène", "Le carbone"],
    "Il forme environ les trois quarts de la matière ordinaire de l’univers.",
  ],
  [
    "Quel peintre est célèbre pour ses séries de nymphéas ?",
    ["Claude Monet", "Édouard Manet", "Auguste Renoir", "Edgar Degas"],
    "Il les a peints dans son jardin de Giverny.",
  ],
  [
    "Quelle feuille figure sur le drapeau du Canada ?",
    ["L’érable", "Le chêne", "Le bouleau", "Le peuplier"],
    "C’est une feuille d’érable à onze pointes.",
  ],
  [
    "Quel est le plus grand récif corallien du monde ?",
    ["La Grande Barrière de corail", "Le récif de Belize", "Le récif de la mer Rouge", "Le récif de Floride"],
    "Il se trouve au large de l’Australie et mesure plus de 2 000 km.",
  ],
  [
    "Quel est le plus grand pays du monde par sa superficie ?",
    ["La Russie", "Le Canada", "La Chine", "Les États-Unis"],
    "Elle s’étend sur environ 17 millions de km², en Europe et en Asie.",
  ],
  [
    "Quel est le deuxième plus grand pays du monde par sa superficie ?",
    ["Le Canada", "La Chine", "Le Brésil", "L’Australie"],
    "Il couvre près de 10 millions de km².",
  ],
  [
    "Combien de provinces compte le Canada ?",
    ["10", "8", "12", "13"],
    "Il compte aussi 3 territoires : le Yukon, les Territoires du Nord-Ouest et le Nunavut.",
  ],
  [
    "Quel est le plus grand des Grands Lacs ?",
    ["Le lac Supérieur", "Le lac Michigan", "Le lac Huron", "Le lac Ontario"],
    "C’est le plus grand lac d’eau douce du monde par sa superficie.",
  ],
  [
    "Sur quel continent se trouve le désert de l’Atacama ?",
    ["L’Amérique du Sud", "L’Afrique", "L’Asie", "L’Océanie"],
    "Il est au Chili, et c’est l’un des déserts les plus secs du monde.",
  ],
  [
    "Quel pays compte le plus d’habitants ?",
    ["L’Inde", "La Chine", "Les États-Unis", "L’Indonésie"],
    "Elle a dépassé la Chine en 2023, selon les estimations de l’ONU.",
  ],
  [
    "Quel détroit sépare l’Europe de l’Afrique ?",
    ["Le détroit de Gibraltar", "Le Bosphore", "Le détroit de Béring", "La Manche"],
    "À son point le plus étroit, il mesure environ 14 km.",
  ],
  [
    "Quel détroit sépare l’Asie de l’Amérique ?",
    ["Le détroit de Béring", "Le détroit de Gibraltar", "Le détroit de Magellan", "Le Bosphore"],
    "Il sépare la Russie de l’Alaska, sur environ 82 km.",
  ],
  [
    "Quelle grande ville est construite sur deux continents ?",
    ["Istanbul", "Le Caire", "Moscou", "Athènes"],
    "Le Bosphore la coupe en deux, entre l’Europe et l’Asie.",
  ],
  [
    "Quel est le point le plus profond des océans ?",
    ["La fosse des Mariannes", "La fosse de Porto Rico", "La fosse des Tonga", "La fosse du Japon"],
    "Elle descend à près de 11 000 mètres, dans l’océan Pacifique.",
  ],
  [
    "Quel océan borde la côte est du Canada ?",
    ["L’océan Atlantique", "L’océan Pacifique", "L’océan Arctique", "L’océan Indien"],
    "Le Pacifique borde l’ouest du pays, et l’Arctique le nord.",
  ],
  [
    "Quelle est la plus grande île de la Méditerranée ?",
    ["La Sicile", "La Sardaigne", "Chypre", "La Corse"],
    "Elle fait partie de l’Italie et abrite l’Etna, un grand volcan actif.",
  ],
  [
    "Quelles chutes célèbres se trouvent entre le Canada et les États-Unis ?",
    ["Les chutes du Niagara", "Les chutes Victoria", "Les chutes d’Iguazú", "Le Salto Ángel"],
    "La rivière Niagara relie le lac Érié au lac Ontario.",
  ],
  [
    "Quelle est la plus haute chute d’eau du monde ?",
    ["Le Salto Ángel", "Les chutes du Niagara", "Les chutes Victoria", "Les chutes d’Iguazú"],
    "Au Venezuela, son eau tombe de près de 980 mètres.",
  ],
  [
    "Dans quel pays se trouve la ville de Marrakech ?",
    ["Le Maroc", "L’Algérie", "La Tunisie", "L’Égypte"],
    "On la surnomme la ville rouge, pour la couleur de ses murs.",
  ],
  [
    "Quel fleuve traverse Paris ?",
    ["La Seine", "La Loire", "Le Rhône", "La Garonne"],
    "Elle se jette dans la Manche, près du Havre.",
  ],
  [
    "Quel est le plus long fleuve du Canada ?",
    ["Le Mackenzie", "Le Saint-Laurent", "Le Yukon", "Le Fraser"],
    "Il coule vers l’océan Arctique, dans les Territoires du Nord-Ouest.",
  ],
  [
    "Quel fleuve relie les Grands Lacs à l’océan Atlantique ?",
    ["Le Saint-Laurent", "Le Mississippi", "L’Hudson", "Le Mackenzie"],
    "Il passe par Montréal et par Québec.",
  ],
  [
    "Quelles montagnes marquent la limite entre l’Europe et l’Asie, en Russie ?",
    ["L’Oural", "Les Alpes", "Les Carpates", "Les Pyrénées"],
    "Elles s’étendent sur environ 2 500 km du nord au sud.",
  ],
  [
    "Quel pays est surnommé le pays du Soleil-Levant ?",
    ["Le Japon", "La Chine", "La Corée du Sud", "La Thaïlande"],
    "Son nom japonais, Nihon, signifie « origine du soleil ».",
  ],
  [
    "Combien d’États comptent les États-Unis ?",
    ["50", "48", "51", "52"],
    "Les deux derniers, l’Alaska et Hawaï, ont été ajoutés en 1959.",
  ],
  [
    "Dans quelle mer flotte-t-on presque sans effort, tant elle est salée ?",
    ["La mer Morte", "La mer Méditerranée", "La mer Rouge", "La mer Noire"],
    "Son eau est près de dix fois plus salée que celle de l’océan.",
  ],
  [
    "Quel est le continent le plus froid ?",
    ["L’Antarctique", "L’Asie", "L’Europe", "L’Amérique du Nord"],
    "On y a mesuré environ −89 °C en 1983, à la station Vostok.",
  ],
  [
    "Quelle ville du Canada est encore entourée de remparts ?",
    ["Québec", "Montréal", "Halifax", "Ottawa"],
    "C’est la seule ville au nord du Mexique dont les murs fortifiés existent encore.",
  ],
  [
    "Dans quelle ville se trouve la tour CN ?",
    ["Toronto", "Montréal", "Vancouver", "Calgary"],
    "Elle mesure 553 mètres de haut.",
  ],
  [
    "Quelle est la formule chimique de l’eau ?",
    ["H₂O", "CO₂", "O₂", "NaCl"],
    "Deux atomes d’hydrogène et un atome d’oxygène.",
  ],
  [
    "Combien de planètes compte le système solaire ?",
    ["8", "9", "7", "10"],
    "Pluton est classée planète naine depuis 2006.",
  ],
  [
    "Quelle est la planète la plus proche du Soleil ?",
    ["Mercure", "Vénus", "Mars", "La Terre"],
    "Une année y dure seulement 88 jours terrestres.",
  ],
  [
    "Quelle est la plus grande planète du système solaire ?",
    ["Jupiter", "Saturne", "Neptune", "Uranus"],
    "Plus de 1 300 Terre pourraient tenir à l’intérieur.",
  ],
  [
    "Quelle est la planète la plus chaude du système solaire ?",
    ["Vénus", "Mercure", "Mars", "Jupiter"],
    "Son épaisse atmosphère retient la chaleur : il y fait plus de 460 °C.",
  ],
  [
    "Combien de temps la lumière du Soleil met-elle pour atteindre la Terre ?",
    ["Environ 8 minutes", "Environ 8 secondes", "Environ 1 heure", "Environ 1 jour"],
    "Elle parcourt environ 150 millions de kilomètres.",
  ],
  [
    "Quel métal est liquide à température ambiante ?",
    ["Le mercure", "Le plomb", "L’étain", "L’aluminium"],
    "On l’utilisait autrefois dans les thermomètres.",
  ],
  [
    "Quel est le symbole chimique du fer ?",
    ["Fe", "Fr", "Ir", "F"],
    "Il vient du latin « ferrum ».",
  ],
  [
    "Quel est le symbole chimique du sodium ?",
    ["Na", "So", "Sd", "S"],
    "Il vient de son nom latin, « natrium ».",
  ],
  [
    "Quel gaz forme la plus grande partie de l’air ?",
    ["L’azote", "L’oxygène", "Le dioxyde de carbone", "L’argon"],
    "Il forme environ 78 % de l’air, contre 21 % pour l’oxygène.",
  ],
  [
    "Quelle force nous retient au sol ?",
    ["La gravité", "Le magnétisme", "L’électricité", "Le frottement"],
    "Isaac Newton en a décrit les lois au XVIIᵉ siècle.",
  ],
  [
    "À quelle vitesse environ voyage la lumière ?",
    ["300 000 km par seconde", "300 km par seconde", "30 000 km par seconde", "3 millions de km par seconde"],
    "Plus précisément, 299 792 km par seconde dans le vide.",
  ],
  [
    "Quel organe pompe le sang dans tout le corps ?",
    ["Le cœur", "Le foie", "Les poumons", "Les reins"],
    "Il bat environ 100 000 fois par jour.",
  ],
  [
    "Quel est le plus petit os du corps humain ?",
    ["L’étrier", "La rotule", "Le coccyx", "La phalange du petit orteil"],
    "Il se trouve dans l’oreille et mesure environ 3 mm.",
  ],
  [
    "Quel groupe sanguin peut être donné à presque tout le monde ?",
    ["O négatif", "AB positif", "A positif", "B négatif"],
    "C’est pourquoi on l’appelle le donneur universel.",
  ],
  [
    "Quelle vitamine la peau fabrique-t-elle grâce au soleil ?",
    ["La vitamine D", "La vitamine C", "La vitamine A", "La vitamine B12"],
    "Elle aide le corps à fixer le calcium dans les os.",
  ],
  [
    "Combien de dents a un adulte, en général ?",
    ["32", "28", "30", "36"],
    "Ce nombre compte les quatre dents de sagesse.",
  ],
  [
    "Quel savant a formulé la théorie de la relativité ?",
    ["Albert Einstein", "Isaac Newton", "Galilée", "Marie Curie"],
    "Sa formule la plus célèbre est E = mc².",
  ],
  [
    "Qui a découvert la pénicilline ?",
    ["Alexander Fleming", "Louis Pasteur", "Marie Curie", "Robert Koch"],
    "Il l’a découverte par hasard en 1928, dans une boîte de culture oubliée.",
  ],
  [
    "Quelle scientifique a reçu deux prix Nobel dans deux sciences différentes ?",
    ["Marie Curie", "Rosalind Franklin", "Ada Lovelace", "Lise Meitner"],
    "En physique en 1903, puis en chimie en 1911.",
  ],
  [
    "Qui a mis au point le premier vaccin contre la rage ?",
    ["Louis Pasteur", "Alexander Fleming", "Edward Jenner", "Robert Koch"],
    "Il l’a donné pour la première fois à un enfant en 1885.",
  ],
  [
    "Comment appelle-t-on un animal qui mange des plantes et de la viande ?",
    ["Un omnivore", "Un herbivore", "Un carnivore", "Un insectivore"],
    "L’ours, le cochon et l’humain sont omnivores.",
  ],
  [
    "Quelle partie de la plante puise l’eau dans le sol ?",
    ["Les racines", "Les feuilles", "Les fleurs", "Les fruits"],
    "L’eau monte ensuite jusqu’aux feuilles par la tige.",
  ],
  [
    "Que mesure un baromètre ?",
    ["La pression de l’air", "La température", "L’humidité", "La vitesse du vent"],
    "Une pression qui baisse annonce souvent du mauvais temps.",
  ],
  [
    "Combien de pattes a une araignée ?",
    ["8", "6", "10", "12"],
    "Les insectes en ont six : l’araignée n’est donc pas un insecte.",
  ],
  [
    "Combien de temps la Lune met-elle environ pour faire le tour de la Terre ?",
    ["Environ 27 jours", "Environ 7 jours", "Environ 365 jours", "Environ 24 heures"],
    "Le cycle de ses phases, lui, dure environ 29 jours et demi.",
  ],
  [
    "Quelle est l’étoile la plus proche de la Terre ?",
    ["Le Soleil", "Proxima du Centaure", "Sirius", "L’étoile polaire"],
    "Juste après lui vient Proxima du Centaure, à 4,2 années-lumière.",
  ],
  [
    "Qu’est-ce qu’une année-lumière ?",
    ["Une distance", "Une durée", "Une vitesse", "Une couleur"],
    "C’est la distance que la lumière parcourt en un an, environ 9 500 milliards de km.",
  ],
  [
    "Quelle couche de l’atmosphère nous protège des rayons UV du Soleil ?",
    ["La couche d’ozone", "La couche de nuages", "La couche de vapeur d’eau", "La couche de poussière"],
    "Elle se trouve entre 15 et 35 km d’altitude environ.",
  ],
  [
    "Combien de couleurs compte-t-on traditionnellement dans un arc-en-ciel ?",
    ["7", "5", "6", "8"],
    "Rouge, orange, jaune, vert, bleu, indigo et violet.",
  ],
  [
    "Combien de temps la Terre met-elle pour tourner sur elle-même ?",
    ["Environ 24 heures", "Environ 12 heures", "Environ 30 jours", "Environ 365 jours"],
    "Faire le tour du Soleil lui prend environ 365 jours et un quart.",
  ],
  [
    "Combien de cœurs a une pieuvre ?",
    ["3", "1", "2", "8"],
    "Deux envoient le sang vers les branchies, le troisième vers le reste du corps.",
  ],
  [
    "De quelle couleur est le sang d’une pieuvre ?",
    ["Bleu", "Rouge", "Vert", "Jaune"],
    "Il transporte l’oxygène grâce au cuivre, et non au fer.",
  ],
  [
    "Quel est le plus grand poisson du monde ?",
    ["Le requin-baleine", "Le grand requin blanc", "La raie manta", "Le thon rouge"],
    "Il peut dépasser 12 mètres, mais ne mange que du plancton et de petits poissons.",
  ],
  [
    "Comment respirent les poissons ?",
    ["Avec des branchies", "Avec des poumons", "Par leurs écailles", "Par leurs nageoires"],
    "Les branchies captent l’oxygène dissous dans l’eau.",
  ],
  [
    "Combien de bras ont la plupart des étoiles de mer ?",
    ["5", "4", "6", "8"],
    "Si elle en perd un, elle peut le faire repousser.",
  ],
  [
    "Chez quel animal est-ce le mâle qui porte les petits ?",
    ["L’hippocampe", "Le dauphin", "La tortue de mer", "La pieuvre"],
    "La femelle dépose ses œufs dans une poche sur le ventre du mâle.",
  ],
  [
    "Les coraux sont…",
    ["Des animaux", "Des plantes", "Des roches", "Des algues"],
    "Ce sont de petits animaux qui vivent en colonies et fabriquent un squelette de calcaire.",
  ],
  [
    "Quel poisson orange et blanc vit à l’abri des anémones de mer ?",
    ["Le poisson-clown", "Le poisson-chirurgien", "Le poisson-ange", "Le poisson-lune"],
    "Une couche de mucus le protège des piqûres de l’anémone.",
  ],
  [
    "Quel animal marin change de couleur en un instant pour se cacher ?",
    ["La seiche", "La méduse", "L’étoile de mer", "La moule"],
    "Des milliers de petites cellules de sa peau changent de couleur en une fraction de seconde.",
  ],
  [
    "De quoi une méduse est-elle faite à environ 95 % ?",
    ["D’eau", "De graisse", "De muscles", "De sel"],
    "Elle n’a ni cerveau, ni cœur, ni os.",
  ],
  [
    "Quelle baleine est célèbre pour ses longs chants ?",
    ["La baleine à bosse", "Le cachalot", "Le béluga", "L’orque"],
    "Les mâles répètent des chants qui peuvent durer des heures.",
  ],
  [
    "Quel oiseau est le plus rapide en piqué ?",
    ["Le faucon pèlerin", "L’aigle royal", "L’hirondelle", "Le goéland"],
    "En piqué, il peut dépasser 300 km/h.",
  ],
  [
    "Quel est le plus grand oiseau du monde ?",
    ["L’autruche", "L’émeu", "Le condor", "L’albatros"],
    "Elle ne vole pas, mais elle court à environ 70 km/h.",
  ],
  [
    "Quel oiseau a les plus grandes ailes ?",
    ["L’albatros hurleur", "Le condor des Andes", "L’aigle royal", "Le pélican"],
    "Ses ailes ouvertes peuvent mesurer plus de 3 mètres.",
  ],
  [
    "Combien de temps dure environ la gestation d’une éléphante ?",
    ["Près de 22 mois", "9 mois", "12 mois", "6 mois"],
    "C’est la plus longue gestation de tous les mammifères terrestres.",
  ],
  [
    "Quel animal fabrique la soie ?",
    ["Le ver à soie", "L’abeille", "La fourmi", "La coccinelle"],
    "C’est en fait une chenille, qui tisse son cocon d’un seul long fil.",
  ],
  [
    "Comment appelle-t-on la transformation d’une chenille en papillon ?",
    ["La métamorphose", "La mue", "La germination", "La photosynthèse"],
    "Elle se fait à l’intérieur d’une chrysalide.",
  ],
  [
    "Quel arbre produit des glands ?",
    ["Le chêne", "L’érable", "Le sapin", "Le bouleau"],
    "Les écureuils en font des réserves pour l’hiver.",
  ],
  [
    "Combien de litres de sève d’érable faut-il environ pour faire un litre de sirop ?",
    ["Environ 40", "Environ 2", "Environ 10", "Environ 100"],
    "On fait bouillir la sève longtemps pour que l’eau s’évapore.",
  ],
  [
    "Quel mammifère passe presque toute sa vie suspendu aux arbres, très lentement ?",
    ["Le paresseux", "Le koala", "Le lémurien", "L’orang-outan"],
    "Il ne descend de son arbre qu’environ une fois par semaine.",
  ],
  [
    "Le koala se nourrit presque seulement des feuilles de quel arbre ?",
    ["L’eucalyptus", "Le bambou", "Le chêne", "Le pin"],
    "Ces feuilles donnent peu d’énergie, alors il dort jusqu’à 20 heures par jour.",
  ],
  [
    "Que mange surtout le panda géant ?",
    ["Du bambou", "Du poisson", "Des fruits", "Des insectes"],
    "Il peut en manger plus de 12 kg par jour.",
  ],
  [
    "Quel est le seul mammifère capable de vraiment voler ?",
    ["La chauve-souris", "L’écureuil volant", "Le phalanger volant", "Le galéopithèque"],
    "Les autres, comme l’écureuil volant, ne font que planer.",
  ],
  [
    "Combien de bosses a un dromadaire ?",
    ["Une", "Deux", "Trois", "Aucune"],
    "Le chameau de Bactriane, lui, en a deux.",
  ],
  [
    "Que contient la bosse d’un chameau ?",
    ["De la graisse", "De l’eau", "De l’air", "Du lait"],
    "C’est une réserve d’énergie pour les longs jours sans nourriture.",
  ],
  [
    "De quelle couleur est la peau d’un ours polaire, sous ses poils ?",
    ["Noire", "Blanche", "Rose", "Grise"],
    "Ses poils sont transparents et creux, et paraissent blancs.",
  ],
  [
    "Quel est le plus grand animal terrestre ?",
    ["L’éléphant d’Afrique", "Le rhinocéros blanc", "L’hippopotame", "La girafe"],
    "Un mâle peut peser plus de 6 tonnes.",
  ],
  [
    "Combien de vertèbres a le cou d’une girafe ?",
    ["7", "12", "20", "30"],
    "Autant qu’un humain : chacune est simplement très longue.",
  ],
  [
    "Où vivent les kangourous à l’état sauvage ?",
    ["En Australie", "En Afrique", "En Amérique du Sud", "En Asie"],
    "Le petit grandit plusieurs mois dans la poche de sa mère.",
  ],
  [
    "Quel oiseau figure sur la pièce canadienne de 1 dollar ?",
    ["Le plongeon huard", "La bernache du Canada", "Le harfang des neiges", "Le geai bleu"],
    "C’est pourquoi on surnomme cette pièce le huard.",
  ],
  [
    "Quel animal figure sur la pièce canadienne de 5 cents ?",
    ["Le castor", "Le caribou", "L’orignal", "L’ours noir"],
    "Le castor est l’un des emblèmes officiels du Canada.",
  ],
  [
    "En quelle année le mur de Berlin est-il tombé ?",
    ["1989", "1991", "1985", "1979"],
    "Il séparait Berlin-Est et Berlin-Ouest depuis 1961.",
  ],
  [
    "Quel paquebot a coulé en 1912 après avoir heurté un iceberg ?",
    ["Le Titanic", "Le Lusitania", "Le Britannic", "Le Queen Mary"],
    "C’était son premier voyage, de Southampton vers New York.",
  ],
  [
    "Quel empereur français a fini sa vie en exil sur l’île de Sainte-Hélène ?",
    ["Napoléon Iᵉʳ", "Charlemagne", "Napoléon III", "Louis XIV"],
    "Il y est mort en 1821.",
  ],
  [
    "Quel roi de France était surnommé le Roi-Soleil ?",
    ["Louis XIV", "Louis XVI", "Henri IV", "François Iᵉʳ"],
    "Il a fait agrandir le château de Versailles.",
  ],
  [
    "Qui a fondé la ville de Québec en 1608 ?",
    ["Samuel de Champlain", "Jacques Cartier", "Cavelier de La Salle", "Frontenac"],
    "C’est l’une des plus anciennes villes d’Amérique du Nord.",
  ],
  [
    "En quelle année est née la Confédération canadienne ?",
    ["1867", "1759", "1900", "1931"],
    "Elle réunissait d’abord quatre provinces : l’Ontario, le Québec, la Nouvelle-Écosse et le Nouveau-Brunswick.",
  ],
  [
    "Quel peuple a construit le Colisée ?",
    ["Les Romains", "Les Grecs", "Les Égyptiens", "Les Perses"],
    "Il pouvait accueillir environ 50 000 spectateurs.",
  ],
  [
    "Quelle reine d’Égypte s’est alliée à Jules César puis à Marc Antoine ?",
    ["Cléopâtre", "Néfertiti", "Hatchepsout", "Néfertari"],
    "Elle a été la dernière reine de l’Égypte antique.",
  ],
  [
    "Quel pays a offert la statue de la Liberté aux États-Unis ?",
    ["La France", "Le Royaume-Uni", "L’Espagne", "L’Italie"],
    "Elle a été inaugurée à New York en 1886.",
  ],
  [
    "Qui a été le premier humain à voyager dans l’espace ?",
    ["Youri Gagarine", "Neil Armstrong", "Buzz Aldrin", "John Glenn"],
    "Il a fait le tour de la Terre en 1961.",
  ],
  [
    "Quel peuple a inventé l’écriture cunéiforme ?",
    ["Les Sumériens", "Les Égyptiens", "Les Grecs", "Les Romains"],
    "Ils écrivaient sur des tablettes d’argile, en Mésopotamie, il y a plus de 5 000 ans.",
  ],
  [
    "Qui a inventé l’imprimerie à caractères mobiles en Europe ?",
    ["Gutenberg", "Léonard de Vinci", "Galilée", "Isaac Newton"],
    "Il l’a mise au point vers 1450, à Mayence, en Allemagne.",
  ],
  [
    "Quelle expédition a réalisé le premier tour du monde ?",
    ["Celle de Magellan", "Celle de Christophe Colomb", "Celle de James Cook", "Celle de Jacques Cartier"],
    "Magellan est mort en route, et Juan Sebastián Elcano a terminé le voyage en 1522.",
  ],
  [
    "Quel explorateur a remonté le fleuve Saint-Laurent en 1535 ?",
    ["Jacques Cartier", "Samuel de Champlain", "Christophe Colomb", "Jean Cabot"],
    "Le mot « Canada » vient d’un mot iroquoien qui veut dire « village ».",
  ],
  [
    "Quelle merveille du monde antique se trouvait à Alexandrie ?",
    ["Le phare", "Les jardins suspendus", "Le colosse", "Le mausolée"],
    "Il guidait les navires vers le port, en Égypte.",
  ],
  [
    "Laquelle des sept merveilles du monde antique est encore debout ?",
    ["La grande pyramide de Gizeh", "Le phare d’Alexandrie", "Le colosse de Rhodes", "Les jardins suspendus de Babylone"],
    "C’est aussi la plus ancienne des sept, bâtie il y a environ 4 500 ans.",
  ],
  [
    "Quel pays a été le premier à donner le droit de vote à toutes les femmes ?",
    ["La Nouvelle-Zélande", "La France", "Les États-Unis", "Le Royaume-Uni"],
    "C’était en 1893.",
  ],
  [
    "Qui a composé « La Flûte enchantée » ?",
    ["Mozart", "Beethoven", "Bach", "Vivaldi"],
    "Il l’a écrite en 1791, l’année de sa mort.",
  ],
  [
    "Quel compositeur a continué à composer en devenant sourd ?",
    ["Beethoven", "Mozart", "Chopin", "Haydn"],
    "Il a écrit sa Neuvième symphonie alors qu’il était presque totalement sourd.",
  ],
  [
    "Qui a composé « Les Quatre Saisons » ?",
    ["Vivaldi", "Bach", "Haendel", "Mozart"],
    "Ce sont quatre concertos pour violon, publiés en 1725.",
  ],
  [
    "Combien de musiciens compte un quatuor ?",
    ["4", "3", "5", "6"],
    "Un quatuor à cordes réunit deux violons, un alto et un violoncelle.",
  ],
  [
    "Combien de notes différentes compte la gamme do, ré, mi… ?",
    ["7", "8", "5", "12"],
    "Do, ré, mi, fa, sol, la, si, puis le do recommence plus haut.",
  ],
  [
    "Quel instrument à cordes se joue assis, posé au sol entre les jambes ?",
    ["Le violoncelle", "Le violon", "L’alto", "La mandoline"],
    "Il tient sur une pique posée au sol, et se joue avec un archet.",
  ],
  [
    "Quel sculpteur a créé « Le Penseur » ?",
    ["Auguste Rodin", "Michel-Ange", "Camille Claudel", "Edgar Degas"],
    "La statue devait d’abord orner une grande porte, « La Porte de l’Enfer ».",
  ],
  [
    "Qui a peint le plafond de la chapelle Sixtine ?",
    ["Michel-Ange", "Raphaël", "Léonard de Vinci", "Botticelli"],
    "Il y a travaillé de 1508 à 1512.",
  ],
  [
    "Quel peintre espagnol a inventé le cubisme avec Georges Braque ?",
    ["Pablo Picasso", "Salvador Dalí", "Francisco de Goya", "Joan Miró"],
    "Ils l’ont lancé au début du XXᵉ siècle, en montrant les objets sous plusieurs angles à la fois.",
  ],
  [
    "Quel peintre est célèbre pour ses montres molles ?",
    ["Salvador Dalí", "René Magritte", "Pablo Picasso", "Joan Miró"],
    "On les voit dans « La Persistance de la mémoire », peint en 1931.",
  ],
  [
    "Qui a écrit « Vingt Mille Lieues sous les mers » ?",
    ["Jules Verne", "Victor Hugo", "Alexandre Dumas", "Émile Zola"],
    "On y suit le capitaine Nemo et son sous-marin, le Nautilus.",
  ],
  [
    "Qui a écrit « Les Trois Mousquetaires » ?",
    ["Alexandre Dumas", "Victor Hugo", "Jules Verne", "Honoré de Balzac"],
    "Le jeune d’Artagnan y rejoint Athos, Porthos et Aramis.",
  ],
  [
    "Qui a écrit la série « Harry Potter » ?",
    ["J. K. Rowling", "J. R. R. Tolkien", "C. S. Lewis", "Roald Dahl"],
    "Le premier tome est paru en 1997.",
  ],
  [
    "Qui a écrit « Le Seigneur des anneaux » ?",
    ["J. R. R. Tolkien", "J. K. Rowling", "C. S. Lewis", "George R. R. Martin"],
    "Il était aussi professeur de vieil anglais à Oxford.",
  ],
  [
    "Qui a écrit la fable « Le Corbeau et le Renard » ?",
    ["Jean de La Fontaine", "Charles Perrault", "Molière", "Jean Racine"],
    "Il s’est souvent inspiré des fables d’Ésope, un conteur de la Grèce antique.",
  ],
  [
    "Qui a publié le conte « Le Petit Chaperon rouge » en 1697 ?",
    ["Charles Perrault", "Jean de La Fontaine", "Les frères Grimm", "Hans Christian Andersen"],
    "Les frères Grimm en ont publié une autre version en 1812.",
  ],
  [
    "Qui a écrit « La Petite Sirène » ?",
    ["Hans Christian Andersen", "Charles Perrault", "Les frères Grimm", "Lewis Carroll"],
    "Ce conte danois est paru en 1837, et une statue de la sirène se trouve à Copenhague.",
  ],
  [
    "Qui a écrit la pièce « Le Malade imaginaire » ?",
    ["Molière", "Jean Racine", "Pierre Corneille", "Marivaux"],
    "Il est mort en 1673, juste après l’avoir jouée sur scène.",
  ],
  [
    "Dans quel pays le tango est-il né ?",
    ["L’Argentine", "L’Espagne", "Le Brésil", "Cuba"],
    "Il est né à la fin du XIXᵉ siècle, à Buenos Aires et à Montevideo.",
  ],
  [
    "De quel pays vient le flamenco ?",
    ["L’Espagne", "Le Portugal", "Le Mexique", "L’Italie"],
    "Il est né en Andalousie, dans le sud du pays.",
  ],
  [
    "Combien de joueurs une équipe de hockey a-t-elle sur la glace ?",
    ["6", "5", "7", "11"],
    "Cinq joueurs et un gardien de but.",
  ],
  [
    "Combien de points vaut un touché au football canadien ?",
    ["6", "3", "7", "2"],
    "Le botté de précision, lui, vaut 3 points.",
  ],
  [
    "Tous les combien d’années ont lieu les Jeux olympiques d’été ?",
    ["4 ans", "2 ans", "3 ans", "5 ans"],
    "Les Jeux d’hiver aussi, avec deux ans de décalage.",
  ],
  [
    "Combien d’anneaux figurent sur le drapeau olympique ?",
    ["5", "4", "6", "7"],
    "Ils représentent l’union des cinq continents.",
  ],
  [
    "Dans quel sport utilise-t-on un volant ?",
    ["Le badminton", "Le tennis", "Le squash", "Le tennis de table"],
    "Lors d’un smash, il peut dépasser 400 km/h.",
  ],
  [
    "Combien de trous compte un parcours de golf complet ?",
    ["18", "9", "12", "24"],
    "Certains petits parcours n’en ont que 9, à jouer deux fois.",
  ],
  [
    "Combien de cases compte un échiquier ?",
    ["64", "49", "81", "100"],
    "Huit rangées de huit cases, en noir et blanc.",
  ],
  [
    "Aux échecs, quelle pièce se déplace en forme de L ?",
    ["Le cavalier", "Le fou", "La tour", "Le roi"],
    "C’est aussi la seule pièce qui peut sauter par-dessus les autres.",
  ],
  [
    "Sur un dé classique, combien font deux faces opposées additionnées ?",
    ["7", "6", "8", "12"],
    "Le 1 est en face du 6, le 2 en face du 5, et le 3 en face du 4.",
  ],
  [
    "Quel tournoi de tennis se joue sur gazon, à Londres ?",
    ["Wimbledon", "Roland-Garros", "L’US Open", "L’Open d’Australie"],
    "C’est le plus ancien tournoi de tennis du monde, créé en 1877.",
  ],
  [
    "Combien de temps dure un match de soccer, sans les prolongations ?",
    ["90 minutes", "60 minutes", "80 minutes", "100 minutes"],
    "Deux mi-temps de 45 minutes.",
  ],
  [
    "Quel trophée remporte l’équipe championne de la LNH ?",
    ["La coupe Stanley", "La coupe Grey", "La coupe Davis", "Le trophée Vince-Lombardi"],
    "Elle porte le nom de lord Stanley, un ancien gouverneur général du Canada.",
  ],
  [
    "Quel sport le Canadien James Naismith a-t-il inventé en 1891 ?",
    ["Le basketball", "Le hockey", "Le volleyball", "Le baseball"],
    "Les premiers paniers étaient des paniers à pêches.",
  ],
  [
    "De quel pays vient la pizza ?",
    ["L’Italie", "La Grèce", "La France", "L’Espagne"],
    "La pizza Margherita serait née à Naples, à la fin du XIXᵉ siècle.",
  ],
  [
    "Avec quel fruit fait-on le guacamole ?",
    ["L’avocat", "La mangue", "La tomate", "La lime"],
    "C’est une recette venue du Mexique.",
  ],
  [
    "Quel est l’ingrédient principal du houmous ?",
    ["Les pois chiches", "Les lentilles", "Les haricots rouges", "Les fèves"],
    "On y ajoute du tahini, une pâte de sésame.",
  ],
  [
    "De quel arbre vient le chocolat ?",
    ["Le cacaoyer", "Le caféier", "Le vanillier", "Le palmier"],
    "On utilise les fèves cachées dans ses grosses cabosses.",
  ],
  [
    "Quelle épice est la plus chère du monde, au poids ?",
    ["Le safran", "La vanille", "La cannelle", "Le poivre"],
    "Il faut environ 150 000 fleurs de crocus pour en faire 1 kg.",
  ],
  [
    "Dans quelle province est née la poutine ?",
    ["Au Québec", "En Ontario", "Au Nouveau-Brunswick", "En Alberta"],
    "Ce plat de frites, de fromage en grains et de sauce est apparu dans les années 1950.",
  ],
  [
    "Pour les botanistes, la tomate est…",
    ["Un fruit", "Un légume", "Une céréale", "Un tubercule"],
    "Elle contient les graines de la plante, comme tous les fruits.",
  ],
  [
    "Quelle céréale nourrit plus de la moitié de l’humanité ?",
    ["Le riz", "Le blé", "Le maïs", "L’orge"],
    "La Chine et l’Inde en sont les plus grands producteurs.",
  ],
  [
    "Avec quel lait fait-on la mozzarella traditionnelle ?",
    ["Le lait de bufflonne", "Le lait de chèvre", "Le lait de brebis", "Le lait de jument"],
    "On en fait aussi beaucoup aujourd’hui avec du lait de vache.",
  ],
  [
    "Combien y a-t-il de secondes dans une heure ?",
    ["3 600", "360", "6 000", "1 200"],
    "60 minutes de 60 secondes chacune.",
  ],
  [
    "Combien de jours compte une année bissextile ?",
    ["366", "365", "364", "367"],
    "Le jour en plus est le 29 février, presque tous les quatre ans.",
  ],
  [
    "Quel chiffre romain vaut 50 ?",
    ["L", "C", "D", "X"],
    "I = 1, V = 5, X = 10, L = 50, C = 100, D = 500 et M = 1 000.",
  ],
  [
    "Quelle est la valeur arrondie du nombre pi ?",
    ["3,14", "2,72", "1,62", "3,41"],
    "C’est le rapport entre le tour d’un cercle et son diamètre.",
  ],
  [
    "Comment appelle-t-on une figure à 8 côtés ?",
    ["Un octogone", "Un hexagone", "Un décagone", "Un heptagone"],
    "Les panneaux d’arrêt ont cette forme.",
  ],
  [
    "Combien de degrés font les trois angles d’un triangle additionnés ?",
    ["180", "90", "360", "270"],
    "C’est vrai pour tous les triangles dessinés sur une surface plane.",
  ],
  [
    "Quel est le seul nombre premier pair ?",
    ["2", "0", "4", "1"],
    "Tous les autres nombres pairs se divisent par 2, donc ne sont pas premiers.",
  ],
  [
    "Quelle est la lettre la plus utilisée en français ?",
    ["Le E", "Le A", "Le S", "Le I"],
    "Georges Perec a pourtant écrit tout un roman sans elle, « La Disparition ».",
  ],
  [
    "Combien de lettres compte l’alphabet ?",
    ["26", "24", "25", "28"],
    "Dont six voyelles : a, e, i, o, u et y.",
  ],
  [
    "Comment appelle-t-on un mot qui se lit pareil dans les deux sens, comme « kayak » ?",
    ["Un palindrome", "Une anagramme", "Un homonyme", "Un acronyme"],
    "« Radar » et « été » en sont d’autres.",
  ],
  [
    "Comment appelle-t-on un mot qui veut dire le contraire d’un autre ?",
    ["Un antonyme", "Un synonyme", "Un homonyme", "Un pseudonyme"],
    "« Chaud » est l’antonyme de « froid ».",
  ],
  [
    "Qui a déposé le brevet du téléphone en 1876 ?",
    ["Alexander Graham Bell", "Thomas Edison", "Nikola Tesla", "Guglielmo Marconi"],
    "Il a ensuite passé une partie de sa vie à Baddeck, en Nouvelle-Écosse.",
  ],
  [
    "Quel inventeur a mis au point une ampoule électrique durable en 1879 ?",
    ["Thomas Edison", "Alexander Graham Bell", "Nikola Tesla", "James Watt"],
    "D’autres inventeurs y travaillaient avant lui, mais la sienne durait bien plus longtemps.",
  ],
  [
    "Qu’ont réussi les frères Wright en 1903 ?",
    ["Le premier vol en avion à moteur", "Le premier voyage en sous-marin", "La première voiture", "Le premier train à vapeur"],
    "Ce premier vol a duré 12 secondes.",
  ],
  [
    "Quelle écriture permet de lire avec le bout des doigts ?",
    ["Le braille", "Le morse", "La sténographie", "Le cunéiforme"],
    "Louis Braille l’a inventée à 15 ans, en 1824.",
  ],
]);
const QZX = LGD("QZX", [
  [
    "Quels animaux tirent le traîneau du père Noël ?",
    ["Des rennes", "Des chevaux", "Des loups", "Des bœufs"],
    "En Amérique du Nord, on appelle aussi le renne sauvage caribou.",
  ],
  [
    "Dans quel pays est née la tradition du sapin de Noël décoré ?",
    ["L’Allemagne", "La France", "L’Italie", "L’Espagne"],
    "On en trouve des traces dès le XVIᵉ siècle, dans la région du Rhin.",
  ],
  [
    "Combien de branches principales ont en général les cristaux de neige ?",
    ["6", "4", "8", "5"],
    "Les cristaux de glace s’organisent en hexagone.",
  ],
  ["Où vivent les manchots empereurs ?", ["En Antarctique", "Au Groenland", "En Alaska", "En Sibérie"], "Ce sont les plus grands manchots : ils mesurent plus d’un mètre."],
  [
    "Quel dessert de Noël a la forme d’un tronc d’arbre ?",
    ["La bûche", "Le Paris-Brest", "Le saint-honoré", "Le mille-feuille"],
    "Elle rappelle la grosse bûche qu’on brûlait autrefois dans la cheminée à Noël.",
  ],
  [
    "Quelle plante aux feuilles piquantes et aux baies rouges décore Noël ?",
    ["Le houx", "Le lierre", "Le laurier", "L’if"],
    "Ses feuilles restent vertes tout l’hiver.",
  ],
  [
    "Quel pays offre chaque année un grand sapin à Londres, à Trafalgar Square ?",
    ["La Norvège", "La Suède", "La Finlande", "Le Danemark"],
    "C’est un remerciement pour l’aide reçue pendant la guerre.",
  ],
  [
    "Quelle saison commence vers le 21 décembre dans l’hémisphère nord ?",
    ["L’hiver", "L’automne", "Le printemps", "L’été"],
    "C’est le solstice d’hiver, la nuit la plus longue de l’année.",
  ],
  [
    "Quel phénomène lumineux colore le ciel près des pôles ?",
    ["L’aurore boréale", "L’arc-en-ciel", "La comète", "L’éclipse"],
    "Elle naît de particules du Soleil qui rencontrent l’atmosphère.",
  ],
  [
    "Quelle grande île est couverte de glace à environ 80 % ?",
    ["Le Groenland", "L’Islande", "Madagascar", "Bornéo"],
    "C’est la plus grande île du monde.",
  ],
]);
const qzFr = (e) =>
  String(e)
    .replace(/ ([?!:;»])/g, " $1")
    .replace(/« /g, "« ");
/* Sélection jouée, choisie dans le salon du quiz (games/quiz/salon.js) : « tout », « f:<famille> » ou « s:<sujet> » */
/* sujets du temps des Fêtes : visibles seulement en décembre et jusqu’au 8 janvier (xmasOn) */
const QZSAISON = ["noel", "nouvelan"];
const QZSUJ = QZFAM.flatMap((f) => f[3].map((s) => s[0]));
const qzSelOk = (c) =>
  typeof c === "string" &&
  (c === "tout" ||
    (c.startsWith("f:") && QZFAM.some((f) => f[0] === c.slice(2)) && (c !== "f:fetes" || xmasOn())) ||
    (c.startsWith("s:") && QZSUJ.includes(c.slice(2)) && (!QZSAISON.includes(c.slice(2)) || xmasOn())));
/* anciennes catégories (v1999) → nouvelles sélections */
const QZOLD = { drapeaux: "f:drapeaux", geo: "s:geo", sci: "f:sciences", ocean: "f:nature", hist: "s:hist", arts: "f:culture", sport: "f:sport", cuis: "s:cuis", mots: "s:mots", inv: "s:inv", noel: "s:noel" };
const qzCat = () => {
  let c = st.get("qz:cat", "tout");
  c = QZOLD[c] || c;
  return qzSelOk(c) ? c : "tout";
};
/* QZN garde des places vides (null) pour les questions retirées, afin que les ids « n… » ne bougent pas.
   sujet d’une question : « q12 » = QZ[12], « x3 » = QZX[3] (fêtes), « d45 » = QZD[45] (drapeaux) */
const qzSujet = (id) => (id[0] === "q" ? QZK[+id.slice(1)] : id[0] === "d" ? QZDK[+id.slice(1)] : id[0] === "n" ? (QZN[+id.slice(1)] || [])[0] : "noel");
const qzIds = (c) => {
  const all = [...QZ.map((_, i) => "q" + i), ...QZN.map((_, i) => "n" + i).filter((id) => QZN[+id.slice(1)] && (xmasOn() || !QZSAISON.includes(qzSujet(id)))), ...QZD.map((_, i) => "d" + i), ...(xmasOn() ? QZX.map((_, i) => "x" + i) : [])];
  if (c === "tout") return all;
  if (c.startsWith("s:")) return all.filter((id) => qzSujet(id) === c.slice(2));
  const f = QZFAM.find((f) => f[0] === c.slice(2)),
    L = f ? f[3].map((s) => s[0]) : [];
  return all.filter((id) => L.includes(qzSujet(id)));
};
/* questions déjà vues (pour la progression de chaque sujet dans le salon) */
const qzVus = () => new Set(st.get("qz:vu", []));
const qzProg = (c) => {
  const L = qzIds(c),
    v = qzVus();
  return L.length ? L.filter((x) => v.has(x)).length / L.length : 0;
};
/* Une question : [texte, [bonne, 3 mauvaises], explication, drapeau ou ""] */
const qzAt = (id) => {
  const n = +id.slice(1);
  if (id[0] === "d") {
    const f = QZD[n];
    return f && [QZD_Q, f[1], f[2], f[0]];
  }
  if (id[0] === "n") {
    const q = QZN[n];
    return q && [q[1], q[2], q[3], ""];
  }
  const q = (id[0] === "x" ? QZX : QZ)[n];
  return q && [q[0], q[1], q[2], ""];
};
/* Pioche de la catégorie : toutes ses questions une fois chacune, dans le désordre ;
   pour les drapeaux, les faciles d’abord, puis les moyens, puis les difficiles. */
function qzDeck(c) {
  const ids = qzIds(c),
    k = "qz:d:" + c;
  let t = st.get(k, null);
  /* questions retirées (ou fêtes finies) : on les enlève de la pioche sans perdre l’avancée */
  if (t && Array.isArray(t.o) && Number.isInteger(t.i) && t.o.some((x) => !ids.includes(x))) {
    const o = t.o.filter((x) => ids.includes(x));
    if (o.length === ids.length) ((t.i = t.o.slice(0, t.i).filter((x) => ids.includes(x)).length), (t.o = o), (t.n = ids.length), st.set(k, t));
  }
  if (!t || !Array.isArray(t.o) || t.n !== ids.length || !Number.isInteger(t.i) || t.i < 0 || t.i > t.o.length || t.o.some((x) => !ids.includes(x))) {
    const a = t && Array.isArray(t.o) && t.o.length ? t.o[Math.min(t.o.length - 1, Math.max(0, (t.i || 0) - 1))] : "";
    const o = ids.length && ids.every((x) => x[0] === "d") ? [1, 2, 3].flatMap((n) => sh(ids.filter((x) => QZD[+x.slice(1)][3] === n))) : sh(ids);
    ((t = { n: ids.length, i: 0, o }), o.length > 1 && o[0] === a && o.push(o.shift()), st.set(k, t));
  }
  return t;
}
const qzImg = (code) =>
  QZDI[code] ? `<img class="x-flag" src="data:image/svg+xml,${encodeURIComponent(QZDI[code])}" alt="${T("Drapeau à deviner")}">` : "";
function pQuiz(e) {
  if (st.get("qz:mode", "") === "long") return pQuizLong(e);
  const c = qzCat(),
    nom = qzNom(c);
  let id, n, s, o, fait, ok, choix, pos, tot, fini, bonnes;
  const prendre = (e) => {
    const t = qzDeck(c);
    ((pos = t.i + 1), (tot = t.o.length));
    /* série finie : écran de bravo (QZP.fin), la pioche reste au bout jusqu’à « Recommencer » */
    fini = t.i >= t.o.length;
    bonnes = t.b || 0;
    if (fini) {
      fait = !1;
      snap = null;
      return;
    }
    id = e && typeof e.id === "string" && e.c === c && qzAt(e.id) ? e.id : t.o[t.i];
    s = qzAt(id);
    n = e && Array.isArray(e.o) && 4 === e.o.length && [0, 1, 2, 3].every((t) => e.o.includes(t)) ? e.o : sh([0, 1, 2, 3]);
    o = n.indexOf(0);
    fait = !1;
    ok = !1;
    choix = -1;
    snap = () => ({ o: n, id, c });
  };
  const Q = () => {
    return {
      etat: fait ? (ok ? "ok" : "no") : "ask",
      num: T("Question {n} / {t}", { n: pos, t: tot }),
      question: qzFr(s[0]),
      image: s[3] ? qzImg(s[3]) : "",
      reps: n.map((e) => qzFr(s[1][e])),
      bon: o,
      choix,
      res: fait
        ? (ok ? `<b>${qzFr(s[1][0])}</b>` : `<b>${T("La bonne réponse : {r}", { r: qzFr(s[1][0]) })}</b>`) + (s[2] ? qzFr(s[2]) : "")
        : "",
    };
  };
  const montrer = (fete) => {
    const sec = $(".play.pg-quiz");
    if (!sec) return;
    if (fini) {
      QZP.fin(sec, { nom, bonnes, tot }, fete);
      const tl = $(".top .tl");
      tl && (tl.textContent = nom);
      const b = $(".qz-re");
      b && b.focus({ preventScroll: !0 });
      return;
    }
    QZP.monte(sec, Q());
    const tl = $(".top .tl");
    tl && (tl.textContent = nom);
    const ch = $(".top .chip");
    ch && (ch.textContent = "🫧 " + FLX());
    if (fait) {
      const b = $(".qz-next");
      b && b.focus({ preventScroll: !0 });
    }
  };
  prendre(e);
  "object" == typeof qzMu && (qzMu.lv = 0);
  frame("");
  montrer();
  ((act.qa = (e) => {
    if (fait) return;
    const t = +e;
    if (!(t >= 0 && t < 4)) return;
    ((fait = !0), (choix = t), (ok = t === o), ok && ((fl += 1), st.set("fl", fl), styGain(1)));
    const a = qzDeck(c);
    ((a.i = Math.min(a.o.length, a.i + 1)),
      ok && (a.b = (a.b || 0) + 1),
      st.set("qz:d:" + c, a),
      st.set("qz:vu", [...qzVus().add(id)]),
      ok && st.set("qz:ok", [...new Set(st.get("qz:ok", [])).add(id)]),
      st.set("qz:last", c),
      st.set("p:quiz:0", null),
      st.set("last", { g: "quiz", daily: !1, lv: 0, date: today, done: 0 }),
      (snap = null));
    montrer();
    QZP.reponse(ok);
    /* la musique du quiz (games/quiz/musique.js) monte avec la série et joue elle-même le son de réponse */
    const mu = "object" == typeof qzMu && qzMu.rep(ok);
    if (ok) (mu || [523, 659, 784].forEach((e, t) => setTimeout(() => sfx(e, 0.5), 130 * t)), vib([20, 40, 20]));
    else (mu || (sfx(262, 0.35), setTimeout(() => sfx(196, 0.5), 180)), vib(60));
  }),
    /* question suivante sans redessiner l’écran : la foule et ses animations continuent */
    (act.qn = () => {
      if (!fait) return;
      if (!$(".qzp")) return start("quiz", !1, 0);
      QZP.suivant();
      prendre();
      fini && "object" == typeof qzMu && qzMu.fin();
      montrer(fini);
      keep();
      window.scrollTo(0, 0);
    }),
    /* fin de série : on repart pour un tour, la foule reste */
    (act.qzRe = () => {
      if (!fini) return;
      st.set("qz:d:" + c, null);
      if (!$(".qzp")) return start("quiz", !1, 0);
      QZP.suivant();
      prendre();
      montrer();
      keep();
      window.scrollTo(0, 0);
    }),
    // tutoriel (games/quiz/tuto.js) : place de la bonne réponse, question répondue
    (window.QZTU = () => ({ bon: o, fait })));
}
