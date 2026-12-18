import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { useCreator } from '../features/creator/CreatorContext';
import { useBookings } from '../features/bookings/BookingContext';

export default function HomePage() {
  const { profile, configured } = useCreator();
  const { bookings } = useBookings();
  const count = bookings.filter((b) => b.status === 'pending').length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  return (
    <div className="dash-home">
      <header className="dash-heading">
        <div>
          <h1>
            Good {greeting}, {profile!.firstName}
          </h1>
          <p>Here’s what’s happening with your page today.</p>
        </div>
      </header>
      <section className="dash-welcome">
        <div>
          <small>BOOKINGS · 1:1 CALLS</small>
          <h2>
            {configured
              ? count
                ? count +
                  ' booking ' +
                  (count === 1 ? 'request needs' : 'requests need') +
                  ' your response'
                : 'You’re all caught up'
              : 'Get booked for 1:1 calls'}
          </h2>
          <p>
            {configured
              ? 'Review requests from fans and brands, or check your next call.'
              : 'Choose when you’re available, set your prices and start taking requests from fans and brands.'}
          </p>
          <Link className="btn" to="/dashboard/bookings">
            {configured ? 'View bookings' : 'Set up bookings'}
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <img src={profile!.photo} alt="" />
      </section>
      <div className="dash-home-grid">
        <Link className="panel" to="/onboarding/website">
          <strong>
            Your website
            <ChevronRight size={17} />
          </strong>
          <span>creators.app/{profile!.username}</span>
        </Link>
        <Link className="panel" to="/dashboard/bookings/availability">
          <strong>
            Availability & pricing
            <ChevronRight size={17} />
          </strong>
          <span>Manage your weekly hours and call prices</span>
        </Link>
      </div>
    </div>
  );
}
