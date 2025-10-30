import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import {
  TransactionCategory,
  TransactionType,
} from 'src/modules/transactions/schemas/transaction.schema';
import { ITransaction } from '../interfaces/transaction.interface';

@Exclude()
export class TransactionResponseDto {
  @Expose()
  @Transform(({ obj }) => obj._id.toString())
  @ApiProperty()
  id: string;

  @Expose()
  @Transform(({ obj }) =>
    obj.userId?._id?.toString?.() ? obj.userId._id.toString() : undefined,
  )
  userId: string;

  @Expose()
  @ApiProperty({ example: 10000 })
  amount: number;

  @Expose()
  @ApiProperty({ example: TransactionType.EXPENSE, enum: TransactionType })
  type: TransactionType;

  @Expose()
  @ApiProperty({
    example: TransactionCategory.FOOD,
    enum: TransactionCategory,
  })
  category: TransactionCategory;

  @Expose()
  @ApiProperty({ example: 'income from working overtime' })
  description?: string;

  @Expose()
  @ApiProperty({ example: '2025-10-28' })
  date: Date;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiProperty()
  updatedAt: Date;

  @Expose()
  @ApiProperty({ example: 20 })
  pointsEarned: number;

  @Expose()
  @ApiProperty()
  tags?: string[];

  constructor(partial: Partial<ITransaction>) {
    Object.assign(this, partial);
  }
}
