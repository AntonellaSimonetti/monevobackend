import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type BattleDocument = Battle & Document;

class ItemsInventory {
  @Prop({ required: true, default: 0 })
  healthPotions: number;

  @Prop({ required: true, default: 0 })
  poisonPotions: number;
}

class PlayerState {
  @Prop({ required: true })
  hp: number;

  @Prop({ required: true })
  maxHp: number;

  @Prop({ required: true })
  atk: number;
}

class EnemyState {
  @Prop({ required: true })
  hp: number;

  @Prop({ required: true })
  maxHp: number;

  @Prop({ required: true })
  atk: number;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  level: number;

  @Prop({ type: [String], required: true })
  abilities: string[];

  @Prop({ type: [String], required: true })
  rewards: string[];
}

@Schema({ timestamps: true })
export class Battle extends BaseDocument {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: PlayerState, required: true })
  player: PlayerState;

  @Prop({ type: EnemyState, required: true })
  enemy: EnemyState;

  @Prop({ type: ItemsInventory, required: true, default: { healthPotions: 0, poisonPotions: 0 } })
  items: ItemsInventory;

  @Prop({ type: [String], default: [] })
  battleLog: string[];

  @Prop({ required: true, default: true })
  isPlayerTurn: boolean;

  @Prop({ required: true, enum: ['ONGOING', 'PLAYER_WIN', 'ENEMY_WIN'], default: 'ONGOING' })
  status: string;

  @Prop({ required: true })
  month: number;

  @Prop({ required: true })
  year: number;
}

export const BattleSchema = SchemaFactory.createForClass(Battle);