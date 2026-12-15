import { Router } from "express";
import type { Movement, Workout } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { getUserId, requireAuth } from "../middleware/auth";

const router = Router();

type WorkoutRecord = Workout & { movements: Movement[] };

type MovementValues = {
  type: string;
  weightKg: number;
  sets: number;
  reps: number;
};

const MAX_WORKOUT_NAME_LENGTH = 100;

// Every workout route requires a logged-in user.
router.use(requireAuth);

function parseId(value: string): number | null {
  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseDate(value: unknown): Date | null {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

function serializeMovement(movement: Movement) {
  return {
    _id: String(movement.id),
    type: movement.typeName,
    weightKg: movement.weight,
    sets: movement.sets,
    reps: movement.reps,
  };
}

function serializeWorkout(workout: WorkoutRecord) {
  return {
    _id: String(workout.id),
    userId: workout.userId,
    name: workout.name,
    date: workout.date.toISOString().slice(0, 10),
    movements: [...workout.movements]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map(serializeMovement),
  };
}

// Find a workout only if it belongs to the current user.
function findOwnedWorkout(id: number, userId: string) {
  return prisma.workout.findFirst({
    where: {
      id,
      userId,
    },
  });
}

// Make sure a movement type exists before a movement references it.
function ensureMovementType(name: string) {
  return prisma.movementType.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

function readMovementValues(body: unknown): MovementValues | null {
  if (!body || typeof body !== "object") {
    return null;
  }

  const input = body as Record<string, unknown>;

  if (
    typeof input.type !== "string" ||
    !input.type.trim() ||
    input.weightKg === undefined ||
    input.sets === undefined ||
    input.reps === undefined
  ) {
    return null;
  }

  const weightKg = Number(input.weightKg);
  const sets = Number(input.sets);
  const reps = Number(input.reps);

  if (
    !Number.isFinite(weightKg) ||
    !Number.isInteger(sets) ||
    !Number.isInteger(reps) ||
    weightKg < 0 ||
    sets < 0 ||
    reps < 0 ||
    (typeof input.weightKg === "string" && !input.weightKg.trim()) ||
    (typeof input.sets === "string" && !input.sets.trim()) ||
    (typeof input.reps === "string" && !input.reps.trim())
  ) {
    return null;
  }

  return {
    type: input.type.trim(),
    weightKg,
    sets,
    reps,
  };
}

// --------------------------------------------------
// MOVEMENT TYPES
// --------------------------------------------------

// GET /api/workouts/movement-types
// Retrieve saved movement types.
router.get("/movement-types", async (_req, res) => {
  try {
    const types = await prisma.movementType.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        name: true,
      },
    });

    res.status(200).json(types);
  } catch (error) {
    console.error("Get movement types error:", error);

    res.status(500).json({
      message: "Unable to retrieve movement types.",
    });
  }
});

// POST /api/workouts/movement-types
// Save a custom movement type.
router.post("/movement-types", async (req, res) => {
  try {
    const name = req.body?.name;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 60
    ) {
      res.status(400).json({
        message: "Please enter a movement type between 1 and 60 characters.",
      });
      return;
    }

    const normalizedName = name.trim();

    const movementType = await ensureMovementType(normalizedName);

    res.status(201).json(movementType);
  } catch (error) {
    console.error("Create movement type error:", error);

    res.status(500).json({
      message: "Unable to save movement type.",
    });
  }
});

// --------------------------------------------------
// WORKOUTS
// --------------------------------------------------

// GET /api/workouts
// Retrieve all workouts belonging to the logged-in user.
router.get("/", async (req, res) => {
  try {
    const workouts = await prisma.workout.findMany({
      where: {
        userId: getUserId(req),
      },
      include: {
        movements: true,
      },
      orderBy: [
        { date: "desc" },
        { id: "desc" },
      ],
    });

    res.status(200).json(workouts.map(serializeWorkout));
  } catch (error) {
    console.error("Get workouts error:", error);

    res.status(500).json({
      message: "Unable to retrieve workouts.",
    });
  }
});

// POST /api/workouts
// Create a new workout.
router.post("/", async (req, res) => {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    const name = body?.name;
    const date = parseDate(body?.date);

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > MAX_WORKOUT_NAME_LENGTH ||
      !date
    ) {
      res.status(400).json({
        message: "A valid workout name (max 100 characters) and date are required.",
      });
      return;
    }

    const workout = await prisma.workout.create({
      data: {
        name: name.trim(),
        date,
        userId: getUserId(req),
      },
      include: {
        movements: true,
      },
    });

    res.status(201).json(serializeWorkout(workout));
  } catch (error) {
    console.error("Create workout error:", error);

    res.status(500).json({
      message: "Unable to create workout.",
    });
  }
});

// GET /api/workouts/:id
// Retrieve one workout.
router.get("/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      res.status(400).json({
        message: "Invalid workout ID.",
      });
      return;
    }

    const workout = await prisma.workout.findFirst({
      where: {
        id,
        userId: getUserId(req),
      },
      include: {
        movements: true,
      },
    });

    if (!workout) {
      res.status(404).json({
        message: "Workout not found.",
      });
      return;
    }

    res.status(200).json(serializeWorkout(workout));
  } catch (error) {
    console.error("Get workout error:", error);

    res.status(500).json({
      message: "Unable to retrieve workout.",
    });
  }
});

// PUT /api/workouts/:id
// Update workout name and date.
router.put("/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      res.status(400).json({
        message: "Invalid workout ID.",
      });
      return;
    }

    const existing = await findOwnedWorkout(id, getUserId(req));

    if (!existing) {
      res.status(404).json({
        message: "Workout not found.",
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const data: { name?: string; date?: Date } = {};

    if (body?.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim() ||
        body.name.trim().length > MAX_WORKOUT_NAME_LENGTH
      ) {
        res.status(400).json({
          message: "Invalid workout name.",
        });
        return;
      }

      data.name = body.name.trim();
    }

    if (body?.date !== undefined) {
      const date = parseDate(body.date);

      if (!date) {
        res.status(400).json({
          message: "Invalid workout date.",
        });
        return;
      }

      data.date = date;
    }

    if (Object.keys(data).length === 0) {
      res.status(400).json({
        message: "Provide a workout name or date to update.",
      });
      return;
    }

    const updated = await prisma.workout.update({
      where: {
        id,
      },
      data,
      include: {
        movements: true,
      },
    });

    res.status(200).json(serializeWorkout(updated));
  } catch (error) {
    console.error("Update workout error:", error);

    res.status(500).json({
      message: "Unable to update workout.",
    });
  }
});

// DELETE /api/workouts/:id
// Delete a workout and its associated movements.
router.delete("/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      res.status(400).json({
        message: "Invalid workout ID.",
      });
      return;
    }

    const existing = await findOwnedWorkout(id, getUserId(req));

    if (!existing) {
      res.status(404).json({
        message: "Workout not found.",
      });
      return;
    }

    await prisma.$transaction([
      prisma.movement.deleteMany({
        where: {
          workoutId: id,
        },
      }),
      prisma.workout.delete({
        where: {
          id,
        },
      }),
    ]);

    res.status(200).json({
      message: "Workout deleted successfully.",
    });
  } catch (error) {
    console.error("Delete workout error:", error);

    res.status(500).json({
      message: "Unable to delete workout.",
    });
  }
});

// --------------------------------------------------
// MOVEMENTS
// --------------------------------------------------

// POST /api/workouts/:id/movements
// Add a movement to a workout.
router.post("/:id/movements", async (req, res) => {
  try {
    const workoutId = parseId(req.params.id);
    const values = readMovementValues(req.body);

    if (workoutId === null) {
      res.status(400).json({
        message: "Invalid workout ID.",
      });
      return;
    }

    if (!values) {
      res.status(400).json({
        message: "Valid movement type, weight, sets and reps are required.",
      });
      return;
    }

    const workout = await findOwnedWorkout(workoutId, getUserId(req));

    if (!workout) {
      res.status(404).json({
        message: "Workout not found.",
      });
      return;
    }

    await ensureMovementType(values.type);

    const displayOrder = await prisma.movement.count({
      where: {
        workoutId,
      },
    });

    const movement = await prisma.movement.create({
      data: {
        typeName: values.type,
        weight: values.weightKg,
        sets: values.sets,
        reps: values.reps,
        displayOrder,
        workoutId,
      },
    });

    res.status(201).json(serializeMovement(movement));
  } catch (error) {
    console.error("Add movement error:", error);

    res.status(500).json({
      message: "Unable to add movement.",
    });
  }
});

// PUT /api/workouts/:id/movements/:movementId
// Update a movement.
router.put("/:id/movements/:movementId", async (req, res) => {
  try {
    const workoutId = parseId(req.params.id);
    const movementId = parseId(req.params.movementId);
    const values = readMovementValues(req.body);

    if (workoutId === null || movementId === null) {
      res.status(400).json({
        message: "Invalid workout or movement ID.",
      });
      return;
    }

    if (!values) {
      res.status(400).json({
        message: "Valid movement type, weight, sets and reps are required.",
      });
      return;
    }

    const workout = await findOwnedWorkout(workoutId, getUserId(req));

    if (!workout) {
      res.status(404).json({
        message: "Workout not found.",
      });
      return;
    }

    const existing = await prisma.movement.findFirst({
      where: {
        id: movementId,
        workoutId,
      },
    });

    if (!existing) {
      res.status(404).json({
        message: "Movement not found.",
      });
      return;
    }

    await ensureMovementType(values.type);

    const updated = await prisma.movement.update({
      where: {
        id: movementId,
      },
      data: {
        typeName: values.type,
        weight: values.weightKg,
        sets: values.sets,
        reps: values.reps,
      },
    });

    res.status(200).json(serializeMovement(updated));
  } catch (error) {
    console.error("Update movement error:", error);

    res.status(500).json({
      message: "Unable to update movement.",
    });
  }
});

// DELETE /api/workouts/:id/movements/:movementId
// Delete a movement from a workout.
router.delete("/:id/movements/:movementId", async (req, res) => {
  try {
    const workoutId = parseId(req.params.id);
    const movementId = parseId(req.params.movementId);

    if (workoutId === null || movementId === null) {
      res.status(400).json({
        message: "Invalid workout or movement ID.",
      });
      return;
    }

    const workout = await findOwnedWorkout(workoutId, getUserId(req));

    if (!workout) {
      res.status(404).json({
        message: "Workout not found.",
      });
      return;
    }

    const result = await prisma.movement.deleteMany({
      where: {
        id: movementId,
        workoutId,
      },
    });

    if (result.count === 0) {
      res.status(404).json({
        message: "Movement not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Movement deleted successfully.",
    });
  } catch (error) {
    console.error("Delete movement error:", error);

    res.status(500).json({
      message: "Unable to delete movement.",
    });
  }
});

export default router;
