import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useBookings } from '../bookings/BookingContext';
import { minute, remaining } from '../bookings/model';

export default function CallReminder() {
  const { bookings, now } = useBookings();
  const [hidden, setHidden] = useState<{ key: string; until: number } | null>(null);
  const call = bookings.find((b) => b.status === 'accepted');
  if (!call || call.startsAt - now > 30 * minute) return null;
  const wait = call.startsAt - now;
  const phase = wait <= 0 ? 'live' : wait <= 10 * minute ? 'lobby' : 'soon';
  const key = call.id + phase;
  if (hidden?.key === key && now < hidden.until) return null;
  const dismiss = () => setHidden({ key, until: Infinity });
  const name = call.name.split(' ')[0];
  return (
    <aside className="dash-reminder panel" aria-label="Call reminder" role="status">
      <button onClick={dismiss} aria-label="Dismiss reminder">
        <X size={15} />
      </button>
      <small>{phase === 'live' ? 'Live now' : 'Starts in ' + remaining(wait)}</small>
      <strong>
        {phase === 'live'
          ? name + ' is waiting — your call has started'
          : 'Your call with ' + name + ' is coming up'}
      </strong>
      <p>
        {call.name} · {call.kind} · {call.duration} min
      </p>
      <footer>
        {wait > 5 * minute ? (
          <button onClick={() => setHidden({ key, until: now + 5 * minute })}>
            Remind me in 5 min
          </button>
        ) : (
          <button onClick={dismiss}>Dismiss</button>
        )}
        {phase !== 'soon' && (
          <Link
            className="btn btn-sm btn-dark"
            onClick={dismiss}
            to={'/calls/' + call.id + '/lobby'}
          >
            {phase === 'live' ? 'Join now' : 'Open lobby'}
          </Link>
        )}
      </footer>
    </aside>
  );
}
