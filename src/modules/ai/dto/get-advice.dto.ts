import { IsNumber, IsOptional } from 'class-validator';

export class GetAdviceDto {
  @IsNumber()
  @IsOptional()
  gastoMensual?: number;

  @IsNumber()
  @IsOptional()
  ahorroActual?: number;

  @IsNumber()
  @IsOptional()
  meta?: number;
}
