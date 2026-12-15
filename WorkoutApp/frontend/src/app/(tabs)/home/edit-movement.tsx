import { useEffect, useState } from 'react';
import {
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
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import {
  updateMovement,
  deleteMovement,
  getMovementTypes,
} from '@/services/api';
import {
  DEFAULT_MOVEMENT_TYPES,
  mergeMovementTypes,
  parseMovementForm,
} from '@/utils/workout';
import { getErrorMessage } from '@/services/errors';
import { formStyles } from '@/theme/form-styles';
import { showMessage } from '@/utils/alert';

export default function EditMovementScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t, translateMovementType } = useTranslation();

  const params = useLocalSearchParams<{
    movementId?: string;
    movementType?: string;
    weightKg?: string;
    sets?: string;
    reps?: string;
    workoutId?: string;
  }>();

  const [movementType, setMovementType] = useState(
    params.movementType ?? 'Bench Press'
  );
  const [weight, setWeight] = useState(params.weightKg ?? '0');
  const [sets, setSets] = useState(params.sets ?? '0');
  const [reps, setReps] = useState(params.reps ?? '0');

  const [movementTypes, setMovementTypes] = useState<string[]>([
    ...DEFAULT_MOVEMENT_TYPES,
  ]);

  const [showTypes, setShowTypes] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load saved movement types from the backend.
  useEffect(() => {
    let isMounted = true;

    async function loadMovementTypes() {
      try {
        const savedTypes = await getMovementTypes();

        if (!isMounted) return;

        setMovementTypes(
          mergeMovementTypes(
            DEFAULT_MOVEMENT_TYPES,
            savedTypes.map((item) => item.name),
            params.movementType ? [params.movementType] : [],
          )
        );
      } catch (error) {
        console.warn('Could not load movement types:', error);
      }
    }

    loadMovementTypes();

    return () => {
      isMounted = false;
    };
  }, [params.movementType]);

  // When New Type pops back to this screen it passes the new type as a param.
  // Adjust state during render (not in an effect) when that param changes.
  const [lastTypeParam, setLastTypeParam] = useState(params.movementType);

  if (params.movementType !== lastTypeParam) {
    setLastTypeParam(params.movementType);

    if (params.movementType) {
      setMovementType(params.movementType);
    }
  }

  // Save updated movement to PostgreSQL.
  async function saveChanges() {
    const movement = parseMovementForm({
      type: movementType,
      weight,
      sets,
      reps,
    });

    if (!movement) {
      showMessage(
        t('movement.invalidTitle'),
        t('movement.invalidMessage')
      );
      return;
    }

    if (!params.workoutId || !params.movementId) {
      showMessage(
        t('common.error'),
        t('movement.idsMissing')
      );
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      await updateMovement(
        params.workoutId,
        params.movementId,
        movement
      );

      router.back();
    } catch (error) {
      showMessage(
        t('movement.updateFailed'),
        getErrorMessage(error, t)
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Delete movement from PostgreSQL.
  async function handleDeleteMovement() {
    if (!params.workoutId || !params.movementId) {
      showMessage(
        t('common.error'),
        t('movement.idsMissing')
      );
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      await deleteMovement(
        params.workoutId,
        params.movementId
      );

      setShowDeleteConfirmation(false);
      router.back();
    } catch (error) {
      showMessage(
        t('movement.deleteFailed'),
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
          paddingBottom: insets.bottom + 12,
        },
      ]}
    >
      <Text style={[formStyles.title, { color: theme.text }]}>
        {t('movement.editTitle')}
      </Text>

      <ScrollView
        style={formStyles.body}
        keyboardShouldPersistTaps="handled"
      >
        {/* Movement type */}
        <Text style={[formStyles.label, { color: theme.text }]}>
          {t('movement.type')}
        </Text>

        <Pressable
          style={[formStyles.dropdown, { backgroundColor: theme.primary }]}
          onPress={() => setShowTypes(!showTypes)}
          disabled={isSaving}
        >
          <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>
            {translateMovementType(movementType)}
          </Text>
          <Ionicons name="chevron-down" size={20} color={theme.onPrimary} />
        </Pressable>

        {showTypes && (
          <View
            style={[
              formStyles.typeList,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            {movementTypes.map((type) => (
              <Pressable
                key={type}
                style={[formStyles.typeOption, { borderBottomColor: theme.border }]}
                onPress={() => {
                  setMovementType(type);
                  setShowTypes(false);
                }}
                disabled={isSaving}
              >
                <Text style={{ color: theme.text }}>
                  {translateMovementType(type)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Add movement type */}
        <Pressable
          style={[formStyles.addTypeButton, { backgroundColor: theme.primary }]}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/home/new-type',
              params: {
                returnTo: 'edit-movement',
                workoutId: params.workoutId ?? '',
                movementId: params.movementId ?? '',
              },
            })
          }
          disabled={isSaving}
        >
          <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>{t('movement.addType')}</Text>
          <Ionicons name="add" size={23} color={theme.onPrimary} />
        </Pressable>

        {/* Delete movement */}
        <Pressable
          style={[
            styles.deleteButton,
            { backgroundColor: theme.primary, opacity: isSaving ? 0.5 : 1 },
          ]}
          onPress={() => setShowDeleteConfirmation(true)}
          disabled={isSaving}
        >
          <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>{t('movement.delete')}</Text>
        </Pressable>

        {showDeleteConfirmation && (
          <View
            style={[
              styles.confirmation,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={{ color: theme.text, textAlign: 'center' }}>
              {t('movement.deleteConfirm')}
            </Text>

            <View style={styles.confirmationActions}>
              <Pressable
                style={[
                  styles.smallButton,
                  { backgroundColor: theme.danger },
                ]}
                onPress={handleDeleteMovement}
                disabled={isSaving}
              >
                <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>{t('common.delete')}</Text>
              </Pressable>

              <Pressable
                style={[styles.smallButton, { backgroundColor: theme.primary }]}
                onPress={() => setShowDeleteConfirmation(false)}
                disabled={isSaving}
              >
                <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>{t('common.cancel')}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Weight */}
        <Text style={[formStyles.label, formStyles.fieldLabel, { color: theme.text }]}>
          {t('movement.weight')}
        </Text>

        <TextInput
          style={[
            formStyles.input,
            {
              backgroundColor: theme.surface,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="0 kg"
          placeholderTextColor={theme.muted}
          editable={!isSaving}
        />

        {/* Sets */}
        <Text style={[formStyles.label, formStyles.fieldLabel, { color: theme.text }]}>
          {t('movement.sets')}
        </Text>

        <TextInput
          style={[
            formStyles.input,
            {
              backgroundColor: theme.surface,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={sets}
          onChangeText={setSets}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={theme.muted}
          editable={!isSaving}
        />

        {/* Reps */}
        <Text style={[formStyles.label, formStyles.fieldLabel, { color: theme.text }]}>
          {t('movement.reps')}
        </Text>

        <TextInput
          style={[
            formStyles.input,
            {
              backgroundColor: theme.surface,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={reps}
          onChangeText={setReps}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={theme.muted}
          editable={!isSaving}
        />
      </ScrollView>

      {/* Bottom buttons */}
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
  deleteButton: {
    height: 42,
    borderRadius: 22,
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmation: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginTop: 12,
    gap: 12,
  },
  confirmationActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
});
