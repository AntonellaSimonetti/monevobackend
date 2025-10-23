import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { RewardsService } from './rewards.service';
import { CreateRewardDto } from './dto/create-reward.dto';
import { Reward } from './schemas/reward.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Types } from 'mongoose';

@Controller('rewards')
@UseGuards(JwtAuthGuard)
export class RewardsController {
  constructor(private readonly rewardsService: RewardsService) {}

  @Post()
  create(@Body() createRewardDto: CreateRewardDto): Promise<Reward> {
    return this.rewardsService.create(createRewardDto);
  }

  @Get()
  findAll(): Promise<Reward[]> {
    return this.rewardsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Reward> {
    return this.rewardsService.findOne(id);
  }

  @Get('user/:userId')
  findByUser(@Param('userId') userId: string): Promise<Reward[]> {
    return this.rewardsService.findByUser(new Types.ObjectId(userId));
  }

  @Post(':id/unlock/:userId')
  unlockReward(
    @Param('id') rewardId: string,
    @Param('userId') userId: string,
  ): Promise<Reward> {
    return this.rewardsService.unlockReward(
      new Types.ObjectId(userId),
      rewardId,
    );
  }
}