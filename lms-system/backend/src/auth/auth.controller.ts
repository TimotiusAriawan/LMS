import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  HttpCode,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsIn } from 'class-validator';
import type { Request, Response } from 'express';
import { accountUser, AuthService, SESSION_COOKIE } from './auth.service';
import { SessionGuard } from './auth.guards';
import type { AuthRequest } from './auth.guards';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

class DemoDto {
  @IsIn(['STUDENT', 'LECTURER', 'TUTOR']) role:
    'STUDENT' | 'LECTURER' | 'TUTOR';
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  private setSession(
    res: Response,
    data: Awaited<ReturnType<AuthService['login']>>,
  ) {
    res.cookie(SESSION_COOKIE, data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: data.expiresAt,
      path: '/',
    });
    return { user: accountUser(data.user) };
  }
  @Post('register')
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.setSession(res, await this.auth.register(dto));
  }
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.setSession(res, await this.auth.login(dto));
  }
  @Post('demo')
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  async demo(@Body() dto: DemoDto, @Res({ passthrough: true }) res: Response) {
    return this.setSession(
      res,
      await this.auth.demo(dto.role === 'LECTURER' ? 'TUTOR' : dto.role),
    );
  }
  @Get('config')
  config() {
    return {
      demoEnabled:
        process.env.NODE_ENV !== 'production' &&
        process.env.DEMO_MODE === 'true',
    };
  }
  @Get('me')
  @UseGuards(SessionGuard)
  me(@Req() req: AuthRequest) {
    return { user: accountUser(req.user) };
  }
  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.[SESSION_COOKIE]);
    res.clearCookie(SESSION_COOKIE, { path: '/' });
    return { success: true };
  }
}
