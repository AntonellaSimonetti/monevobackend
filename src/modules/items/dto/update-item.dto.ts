import { IsString, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { ItemCategory, ItemRatity } from '../schema/item.schema';

export class UpdateItemDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsEnum(ItemRatity)
    @IsOptional()
    rarity?: ItemRatity;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    effect?: string;

    @IsNumber()
    @IsOptional()
    price?: number;

    @IsEnum(ItemCategory)
    @IsOptional()
    category?: ItemCategory;
}