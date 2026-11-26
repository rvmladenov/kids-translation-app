import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '../auth/auth.guard.js';
import { type TranslateDto, translateSchema } from './translate.schemas.js';
import { TranslateService } from './translate.service.js';

// Logged-in users only, so strangers can't spend the Google quota.
@UseGuards(AuthGuard)
@Controller('translate')
export class TranslateController {
  constructor(private readonly translator: TranslateService) {}

  @Throttle({ default: { ttl: 60_000, limit: 30 } })
  @Post()
  @HttpCode(200)
  translate(@Body({ schema: translateSchema }) dto: TranslateDto) {
    return this.translator.translate(dto);
  }
}
