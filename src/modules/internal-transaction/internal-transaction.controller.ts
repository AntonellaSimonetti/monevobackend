import { Body, Controller, Get, Post } from '@nestjs/common';
import { InternalTransactionService } from './internal-transaction.service';
import { CreateInternalTransactionDto } from './dto/create-internal-transaction.dto';
import { IInternalTransaction } from './interfaces/internal-transaction.interface';

@Controller('internal-transaction')
export class InternalTransactionController {
  constructor(
    private readonly internalTransactionService: InternalTransactionService,
  ) {}

  @Post()
  async create(
    @Body() createInterTran: CreateInternalTransactionDto,
  ): Promise<IInternalTransaction> {
    return this.internalTransactionService.create(createInterTran);
  }

  @Get()
  async findAll(): Promise<IInternalTransaction[]> {
    return this.internalTransactionService.findAll();
  }
}
