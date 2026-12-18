import { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  TriangleAlert,
  X,
} from 'lucide-react';
import { useBookings } from '../bookings/BookingContext';
import { dayInZone, dayNames, type BlockedDates } from './settings';
import Modal from '../../components/Modal';

type Props = {
  timezone: string;
  blocked: BlockedDates[];
  onChange: (dates: BlockedDates[]) => void;
};

function shortDate(day: string) {
  return new Date(day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function dateLabel({ start, end }: Pick<BlockedDates, 'start' | 'end'>) {
  if (start === end) return shortDate(start);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return (
    shortDate(start) +
    (sameMonth ? '–' + Number(end.slice(-2)) : ' – ' + shortDate(end))
  );
}

function DatesDialog({
  timezone,
  blocked,
  onChange,
  close,
}: Props & { close: () => void }) {
  const { bookings } = useBookings();
  const today = dayInZone(Date.now(), timezone);
  const [month, setMonth] = useState(() => new Date(today.slice(0, 7) + '-01'));
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const last = end || start;
  const count = start ? 1 + (Date.parse(last) - Date.parse(start)) / 86400000 : 0;

  const first = month.toISOString().slice(0, 10);
  const date = (offset: number, day = 1) =>
    new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, day));
  const cells = Array.from({ length: date(1, 0).getUTCDate() }, (_, i) =>
    date(0, i + 1)
      .toISOString()
      .slice(0, 10),
  );
  const conflicts = bookings.filter((call) => {
    if (call.status !== 'accepted' || !start) return false;
    const day = dayInZone(call.startsAt, timezone);
    return day >= start && day <= last;
  });

  function selectDay(day: string) {
    setError('');
    if (!start || end || day < start) {
      setStart(day);
      setEnd('');
    } else if (blocked.some((d) => d.start <= day && d.end >= start)) {
      setError(
        'This range includes days you’ve already blocked. Pick a shorter range.',
      );
    } else setEnd(day);
  }

  function addDates() {
    onChange(
      [...blocked, { start, end: last, note: note.trim() }].sort((a, b) =>
        a.start.localeCompare(b.start),
      ),
    );
    close();
  }

  return (
    <Modal title="Add unavailable days" onClose={close}>
      <h2>Add unavailable days</h2>
      <p>Pick one day or a date range to block new bookings.</p>
      <div className="av-calendar">
        <div className="av-month">
          <button
            className="av-icon"
            aria-label="Previous month"
            disabled={first <= today}
            onClick={() => setMonth(date(-1))}
          >
            <ChevronLeft size={17} />
          </button>
          <strong aria-live="polite">
            {month.toLocaleString('en-US', {
              timeZone: 'UTC',
              year: 'numeric',
              month: 'long',
            })}
          </strong>
          <button
            className="av-icon"
            aria-label="Next month"
            onClick={() => setMonth(date(1))}
          >
            <ChevronRight size={17} />
          </button>
        </div>
        <div className="av-calendar-grid">
          {dayNames.map((name) => (
            <span key={name}>{name.slice(0, 2)}</span>
          ))}
          {cells.map((day, i) => {
            const existing = blocked.find(
              (range) => range.start <= day && day <= range.end,
            );
            const selected = day >= start && day <= last;
            return (
              <button
                key={day}
                style={
                  !i ? { gridColumn: ((month.getUTCDay() + 6) % 7) + 1 } : undefined
                }
                disabled={day < today || !!existing}
                title={existing && (existing.note || 'Already unavailable')}
                aria-label={day}
                aria-pressed={selected}
                className={
                  day === start
                    ? end && end !== start
                      ? 'av-start'
                      : 'av-single'
                    : day === end
                      ? 'av-end'
                      : undefined
                }
                onClick={() => selectDay(day)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        {blocked
          .filter((d) => d.start <= cells[cells.length - 1] && d.end >= first)
          .map((d) => (
            <small key={d.start}>
              {dateLabel(d)} is already unavailable{d.note && ' (' + d.note + ')'}
            </small>
          ))}
      </div>
      {error && (
        <p role="alert" className="av-error">
          {error}
        </p>
      )}
      {!!count && (
        <div className="av-info" aria-live="polite">
          <CalendarDays size={14} />
          {dateLabel({ start, end: last })} · {count} {count === 1 ? 'day' : 'days'}{' '}
          unavailable
        </div>
      )}
      <label className="av-note">
        Note for yourself (optional)
        <input
          value={note}
          maxLength={100}
          placeholder="e.g. Travelling"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {conflicts.length > 0 && (
        <div className="av-conflicts">
          <strong>
            <TriangleAlert size={14} />
            {conflicts.length} booked{' '}
            {conflicts.length === 1 ? 'call falls' : 'calls fall'} on these days
          </strong>
          {conflicts.map((call) => (
            <p key={call.id}>
              <b>{call.name}</b>{' '}
              {new Date(call.startsAt).toLocaleString('en-US', {
                timeZone: timezone,
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}{' '}
              · {call.kind}
            </p>
          ))}
          These calls stay booked. If you can’t make one, cancel it from Upcoming.
        </div>
      )}
      <div className="av-actions">
        <button className="btn" onClick={close}>
          Cancel
        </button>
        <button
          className="btn btn-dark"
          onClick={addDates}
          disabled={!start || !!error}
        >
          Add unavailable days
        </button>
      </div>
    </Modal>
  );
}

export default function UnavailableDays(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <section className="panel">
      <h2>Unavailable days</h2>
      <p>
        No one can book you on these days. If your AI agent is on, it still takes brand
        calls.
      </p>
      {props.blocked.map((d) => (
        <div key={d.start} className="av-blocked">
          <strong>{dateLabel(d)}</strong>
          <div>{d.note && <b>{d.note}</b>}Unavailable all day</div>
          <button
            className="av-icon"
            aria-label={'Remove ' + dateLabel(d)}
            onClick={() => props.onChange(props.blocked.filter((date) => date !== d))}
          >
            <X size={15} />
          </button>
        </div>
      ))}
      <button className="btn av-add-dates" onClick={() => setOpen(true)}>
        Add unavailable days
      </button>
      {open && <DatesDialog {...props} close={() => setOpen(false)} />}
    </section>
  );
}
