/* Anglais : quiz. QZ = questions générales, QZX = questions de fêtes, QGEN = questions générées (capitales, petits des animaux,
   cris, tables de multiplication). Format : [question, [bonne réponse, 3 mauvaises], explication]. */
(() => {
  const QZ = [
    ["What is the capital of Australia?", ["Canberra", "Sydney", "Melbourne", "Perth"], "Canberra was chosen as a compromise between Sydney and Melbourne."],
    ["What is the largest ocean in the world?", ["The Pacific", "The Atlantic", "The Indian Ocean", "The Arctic"], "The Pacific covers about a third of the Earth's surface."],
    ["Who painted the Mona Lisa?", ["Leonardo da Vinci", "Michelangelo", "Raphael", "Botticelli"], "He worked on it for several years in the early 1500s."],
    ["Which planet is known as the Red Planet?", ["Mars", "Venus", "Jupiter", "Mercury"], "Its soil is rich in iron oxide, which gives it a rusty color."],
    ["How many sides does a hexagon have?", ["Six", "Five", "Seven", "Eight"], "Bees build their honeycomb cells in this shape."],
    ["What is the longest river in Africa?", ["The Nile", "The Congo", "The Niger", "The Zambezi"], "It flows north into the Mediterranean Sea."],
    ["In which country is Machu Picchu?", ["Peru", "Mexico", "Chile", "Bolivia"], "The Inca city sits high in the Andes mountains."],
    ["Which gas do plants take in to make their food?", ["Carbon dioxide", "Oxygen", "Nitrogen", "Helium"], "They release oxygen in return."],
    ["Who wrote “Alice's Adventures in Wonderland”?", ["Lewis Carroll", "Roald Dahl", "Charles Dickens", "J. M. Barrie"], "The book was first published in 1865."],
    ["What is the fastest land animal?", ["The cheetah", "The lion", "The antelope", "The horse"], "It can sprint at over 100 km/h for a short time."],
    ["In what year did humans first walk on the Moon?", ["1969", "1959", "1972", "1965"], "Neil Armstrong stepped onto the Moon on July 20, 1969."],
    ["How many players does a soccer team have on the field?", ["Eleven", "Nine", "Ten", "Twelve"], "Including the goalkeeper."],
    ["What is the chemical symbol for gold?", ["Au", "Go", "Gd", "Ag"], "It comes from the Latin word “aurum”."],
    ["Which city is called the City of Light?", ["Paris", "Rome", "Vienna", "Lisbon"], ""],
    ["How many keys does a standard piano have?", ["88", "76", "92", "64"], "52 white keys and 36 black keys."],
    ["What is the largest mammal in the world?", ["The blue whale", "The elephant", "The giraffe", "The sperm whale"], "It can be longer than a basketball court."],
    ["Which country is shaped like a boot?", ["Italy", "Greece", "Portugal", "Chile"], ""],
    ["How many strings does a classical guitar have?", ["Six", "Four", "Five", "Seven"], ""],
    ["At what temperature does water boil at sea level?", ["100 °C", "90 °C", "110 °C", "80 °C"], "That is 212 °F."],
    ["Who painted “The Starry Night”?", ["Vincent van Gogh", "Claude Monet", "Paul Cézanne", "Edgar Degas"], "He painted it in 1889."],
    ["What is the smallest country in the world?", ["Vatican City", "Monaco", "San Marino", "Malta"], "It is smaller than many city parks."],
    ["What is the capital of Canada?", ["Ottawa", "Toronto", "Montreal", "Vancouver"], ""],
    ["How many bones are in an adult human skeleton?", ["206", "180", "250", "302"], "Babies are born with more, which fuse over time."],
    ["Who wrote “Romeo and Juliet”?", ["William Shakespeare", "Jane Austen", "Charles Dickens", "Mark Twain"], ""],
    ["Which planet has the most famous rings?", ["Saturn", "Jupiter", "Uranus", "Neptune"], "They are made mostly of ice and rock."],
    ["What is the largest hot desert in the world?", ["The Sahara", "The Gobi", "The Kalahari", "The Atacama"], ""],
    ["What is the largest organ of the human body?", ["The skin", "The liver", "The brain", "The heart"], ""],
    ["What is the currency of Japan?", ["The yen", "The yuan", "The won", "The baht"], ""],
    ["What is the highest mountain in the world?", ["Mount Everest", "K2", "Kilimanjaro", "Mont Blanc"], "It rises about 8,849 m above sea level."],
    ["Which animal lays eggs but feeds its young with milk?", ["The platypus", "The beaver", "The otter", "The turtle"], "It lives in Australia."],
    ["How many minutes are there in a day?", ["1,440", "1,240", "1,640", "960"], "24 hours of 60 minutes."],
    ["Which river flows through Cairo?", ["The Nile", "The Tigris", "The Euphrates", "The Jordan"], ""],
    ["What is the most common element in the universe?", ["Hydrogen", "Oxygen", "Carbon", "Iron"], ""],
    ["Which painter is famous for his water lilies?", ["Claude Monet", "Pablo Picasso", "Henri Matisse", "Salvador Dalí"], "He painted them in his garden at Giverny."],
    ["Which leaf is on the flag of Canada?", ["A maple leaf", "An oak leaf", "A birch leaf", "A fern"], ""],
    ["What is the largest coral reef in the world?", ["The Great Barrier Reef", "The Belize Reef", "The Red Sea Reef", "The Florida Reef"], "It lies off the coast of Australia and stretches over 2,000 km."],
    ["How many continents are there?", ["Seven", "Five", "Six", "Eight"], ""],
    ["What do bees make from nectar?", ["Honey", "Wax", "Pollen", "Jelly"], ""],
    ["Which instrument has 47 strings and pedals?", ["The concert harp", "The cello", "The piano", "The lute"], ""],
  ];
  const QZX = [
    ["Which animals pull Santa's sleigh?", ["Reindeer", "Horses", "Wolves", "Oxen"], ""],
    ["In which country did the decorated Christmas tree tradition begin?", ["Germany", "Italy", "Spain", "Greece"], ""],
    ["What is the name of the reindeer with a red nose?", ["Rudolph", "Dasher", "Comet", "Blitzen"], ""],
    ["Where does Santa Claus live, according to the legend?", ["The North Pole", "The South Pole", "Iceland", "Alaska"], ""],
    ["What do children hang by the fireplace on Christmas Eve?", ["Stockings", "Mittens", "Scarves", "Hats"], ""],
    ["Which plant is said to bring a kiss to those who stand beneath it?", ["Mistletoe", "Holly", "Ivy", "Poinsettia"], ""],
    ["What is a Yule log in many kitchens?", ["A rolled cake", "A wooden toy", "A candle", "A bread"], ""],
    ["On which date is Christmas Day celebrated in most countries?", ["December 25", "December 24", "January 6", "December 31"], ""],
    ["Which cookie is often shaped like a little man?", ["Gingerbread", "Shortbread", "Macaron", "Biscotti"], ""],
    ["Which large island is about 80% covered in ice?", ["Greenland", "Iceland", "Madagascar", "Borneo"], ""],
  ];
  function QGEN(Q, R, pk) {
    const CAP = [
      ["France", "Paris"], ["Belgium", "Brussels"], ["Switzerland", "Bern"], ["Canada", "Ottawa"], ["Italy", "Rome"],
      ["Spain", "Madrid"], ["Portugal", "Lisbon"], ["Germany", "Berlin"], ["Austria", "Vienna"], ["the Netherlands", "Amsterdam"],
      ["Denmark", "Copenhagen"], ["Norway", "Oslo"], ["Sweden", "Stockholm"], ["Finland", "Helsinki"], ["Iceland", "Reykjavik"],
      ["Ireland", "Dublin"], ["the United Kingdom", "London"], ["Poland", "Warsaw"], ["Czechia", "Prague"], ["Hungary", "Budapest"],
      ["Greece", "Athens"], ["Turkey", "Ankara"], ["Egypt", "Cairo"], ["Morocco", "Rabat"], ["Senegal", "Dakar"],
      ["Kenya", "Nairobi"], ["Nigeria", "Abuja"], ["Japan", "Tokyo"], ["China", "Beijing"], ["South Korea", "Seoul"],
      ["India", "New Delhi"], ["Thailand", "Bangkok"], ["Vietnam", "Hanoi"], ["Indonesia", "Jakarta"], ["Australia", "Canberra"],
      ["New Zealand", "Wellington"], ["the United States", "Washington, D.C."], ["Mexico", "Mexico City"], ["Brazil", "Brasília"], ["Argentina", "Buenos Aires"],
      ["Chile", "Santiago"], ["Peru", "Lima"], ["Colombia", "Bogotá"], ["Cuba", "Havana"], ["Jamaica", "Kingston"],
    ];
    const C = CAP.map((e) => e[1]),
      nm = (e) => e[0].replace(/^the /, "The "),
      P = CAP.map(nm);
    CAP.forEach((e) => {
      Q.push(["What is the capital of " + e[0] + "?", [e[1], ...pk(C, e[1], 3)], ""]);
      Q.push([e[1] + " is the capital of which country?", [nm(e), ...pk(P, nm(e), 3)], ""]);
    });
    const BB = [
      ["cat", "A kitten"], ["dog", "A puppy"], ["cow", "A calf"], ["horse", "A foal"], ["sheep", "A lamb"], ["goat", "A kid"],
      ["pig", "A piglet"], ["duck", "A duckling"], ["goose", "A gosling"], ["swan", "A cygnet"], ["deer", "A fawn"], ["bear", "A cub"],
      ["frog", "A tadpole"], ["kangaroo", "A joey"], ["owl", "An owlet"], ["eagle", "An eaglet"], ["hen", "A chick"], ["rabbit", "A kit"],
    ];
    const B = BB.map((e) => e[1]);
    BB.forEach((e) => Q.push(["What do we call a baby " + e[0] + "?", [e[1], ...pk(B, e[1], 3)], ""]));
    const CR = [
      ["dog", "Barks"], ["cat", "Meows"], ["cow", "Moos"], ["sheep", "Bleats"], ["horse", "Neighs"], ["pig", "Oinks"], ["duck", "Quacks"],
      ["lion", "Roars"], ["owl", "Hoots"], ["bee", "Buzzes"], ["snake", "Hisses"], ["rooster", "Crows"], ["donkey", "Brays"], ["wolf", "Howls"],
      ["mouse", "Squeaks"], ["hen", "Clucks"], ["frog", "Croaks"], ["turkey", "Gobbles"],
    ];
    const V = CR.map((e) => e[1]);
    CR.forEach((e) => Q.push(["Which word describes the sound a " + e[0] + " makes?", [e[1], ...pk(V, e[1], 3)], "The " + e[0] + " " + e[1].toLowerCase() + "."]));
    for (let a = 3; a <= 9; a++)
      for (let b = a; b <= 9; b++) {
        const r = a * b,
          d = lvShuf([r + a, r - a, r + b, r - b, r + 1, r - 1, r + 10].filter((x, i, A) => x > 0 && x !== r && A.indexOf(x) === i), R).slice(0, 3);
        Q.push(["What is " + a + " × " + b + "?", ["" + r, ...d.map(String)], ""]);
      }
  }
  LANGUES.en.donnees = Object.assign(LANGUES.en.donnees || {}, { QZ, QZX, QGEN });
})();
