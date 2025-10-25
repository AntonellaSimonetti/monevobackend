import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type InternalTransactionDocument = BaseDocument & InternalTransaction;

@Schema({
  timestamps: true,
  collection: 'internaltransactions',
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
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

  @Prop({ required: true }) //Este campo total es por que el dia de mañana puede cambiar el precio de lo items, para saber cuanto se pago en el momento de compra
  totalAmount: number;
}

export const InternalTransactionSchema =
  SchemaFactory.createForClass(InternalTransaction);
