import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  UseGuards,
  HttpStatus,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { InternalTransactionService } from './internal-transaction.service';
import { createInternalTransaction } from './dto/create-internal-Transaction.dto';
import { InternalTransactionResponseDto } from './dto/internal-Transaction-response.dto';
import { IInternalTransaction } from './interfaces/internalTransaction.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('internal transaction')
@Controller('internaltransaction')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InternalTransactionController {
  constructor(
    private readonly internalTransactionService: InternalTransactionService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new internal transaction.' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Internal transaction has been successfully created.',
    type: InternalTransactionResponseDto,
  })
  async create(
    @Body() createInterTran: createInternalTransaction,
  ): Promise<InternalTransactionResponseDto> {
    console.log('Asi llego el body');
    console.log(createInterTran);
    const newTran =
      await this.internalTransactionService.create(createInterTran);

    return new InternalTransactionResponseDto(newTran);
  }

  //Pasamos el id del usuario para ver todas las compras de la tienda
  @Get(':idUser')
  @ApiOperation({ summary: 'Get all internal transactions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return all internat transactions',
    type: [InternalTransactionResponseDto],
  })
  async findAll(
    @Param('idUser') idUser: string,
  ): Promise<InternalTransactionResponseDto[]> {
    const interTrans = await this.internalTransactionService.findAll(idUser);
    return interTrans.map((it) => new InternalTransactionResponseDto(it));
  }
}
