import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TranslateController } from './translate.controller.js';
import { TranslateService } from './translate.service.js';
import { Translation, TranslationSchema } from './translation.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Translation.name, schema: TranslationSchema },
    ]),
  ],
  controllers: [TranslateController],
  providers: [TranslateService],
})
export class TranslateModule {}
