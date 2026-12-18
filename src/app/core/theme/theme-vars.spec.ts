import { describe, it, expect } from 'vitest';
import { themeVars, VAR_MAP } from './theme-vars';
import { ThemeTokens } from './theme.types';

const tokens: ThemeTokens = {
  bg: '#000', s0: '#1', s1: '#2', s2: '#3', s3: '#4', border: '#5', text: '#6',
  muted: '#7', subtle: '#8', accent: '#9', accentContrast: '#a', accentSoft: '#b',
  gold: '#c', danger: '#d',
};

describe('themeVars', () => {
  it('maps every token to its css variable', () => {
    const vars = themeVars(tokens);
    expect(Object.keys(vars)).toHaveLength(Object.keys(VAR_MAP).length);
    expect(vars['--nb-accent']).toBe('#9');
    expect(vars['--nb-bg']).toBe('#000');
  });
});
