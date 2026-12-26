import type { INestApplication } from '@nestjs/common';

import { allowedOrigins, corsOptions } from './cors/index.js';
import { csrfGuard } from './csrf/index.js';

export function setupApp(
  app: INestApplication,
  origins = allowedOrigins(),
): void {
  app.enableCors(corsOptions(origins));
  app.use(csrfGuard(origins));
}
