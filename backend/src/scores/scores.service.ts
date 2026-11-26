import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Progress, STARS_PER_CORRECT, computeProgress } from './progress.js';
import { Score } from './score.schema.js';
import { CreateScoreDto } from './scores.schemas.js';

@Injectable()
export class ScoresService {
  constructor(@InjectModel(Score.name) private readonly scores: Model<Score>) {}

  async create(userId: string, dto: CreateScoreDto) {
    const correct = dto.words.filter((w) => w.correct).length;
    const score = await this.scores.create({
      userId: new Types.ObjectId(userId),
      game: dto.game,
      topic: dto.topic,
      words: dto.words,
      correct,
      total: dto.words.length,
      stars: correct * STARS_PER_CORRECT,
      durationSeconds: dto.durationSeconds,
      examId: dto.examId,
    });
    const progress = await this.progress(userId);
    return { score: score.toJSON(), progress };
  }

  history(userId: string, limit = 20) {
    return this.scores
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async progress(userId: string): Promise<Progress> {
    const all = await this.scores
      .find(
        { userId: new Types.ObjectId(userId) },
        { createdAt: 1, stars: 1, words: 1 },
      )
      .lean()
      .exec();
    return computeProgress(all);
  }
}
