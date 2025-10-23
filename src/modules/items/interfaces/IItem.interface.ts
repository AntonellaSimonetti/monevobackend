import { Document, Types } from 'mongoose';
import { Item } from '../schema/item.schema';
export interface IItem extends Omit<Item, keyof Document>, Document {
  _id: Types.ObjectId;
}
