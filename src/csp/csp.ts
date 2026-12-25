import { PRODUCTION_ORIGIN } from '../cors/index.js';

const trusted = `'self' ${PRODUCTION_ORIGIN}`;

export const CONTENT_SECURITY_POLICY = [
  `default-src ${trusted}`,
  `script-src ${trusted}`,
  `style-src ${trusted}`,
  `img-src ${trusted}`,
  `font-src ${trusted}`,
  `connect-src ${trusted}`,
  `media-src ${trusted}`,
  `manifest-src ${trusted}`,
  `worker-src ${trusted}`,
  `frame-src 'none'`,
  `object-src 'none'`,
  `base-uri 'none'`,
  `form-action 'none'`,
  `frame-ancestors 'none'`,
].join('; ');
