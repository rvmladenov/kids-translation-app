import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TranslateDto } from './translate.schemas.js';
import { Translation } from './translation.schema.js';

const GOOGLE_URL = 'https://translation.googleapis.com/language/translate/v2';

export interface TranslateResult {
  text: string;
  translation: string;
  from: string;
  to: string;
  cached: boolean;
}

@Injectable()
export class TranslateService {
  private readonly logger = new Logger(TranslateService.name);

  constructor(
    @InjectModel(Translation.name) private readonly cache: Model<Translation>,
    private readonly config: ConfigService,
  ) {}

  async translate(dto: TranslateDto): Promise<TranslateResult> {
    const source = dto.text.trim().toLowerCase();
    const key = { from: dto.from, to: dto.to, source };

    const hit = await this.cache.findOne(key).lean().exec();
    if (hit)
      return {
        text: dto.text,
        translation: hit.text,
        from: dto.from,
        to: dto.to,
        cached: true,
      };

    const translation = await this.callGoogle(source, dto.from, dto.to);
    // upsert: two kids translating the same new word at once must not fail on the unique index
    await this.cache
      .updateOne(
        key,
        { $setOnInsert: { ...key, text: translation } },
        { upsert: true },
      )
      .exec();
    return {
      text: dto.text,
      translation,
      from: dto.from,
      to: dto.to,
      cached: false,
    };
  }

  private async callGoogle(
    q: string,
    source: string,
    target: string,
  ): Promise<string> {
    const apiKey = this.config.get<string>('GOOGLE_TRANSLATE_API_KEY');
    if (!apiKey)
      throw new ServiceUnavailableException('Translation is not configured');

    const res = await fetch(`${GOOGLE_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // model "nmt" is the standard model covered by the monthly free tier
      body: JSON.stringify({ q, source, target, format: 'text', model: 'nmt' }),
    });
    if (!res.ok) {
      this.logger.error(
        `Google Translate failed: ${res.status} ${await res.text()}`,
      );
      throw new BadGatewayException('Translation failed, please try again');
    }
    const body = (await res.json()) as {
      data?: { translations?: { translatedText: string }[] };
    };
    const text = body.data?.translations?.[0]?.translatedText;
    if (!text)
      throw new BadGatewayException('Translation failed, please try again');
    return text;
  }
}
