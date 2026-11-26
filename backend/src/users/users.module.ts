import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdminSeeder } from './admin-seeder.js';
import { AdminController } from './admin.controller.js';
import { User, UserSchema } from './user.schema.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [AdminController],
  providers: [UsersService, AdminSeeder, RolesGuard],
  exports: [UsersService, RolesGuard],
})
export class UsersModule {}
