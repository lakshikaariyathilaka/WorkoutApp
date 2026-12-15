import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';

// Extra TextInput props (keyboardType, autoComplete, ...) are passed through.
type CustomInputProps = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  isPassword?: boolean;
};

export default function CustomInput({
  label,
  value,
  onChangeText,
  isPassword = false,
  ...inputProps
}: CustomInputProps) {
  const { t } = useTranslation();
  const { theme } = useAppTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={isPassword}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={t('auth.enterField', { field: label.toLowerCase() })}
        placeholderTextColor={theme.muted}
        {...inputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16, width: '100%' },
  label: { fontSize: 14, fontWeight: 'bold', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12 },
});
