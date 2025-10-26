import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Challenge } from './challenge.schema';

@Schema({ timestamps: true, collection: 'userchallenges' })
export class UserChallenge {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Challenge', required: true })
  challengeId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, default: 0 })
  count: number;

  @Prop({ required: true })
  target: number;

  @Prop({
    type: {
      coins: { type: Number, required: true },
      item: { type: String, required: true }
    },
    required: true,
    _id: false
  })
  reward: {
    coins: number;
    item: string;
  };

  @Prop({ default: false })
  completed: boolean;

  @Prop({ default: 'not_started', enum: ['not_started', 'in_progress', 'completed'] })
  status: string;
}

export type UserChallengeDocument = UserChallenge & Document;
export const UserChallengeSchema = SchemaFactory.createForClass(UserChallenge);

// Crear un índice compuesto para asegurar que un usuario solo tenga un progreso por desafío
UserChallengeSchema.index({ userId: 1, challengeId: 1 }, { unique: true });

// Índices adicionales para mejorar el rendimiento de las consultas frecuentes
UserChallengeSchema.index({ userId: 1, completed: 1 });
UserChallengeSchema.index({ userId: 1, status: 1 });