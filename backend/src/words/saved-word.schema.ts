import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

/** A word the kid saved with "Добави в моите думи" on the Translate screen. */
@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class SavedWord {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true }) bg: string;
  @Prop({ required: true, trim: true }) en: string;
}

export const SavedWordSchema = SchemaFactory.createForClass(SavedWord);
SavedWordSchema.index({ userId: 1, bg: 1, en: 1 }, { unique: true });
