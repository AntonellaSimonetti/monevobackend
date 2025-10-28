import { InjectModel } from '@nestjs/mongoose';
import { Transaction } from '../transactions/schemas/transaction.schema';
import { Model } from 'mongoose';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ITransaction } from './interfaces/transaction.interface';
import { CreateExpensesDto } from './dto/create-expenses.dto';
import { UpdateExpenses } from './dto/update-expenses.dto';
import * as ExcelJs from 'exceljs';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(Transaction.name)
    private readonly transactionModel: Model<ITransaction>,
  ) {}
  async create(createExpensesDto: CreateExpensesDto): Promise<ITransaction> {
    const dateLocal = new Date(`${createExpensesDto.date}T00:00:00`);
    console.log('LLego la fecha del front');
    console.log(dateLocal);
    const transaction = new this.transactionModel({
      ...createExpensesDto,
      date: dateLocal,
    });
    const savedTransaction = await transaction.save();
    return savedTransaction.toObject();
  }

  //Recibe el id del usuario para ver todas sus transacciones
  async findAllById(id: string): Promise<ITransaction[]> {
    const transactions = await this.transactionModel
      .find({ userId: id })
      .exec();
    return transactions.map((t) => t.toObject());
  }

  async exportToExcel(idUSer: string) {
    const transactions = await this.findAllById(idUSer);
    //const ExcelJs = await import('exceljs');
    const workBook = new ExcelJs.Workbook();
    const workSheet = workBook.addWorksheet('Transactions');

    workSheet.addRow([
      'category',
      'Type',
      'Amount',
      'description',
      'pointsEarned',
      'tags',
    ]);

    transactions.forEach((tx) => {
      workSheet.addRow([
        tx.category,
        tx.type,
        tx.amount,
        tx.description,
        tx.pointsEarned,
        tx.tags,
      ]);
    });

    const buffer = await workBook.xlsx.writeBuffer();
    return buffer;
  }

  async update(
    id: string,
    UpdateExpensesDto: UpdateExpenses,
  ): Promise<ITransaction> {
    const transaction = await this.transactionModel
      .findOneAndUpdate({ _id: id }, UpdateExpensesDto)
      .exec();
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    return transaction.toObject();
  }

  async delete(id: string): Promise<ITransaction> {
    const deleted = await this.transactionModel.findByIdAndDelete({ _id: id });
    if (!deleted) {
      throw new NotFoundException('Transaction not found');
    }
    return deleted.toObject();
  }
}
