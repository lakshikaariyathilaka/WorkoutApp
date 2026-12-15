import type { MovementInput } from '@/types/models';

export const DEFAULT_MOVEMENT_TYPES = [
  'Bench Press',
  'Squat',
  'Deadlift',
  'Shoulder Press',
];

// Date -> "YYYY-MM-DD" (the stored/API format) in local time, avoiding UTC shifts.
// For showing dates to the user, use formatDate from useTranslation() instead.
export function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Parse a YYYY-MM-DD string into a local Date, falling back to today.
export function parseDate(value: string) {
  const date = new Date(`${value}T12:00:00`);

  return Number.isNaN(date.getTime()) ? new Date() : date;
}

// Combine default and saved movement types, removing case-insensitive duplicates.
export function mergeMovementTypes(...lists: string[][]) {
  const seen = new Set<string>();

  return lists.flat().filter((type) => {
    const key = type.toLowerCase();

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

// Validate the text fields of the movement form and convert them to numbers.
export function parseMovementForm(form: {
  type: string;
  weight: string;
  sets: string;
  reps: string;
}): MovementInput | null {
  const type = form.type.trim();

  if (!type || !form.weight.trim() || !form.sets.trim() || !form.reps.trim()) {
    return null;
  }

  const weightKg = Number(form.weight.replace(',', '.'));
  const sets = Number(form.sets);
  const reps = Number(form.reps);

  if (
    !Number.isFinite(weightKg) ||
    !Number.isInteger(sets) ||
    !Number.isInteger(reps) ||
    weightKg < 0 ||
    sets < 0 ||
    reps < 0
  ) {
    return null;
  }

  return { type, weightKg, sets, reps };
}
