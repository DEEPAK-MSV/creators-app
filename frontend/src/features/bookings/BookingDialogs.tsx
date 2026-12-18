import { useState } from 'react';
import { CalendarDays, Video, Wallet, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import Modal from '../../components/Modal';
import { useBookings } from './BookingContext';
import { Avatar, ResponseTime, SlotWarning, type RequestActions } from './BookingCard';
import { dateText, interval, money, minute } from './model';
import type { Booking, Decline } from './types';

type Props = { booking: Booking; close: () => void };
export function BookingDetails({
  booking: b,
  close,
  accept,
  decline,
  cancel,
}: Props & RequestActions & { cancel: (b: Booking) => void }) {
  const { timezone, now } = useBookings();
  const pending = b.status === 'pending';
  const refunded =
    b.status === 'declined' || b.status === 'cancelled' || b.status === 'expired';
  return (
    <Modal title="Call details" drawer onClose={close}>
      <div className="detail-person">
        <Avatar booking={b} />
        <div>
          <h2>{b.name}</h2>
          <p>
            @{b.handle} · {b.group === 'Fans' ? 'Fan' : 'Brand'}
          </p>
          {pending ? (
            <ResponseTime booking={b} />
          ) : (
            <span className="call-status">{b.status}</span>
          )}
        </div>
      </div>
      <div className="detail-line">
        {b.kind === 'Video' ? <Video /> : <Phone />}
        <div>
          <small>Call</small>
          <strong>
            {b.kind} call · {b.duration} min
          </strong>
        </div>
      </div>
      <div className="detail-line">
        <CalendarDays />
        <div>
          <small>When</small>
          <strong>
            {dateText(b.startsAt, timezone)} · {interval(b, timezone)}
          </strong>
          <p>{timezone}</p>
          {pending && <SlotWarning booking={b} />}
        </div>
      </div>
      <div className="detail-line">
        <Wallet />
        <div>
          <small>Payment preview</small>
          <strong>
            {money(b.amount)} {refunded ? 'refunded' : 'paid'}
          </strong>
          {pending && (
            <p>Held until you accept. Automatically refunded if you decline.</p>
          )}
        </div>
      </div>
      <div className="detail-note">
        <strong>Message from {b.name.split(' ')[0]}</strong>
        <p>“{b.message}”</p>
      </div>
      {b.decline && (
        <div className="detail-note">
          <strong>{b.decline.reason}</strong>
          <p>{b.decline.message}</p>
          {b.decline.sendLink && <p>Booking link included</p>}
        </div>
      )}
      <div className="modal-actions">
        {pending ? (
          <>
            <button className="btn cancel-call" onClick={() => decline(b)}>
              Decline
            </button>
            <button className="btn btn-dark" onClick={() => accept(b)}>
              Accept
            </button>
          </>
        ) : b.status === 'accepted' ? (
          <>
            <button className="btn cancel-call" onClick={() => cancel(b)}>
              Cancel call
            </button>
            {b.startsAt - now <= 10 * minute && (
              <Link to={'/calls/' + b.id + '/lobby'} className="btn btn-dark">
                Join call
              </Link>
            )}
          </>
        ) : (
          <button className="btn" onClick={close}>
            Close
          </button>
        )}
      </div>
    </Modal>
  );
}

const reasons = [
  'I’m not available then',
  'Not something I offer',
  'Fully booked this week',
  'Other',
];
export function DeclineDialog({
  booking: b,
  close,
  submit,
}: Props & { submit: (reason: Decline) => void }) {
  const { timezone } = useBookings();
  const [reason, setReason] = useState(reasons[0]);
  const [message, setMessage] = useState('');
  const [sendLink, setSendLink] = useState(true);
  const name = b.name.split(' ')[0];
  return (
    <Modal title="Decline request" onClose={close}>
      <header>
        <h2>Decline {name}’s request?</h2>
        <p className="book-muted">
          {dateText(b.startsAt, timezone)} · {interval(b, timezone)} · {b.kind} ·{' '}
          {money(b.amount)}
        </p>
      </header>
      <div>
        <strong>Reason</strong>
        <div className="decline-reasons">
          {reasons.map((text) => (
            <button
              key={text}
              aria-pressed={reason === text}
              onClick={() => setReason(text)}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
      <label className="decline-message">
        <strong>Message for {name}</strong> (optional)
        <small>{name} will see this. A short note on why helps.</small>
        <textarea
          placeholder={
            'Sorry ' +
            name +
            ', I’m travelling that day — would love to chat another time!'
          }
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={300}
        />
        <span>{message.length} / 300</span>
      </label>
      <label className="decline-check">
        <input
          type="checkbox"
          checked={sendLink}
          onChange={(e) => setSendLink(e.target.checked)}
        />
        Send my booking link so {name} can pick another time
      </label>
      <p className="detail-note">
        Preview · {name} gets {money(b.amount)} back automatically. The slot opens up
        for others.
      </p>
      <div className="modal-actions">
        <button className="btn" onClick={close}>
          Cancel
        </button>
        <button
          className="btn btn-danger"
          onClick={() => submit({ reason, message, sendLink })}
        >
          Decline request
        </button>
      </div>
    </Modal>
  );
}
