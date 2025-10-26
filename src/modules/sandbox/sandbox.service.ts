import {
  Injectable,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
} from '@nestjs/common';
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
      name: 'Goblin del Pantano',
      level: 5,
      maxHP: 80,
      atk: 12,
      abilities: ['Emboscada'],
      rewards: ['100 monedas','30 XP', 'Daga Envenenada'],
      month: 0,
      isActive: true,
    },
    {
      name: 'Bruja de las Sombras',
      level: 20,
      maxHP: 240,
      atk: 34,
      abilities: ['Maldición', 'Brebaje Oscuro'],
      rewards: ['100 monedas','90 XP', 'Ampolla de Sombras'],
      month: 1,
      isActive: true,
    },
    {
      name: 'Esqueleto Errante',
      level: 8,
      maxHP: 100,
      atk: 18,
      abilities: ['Golpe Frío'],
      rewards: ['100 monedas','45 XP', 'Espada de Hierro'],
      month: 2,
      isActive: true,
    },
    {
      name: 'Lobo Fantasma',
      level: 12,
      maxHP: 150,
      atk: 22,
      abilities: ['Aullido Mortal', 'Zarpazo'],
      rewards: ['100 monedas','60 XP', 'Poción de Vida'],
      month: 3,
      isActive: true,
    },
    {
      name: 'Caballero Caído',
      level: 25,
      maxHP: 300,
      atk: 40,
      abilities: ['Carga Oscura'],
      rewards: ['100 monedas','110 XP', 'Armadura de Acero'],
      month: 4,
      isActive: true,
    },
    {
      name: 'Serpiente de Fuego',
      level: 18,
      maxHP: 220,
      atk: 30,
      abilities: ['Quemadura', 'Deslizamiento'],
      rewards: ['100 monedas','85 XP', 'Poción de Veneno'],
      month: 5,
      isActive: true,
    },
    {
      name: 'Hada Corrupta',
      level: 10,
      maxHP: 120,
      atk: 20,
      abilities: ['Encanto'],
      rewards: ['100 monedas','50 XP', 'Elixir Vital'],
      month: 6,
      isActive: true,
    },
    {
      name: 'Minotauro Salvaje',
      level: 28,
      maxHP: 340,
      atk: 45,
      abilities: ['Embate', 'Rugido'],
      rewards: ['100 monedas','130 XP', 'Espada Carmesí'],
      month: 7,
      isActive: true,
    },
    {
      name: 'Nigromante Errante',
      level: 22,
      maxHP: 260,
      atk: 36,
      abilities: ['Invocación', 'Toque Fúnebre'],
      rewards: ['100 monedas','100 XP', 'Escudo Mágico'],
      month: 8,
      isActive: true,
    },
    {
      name: 'Araña de Cristal',
      level: 16,
      maxHP: 200,
      atk: 28,
      abilities: ['Red Cortante'],
      rewards: ['100 monedas','75 XP', 'Espada de Diamante'],
      month: 9,
      isActive: true,
    },
    {
      name: 'Guardián del Bosque',
      level: 14,
      maxHP: 180,
      atk: 26,
      abilities: ['Raíces Vivas', 'Golpe de Tronco'],
      rewards: ['100 monedas','70 XP', 'Escudo de Madera'],
      month: 10,
      isActive: true,
    },
    {
      name: 'Ángel Caído',
      level: 30,
      maxHP: 400,
      atk: 50,
      abilities: ['Luz Profana', 'Juicio Final'],
      rewards: ['100 monedas','150 XP', 'Armadura Bendita'],
      month: 11,
      isActive: true,
    },
  ];

  constructor(
    @InjectModel(Battle.name) private battleModel: Model<BattleDocument>,
    @InjectModel(Enemy.name) private enemyModel: Model<EnemyDocument>,
    private readonly battleTransformer: BattleTransformer,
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
    const enemy = await this.enemyModel
      .findOne({
        month: currentMonth,
        isActive: true,
      })
      .exec();

    if (!enemy) {
      throw new NotFoundException(
        `No se encontró un enemigo activo para el mes ${currentMonth}`,
      );
    }

    return enemy;
  }

  async getAllEnemies() {
    return this.enemyModel.find().sort({ month: 1 }).exec();
  }

  async updateEnemy(id: string, updateData: Partial<Enemy>) {
    const enemy = await this.enemyModel
      .findByIdAndUpdate(id, { $set: updateData }, { new: true })
      .exec();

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
    const lastDayOfMonth = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0,
    ).getDate();
    if (date.getDate() !== lastDayOfMonth) {
      throw new BadRequestException(
        'Las batallas solo están disponibles el último día del mes',
      );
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

  async processAttack(
    battleId: string,
    userId: Types.ObjectId,
  ): Promise<Battle> {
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

  async useItem(
    battleId: string,
    userId: Types.ObjectId,
    useItemDto: UseItemDto,
  ): Promise<Battle> {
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
      battle.player.hp = Math.min(
        battle.player.maxHp,
        battle.player.hp + healAmount,
      );
      battle.battleLog.push(
        `Usaste una poción de vida y recuperaste ${healAmount} HP`,
      );
    } else if (itemType === ItemType.POISON_POTION) {
      if (battle.items.poisonPotions <= 0) {
        throw new BadRequestException(
          'No tienes pociones de veneno disponibles',
        );
      }

      const poisonDamage = 15;
      battle.items.poisonPotions--;
      battle.enemy.hp = Math.max(0, battle.enemy.hp - poisonDamage);
      battle.battleLog.push(
        `Usaste una poción de veneno y causaste ${poisonDamage} de daño`,
      );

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

  async getBattleById(
    battleId: string,
    userId: Types.ObjectId,
  ): Promise<Battle> {
    return this.validateBattle(battleId, userId);
  }

  private async validateBattle(
    battleId: string,
    userId: Types.ObjectId,
  ): Promise<Battle> {
    const battle = await this.battleModel.findById(battleId).exec();

    if (!battle) {
      throw new NotFoundException('Batalla no encontrada');
    }

    if (!battle.userId.equals(userId)) {
      throw new BadRequestException(
        'No tienes permiso para acceder a esta batalla',
      );
    }

    return battle;
  }

  async getUserBattles(userId: Types.ObjectId): Promise<Battle[]> {
    return this.battleModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async getEnemyByMonth(month: number): Promise<Enemy> {
    const normalizedMonth = month % 12;
    const enemy = await this.enemyModel
      .findOne({
        month: normalizedMonth,
        isActive: true,
      })
      .exec();

    if (!enemy) {
      throw new NotFoundException(
        `No se encontró el enemigo para el mes ${month}`,
      );
    }
    return enemy;
  }
}
