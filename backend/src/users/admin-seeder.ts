import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcryptjs';
import { UsersService } from './users.service.js';

/**
 * Creates the admin account from ADMIN_USERNAME / ADMIN_PASSWORD in .env
 * when the backend starts and that user doesn't exist yet.
 * It never changes an existing account (so a changed password stays changed).
 */
@Injectable()
export class AdminSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const username = this.config.get<string>('ADMIN_USERNAME')?.trim();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!username || !password) return;

    const existing = await this.users.findByUsername(username);
    if (existing) {
      if (existing.role !== 'admin') {
        this.logger.warn(
          `User "${username}" already exists but is not an admin; leaving it unchanged.`,
        );
      }
      return;
    }

    await this.users.create({
      username,
      displayName: 'Admin',
      passwordHash: await bcrypt.hash(password, 10),
      role: 'admin',
    });
    this.logger.log(`Created admin user "${username}".`);
  }
}
