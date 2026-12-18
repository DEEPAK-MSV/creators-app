import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { useBookings } from '../features/bookings/BookingContext';
import { minute, clock } from '../features/bookings/model';
import { useCreator } from '../features/creator/CreatorContext';
import { Avatar } from '../features/bookings/BookingCard';
import '../features/bookings/preview.css';

const base = '/dashboard/bookings';
export default function CallPage({ lobby = false }: { lobby?: boolean }) {
  const { id } = useParams();
  const { profile } = useCreator();
  const navigate = useNavigate();
  const { bookings, saveBookings, now, timezone } = useBookings();
  const b = bookings.find((item) => item.id === Number(id));
  const { state } = useLocation();
  const [mic, setMic] = useState(!!state?.mic);
  const [video, setVideo] = useState(!!state?.video);
  if (!b || b.status !== 'accepted' || b.startsAt - now > 10 * minute)
    return <Navigate to={base} replace />;
  function end() {
    saveBookings(
      bookings.map((item) =>
        item.id === Number(id) ? { ...item, status: 'completed' } : item,
      ),
    );
    navigate(base + '/history', {
      replace: true,
      state: { notice: 'Preview ended · Call moved to history' },
    });
  }
  return (
    <main className="call-room">
      <header>
        <h1>
          {lobby ? 'Lobby' : 'Call'} with {b.name}
        </h1>
        <p>
          {b.kind} · {b.duration} min · {clock(b.startsAt, timezone)}
        </p>
      </header>
      <section>
        {!lobby && (
          <div>
            <Avatar booking={b} />
            <strong>{b.name}</strong>
          </div>
        )}
        <div>
          {video ? (
            <img className="book-avatar" src={profile!.photo} alt="" />
          ) : (
            <VideoOff size={44} />
          )}
          <strong>You {mic ? '' : '· Muted'}</strong>
        </div>
      </section>
      <p>Local preview only. Your camera and microphone are not being accessed.</p>
      <footer>
        <button
          className="btn"
          onClick={() => setMic(!mic)}
          aria-pressed={mic}
          aria-label="Microphone"
        >
          {mic ? <Mic /> : <MicOff />}
        </button>
        {b.kind === 'Video' && (
          <button
            className="btn"
            onClick={() => setVideo(!video)}
            aria-label="Camera"
            aria-pressed={video}
          >
            {video ? <Video /> : <VideoOff />}
          </button>
        )}
        {lobby ? (
          <>
            <Link className="btn" to={base}>
              Back
            </Link>
            <Link className="btn btn-dark" to={'/calls/' + id} state={{ mic, video }}>
              Join call
            </Link>
          </>
        ) : (
          <button className="btn btn-danger" onClick={end}>
            <PhoneOff size={17} />
            End call
          </button>
        )}
      </footer>
    </main>
  );
}
