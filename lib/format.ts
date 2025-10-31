const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(dateInput: string | number | Date) {
  const date = new Date(dateInput);
  return DATE_FORMATTER.format(date);
}

export function formatRelativeTime(dateInput: string | number | Date) {
  const date = new Date(dateInput).getTime();
  const now = Date.now();
  const diff = now - date;

  const seconds = Math.round(diff / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  if (Math.abs(seconds) < 45) return "just now";
  if (Math.abs(minutes) < 60) return `${minutes}m ago`;
  if (Math.abs(hours) < 24) return `${hours}h ago`;
  if (Math.abs(days) < 30) return `${days}d ago`;

  return formatDate(dateInput);
}
