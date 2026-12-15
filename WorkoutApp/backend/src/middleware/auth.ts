import type { NextFunction, Request, Response } from "express";
import { AuthCheckError, getUserIdForToken } from "../lib/auth-api";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by requireAuth for authenticated requests. */
      userId?: string;
    }
  }
}

// Reject requests without a valid "Authorization: Bearer <accessToken>" header.
// The token comes from the course's auth API and is checked there.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!token) {
    res.status(401).json({
      code: "UNAUTHORIZED",
      message: "Please log in.",
    });
    return;
  }

  try {
    req.userId = await getUserIdForToken(token);
    next();
  } catch (error) {
    if (error instanceof AuthCheckError) {
      res.status(error.status).json({ code: error.code, message: error.message });
      return;
    }

    next(error);
  }
}

// Read the user ID inside a route protected by requireAuth.
export function getUserId(req: Request): string {
  if (!req.userId) {
    throw new Error("getUserId used on a route without requireAuth");
  }

  return req.userId;
}
