import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

/** App-wide settings that admins can change. One document per key (e.g. "exam"). */
@Schema({ timestamps: true })
export class Setting {
  @Prop({ required: true, unique: true })
  key: string;

  /** Exam time limit in minutes; 0 = no limit. */
  @Prop({ type: Number })
  timeLimitMinutes?: number;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);
