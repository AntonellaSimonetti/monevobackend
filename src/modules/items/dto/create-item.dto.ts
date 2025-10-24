import {
  IsString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';
import { ItemCategory, ItemRatity } from '../schema/item.schema';

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(ItemRatity)
  @IsNotEmpty()
  rarity: ItemRatity;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsOptional()
  effect?: string;

  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsEnum(ItemCategory)
  @IsNotEmpty()
  category: ItemCategory;
}
