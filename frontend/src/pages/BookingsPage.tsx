import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Radio,
  TrendingUp,
  CheckCircle2,
  X,
  Handshake,
} from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useCreator } from '../features/creator/CreatorContext';
import { useBookings } from '../features/bookings/BookingContext';
import ScheduleCall from '../features/bookings/ScheduleCall';
import FirstBooking from '../features/bookings/FirstBooking';
import BookingCard from '../features/bookings/BookingCard';
import BookingLink from '../features/bookings/BookingLink';
import { CallList, NextCall } from '../features/bookings/CallList';
import { BookingDetails, DeclineDialog } from '../features/bookings/BookingDialogs';
import Modal from '../components/Modal';
import type { Booking, Decline } from '../features/bookings/types';
import { acceptBooking, money, minute } from '../features/bookings/model';
import '../features/bookings/bookings.css';

type Popup =
  | { action: 'details' | 'decline' | 'cancel'; id: number }
  | { action: 'cancelAll' | 'schedule' };
type Notice = { text: string; undo?: Booking[] };
const base = '/dashboard/bookings';

function Stats() {
  const { bookings, now } = useBookings();
  const confirmed = bookings.filter(
    (b) => b.status === 'accepted' || b.status === 'completed',
  );
  const stats = [
    { label: 'Total live streams', list: [] },
    { label: 'Total video calls', list: confirmed.filter((b) => b.kind === 'Video') },
    { label: 'Total audio calls', list: confirmed.filter((b) => b.kind === 'Voice') },
    { label: 'Total bookings', list: confirmed },
  ];
  return (
    <section className="booking-stats" aria-label="Booking summary">
      {stats.map(({ label, list }) => {
        const recent = list.filter(
          (b) => b.requestedAt >= now - 7 * 24 * 60 * minute,
        ).length;
        return (
          <div className="panel" key={label}>
            <div>
              <Radio size={19} />
              <span>
                {label}
                <strong>{list.length.toLocaleString()}</strong>
              </span>
            </div>
            <p>
              <TrendingUp size={15} />+{recent} <span>this week</span>
            </p>
          </div>
        );
      })}
    </section>
  );
}

export default function BookingsPage({ history = false }: { history?: boolean }) {
  const { configured } = useCreator();
  const { bookings, saveBookings } = useBookings();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const group = params.get('group') === 'Brands' ? 'Brands' : 'Fans';
  const [popup, setPopup] = useState<Popup | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const selected =
    popup && 'id' in popup ? bookings.find((b) => b.id === popup.id) : null;
  const pending = bookings.filter((b) => b.status === 'pending' && b.group === group);
  const upcoming = bookings.filter((b) => b.status === 'accepted');
  const past = bookings
    .filter((b) => b.status !== 'accepted' && b.status !== 'pending')
    .reverse();

  useEffect(() => {
    if (location.state?.notice) setNotice({ text: location.state.notice });
    setPopup(null);
  }, [location.key]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.undo ? 8000 : 4200);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!configured) return <FirstBooking />;
  const close = () => setPopup(null);
  const details = (b: Booking) => setPopup({ action: 'details', id: b.id });
  const decline = (b: Booking) => setPopup({ action: 'decline', id: b.id });
  const cancel = (b: Booking) => setPopup({ action: 'cancel', id: b.id });

  function commit(next: Booking[], text: string, undo = false) {
    saveBookings(next);
    close();
    setNotice({ text, undo: undo ? bookings : undefined });
  }
  function accept(b: Booking) {
    const next = acceptBooking(bookings, b);
    const conflict = next.some(
      (item, i) => item.status === 'declined' && bookings[i].status === 'pending',
    );
    commit(
      next,
      b.name +
        ' added to Upcoming' +
        (conflict ? ' · Conflicting request declined' : ''),
    );
  }
  function reject(b: Booking, reason: Decline) {
    commit(
      bookings.map((item) =>
        item.id === b.id ? { ...item, status: 'declined', decline: reason } : item,
      ),
      'Request declined · ' + money(b.amount) + ' refund preview',
      true,
    );
  }
  function confirmCancel() {
    commit(
      bookings.map((item) =>
        item.status === 'accepted' && (!selected || item.id === selected.id)
          ? { ...item, status: 'cancelled' }
          : item,
      ),
      selected ? 'Call cancelled' : 'All upcoming calls cancelled',
      true,
    );
  }

  return (
    <>
      {history ? (
        <>
          <Link to={base} className="book-link back-link">
            <ArrowLeft size={15} /> Bookings
          </Link>
          <header className="dash-heading">
            <div>
              <h1>Past calls</h1>
              <p>Review completed calls and previous booking requests.</p>
            </div>
          </header>
          <CallList calls={past} history details={details} />
        </>
      ) : (
        <>
          <header className="dash-heading">
            <div>
              <h1>Bookings</h1>
              <p>
                Manage 1:1 call requests from fans and brands, and your upcoming calls.
              </p>
            </div>
            <Link className="btn" to={base + '/availability'}>
              <CalendarDays size={16} />
              Manage availability & pricing
            </Link>
          </header>
          <Stats />
          <div className="booking-layout">
            <div className="book-primary">
              <div className="booking-toolbar">
                <div className="booking-switch">
                  {(['Fans', 'Brands'] as const).map((item) => (
                    <button
                      key={item}
                      aria-pressed={item === group}
                      onClick={() => setParams({ group: item })}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <Link className="book-link" to={base + '/history'}>
                  Past calls <ChevronRight size={14} />
                </Link>
              </div>
              <section>
                <div className="booking-label">
                  <h2>
                    Needs your response <span>{pending.length}</span>
                  </h2>
                  <span>
                    Unanswered requests expire after 48h, or 2h before the call
                  </span>
                </div>
                {pending.length ? (
                  pending.map((b) => (
                    <BookingCard
                      key={b.id}
                      booking={b}
                      accept={accept}
                      decline={decline}
                      details={details}
                    />
                  ))
                ) : (
                  <p className="panel book-empty">
                    You’re all caught up with {group.toLowerCase()}.
                  </p>
                )}
              </section>
              <section>
                <div className="booking-label">
                  <h2>
                    Upcoming <span>{upcoming.length}</span>
                  </h2>
                </div>
                <CallList calls={upcoming} details={details} />
                {upcoming.length > 0 && (
                  <button
                    className="cancel-call btn btn-sm"
                    onClick={() => setPopup({ action: 'cancelAll' })}
                  >
                    Cancel all upcoming calls
                  </button>
                )}
              </section>
            </div>
            <aside className="booking-aside">
              <NextCall call={upcoming[0]} />
              <button
                className="panel brand-summary"
                onClick={() =>
                  setParams({ group: group === 'Fans' ? 'Brands' : 'Fans' })
                }
              >
                <Handshake size={18} />
                <span>View {group === 'Fans' ? 'brand' : 'fan'} requests</span>
                <ChevronRight size={15} />
              </button>
              <button
                className="btn btn-dark"
                onClick={() => setPopup({ action: 'schedule' })}
              >
                <Handshake size={16} /> Schedule a brand call
              </button>
              <BookingLink inline />
              <small className="book-muted">
                Preview data · Calls and payments are simulated.
              </small>
            </aside>
          </div>
        </>
      )}
      {popup?.action === 'schedule' && (
        <ScheduleCall
          close={close}
          save={(b) => commit([...bookings, b], b.name + ' added to Upcoming')}
        />
      )}
      {popup?.action === 'details' && selected && (
        <BookingDetails
          booking={selected}
          close={close}
          accept={accept}
          decline={decline}
          cancel={cancel}
        />
      )}
      {popup?.action === 'decline' && selected?.status === 'pending' && (
        <DeclineDialog
          booking={selected}
          close={close}
          submit={(reason) => reject(selected, reason)}
        />
      )}
      {(popup?.action === 'cancelAll' || popup?.action === 'cancel') && (
        <Modal title="Cancel calls" onClose={close}>
          <h2>
            {selected
              ? 'Cancel your call with ' + selected.name + '?'
              : 'Cancel all upcoming calls?'}
          </h2>
          <p>
            {selected ? 'This call' : upcoming.length + ' calls'} will move to your
            booking history. No real notifications or refunds will be sent in this
            preview.
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={close}>
              Go back
            </button>
            <button className="btn btn-danger" onClick={confirmCancel}>
              {selected ? 'Cancel call' : 'Cancel all calls'}
            </button>
          </div>
        </Modal>
      )}
      {notice && (
        <div className="book-notice" role="status">
          <CheckCircle2 size={17} />
          {notice.text}
          {notice.undo && (
            <button
              onClick={() => {
                saveBookings(notice.undo!);
                setNotice(null);
              }}
            >
              Undo
            </button>
          )}
          <button aria-label="Dismiss" onClick={() => setNotice(null)}>
            <X size={15} />
          </button>
        </div>
      )}
    </>
  );
}
