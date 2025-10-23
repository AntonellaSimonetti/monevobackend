import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type InternalTransactionDocument = BaseDocument & InternalTransaction;

@Schema({
  timestamps: true,
  collection: 'internaltransactions',
})
export class InternalTransaction {
  static name = 'InternalTransactions';

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    autopopulate: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Item',
    required: true,
    autopopulate: true,
  })
  itemId: Types.ObjectId;

  @Prop({ required: true })
  date: Date;
}
