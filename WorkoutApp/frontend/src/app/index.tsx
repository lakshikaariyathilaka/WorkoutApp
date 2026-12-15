import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';

import CustomButton from '@/components/CustomButton';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { hasStoredSession, logout } from '@/services/auth';
import {
  authenticate,
  getBiometricKind,
  isBiometricAvailable,
  isBiometricUnlockEnabled,
  type BiometricKind,
} from '@/services/biometrics';

type Destination = 'loading' | 'login' | 'home' | 'locked';

// Entry point: go straight to the app if a session is saved, otherwise log in.
// When biometric unlock is on, the user must verify before entering the app.
// An expired token is handled by the API client, which redirects back to login.
export default function Index() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [destination, setDestination] = useState<Destination>('loading');
  const [biometricKind, setBiometricKind] = useState<BiometricKind>('other');

  const unlock = useCallback(async () => {
    const verified = await authenticate({
      promptMessage: t('biometrics.unlockPrompt'),
      cancelLabel: t('common.cancel'),
    });

    if (verified) setDestination('home');
  }, [t]);

  useEffect(() => {
    let isActive = true;

    async function decide() {
      const hasSession = await hasStoredSession().catch(() => false);

      if (!hasSession) return 'login';

      // Only lock if the user turned it on and the device can still verify.
      const locked =
        (await isBiometricUnlockEnabled()) && (await isBiometricAvailable());

      if (!locked) return 'home';

      setBiometricKind(await getBiometricKind());
      return 'locked';
    }

    decide().then((next) => {
      if (!isActive) return;
      setDestination(next);
      if (next === 'locked') unlock();
    });

    return () => {
      isActive = false;
    };
    // Run once on startup; `unlock` only changes when the language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogout() {
    await logout();
    setDestination('login');
  }

  if (destination === 'login') return <Redirect href="/(auth)/login" />;
  if (destination === 'home') return <Redirect href="/(tabs)/home" />;

  if (destination === 'loading') {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.text} />
      </View>
    );
  }

  return (
    <View style={[styles.center, styles.locked, { backgroundColor: theme.background }]}>
      <Ionicons
        name={biometricKind === 'face' ? 'scan-outline' : 'finger-print'}
        size={64}
        color={theme.text}
      />
      <Text style={[styles.title, { color: theme.text }]}>
        {t('biometrics.lockedTitle')}
      </Text>
      <Text style={[styles.message, { color: theme.muted }]}>
        {t('biometrics.lockedMessage', {
          method: t(`biometrics.method.${biometricKind}`),
        })}
      </Text>

      <View style={styles.actions}>
        <CustomButton title={t('biometrics.unlock')} onPress={unlock} />
      </View>

      <Pressable onPress={handleLogout} accessibilityRole="button">
        <Text style={[styles.link, { color: theme.muted }]}>
          {t('biometrics.logoutInstead')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locked: {
    paddingHorizontal: 32,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    marginTop: 16,
  },
  link: {
    fontSize: 14,
    fontWeight: '600',
    paddingVertical: 8,
  },
});
