import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InternalTransaction } from './schema/internalTransaction.schema';
import { IInternalTransaction } from './interfaces/internalTransaction.interface';
import { CreateInternalTransactionDto } from './dto/create-internal-Transaction.dto';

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
    return savedTransaction.toObject();
  }

  //async findOne() {}

  async findAll(idUser: string): Promise<IInternalTransaction[]> {
    return (await this.interTranModel.find({ userId: idUser }).exec()).map(
      (it) => it.toObject(),
    );
  }

  //async update() {}
}
