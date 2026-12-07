import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { assertPasswordLength } from './password';

export const SESSION_COOKIE = 'timosha_session';
export const publicUser = {
  id: true,
  email: true,
  name: true,
  role: true,
  gradeLabel: true,
} as const;
export function accountUser({
  role,
  ...user
}: Prisma.UserGetPayload<{ select: typeof publicUser }>) {
  return { ...user, role: role === 'TUTOR' ? ('LECTURER' as const) : role };
}

export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto) {
    assertPasswordLength(dto.password);
    try {
      const passwordHash = await bcrypt.hash(dto.password, 12);
      const user = await this.prisma.user.create({
        data: {
          email: dto.email.toLowerCase().trim(),
          passwordHash,
          name: dto.name.trim(),
          role: 'STUDENT',
        },
        select: publicUser,
      });
      return this.createSession(user.id);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      )
        throw new ConflictException('Email sudah terdaftar. Silakan masuk.');
      throw error;
    }
  }

  async login(dto: LoginDto) {
    assertPasswordLength(dto.password);
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (
      !user ||
      !user.isActive ||
      !(await bcrypt.compare(dto.password, user.passwordHash))
    )
      throw new UnauthorizedException('Email atau kata sandi belum tepat.');
    return this.createSession(user.id);
  }

  async demo(role: 'STUDENT' | 'TUTOR') {
    if (
      process.env.NODE_ENV === 'production' ||
      process.env.DEMO_MODE !== 'true'
    )
      throw new NotFoundException();
    const user = await this.prisma.user.findUnique({
      where: {
        email:
          role === 'TUTOR'
            ? 'tutor@demo.timosha.local'
            : 'nara@demo.timosha.local',
      },
    });
    if (!user || !user.isActive)
      throw new NotFoundException('Akun contoh belum disiapkan.');
    return this.createSession(user.id);
  }

  private async createSession(userId: string) {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 7 * 86400000);
    await this.prisma.loginSession.deleteMany({
      where: { userId, expiresAt: { lt: new Date() } },
    });
    await this.prisma.loginSession.create({
      data: { userId, tokenHash: hashToken(token), expiresAt },
    });
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: publicUser,
    });
    return { token, expiresAt, user };
  }

  async resolve(token?: string) {
    if (!token || token.length > 100)
      throw new UnauthorizedException('Silakan masuk untuk melanjutkan.');
    const session = await this.prisma.loginSession.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: { select: { ...publicUser, isActive: true } } },
    });
    if (!session || session.expiresAt < new Date() || !session.user.isActive)
      throw new UnauthorizedException('Sesi berakhir. Silakan masuk kembali.');
    return session.user;
  }

  async logout(token?: string) {
    if (token)
      await this.prisma.loginSession.deleteMany({
        where: { tokenHash: hashToken(token) },
      });
    return { success: true };
  }
}
