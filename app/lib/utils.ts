export function formatDate(date: Date | string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatDateDDMMYYYY(date: Date | string): string {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

export function formatGroupHeader(
  date: Date | string,
  labels?: { today: string; yesterday: string },
): string {
  const d = new Date(date);
  const dStr = formatDateDDMMYYYY(d);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) {
    return `${labels?.today ?? 'Today'} (${dStr})`;
  }
  if (d.toDateString() === yesterday.toDateString()) {
    return `${labels?.yesterday ?? 'Yesterday'} (${dStr})`;
  }
  return dStr;
}

export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function getDateKey(date: Date | string): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}
