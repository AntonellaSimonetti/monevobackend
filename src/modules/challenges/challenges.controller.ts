import { Controller, Get, Post, Body, Param, Put, UseGuards, NotFoundException } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { Challenge } from './schemas/challenge.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('challenges')
@UseGuards(JwtAuthGuard)
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Post()
  create(@Body() createChallengeDto: CreateChallengeDto): Promise<Challenge> {
    return this.challengesService.create(createChallengeDto);
  }

  @Get()
  findAll(): Promise<Challenge[]> {
    return this.challengesService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Challenge> {
    const challenge = await this.challengesService.findOne(id);
    if (!challenge) {
      throw new NotFoundException('Desafío no encontrado');
    }
    return challenge;
  }

  @Put(':id/progress')
  async incrementProgress(@Param('id') id: string): Promise<Challenge> {
    const updatedChallenge = await this.challengesService.incrementProgress(id);
    if (!updatedChallenge) {
      throw new NotFoundException('Desafío no encontrado o ya completado');
    }
    return updatedChallenge;
  }
}