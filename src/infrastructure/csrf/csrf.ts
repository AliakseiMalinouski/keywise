import type { NextFunction, Request, Response } from 'express';

/** @internal */
export function isAllowedOrigin(
  origin: string | undefined,
  origins: readonly string[],
): boolean {
  return origin !== undefined && origins.includes(origin);
}

export function csrfGuard(origins: readonly string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (isAllowedOrigin(req.headers.origin, origins)) {
      next();
      return;
    }

    res.status(403).json({
      statusCode: 403,
      error: 'Forbidden',
      message: 'Origin not allowed',
    });
  };
}
