import type { INestApplication } from '@nestjs/common';

import { allowedOrigins, corsOptions } from './infrastructure/cors/index.js';
import { csrfGuard } from './infrastructure/csrf/index.js';

export function setupApp(
  app: INestApplication,
  origins = allowedOrigins(),
): void {
  app.enableCors(corsOptions(origins));
  app.use(csrfGuard(origins));
}
