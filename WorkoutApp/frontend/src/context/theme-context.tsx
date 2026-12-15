import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { colors, type ThemeColors } from '@/theme/colors';
import type { ThemeMode } from '@/types/models';

const STORAGE_KEY = 'themeMode';

type ThemeContextType = {
  themeMode: ThemeMode;
  theme: ThemeColors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Follows the phone's light/dark setting until the user picks a theme in
// Settings; that choice is saved and used from then on.
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [savedMode, setSavedMode] = useState<ThemeMode | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark') setSavedMode(saved);
      })
      .catch(() => {});
  }, []);

  const themeMode: ThemeMode =
    savedMode ?? (systemScheme === 'dark' ? 'dark' : 'light');

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = themeMode === 'light' ? 'dark' : 'light';

    setSavedMode(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, [themeMode]);

  const value = useMemo(
    () => ({ themeMode, theme: colors[themeMode], toggleTheme }),
    [themeMode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }

  return context;
}
