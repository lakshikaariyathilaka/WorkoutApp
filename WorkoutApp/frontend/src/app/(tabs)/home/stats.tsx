import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Dropdown from '@/components/dropdown';
import ProgressChart from '@/components/progress-chart';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { getWorkouts } from '@/services/api';
import { getErrorMessage } from '@/services/errors';
import type { Workout } from '@/types/models';
import {
  getLoggedMovementTypes,
  getProgressPoints,
} from '@/utils/progress';

// Dropdown value meaning "no movement filter" (its label is translated).
const ALL_MOVEMENTS = '__all__';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t, translateMovementType, locale, formatDate } = useTranslation();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [movementType, setMovementType] = useState(ALL_MOVEMENTS);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      getWorkouts()
        .then((data) => {
          if (!isActive) return;
          setWorkouts(data);
          setError(null);
        })
        .catch((err) => {
          if (!isActive) return;
          setError(err);
        });

      return () => {
        isActive = false;
      };
    }, [])
  );

  const points = getProgressPoints(
    workouts,
    movementType === ALL_MOVEMENTS ? undefined : movementType
  );
  const selected = selectedIndex !== null ? points[selectedIndex] : undefined;

  const first = points[0];
  const latest = points[points.length - 1];
  const best = points.reduce<typeof first | undefined>(
    (top, p) => (!top || p.value > top.value ? p : top),
    undefined
  );
  const change =
    first && latest && first.value > 0
      ? Math.round(((latest.value - first.value) / first.value) * 100)
      : null;

  function selectMovement(value: string) {
    setMovementType(value);
    setSelectedIndex(null);
  }

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.background,
          paddingTop: insets.top + 12,
        },
      ]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel={t('common.goBack')}
        >
          <Ionicons name="chevron-back" size={26} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>{t('progress.title')}</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Dropdown
          label={t('progress.movement')}
          options={[ALL_MOVEMENTS, ...getLoggedMovementTypes(workouts)]}
          selectedValue={movementType}
          onSelect={selectMovement}
          getLabel={(value) =>
            value === ALL_MOVEMENTS
              ? t('progress.allMovements')
              : translateMovementType(value)
          }
          style={styles.dropdown}
        />

        <Text style={[styles.chartTitle, { color: theme.text }]}>
          {t('progress.chartTitle')}
        </Text>
        <Text style={[styles.hint, { color: theme.muted }]}>
          {t('progress.hint')}
        </Text>

        {error !== null ? (
          <Text style={[styles.error, { color: theme.danger }]}>
            {getErrorMessage(error, t)}
          </Text>
        ) : (
          <ProgressChart
            points={points}
            height={260}
            detailed
            selectedIndex={selectedIndex}
            onSelectPoint={setSelectedIndex}
          />
        )}

        {selected && (
          <Pressable
            style={[
              styles.card,
              styles.selectedCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/home/edit-workout',
                params: {
                  workoutId: selected.workoutId,
                  name: selected.workoutName,
                  date: selected.date,
                },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={t('progress.open', { name: selected.workoutName })}
          >
            <View style={styles.selectedInfo}>
              <Text style={[styles.cardLabel, { color: theme.muted }]}>
                {formatDate(selected.date)} · {selected.workoutName}
              </Text>
              <Text style={[styles.cardValue, { color: theme.text }]}>
                {Math.round(selected.value).toLocaleString(locale)} kg
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color={theme.muted} />
          </Pressable>
        )}

        {points.length >= 2 && latest && best && (
          <View style={styles.summary}>
            <SummaryCard
              label={t('progress.latest')}
              value={`${Math.round(latest.value).toLocaleString(locale)} kg`}
            />
            <SummaryCard
              label={t('progress.best')}
              value={`${Math.round(best.value).toLocaleString(locale)} kg`}
            />
            <SummaryCard
              label={t('progress.change')}
              value={change === null ? '–' : `${change > 0 ? '+' : ''}${change}%`}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        styles.summaryCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.cardLabel, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.cardValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  backButton: {
    padding: 4,
    marginRight: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  content: {
    paddingHorizontal: 20,
    alignItems: 'stretch',
  },
  dropdown: {
    width: '100%',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  hint: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  error: {
    textAlign: 'center',
    paddingVertical: 20,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  selectedInfo: {
    flex: 1,
  },
  summary: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  summaryCard: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 12,
  },
  cardValue: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 4,
  },
});
