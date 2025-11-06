import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AIService } from './ai.service';
import { GetAdviceDto } from './dto/get-advice.dto';

@Controller('ai-tips')
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async getAdvice(@Body() getAdviceDto: GetAdviceDto) {
    return this.aiService.getAdvice(getAdviceDto);
  }
}
