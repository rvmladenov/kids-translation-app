import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const GAMES = ['exam', 'flashcards', 'picture-quiz'] as const;
export type Game = (typeof GAMES)[number];

@Schema({ _id: false })
export class ScoreWord {
  @Prop({ required: true }) bg: string;
  @Prop({ required: true }) en: string;
  /** What the kid typed or picked (empty for flashcards). */
  @Prop({ default: '' }) answer: string;
  @Prop({ required: true }) correct: boolean;
}
const ScoreWordSchema = SchemaFactory.createForClass(ScoreWord);

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Score {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, enum: GAMES })
  game: Game;

  /** Topic id from the app's word list, e.g. "animals". */
  @Prop({ required: true })
  topic: string;

  @Prop({ required: true }) correct: number;
  @Prop({ required: true }) total: number;

  /** Stars earned: 10 per correct word. */
  @Prop({ required: true }) stars: number;

  @Prop({ type: [ScoreWordSchema], default: [] })
  words: ScoreWord[];

  /** Seconds the kid spent (exams). */
  @Prop({ type: Number })
  durationSeconds?: number;

  /** Groups the per-topic scores of one exam that spanned several topic tabs. */
  @Prop({ type: String })
  examId?: string;

  createdAt: Date;
}

export type ScoreDocument = HydratedDocument<Score>;
export const ScoreSchema = SchemaFactory.createForClass(Score);
