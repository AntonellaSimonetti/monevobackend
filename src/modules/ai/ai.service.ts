import { Injectable, Logger } from '@nestjs/common';
import { GetAdviceDto } from './dto/get-advice.dto';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private genAI: GoogleGenerativeAI;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      this.logger.warn('GEMINI_API_KEY is not set. AI service will return mock data.');
    } else {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
  }

  async getAdvice(getAdviceDto: GetAdviceDto): Promise<{ tips: string[] }> {
    const { gastoMensual = 0, ahorroActual = 0, meta = 0 } = getAdviceDto;

    const prompt = `
      Eres un asesor financiero experto en Argentina.
      Basado en los siguientes datos:
      - Gasto mensual: $${gastoMensual}
      - Ahorro actual: $${ahorroActual}
      - Meta de ahorro: $${meta}

      Proporciona 3 consejos financieros cortos, prácticos y accionables para ayudar a esta persona a alcanzar su meta.
      Los consejos deben ser relevantes para el contexto argentino.
      Responde únicamente con un objeto JSON que tenga una propiedad "tips" que sea un array de strings. No incluyas ninguna otra explicación o texto.
      Ejemplo de respuesta: {"tips": ["Consejo 1", "Consejo 2", "Consejo 3"]}
    `;

    if (!this.genAI) {
      return this.getMockAdvice();
    }

    try {
      this.logger.log('Calling Gemini API to get financial advice...');
      const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Clean the text to ensure it is valid JSON
      const jsonText = text.replace(/```json|```/g, '').trim();
      
      const parsed = JSON.parse(jsonText);
      return parsed;
    } catch (error) {
      this.logger.error('Error calling Gemini API:', error);
      return {
        tips: [
          'Error al contactar la IA. Por favor, revisa la configuración y la API Key.',
        ],
      };
    }
  }

  private getMockAdvice(): { tips: string[] } {
    this.logger.warn('Returning mock advice due to missing GEMINI_API_KEY.');
    return {
      tips: [
        '(Dato simulado) Reservá un 10% de cada ingreso apenas lo recibas.',
        '(Dato simulado) Dá de baja 2 suscripciones que no usás.',
        '(Dato simulado) Poné un tope semanal para delivery y transporte.',
      ],
    };
  }
}
