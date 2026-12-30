import { describe, expect, it } from 'vitest';

import { titleMatchesQuery } from './match-title.js';

describe('titleMatchesQuery', () => {
  it('matches when all query words are present', () => {
    expect(
      titleMatchesQuery('Elden Ring (PC) Steam Key EUROPE', 'elden ring'),
    ).toBe(true);
  });

  it('rejects unrelated titles', () => {
    expect(titleMatchesQuery('Cyberpunk 2077 Steam Key', 'elden ring')).toBe(
      false,
    );
  });
});
