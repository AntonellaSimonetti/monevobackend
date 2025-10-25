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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { ItemResponseDto } from './dto/item-response.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@ApiTags('items')
@Controller('items')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new item' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Item has been successfully created.',
    type: ItemResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Item already exists with this name, rarity and category.',
  })
  async createItem(
    @Body() createItemDto: CreateItemDto,
  ): Promise<ItemResponseDto> {
    const newItem = await this.itemsService.create(createItemDto);
    return new ItemResponseDto(newItem);
  }

  @ApiOperation({ summary: 'Get all items.' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return all items.',
    type: [ItemResponseDto],
  })
  @Get()
  async findAll(): Promise<ItemResponseDto[]> {
    const items = await this.itemsService.findAll();
    return items.map((item) => new ItemResponseDto(item));
    //   return plainToInstance(ItemResponseDto, items, {
    //     excludeExtraneousValues: true,
    //   });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a item by id.' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Return the item.',
    type: ItemResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Item not found.',
  })
  async findById(@Param('id') id: string): Promise<ItemResponseDto> {
    const item = await this.itemsService.findById(id);
    return new ItemResponseDto(item);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a item' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Item has been successfully updated.',
    type: ItemResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateItemDto: UpdateItemDto,
  ): Promise<ItemResponseDto> {
    const updatedItem = await this.itemsService.update(id, updateItemDto);
    return new ItemResponseDto(updatedItem);
  }

  @ApiOperation({ summary: 'Delete a item' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Item has been successfully deleted.',
  })
  @Delete(':id') //Este borrado es fisico, validar si es correcto o debiera de ser logico
  async delete(@Param('id') id: string): Promise<ItemResponseDto> {
    const deletedItem = await this.itemsService.delete(id);
    return new ItemResponseDto(deletedItem);
  }
}