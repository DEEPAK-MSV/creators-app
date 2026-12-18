import { CalendarDays, ChevronRight, Clock3, Phone, Video } from 'lucide-react';
import { useBookings } from './BookingContext';
import type { Booking } from './types';
import { money, interval, dateText, deadline, remaining, overlaps } from './model';

export function Avatar({ booking: b }: { booking: Booking }) {
  return b.photo ? (
    <img className="book-avatar" src={b.photo} alt="" />
  ) : (
    <span className="book-avatar">{b.name[0]}</span>
  );
}
export function ResponseTime({ booking }: { booking: Booking }) {
  const { now } = useBookings();
  return (
    <span className="response-time">
      <Clock3 size={11} /> Respond in {remaining(deadline(booking) - now)}
    </span>
  );
}
export function SlotWarning({ booking }: { booking: Booking }) {
  const { bookings } = useBookings();
  const count = bookings.filter(
    (b) => b.status === 'pending' && overlaps(b, booking),
  ).length;
  return count ? (
    <span className="slot-warning">
      <Clock3 size={11} />
      {count} other request{count === 1 ? '' : 's'} for this time · the first one you
      accept gets the slot
    </span>
  ) : null;
}
export type RequestActions = {
  accept: (b: Booking) => void;
  decline: (b: Booking) => void;
};
export default function BookingCard({
  booking: b,
  accept,
  decline,
  details,
}: RequestActions & { booking: Booking; details: (b: Booking) => void }) {
  const { timezone, bookings } = useBookings();
  const count = bookings.filter(
    (call) => call.handle === b.handle && call.status === 'completed',
  ).length;
  const Icon = b.kind === 'Video' ? Video : Phone;
  return (
    <article className="panel request-card">
      <div className="request-top">
        <div>
          <div className="request-name">
            <Avatar booking={b} />
            <strong>{b.name}</strong>
            <span>
              <Icon size={13} />
              {b.kind} · {b.duration} min
            </span>
          </div>
          <p>
            @{b.handle} ·{' '}
            {count ? 'Booked ' + count + ' calls before' : 'First-time booking'}
          </p>
        </div>
        <div className="request-price">
          <strong>{money(b.amount)}</strong>
          <ResponseTime booking={b} />
        </div>
      </div>
      <p className="request-date">
        <CalendarDays size={14} /> {dateText(b.startsAt, timezone)} ·{' '}
        {interval(b, timezone)}
      </p>
      <SlotWarning booking={b} />
      <footer>
        <button className="book-link" onClick={() => details(b)}>
          View details <ChevronRight size={14} />
        </button>
        <button className="btn btn-sm" onClick={() => decline(b)}>
          Decline
        </button>
        <button className="btn btn-dark btn-sm" onClick={() => accept(b)}>
          Accept
        </button>
      </footer>
    </article>
  );
}
