const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "2021-02-18" or an ISO timestamp -> "18 Feb 2021" */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

const relative = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });

/** "15 minutes ago", "3 hours ago", "10 days ago" */
export function formatAgo(iso: string, now: Date): string {
  const minutes = Math.round((Date.parse(iso) - now.getTime()) / 60_000);
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 48) return relative.format(hours, 'hour');
  return relative.format(Math.round(hours / 24), 'day');
}

export function photoAlt(
  roverName: string,
  camera: string,
  sol: number | null,
  title: string,
): string {
  return sol === null ? `${roverName}: ${title}` : `${roverName}, ${camera}, sol ${sol}`;
}
