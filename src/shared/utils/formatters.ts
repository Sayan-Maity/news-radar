/**
 * Formats a numeric value with commas.
 * @param val Number to format.
 * @returns Formatted number string.
 */
export function formatNumber(val: number | null | undefined): string {
  if (val === null || val === undefined) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(val));
}

/**
 * Formats a dwell duration in minutes into a readable string.
 * @param minutes Dwell duration in minutes.
 * @returns Formatted dwell string (e.g. "45s" or "22.5 mins").
 */
export function formatDwell(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined) return '—';
  if (minutes < 1) return `${Math.round(minutes * 60)}s`;
  return `${minutes.toFixed(1)} mins`;
}

/**
 * Formats a UTC epoch millisecond timestamp into a 12-hour local time string.
 * @param utcTimestamp Timestamp in milliseconds.
 * @returns Formatted time string (e.g. "02:30:15 PM").
 */
export function formatTime(utcTimestamp: number | null | undefined): string {
  if (!utcTimestamp) return '—';
  return new Date(utcTimestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/**
 * Formats a UTC epoch millisecond timestamp into a short date-time string.
 * @param utcTimestamp Timestamp in milliseconds.
 * @returns Formatted date-time string (e.g. "Oct 27, 02:30 PM").
 */
export function formatDateTime(utcTimestamp: number | null | undefined): string {
  if (!utcTimestamp) return '—';
  return new Date(utcTimestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
