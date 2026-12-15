import type { ThemeMode } from '@/types/models';

// All app colors live here. Screens read them through useAppTheme(), so every
// color follows the light/dark theme. Do not hard-code colors in screens.
export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  /** Text and icon color on top of `accent`. */
  onAccent: string;
  /** Brand blue: main buttons, links, chart line, logo. */
  primary: string;
  /** Text and icon color on top of `primary`, `danger` and `success`. */
  onPrimary: string;
  danger: string;
  /** Subtle background for destructive buttons (e.g. Log Out). */
  dangerSoft: string;
  success: string;
  /** Dimmed backdrop behind pop-up menus. */
  overlay: string;
}

export const colors: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#F6F6F4',
    surface: '#FFFFFF',
    surfaceAlt: '#ECECE8',
    text: '#111111',
    muted: '#6E6E6A',
    border: '#D8D8D2',
    accent: '#111111',
    onAccent: '#FFFFFF',
    primary: '#008CFF',
    onPrimary: '#FFFFFF',
    danger: '#D9363E',
    dangerSoft: '#FDF2F2',
    success: '#35A853',
    overlay: 'rgba(0, 0, 0, 0.45)',
  },
  dark: {
    background: '#101010',
    surface: '#1A1A1A',
    surfaceAlt: '#252525',
    text: '#F7F7F5',
    muted: '#A7A7A2',
    border: '#343434',
    accent: '#FFFFFF',
    onAccent: '#000000',
    primary: '#008CFF',
    onPrimary: '#FFFFFF',
    danger: '#FF4D55',
    dangerSoft: '#3A1D20',
    success: '#4DD36A',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
};
