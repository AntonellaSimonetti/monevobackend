import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Item } from './schema/item.schema';
import { IItem } from './interfaces/IItem.interface';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { ItemResponseDto } from './dto/item-response.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectModel(Item.name) private readonly itemModel: Model<IItem>,
  ) { }

  async create(createItemDto: CreateItemDto): Promise<IItem> {
    const item = new this.itemModel({ ...createItemDto });
    const savedItem = await item.save();
    return savedItem.toObject();
  }

  async findById(id: string): Promise<IItem> {
    const item = await this.itemModel.findOne({ _id: id });
    if (!item) throw new NotFoundException('Item not found');

    return item.toObject();
  }

  async findAll(): Promise<IItem[]> {
    const items = await this.itemModel.find().exec();
    return items.map((i) => i.toObject());
  }

  async update(id: string, updateItemDto: UpdateItemDto): Promise<IItem> {
    const updatedItem = await this.itemModel
      .findOneAndUpdate({ _id: id }, { ...updateItemDto })
      .exec();
    if (!updatedItem) {
      throw new NotFoundException('Item not found');
    }
    return updatedItem.toObject();
  }

  async delete(id: string): Promise<IItem> {
    const deletedItem = await this.itemModel
      .findOneAndDelete({ _id: id })
      .exec();
    if (!deletedItem) {
      throw new NotFoundException('Item not found');
    }
    return deletedItem.toObject();
  }

  async findById(id: string): Promise<IItem> {
    const item = await this.itemModel.findOne({ _id: id });
    if (!item) throw new NotFoundException('Item not found');

    return item.toObject();
  }

  async findAll(): Promise<IItem[]> {
    const items = await this.itemModel.find().exec();
    return items.map((i) => i.toObject());
  }

  async update(id: string, updateItemDto: UpdateItemDto): Promise<IItem> {
    const updatedItem = await this.itemModel
      .findOneAndUpdate({ _id: id }, { ...updateItemDto })
      .exec();
    if (!updatedItem) {
      throw new NotFoundException('Item not found');
    }
    return updatedItem.toObject();
  }

  async delete(id: string): Promise<IItem> {
    const deletedItem = await this.itemModel
      .findOneAndDelete({ _id: id })
      .exec();
    if (!deletedItem) {
      throw new NotFoundException('Item not found');
    }
    return deletedItem.toObject();
  }
}