import "dotenv/config";
import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import { getAuthApiConfig } from "./lib/auth-api";
import { prisma } from "./lib/prisma";
import workoutRouter from "./routes/workouts";

// Fail fast at startup instead of on the first request.
getAuthApiConfig();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/workouts", workoutRouter);

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "ok",
      message: "Backend and database are connected",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

// Unknown routes
app.use((_req, res) => {
  res.status(404).json({ message: "Not found." });
});

// Malformed JSON bodies and any other unhandled errors
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError) {
    res.status(400).json({ message: "Invalid JSON in request body." });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
};

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

async function shutdown() {
  console.log("Shutting down backend...");
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
