import { ArrowUpRight, CalendarDays, Check, Handshake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCreator } from '../creator/CreatorContext';

export default function FirstBooking() {
  const { storageKey } = useCreator();
  const started = !!localStorage.getItem(storageKey + ':availability');
  const next = started
    ? '/dashboard/bookings/pricing'
    : '/dashboard/bookings/availability';
  return (
    <>
      <header className="dash-heading">
        <div>
          <h1>Bookings</h1>
          <p>Get booked for 1:1 calls by fans and brands.</p>
        </div>
      </header>
      <section className="setup-hero">
        <div className="setup-copy">
          <span>BOOKINGS · 1:1 CALLS</span>
          <h2>
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p>
            Fans book paid video or voice calls with you. Brands book calls to talk
            collabs. You set the hours and prices — and approve every request.
          </p>
          <Link className="btn" to={next}>
            {started ? 'Continue setup' : 'Set up bookings'} <ArrowUpRight size={16} />
          </Link>
          <small>
            Takes about 3 minutes. Nothing goes live until you share your link.
          </small>
        </div>
        <div className="setup-art" aria-hidden="true">
          <div className="setup-ticket">
            <div>
              <span>P</span>
              <strong>
                Priya Sharma<small>Video · 30 min · Thu 4:00 PM</small>
              </strong>
              ₹1,500
            </div>
            <div>
              <span>Decline</span>
              <span>Accept</span>
            </div>
          </div>
          <div className="setup-nike">
            <Handshake size={16} /> Nike wants a collab call
          </div>
        </div>
      </section>
      <section className="panel setup-steps">
        <header>
          <strong>GET STARTED · 2 STEPS</strong>
          <progress aria-label="Booking setup" max="2" value={started ? 1 : 0} />
          {started ? 1 : 0} of 2 done
        </header>
        <div>
          <article>
            <span>{started ? <Check size={16} /> : 1}</span>
            <h3>Set your hours & prices</h3>
            <p>
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <Link className="btn btn-dark btn-sm" to={next}>
              <CalendarDays size={14} />
              {started ? 'Set prices' : 'Set hours & prices'}
            </Link>
          </article>
          <article>
            <span>2</span>
            <h3>
              Let AI take brand calls <small>Optional</small>
            </h3>
            <p>
              Your AI agent talks in your voice, finds out budget and timeline, and
              sends you a summary.
            </p>
            <small>Coming soon</small>
          </article>
        </div>
      </section>
    </>
  );
}
