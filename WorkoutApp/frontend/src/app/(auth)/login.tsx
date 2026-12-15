import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/app-logo';
import CustomButton from '@/components/CustomButton';
import CustomInput from '@/components/CustomInput';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { login } from '@/services/auth';
import { getErrorMessage } from '@/services/errors';
import { showMessage } from '@/utils/alert';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const { theme } = useAppTheme();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      showMessage(t('common.error'), t('auth.enterEmailAndPassword'));
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
      router.replace('/(tabs)/home');
    } catch (error) {
      showMessage(
        t('auth.loginFailed'),
        getErrorMessage(error, t, { INVALID_CREDENTIALS: 'auth.invalidCredentials' })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <AppLogo width={120} color={theme.primary} style={styles.logo} />
        <Text style={[styles.title, { color: theme.text }]}>{t('auth.loginTitle')}</Text>

        <View style={styles.form}>
          <CustomInput
            label={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
          />
          <CustomInput
            label={t('auth.password')}
            value={password}
            onChangeText={setPassword}
            isPassword
          />
        </View>

        <View style={styles.buttonContainer}>
          <CustomButton
            title={t('auth.register')}
            onPress={() => router.push('/(auth)/register')}
          />
          <CustomButton
            title={loading ? t('auth.loggingIn') : t('auth.login')}
            disabled={loading}
            onPress={handleLogin}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24, justifyContent: 'flex-start' },
  logo: { alignSelf: 'center', marginTop: 16 },
  title: {
    fontSize: 28, fontWeight: 'bold',
    textAlign: 'center', marginTop: 12, marginBottom: 32
  },
  form: { flexGrow: 0, width: '100%', gap: 12 },
  buttonContainer: { marginTop: 28, marginBottom: 12, gap: 12, width: '100%' }
});
