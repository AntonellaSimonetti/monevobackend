import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Enemy, EnemyDocument } from './schemas/enemy.schema';
import { Battle, BattleDocument } from './schemas/battle.schema';
import { StartBattleDto } from './dto/start-battle.dto';

@Injectable()
export class SandboxService {
  constructor(
    @InjectModel(Enemy.name) private enemyModel: Model<EnemyDocument>,
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
  ) {}

  async findAllEnemies(): Promise<Enemy[]> {
    return this.enemyModel.find().exec();
  }

  async getCurrentMonthEnemy(): Promise<Enemy | null> {
    const currentMonth = new Date().getMonth();
    const enemy = await this.enemyModel.findOne({ mes: currentMonth }).exec();
    if (!enemy) {
      return this.enemyModel.findOne({ mes: 0 }).exec();
    }
    return enemy;
  }

  async findEnemyById(id: string): Promise<Enemy> {
    const enemy = await this.enemyModel.findById(id).exec();
    if (!enemy) {
      throw new NotFoundException(`Enemy with ID ${id} not found`);
    }
    return enemy;
  }

  async startBattle(userId: Types.ObjectId, startBattleDto: StartBattleDto): Promise<Battle> {
    const enemy = await this.findEnemyById(startBattleDto.enemyId.toString());
    const date = new Date();
    
    const battle = new this.battleModel({
      userId,
      enemyId: enemy._id,
      playerMaxHP: 100,
      playerCurrentHP: 100,
      enemyMaxHP: enemy.maxHP,
      enemyCurrentHP: enemy.maxHP,
      battleLog: ['¡La batalla comienza!'],
      isCompleted: false,
      playerWon: false,
      month: date.getMonth(),
      year: date.getFullYear(),
    });

    return battle.save();
  }

  async processBattleTurn(battleId: string): Promise<Battle> {
    const battle = await this.battleModel.findById(battleId).exec();
    if (!battle) {
      throw new NotFoundException(`Battle with ID ${battleId} not found`);
    }

    const enemy = await this.enemyModel.findById(battle.enemyId).exec();
    if (!enemy) {
      throw new NotFoundException(`Enemy not found for battle ${battleId}`);
    }

    // Player attacks first
    const playerDamage = Math.max(20 - Math.floor(enemy.atk/2), 1);
    battle.enemyCurrentHP -= playerDamage;
    battle.battleLog.push(`¡Jugador causa ${playerDamage} de daño!`);

    // Enemy attacks if still alive
    if (battle.enemyCurrentHP > 0) {
      const enemyDamage = Math.max(enemy.atk - 5, 1);
      battle.playerCurrentHP -= enemyDamage;
      const habilidad = enemy.habilidades[Math.floor(Math.random() * enemy.habilidades.length)];
      battle.battleLog.push(`${enemy.nombre} usa ${habilidad} y causa ${enemyDamage} de daño!`);
    }

    // Check battle status
    if (battle.enemyCurrentHP <= 0) {
      battle.isCompleted = true;
      battle.playerWon = true;
      battle.battleLog.push('¡Victoria! Recompensas obtenidas: ' + enemy.recompensas.join(', '));
    } else if (battle.playerCurrentHP <= 0) {
      battle.isCompleted = true;
      battle.playerWon = false;
      battle.battleLog.push('Derrota... ¡Mejor suerte la próxima vez!');
    }

    return battle.save();
  }

  async getBattleById(battleId: string): Promise<Battle> {
    const battle = await this.battleModel.findById(battleId).exec();
    if (!battle) {
      throw new NotFoundException(`Battle with ID ${battleId} not found`);
    }
    return battle;
  }

  async getUserBattles(userId: Types.ObjectId): Promise<Battle[]> {
    return this.battleModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }
}