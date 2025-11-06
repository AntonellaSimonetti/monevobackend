import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class MetaFinanciera {
  @Prop({ required: true, default: 0 })
  montoMeta: number;

  @Prop({ required: true, default: 12 })
  plazoMeses: number;

  @Prop({ required: true, default: 0 })
  gastoMensual: number;

  @Prop({ required: true, default: 0 })
  ahorroActual: number;
}

export const MetaFinancieraSchema = SchemaFactory.createForClass(MetaFinanciera);