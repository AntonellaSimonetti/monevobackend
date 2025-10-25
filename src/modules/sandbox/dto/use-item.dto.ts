import { IsEnum } from 'class-validator';

export enum ItemType {
  HEALTH_POTION = 'HEALTH_POTION',
  POISON_POTION = 'POISON_POTION'
}

export class UseItemDto {
  @IsEnum(ItemType)
  itemType: ItemType;
}