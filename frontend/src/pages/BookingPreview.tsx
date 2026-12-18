import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, Phone, Video } from 'lucide-react';
import {
  dayNames,
  formatTime,
  loadAvailability,
} from '../features/availability/settings';
import { useCreator } from '../features/creator/CreatorContext';
import { money } from '../features/bookings/model';
import '../features/bookings/preview.css';

export default function BookingPreview() {
  const { profile, website, storageKey } = useCreator();
  const { username } = useParams();
  const { timezone, prices, days, blocked } = loadAvailability(storageKey);
  const [kind, setKind] = useState('video');
  if (profile?.username !== username)
    return <Navigate to="/dashboard/bookings" replace />;
  return (
    <main
      className="booking-preview"
      style={{ fontFamily: website!.font + ', sans-serif' }}
    >
      <Link className="book-link" to="/dashboard/bookings">
        <ArrowLeft size={16} />
        Back to bookings
      </Link>
      <section className="panel">
        <img src={profile!.photo} alt="" />
        <h1>
          {profile!.firstName} {profile!.lastName}
        </h1>
        <p>1:1 calls · Booking page preview</p>
        <div>
          <button
            className="btn"
            aria-pressed={kind === 'video'}
            onClick={() => setKind('video')}
          >
            <Video size={16} /> Video · 30 min
          </button>
          <button
            className="btn"
            aria-pressed={kind === 'voice'}
            onClick={() => setKind('voice')}
          >
            <Phone size={16} /> Voice · 15 min
          </button>
        </div>
        <strong style={{ color: website!.color }}>
          {money(kind === 'video' ? prices.video : prices.voice)}
        </strong>
        <h2>Weekly hours · {timezone}</h2>
        {days.map((day, i) => (
          <p className="preview-hours" key={i}>
            <b>{dayNames[i]}</b>
            <span>
              {day.enabled
                ? day.slots
                    .map((s) => formatTime(s.start) + ' – ' + formatTime(s.end))
                    .join(', ')
                : 'Unavailable'}
            </span>
          </p>
        ))}
        {blocked.length > 0 && (
          <>
            <h2>Unavailable dates</h2>
            {blocked.map((d) => (
              <p key={d.start}>
                {d.start} – {d.end}
              </p>
            ))}
          </>
        )}
        <small>
          Only visible in this browser. No public booking page has been published.
        </small>
      </section>
    </main>
  );
}
