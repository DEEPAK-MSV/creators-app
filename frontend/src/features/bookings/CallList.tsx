import { Link } from 'react-router-dom';
import { Clock3, Ellipsis, Phone, Video } from 'lucide-react';
import { Avatar } from './BookingCard';
import { useBookings } from './BookingContext';
import { clock, dateText, interval, minute, money, remaining } from './model';
import type { Booking } from './types';
import { dayInZone } from '../availability/settings';

export function NextCall({ call }: { call?: Booking }) {
  const { now, timezone } = useBookings();
  if (!call)
    return (
      <div className="next-call">
        <strong>No upcoming calls</strong>
        <p>Your next confirmed call will appear here.</p>
      </div>
    );
  const wait = call.startsAt - now;
  const open = wait <= 10 * minute;
  const live = wait <= 0;
  const today = dayInZone(call.startsAt, timezone) === dayInZone(now, timezone);
  return (
    <div className="next-call">
      <header>
        <span>{live ? 'Live now' : 'Next call'}</span>
        {live ? 'Started ' + remaining(-wait) + ' ago' : 'in ' + remaining(wait)}
      </header>
      <div>
        <span>{call.name[0]}</span>
        <div>
          <strong>{call.name}</strong>
          <p>
            {today ? 'Today' : dateText(call.startsAt, timezone)} ·{' '}
            {clock(call.startsAt, timezone)} · {call.kind} · {call.duration} min
          </p>
        </div>
      </div>
      {open ? (
        <Link className="btn btn-sm" to={'/calls/' + call.id + '/lobby'}>
          {live ? 'Join now' : 'Join call'}
        </Link>
      ) : (
        <span className="call-closed">
          Opens {today ? '' : 'on ' + dateText(call.startsAt, timezone)} at{' '}
          {clock(call.startsAt - 10 * minute, timezone)}
        </span>
      )}
      <small>
        {live
          ? call.name.split(' ')[0] + ' is waiting for you.'
          : open
            ? 'Check your camera and mic in the lobby before joining.'
            : 'You can join 10 minutes before the call.'}
      </small>
    </div>
  );
}

export function CallList({
  calls,
  details,
  history = false,
}: {
  calls: Booking[];
  details: (b: Booking) => void;
  history?: boolean;
}) {
  const { now, timezone } = useBookings();
  if (!calls.length)
    return (
      <p className="panel book-empty">
        {history ? 'No past calls yet.' : 'Accepted bookings will appear here.'}
      </p>
    );
  return (
    <div className="panel call-list">
      {calls.map((b) => {
        const delay = b.startsAt - now;
        const today = dayInZone(b.startsAt, timezone) === dayInZone(now, timezone);
        const Icon = b.kind === 'Video' ? Video : Phone;
        const day = new Date(b.startsAt);
        return (
          <article key={b.id}>
            <span className={'call-day' + (today ? ' today' : '')}>
              {today
                ? 'Today'
                : day.toLocaleString('en-US', {
                    timeZone: timezone,
                    ...(history ? { month: 'short' } : { weekday: 'short' }),
                  })}
              <strong>
                {day.toLocaleString('en-US', { day: 'numeric', timeZone: timezone })}
              </strong>
            </span>
            <div className="call-person">
              <Avatar booking={b} />
              <div>
                <strong>{b.name}</strong>
                <p>
                  <Icon size={14} />
                  {interval(b, timezone)} · {b.kind} · {b.duration} min ·{' '}
                  {money(b.amount)}
                </p>
              </div>
            </div>
            <div className="call-tools">
              {history ? (
                <span className="call-status">{b.status}</span>
              ) : delay <= 10 * minute ? (
                <>
                  <span className="live-time">
                    {delay <= 0 ? 'Live' : 'Starts in ' + remaining(delay)}
                  </span>
                  <Link
                    className="btn btn-sm btn-dark"
                    to={'/calls/' + b.id + '/lobby'}
                  >
                    <Icon size={14} />
                    {delay <= 0 ? 'Join now' : 'Join'}
                  </Link>
                </>
              ) : today ? (
                <span className="call-count">
                  <Clock3 size={12} />
                  Starts in {remaining(delay)}
                </span>
              ) : (
                <button className="btn btn-sm" onClick={() => details(b)}>
                  Details
                </button>
              )}
              <button
                aria-label={'More options for ' + b.name}
                onClick={() => details(b)}
              >
                <Ellipsis size={17} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
