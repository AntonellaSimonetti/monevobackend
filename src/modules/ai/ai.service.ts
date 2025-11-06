import { Injectable, Logger } from '@nestjs/common';
import { GetAdviceDto } from './dto/get-advice.dto';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private genAI: GoogleGenerativeAI;

  constructor() {
    this.logger.log('Inicializando servicio de consejos financieros personalizados.');
  }

  async getAdvice(getAdviceDto: GetAdviceDto): Promise<{ tips: string[] }> {
    const { gastoMensual = 0, ahorroActual = 0, meta = 0 } = getAdviceDto;
    return this.getMockAdvice(gastoMensual, ahorroActual, meta);
  }

  private getMockAdvice(gastoMensual: number, ahorroActual: number, meta: number): { tips: string[] } {
    this.logger.log('Generando consejos personalizados basados en los datos del usuario.');
    
    const porcentajeAhorro = (ahorroActual / meta) * 100;
    const ahorroFaltante = meta - ahorroActual;
    const ahorroMensualRecomendado = Math.ceil(ahorroFaltante / 3);
    const porcentajeGastoRecomendado = Math.ceil((gastoMensual * 0.2) / 100) * 100; // Redondear a centenas
    
    // Array de consejos base
    const consejosBase = [
      // Consejos de ahorro personalizados
      `Ahorra $${ahorroMensualRecomendado} por mes para alcanzar tu meta en 3 meses`,
      `Reduce gastos en $${porcentajeGastoRecomendado} eligiendo marcas alternativas`,
      `Guarda el 30% de tus ingresos apenas los recibas`,
      
      // Consejos de gastos diarios
      'Compra alimentos no perecederos en cantidad cuando haya ofertas',
      'Planifica tus comidas semanales para reducir gastos en delivery',
      'Usa aplicaciones de descuentos y compara precios antes de comprar',
      
      // Consejos de hábitos financieros
      'Registra todos tus gastos diariamente, hasta los más pequeños',
      'Evita las compras por impulso, espera 24 horas antes de comprar',
      'Define categorías de gastos y establece límites mensuales',
      
      // Consejos para inflación
      'Anticipa compras de productos básicos antes de aumentos',
      'Mantén algo de ahorro en dólares como resguardo',
      'Aprovecha promociones bancarias y cashback en compras',
      
      // Consejos de inversión segura
      'Investiga plazos fijos UVA para proteger tus ahorros',
      'Considera fondos comunes de inversión conservadores',
      'Busca cuentas remuneradas para el dinero diario',
    ];

    // Selecciona 3 consejos aleatorios diferentes
    const consejosSeleccionados: string[] = [];
    const indices = new Set();
    
    while (consejosSeleccionados.length < 3) {
      const indice = Math.floor(Math.random() * consejosBase.length);
      if (!indices.has(indice)) {
        indices.add(indice);
        consejosSeleccionados.push(consejosBase[indice]);
      }
    }

    return { tips: consejosSeleccionados };
  }
}
