import { MongoClient } from 'mongodb';

const defaultChallenges = [
  {
    name: "Desafío Almuerzo Casero",
    description: "Prepará tu propia comida y evitá comprar almuerzo afuera.",
    target: 5,
    reward: {
      coins: 25,
      item: "Botas de Velocidad"
    }
  },
  {
    name: "El Guardián del Ahorro",
    description: "Apartá una pequeña parte de tus ingresos diarios y no la toques hasta el final del mes.",
    target: 12,
    reward: {
      coins: 50,
      item: "Espada de Diamante"
    }
  },
  // ... resto de los desafíos
];

async function resetDatabase() {
  const uri = process.env.MONGODB_URI || "mongodb+srv://katherinelujangomez:uFcTzwBd40YgNO54@cursofullstack.ytqs3ud.mongodb.net/finance_db";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db();

    // Eliminar todas las colecciones relacionadas con desafíos
    await db.collection('challenges').drop().catch(() => console.log('No challenges collection to drop'));
    await db.collection('userchallenges').drop().catch(() => console.log('No userchallenges collection to drop'));

    // Crear nuevamente la colección de desafíos con los datos limpios
    await db.collection('challenges').insertMany(defaultChallenges);

    console.log('Database reset successfully');
  } catch (error) {
    console.error('Error resetting database:', error);
  } finally {
    await client.close();
  }
}

// Ejecutar el script
resetDatabase().then(() => console.log('Done'));