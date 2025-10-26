import { IsString, IsNumber, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ChallengeProgressDto {
  @IsNumber()
  count: number;

  @IsNumber()
  target: number;

  @IsString()
  status: string;

  completed: boolean;
}

export class ChallengeResponseDto {
  challengeId: string;
  name: string;
  description: string;
  progress: ChallengeProgressDto;
  reward: {
    coins: number;
    item: string;
  };
}