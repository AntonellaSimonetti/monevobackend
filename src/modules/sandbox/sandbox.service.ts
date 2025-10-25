import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Enemy, EnemyDocument } from './schemas/enemy.schema';
import { Battle, BattleDocument } from './schemas/battle.schema';
import { StartBattleDto } from './dto/start-battle.dto';
import { UseItemDto, ItemType } from './dto/use-item.dto';
import { BattleTransformer } from './transformers/battle.transformer';
import { BattleResponseDto } from './dto/response/battle.response.dto';
import { AttackResponseDto } from './dto/response/attack.response.dto';
import { UseItemResponseDto } from './dto/response/use-item.response.dto';

@Injectable()
export class SandboxService implements OnModuleInit {
  private readonly defaultEnemies = [
    {
      name: "Zombie Corrupto",
      level: 15,
      maxHP: 150,
      atk: 25,
      abilities: ["Mordisco Tóxico", "Rugido Aterrador"],
      rewards: ["100 monedas", "50 XP", "Poción de Vida"],
      month: 0,
      isActive: true
    },
    {
      name: "Dragón de Fuego",
      level: 18,
      maxHP: 220,
      atk: 32,
      abilities: ["Aliento Ígneo", "Garra Flamígera"],
      rewards: ["120 monedas", "70 XP", "Fragmento Escama"],
      month: 1,
      isActive: true
    },
    {
      name: "Bruja de las Sombras",
      level: 20,
      maxHP: 240,
      atk: 34,
      abilities: ["Maldición", "Brebaje Oscuro"],
      rewards: ["140 monedas", "90 XP", "Ampolla de Sombras"],
      month: 2,
      isActive: true
    }
  ];

  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    @InjectModel(Enemy.name) private enemyModel: Model<EnemyDocument>,
    private readonly battleTransformer: BattleTransformer
  ) {}

  async onModuleInit() {
    try {
      const count = await this.enemyModel.countDocuments();
      if (count === 0) {
        console.log('Iniciando carga de enemigos por defecto...');
        await this.loadDefaultEnemies();
      } else {
        console.log('Los enemigos ya existen en la base de datos');
      }
    } catch (error) {
      console.error('Error al verificar los enemigos:', error);
    }
  }

  private async loadDefaultEnemies() {
    try {
      const result = await this.enemyModel.insertMany(this.defaultEnemies);
      console.log(`${result.length} enemigos cargados exitosamente`);
      return result;
    } catch (error) {
      console.error('Error al cargar los enemigos por defecto:', error);
      throw error;
    }
  }

  async getCurrentMonthEnemy() {
    const currentMonth = new Date().getMonth();
    const enemy = await this.enemyModel.findOne({ 
      month: currentMonth,
      isActive: true 
    }).exec();
    
    if (!enemy) {
      throw new NotFoundException(`No se encontró un enemigo activo para el mes ${currentMonth}`);
    }
    
    return enemy;
  }

  async getAllEnemies() {
    return this.enemyModel.find().sort({ month: 1 }).exec();
  }

  async updateEnemy(id: string, updateData: Partial<Enemy>) {
    const enemy = await this.enemyModel.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    ).exec();

    if (!enemy) {
      throw new NotFoundException(`Enemigo con ID ${id} no encontrado`);
    }

    return enemy;
  }

  async createEnemy(enemyData: Omit<Enemy, '_id'>) {
    const enemy = new this.enemyModel(enemyData);
    return enemy.save();
  }

  async startBattle(userId: Types.ObjectId): Promise<BattleResponseDto> {
    const date = new Date();
    
    // Validar que sea el último día del mes
    const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    if (date.getDate() !== lastDayOfMonth) {
      throw new BadRequestException('Las batallas solo están disponibles el último día del mes');
    }

    // Obtener el enemigo del mes actual
    const currentMonth = date.getMonth();
    const enemy = await this.getEnemyByMonth(currentMonth);

    const battle = new this.battleModel({
      userId,
      player: {
        hp: 120,
        maxHp: 120,
        atk: 30,
      },
      enemy: {
        hp: enemy.maxHP,
        maxHp: enemy.maxHP,
        atk: enemy.atk,
        name: enemy.name,
        level: enemy.level,
        abilities: enemy.abilities,
        rewards: enemy.rewards,
      },
      items: {
        healthPotions: 3,
        poisonPotions: 2,
      },
      battleLog: ['¡La batalla comienza!'],
      isPlayerTurn: true,
      status: 'ONGOING',
      month: date.getMonth(),
      year: date.getFullYear(),
    });

    const savedBattle = await battle.save();
    return this.battleTransformer.toBattleResponse(savedBattle);
  }

  async processAttack(battleId: string, userId: Types.ObjectId): Promise<Battle> {
    const battle = await this.validateBattle(battleId, userId);
    
    if (battle.status !== 'ONGOING') {
      throw new BadRequestException('La batalla ya ha terminado');
    }

    if (!battle.isPlayerTurn) {
      throw new BadRequestException('No es tu turno');
    }

    // Player attacks
    const damage = battle.player.atk;
    battle.enemy.hp = Math.max(0, battle.enemy.hp - damage);
    battle.battleLog.push(`¡Jugador causa ${damage} de daño!`);

    // Check if enemy is defeated
    if (battle.enemy.hp <= 0) {
      battle.status = 'PLAYER_WIN';
      battle.battleLog.push('¡Victoria! Has derrotado al enemigo.');
      return battle.save();
    }

    // Enemy turn
    battle.isPlayerTurn = false;
    const enemyDamage = battle.enemy.atk;
    battle.player.hp = Math.max(0, battle.player.hp - enemyDamage);
    battle.battleLog.push(`${battle.enemy.name} causa ${enemyDamage} de daño!`);

    // Check if player is defeated
    if (battle.player.hp <= 0) {
      battle.status = 'ENEMY_WIN';
      battle.battleLog.push('Has sido derrotado...');
    } else {
      battle.isPlayerTurn = true;
    }

    return battle.save();
  }

  async useItem(battleId: string, userId: Types.ObjectId, useItemDto: UseItemDto): Promise<Battle> {
    const battle = await this.validateBattle(battleId, userId);
    
    if (battle.status !== 'ONGOING') {
      throw new BadRequestException('La batalla ya ha terminado');
    }

    const { itemType } = useItemDto;
    
    if (itemType === ItemType.HEALTH_POTION) {
      if (battle.items.healthPotions <= 0) {
        throw new BadRequestException('No tienes pociones de vida disponibles');
      }
      
      const healAmount = 25;
      battle.items.healthPotions--;
      battle.player.hp = Math.min(battle.player.maxHp, battle.player.hp + healAmount);
      battle.battleLog.push(`Usaste una poción de vida y recuperaste ${healAmount} HP`);
    
    } else if (itemType === ItemType.POISON_POTION) {
      if (battle.items.poisonPotions <= 0) {
        throw new BadRequestException('No tienes pociones de veneno disponibles');
      }
      
      const poisonDamage = 15;
      battle.items.poisonPotions--;
      battle.enemy.hp = Math.max(0, battle.enemy.hp - poisonDamage);
      battle.battleLog.push(`Usaste una poción de veneno y causaste ${poisonDamage} de daño`);

      if (battle.enemy.hp <= 0) {
        battle.status = 'PLAYER_WIN';
        battle.battleLog.push('¡Victoria! Has derrotado al enemigo.');
      }
    }

    return battle.save();
  }

  async resetBattle(battleId: string, userId: Types.ObjectId): Promise<Battle> {
    const battle = await this.validateBattle(battleId, userId);
    
    battle.player.hp = battle.player.maxHp;
    battle.enemy.hp = battle.enemy.maxHp;
    battle.isPlayerTurn = true;
    battle.status = 'ONGOING';
    battle.battleLog = ['¡La batalla ha sido reiniciada!'];

    return battle.save();
  }

  async getBattleById(battleId: string, userId: Types.ObjectId): Promise<Battle> {
    return this.validateBattle(battleId, userId);
  }

  private async validateBattle(battleId: string, userId: Types.ObjectId): Promise<Battle> {
    const battle = await this.battleModel.findById(battleId).exec();
    
    if (!battle) {
      throw new NotFoundException('Batalla no encontrada');
    }

    if (!battle.userId.equals(userId)) {
      throw new BadRequestException('No tienes permiso para acceder a esta batalla');
    }

    return battle;
  }

  async getUserBattles(userId: Types.ObjectId): Promise<Battle[]> {
    return this.battleModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async getEnemyByMonth(month: number): Promise<Enemy> {
    const normalizedMonth = month % 12;
    const enemy = await this.enemyModel.findOne({ 
      month: normalizedMonth,
      isActive: true 
    }).exec();
    
    if (!enemy) {
      throw new NotFoundException(`No se encontró el enemigo para el mes ${month}`);
    }
    return enemy;
  }
}