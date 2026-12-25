import { allowedOrigins, corsOptions, PRODUCTION_ORIGIN } from './cors.js';

describe('allowedOrigins', () => {
  it('allows only the production origin by default', () => {
    expect(allowedOrigins('')).toEqual([PRODUCTION_ORIGIN]);
    expect(allowedOrigins(undefined)).toEqual([PRODUCTION_ORIGIN]);
  });

  it('adds extra origins from a comma-separated list', () => {
    expect(allowedOrigins(' http://localhost:8080 , ,http://localhost:3001')).toEqual([
      PRODUCTION_ORIGIN,
      'http://localhost:8080',
      'http://localhost:3001',
    ]);
  });

  it('uses an origin without a trailing slash, as browsers send it', () => {
    expect(PRODUCTION_ORIGIN.endsWith('/')).toBe(false);
  });
});

describe('corsOptions', () => {
  it('limits methods to GET and disables credentials', () => {
    const options = corsOptions(['https://www.keywise.online']);

    expect(options.methods).toEqual(['GET']);
    expect(options.credentials).toBe(false);
    expect(options.origin).toEqual(['https://www.keywise.online']);
  });
});
