import { Document, Types } from 'mongoose';
import { InternalTransaction } from '../schema/internalTransaction.schema';

export interface IInternalTransaction
  extends Omit<InternalTransaction, keyof Document>,
    Document {
  _id: Types.ObjectId;
}
