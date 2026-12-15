import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/app-logo';
import CustomButton from '@/components/CustomButton';
import CustomInput from '@/components/CustomInput';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { register } from '@/services/auth';
import { getErrorMessage } from '@/services/errors';
import { showMessage } from '@/utils/alert';

export default function RegisterScreen() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const { theme } = useAppTheme();

  const handleRegister = async () => {
    if (!displayName.trim() || !email.trim() || !password || !confirmPassword) {
      showMessage(t('common.error'), t('auth.fillAllFields'));
      return;
    }

    if (password !== confirmPassword) {
      showMessage(t('common.error'), t('auth.passwordsDoNotMatch'));
      return;
    }

    if (password.length < 8 || password.length > 128) {
      showMessage(t('common.error'), t('auth.passwordLength'));
      return;
    }

    try {
      setLoading(true);
      await register(email.trim(), password, displayName.trim());
      showMessage(t('common.success'), t('auth.accountCreated'));
      router.replace('/(tabs)/home');
    } catch (error) {
      showMessage(
        t('auth.registrationFailed'),
        getErrorMessage(error, t, {
          VALIDATION_ERROR: 'auth.invalidEmail',
          EMAIL_TAKEN: 'auth.emailTaken',
          PROJECT_USER_LIMIT: 'auth.userLimitReached',
        })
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
        <AppLogo width={96} color={theme.primary} style={styles.logo} />
        <Text style={[styles.title, { color: theme.text }]}>{t('auth.registerTitle')}</Text>

        <View style={styles.form}>
          <CustomInput
            label={t('auth.displayName')}
            value={displayName}
            onChangeText={setDisplayName}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            maxLength={100}
          />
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
          <CustomInput
            label={t('auth.confirmPassword')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            isPassword
          />
        </View>

        <View style={styles.buttonContainer}>
          <CustomButton
            title={t('auth.loginInstead')}
            onPress={() => router.back()}
          />
          <CustomButton
            title={loading ? t('auth.creatingAccount') : t('auth.createAccount')}
            disabled={loading}
            onPress={handleRegister}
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
