import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

/** Add new roles here (e.g. 'teacher', 'parent'). */
export const ROLES = ['user', 'admin'] as const;
export type Role = (typeof ROLES)[number];

@Schema({ timestamps: true })
export class User {
  /** Login name, stored lowercase. */
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  username: string;

  /** Name shown in the app, e.g. "Мия". */
  @Prop({ required: true, trim: true })
  displayName: string;

  @Prop({ required: true })
  passwordHash: string;

  /** Users created before roles existed are read as 'user'. */
  @Prop({ type: String, required: true, enum: ROLES, default: 'user' })
  role: Role;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
