import { PRODUCTION_ORIGIN } from '../cors/index.js';
import { CONTENT_SECURITY_POLICY } from './csp.js';

function directives(): Map<string, string[]> {
  return new Map(
    CONTENT_SECURITY_POLICY.split('; ').map((part) => {
      const [name, ...sources] = part.split(' ');
      return [name, sources];
    }),
  );
}

describe('CONTENT_SECURITY_POLICY', () => {
  it.each([
    'default-src',
    'script-src',
    'style-src',
    'img-src',
    'font-src',
    'connect-src',
    'media-src',
    'manifest-src',
    'worker-src',
  ])('limits %s to self and the production origin', (name) => {
    expect(directives().get(name)).toEqual(["'self'", PRODUCTION_ORIGIN]);
  });

  it.each(['frame-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors'])(
    'blocks %s entirely',
    (name) => {
      expect(directives().get(name)).toEqual(["'none'"]);
    },
  );

  it('does not allow inline or eval scripts', () => {
    expect(CONTENT_SECURITY_POLICY).not.toContain('unsafe-inline');
    expect(CONTENT_SECURITY_POLICY).not.toContain('unsafe-eval');
  });
});
