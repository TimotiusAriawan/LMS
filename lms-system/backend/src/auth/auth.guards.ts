import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import type { Request } from 'express';
import { Role } from '@prisma/client';
import { AuthService, SESSION_COOKIE } from './auth.service';

export type Viewer = {
  id: string;
  email: string;
  name: string;
  role: Role;
  gradeLabel: string;
};
export type AuthRequest = Request & { user: Viewer };

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    request.user = await this.auth.resolve(request.cookies?.[SESSION_COOKIE]);
    return true;
  }
}

@Injectable()
export class TutorGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    if (!['TUTOR', 'ADMIN'].includes(request.user?.role))
      throw new ForbiddenException('Halaman ini khusus tutor.');
    return true;
  }
}
