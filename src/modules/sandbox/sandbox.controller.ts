import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { SandboxService } from './sandbox.service';
import { StartBattleDto } from './dto/start-battle.dto';
import { UseItemDto } from './dto/use-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Types } from 'mongoose';

@Controller('sandbox/battle')
@UseGuards(JwtAuthGuard)
export class SandboxController {
  constructor(private readonly sandboxService: SandboxService) {}

  @Post('start')
  async startBattle(
    @GetUser() userId: Types.ObjectId,
  ) {
    return this.sandboxService.startBattle(userId);
  }

  @Post(':battleId/attack')
  async attackEnemy(
    @Param('battleId') battleId: string,
    @GetUser() userId: Types.ObjectId,
  ) {
    return this.sandboxService.processAttack(battleId, userId);
  }

  @Post(':battleId/use-item')
  async useItem(
    @Param('battleId') battleId: string,
    @GetUser() userId: Types.ObjectId,
    @Body() useItemDto: UseItemDto,
  ) {
    return this.sandboxService.useItem(battleId, userId, useItemDto);
  }

  @Post(':battleId/reset')
  async resetBattle(
    @Param('battleId') battleId: string,
    @GetUser() userId: Types.ObjectId,
  ) {
    return this.sandboxService.resetBattle(battleId, userId);
  }

  @Get('monthly-enemy/current')
  async getCurrentMonthEnemy() {
    const currentMonth = new Date().getMonth();
    return this.sandboxService.getEnemyByMonth(currentMonth);
  }

  @Get(':battleId')
  async getBattleById(
    @Param('battleId') battleId: string,
    @GetUser() userId: Types.ObjectId,
  ) {
    return this.sandboxService.getBattleById(battleId, userId);
  }
}