import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InternalTransaction } from './schema/internal-transaction.schema';
import { IInternalTransaction } from './interfaces/internal-transaction.interface';
import { CreateInternalTransactionDto } from './dto/create-internal-transaction.dto';

@Injectable()
export class InternalTransactionService {
  constructor(
    @InjectModel(InternalTransaction.name)
    private readonly interTranModel: Model<IInternalTransaction>,
  ) {}
  async create(
    createInterTranDto: CreateInternalTransactionDto,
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
