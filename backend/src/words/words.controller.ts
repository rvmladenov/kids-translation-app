import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { SavedWord } from './saved-word.schema.js';

const saveWordSchema = z.object({
  bg: z.string().trim().toLowerCase().min(1).max(60),
  en: z.string().trim().toLowerCase().min(1).max(60),
});
type SaveWordDto = z.infer<typeof saveWordSchema>;

@UseGuards(AuthGuard)
@Controller('words/me')
export class WordsController {
  constructor(
    @InjectModel(SavedWord.name) private readonly words: Model<SavedWord>,
  ) {}

  @Get()
  list(@UserId() userId: string) {
    return this.words
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  /** Saving the same word twice is fine: it is stored once. */
  @Post()
  async save(
    @UserId() userId: string,
    @Body({ schema: saveWordSchema }) dto: SaveWordDto,
  ) {
    const key = { userId: new Types.ObjectId(userId), bg: dto.bg, en: dto.en };
    return this.words
      .findOneAndUpdate(key, { $setOnInsert: key }, { upsert: true, new: true })
      .lean()
      .exec();
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@UserId() userId: string, @Param('id') id: string) {
    if (!isValidObjectId(id)) throw new NotFoundException();
    const res = await this.words
      .deleteOne({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();
    if (res.deletedCount === 0) throw new NotFoundException();
  }
}
