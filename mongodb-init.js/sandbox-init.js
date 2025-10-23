db.enemies.insertMany([
  {
    nombre: "Zombie Corrupto",
    nivel: 15,
    maxHP: 150,
    atk: 25,
    habilidades: ["Mordisco Tóxico", "Rugido Aterrador"],
    recompensas: ["100 monedas", "50 XP", "Poción de Vida"],
    mes: 0
  },
  {
    nombre: "Dragón de Fuego",
    nivel: 18,
    maxHP: 220,
    atk: 32,
    habilidades: ["Aliento Ígneo", "Garra Flamígera"],
    recompensas: ["120 monedas", "70 XP", "Fragmento Escama"],
    mes: 1
  },
  {
    nombre: "Bruja de las Sombras",
    nivel: 20,
    maxHP: 240,
    atk: 34,
    habilidades: ["Maldición", "Brebaje Oscuro"],
    recompensas: ["140 monedas", "90 XP", "Ampolla de Sombras"],
    mes: 2
  }
]);