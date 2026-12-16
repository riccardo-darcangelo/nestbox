import { ThemeTokens } from './theme.types';

export const VAR_MAP: Record<keyof ThemeTokens, string> = {
  bg: '--nb-bg', s0: '--nb-s0', s1: '--nb-s1', s2: '--nb-s2', s3: '--nb-s3',
  border: '--nb-border', text: '--nb-text', muted: '--nb-muted', subtle: '--nb-subtle',
  accent: '--nb-accent', accentContrast: '--nb-accent-contrast', accentSoft: '--nb-accent-soft',
  gold: '--nb-gold', danger: '--nb-danger',
};

export function themeVars(tokens: ThemeTokens): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of Object.keys(VAR_MAP) as (keyof ThemeTokens)[]) {
    out[VAR_MAP[key]] = tokens[key];
  }
  return out;
}
