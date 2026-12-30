import { describe, expect, it } from 'vitest';

import { parseAmount } from './parse-price.js';

describe('parseAmount', () => {
  it.each([
    ['19,99', 19.99],
    ['193.15', 193.15],
    ['1.234,56', 1234.56],
  ])('parses %s', (raw, expected) => {
    expect(parseAmount(raw)).toBe(expected);
  });

  it('returns null when the value is not a number', () => {
    expect(parseAmount('Elden Ring Steam Key')).toBeNull();
  });
});
