import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module.js';
import { corsOptions } from './cors/index.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(corsOptions());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
