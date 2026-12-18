import { useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Globe,
  IndianRupee,
  Phone,
  Video,
  Shield,
} from 'lucide-react';
import { useCreator } from '../features/creator/CreatorContext';
import BookingLink from '../features/bookings/BookingLink';
import {
  loadAvailability,
  type AvailabilitySettings,
} from '../features/availability/settings';
import WeeklyHours from '../features/availability/WeeklyHours';
import BookingRules from '../features/availability/BookingRules';
import UnavailableDays from '../features/availability/UnavailableDays';
import Modal from '../components/Modal';
import '../features/availability/availability.css';

const bookingsPath = '/dashboard/bookings';
const availabilityPath = bookingsPath + '/availability';
const pricingPath = bookingsPath + '/pricing';
const callTypes = [
  { key: 'video', label: 'Video call', duration: 30, Icon: Video },
  { key: 'voice', label: 'Voice call', duration: 15, Icon: Phone },
] as const;

const intl = Intl as typeof Intl & {
  supportedValuesOf?: (key: 'timeZone') => string[];
};
const zones = new Set([
  'Asia/Kolkata',
  'UTC',
  ...(intl.supportedValuesOf?.('timeZone') ?? [
    'Asia/Dubai',
    'Asia/Singapore',
    'Europe/London',
    'Europe/Paris',
    'America/New_York',
    'America/Los_Angeles',
    'Australia/Sydney',
  ]),
]);

function invalidPrices(prices: AvailabilitySettings['prices']) {
  return Object.values(prices).some((p) => p < 1 || !Number.isSafeInteger(p));
}

function Pricing({
  prices,
  onChange,
}: {
  prices: AvailabilitySettings['prices'];
  onChange: (prices: AvailabilitySettings['prices']) => void;
}) {
  return (
    <section className="panel av-pricing">
      <h2>Call prices</h2>
      <p>Set what fans pay for each private call. Enter prices in whole rupees.</p>
      {callTypes.map(({ key, label, duration, Icon }) => (
        <label key={key}>
          <span className="av-type">
            <Icon size={18} />
          </span>
          <span>
            {label}
            <small>{duration} minutes</small>
          </span>
          <span className="av-price-input">
            ₹
            <input
              aria-label={label + ' price in rupees'}
              inputMode="numeric"
              type="number"
              min={1}
              value={prices[key] || ''}
              placeholder="0"
              onChange={(e) => onChange({ ...prices, [key]: Number(e.target.value) })}
            />
          </span>
        </label>
      ))}
      {invalidPrices(prices) && (
        <p role="alert" className="av-error">
          Enter a positive whole number for each call price.
        </p>
      )}
      <div className="av-info">
        <Shield size={15} />
        Changes only apply to new bookings. Confirmed calls keep their original price.
      </div>
    </section>
  );
}

export default function AvailabilityPage() {
  const location = useLocation();
  // Re-read the saved settings when switching tabs, including after a discard.
  return (
    <Settings key={location.pathname} pricing={location.pathname === pricingPath} />
  );
}

function Settings({ pricing }: { pricing: boolean }) {
  const { configured, setConfigured, storageKey } = useCreator();
  const navigate = useNavigate();
  const [saved] = useState(() => loadAvailability(storageKey));
  const [settings, setSettings] = useState(saved);
  const [error, setError] = useState('');
  const dirty = JSON.stringify(saved) !== JSON.stringify(settings);
  const canSave = (!configured || dirty) && !invalidPrices(settings.prices);
  const leaving = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  );
  const switching =
    blocker.state === 'blocked' &&
    blocker.location.pathname === (pricing ? availabilityPath : pricingPath);
  const tab = pricing ? 'Pricing' : 'Availability';

  const prompt = 'Save changes to ' + tab.toLowerCase() + '?';
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (patch: Partial<AvailabilitySettings>) => {
    setSettings({ ...settings, ...patch });
    setError('');
  };

  function save() {
    if (!canSave) return;
    try {
      localStorage.setItem(storageKey + ':availability', JSON.stringify(settings));
      if (pricing && !configured) setConfigured(true);
    } catch {
      setError('Your settings couldn’t be saved. Check browser storage and try again.');
      return;
    }
    leaving.current = true;
    if (blocker.state === 'blocked') {
      blocker.proceed();
    } else if (!configured && !pricing) {
      navigate(pricingPath);
    } else {
      const notice = !configured
        ? 'Bookings set up. Your hours and prices are saved.'
        : tab + ' saved. Your existing bookings stay the same.';
      navigate(bookingsPath, { state: { notice } });
    }
  }

  return (
    <div className="av-page">
      <Link className="av-back" to={bookingsPath}>
        <ArrowLeft size={15} />
        Bookings
      </Link>
      <header className="av-header">
        <div>
          <h1>Availability &amp; pricing</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="av-actions">
          {!pricing && (
            <label className="av-zone">
              <Globe size={14} />
              <select
                value={settings.timezone}
                aria-label="Time zone"
                onChange={(e) => update({ timezone: e.target.value })}
              >
                {Array.from(zones).map((zone) => (
                  <option key={zone} value={zone}>
                    {zone === 'Asia/Kolkata'
                      ? 'Asia/Kolkata (IST)'
                      : zone.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button className="btn btn-dark" disabled={!canSave} onClick={save}>
            {pricing
              ? 'Save pricing'
              : configured
                ? 'Save availability'
                : 'Save & set prices'}
          </button>
        </div>
      </header>
      {error && (
        <p role="alert" className="av-error">
          {error}
        </p>
      )}
      <nav className="av-tabs" aria-label="Booking settings">
        <Link to={availabilityPath} aria-current={!pricing ? 'page' : undefined}>
          <CalendarDays size={15} />
          Availability
        </Link>
        <Link to={pricingPath} aria-current={pricing ? 'page' : undefined}>
          <IndianRupee size={15} />
          Pricing
        </Link>
      </nav>
      <div className="av-grid">
        {pricing ? (
          <Pricing prices={settings.prices} onChange={(prices) => update({ prices })} />
        ) : (
          <WeeklyHours days={settings.days} onChange={(days) => update({ days })} />
        )}
        <div className="av-side">
          {!pricing && (
            <>
              <UnavailableDays
                timezone={settings.timezone}
                blocked={settings.blocked}
                onChange={(blocked) => update({ blocked })}
              />
              <BookingRules
                rules={settings.rules}
                onChange={(rules) => update({ rules })}
              />
            </>
          )}
          <section className="panel av-barter">
            <h2>Barter collaborations</h2>
            <p>
              Brands can offer a product exchange instead of a paid collaboration if you
              have fewer than 10,000 Instagram followers.
            </p>
            <strong>You handle barter calls yourself.</strong>
            <p>Your AI agent doesn’t take these calls.</p>
          </section>
        </div>
      </div>
      <BookingLink />
      {blocker.state === 'blocked' && (
        <Modal title={prompt} onClose={blocker.reset}>
          <h2>{prompt}</h2>
          <p>
            {switching
              ? 'Save your changes before switching to ' +
                (pricing ? 'Availability' : 'Pricing') +
                ', or they’ll be lost.'
              : 'If you leave now, your changes won’t be saved.'}
          </p>
          {error && (
            <p className="av-error" role="alert">
              {error}
            </p>
          )}
          {!canSave && (
            <p className="av-error">Keep editing to correct the price before saving.</p>
          )}
          <div className="av-actions av-leave">
            <button className="btn" onClick={blocker.proceed}>
              Discard
            </button>
            <button className="btn btn-dark" onClick={save} disabled={!canSave}>
              {switching ? 'Save ' + tab.toLowerCase() : 'Save and leave'}
            </button>
          </div>
          <button className="av-link av-stay" onClick={blocker.reset}>
            {switching ? 'Stay on ' + tab : 'Keep editing'}
          </button>
        </Modal>
      )}
    </div>
  );
}
