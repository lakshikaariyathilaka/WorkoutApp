import {
  StyleSheet,
  Text,
  TouchableOpacity,
  type TouchableOpacityProps,
} from 'react-native';

import { useAppTheme } from '@/context/theme-context';

type CustomButtonProps = {
  title: string;
  onPress: NonNullable<TouchableOpacityProps['onPress']>;
  type?: 'primary' | 'danger';
  disabled?: boolean;
};

export default function CustomButton({
  title,
  onPress,
  type = 'primary',
  disabled = false,
}: CustomButtonProps) {
  const { theme } = useAppTheme();
  const isDanger = type === 'danger';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isDanger
          ? {
              backgroundColor: theme.dangerSoft,
              borderColor: theme.danger,
              borderWidth: 1,
            }
          : { backgroundColor: theme.primary },
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text
        style={[
          styles.text,
          { color: isDanger ? theme.danger : theme.onPrimary },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    width: '100%',
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.6,
  },
});
