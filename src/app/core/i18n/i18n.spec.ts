import { describe, it, expect } from 'vitest';
import { de } from './dict/de';
import { en } from './dict/en';

describe('translation dictionaries', () => {
  it('de and en cover the same keys', () => {
    expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
  });
  it('no empty values in en', () => {
    expect(Object.values(en).every((v) => v.length > 0)).toBe(true);
  });
});
