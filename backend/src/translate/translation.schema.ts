import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

/** Cache of Google translations, so each word is only paid for once. */
@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Translation {
  @Prop({ required: true }) from: string;
  @Prop({ required: true }) to: string;
  /** Normalised source text (trimmed, lowercase). */
  @Prop({ required: true }) source: string;
  @Prop({ required: true }) text: string;
}

export const TranslationSchema = SchemaFactory.createForClass(Translation);
TranslationSchema.index({ from: 1, to: 1, source: 1 }, { unique: true });
