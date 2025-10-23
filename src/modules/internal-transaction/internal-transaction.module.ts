import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InternalTransactionService } from './internal-transaction.service';
import { InternalTransactionController } from './internal-transaction.controller';
import { InternalTransaction, InternalTransactionSchema } from './schema/internal-transaction.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InternalTransaction.name, schema: InternalTransactionSchema },
    ]),
  ],
  controllers: [InternalTransactionController],
  providers: [InternalTransactionService],
})
export class InternalTransactionModule {}
