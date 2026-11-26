import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Role } from '../users/user.schema.js';
import { UsersService } from '../users/users.service.js';
import type { JwtPayload } from './auth.service.js';

const ROLES_KEY = 'roles';

/** Only users with one of these roles may call the route. Use after AuthGuard. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/**
 * Checks the role stored in the database (not the one in the token),
 * so taking a role away works immediately.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;

    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();
    if (!req.user) throw new UnauthorizedException();

    const user = await this.users.findById(req.user.sub);
    if (!user) throw new UnauthorizedException();
    if (!required.includes(user.role ?? 'user')) {
      throw new ForbiddenException('Not allowed');
    }
    return true;
  }
}
