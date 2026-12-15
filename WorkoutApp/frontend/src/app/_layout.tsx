import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LanguageProvider } from '@/context/language-context';
import { NavigationThemeProvider } from '@/context/navigation-theme-context';
import { AppThemeProvider, useAppTheme } from '@/context/theme-context';

function ThemedStatusBar() {
  const { themeMode } = useAppTheme();

  // Light text on the dark theme, dark text on the light theme.
  return <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />;
}

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AppThemeProvider>
        <NavigationThemeProvider>
          <ThemedStatusBar />
          <Slot />
        </NavigationThemeProvider>
      </AppThemeProvider>
    </LanguageProvider>
  );
}
