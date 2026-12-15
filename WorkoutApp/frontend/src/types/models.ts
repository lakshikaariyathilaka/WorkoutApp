export type ThemeMode = 'light' | 'dark';

export interface Movement {
  _id: string;
  type: string;
  weightKg: number;
  sets: number;
  reps: number;
}

export type MovementInput = Omit<Movement, '_id'>;

export interface Workout {
  _id: string;
  userId: string;
  /** Calendar date in YYYY-MM-DD format. */
  date: string;
  name: string;
  movements: Movement[];
}

export type WorkoutInput = Pick<Workout, 'date' | 'name'>;
