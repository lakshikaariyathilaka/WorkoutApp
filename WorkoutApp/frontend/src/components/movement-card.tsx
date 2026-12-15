import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import type { Movement } from '@/types/models';

type Props = {
  movement: Movement;
  onPress: () => void;
};

export default function MovementCard({ movement, onPress }: Props) {
  const { theme } = useAppTheme();
  const { t, translateMovementType } = useTranslation();

  return (
    <Pressable
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.info}>
        <Text style={[styles.movementName, { color: theme.text }]}>
          {translateMovementType(movement.type)}
        </Text>

        <Text style={[styles.movementDetails, { color: theme.muted }]}>
          {t('movementCard.details', {
            weight: movement.weightKg,
            sets: movement.sets,
            reps: movement.reps,
          })}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={22}
        color={theme.muted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
  },
  movementName: {
    fontSize: 15,
    fontWeight: '700',
  },
  movementDetails: {
    fontSize: 12,
    marginTop: 5,
  },
});
