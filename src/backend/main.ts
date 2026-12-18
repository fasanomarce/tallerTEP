import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

/**
 * Inicia el servidor del catálogo de muestras planetarias con las APIs REST y GraphQL.
 */
async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(process.cwd(), 'src', 'frontend'));
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Web UI listening on http://localhost:${port}`);
  logger.log(`REST API listening on http://localhost:${port}/api/samples`);
  logger.log(`GraphQL API listening on http://localhost:${port}/graphql`);
}

void bootstrap();
