import { IsString, IsNumber, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class RewardDto {
  @IsNumber()
  coins: number;

  @IsString()
  item: string;
}

export class CreateChallengeDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsNumber()
  target: number;

  @IsObject()
  @ValidateNested()
  @Type(() => RewardDto)
  reward: RewardDto;
}

// Aseguramos que al crear un desafío solo se usen estos campos
export type CreateChallengeDtoKeys = keyof CreateChallengeDto;