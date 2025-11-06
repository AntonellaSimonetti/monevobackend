import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { CreateExpensesDto } from './dto/create-expenses.dto';
import { UpdateExpenses } from './dto/update-expenses.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TransactionResponseDto } from './dto/transaction-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Response } from 'express';

@ApiTags('expenses')
@Controller('expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get('gasto-mensual/:userId')
  @ApiOperation({ summary: 'Get monthly expenses for a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Monthly expenses retrieved successfully.',
    type: Number,
  })
  async getGastoMensual(@Param('userId') userId: string) {
    return await this.expensesService.getGastoMensual(userId);
  }

  @Post('')
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User has been successfully created.',
    type: TransactionResponseDto,
  })
  async create(@Body() createExpensesDto: CreateExpensesDto) {
    const transaction = await this.expensesService.create(createExpensesDto);
    return new TransactionResponseDto(transaction);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get all transactions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return all transactions.',
    type: TransactionResponseDto,
  })
  async findAllById(
    @Param('id') id: string,
  ): Promise<TransactionResponseDto[]> {
    const transactions = await this.expensesService.findAllById(id);
    return transactions.map((t) => new TransactionResponseDto(t));
  }

  @Get('export/:id')
  async exportToExcel(
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const buffer = await this.expensesService.exportToExcel(id);
    const now = new Date();
    const formattedDate = now
      .toISOString()
      .replace('T', '_')
      .replace(/[:.]/g, '-')
      .slice(0, 19);

    const fileName = `transactions-${formattedDate}.xlsx`;
    res
      .status(HttpStatus.OK)
      .header(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      )
      .header('Content-Disposition', `attachment; filename="${fileName}"`)
      .send(buffer);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a transactions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction has been successfully updated.',
    type: TransactionResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() UpdateExpensesDto: UpdateExpenses,
  ) {
    const transaction = await this.expensesService.update(
      id,
      UpdateExpensesDto,
    );
    return new TransactionResponseDto(transaction);
  }

  @ApiOperation({ summary: 'Delete a transactions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction has been successfully deleted.',
    type: TransactionResponseDto,
  })
  @Delete(':id')
  async delete(@Param('id') id: string) {
    const transaction = await this.expensesService.delete(id);
    return new TransactionResponseDto(transaction);
  }
}
