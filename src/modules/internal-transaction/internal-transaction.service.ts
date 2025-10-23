import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { InternalTransaction } from './schema/internalTransaction.schema';
import { IInternalTransaction } from './interfaces/internalTransaction.interface';
import { createInternalTransaction } from './dto/create-internal-Transaction.dto';

@Injectable()
export class InternalTransactionService {
  constructor(
    @InjectModel(InternalTransaction.name)
    private readonly interTranModel: Model<IInternalTransaction>,
  ) {}
  async create(
    createInterTranDto: createInternalTransaction,
  ): Promise<IInternalTransaction> {
    const transaction = new this.interTranModel({ ...createInterTranDto });
    const savedTransaction = await transaction.save();
    return savedTransaction;
  }

  //async findOne() {}

  async findAll(): Promise<IInternalTransaction[]> {
    return this.interTranModel.find().exec();
  }

  //async update() {}
}
