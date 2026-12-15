import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { createMovementType } from '@/services/api';
import { getErrorMessage } from '@/services/errors';
import { formStyles } from '@/theme/form-styles';
import { showMessage } from '@/utils/alert';

export default function NewTypeScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const params = useLocalSearchParams<{
    workoutName?: string;
    workoutDate?: string;
    workoutId?: string;
    movementId?: string;
    returnTo?: string;
    movementType?: string;
  }>();

  const [typeName, setTypeName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function saveType() {
    const name = typeName.trim();

    if (!name) {
      showMessage(t('movementType.missingTitle'), t('movementType.missingMessage'));
      return;
    }

    if (name.length > 60) {
      showMessage(
        t('movementType.tooLongTitle'),
        t('movementType.tooLongMessage')
      );
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      // Save the movement type in PostgreSQL.
      await createMovementType(name);

      // Pop back to the screen that opened this one, passing the new type.
      if (params.returnTo === 'edit-movement') {
        router.dismissTo({
          pathname: '/(tabs)/home/edit-movement',
          params: {
            workoutId: params.workoutId ?? '',
            movementId: params.movementId ?? '',
            movementType: name,
          },
        });
      } else {
        router.dismissTo({
          pathname: '/(tabs)/home/new-movement',
          params: {
            workoutName: params.workoutName ?? '',
            workoutDate: params.workoutDate ?? '',
            workoutId: params.workoutId ?? '',
            returnTo: params.returnTo ?? '',
            movementType: name,
          },
        });
      }
    } catch (error) {
      showMessage(
        t('movementType.saveFailed'),
        getErrorMessage(error, t)
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[
        formStyles.screen,
        {
          backgroundColor: theme.surfaceAlt,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 16,
        },
      ]}
    >
      <Text style={[formStyles.title, { color: theme.text }]}>
        {t('movementType.newTitle')}
      </Text>

      <View style={formStyles.body}>
        <Text style={[formStyles.label, { color: theme.text }]}>
          {t('movementType.name')}
        </Text>

        <TextInput
          value={typeName}
          onChangeText={setTypeName}
          placeholder={t('movementType.placeholder')}
          placeholderTextColor={theme.muted}
          style={[
            formStyles.input,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={saveType}
          editable={!isSaving}
          maxLength={60}
        />
      </View>

      <View style={formStyles.footer}>
        <Pressable
          style={[formStyles.actionButton, { backgroundColor: theme.danger }]}
          onPress={() => router.back()}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel={t('common.goBack')}
        >
          <Ionicons name="arrow-undo" size={29} color={theme.onPrimary} />
        </Pressable>

        <Pressable
          style={[
            formStyles.actionButton,
            {
              backgroundColor: theme.success,
              opacity: isSaving ? 0.5 : 1,
            },
          ]}
          onPress={saveType}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel={t('movementType.saveLabel')}
        >
          <Ionicons
            name={isSaving ? 'hourglass-outline' : 'checkmark'}
            size={32}
            color={theme.onPrimary}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
