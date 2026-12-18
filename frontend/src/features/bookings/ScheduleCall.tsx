import { useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import { loadAvailability, type AvailabilitySettings } from '../availability/settings';
import { useCreator } from '../creator/CreatorContext';
import { useBookings } from './BookingContext';
import type { Booking } from './types';
import { clock, dateText, endTime, minute, money } from './model';

// Walk real instants in 15-minute steps and compare the creator's local clock
// with their weekly schedule. This also skips nonexistent times on DST changes.
function availableTimes(
  settings: AvailabilitySettings,
  bookings: Booking[],
  duration: number,
  now: number,
) {
  const { timezone, days, rules, blocked } = settings;
  const local = new Intl.DateTimeFormat('sv-SE', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const reserved = bookings.filter(
    (b) => b.status === 'accepted' || b.status === 'pending',
  );
  const options = new Map<string, number[]>();
  const step = 15 * minute;
  const first = Math.ceil((now + rules.noticeHours * 60 * minute) / step) * step;
  const last = now + rules.advanceDays * 24 * 60 * minute;
  const gap = rules.breakMinutes * minute;
  for (let start = first; start <= last; start += step) {
    const [date, time] = local.format(start).split(' ');
    const day = days[(new Date(date).getUTCDay() + 6) % 7];
    if (
      !day.enabled ||
      blocked.some((range) => date >= range.start && date <= range.end)
    )
      continue;
    const [h, m] = time.split(':').map(Number);
    const value = h * 60 + m;
    if (!day.slots.some((slot) => value >= slot.start && value + duration <= slot.end))
      continue;
    if (
      reserved.some(
        (b) => start < endTime(b) + gap && start + duration * minute + gap > b.startsAt,
      )
    )
      continue;
    if (!options.has(date)) options.set(date, []);
    options.get(date)!.push(start);
  }
  return options;
}

export default function ScheduleCall({
  close,
  save,
}: {
  close: () => void;
  save: (b: Booking) => void;
}) {
  const { storageKey } = useCreator();
  const { bookings, timezone, now } = useBookings();
  const [settings] = useState(() => loadAvailability(storageKey));
  const [name, setName] = useState('');
  const [kind, setKind] = useState<Booking['kind']>('Video');
  const [date, setDate] = useState('');
  const [time, setTime] = useState(0);
  const [message, setMessage] = useState('');
  const duration = kind === 'Video' ? 30 : 15;
  const amount = kind === 'Video' ? settings.prices.video : settings.prices.voice;
  const days = useMemo(
    () => availableTimes(settings, bookings, duration, now),
    [settings, bookings, duration, now],
  );
  const selected = days.has(date) ? date : [...days.keys()][0];
  const times = days.get(selected) ?? [];
  const startsAt = times.includes(time) ? time : times[0];
  return (
    <Modal title="Schedule a brand call" onClose={close}>
      <h2>Schedule a brand call</h2>
      <form
        className="schedule-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim() || !startsAt) return;
          save({
            id: Date.now(),
            name: name.trim(),
            handle: name.trim().toLowerCase().replace(/\s/g, ''),
            kind,
            group: 'Brands',
            startsAt,
            requestedAt: Date.now(),
            duration,
            amount,
            status: 'accepted',
            message: message.trim() || 'Brand collaboration call',
          });
        }}
      >
        <label>
          Brand name
          <input
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Brand or company"
          />
        </label>
        <label>
          Call type
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value === 'Video' ? 'Video' : 'Voice')}
          >
            <option value="Video">
              Video · 30 min · {money(settings.prices.video)}
            </option>
            <option value="Voice">
              Voice · 15 min · {money(settings.prices.voice)}
            </option>
          </select>
        </label>
        {startsAt ? (
          <>
            <label>
              Available dates
              <select value={selected} onChange={(e) => setDate(e.target.value)}>
                {[...days.entries()].map(([date, slots]) => (
                  <option key={date} value={date}>
                    {dateText(slots[0], timezone)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Time ({timezone})
              <select
                value={startsAt}
                onChange={(e) => setTime(Number(e.target.value))}
              >
                {times.map((slot) => (
                  <option key={slot} value={slot}>
                    {clock(slot, timezone)}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <p>No open times. Check your availability and booking rules.</p>
        )}
        <label>
          Notes (optional)
          <textarea
            rows={2}
            value={message}
            maxLength={300}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <p className="book-muted">
          This saves the call in your preview. No invitation will be sent.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={close}>
            Cancel
          </button>
          <button className="btn btn-dark" disabled={!name.trim() || !startsAt}>
            Schedule call
          </button>
        </div>
      </form>
    </Modal>
  );
}
