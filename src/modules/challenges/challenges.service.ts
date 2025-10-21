import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Challenge, ChallengeStatus, ChallengeDocument } from './schemas/challenge.schema';
import { CreateChallengeDto } from './dto/create-challenge.dto';

@Injectable()
export class ChallengesService implements OnModuleInit {
  private defaultChallenges: CreateChallengeDto[] = [
    {
      name: "CAFÉ CONSCIENTE",
      description: "No compres café fuera por 7 días",
      target: 7,
      reward: {
        coins: 25,
        item: "Poción de Energía"
      }
    },
    {
      name: "TRANSPORTE INTELIGENTE",
      description: "Usa transporte público o camina 5 veces esta semana",
      target: 5,
      reward: {
        coins: 40,
        item: "Botas de Velocidad"
      }
    },
    {
      name: "PRESUPUESTO MENSUAL",
      description: "Mantente dentro del presupuesto todo el mes",
      target: 30,
      reward: {
        coins: 100,
        item: "Espada de Hierro"
      }
    },
    {
      name: "MAESTRO DEL REGISTRO",
      description: "Registra gastos por 15 días consecutivos",
      target: 15,
      reward: {
        coins: 75,
        item: "Escudo Mágico"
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
        progress: 0,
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
      progress: 0,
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

  async incrementProgress(id: string): Promise<Challenge | null> {
    const challenge = await this.challengeModel.findById(id).exec();
    if (!challenge || challenge.status === ChallengeStatus.COMPLETED) {
      return null;
    }

    const updatedProgress = challenge.progress + 1;
    const newStatus = updatedProgress >= challenge.target 
      ? ChallengeStatus.COMPLETED 
      : ChallengeStatus.ACTIVE;

    return this.challengeModel.findByIdAndUpdate(
      id,
      { 
        $set: { 
          progress: updatedProgress,
          status: newStatus
        } 
      },
      { new: true }
    ).exec();
  }
}