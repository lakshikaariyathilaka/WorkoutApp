import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { AUTH_API_URL, PROJECT_KEY } from './config';
import { ApiError } from './errors';

// Users, login and tokens are handled by the course's shared auth API.
// Docs: https://fip-86-50-230-178.kaj.poutavm.fi/docs (see the Student Guide there).
//
// Login returns two tokens:
// - accessToken: sent to our backend and the auth API, valid for 15 minutes
// - refreshToken: used to get a new token pair, valid for 30 days and SINGLE USE

const ACCESS_TOKEN_KEY = 'auth_access_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';
// Token from the old self-made login; removed when the session is cleared.
const LEGACY_TOKEN_KEY = 'auth_token';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'user';
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface AuthResponse extends TokenPair {
  user: AuthUser;
}

// Store data using browser storage on web and SecureStore on mobile.
async function saveItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }

  return SecureStore.getItemAsync(key);
}

async function removeItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

// POST to the auth API. Errors look like { error: { code, message } }.
async function authPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${AUTH_API_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Project-Key': PROJECT_KEY,
    },
    body: JSON.stringify(body),
  });

  // Logout answers 204 with no body, and a proxy error page is not JSON.
  const text = await response.text();
  let data: any = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (data?.error?.code === 'INVALID_PROJECT_KEY') {
      console.error('Auth API rejected EXPO_PUBLIC_PROJECT_KEY. Check frontend/.env.');
    }

    throw new ApiError(
      response.status,
      data?.error?.message ?? 'Authentication failed.',
      data?.error?.code
    );
  }

  return data as T;
}

async function saveTokens(tokens: TokenPair): Promise<void> {
  await saveItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  await saveItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

async function saveAuthData(data: AuthResponse): Promise<void> {
  await saveTokens(data);
  await saveItem(USER_KEY, JSON.stringify(data.user));
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const data = await authPost<AuthResponse>('/v1/auth/login', { email, password });
  await saveAuthData(data);
  return data.user;
}

export async function register(
  email: string,
  password: string,
  displayName: string
): Promise<AuthUser> {
  const data = await authPost<AuthResponse>('/v1/auth/signup', {
    email,
    password,
    displayName,
  });
  await saveAuthData(data);
  return data.user;
}

export async function getStoredToken(): Promise<string | null> {
  return getItem(ACCESS_TOKEN_KEY);
}

/** True when a session is saved (it may still need a refresh). */
export async function hasStoredSession(): Promise<boolean> {
  return (await getItem(REFRESH_TOKEN_KEY)) !== null;
}

export async function getStoredUser(): Promise<AuthUser | null> {
  const storedUser = await getItem(USER_KEY);

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    return null;
  }
}

/** Forget the session on this device without contacting the server. */
export async function clearSession(): Promise<void> {
  await removeItem(ACCESS_TOKEN_KEY);
  await removeItem(REFRESH_TOKEN_KEY);
  await removeItem(USER_KEY);
  await removeItem(LEGACY_TOKEN_KEY);
}

// --- Token refresh -----------------------------------------------------------------------
// A refresh token works only once. If two requests refreshed at the same time, the second
// would reuse the old token and the auth API would log the user out on every device.
// So all callers share one refresh that is already running.
let refreshing: Promise<string> | null = null;

/**
 * Get a new access token with the saved refresh token. If the session can't be
 * renewed (refresh token expired, revoked or reused) it is cleared and an
 * ApiError with status 401 is thrown.
 */
export function refreshSession(): Promise<string> {
  if (!refreshing) {
    refreshing = doRefresh().finally(() => {
      refreshing = null;
    });
  }

  return refreshing;
}

async function doRefresh(): Promise<string> {
  const refreshToken = await getItem(REFRESH_TOKEN_KEY);

  if (!refreshToken) {
    await clearSession();
    throw new ApiError(401, 'Not logged in.', 'UNAUTHORIZED');
  }

  try {
    const tokens = await authPost<TokenPair>('/v1/auth/refresh', { refreshToken });
    await saveTokens(tokens);
    return tokens.accessToken;
  } catch (error) {
    // Network errors, 429 and 5xx keep the session so a later attempt can still work.
    if (
      error instanceof ApiError &&
      (error.code === 'INVALID_REFRESH_TOKEN' || error.code === 'REFRESH_TOKEN_REUSED')
    ) {
      await clearSession();
    }

    throw error;
  }
}

/** Log out this device: revoke the refresh token on the server and forget the session. */
export async function logout(): Promise<void> {
  const refreshToken = await getItem(REFRESH_TOKEN_KEY);

  if (refreshToken) {
    try {
      await authPost('/v1/auth/logout', { refreshToken });
    } catch {
      // Offline or already revoked: forgetting the tokens locally is enough.
    }
  }

  await clearSession();
}
