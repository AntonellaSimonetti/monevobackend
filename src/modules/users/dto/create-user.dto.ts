import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BaseUserDto } from './base-user.dto';

export class CreateUserDto extends BaseUserDto {
  @ApiProperty({
    example: 'MyP@ssw0rd123',
    description: 'User password - Minimum 8 characters. Password complexity is validated on the frontend.',
  })
  @IsString()
  @MinLength(8)
  password: string;
}