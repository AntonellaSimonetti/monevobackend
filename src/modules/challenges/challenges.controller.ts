import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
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
  async initializeChallenges(@GetUser() userId: string): Promise<any[]> {
    return this.challengesService.initializeUserChallenges(userId);
  }

  @Post()
  create(@Body() createChallengeDto: CreateChallengeDto): Promise<Challenge> {
    return this.challengesService.create(createChallengeDto);
  }

  @Get()
  async findAll(@GetUser() userId: string): Promise<any[]> {
    console.log('📊 Solicitando desafíos para usuario:', userId);
    return this.challengesService.getUserChallenges(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Challenge> {
    const challenge = await this.challengesService.findOne(id);
    if (!challenge) {
      throw new NotFoundException('Desafío no encontrado');
    }
    return challenge;
  }
  
  @Put(':id/complete')
async completeChallenge(
  @Param('id') id: string,
  @GetUser() userId: string, // 👈 ya devuelve el ID directo
): Promise<any> {
  return this.challengesService.completeUserChallenge(id, userId);
}

@Put(':id/increment')
async incrementChallenge(
  @Param('id') id: string,
  @GetUser() userId: string, // 👈 igual acá
): Promise<any> {
  return this.challengesService.incrementUserProgress(id, userId);
}



}
