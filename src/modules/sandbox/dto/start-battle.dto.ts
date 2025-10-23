import { IsMongoId } from 'class-validator';
import { Types } from 'mongoose';

export class StartBattleDto {
  @IsMongoId()
  enemyId: Types.ObjectId;
}