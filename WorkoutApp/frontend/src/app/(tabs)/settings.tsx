import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Dropdown from '@/components/dropdown';
import {
  LANGUAGES,
  useTranslation,
  type Language,
} from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import {
  authenticate,
  getBiometricKind,
  isBiometricAvailable,
  isBiometricUnlockEnabled,
  setBiometricUnlockEnabled,
  type BiometricKind,
} from '@/services/biometrics';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { language, setLanguage, t } = useTranslation();

  const { themeMode, theme, toggleTheme } = useAppTheme();

  const isDarkMode = themeMode === 'dark';

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricKind, setBiometricKind] = useState<BiometricKind>('other');
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  // Check device support and the saved preference once.
  useEffect(() => {
    Promise.all([
      isBiometricAvailable(),
      getBiometricKind(),
      isBiometricUnlockEnabled(),
    ]).then(([available, kind, enabled]) => {
      setBiometricAvailable(available);
      setBiometricKind(kind);
      setBiometricEnabled(available && enabled);
    });
  }, []);

  async function toggleBiometricUnlock(enable: boolean) {
    // Verify before turning it on, so it can't be enabled by someone else.
    if (enable) {
      const verified = await authenticate({
        promptMessage: t('biometrics.enablePrompt'),
        cancelLabel: t('common.cancel'),
      });

      if (!verified) return;
    }

    setBiometricEnabled(enable);
    await setBiometricUnlockEnabled(enable);
  }

  const switchColors = {
    trackColor: { false: theme.border, true: theme.accent },
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top + 40 },
      ]}
    >
      <Text
        style={[
          styles.title,
          { color: theme.text },
        ]}
      >
        {t('settings.title')}
      </Text>

      <Dropdown
        label={t('settings.language')}
        options={LANGUAGES.map((l) => l.code)}
        selectedValue={language}
        onSelect={(code) => setLanguage(code as Language)}
        getLabel={(code) =>
          LANGUAGES.find((l) => l.code === code)?.label ?? code
        }
      />

      <View style={styles.settingRow}>
        <Text
          style={[
            styles.settingText,
            { color: theme.text },
          ]}
        >
          {t('settings.darkMode')}
        </Text>

        <Switch
          value={isDarkMode}
          onValueChange={toggleTheme}
          {...switchColors}
          thumbColor={
            isDarkMode ? theme.onAccent : theme.surface
          }
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingInfo}>
          <Text style={[styles.settingText, { color: theme.text }]}>
            {t('biometrics.setting')}
          </Text>
          <Text style={[styles.settingHint, { color: theme.muted }]}>
            {biometricAvailable
              ? t('biometrics.settingHint', {
                  method: t(`biometrics.method.${biometricKind}`),
                })
              : t('biometrics.notAvailable')}
          </Text>
        </View>

        <Switch
          value={biometricEnabled}
          onValueChange={toggleBiometricUnlock}
          disabled={!biometricAvailable}
          {...switchColors}
          thumbColor={biometricEnabled ? theme.onAccent : theme.surface}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },

  title: {
    fontSize: 30,
    marginBottom: 40,
  },

  settingRow: {
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },

  settingInfo: {
    flex: 1,
    paddingRight: 12,
  },

  settingText: {
    fontSize: 18,
  },

  settingHint: {
    fontSize: 13,
    marginTop: 4,
  },
});
