import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseDocument } from '../../../common/schemas/base.schema';

export type ItemDocument = BaseDocument & Item;

export enum ItemRatity {
  COMUN = 'comun',
  RARO = 'raro',
  LEGENDARIO = 'legendario',
}

export enum ItemCategory {
  ARMAS = 'armas',
  ARMADURAS = 'armaduras',
  CONSUMIBLES = 'consumibles',
}

@Schema({
  timestamps: true,
  collection: 'items',
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
})
export class Item {
  static name = 'Item';

  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: ItemRatity, required: true })
  rarity: ItemRatity;

  @Prop({ required: true })
  description: string;

  @Prop({ required: false })
  effect?: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ type: String, enum: ItemCategory, required: true })
  category: ItemCategory;
}

export const ItemSchema = SchemaFactory.createForClass(Item);
