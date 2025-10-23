import { Module } from '@nestjs/common';
import { InternalTransactionService } from './internal-transaction.service';
import { InternalTransactionController } from './internal-transaction.controller';

@Module({
  controllers: [InternalTransactionController],
  providers: [InternalTransactionService],
})
export class InternalTransactionModule {}
