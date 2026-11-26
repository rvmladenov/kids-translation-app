import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All routes live under /api, e.g. POST /api/auth/login
  app.setGlobalPrefix('api');

  // The Android app (Capacitor) and `ng serve` call the API from another origin.
  // CORS_ORIGINS is a comma-separated list; when it is empty every origin is allowed.
  const origins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins.length ? origins : true });

  // Validates every @Body({ schema }) / @Query({ schema }) against its zod schema.
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
