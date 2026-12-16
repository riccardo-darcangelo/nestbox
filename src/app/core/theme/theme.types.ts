export type ThemeMode = 'dark' | 'light';

export interface ThemeTokens {
  bg: string;
  s0: string;
  s1: string;
  s2: string;
  s3: string;
  border: string;
  text: string;
  muted: string;
  subtle: string;
  accent: string;
  accentContrast: string;
  accentSoft: string;
  gold: string;
  danger: string;
}

export interface NbTheme {
  id: string;
  name: string;
  mode: ThemeMode;
  builtin: boolean;
  tokens: ThemeTokens;
}

export interface Typography {
  fontUi: string;
  fontReading: string;
  scale: number;
}

export interface Appearance {
  themeId: string;
  typography: Typography;
}
