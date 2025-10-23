import { Body, Controller, Get, Post } from '@nestjs/common';
import { InternalTransactionService } from './internal-transaction.service';
import { createInternalTransaction } from './dto/create-internal-Transaction.dto';
import { IInternalTransaction } from './interfaces/internalTransaction.interface';

@Controller('internal-transaction')
export class InternalTransactionController {
  constructor(
    private readonly internalTransactionService: InternalTransactionService,
  ) {}

  @Post()
  async create(
    @Body() createInterTran: createInternalTransaction,
  ): Promise<IInternalTransaction> {
    return this.internalTransactionService.create(createInterTran);
  }

  @Get()
  async findAll(): Promise<IInternalTransaction[]> {
    return this.internalTransactionService.findAll();
  }
}
