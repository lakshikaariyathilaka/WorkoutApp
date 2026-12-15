import { prisma } from "./prisma";

// Users are managed by the course's shared authentication API (MAD Authentication API).
// The app logs in there directly; this backend only checks the access token the app sends.
// Docs: https://fip-86-50-230-178.kaj.poutavm.fi/docs
const DEFAULT_AUTH_API_URL = "https://fip-86-50-230-178.kaj.poutavm.fi";

// How long a checked token is trusted without asking the auth API again.
// Keeps workout requests fast while a deleted user is locked out within a minute.
const CACHE_MS = 60 * 1000;

export function getAuthApiConfig() {
  const projectKey = process.env.AUTH_PROJECT_KEY;

  if (!projectKey) {
    throw new Error("AUTH_PROJECT_KEY is missing from the environment");
  }

  return {
    url: (process.env.AUTH_API_URL || DEFAULT_AUTH_API_URL).replace(/\/+$/, ""),
    projectKey,
  };
}

/** Why a token was not accepted. `code` is passed on to the app. */
export class AuthCheckError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "AuthCheckError";
  }
}

const cache = new Map<string, { userId: string; expiresAt: number }>();

function pruneCache(now: number) {
  for (const [token, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(token);
  }
}

// Return the user ID of a valid access token, or throw AuthCheckError.
export async function getUserIdForToken(token: string): Promise<string> {
  const now = Date.now();
  const cached = cache.get(token);

  if (cached && cached.expiresAt > now) return cached.userId;

  const { url, projectKey } = getAuthApiConfig();

  let response: Response;

  try {
    response = await fetch(`${url}/v1/users/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "X-Project-Key": projectKey,
      },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Auth API unreachable:", error);
    throw new AuthCheckError(503, "AUTH_UNAVAILABLE", "Login service is unreachable.");
  }

  const data = (await response.json().catch(() => null)) as
    | { id?: unknown; error?: { code?: unknown } }
    | null;

  if (response.ok && typeof data?.id === "string") {
    const userId = data.id;

    // Workouts reference the user, so make sure a row exists for them.
    await prisma.user.upsert({
      where: { id: userId },
      create: { id: userId },
      update: {},
    });

    pruneCache(now);
    cache.set(token, { userId, expiresAt: now + CACHE_MS });
    return userId;
  }

  const code = typeof data?.error?.code === "string" ? data.error.code : "UNKNOWN";

  // A wrong project key is a problem in this backend's .env, not the user's session.
  if (code === "INVALID_PROJECT_KEY") {
    console.error("Auth API rejected AUTH_PROJECT_KEY. Check backend/.env.");
    throw new AuthCheckError(500, code, "Login service is misconfigured.");
  }

  if (response.status === 401) {
    // TOKEN_EXPIRED tells the app to refresh its token and retry.
    throw new AuthCheckError(401, code, "Your session has expired. Please log in again.");
  }

  console.error(`Auth API returned ${response.status} (${code})`);
  throw new AuthCheckError(503, "AUTH_UNAVAILABLE", "Login service is unavailable.");
}
