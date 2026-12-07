import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Module,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthModule } from '../auth/auth.module';
import { SessionGuard } from '../auth/auth.guards';
import type { AuthRequest } from '../auth/auth.guards';
import { PrismaService } from '../prisma/prisma.service';

type Save = { revision: number; snapshot: unknown };

function validateProgress(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new BadRequestException('Progres tidak valid.');
  const save = value as Record<string, unknown>;
  if (Buffer.byteLength(JSON.stringify(save), 'utf8') > 75000)
    throw new BadRequestException('Progres terlalu besar.');
  for (const [key, min, max] of [
    ['hero', 0, 1],
    ['unlocked', 1, 25],
    ['gold', 0, 1e9],
    ['diamonds', 0, 1e9],
    ['xp', 0, 1e9],
    ['best', 0, 1e7],
    ['streak', 0, 1e6],
    ['egg', 0, 20],
    ['treasure', 0, 15],
  ] as const) {
    const number = save[key];
    if (
      typeof number !== 'number' ||
      !Number.isSafeInteger(number) ||
      number < min ||
      number > max
    )
      throw new BadRequestException('Progres tidak valid.');
  }
  if (typeof save.name !== 'string' || save.name.length > 24)
    throw new BadRequestException('Nama pemain tidak valid.');
  for (const key of ['cleared', 'items', 'daily', 'records']) {
    const field = save[key];
    if (!field || typeof field !== 'object' || Array.isArray(field))
      throw new BadRequestException('Progres tidak valid.');
  }
  if (
    !Array.isArray(save.history) ||
    save.history.length > 220 ||
    !Array.isArray(save.runs) ||
    save.runs.length > 100
  )
    throw new BadRequestException('Riwayat progres tidak valid.');
  return save;
}

@Controller('games/count-saga/progress')
@UseGuards(SessionGuard)
class CountSagaController {
  private readonly table: Prisma.Sql;

  constructor(private readonly db: PrismaService) {
    const schema = process.env.DB_SCHEMA || 'public';
    if (!/^[a-zA-Z_][a-zA-Z_0-9]*$/.test(schema))
      throw new Error('Invalid DB_SCHEMA');
    this.table = Prisma.raw('"' + schema + '"."count_saga_progress"');
  }

  @Get()
  @Header('Cache-Control', 'private, no-store')
  async read(@Req() req: AuthRequest) {
    const user = this.student(req);
    const [row] = await this.db.$queryRaw<Save[]>(
      Prisma.sql`SELECT revision, snapshot FROM ${this.table} WHERE user_id = ${user.id}`,
    );
    return {
      user,
      revision: row?.revision ?? 0,
      progress: row?.snapshot ?? null,
    };
  }

  @Put()
  @Header('Cache-Control', 'private, no-store')
  async write(@Req() req: AuthRequest, @Body() input: unknown) {
    const user = this.student(req);
    if (!req.headers.origin || !req.is('application/json'))
      throw new ForbiddenException('Permintaan simpan tidak valid.');
    if (!input || typeof input !== 'object' || Array.isArray(input))
      throw new BadRequestException('Progres tidak valid.');
    const { accountId, baseRevision, progress } = input as Record<
      string,
      unknown
    >;
    if (accountId !== user.id)
      throw new ForbiddenException('Akun aktif berubah.');
    if (
      typeof baseRevision !== 'number' ||
      !Number.isSafeInteger(baseRevision) ||
      baseRevision < 0 ||
      baseRevision > 2147483645
    )
      throw new BadRequestException('Revisi tidak valid.');

    // This snapshot restores personal practice. It is never used as an official score.
    const snapshot = JSON.stringify(validateProgress(progress));
    const rows = await this.db.$queryRaw<{ revision: number }[]>(
      baseRevision === 0
        ? Prisma.sql`INSERT INTO ${this.table} (user_id, revision, snapshot)
          VALUES (${user.id}, 1, ${snapshot}::jsonb)
          ON CONFLICT (user_id) DO NOTHING RETURNING revision`
        : Prisma.sql`UPDATE ${this.table} SET snapshot = ${snapshot}::jsonb,
          revision = revision + 1, updated_at = now()
          WHERE user_id = ${user.id} AND revision = ${baseRevision} RETURNING revision`,
    );
    if (!rows.length)
      throw new ConflictException('Progres sudah berubah di perangkat lain.');
    return rows[0];
  }

  private student(req: AuthRequest) {
    if (req.user.role !== 'STUDENT')
      throw new ForbiddenException(
        'Penyimpanan game tersedia untuk akun Student.',
      );
    return { id: req.user.id, name: req.user.name.slice(0, 24) };
  }
}

@Module({ imports: [AuthModule], controllers: [CountSagaController] })
export class CountSagaModule {}
