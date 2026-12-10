import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface.js';

export const PRODUCTION_ORIGIN = 'https://www.keywise.online';

export function allowedOrigins(extra = process.env.CORS_EXTRA_ORIGINS): string[] {
  const extraOrigins = (extra ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return [PRODUCTION_ORIGIN, ...extraOrigins];
}

export function corsOptions(origins = allowedOrigins()): CorsOptions {
  return {
    origin: origins,
    methods: ['GET'],
    credentials: false,
  };
}
