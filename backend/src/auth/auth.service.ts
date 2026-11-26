import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { Role } from '../users/user.schema.js';
import { PublicUser, UsersService } from '../users/users.service.js';
import { LoginDto, RegisterDto } from './auth.schemas.js';

export interface AuthResult {
  token: string;
  user: PublicUser;
}

export interface JwtPayload {
  sub: string;
  username: string;
  role: Role;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    if (await this.users.findByUsername(dto.username)) {
      throw new ConflictException('This username is already taken');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.create({
      username: dto.username,
      displayName: dto.displayName,
      passwordHash,
    });
    return this.issue(UsersService.toPublic(user));
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.users.findByUsername(dto.username);
    const ok = user && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!user || !ok) {
      throw new UnauthorizedException('Wrong username or password');
    }
    return this.issue(UsersService.toPublic(user));
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException();
    return UsersService.toPublic(user);
  }

  private async issue(user: PublicUser): Promise<AuthResult> {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    return { token: await this.jwt.signAsync(payload), user };
  }
}
