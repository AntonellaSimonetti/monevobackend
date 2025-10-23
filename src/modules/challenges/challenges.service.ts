import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Challenge, ChallengeStatus, ChallengeDocument } from './schemas/challenge.schema';
import { CreateChallengeDto } from './dto/create-challenge.dto';

@Injectable()
export class ChallengesService implements OnModuleInit {
  private defaultChallenges: CreateChallengeDto[] = [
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
    {
      name: "El Hechizo Anticapricho",
      description: "Resistí la tentación de comprar algo impulsivamente.",
      target: 7,
      reward: {
        coins: 20,
        item: "Casco de Enfoque"
      }
    },
    {
      name: "El Guardián del Hogar",
      description: "Buscá tres formas de ahorrar en casa.",
      target: 8,
      reward: {
        coins: 25,
        item: "Escudo Reforzado"
      }
    },
    {
      name: "Domador de la Tarjeta",
      description: "No uses la tarjeta de crédito. Pagá solo con efectivo o débito.",
      target: 6,
      reward: {
        coins: 30,
        item: "Botas de Ligereza"
      }
    },
    {
      name: "Cazador de Ofertas",
      description: "Compará precios antes de comprar algo importante al menos 3 veces.",
      target: 7,
      reward: {
        coins: 25,
        item: "Espada Corta"
      }
    },
    {
      name: "Semana sin Delivery",
      description: "Evitá pedir delivery o comprar comidas preparadas.",
      target: 7,
      reward: {
        coins: 30,
        item: "Botas de Resistencia"
      }
    },
    {
      name: "El Registro Dorado",
      description: "Anotá todos tus gastos.",
      target: 15,
      reward: {
        coins: 40,
        item: "Casco de Visión"
      }
    },
    {
      name: "Maestro del Supermercado",
      description: "Antes de ir al supermercado, hacé una lista y respetala.",
      target: 7,
      reward: {
        coins: 25,
        item: "Escudo de Disciplina"
      }
    },
    {
      name: "El Desafío Sin Gastar",
      description: "Elegí un día completo de la semana y comprometete a no gastar nada de dinero.",
      target: 8,
      reward: {
        coins: 40,
        item: "Escudo de Autocontrol"
      }
    }
  ];

  constructor(
    @InjectModel(Challenge.name) private challengeModel: Model<ChallengeDocument>,
  ) {}

  async onModuleInit() {
    try {
      const count = await this.challengeModel.countDocuments();
      if (count === 0) {
        console.log('Iniciando carga de desafíos por defecto...');
        await this.loadDefaultChallenges();
      } else {
        console.log('Los desafíos ya existen en la base de datos');
      }
    } catch (error) {
      console.error('Error al verificar los desafíos:', error);
    }
  }

  private async loadDefaultChallenges() {
    try {
      const challenges = this.defaultChallenges.map(challenge => ({
        ...challenge,
        count: 0,
        status: ChallengeStatus.ACTIVE
      }));

      const result = await this.challengeModel.insertMany(challenges);
      console.log(`${result.length} desafíos cargados exitosamente`);
      return result;
    } catch (error) {
      console.error('Error al cargar los desafíos por defecto:', error);
      throw error;
    }
  }


  async create(createChallengeDto: CreateChallengeDto): Promise<Challenge> {
    const challenge = new this.challengeModel({
      ...createChallengeDto,
      count: 0,
      status: ChallengeStatus.ACTIVE,
    });
    return challenge.save();
  }

  async findAll(): Promise<Challenge[]> {
    return this.challengeModel.find().exec();
  }

  async findOne(id: string): Promise<Challenge | null> {
    return this.challengeModel.findById(id).exec();
  }

  async getUserCompletedChallenges(userId: Types.ObjectId): Promise<Challenge[]> {
    return this.challengeModel.find({
      'participants': {
        $elemMatch: {
          userId: userId,
          status: ChallengeStatus.COMPLETED
        }
      }
    }).exec();
  }

  async incrementCount(id: string): Promise<Challenge | null> {
    const challenge = await this.challengeModel.findById(id).exec();
    if (!challenge || challenge.status === ChallengeStatus.COMPLETED) {
      return null;
    }

    const updatedCount = challenge.count + 1;
    const newStatus = updatedCount >= challenge.target 
      ? ChallengeStatus.COMPLETED 
      : ChallengeStatus.ACTIVE;

    return this.challengeModel.findByIdAndUpdate(
      id,
      { 
        $set: { 
          count: updatedCount,
          status: newStatus
        } 
      },
      { new: true }
    ).exec();
  }
}