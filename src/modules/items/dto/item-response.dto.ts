import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import { ItemCategory, ItemRatity } from '../schema/item.schema';
import { IItem } from '../interfaces/IItem.interface';

@Exclude()
export class ItemResponseDto {
    @Expose()
    @Transform(({ obj }) => (obj?._id ? obj._id.toString() : undefined))
    @ApiProperty()
    id: string;

    @Expose()
    @ApiProperty({ example: 'Espada' })
    name: string;

    @Expose()
    @ApiProperty({ example: 'comun' })
    rarity: ItemRatity;

    @Expose()
    @ApiProperty({
        example:
            'Esta espada ahunque sea de rareza común se puede comparar con las de rareza rara',
    })
    description: string;

    @Expose()
    @ApiProperty({ example: 'Descripcion del ejemplo' })
    effect: string;

    @Expose()
    @ApiProperty({ example: '100' })
    price: number;

    @Expose()
    @ApiProperty({ example: 'armas' })
    category: ItemCategory;

    @Expose()
    @ApiProperty()
    createdAt: Date;

    @Expose()
    @ApiProperty()
    updatedAt: Date;

    constructor(partial: Partial<IItem>) {
        Object.assign(this, partial);
    }
}