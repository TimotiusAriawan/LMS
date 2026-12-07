import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SessionGuard, TutorGuard } from './auth.guards';

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionGuard, TutorGuard],
  exports: [AuthService, SessionGuard, TutorGuard],
})
export class AuthModule {}
