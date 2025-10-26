import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ChallengeStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

interface Reward {
  coins: number;
  item: string;
}

@Schema({ timestamps: true, collection: 'challenges' })
export class Challenge {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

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
  reward: Reward;
}

export type ChallengeDocument = Challenge & Document;
export const ChallengeSchema = SchemaFactory.createForClass(Challenge);