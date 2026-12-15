import { useEffect, useMemo, type ReactNode } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SystemUI from 'expo-system-ui';

import { useAppTheme } from '@/context/theme-context';

export function NavigationThemeProvider({ children }: { children: ReactNode }) {
  const { themeMode, theme } = useAppTheme();

  const navigationTheme = useMemo(() => {
    const base = themeMode === 'dark' ? DarkTheme : DefaultTheme;

    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.primary,
        background: theme.background,
        card: theme.surface,
        text: theme.text,
        border: theme.border,
        notification: theme.danger,
      },
    };
  }, [themeMode, theme]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.background).catch(() => {});
  }, [theme.background]);

  return <ThemeProvider value={navigationTheme}>{children}</ThemeProvider>;
}
