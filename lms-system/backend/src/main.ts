import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(
    Number(process.env.PORT || 4000),
    process.env.HOST || (process.env.VERCEL ? '0.0.0.0' : '127.0.0.1'),
  );
}
void bootstrap();
