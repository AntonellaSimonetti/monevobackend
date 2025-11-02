import { Controller, Get, Post, Body, Param, Put, UseGuards, NotFoundException } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { Challenge } from './schemas/challenge.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { ChallengeResponseDto } from './dto/challenge-response.dto';

@Controller('challenges')
@UseGuards(JwtAuthGuard)
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Post('init')
  async initializeChallenges(@GetUser() user: any): Promise<any[]> {
    return this.challengesService.initializeUserChallenges(user.sub);
  }

  @Post()
  create(@Body() createChallengeDto: CreateChallengeDto): Promise<Challenge> {
    return this.challengesService.create(createChallengeDto);
  }

  @Get()
  async findAll(@GetUser() user: any): Promise<any[]> {
    return this.challengesService.getUserChallenges(user.sub);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Challenge> {
    const challenge = await this.challengesService.findOne(id);
    if (!challenge) {
      throw new NotFoundException('Desafío no encontrado');
    }
    return challenge;
  }

  @Put(':id/count')
  async incrementCount(
    @Param('id') id: string,
    @GetUser() user: any
  ): Promise<any> {
    const result = await this.challengesService.incrementUserProgress(id, user.sub);
    if (!result) {
      throw new NotFoundException('Desafío no encontrado o ya completado');
    }
    return result;
  }
}