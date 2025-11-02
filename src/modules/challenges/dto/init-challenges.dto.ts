import { IsMongoId } from 'class-validator';

export class InitChallengesDto {
  @IsMongoId()
  userId: string;
}