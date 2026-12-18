import { useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BadgeCheck,
  CalendarDays,
  Globe,
  Handshake,
  LockKeyhole,
  Video,
} from 'lucide-react';
import AuthDialog from '../features/auth/AuthDialog';
import '../features/auth/landing.css';

const features = [
  {
    id: 'website',
    title: 'Your website',
    icon: Globe,
    text: 'Choose a name, font and color. Share one link to your work and upcoming events.',
  },
  {
    id: 'bookings',
    title: 'Bookings',
    icon: CalendarDays,
    text: 'Set your hours and prices for video and voice calls. Decide which requests to accept.',
  },
  {
    id: 'memberships',
    title: 'Memberships',
    icon: LockKeyhole,
    text: 'Give subscribers a closer look at your process with exclusive posts and live sessions.',
  },
  {
    id: 'brands',
    title: 'Brand calls',
    icon: Handshake,
    text: 'Invite brands to book time with you to discuss collaborations, timelines and budgets.',
  },
];

export function LandingPage() {
  const { pathname } = useLocation();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (root.current) root.current.inert = pathname !== '/';
  }, [pathname]);

  return (
    <main className="creator-landing" ref={root}>
      <header className="landing-header">
        <Link to="/" className="landing-brand">
          Creators.app
        </Link>
        <nav aria-label="Explore Creators.app">
          {features.map((feature) => (
            <a
              key={feature.id}
              href={'#' + feature.id}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(feature.id)?.scrollIntoView();
              }}
            >
              {feature.title}
            </a>
          ))}
        </nav>
        <div className="landing-account">
          <Link to="/login">Sign In</Link>
          <Link className="landing-primary" to="/login?intent=join">
            Join as a Creator
          </Link>
        </div>
      </header>
      <section className="landing-hero">
        <span>Websites for creators</span>
        <h1>
          Give your work
          <br />a home of its own.
        </h1>
        <p>
          Share your latest posts, offer memberships and book paid calls with your
          audience, all on one website.
        </p>
        <div>
          <Link className="landing-primary" to="/login?intent=join">
            Get Started
          </Link>
          <a
            className="landing-secondary"
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('features')?.scrollIntoView();
            }}
          >
            Learn More
          </a>
        </div>
      </section>
      <section className="landing-preview" aria-label="Example creator website">
        <div className="landing-preview-bar">
          <span aria-hidden="true">● ● ●</span>
          creators.app/maya
        </div>
        <div className="landing-cover">
          <div className="landing-profile">
            <img src={import.meta.env.BASE_URL + 'images/creator.webp'} alt="" />
            <h2>
              Maya Chen <BadgeCheck size={22} fill="#593bf6" color="white" />
            </h2>
            <p>Yoga teacher &amp; wellness coach</p>
          </div>
          <div className="landing-call">
            <Video size={22} />
            <div>
              <strong>Private yoga session</strong>
              <span>Video call · 30 min</span>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-features" id="features" aria-label="What you can do">
        {features.map(({ id, icon: Icon, title, text }) => (
          <article key={id} id={id}>
            <Icon size={24} />
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default function LoginPage() {
  const { pathname } = useLocation();
  return (
    <>
      <LandingPage />
      {pathname !== '/' && <AuthDialog key={pathname} />}
    </>
  );
}
