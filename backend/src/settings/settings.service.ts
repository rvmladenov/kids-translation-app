import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Setting } from './setting.schema.js';

export interface ExamSettings {
  /** 0 = no limit */
  timeLimitMinutes: number;
}

/** Used until an admin saves a value. */
export const DEFAULT_EXAM_SETTINGS: ExamSettings = { timeLimitMinutes: 5 };

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Setting.name) private readonly settings: Model<Setting>,
  ) {}

  async exam(): Promise<ExamSettings> {
    const doc = await this.settings.findOne({ key: 'exam' }).lean().exec();
    return {
      timeLimitMinutes:
        doc?.timeLimitMinutes ?? DEFAULT_EXAM_SETTINGS.timeLimitMinutes,
    };
  }

  async updateExam(update: ExamSettings): Promise<ExamSettings> {
    await this.settings
      .updateOne(
        { key: 'exam' },
        { $set: { timeLimitMinutes: update.timeLimitMinutes } },
        { upsert: true },
      )
      .exec();
    return this.exam();
  }
}
