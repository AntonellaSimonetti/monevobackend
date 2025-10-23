import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, Document } from 'mongoose';
import { Reward, RewardDocument } from './schemas/reward.schema';
import { CreateRewardDto } from './dto/create-reward.dto';
import { ChallengesService } from '../challenges/challenges.service';
import { Challenge, ChallengeDocument } from '../challenges/schemas/challenge.schema';

@Injectable()
export class RewardsService {
  constructor(
    @InjectModel(Reward.name) private rewardModel: Model<RewardDocument>,
    private readonly challengesService: ChallengesService,
  ) {}

  async create(createRewardDto: CreateRewardDto): Promise<Reward> {
    const reward = new this.rewardModel(createRewardDto);
    return reward.save();
  }

  async findAll(): Promise<Reward[]> {
    return this.rewardModel.find().exec();
  }

  async findOne(id: string): Promise<Reward> {
    const reward = await this.rewardModel.findById(id).exec();
    if (!reward) {
      throw new NotFoundException(`Recompensa con ID ${id} no encontrada`);
    }
    return reward;
  }

  async findByUser(userId: Types.ObjectId): Promise<Reward[]> {
    return this.rewardModel.find({ unlockedBy: userId }).exec();
  }

  async unlockReward(userId: Types.ObjectId, rewardId: string): Promise<Reward> {
    const reward = await this.rewardModel.findById(rewardId).exec();
    if (!reward) {
      throw new NotFoundException(`Recompensa con ID ${rewardId} no encontrada`);
    }
    
    // Verificar si el usuario ya ha desbloqueado esta recompensa
    if (reward.unlockedBy.some(id => id.equals(userId))) {
      return reward;
    }

    // Verificar si el usuario cumple con las condiciones para desbloquear la recompensa
    await this.verifyRewardConditions(userId, reward.conditions);

    // Agregar el usuario al array de unlockedBy
    reward.unlockedBy.push(userId);
    return await reward.save();
  }

  private async verifyRewardConditions(userId: Types.ObjectId, conditions: Record<string, any>): Promise<void> {
    if (!conditions || (Object.keys(conditions).length === 0)) {
      throw new UnauthorizedException('La recompensa no tiene condiciones definidas');
    }

    // Obtener los desafíos completados del usuario
    const completedChallenges = await this.challengesService.getUserCompletedChallenges(userId);

    let conditionsMet = false;

    // Verificar condiciones basadas en el tipo de recompensa y requisitos específicos
    if (conditions.requiredChallenges && conditions.requiredChallenges.length > 0) {
      const hasCompletedRequired = conditions.requiredChallenges.every(challengeId =>
        completedChallenges.some(challenge => {
          const challengeDoc = challenge as unknown as Document;
          return Types.ObjectId.isValid(challengeId) && 
                 challengeDoc._id instanceof Types.ObjectId &&
                 challengeDoc._id.equals(new Types.ObjectId(challengeId));
        })
      );

      if (!hasCompletedRequired) {
        throw new UnauthorizedException('El usuario no cumple con las condiciones requeridas para esta recompensa');
      }
      conditionsMet = true;
    }

    if (conditions.requiredScore && conditions.requiredScore > 0) {
      const totalScore = completedChallenges.reduce((sum, challenge) => {
        const challengeDoc = challenge as unknown as Document & Challenge;
        return sum + (challengeDoc.reward?.coins || 0);
      }, 0);
      
      if (totalScore < conditions.requiredScore) {
        throw new UnauthorizedException(`El usuario necesita ${conditions.requiredScore} puntos para desbloquear esta recompensa`);
      }
      conditionsMet = true;
    }

    if (!conditionsMet) {
      throw new UnauthorizedException('La recompensa tiene un formato de condiciones inválido');
    }
  }
}