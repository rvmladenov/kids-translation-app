import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { UsersService } from './users.service.js';

/** Admin-only routes. */
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly users: UsersService) {}

  /** All users, newest first (no password hashes). */
  @Get('users')
  async listUsers() {
    const users = await this.users.findAll();
    return users.map((u) => ({
      ...UsersService.toPublic(u),
      createdAt: (u as unknown as { createdAt?: Date }).createdAt,
    }));
  }
}
