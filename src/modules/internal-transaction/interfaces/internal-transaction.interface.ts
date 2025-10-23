import { Document } from 'mongoose';

export interface IInternalTransaction extends Document {
  userId: string;
  amount: number;
  type: string;
  description: string;
  createdAt: Date;
}