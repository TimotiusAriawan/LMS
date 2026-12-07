import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { hashToken, publicUser } from '../auth/auth.service';
import { assertPasswordLength } from '../auth/password';
import type { Viewer } from '../auth/auth.guards';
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

const uniqueSlug = (title: string) =>
  `${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}-${randomBytes(3).toString('hex')}`;
const jakartaDay = (date: Date) =>
  date.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });

@Injectable()
export class LearningService {
  constructor(private readonly db: PrismaService) {}

  private async canLearn(user: Viewer, subjectId: string) {
    if (user.role !== 'STUDENT') return;
    const enrollment = await this.db.enrollment.findUnique({
      where: { userId_subjectId: { userId: user.id, subjectId } },
    });
    if (!enrollment)
      throw new ForbiddenException(
        'Mapel ini belum ditambahkan ke ruang belajarmu. Hubungi tutor untuk mendapatkan akses.',
      );
  }

  async subjects(user: Viewer) {
    const subjects = await this.db.subject.findMany({
      orderBy: { orderIndex: 'asc' },
      include: {
        enrollments: { where: { userId: user.id }, select: { id: true } },
        chapters: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              where: { isPublished: true },
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                slug: true,
                title: true,
                description: true,
                durationMinutes: true,
                progress: { where: { userId: user.id }, select: { id: true } },
              },
            },
            quizzes: {
              where: { isPublished: true },
              select: { slug: true, title: true },
            },
          },
        },
      },
    });
    return subjects.map(({ enrollments, chapters, ...subject }) => {
      const lessons = chapters.flatMap((c) => c.lessons);
      return {
        ...subject,
        enrolled: user.role !== 'STUDENT' || enrollments.length > 0,
        totalLessons: lessons.length,
        completedLessons: lessons.filter((l) => l.progress.length > 0).length,
        chapters: chapters.map((c) => ({
          id: c.id,
          title: c.title,
          gradeLabel: c.gradeLabel,
          quizzes: c.quizzes,
          lessons: c.lessons.map(({ progress, ...l }) => ({
            ...l,
            completed: progress.length > 0,
          })),
        })),
      };
    });
  }

  async dashboard(user: Viewer) {
    const [subjects, progress, attempts, sessions] = await Promise.all([
      this.subjects(user),
      this.db.lessonProgress.findMany({
        where: { userId: user.id },
        select: { completedAt: true },
      }),
      this.db.quizAttempt.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        include: {
          quiz: {
            select: {
              title: true,
              slug: true,
              chapter: {
                select: { subject: { select: { name: true, color: true } } },
              },
            },
          },
        },
      }),
      this.db.privateSession.findMany({
        where: { studentId: user.id },
        orderBy: { scheduledAt: 'asc' },
        select: {
          id: true,
          title: true,
          subject: true,
          scheduledAt: true,
          durationMinutes: true,
          mode: true,
          status: true,
          studentNotes: true,
          priceRupiah: true,
          paymentStatus: true,
          meetingUrl: true,
        },
      }),
    ]);
    const activity = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(Date.now() - (6 - i) * 86400000);
      const key = jakartaDay(day);
      return {
        date: key,
        label: day.toLocaleDateString('id-ID', {
          weekday: 'short',
          timeZone: 'Asia/Jakarta',
        }),
        count:
          progress.filter((p) => jakartaDay(p.completedAt) === key).length +
          attempts.filter((a) => jakartaDay(a.createdAt) === key).length,
      };
    });
    const activeDays = new Set([
      ...progress.map((p) => jakartaDay(p.completedAt)),
      ...attempts.map((a) => jakartaDay(a.createdAt)),
    ]);
    let streak = 0;
    const offset = activeDays.has(jakartaDay(new Date())) ? 0 : 1;
    while (
      activeDays.has(
        jakartaDay(new Date(Date.now() - (streak + offset) * 86400000)),
      )
    )
      streak++;
    const enrolled = subjects.filter((s) => s.enrolled);
    return {
      user,
      stats: {
        completedLessons: progress.length,
        totalLessons: enrolled.reduce((n, s) => n + s.totalLessons, 0),
        averageScore: attempts.length
          ? Math.round(
              attempts.reduce((n, a) => n + a.score, 0) / attempts.length,
            )
          : null,
        quizAttempts: attempts.length,
        studyMinutes: enrolled
          .flatMap((s) => s.chapters.flatMap((c) => c.lessons))
          .filter((l) => l.completed)
          .reduce((n, l) => n + l.durationMinutes, 0),
        streak,
      },
      subjects: enrolled,
      upcomingSessions: sessions
        .filter((s) => s.status === 'SCHEDULED' && s.scheduledAt >= new Date())
        .slice(0, 3),
      recentAttempts: attempts.slice(0, 5).map((a) => ({
        id: a.id,
        title: a.quiz.title,
        slug: a.quiz.slug,
        subject: a.quiz.chapter.subject.name,
        color: a.quiz.chapter.subject.color,
        score: a.score,
        createdAt: a.createdAt,
      })),
      activity,
    };
  }

  async lesson(slug: string, user: Viewer) {
    const lesson = await this.db.lesson.findUnique({
      where: { slug },
      include: {
        chapter: {
          include: {
            subject: true,
            quizzes: {
              where: { isPublished: true },
              select: { slug: true, title: true },
            },
          },
        },
        progress: { where: { userId: user.id }, select: { id: true } },
      },
    });
    if (!lesson || (!lesson.isPublished && user.role === 'STUDENT'))
      throw new NotFoundException('Materi belum tersedia.');
    await this.canLearn(user, lesson.chapter.subjectId);
    const { progress, ...data } = lesson;
    return { ...data, completed: progress.length > 0 };
  }

  async completeLesson(slug: string, user: Viewer) {
    const lesson = await this.lesson(slug, user);
    await this.db.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      update: {},
      create: { userId: user.id, lessonId: lesson.id },
    });
    return { completed: true };
  }

  async quizzes(user: Viewer) {
    const quizzes = await this.db.quiz.findMany({
      where: {
        isPublished: true,
        ...(user.role === 'STUDENT'
          ? {
              chapter: {
                subject: { enrollments: { some: { userId: user.id } } },
              },
            }
          : {}),
      },
      include: {
        chapter: { include: { subject: true } },
        _count: { select: { questions: true } },
        attempts: {
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { score: true, createdAt: true },
        },
      },
    });
    return quizzes.map(({ attempts, _count, ...q }) => ({
      ...q,
      questionCount: _count.questions,
      lastScore: attempts[0]?.score ?? null,
    }));
  }

  private async loadQuiz(slug: string, user?: Viewer) {
    const quiz = await this.db.quiz.findUnique({
      where: { slug },
      include: {
        chapter: { include: { subject: true } },
        questions: {
          orderBy: { orderIndex: 'asc' },
          include: { question: true },
        },
      },
    });
    if (!quiz || !quiz.isPublished || quiz.questions.length === 0)
      throw new NotFoundException('Kuis belum tersedia.');
    if (user) await this.canLearn(user, quiz.chapter.subjectId);
    else if (!quiz.questions.every((q) => q.question.isDemo))
      throw new NotFoundException();
    return quiz;
  }

  async quiz(slug: string, user?: Viewer) {
    const quiz = await this.loadQuiz(slug, user);
    return {
      id: quiz.id,
      slug: quiz.slug,
      title: quiz.title,
      description: quiz.description,
      durationMinutes: quiz.durationMinutes,
      subject: quiz.chapter.subject,
      questions: quiz.questions.map(({ question: q }) => ({
        id: q.id,
        prompt: q.prompt,
        options: q.options,
      })),
    };
  }

  async submitQuiz(slug: string, dto: AttemptDto, user?: Viewer) {
    const quiz = await this.loadQuiz(slug, user);
    if (dto.answers.length !== quiz.questions.length)
      throw new BadRequestException('Jawab semua soal sebelum mengumpulkan.');
    const answers = quiz.questions.map(({ question: q }, i) => {
      const options = q.options as string[];
      const selectedIndex = dto.answers[i];
      if (selectedIndex >= options.length)
        throw new BadRequestException('Pilihan jawaban tidak valid.');
      return {
        questionId: q.id,
        prompt: q.prompt,
        options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect: selectedIndex === q.correctIndex,
        explanation: q.explanation,
      };
    });
    const correct = answers.filter((a) => a.isCorrect).length;
    const total = answers.length;
    const score = Math.round((correct / total) * 100);
    const attempt = user
      ? await this.db.quizAttempt.create({
          data: {
            userId: user.id,
            quizId: quiz.id,
            correct,
            total,
            score,
            answers: answers as Prisma.InputJsonValue,
          },
        })
      : null;
    return {
      id: attempt?.id ?? null,
      score,
      correct,
      total,
      answers,
      saved: !!user,
    };
  }

  async sessions(user: Viewer) {
    return this.db.privateSession.findMany({
      where: { studentId: user.id },
      orderBy: { scheduledAt: 'desc' },
      select: {
        id: true,
        title: true,
        subject: true,
        scheduledAt: true,
        durationMinutes: true,
        mode: true,
        status: true,
        priceRupiah: true,
        paymentStatus: true,
        studentNotes: true,
        meetingUrl: true,
        tutor: { select: { name: true } },
      },
    });
  }

  async updateProfile(user: Viewer, dto: ProfileDto) {
    return this.db.user.update({
      where: { id: user.id },
      data: { name: dto.name.trim(), gradeLabel: dto.gradeLabel.trim() },
      select: publicUser,
    });
  }

  private async ownedStudent(id: string, user: Viewer) {
    const student = await this.db.user.findFirst({
      where: {
        id,
        role: 'STUDENT',
        ...(user.role === 'ADMIN' ? {} : { tutorId: user.id }),
      },
      select: publicUser,
    });
    if (!student) throw new NotFoundException('Murid tidak ditemukan.');
    return student;
  }

  async tutorOverview(user: Viewer) {
    const students = await this.db.user.findMany({
      where: {
        role: 'STUDENT',
        ...(user.role === 'ADMIN' ? {} : { tutorId: user.id }),
      },
      select: {
        ...publicUser,
        enrollments: {
          include: { subject: { select: { name: true, id: true } } },
        },
        _count: { select: { progress: true, attempts: true } },
      },
    });
    const sessions = await this.db.privateSession.findMany({
      where: user.role === 'ADMIN' ? {} : { tutorId: user.id },
      orderBy: { scheduledAt: 'desc' },
      include: { student: { select: { name: true, gradeLabel: true } } },
    });
    const chapters = await this.db.chapter.findMany({
      orderBy: { orderIndex: 'asc' },
      include: {
        subject: { select: { name: true, color: true } },
        lessons: { orderBy: { createdAt: 'desc' } },
        quizzes: { select: { id: true, title: true } },
      },
    });
    const reportLinks = await this.db.parentReportLink.findMany({
      where: { studentId: { in: students.map((s) => s.id) } },
      select: {
        id: true,
        studentId: true,
        expiresAt: true,
        revokedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    const subjects = await this.db.subject.findMany({
      orderBy: { orderIndex: 'asc' },
      select: { id: true, name: true },
    });
    const pendingStudents = await this.db.user.findMany({
      where: { role: 'STUDENT', tutorId: null, isActive: true },
      select: publicUser,
      orderBy: { createdAt: 'asc' },
    });
    return {
      students,
      pendingStudents,
      sessions,
      chapters,
      reportLinks,
      subjects,
      stats: {
        students: students.length,
        scheduled: sessions.filter((s) => s.status === 'SCHEDULED').length,
        completed: sessions.filter((s) => s.status === 'COMPLETED').length,
        unpaidRupiah: sessions
          .filter(
            (s) => s.paymentStatus === 'UNPAID' && s.status !== 'CANCELLED',
          )
          .reduce((n, s) => n + s.priceRupiah, 0),
      },
    };
  }

  async createLesson(dto: LessonDto) {
    if (!(await this.db.chapter.findUnique({ where: { id: dto.chapterId } })))
      throw new NotFoundException('Bab tidak ditemukan.');
    return this.db.lesson.create({
      data: { ...dto, slug: uniqueSlug(dto.title) },
    });
  }
  async createStudent(dto: StudentDto, user: Viewer) {
    assertPasswordLength(dto.password);
    try {
      return await this.db.user.create({
        data: {
          name: dto.name.trim(),
          email: dto.email.toLowerCase().trim(),
          passwordHash: await bcrypt.hash(dto.password, 12),
          gradeLabel: dto.gradeLabel,
          role: 'STUDENT',
          tutorId: user.id,
        },
        select: publicUser,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      )
        throw new ConflictException(
          'Email sudah digunakan. Gunakan email lain.',
        );
      throw error;
    }
  }
  async assignStudent(studentId: string, user: Viewer) {
    const result = await this.db.user.updateMany({
      where: { id: studentId, role: 'STUDENT', tutorId: null, isActive: true },
      data: { tutorId: user.id },
    });
    if (result.count !== 1)
      throw new NotFoundException(
        'Murid tidak tersedia untuk ditambahkan ke bimbinganmu.',
      );
    return { success: true };
  }
  async updateLesson(id: string, dto: LessonDto) {
    if (!(await this.db.lesson.findUnique({ where: { id } })))
      throw new NotFoundException();
    if (!(await this.db.chapter.findUnique({ where: { id: dto.chapterId } })))
      throw new NotFoundException('Bab tidak ditemukan.');
    return this.db.lesson.update({ where: { id }, data: dto });
  }

  async createQuiz(dto: QuizDto) {
    if (!(await this.db.chapter.findUnique({ where: { id: dto.chapterId } })))
      throw new NotFoundException();
    if (
      dto.questions.some(
        (q) =>
          q.correctIndex >= q.options.length ||
          q.options.some((o) => !o.trim()),
      )
    )
      throw new BadRequestException(
        'Isi semua opsi dan pilih kunci jawaban yang valid.',
      );
    const { questions, ...data } = dto;
    return this.db.quiz.create({
      data: {
        ...data,
        slug: uniqueSlug(dto.title),
        questions: {
          create: questions.map((q, orderIndex) => ({
            orderIndex,
            question: { create: { ...q, chapterId: dto.chapterId } },
          })),
        },
      },
    });
  }

  async createSession(dto: CreateSessionDto, user: Viewer) {
    await this.ownedStudent(dto.studentId, user);
    return this.db.privateSession.create({
      data: {
        ...dto,
        scheduledAt: new Date(dto.scheduledAt),
        tutorId: user.id,
      },
    });
  }
  async updateSession(id: string, dto: UpdateSessionDto, user: Viewer) {
    const session = await this.db.privateSession.findFirst({
      where: { id, ...(user.role === 'ADMIN' ? {} : { tutorId: user.id }) },
    });
    if (!session) throw new NotFoundException();
    return this.db.privateSession.update({ where: { id }, data: dto });
  }
  async enroll(studentId: string, dto: EnrollmentDto, user: Viewer) {
    await this.ownedStudent(studentId, user);
    const ids = [...new Set(dto.subjectIds)];
    if (
      (await this.db.subject.count({ where: { id: { in: ids } } })) !==
      ids.length
    )
      throw new BadRequestException('Mapel tidak ditemukan.');
    await this.db.$transaction(async (tx) => {
      await tx.enrollment.deleteMany({
        where: { userId: studentId, subjectId: { notIn: ids } },
      });
      for (const subjectId of ids)
        await tx.enrollment.upsert({
          where: { userId_subjectId: { userId: studentId, subjectId } },
          update: {},
          create: { userId: studentId, subjectId },
        });
    });
    return { success: true };
  }

  async createReport(dto: ReportDto, user: Viewer) {
    await this.ownedStudent(dto.studentId, user);
    const token = randomBytes(32).toString('base64url');
    const link = await this.db.parentReportLink.create({
      data: {
        studentId: dto.studentId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + dto.days * 86400000),
      },
      select: { id: true, expiresAt: true },
    });
    return { ...link, path: `/laporan/${token}` };
  }
  async revokeReport(id: string, user: Viewer) {
    const link = await this.db.parentReportLink.findUnique({ where: { id } });
    if (!link) throw new NotFoundException();
    await this.ownedStudent(link.studentId, user);
    await this.db.parentReportLink.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }
  async report(token: string) {
    if (token.length !== 43)
      throw new NotFoundException('Tautan laporan tidak berlaku.');
    const link = await this.db.parentReportLink.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { student: { select: publicUser } },
    });
    if (!link || link.revokedAt || link.expiresAt <= new Date())
      throw new NotFoundException(
        'Tautan laporan sudah kedaluwarsa atau dicabut. Minta tautan baru dari tutor.',
      );
    const dashboard = await this.dashboard(link.student);
    const sessions = await this.sessions(link.student);
    return {
      student: { name: link.student.name, gradeLabel: link.student.gradeLabel },
      expiresAt: link.expiresAt,
      stats: dashboard.stats,
      subjects: dashboard.subjects.map((s) => ({
        name: s.name,
        color: s.color,
        completedLessons: s.completedLessons,
        totalLessons: s.totalLessons,
      })),
      recentAttempts: dashboard.recentAttempts,
      sessions: sessions
        .filter((s) => s.status === 'COMPLETED')
        .slice(0, 10)
        .map((s) => ({
          title: s.title,
          subject: s.subject,
          scheduledAt: s.scheduledAt,
          durationMinutes: s.durationMinutes,
          studentNotes: s.studentNotes,
        })),
    };
  }
}
