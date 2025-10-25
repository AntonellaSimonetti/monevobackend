import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type EnemyDocument = Enemy & Document;

@Schema({ timestamps: true })
export class Enemy extends BaseDocument {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  level: number;

  @Prop({ required: true })
  maxHP: number;

  @Prop({ required: true })
  atk: number;

  @Prop({ type: [String], required: true })
  abilities: string[];

  @Prop({ type: [String], required: true })
  rewards: string[];

  @Prop({ required: true })
  month: number; // Month when the enemy appears (0-11)

  @Prop({ default: true })
  isActive: boolean;
}

export const EnemySchema = SchemaFactory.createForClass(Enemy);