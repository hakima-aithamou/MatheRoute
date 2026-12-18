// Word problems taken from the printable worksheets (text, operation, answer, unit, picture).
const QZ_PROBLEMS = [
{
"t": "Léa a 4 pommes. Elle en reçoit 3 de plus. Combien de pommes a-t-elle maintenant ?",
"op": "+",
"r": 7,
"u": "pommes",
"img": "apple"
},
{
"t": "Il y a 9 oiseaux sur un fil. 5 oiseaux s’envolent. Combien d’oiseaux restent ?",
"op": "−",
"r": 4,
"u": "oiseaux",
"img": "bird"
},
{
"t": "Sami a 12 billes. Il gagne 6 billes. Combien de billes a-t-il ?",
"op": "+",
"r": 18,
"u": "billes",
"img": "marble"
},
{
"t": "Dans l’autobus, il y a 17 élèves. 8 élèves descendent. Combien d’élèves restent ?",
"op": "−",
"r": 9,
"u": "élèves",
"img": "bus"
},
{
"t": "La classe a 14 crayons rouges et 13 crayons bleus. Combien de crayons en tout ?",
"op": "+",
"r": 27,
"u": "crayons",
"img": "pencil"
},
{
"t": "Maya a 30 autocollants. Elle en donne 12 à son amie. Combien lui en reste-t-il ?",
"op": "−",
"r": 18,
"u": "autocollants",
"img": "star"
},
{
"t": "Un fermier a 26 poules et 14 canards. Combien d’animaux a-t-il ?",
"op": "+",
"r": 40,
"u": "animaux",
"img": "hen"
},
{
"t": "Il y a 35 livres sur une tablette. On en prend 17. Combien de livres restent ?",
"op": "−",
"r": 18,
"u": "livres",
"img": "book"
},
{
"t": "Zoé a 6 ballons. Elle en achète 4 autres. Combien de ballons a-t-elle ?",
"op": "+",
"r": 10,
"u": "ballons",
"img": "balloon"
},
{
"t": "Il y a 8 poissons dans l’aquarium. On en retire 2. Combien de poissons restent ?",
"op": "−",
"r": 6,
"u": "poissons",
"img": "fish"
},
{
"t": "Un sac contient 11 bonbons verts et 7 bonbons jaunes. Combien de bonbons en tout ?",
"op": "+",
"r": 18,
"u": "bonbons",
"img": "candy"
},
{
"t": "Adam doit lire 20 pages. Il en a déjà lu 13. Combien de pages lui reste-t-il à lire ?",
"op": "−",
"r": 7,
"u": "pages",
"img": "book"
},
{
"t": "Une équipe marque 15 points, puis 9 autres points. Combien de points en tout ?",
"op": "+",
"r": 24,
"u": "points",
"img": "basket"
},
{
"t": "Il y a 28 chaises dans la salle. 11 chaises sont occupées. Combien de chaises sont libres ?",
"op": "−",
"r": 17,
"u": "chaises",
"img": "chair"
},
{
"t": "Lina a 19 cartes. Son frère lui en donne 21. Combien de cartes a-t-elle ?",
"op": "+",
"r": 40,
"u": "cartes",
"img": "card"
},
{
"t": "Un panier contient 40 pommes. On en vend 25. Combien de pommes restent ?",
"op": "−",
"r": 15,
"u": "pommes",
"img": "apple"
},
{
"t": "Il y a 5 pommes rouges et 4 pommes vertes. Combien de pommes en tout ?",
"op": "+",
"r": 9,
"u": "pommes",
"img": "apple"
},
{
"t": "Tom a 7 ballons. Il en reçoit 8 autres. Combien de ballons a-t-il ?",
"op": "+",
"r": 15,
"u": "ballons",
"img": "balloon"
},
{
"t": "Sur un arbre, il y a 13 oiseaux. 6 autres oiseaux arrivent. Combien d’oiseaux y a-t-il ?",
"op": "+",
"r": 19,
"u": "oiseaux",
"img": "bird"
},
{
"t": "Dans l’autobus, il y a 16 élèves. 9 élèves montent. Combien d’élèves y a-t-il maintenant ?",
"op": "+",
"r": 25,
"u": "élèves",
"img": "bus"
},
{
"t": "Une tablette a 22 livres. On ajoute 8 livres. Combien de livres y a-t-il ?",
"op": "+",
"r": 30,
"u": "livres",
"img": "book"
},
{
"t": "Nora a 18 autocollants. Elle en reçoit 14. Combien d’autocollants a-t-elle ?",
"op": "+",
"r": 32,
"u": "autocollants",
"img": "star"
},
{
"t": "Il y a 21 poissons rouges et 12 poissons bleus. Combien de poissons en tout ?",
"op": "+",
"r": 33,
"u": "poissons",
"img": "fish"
},
{
"t": "Un jeu a 25 cartes. On ajoute 13 cartes. Combien de cartes en tout ?",
"op": "+",
"r": 38,
"u": "cartes",
"img": "card"
},
{
"t": "Il y a 10 bonbons. Ali en mange 4. Combien de bonbons restent ?",
"op": "−",
"r": 6,
"u": "bonbons",
"img": "candy"
},
{
"t": "Léo a 15 billes. Il en perd 7. Combien de billes lui reste-t-il ?",
"op": "−",
"r": 8,
"u": "billes",
"img": "marble"
},
{
"t": "Il y a 18 pommes. On en mange 9. Combien de pommes restent ?",
"op": "−",
"r": 9,
"u": "pommes",
"img": "apple"
},
{
"t": "Il y a 24 crayons dans une boîte. 10 crayons sont cassés. Combien de crayons ne sont pas cassés ?",
"op": "−",
"r": 14,
"u": "crayons",
"img": "pencil"
},
{
"t": "Un fermier a 31 poules. Il en vend 15. Combien de poules lui reste-t-il ?",
"op": "−",
"r": 16,
"u": "poules",
"img": "hen"
},
{
"t": "Il y a 27 ballons. 9 ballons éclatent. Combien de ballons restent ?",
"op": "−",
"r": 18,
"u": "ballons",
"img": "balloon"
},
{
"t": "Il y a 36 chaises. On en range 18. Combien de chaises restent ?",
"op": "−",
"r": 18,
"u": "chaises",
"img": "chair"
},
{
"t": "Une équipe a 40 points. Elle perd 16 points. Combien de points lui reste-t-il ?",
"op": "−",
"r": 24,
"u": "points",
"img": "basket"
},
{
"t": "Il y a 4 vélos. Chaque vélo a 2 roues. Combien de roues en tout ?",
"op": "×",
"r": 8,
"u": "roues",
"img": "bike"
},
{
"t": "Noah a 6 paires de chaussettes. Une paire, c’est 2 chaussettes. Combien de chaussettes a-t-il ?",
"op": "×",
"r": 12,
"u": "chaussettes",
"img": "socks"
},
{
"t": "Il y a 5 tricycles. Chaque tricycle a 3 roues. Combien de roues en tout ?",
"op": "×",
"r": 15,
"u": "roues",
"img": "tricycle"
},
{
"t": "Un paquet contient 3 biscuits. Combien de biscuits y a-t-il dans 7 paquets ?",
"op": "×",
"r": 21,
"u": "biscuits",
"img": "cookies3"
},
{
"t": "9 enfants ont chacun 2 mains. Combien de mains en tout ?",
"op": "×",
"r": 18,
"u": "mains",
"img": "child_hands"
},
{
"t": "Il y a 8 triangles. Un triangle a 3 côtés. Combien de côtés en tout ?",
"op": "×",
"r": 24,
"u": "côtés",
"img": "triangle"
},
{
"t": "Il y a 10 vases avec 2 fleurs dans chaque vase. Combien de fleurs en tout ?",
"op": "×",
"r": 20,
"u": "fleurs",
"img": "vase2"
},
{
"t": "Il y a 3 assiettes. Sur chaque assiette, il y a 3 fraises. Combien de fraises en tout ?",
"op": "×",
"r": 9,
"u": "fraises",
"img": "plate3"
},
{
"t": "Un chat a 2 oreilles. Combien d’oreilles ont 7 chats ?",
"op": "×",
"r": 14,
"u": "oreilles",
"img": "cat"
},
{
"t": "Une fleur a 3 feuilles. Combien de feuilles ont 6 fleurs ?",
"op": "×",
"r": 18,
"u": "feuilles",
"img": "flower3"
},
{
"t": "Il y a 5 enfants. Chaque enfant a 2 crayons. Combien de crayons en tout ?",
"op": "×",
"r": 10,
"u": "crayons",
"img": "child_pencils"
},
{
"t": "Un paquet contient 3 balles de tennis. Combien de balles y a-t-il dans 4 paquets ?",
"op": "×",
"r": 12,
"u": "balles",
"img": "balls3"
},
{
"t": "Il y a 8 paires de gants. Une paire, c’est 2 gants. Combien de gants en tout ?",
"op": "×",
"r": 16,
"u": "gants",
"img": "gloves"
},
{
"t": "Un trèfle a 3 feuilles. Combien de feuilles ont 9 trèfles ?",
"op": "×",
"r": 27,
"u": "feuilles",
"img": "clover"
},
{
"t": "Il y a 3 enfants. Chaque enfant a 2 biscuits. Combien de biscuits en tout ?",
"op": "×",
"r": 6,
"u": "biscuits",
"img": "child_cookies"
},
{
"t": "La classe forme 10 groupes de 3 élèves. Combien d’élèves y a-t-il ?",
"op": "×",
"r": 30,
"u": "élèves",
"img": "group3"
},
{
"t": "Il y a 2 vélos. Chaque vélo a 2 roues. Combien de roues en tout ?",
"op": "×",
"r": 4,
"u": "roues",
"img": "bike"
},
{
"t": "Il y a 9 tricycles. Chaque tricycle a 3 roues. Combien de roues en tout ?",
"op": "×",
"r": 27,
"u": "roues",
"img": "tricycle"
},
{
"t": "Il y a 4 assiettes avec 3 fraises sur chaque assiette. Combien de fraises en tout ?",
"op": "×",
"r": 12,
"u": "fraises",
"img": "plate3"
},
{
"t": "7 enfants ont chacun 2 biscuits. Combien de biscuits en tout ?",
"op": "×",
"r": 14,
"u": "biscuits",
"img": "child_cookies"
},
{
"t": "Il y a 5 paires de gants. Une paire, c’est 2 gants. Combien de gants en tout ?",
"op": "×",
"r": 10,
"u": "gants",
"img": "gloves"
},
{
"t": "La classe forme 6 groupes de 3 élèves. Combien d’élèves y a-t-il ?",
"op": "×",
"r": 18,
"u": "élèves",
"img": "group3"
},
{
"t": "Il y a 3 chats. Un chat a 2 oreilles. Combien d’oreilles en tout ?",
"op": "×",
"r": 6,
"u": "oreilles",
"img": "cat"
},
{
"t": "Il y a 10 trèfles. Un trèfle a 3 feuilles. Combien de feuilles en tout ?",
"op": "×",
"r": 30,
"u": "feuilles",
"img": "clover"
}
];
