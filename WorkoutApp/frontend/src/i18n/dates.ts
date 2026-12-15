// Display formatting for the app's calendar dates, which are stored and sent
// to the API as "YYYY-MM-DD". The stored format never changes; only display does.

// "2026-12-07" -> local Date for that day (not UTC, so the day never shifts).
function toLocalDate(isoDate: string): Date | null {
  const [year, month, day] = isoDate.split('-').map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function format(isoDate: string, locale: string, options: Intl.DateTimeFormatOptions) {
  const date = toLocalDate(isoDate);

  if (!date) return isoDate;

  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return isoDate;
  }
}

// Full date: "7.12.2026" (fi-FI), "12/7/2026" (en-US).
export function formatDate(isoDate: string, locale: string) {
  return format(isoDate, locale, { day: 'numeric', month: 'numeric', year: 'numeric' });
}

// Day and month for chart labels: "7.12." (fi-FI), "12/7" (en-US).
export function formatShortDate(isoDate: string, locale: string) {
  return format(isoDate, locale, { day: 'numeric', month: 'numeric' });
}
