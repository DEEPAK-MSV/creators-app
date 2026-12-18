import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ChevronRight,
  ChevronsUpDown,
  Home,
  Handshake,
  Menu,
  MessageCircleMore,
  Wallet,
  GraduationCap,
  ChartNoAxesColumn,
  LogOut,
  UserRound,
  X,
  Zap,
  Clock3,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useCreator } from '../creator/CreatorContext';
import { useBookings } from '../bookings/BookingContext';
import Modal from '../../components/Modal';
import CallReminder from './CallReminder';
import './dashboard.css';

const sections = [
  {
    heading: 'Overview',
    links: [
      { label: 'Home', icon: Home, path: '/dashboard' },
      { label: 'Bookings', icon: CalendarDays, path: '/dashboard/bookings' },
      { label: 'Messages', icon: MessageCircleMore },
      { label: 'Analytics', icon: ChartNoAxesColumn },
    ],
  },
  {
    heading: 'Main',
    links: [
      { label: 'Brands & Work', icon: Handshake },
      { label: 'DM Automation', icon: Zap },
      { label: 'Scheduling Posts', icon: Clock3 },
    ],
  },
  {
    heading: 'More',
    links: [
      { label: 'Wallet & Earnings', icon: Wallet },
      { label: 'Learn & Earn', icon: GraduationCap },
    ],
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { profile } = useCreator();
  const { bookings } = useBookings();
  const location = useLocation();

  const [nav, setNav] = useState(false);
  const [account, setAccount] = useState(false);
  const [section, setSection] = useState('');
  const fullName = profile!.firstName + ' ' + profile!.lastName;
  const brands = bookings.filter(
    (b) => b.group === 'Brands' && b.status === 'pending',
  ).length;
  useEffect(() => {
    setNav(false);
    setAccount(false);
    setSection('');
  }, [location.key]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccount(false);
        setNav(false);
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  const logo = (
    <Link to="/dashboard" className="dash-logo">
      <span />
      Creators.app
    </Link>
  );
  return (
    <div className="dashboard">
      <header className="dash-header">
        <button onClick={() => setNav(true)} aria-label="Open navigation">
          <Menu />
        </button>
        {logo}
      </header>
      {nav && (
        <button
          aria-label="Close navigation"
          className="dash-shade"
          onClick={() => setNav(false)}
        />
      )}
      <aside className={'dash-sidebar' + (nav ? ' is-open' : '')}>
        <div className="dash-brand">
          {logo}
          <button aria-label="Close menu" onClick={() => setNav(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="dash-label">Your website</div>
        <Link to="/onboarding/website" className="dash-site panel">
          <span className="dash-initials">
            {profile!.firstName[0]}
            {profile!.lastName[0]}
          </span>
          <span>creators.app/{profile!.username}</span>
          <ChevronRight size={17} />
        </Link>
        <nav aria-label="Dashboard">
          {sections.map(({ heading, links }) => (
            <div key={heading}>
              <div className="dash-label">{heading}</div>
              {links.map((item) => {
                const Icon = item.icon;
                const body = (
                  <>
                    <Icon size={16} strokeWidth={1.5} />
                    {item.label}
                    {item.label === 'Brands & Work' && brands > 0 && (
                      <span className="dash-count">{brands}</span>
                    )}
                  </>
                );
                return 'path' in item && item.path ? (
                  <NavLink
                    key={item.label}
                    end={item.path === '/dashboard'}
                    to={item.path}
                  >
                    {body}
                  </NavLink>
                ) : (
                  <button
                    key={item.label}
                    onClick={() => {
                      setSection(item.label);
                      setNav(false);
                    }}
                  >
                    {body}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="dash-profile">
          {account && (
            <div className="panel dash-account">
              <Link to="/onboarding/profile">
                <UserRound size={16} /> Edit profile
              </Link>
              <Link to="/logout" replace>
                <LogOut size={16} />
                Sign out
              </Link>
            </div>
          )}
          <button
            className="dash-user panel"
            aria-expanded={account}
            onClick={() => setAccount(!account)}
          >
            <img src={profile!.photo} alt="" />
            <span>
              <strong>{fullName}</strong>
              <small>{user?.email}</small>
            </span>
            <ChevronsUpDown size={18} />
          </button>
        </div>
      </aside>
      <main className="dash-main" onClick={() => setAccount(false)}>
        <Outlet />
      </main>
      {section && (
        <Modal title={section} onClose={() => setSection('')}>
          <h2>{section}</h2>
          {section === 'Brands & Work' ? (
            <>
              <p>
                {brands
                  ? brands + ' brand requests awaiting your response.'
                  : 'No pending brand requests.'}
              </p>
              <Link className="btn btn-dark" to="/dashboard/bookings?group=Brands">
                View brand bookings
              </Link>
            </>
          ) : (
            <p>
              This section isn’t part of the current preview. You can manage your
              creator website and bookings from the dashboard.
            </p>
          )}
        </Modal>
      )}
      <CallReminder />
    </div>
  );
}
