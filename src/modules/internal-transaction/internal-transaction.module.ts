import { Module } from '@nestjs/common';
import { InternalTransactionService } from './internal-transaction.service';
import { InternalTransactionController } from './internal-transaction.controller';
import { MongooseModule } from '@nestjs/mongoose';
import {
  InternalTransaction,
  InternalTransactionSchema,
} from './schema/internalTransaction.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InternalTransaction.name, schema: InternalTransactionSchema },
    ]),
  ],
  controllers: [InternalTransactionController],
  providers: [InternalTransactionService],
  exports: [InternalTransactionService],
})
export class InternalTransactionModule {}
