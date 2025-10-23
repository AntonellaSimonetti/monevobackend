import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type BattleDocument = Battle & Document;

@Schema({ timestamps: true })
export class Battle extends BaseDocument {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Enemy', required: true })
  enemyId: Types.ObjectId;

  @Prop({ required: true })
  playerMaxHP: number;

  @Prop({ required: true })
  playerCurrentHP: number;

  @Prop({ required: true })
  enemyMaxHP: number;

  @Prop({ required: true })
  enemyCurrentHP: number;

  @Prop({ required: true, default: false })
  isCompleted: boolean;

  @Prop({ required: true, default: false })
  playerWon: boolean;

  @Prop({ type: [String], default: [] })
  battleLog: string[];

  @Prop({ required: true })
  month: number;

  @Prop({ required: true })
  year: number;
}

export const BattleSchema = SchemaFactory.createForClass(Battle);