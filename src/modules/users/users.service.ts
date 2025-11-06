import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User } from './schemas/user.schema';
import { MetaFinanciera } from './schemas/meta-financiera.schema';
import { CreateUserDto, UpdateUserDto } from './dto';
import { UpdateMetaFinancieraDto } from './dto/update-meta-financiera.dto';
import { IUser } from './interfaces/user.interface';

@Injectable()
export class UsersService {
  private readonly logger = new Logger('UsersService');

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<IUser>,
    @InjectModel(MetaFinanciera.name) private readonly metaFinancieraModel: Model<MetaFinanciera>,
  ) {}

  async updateMetaFinanciera(
    userId: string,
    updateMetaFinancieraDto: UpdateMetaFinancieraDto,
  ): Promise<IUser> {
    this.logger.debug('Updating meta financiera for user:', userId);
    this.logger.debug('Update data:', updateMetaFinancieraDto);

    try {
      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      // Actualizar directamente los campos de meta financiera
      user.metaFinanciera = {
        montoMeta: updateMetaFinancieraDto.montoMeta,
        plazoMeses: updateMetaFinancieraDto.plazoMeses,
        ahorroActual: updateMetaFinancieraDto.ahorroActual || 0,
        gastoMensual: updateMetaFinancieraDto.gastoMensual || 0,
      };

      const updatedUser = await user.save();
      this.logger.debug('Meta financiera updated successfully:', updatedUser.metaFinanciera);
      return updatedUser;
    } catch (error) {
      this.logger.error('Error updating meta financiera:', error);
      throw error;
    }
  }

  async create(createUserDto: CreateUserDto): Promise<IUser> {
    const logger = new Logger('UsersService');
    logger.log('==== Starting User Creation ====');
    logger.log('createUserDto:', createUserDto);

    logger.log('Received DTO:', JSON.stringify(createUserDto, null, 2));

    // verifica si el usuario ya existe
    const existingUser = await this.userModel.findOne({
      $or: [
        { email: createUserDto.email },
        { username: createUserDto.username },
      ],
    });

    if (existingUser) {
      logger.log('❌ User already exists');
      throw new ConflictException(
        'User already exists with this email or username',
      );
    }

    logger.log('✅ User does not exist, proceeding with creation');

    // Hash de la contraseña con configuración específica
    const salt = await bcrypt.genSalt(10); // Usando 10 rounds específicamente
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    logger.log('✅ Password hashed successfully');
    logger.log('Original password length:', createUserDto.password.length);
    logger.log('Hashed password length:', hashedPassword.length);

    // Crear el nuevo usuario
    const user = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });

    const savedUser = await user.save();
    logger.log('✅ User saved successfully');
    logger.log('Saved password hash:', savedUser.password);

    return savedUser;
  }

  async findAll(): Promise<IUser[]> {
    return this.userModel.find().exec();
  }

  async findOne(id: string): Promise<IUser> {
    try {
      const user = await this.userModel.findById(id).exec();
      if (!user) {
        this.logger.warn(`User not found with id: ${id}`);
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error) {
      this.logger.error(`Error finding user with id ${id}:`, error);
      if (error.name === 'CastError') {
        throw new NotFoundException('User not found - Invalid ID format');
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const logger = new Logger('UsersService');
    logger.log('\n🔍 ==== BÚSQUEDA DE USUARIO POR EMAIL ==== 🔍');
    logger.log('Email a buscar:', email);

    // Buscar el usuario por email
    const user = await this.userModel.findOne({ email: email }).exec();

    if (user) {
      logger.log('✅ Usuario encontrado');
      logger.log('Datos del usuario:', {
        id: user._id,
        email: user.email,
        username: user.username,
      });

      // Debug adicional del documento
      logger.log(
        'Documento completo:',
        JSON.stringify(user.toObject(), null, 2),
      );
    } else {
      logger.log('❌ Usuario no encontrado');

      // Debug adicional
      const allUsers = await this.userModel.find({}, { email: 1 }).exec();
      logger.log('📋 Todos los usuarios en la base de datos:');
      allUsers.forEach((u) => {
        logger.log(`- Email: ${u.email}`);
      });
    }

    return user;
  }

  async findByUsername(username: string): Promise<IUser | null> {
    return this.userModel.findOne({ username, isDeleted: false });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<IUser> {
    const logger = new Logger('UsersService:update');
    const filter = { _id: id, isDeleted: false };
    logger.log(`update() called with id=${id}`);
    logger.debug(`updateUserDto: ${JSON.stringify(updateUserDto)}`);
    logger.debug(`filter: ${JSON.stringify(filter)}`);

    try {
      const user = await this.userModel
        .findOneAndUpdate(filter, updateUserDto, {
          new: true,
        })
        .exec();

      logger.log(`findOneAndUpdate returned ${user ? 'a user' : 'null'}`);

      if (!user) {
        logger.warn(`User not found for filter: ${JSON.stringify(filter)}`);
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (err) {
      logger.error('Error in update()', err?.stack || err);
      throw err;
    }
  }

  async updateCurrentUser(id: string, updateUserDto: UpdateUserDto): Promise<IUser> {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, updateUserDto);
    return await user.save();
  }

  async updateExperience(id: string, experienceGained: number): Promise<IUser> {
    const logger = new Logger('UsersService:updateExperience');
    logger.log(`Adding ${experienceGained} experience to user ${id}`);

    const user = await this.findOne(id);
    const previousExp = user.experience;
    const previousLevel = user.level;
    
    user.experience += experienceGained;
    user.lastActivityDate = new Date();

    // Verificar si el usuario sube de nivel
    while (user.experience >= user.maxExperience) {
      user.level += 1;
      user.experience -= user.maxExperience;
      user.maxExperience = Math.floor(user.maxExperience * 1.5); // Incremento del 50% en exp requerida
      user.maxHealth += 10;
      user.health = user.maxHealth;
      user.attack += 2;
      user.defense += 1;
    }

    const savedUser = await user.save();
    logger.log(`Updated experience from ${previousExp} to ${savedUser.experience}`);
    if (savedUser.level > previousLevel) {
      logger.log(`User leveled up from ${previousLevel} to ${savedUser.level}!`);
    }
    
    return savedUser.toObject();
  }

  async updateStreak(id: string): Promise<IUser> {
    const user = await this.findOne(id);
    const now = new Date();
    const lastActivity = new Date(user.lastActivityDate);

    // Verificar si es un nuevo día (más de 24 horas desde la última actividad)
    if (now.getTime() - lastActivity.getTime() > 24 * 60 * 60 * 1000) {
      user.streak += 1;
      // Bonus por racha
      const streakBonus = Math.floor(user.streak / 7) * 5; // 5 monedas extra por cada semana de racha
      user.coins += streakBonus;
    }

    user.lastActivityDate = now;
    return user.save();
  }

  async softDelete(id: string): Promise<void> {
    const result = await this.userModel.updateOne(
      { _id: id, isDeleted: false },
      { isDeleted: true },
    );

    if (result.modifiedCount === 0) {
      throw new NotFoundException('User not found');
    }
  }

  async addCoins(id: string, amount: number): Promise<IUser> {
    const logger = new Logger('UsersService:addCoins');
    logger.log(`Adding ${amount} coins to user ${id}`);

    const user = await this.findOne(id);
    const previousCoins = user.coins;
    
    user.coins += amount;
    user.totalCoinsEarned += amount;
    user.lastActivityDate = new Date();
    
    const savedUser = await user.save();
    logger.log(`Updated coins from ${previousCoins} to ${savedUser.coins}`);
    return savedUser.toObject();
  }

  async addAchievement(id: string, achievement: string): Promise<IUser> {
    const user = await this.findOne(id);
    if (!user.achievements.includes(achievement)) {
      user.achievements.push(achievement);
      return user.save();
    }
    return user;
  }
}