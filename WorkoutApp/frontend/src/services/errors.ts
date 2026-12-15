import type { TranslateFn } from '@/context/language-context';
import type { TranslationKey } from '@/i18n/en';

// Error thrown for non-2xx API responses. The server message is English, so
// screens show a translated message based on the status or code instead.
// `code` is the error code from the auth API (e.g. 'EMAIL_TAKEN'), when there is one.
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string = 'UNKNOWN'
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Translated, user-friendly message for any error from the API layer.
 * `specific` lets a screen give a more specific message for an error code or
 * status, e.g. { INVALID_CREDENTIALS: 'auth.invalidCredentials' } on the login screen.
 * Codes are checked before statuses.
 */
export function getErrorMessage(
  error: unknown,
  t: TranslateFn,
  specific: Partial<Record<string | number, TranslationKey>> = {}
) {
  if (error instanceof ApiError) {
    const key = specific[error.code] ?? specific[error.status];
    if (key) return t(key);
    if (error.status === 401) return t('errors.sessionExpired');
    if (error.status === 404) return t('errors.notFound');
    if (error.status === 400) return t('errors.invalidInput');
    if (error.status === 429) return t('errors.rateLimited');
    if (error.status >= 500) return t('errors.server');
    return t('errors.generic');
  }

  // fetch() rejects with a TypeError when the server cannot be reached.
  if (error instanceof TypeError) return t('errors.network');

  return t('errors.generic');
}
