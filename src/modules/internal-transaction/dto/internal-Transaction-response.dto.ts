import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import { IInternalTransaction } from '../interfaces/internalTransaction.interface';

@Exclude()
export class InternalTransactionResponseDto {
  @Expose()
  @Transform(({ obj }) => obj._id.toString())
  @ApiProperty()
  id: string;

  @Expose()
  @Transform(
    ({ obj }) => obj.userId?._id?.toString?.() ?? obj.userId?.toString(),
  )
  @ApiProperty({ example: '113131' })
  userId: string;

  @Expose()
  @Transform(
    ({ obj }) => obj.itemId?._id?.toString?.() ?? obj.itemId?.toString(),
  )
  @ApiProperty({ example: '9887541' })
  itemId: string;

  @Expose()
  @ApiProperty({ example: '500' })
  totalAmount: number;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiProperty()
  updatedAt: Date;

  constructor(partial: Partial<IInternalTransaction>) {
    Object.assign(this, partial);
  }
}
