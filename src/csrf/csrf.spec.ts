import type { NextFunction, Request, Response } from 'express';

import { csrfGuard, isAllowedOrigin } from './csrf.js';

const ORIGINS = ['https://www.keywise.online', 'http://localhost:5173'];

describe('isAllowedOrigin', () => {
  it.each(ORIGINS)('allows %s', (origin) => {
    expect(isAllowedOrigin(origin, ORIGINS)).toBe(true);
  });

  it.each([
    'https://evil.example',
    'https://keywise.online',
    'http://www.keywise.online',
    'https://www.keywise.online.evil.example',
    'null',
    '',
  ])('rejects %j', (origin) => {
    expect(isAllowedOrigin(origin, ORIGINS)).toBe(false);
  });

  it('rejects a request without Origin', () => {
    expect(isAllowedOrigin(undefined, ORIGINS)).toBe(false);
  });
});

describe('csrfGuard', () => {
  it.each(['GET', 'POST'])(
    'calls next for a %s from an allowed origin',
    (method) => {
      const { res, next } = run({
        method,
        headers: { origin: 'https://www.keywise.online' },
      });

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['a foreign origin', { origin: 'https://evil.example' }],
    ['no Origin', {}],
  ])('responds 403 to a GET from %s', (_label, headers) => {
    const { res, next } = run({ method: 'GET', headers });

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 403,
      error: 'Forbidden',
      message: 'Origin not allowed',
    });
  });
});

function run(req: Pick<Request, 'method' | 'headers'>) {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const next = vi.fn();

  csrfGuard(ORIGINS)(
    req as Request,
    res as unknown as Response,
    next as NextFunction,
  );

  return { res, next };
}
