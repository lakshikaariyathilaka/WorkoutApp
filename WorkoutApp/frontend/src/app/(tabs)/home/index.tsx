import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppLogo from '@/components/app-logo';
import ProgressChart from '@/components/progress-chart';
import WorkoutCard from '@/components/workout-card';
import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import { getWorkouts } from '@/services/api';
import { getErrorMessage } from '@/services/errors';
import type { Workout } from '@/types/models';
import { getProgressPoints } from '@/utils/progress';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  // Keep the error object (not text) so it re-translates on language change.
  const [error, setError] = useState<unknown>(null);

  // Reload whenever the screen is focused so new or edited workouts show up.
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

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <AppLogo width={44} color={theme.text} decorative />
        <Text style={[styles.title, { color: theme.text }]}>{t('home.title')}</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <Text style={[styles.section, { color: theme.text }]}>
          {t('home.previousWorkouts')}
        </Text>

        {error !== null && (
          <Text style={[styles.message, { color: theme.danger }]}>
            {getErrorMessage(error, t)}
          </Text>
        )}

        {error === null && workouts.length === 0 && (
          <View style={styles.emptyState}>
            <AppLogo
              width={140}
              color={theme.muted}
              style={styles.emptyLogo}
              decorative
            />
            <Text style={[styles.message, { color: theme.muted }]}>
              {t('home.noWorkouts')}
            </Text>
          </View>
        )}

        {workouts.map((workout) => (
          <WorkoutCard
            key={workout._id}
            workout={workout}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/home/edit-workout',
                params: {
                  workoutId: workout._id,
                  name: workout.name,
                  date: workout.date,
                },
              })
            }
          />
        ))}

        {error === null && workouts.length > 0 && (
          <>
            <View style={styles.progressHeader}>
              <Text style={[styles.section, styles.progressTitle, { color: theme.text }]}>
                {t('home.yourProgress')}
              </Text>
              <Text style={[styles.progressLink, { color: theme.muted }]}>
                {t('home.details')}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push('/(tabs)/home/stats')}
              accessibilityRole="button"
              accessibilityLabel={t('home.openProgress')}
            >
              <ProgressChart points={getProgressPoints(workouts)} height={140} />
            </Pressable>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <Pressable
          style={[styles.addButton, { backgroundColor: theme.accent }]}
          onPress={() => router.push('/(tabs)/home/new-workout')}
          accessibilityRole="button"
          accessibilityLabel={t('home.startWorkout')}
        >
          <Ionicons name="add" size={38} color={theme.onAccent} />
        </Pressable>

        <Text style={[styles.addLabel, { color: theme.text }]}>
          {t('home.startWorkout')}
        </Text>
      </View>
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
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 24,
  },
  emptyLogo: {
    opacity: 0.35,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  section: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 12,
  },
  progressTitle: {
    marginBottom: 8,
  },
  progressLink: {
    fontSize: 13,
    fontWeight: '600',
  },
  message: {
    textAlign: 'center',
    paddingVertical: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  addButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '800',
  },
});
