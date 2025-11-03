db.items.insertMany([
  // ⚔️ ARMAS
  {
    name: 'Espada de Hierro',
    rarity: 'Común',
    description: 'Una espada básica que aumenta tu ataque.',
    effect: '+5 Ataque',
    price: 50,
    category: 'Armas',
  },
  {
    name: 'Daga Envenenada',
    rarity: 'Raro',
    description: 'Una daga ligera cubierta de veneno que potencia tu ataque.',
    effect: '+10 Ataque',
    price: 110,
    category: 'Armas',
  },
  {
    name: 'Espada de Diamante',
    rarity: 'Legendario',
    description: 'Una espada mítica que canaliza una fuerza brutal.',
    effect: '+25 Ataque',
    price: 200,
    category: 'Armas',
  },
  {
    name: 'Espada Carmesí',
    rarity: 'Raro',
    description:
      'Una espada maldita que roba la energía vital de tus enemigos.',
    effect: '+15 Ataque',
    price: 230,
    category: 'Armas',
  },

  // 🛡️ ARMADURAS
  {
    name: 'Escudo de Madera',
    rarity: 'Común',
    description: 'Escudo sencillo que brinda una defensa ligera.',
    effect: '+5 Defensa',
    price: 40,
    category: 'Armaduras',
  },
  {
    name: 'Armadura de Acero',
    rarity: 'Raro',
    description: 'Sólida armadura que refuerza tu defensa física.',
    effect: '+15 Defensa',
    price: 150,
    category: 'Armaduras',
  },
  {
    name: 'Escudo Mágico',
    rarity: 'Legendario',
    description: 'Escudo encantado que incrementa tu defensa total.',
    effect: '+25 Defensa',
    price: 250,
    category: 'Armaduras',
  },
  {
    name: 'Armadura Bendita',
    rarity: 'Raro',
    description: 'Armadura sagrada que protege y regenera vida.',
    effect: '+20 Defensa y +5 Vida',
    price: 260,
    category: 'Armaduras',
  },

  // 🧪 CONSUMIBLES
  {
    name: 'Poción de Vida',
    rarity: 'Común',
    description: 'Restaura 50 puntos de vida.',
    effect: '+50 Vida',
    price: 25,
    category: 'Consumibles',
  },
  {
    name: 'Poción de Veneno',
    rarity: 'Raro',
    description: 'Un brebaje peligroso que fortalece tu ataque temporalmente.',
    effect: '+15 Ataque',
    price: 90,
    category: 'Consumibles',
  },
  {
    name: 'Elixir Vital',
    rarity: 'Legendario',
    description: 'Restaura tu vida y refuerza tu cuerpo.',
    effect: '+70 Vida y +10 Defensa',
    price: 220,
    category: 'Consumibles',
  },
]);
