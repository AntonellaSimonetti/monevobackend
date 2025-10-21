db.challenges.insertMany([
  {
    name: "CAFÉ CONSCIENTE",
    description: "No compres café fuera por 7 días",
    target: 7,
    progress: 0,
    status: "active",
    reward: {
      coins: 25,
      item: "Poción de Energía"
    }
  },
  {
    name: "TRANSPORTE INTELIGENTE",
    description: "Usa transporte público o camina 5 veces esta semana",
    target: 5,
    progress: 0,
    status: "active",
    reward: {
      coins: 40,
      item: "Botas de Velocidad"
    }
  },
  {
    name: "PRESUPUESTO MENSUAL",
    description: "Mantente dentro del presupuesto todo el mes",
    target: 30,
    progress: 0,
    status: "active",
    reward: {
      coins: 100,
      item: "Espada de Hierro"
    }
  },
  {
    name: "MAESTRO DEL REGISTRO",
    description: "Registra gastos por 15 días consecutivos",
    target: 15,
    progress: 0,
    status: "active",
    reward: {
      coins: 75,
      item: "Escudo Mágico"
    }
  }
]);