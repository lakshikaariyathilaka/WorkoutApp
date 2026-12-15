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
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import DateField from '@/components/date-field';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { createWorkout } from '@/services/api';
import { toISODate } from '@/utils/workout';
import { getErrorMessage } from '@/services/errors';
import { formStyles } from '@/theme/form-styles';
import { showMessage } from '@/utils/alert';

export default function NewWorkoutScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const [workoutName, setWorkoutName] = useState('');
  const [date, setDate] = useState(toISODate(new Date()));
  const [isSaving, setIsSaving] = useState(false);

  // Save the workout to PostgreSQL through the backend API.
  async function confirmWorkout() {
    const name = workoutName.trim();

    if (!name) {
      showMessage(
        t('workout.missingInfo'),
        t('workout.enterName')
      );
      return;
    }

    if (isSaving) {
      return;
    }

    try {
      setIsSaving(true);

      // Create workout in the database.
      const workout = await createWorkout({
        name,
        date,
      });

      // Navigate to New Movement using the actual database ID.
      router.replace({
        pathname: '/(tabs)/home/new-movement',
        params: {
          workoutName: name,
          workoutDate: date,
          workoutId: workout._id,
          returnTo: 'edit-workout',
        },
      });
    } catch (error) {
      showMessage(
        t('workout.createFailed'),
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
        {t('workout.newTitle')}
      </Text>

      <View style={formStyles.body}>
        {/* Date */}
        <Text style={[formStyles.label, { color: theme.text }]}>
          {t('workout.date')}
        </Text>

        <DateField value={date} onChange={setDate} disabled={isSaving} />

        {/* Workout name */}
        <Text style={[formStyles.label, formStyles.nameLabel, { color: theme.text }]}>
          {t('workout.name')}
        </Text>

        <TextInput
          value={workoutName}
          onChangeText={setWorkoutName}
          placeholder={t('workout.namePlaceholder')}
          placeholderTextColor={theme.muted}
          editable={!isSaving}
          style={[
            formStyles.input,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.text,
            },
          ]}
        />
      </View>

      {/* Bottom buttons */}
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
          onPress={confirmWorkout}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel={t('workout.confirmNew')}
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
