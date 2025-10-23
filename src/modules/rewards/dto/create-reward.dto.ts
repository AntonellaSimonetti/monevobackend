import { IsString, IsEnum, IsNumber, IsOptional, IsObject, IsBoolean, IsDateString } from 'class-validator';
import { RewardType } from '../schemas/reward.schema';

export class CreateRewardDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsEnum(RewardType)
  type: RewardType;

  @IsNumber()
  cost: number;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsObject()
  conditions: Record<string, any>;

  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @IsDateString()
  @IsOptional()
  expirationDate?: Date;
}