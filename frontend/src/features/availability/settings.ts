export type Slot = { start: number; end: number };
export type Day = { enabled: boolean; slots: Slot[] };
export type BlockedDates = { start: string; end: string; note: string };

export type AvailabilitySettings = {
  timezone: string;
  prices: { video: number; voice: number };
  rules: { breakMinutes: number; noticeHours: number; advanceDays: number };
  days: Day[];
  blocked: BlockedDates[];
};

export const dayNames = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const defaultRules = { breakMinutes: 15, noticeHours: 24, advanceDays: 30 };

const initialSettings: AvailabilitySettings = {
  timezone: 'Asia/Kolkata',
  prices: { video: 1500, voice: 800 },
  rules: defaultRules,
  days: [
    [
      [10, 13],
      [15, 18],
    ],
    [
      [10, 13],
      [14, 18],
    ],
    [[10, 18]],
    [
      [11, 13],
      [14, 18],
    ],
    [[10, 16]],
    [[11, 14]],
    [[10, 18]],
  ].map((hours, index) => ({
    enabled: index !== 6,
    slots: hours.map(([start, end]) => ({ start: start * 60, end: end * 60 })),
  })),
  blocked: [],
};

export function loadAvailability(storageKey: string): AvailabilitySettings {
  try {
    const saved = localStorage.getItem(storageKey + ':availability');
    if (saved) {
      const value = JSON.parse(saved);
      if (
        value.days?.length === 7 &&
        value.prices &&
        value.rules &&
        Array.isArray(value.blocked)
      ) {
        return value;
      }
    }
  } catch {
    // A missing or unreadable draft can be replaced when the creator saves.
  }
  return initialSettings;
}

export function formatTime(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24;
  return (
    (hour % 12 || 12) + (minutes % 60 ? ':30' : ':00') + (hour < 12 ? ' AM' : ' PM')
  );
}

// Slots are ordered and never overlap. Prefer an evening slot, then fill gaps.
export function nextSlot(slots: Slot[]): Slot | null {
  const last = slots[slots.length - 1];
  if (last.end < 1440) {
    const start = last.end + (last.end <= 1260 ? 60 : 0);
    return { start, end: Math.min(start + 120, 1440) };
  }
  for (let index = slots.length - 1; index >= 0; index--) {
    const end = slots[index].start;
    const earliest = slots[index - 1]?.end ?? 0;
    if (earliest < end) return { start: Math.max(earliest, end - 120), end };
  }
  return null;
}

export function dayInZone(timestamp: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(timestamp);
  const part = (type: string) => parts.find((item) => item.type === type)?.value;
  return [part('year'), part('month'), part('day')].join('-');
}
