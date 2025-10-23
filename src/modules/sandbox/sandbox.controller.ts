import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { SandboxService } from './sandbox.service';
import { StartBattleDto } from './dto/start-battle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Types } from 'mongoose';

@Controller('sandbox')
@UseGuards(JwtAuthGuard)
export class SandboxController {
  constructor(private readonly sandboxService: SandboxService) {}

  @Get('enemy/current')
  async getCurrentMonthEnemy() {
    return this.sandboxService.getCurrentMonthEnemy();
  }

  @Get('enemies')
  async findAllEnemies() {
    return this.sandboxService.findAllEnemies();
  }

  @Get('enemies/:id')
  async findEnemyById(@Param('id') id: string) {
    return this.sandboxService.findEnemyById(id);
  }

  @Post('battles/start')
  async startBattle(
    @GetUser() userId: Types.ObjectId,
    @Body() startBattleDto: StartBattleDto,
  ) {
    return this.sandboxService.startBattle(userId, startBattleDto);
  }

  @Post('battles/:battleId/turn')
  async processBattleTurn(@Param('battleId') battleId: string) {
    return this.sandboxService.processBattleTurn(battleId);
  }

  @Get('battles/:battleId')
  async getBattleById(@Param('battleId') battleId: string) {
    return this.sandboxService.getBattleById(battleId);
  }

  @Get('battles/user')
  async getUserBattles(@GetUser() userId: Types.ObjectId) {
    return this.sandboxService.getUserBattles(userId);
  }
}