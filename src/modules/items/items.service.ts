import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Item } from './schema/item.schema';
import { IItem } from './interfaces/IItem.interface';
import { CreateItemDto } from './dto/create-item.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectModel(Item.name) private readonly itemModel: Model<IItem>,
  ) {}

  async create(createItemDto: CreateItemDto): Promise<IItem> {
    const item = new this.itemModel({ ...createItemDto });
    const savedItem = await item.save();
    return savedItem;
  }
}
