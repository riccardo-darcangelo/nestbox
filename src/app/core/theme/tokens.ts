import { NbTheme, Typography } from './theme.types';

export const THEME_D_DARK: NbTheme = {
  id: 'nestbox-dark',
  name: 'Nestbox Dunkel',
  mode: 'dark',
  builtin: true,
  tokens: {
    bg: '#0e0e10', s0: '#0a0a0c', s1: '#17171a', s2: '#202024', s3: '#27272c',
    border: 'rgba(255,255,255,0.08)', text: '#ececee', muted: '#9a9aa0', subtle: '#68686f',
    accent: '#52e6d2', accentContrast: '#06181a', accentSoft: 'rgba(82,230,210,0.12)',
    gold: '#c7812e', danger: '#ff6b6b',
  },
};

export const THEME_D_LIGHT: NbTheme = {
  id: 'nestbox-light',
  name: 'Nestbox Hell',
  mode: 'light',
  builtin: true,
  tokens: {
    bg: '#fbfbfc', s0: '#f1f1f4', s1: '#ffffff', s2: '#f6f6f8', s3: '#ececf0',
    border: 'rgba(10,10,15,0.10)', text: '#1b1b1f', muted: '#5c5c66', subtle: '#8a8a94',
    accent: '#0f9e88', accentContrast: '#ffffff', accentSoft: 'rgba(15,158,136,0.12)',
    gold: '#a9641b', danger: '#d64545',
  },
};

export const THEME_PETROL_DARK: NbTheme = {
  id: 'petrol-dark',
  name: 'Petrol Dunkel',
  mode: 'dark',
  builtin: true,
  tokens: {
    bg: '#06191f', s0: '#04141a', s1: '#0a2129', s2: '#0f2b35', s3: '#16333e',
    border: 'rgba(170,230,230,0.10)', text: '#eef0f2', muted: '#8fb3bb', subtle: '#5f848c',
    accent: '#55fce6', accentContrast: '#04161a', accentSoft: 'rgba(85,252,230,0.12)',
    gold: '#c67320', danger: '#ff7a7a',
  },
};

export const BUILTIN_THEMES: NbTheme[] = [THEME_D_DARK, THEME_D_LIGHT, THEME_PETROL_DARK];

export const DEFAULT_TYPOGRAPHY: Typography = {
  fontUi: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  fontReading: "'Spectral', Georgia, 'Times New Roman', serif",
  scale: 1,
};
