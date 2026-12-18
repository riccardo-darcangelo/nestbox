import { Locale } from './locales';

export function translate(
  dicts: Record<Locale, Record<string, string>>,
  fallback: Record<string, string>,
  lang: Locale,
  key: string,
): string {
  return dicts[lang][key] ?? fallback[key] ?? key;
}
