import type { Booking, Status } from './types';

export const minute = 60000;
const hour = 60 * minute;

export function sampleBookings(now: number): Booking[] {
  const start = Math.ceil(now / minute) * minute;
  function sample(
    id: number,
    name: string,
    handle: string,
    kind: Booking['kind'],
    offset: number,
    status: Status,
    message: string,
    group: Booking['group'] = 'Fans',
  ): Booking {
    return {
      id,
      name,
      handle,
      kind,
      group,
      startsAt: start + offset * minute,
      requestedAt: start + Math.min(0, offset) * minute - (id === 1 ? 26 : 8) * hour,
      duration: kind === 'Video' ? 30 : 15,
      amount: kind === 'Video' ? 1500 : 800,
      status,
      message,
      photo:
        group === 'Fans'
          ? import.meta.env.BASE_URL +
            'images/' +
            name.split(' ')[0].toLowerCase() +
            '.webp'
          : undefined,
    };
  }
  return [
    sample(
      1,
      'Priya Sharma',
      'priya.wellness',
      'Video',
      2880,
      'pending',
      'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
    ),
    sample(
      2,
      'Rohan Mehta',
      'rohan.lifts',
      'Voice',
      4320,
      'pending',
      'Quick fitness Q&A, following up on your last reel.',
    ),
    sample(
      3,
      'Kabir Singh',
      'kabir.moves',
      'Video',
      8,
      'accepted',
      'Let’s talk about mobility and strength training.',
    ),
    sample(
      4,
      'Ananya Rao',
      'ananya.rao',
      'Voice',
      1440,
      'accepted',
      'I’d like to plan my first week back in the gym.',
    ),
    sample(
      5,
      'Meera Iyer',
      'meeraiyer',
      'Video',
      7200,
      'accepted',
      'Questions about yoga practice at home.',
    ),
    sample(
      6,
      'Nike',
      'nike',
      'Video',
      2880,
      'pending',
      'Can we discuss a training series for our new running campaign?',
      'Brands',
    ),
    sample(
      7,
      'Mamaearth',
      'mamaearth',
      'Video',
      5760,
      'pending',
      'Let’s discuss a possible skincare collaboration.',
      'Brands',
    ),
    sample(
      8,
      'Rohan Mehta',
      'rohan.lifts',
      'Voice',
      -4320,
      'completed',
      'Training routine review',
    ),
    sample(9, 'Rohan Mehta', 'rohan.lifts', 'Video', -7200, 'completed', 'Form check'),
  ];
}

export const deadline = (b: Booking) =>
  Math.min(b.requestedAt + 48 * hour, b.startsAt - 2 * hour);
export const endTime = (b: Booking) => b.startsAt + b.duration * minute;
export const overlaps = (a: Booking, b: Booking) =>
  a.id !== b.id && a.startsAt < endTime(b) && b.startsAt < endTime(a);
export function currentStatus(b: Booking, now: number): Status {
  if (b.status === 'pending' && deadline(b) <= now) return 'expired';
  if (b.status === 'accepted' && endTime(b) <= now) return 'completed';
  return b.status;
}
export function acceptBooking(list: Booking[], target: Booking): Booking[] {
  return list.map((b) => {
    if (b.status !== 'pending') return b;
    if (b.id === target.id) return { ...b, status: 'accepted' };
    if (overlaps(b, target))
      return {
        ...b,
        status: 'declined',
        decline: { reason: 'Time slot taken', message: '', sendLink: true },
      };
    return b;
  });
}
export function remaining(ms: number) {
  const total = Math.max(0, Math.ceil(ms / minute));
  if (total < 60) return total + ' min';
  const minutes = total % 60;
  return Math.floor(total / 60) + 'h' + (minutes ? ' ' + minutes + 'm' : '');
}
export const money = (amount: number) => '₹' + amount.toLocaleString('en-IN');
export const dateText = (time: number, timeZone: string) =>
  new Date(time).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone,
  });
export const clock = (time: number, timeZone: string) =>
  new Date(time).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  });
export const interval = (b: Booking, timeZone: string) =>
  clock(b.startsAt, timeZone) + ' – ' + clock(endTime(b), timeZone);
