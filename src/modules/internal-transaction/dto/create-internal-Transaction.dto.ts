import { IsString, IsNumber, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInternalTransactionDto {
  @ApiProperty({
    example: '1315315315',
    description: '',
  })
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @ApiProperty({ example: '369' })
  @IsNumber()
  @IsNotEmpty()
  totalAmount: number;
}
