import type { Movement, Workout } from '@/types/models';

export type ProgressPoint = {
  workoutId: string;
  workoutName: string;
  /** Calendar date in YYYY-MM-DD format. */
  date: string;
  /** Total volume in kg (weight × sets × reps). */
  value: number;
};

// Volume of one movement: weight × sets × reps.
export function movementVolume(movement: Movement) {
  return movement.weightKg * movement.sets * movement.reps;
}

// One point per workout, oldest first. When a movement type is given, only
// workouts containing that movement are included and only its volume counts.
export function getProgressPoints(
  workouts: Workout[],
  movementType?: string
): ProgressPoint[] {
  const typeKey = movementType?.toLowerCase();

  return workouts
    .map((workout) => {
      const movements = typeKey
        ? workout.movements.filter((m) => m.type.toLowerCase() === typeKey)
        : workout.movements;

      return {
        workoutId: workout._id,
        workoutName: workout.name,
        date: workout.date,
        value: movements.reduce((sum, m) => sum + movementVolume(m), 0),
        hasMovements: movements.length > 0,
      };
    })
    .filter((point) => point.hasMovements)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || Number(a.workoutId) - Number(b.workoutId)
    )
    .map(({ hasMovements: _hasMovements, ...point }) => point);
}

// Movement types that appear in the user's workouts, sorted A–Z.
export function getLoggedMovementTypes(workouts: Workout[]) {
  const types = new Map<string, string>();

  for (const workout of workouts) {
    for (const movement of workout.movements) {
      const key = movement.type.toLowerCase();
      if (!types.has(key)) types.set(key, movement.type);
    }
  }

  return [...types.values()].sort((a, b) => a.localeCompare(b));
}

// Short number for chart labels: 950, 1.2k, 12k.
export function formatVolume(value: number) {
  if (value >= 10000) return `${Math.round(value / 1000)}k`;
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;

  return String(Math.round(value));
}
