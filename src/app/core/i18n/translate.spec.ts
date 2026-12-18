import { describe, it, expect } from 'vitest';
import { translate } from './translate';
import { Locale } from './locales';

const dicts = {
  en: { hello: 'Hello' }, de: { hello: 'Hallo' },
  es: {}, it: {}, fr: {}, pt: {},
} as Record<Locale, Record<string, string>>;

describe('translate', () => {
  it('returns the value for the active language', () => {
    expect(translate(dicts, dicts.en, 'de', 'hello')).toBe('Hallo');
  });
  it('falls back to English when the key is missing', () => {
    expect(translate(dicts, dicts.en, 'es', 'hello')).toBe('Hello');
  });
  it('falls back to the key when it exists nowhere', () => {
    expect(translate(dicts, dicts.en, 'de', 'missing')).toBe('missing');
  });
});
