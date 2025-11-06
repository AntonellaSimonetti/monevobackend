import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { AIService } from './ai.service';
import { GetAdviceDto } from './dto/get-advice.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ai-tips')
@UseGuards(JwtAuthGuard)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async getAdvice(@Body() getAdviceDto: GetAdviceDto) {
    return this.aiService.getAdvice(getAdviceDto);
  }
}
