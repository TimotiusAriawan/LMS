import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly pool: Pool;
  constructor() {
    if (!process.env.DATABASE_URL)
      throw new Error(
        'DATABASE_URL is required. Use npm run dev from the project root for local development.',
      );
    const connection = new URL(process.env.DATABASE_URL);
    const ca = process.env.SUPABASE_CA_CERT;
    if (ca) connection.searchParams.delete('sslmode');
    const pool = new Pool({
      connectionString: connection.href,
      ssl: ca ? { ca, rejectUnauthorized: true } : undefined,
      max: Number(process.env.DB_POOL_SIZE || 5),
      connectionTimeoutMillis: 10000,
    });
    const adapter = new PrismaPg(pool, { schema: process.env.DB_SCHEMA });
    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
