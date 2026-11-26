import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, User, UserDocument } from './user.schema.js';

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  role: Role;
}

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  findByUsername(username: string): Promise<UserDocument | null> {
    return this.users
      .findOne({ username: username.trim().toLowerCase() })
      .exec();
  }

  findById(id: string): Promise<UserDocument | null> {
    return this.users.findById(id).exec();
  }

  create(data: {
    username: string;
    displayName: string;
    passwordHash: string;
    role?: Role;
  }): Promise<UserDocument> {
    return this.users.create(data);
  }

  findAll(): Promise<UserDocument[]> {
    return this.users.find().sort({ createdAt: -1 }).exec();
  }

  static toPublic(user: UserDocument): PublicUser {
    return {
      id: user.id as string,
      username: user.username,
      displayName: user.displayName,
      role: user.role ?? 'user',
    };
  }
}
