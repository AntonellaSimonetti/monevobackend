import { IsString, IsDate } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class createInternalTransaction {
  @ApiProperty({
    example: '1315315315',
    description: '',
  })
  @IsString()
  idUser: string;

  @ApiProperty()
  @IsString()
  idItem: string;

  @ApiProperty()
  @IsDate()
  date: Date;
}
