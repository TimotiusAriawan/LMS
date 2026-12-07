import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Req,
  UseGuards,
  HttpCode,
  ParseUUIDPipe,
} from '@nestjs/common';
import { accountUser } from '../auth/auth.service';
import { SessionGuard, TutorGuard } from '../auth/auth.guards';
import type { AuthRequest } from '../auth/auth.guards';
import { LearningService } from './learning.service';
import {
  AttemptDto,
  CreateSessionDto,
  EnrollmentDto,
  LessonDto,
  ProfileDto,
  QuizDto,
  ReportDto,
  StudentDto,
  UpdateSessionDto,
} from './learning.dto';

@Controller()
@UseGuards(SessionGuard)
export class LearningController {
  constructor(private readonly learning: LearningService) {}
  @Get('dashboard') dashboard(@Req() r: AuthRequest) {
    return this.learning.dashboard(r.user);
  }
  @Get('subjects') subjects(@Req() r: AuthRequest) {
    return this.learning.subjects(r.user);
  }
  @Get('lessons/:slug') lesson(
    @Param('slug') slug: string,
    @Req() r: AuthRequest,
  ) {
    return this.learning.lesson(slug, r.user);
  }
  @Post('lessons/:slug/complete') @HttpCode(200) complete(
    @Param('slug') slug: string,
    @Req() r: AuthRequest,
  ) {
    return this.learning.completeLesson(slug, r.user);
  }
  @Get('quizzes') quizzes(@Req() r: AuthRequest) {
    return this.learning.quizzes(r.user);
  }
  @Get('quizzes/:slug') quiz(
    @Param('slug') slug: string,
    @Req() r: AuthRequest,
  ) {
    return this.learning.quiz(slug, r.user);
  }
  @Post('quizzes/:slug/attempts') submit(
    @Param('slug') slug: string,
    @Body() dto: AttemptDto,
    @Req() r: AuthRequest,
  ) {
    return this.learning.submitQuiz(slug, dto, r.user);
  }
  @Get('sessions') sessions(@Req() r: AuthRequest) {
    return this.learning.sessions(r.user);
  }
  @Patch('profile') profile(@Body() dto: ProfileDto, @Req() r: AuthRequest) {
    return this.learning.updateProfile(r.user, dto).then(accountUser);
  }
}

@Controller('tutor')
@UseGuards(SessionGuard, TutorGuard)
export class TutorController {
  constructor(private readonly learning: LearningService) {}
  @Get('overview') overview(@Req() r: AuthRequest) {
    return this.learning.tutorOverview(r.user);
  }
  @Post('students') student(@Body() dto: StudentDto, @Req() r: AuthRequest) {
    return this.learning.createStudent(dto, r.user);
  }
  @Post('students/:id/assign') assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() r: AuthRequest,
  ) {
    return this.learning.assignStudent(id, r.user);
  }
  @Post('lessons') createLesson(@Body() dto: LessonDto) {
    return this.learning.createLesson(dto);
  }
  @Patch('lessons/:id') updateLesson(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: LessonDto,
  ) {
    return this.learning.updateLesson(id, dto);
  }
  @Post('quizzes') createQuiz(@Body() dto: QuizDto) {
    return this.learning.createQuiz(dto);
  }
  @Post('sessions') createSession(
    @Body() dto: CreateSessionDto,
    @Req() r: AuthRequest,
  ) {
    return this.learning.createSession(dto, r.user);
  }
  @Patch('sessions/:id') updateSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSessionDto,
    @Req() r: AuthRequest,
  ) {
    return this.learning.updateSession(id, dto, r.user);
  }
  @Post('students/:id/enrollments') enroll(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: EnrollmentDto,
    @Req() r: AuthRequest,
  ) {
    return this.learning.enroll(id, dto, r.user);
  }
  @Post('reports') report(@Body() dto: ReportDto, @Req() r: AuthRequest) {
    return this.learning.createReport(dto, r.user);
  }
  @Post('reports/:id/revoke') revoke(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() r: AuthRequest,
  ) {
    return this.learning.revokeReport(id, r.user);
  }
}

@Controller()
export class PublicLearningController {
  constructor(private readonly learning: LearningService) {}
  @Get('demo/quiz') demo() {
    return this.learning.quiz('demo-matematika');
  }
  @Post('demo/quiz/attempts') demoSubmit(@Body() dto: AttemptDto) {
    return this.learning.submitQuiz('demo-matematika', dto);
  }
  @Get('reports/:token') report(@Param('token') token: string) {
    return this.learning.report(token);
  }
}
