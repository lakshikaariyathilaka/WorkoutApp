import { Pressable, StyleSheet, Text } from 'react-native';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import type { Workout } from '@/types/models';

type Props = {
  workout: Workout;
  onPress: () => void;
};

export default function WorkoutCard({ workout, onPress }: Props) {
  const { theme } = useAppTheme();
  const { t, formatDate } = useTranslation();

  return (
    <Pressable
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
      onPress={onPress}
    >
      <Text style={[styles.cardTitle, { color: theme.text }]}>
        {workout.name}
      </Text>

      <Text style={[styles.meta, { color: theme.muted }]}>
        {t('workoutCard.movements', {
          date: formatDate(workout.date),
          count: workout.movements.length,
        })}
      </Text>

      <Text style={[styles.editHint, { color: theme.muted }]}>
        {t('workoutCard.tapToEdit')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  meta: {
    marginTop: 5,
    fontSize: 13,
  },
  editHint: {
    marginTop: 8,
    fontSize: 12,
  },
});
