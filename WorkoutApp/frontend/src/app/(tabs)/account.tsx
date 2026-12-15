import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CustomButton from '@/components/CustomButton';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { getStoredUser, logout, type AuthUser } from '@/services/auth';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    getStoredUser().then(setUser).catch(() => setUser(null));
  }, []);

  async function handleLogout() {
    await logout();
    router.replace('/(auth)/login');
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top + 40 },
      ]}
    >
      <Text style={[styles.title, { color: theme.text }]}>{t('account.title')}</Text>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.label, { color: theme.muted }]}>{t('account.loggedInAs')}</Text>
        <Text style={[styles.email, { color: theme.text }]}>
          {user?.displayName ?? '–'}
        </Text>
        {user?.email ? (
          <Text style={[styles.label, { color: theme.muted }]}>{user.email}</Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        <CustomButton title={t('account.logout')} type="danger" onPress={handleLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 30,
    marginBottom: 40,
  },
  card: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  label: {
    fontSize: 13,
  },
  email: {
    fontSize: 17,
    fontWeight: '600',
  },
  actions: {
    width: '100%',
    marginTop: 24,
  },
});
