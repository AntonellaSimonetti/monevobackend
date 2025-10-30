import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  TransactionCategory,
  TransactionType,
} from 'src/modules/transactions/schemas/transaction.schema';
export class UpdateExpenses {
  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsEnum(TransactionCategory)
  category?: TransactionCategory;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  pointsEarned?: number;

  @IsOptional()
  @IsString()
  tags?: string[];

  @IsOptional()
  date: Date;
}
