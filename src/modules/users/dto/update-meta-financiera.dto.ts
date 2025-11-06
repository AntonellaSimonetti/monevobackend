import { IsNumber, Min, Max } from 'class-validator';

export class UpdateMetaFinancieraDto {
  @IsNumber()
  @Min(0)
  montoMeta: number;

  @IsNumber()
  @Min(1)
  @Max(60)
  plazoMeses: number;

  @IsNumber()
  @Min(0)
  gastoMensual: number;

  @IsNumber()
  @Min(0)
  ahorroActual: number;
}