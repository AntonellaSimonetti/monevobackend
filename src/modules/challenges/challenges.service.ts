import { Injectable, OnModuleInit, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Challenge, ChallengeDocument } from './schemas/challenge.schema';
import { UserChallenge, UserChallengeDocument } from './schemas/user-challenge.schema';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { User, UserDocument } from '../users/schemas/user.schema';

interface UserProgressResponse {
  challengeId: string;
  name: string;
  description: string;
  progress: {
    count: number;
    target: number;
    completed: boolean;
    status: string;
  };
  reward: {
    coins: number;
    item: string;
  };
}

@Injectable()
export class ChallengesService implements OnModuleInit {
  constructor(
    @InjectModel(Challenge.name) private challengeModel: Model<ChallengeDocument>,
    @InjectModel(UserChallenge.name) private userChallengeModel: Model<UserChallengeDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async onModuleInit() {
    try {
      await this.loadDefaultChallenges();
    } catch (error) {
      console.error('Error loading default challenges:', error);
    }
  }

  async initializeUserChallenges(userId: string): Promise<UserProgressResponse[]> {
    // Verificar si el usuario ya tiene desafíos inicializados
    const existingChallenges = await this.userChallengeModel.find({ userId: new Types.ObjectId(userId) });
    if (existingChallenges.length > 0) {
      return existingChallenges.map(challenge => this.formatUserProgress(challenge));
    }

    // Obtener todos los desafíos globales
    const globalChallenges = await this.challengeModel.find();

    // Crear copias de los desafíos para el usuario
    const userChallenges = await Promise.all(
      globalChallenges.map(async (challenge) => {
        const userChallenge = new this.userChallengeModel({
          userId: new Types.ObjectId(userId),
          challengeId: challenge._id,
          name: challenge.name,
          description: challenge.description,
          target: challenge.target,
          count: 0,
          reward: challenge.reward,
        });
        return userChallenge.save();
      })
    );

    return userChallenges.map(challenge => this.formatUserProgress(challenge));
  }

  private formatUserProgress(userProgress: UserChallengeDocument): UserProgressResponse {
    return {
      challengeId: userProgress.challengeId.toString(),
      name: userProgress.name,
      description: userProgress.description,
      progress: {
        count: userProgress.count,
        target: userProgress.target,
        completed: userProgress.completed,
        status: userProgress.status
      },
      reward: userProgress.reward
    };
  }

  private readonly defaultChallenges = [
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

  async incrementUserProgress(
    challengeId: string,
    userId: string,
  ): Promise<UserProgressResponse | null> {
    try {
      // 1. Obtener el desafío global (solo lectura)
      const challenge = await this.challengeModel
        .findById(new Types.ObjectId(challengeId))
        .exec();

      if (!challenge) {
        throw new NotFoundException(
          `Challenge with ID ${challengeId} not found`,
        );
      }

      // 2. Buscar o crear el progreso del usuario para este desafío
      let userChallenge = await this.userChallengeModel
        .findOne({
          userId: new Types.ObjectId(userId),
          challengeId: new Types.ObjectId(challengeId),
        })
        .exec();

      if (!userChallenge) {
        userChallenge = await this.userChallengeModel.create({
          userId: new Types.ObjectId(userId),
          challengeId: new Types.ObjectId(challengeId),
          name: challenge.name,
          description: challenge.description,
          count: 0,
          target: challenge.target,
          reward: challenge.reward,
          completed: false,
          status: 'in_progress',
        });
      }

      // 3. Si ya está completado, retornar el progreso actual
      if (userChallenge.completed) {
        return this.formatUserProgress(userChallenge);
      }

      // 4. Iniciar una sesión de transacción
      const session = await this.userChallengeModel.startSession();
      session.startTransaction();

      try {
        // 5. Actualizar el progreso dentro de la transacción
        const updatedCount = userChallenge.count + 1;
        const isNowCompleted = updatedCount >= challenge.target;

        const updatedUserChallenge = await this.userChallengeModel
          .findByIdAndUpdate(
            userChallenge._id,
            {
              $set: {
                count: updatedCount,
                completed: isNowCompleted,
                status: isNowCompleted ? 'completed' : 'in_progress',
              },
            },
            { new: true, session },
          )
          .exec();

        if (!updatedUserChallenge) {
          throw new Error('Failed to update user challenge progress');
        }

        // 6. Si se completó el desafío, actualizar las recompensas del usuario
        if (isNowCompleted && !userChallenge.completed) {
          await this.userModel
            .findByIdAndUpdate(
              userId,
              {
                $inc: {
                  challengesCompleted: 1,
                  coins: challenge.reward.coins,
                  experience: 50,
                  totalCoinsEarned: challenge.reward.coins,
                },
              },
              { session },
            )
            .exec();
        }

        // 7. Confirmar la transacción
        await session.commitTransaction();
        
        // 8. Retornar el progreso actualizado
        return this.formatUserProgress(updatedUserChallenge);
      } catch (error) {
        // Si algo falla, revertir la transacción
        await session.abortTransaction();
        throw error;
      } finally {
        // Siempre cerrar la sesión
        session.endSession();
      }
    } catch (error) {
      console.error('Error incrementing user progress:', error);
      throw error;
    }
  }

  private async loadDefaultChallenges() {
    try {
      // Limpiar desafíos existentes
      await this.challengeModel.deleteMany({});
      await this.userChallengeModel.deleteMany({});

      // Crear los desafíos uno por uno para asegurar la estructura correcta
      for (const challenge of this.defaultChallenges) {
        const newChallenge = new this.challengeModel({
          name: challenge.name,
          description: challenge.description,
          target: challenge.target,
          reward: {
            coins: challenge.reward.coins,
            item: challenge.reward.item
          }
        });
        await newChallenge.save();
      }

      const count = await this.challengeModel.countDocuments();
      console.log(`${count} desafíos cargados exitosamente`);
    } catch (error) {
      console.error('Error al cargar los desafíos por defecto:', error);
      throw error;
    }
  }

  async create(createChallengeDto: CreateChallengeDto): Promise<Challenge> {
    const challenge = new this.challengeModel({
      name: createChallengeDto.name,
      description: createChallengeDto.description,
      target: createChallengeDto.target,
      reward: {
        coins: createChallengeDto.reward.coins,
        item: createChallengeDto.reward.item
      }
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
    const userChallenges = await this.userChallengeModel.find({
      userId: userId,
      completed: true
    }).populate('challengeId').exec();

    return userChallenges.map(uc => uc.challengeId as unknown as Challenge);
  }



  async getUserChallenges(userId: string): Promise<any[]> {
    // Obtener todos los desafíos globales disponibles
    const challenges = await this.challengeModel.find().exec();
    
    // Obtener el progreso individual del usuario en todos los desafíos
    const userChallenges = await this.userChallengeModel.find({
      userId: new Types.ObjectId(userId)
    }).exec();

    // Mapear los desafíos globales con el progreso individual del usuario
    return challenges.map((challenge: ChallengeDocument) => {
      // Buscar si existe progreso individual para este desafío
      const userProgress = userChallenges.find(
        uc => uc.challengeId.toString() === (challenge._id as Types.ObjectId).toString()
      );

      if (userProgress) {
        return {
          id: challenge._id as Types.ObjectId,
          name: challenge.name,
          description: challenge.description,
          target: challenge.target,
          reward: challenge.reward,
          progress: {
            count: userProgress.count,
            completed: userProgress.completed,
            status: userProgress.status
          }
        };
      } else {
        return {
          id: challenge._id,
          name: challenge.name,
          description: challenge.description,
          target: challenge.target,
          reward: challenge.reward,
          progress: {
            count: 0,
            completed: false,
            status: 'not_started'
          }
        };
      }
    });
  }

  async completeUserChallenge(challengeId: string, userId: string): Promise<UserProgressResponse> {
  const userChallenge = await this.userChallengeModel.findOne({
    userId: new Types.ObjectId(userId),
    challengeId: new Types.ObjectId(challengeId),
  });

  if (!userChallenge) {
    throw new NotFoundException('Desafío no encontrado para el usuario');
  }

  if (userChallenge.completed) {
    return this.formatUserProgress(userChallenge);
  }

  // Marcar como completado y otorgar recompensa
  userChallenge.completed = true;
  userChallenge.status = 'completed';
  await userChallenge.save();

  // Otorgar recompensas
  const challenge = await this.challengeModel.findById(challengeId);
  if (!challenge) throw new NotFoundException('Desafío global no encontrado');

  await this.userModel.findByIdAndUpdate(userId, {
    $inc: {
      coins: challenge.reward.coins,
      experience: 100,
      totalCoinsEarned: challenge.reward.coins,
      challengesCompleted: 1,
    },
  });

  return this.formatUserProgress(userChallenge);
}

}