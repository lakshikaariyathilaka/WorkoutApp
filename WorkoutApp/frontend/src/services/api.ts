import type {
  Workout,
  WorkoutInput,
  Movement,
  MovementInput,
} from "@/types/models";
import { router } from "expo-router";

import { clearSession, getStoredToken, refreshSession } from "./auth";
import { API_BASE_URL } from "./config";
import { ApiError } from "./errors";

type ResponseBody = { code?: unknown; message?: unknown } | string | null;

async function send(
  endpoint: string,
  options: RequestInit,
  token: string | null
): Promise<{ response: Response; data: ResponseBody }> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let data: ResponseBody = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  return { response, data };
}

function field(data: ResponseBody, name: "code" | "message") {
  return typeof data === "object" && data !== null && typeof data[name] === "string"
    ? data[name]
    : undefined;
}

// Session can't be used anymore: forget it and go back to login.
async function endSession(): Promise<never> {
  await clearSession();
  router.replace("/(auth)/login");
  throw new ApiError(401, "Your session has expired.", "UNAUTHORIZED");
}

// Shared HTTP request handler
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let { response, data } = await send(endpoint, options, await getStoredToken());

  // Access tokens last 15 minutes: get a new one and retry once.
  if (response.status === 401 && field(data, "code") === "TOKEN_EXPIRED") {
    let token: string;

    try {
      token = await refreshSession();
    } catch (error) {
      // A dead refresh token clears the session; other errors (offline, 5xx) are passed on.
      if (error instanceof ApiError && error.status === 401) await endSession();
      throw error;
    }

    ({ response, data } = await send(endpoint, options, token));
  }

  // Token missing, invalid or the user was deleted.
  if (response.status === 401) await endSession();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      field(data, "message") ?? `Request failed with status ${response.status}`,
      field(data, "code")
    );
  }

  return data as T;
}

// --------------------------------------------------
// WORKOUTS
// --------------------------------------------------

// GET: Retrieve all workouts
export function getWorkouts(): Promise<Workout[]> {
  return apiRequest<Workout[]>("/workouts");
}

// GET: Retrieve one workout
export function getWorkoutById(
  workoutId: string
): Promise<Workout> {
  return apiRequest<Workout>(
    `/workouts/${encodeURIComponent(workoutId)}`
  );
}

// POST: Create a workout
export function createWorkout(
  workout: WorkoutInput
): Promise<Workout> {
  return apiRequest<Workout>("/workouts", {
    method: "POST",
    body: JSON.stringify(workout),
  });
}

// PUT: Update a workout
export function updateWorkout(
  workoutId: string,
  workout: Partial<WorkoutInput>
): Promise<Workout> {
  return apiRequest<Workout>(
    `/workouts/${encodeURIComponent(workoutId)}`,
    {
      method: "PUT",
      body: JSON.stringify(workout),
    }
  );
}

// DELETE: Delete a workout
export function deleteWorkout(
  workoutId: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/workouts/${encodeURIComponent(workoutId)}`,
    {
      method: "DELETE",
    }
  );
}

// --------------------------------------------------
// MOVEMENTS
// --------------------------------------------------

// POST: Add a movement to a workout
export function addMovement(
  workoutId: string,
  movement: MovementInput
): Promise<Movement> {
  return apiRequest<Movement>(
    `/workouts/${encodeURIComponent(workoutId)}/movements`,
    {
      method: "POST",
      body: JSON.stringify(movement),
    }
  );
}

// PUT: Update a movement
export function updateMovement(
  workoutId: string,
  movementId: string,
  movement: MovementInput
): Promise<Movement> {
  return apiRequest<Movement>(
    `/workouts/${encodeURIComponent(workoutId)}/movements/${encodeURIComponent(movementId)}`,
    {
      method: "PUT",
      body: JSON.stringify(movement),
    }
  );
}

// DELETE: Delete a movement
export function deleteMovement(
  workoutId: string,
  movementId: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/workouts/${encodeURIComponent(workoutId)}/movements/${encodeURIComponent(movementId)}`,
    {
      method: "DELETE",
    }
  );
}

// --------------------------------------------------
// MOVEMENT TYPES
// --------------------------------------------------

// GET: Retrieve saved movement types
export function getMovementTypes(): Promise<{ name: string }[]> {
  return apiRequest<{ name: string }[]>(
    "/workouts/movement-types"
  );
}

// POST: Create or retrieve an existing movement type
export function createMovementType(
  name: string
): Promise<{ name: string }> {
  return apiRequest<{ name: string }>(
    "/workouts/movement-types",
    {
      method: "POST",
      body: JSON.stringify({ name }),
    }
  );
}
