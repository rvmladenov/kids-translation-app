import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SavedWord, SavedWordSchema } from './saved-word.schema.js';
import { WordsController } from './words.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SavedWord.name, schema: SavedWordSchema },
    ]),
  ],
  controllers: [WordsController],
})
export class WordsModule {}
