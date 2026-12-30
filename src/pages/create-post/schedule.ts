/*
 * Dates are "YYYY-MM-DD" and times "HH:mm", always in IST, whatever the time zone of the computer.
 * "YYYY-MM-DDTHH:mm" strings sort in time order, so they are compared as text.
 */
const IST_OFFSET = 5.5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const TIME_ZONE = 'IST (UTC+5:30)';

const inIST = (now: number) => new Date(now + IST_OFFSET).toISOString().slice(0, 16);

export const todayIST = (now: number) => inIST(now).slice(0, 10);

/** The minute that is already running counts as passed. */
export const hasPassed = (date: string, time: string, now: number) => `${date}T${time}` <= inIST(now);

/** “6:30 PM” */
export function formatTime(time: string) {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** “Thu, 24 Dec” */
export function formatDay(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  return `${weekdays[day.getUTCDay()]}, ${day.getUTCDate()} ${months[day.getUTCMonth()]}`;
}

/** “Thu, 24 Dec 2026 at 6:30 PM” */
export const formatWhen = (date: string, time: string) =>
  `${formatDay(date)} ${date.slice(0, 4)} at ${formatTime(time)}`;

const slots = [
  { id: 'thu', weekday: 4, time: '18:30', isBest: true },
  { id: 'tue', weekday: 2, time: '09:00', isBest: false },
  { id: 'sat', weekday: 6, time: '11:00', isBest: false },
];

/** The next Thursday, Tuesday and Saturday slot that is still ahead. */
export function suggestedTimes(now: number) {
  const today = new Date(`${todayIST(now)}T00:00:00Z`);
  return slots.map(({ id, weekday, time, isBest }) => {
    const ahead = (weekday - today.getUTCDay() + 7) % 7;
    const dateIn = (days: number) => new Date(today.getTime() + days * DAY).toISOString().slice(0, 10);
    const date = hasPassed(dateIn(ahead), time, now) ? dateIn(ahead + 7) : dateIn(ahead);
    const label = `${weekdays[weekday]} ${formatTime(time)}${isBest ? ' · best' : ''}`;
    return { id, date, time, isBest, label };
  });
}

/** “just now”, “2 min ago”, “3 h ago” */
export function timeAgo(then: number, now: number) {
  const minutes = Math.floor((now - then) / 60_000);
  if (minutes < 1) return 'just now';
  return minutes < 60 ? `${minutes} min ago` : `${Math.floor(minutes / 60)} h ago`;
}
