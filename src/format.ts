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

export function photoAlt(
  roverName: string,
  camera: string,
  sol: number | null,
  title: string,
): string {
  return sol === null ? `${roverName}: ${title}` : `${roverName}, ${camera}, sol ${sol}`;
}
