import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type EnemyDocument = Enemy & Document;

@Schema({ timestamps: true })
export class Enemy extends BaseDocument {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  nivel: number;

  @Prop({ required: true })
  maxHP: number;

  @Prop({ required: true })
  atk: number;

  @Prop({ type: [String], required: true })
  habilidades: string[];

  @Prop({ type: [String], required: true })
  recompensas: string[];

  @Prop({ required: true })
  mes: number; // Mes en el que aparece (0-11)
}

export const EnemySchema = SchemaFactory.createForClass(Enemy);