import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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
  addMovement,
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

export default function NewMovementScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t, translateMovementType } = useTranslation();

  const params = useLocalSearchParams<{
    workoutName?: string;
    workoutDate?: string;
    workoutId?: string;
    returnTo?: string;
    movementType?: string;
    weightKg?: string;
    sets?: string;
    reps?: string;
  }>();

  const [movementType, setMovementType] = useState(
    params.movementType ?? 'Bench Press'
  );
  const [weight, setWeight] = useState(params.weightKg ?? '0');
  const [sets, setSets] = useState(params.sets ?? '0');
  const [reps, setReps] = useState(params.reps ?? '0');

  const [movementTypes, setMovementTypes] = useState<string[]>(
    DEFAULT_MOVEMENT_TYPES
  );

  const [showTypes, setShowTypes] = useState(false);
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
        // Keep the default movement types if the API is unavailable.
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

  // Save movement to PostgreSQL through the backend API.
  async function saveMovement() {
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

    if (!params.workoutId) {
      showMessage(
        t('movement.workoutNotFoundTitle'),
        t('movement.workoutNotFoundMessage')
      );
      return;
    }

    if (isSaving) {
      return;
    }

    try {
      setIsSaving(true);

      await addMovement(params.workoutId, movement);

      // Return to the workout (popping back to it if it is already open).
      if (params.returnTo === 'edit-workout') {
        router.dismissTo({
          pathname: '/(tabs)/home/edit-workout',
          params: {
            workoutId: params.workoutId,
            name: params.workoutName ?? '',
            date: params.workoutDate ?? '',
          },
        });
      } else {
        router.dismissTo('/(tabs)/home');
      }
    } catch (error) {
      showMessage(
        t('movement.saveFailed'),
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
        {t('movement.newTitle')}
      </Text>

      <ScrollView
        style={formStyles.body}
        keyboardShouldPersistTaps="handled"
      >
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

        <Pressable
          style={[formStyles.addTypeButton, { backgroundColor: theme.primary }]}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/home/new-type',
              params: {
                workoutName: params.workoutName ?? '',
                workoutDate: params.workoutDate ?? '',
                workoutId: params.workoutId ?? '',
                returnTo: params.returnTo ?? '',
              },
            })
          }
          disabled={isSaving}
        >
          <Text style={[formStyles.buttonText, { color: theme.onPrimary }]}>{t('movement.addType')}</Text>
          <Ionicons name="add" size={23} color={theme.onPrimary} />
        </Pressable>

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
          onPress={saveMovement}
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
