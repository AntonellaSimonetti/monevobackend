import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpStatus,
  BadRequestException,
  Request,
  NotFoundException,
} from '@nestjs/common';
import { ParseObjectIdPipe } from '../../common/pipes/parse-objectid.pipe';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './dto';
import { UpdateMetaFinancieraDto } from './dto/update-meta-financiera.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { IUser } from './interfaces/user.interface';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('current')
  @ApiOperation({ summary: 'Get current user data' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return current user data',
    type: UserResponseDto,
  })
  async getCurrentUser(@Request() req) {
    const user = await this.usersService.findOne(req.user.id);
    return new UserResponseDto(user);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user data (alias for /current)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return current user data',
    type: UserResponseDto,
  })
  async getCurrentUserMe(@Request() req) {
    const user = await this.usersService.findOne(req.user.id);
    return user;  // Retornamos el usuario directamente sin usar DTO
  }

  @Get('meta-financiera')
  @ApiOperation({ summary: 'Get user financial goal' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return user financial goal',
  })
  async getMetaFinanciera(@Request() req) {
    const user = await this.usersService.findOne(req.user.id);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return {
      montoMeta: user.metaFinanciera?.montoMeta || 0,
      plazoMeses: user.metaFinanciera?.plazoMeses || 12,
      ahorroActual: user.metaFinanciera?.ahorroActual || 0
    };
  }

  @Patch('meta-financiera')
  @ApiOperation({ summary: 'Update user financial goal' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Financial goal has been successfully updated',
  })
  async updateMetaFinanciera(
    @Request() req,
    @Body() updateMetaFinancieraDto: UpdateMetaFinancieraDto,
  ) {
    const updatedUser = await this.usersService.updateMetaFinanciera(
      req.user.id,
      updateMetaFinancieraDto
    );

    return {
      montoMeta: updatedUser.metaFinanciera?.montoMeta || 0,
      plazoMeses: updatedUser.metaFinanciera?.plazoMeses || 12,
      ahorroActual: updatedUser.metaFinanciera?.ahorroActual || 0,
      gastoMensual: updatedUser.metaFinanciera?.gastoMensual || 0
    };
  }

  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return current user data',
    type: UserResponseDto,
  })
  async getMe(@Request() req) {
    return this.getCurrentUser(req);
  }

  @Patch('current')
  @ApiOperation({ summary: 'Update current user data' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User has been successfully updated',
    type: UserResponseDto,
  })
  async updateCurrentUser(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    const updatedUser = await this.usersService.updateCurrentUser(req.user.id, {
      ...updateUserDto,
      lastActivityDate: new Date()
    });
    return new UserResponseDto(updatedUser);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User has been successfully created.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'User already exists with this email or username.',
  })
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return new UserResponseDto(user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return all users',
    type: [UserResponseDto],
  })
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map((user) => new UserResponseDto(user));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by id' })
  @ApiParam({ name: 'id', description: 'User ID (24-character hex)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return the user',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found.',
  })
  async findOne(@Param('id', new ParseObjectIdPipe()) id: string) {
    const user = await this.usersService.findOne(id);
    return new UserResponseDto(user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a user' })
  @ApiParam({ name: 'id', description: 'User ID (24-character hex)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User has been successfully updated.',
    type: UserResponseDto,
  })
  async update(
    @Param('id', new ParseObjectIdPipe()) id: string,
    @Body() updateUserDto: UpdateUserDto
  ) {
    const user = await this.usersService.update(id, updateUserDto);
    return new UserResponseDto(user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a user' })
  @ApiParam({ name: 'id', description: 'User ID (24-character hex)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User has been successfully deleted.',
  })
  async remove(@Param('id') id: string) {
    await this.usersService.softDelete(id);
    return { message: 'User deleted successfully' };
  }

  @Post(':id/experience')
  @ApiOperation({ summary: 'Add experience to a user' })
  @ApiParam({ name: 'id', description: 'User ID (24-character hex)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Experience added successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid experience amount' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async addExperience(
    @Param('id', new ParseObjectIdPipe()) id: string,
    @Body('amount') amount?: number,
    @Body('experience') experience?: number
  ) {
    const experienceAmount = amount || experience;
    if (!experienceAmount || isNaN(experienceAmount)) {
      throw new BadRequestException('Valid experience amount is required');
    }
    const user = await this.usersService.updateExperience(id, experienceAmount);
    return new UserResponseDto(user);
  }

  @Patch(':id/coins')
  @ApiOperation({ summary: 'Update user coins' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Coins updated successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid amount' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async updateCoins(
    @Param('id', new ParseObjectIdPipe()) id: string,
    @Body('amount') amount: number,
  ): Promise<UserResponseDto> {
    if (!amount || isNaN(amount)) {
      throw new BadRequestException('Valid amount is required');
    }
    const updatedUser = await this.usersService.addCoins(id, amount);
    return new UserResponseDto(updatedUser);
  }

  @Post('achievement')
  @ApiOperation({ summary: 'Add achievement to current user' })
  async addAchievement(
    @GetUser() user: IUser,
    @Body('achievement') achievement: string,
  ): Promise<IUser> {
    return this.usersService.addAchievement(user.id, achievement);
  }

  @Post(':id/streak')
  @ApiOperation({ summary: 'Update user streak' })
  @ApiParam({ name: 'id', description: 'User ID (24-character hex)' })
  async updateStreak(
    @Param('id', new ParseObjectIdPipe()) id: string
  ) {
    const user = await this.usersService.updateStreak(id);
    return new UserResponseDto(user);
  }
}