import { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import DateField from '@/components/date-field';
import MovementCard from '@/components/movement-card';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { deleteWorkout, getWorkoutById, updateWorkout } from '@/services/api';
import type { Movement } from '@/types/models';
import { toISODate } from '@/utils/workout';
import { getErrorMessage } from '@/services/errors';
import { formStyles } from '@/theme/form-styles';
import { showMessage } from '@/utils/alert';

export default function EditWorkoutScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const params = useLocalSearchParams<{
    workoutId?: string;
    name?: string;
    date?: string;
  }>();

  const [name, setName] = useState(params.name ?? '');
  const [date, setDate] = useState(params.date ?? toISODate(new Date()));
  const [movements, setMovements] = useState<Movement[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Load the selected workout directly from PostgreSQL.
  // Refresh whenever this screen becomes active again.
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadWorkout() {
        if (!params.workoutId) {
          showMessage(t('common.error'), t('workout.idMissing'));
          return;
        }

        try {
          const workout = await getWorkoutById(params.workoutId);

          if (!isActive) return;

          setName(workout.name);
          setDate(workout.date);
          setMovements(workout.movements ?? []);
        } catch (error) {
          if (!isActive) return;

          showMessage(
            t('workout.loadFailed'),
            getErrorMessage(error, t)
          );
        }
      }

      loadWorkout();

      return () => {
        isActive = false;
      };
    }, [params.workoutId, t])
  );

  // Open the selected movement for editing.
  function openMovement(movement: Movement) {
    router.push({
      pathname: '/(tabs)/home/edit-movement',
      params: {
        movementId: movement._id,
        movementType: movement.type,
        weightKg: String(movement.weightKg),
        sets: String(movement.sets),
        reps: String(movement.reps),
        workoutId: params.workoutId ?? '',
      },
    });
  }

  // Save workout changes to PostgreSQL.
  // Delete the workout and all its movements, then return to Home.
  async function handleDeleteWorkout() {
    if (!params.workoutId || isSaving) return;

    try {
      setIsSaving(true);
      await deleteWorkout(params.workoutId);
      router.dismissTo('/(tabs)/home');
    } catch (error) {
      showMessage(
        t('workout.deleteFailed'),
        getErrorMessage(error, t)
      );
    } finally {
      setIsSaving(false);
    }
  }

  function confirmDeleteWorkout() {
    const message = t('workout.deleteConfirmMessage');

    // Alert buttons are not supported on web.
    if (Platform.OS === 'web') {
      if (window.confirm(message)) handleDeleteWorkout();
      return;
    }

    Alert.alert(t('workout.deleteConfirmTitle'), message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: handleDeleteWorkout },
    ]);
  }

  async function saveChanges() {
    if (!name.trim() || !date.trim()) {
      showMessage(
        t('workout.missingInfo'),
        t('workout.enterNameAndDate')
      );
      return;
    }

    if (!params.workoutId) {
      showMessage(t('common.error'), t('workout.idMissing'));
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      await updateWorkout(params.workoutId, {
        name: name.trim(),
        date: date.trim(),
      });

      router.back();
    } catch (error) {
      showMessage(
        t('workout.updateFailed'),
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
        {t('workout.editTitle')}
      </Text>

      <ScrollView
        style={formStyles.body}
        contentContainerStyle={styles.formContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[formStyles.label, { color: theme.text }]}>
          {t('workout.date')}
        </Text>

        <DateField value={date} onChange={setDate} disabled={isSaving} />

        <Text style={[formStyles.label, formStyles.nameLabel, { color: theme.text }]}>
          {t('workout.name')}
        </Text>

        <TextInput
          value={name}
          onChangeText={setName}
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

        <View style={styles.movementHeading}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {t('workout.movements')}
          </Text>

          <Text style={[styles.movementCount, { color: theme.muted }]}>
            {t('workout.movementCount', { count: movements.length })}
          </Text>
        </View>

        {movements.map((movement) => (
          <MovementCard
            key={movement._id}
            movement={movement}
            onPress={() => openMovement(movement)}
          />
        ))}

        {movements.length === 0 && (
          <Text style={[styles.emptyText, { color: theme.muted }]}>
            {t('workout.noMovements')}
          </Text>
        )}

        <Pressable
          style={[styles.addMovementButton, { backgroundColor: theme.primary }]}
          disabled={isSaving}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/home/new-movement',
              params: {
                workoutName: name,
                workoutDate: date,
                workoutId: params.workoutId ?? '',
                returnTo: 'edit-workout',
              },
            })
          }
        >
          <Ionicons name="add" size={20} color={theme.onPrimary} />
          <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>{t('workout.addMovement')}</Text>
        </Pressable>

        <Pressable
          style={[
            styles.deleteButton,
            { borderColor: theme.danger, opacity: isSaving ? 0.5 : 1 },
          ]}
          onPress={confirmDeleteWorkout}
          disabled={isSaving}
          accessibilityRole="button"
        >
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
          <Text style={[formStyles.buttonText, { color: theme.danger }]}>
            {t('workout.delete')}
          </Text>
        </Pressable>
      </ScrollView>

      <View style={formStyles.footer}>
        <Pressable
          style={[formStyles.actionButton, { backgroundColor: theme.danger }]}
          onPress={() => router.back()}
          disabled={isSaving}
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
          onPress={saveChanges}
          disabled={isSaving}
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

const styles = StyleSheet.create({
  formContent: {
    paddingBottom: 20,
  },
  movementHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  movementCount: {
    fontSize: 12,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: 20,
  },
  deleteButton: {
    height: 42,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addMovementButton: {
    height: 42,
    borderRadius: 8,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
