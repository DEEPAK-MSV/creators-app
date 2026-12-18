import { useState, type CSSProperties } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BadgeCheck, CreditCard, Image, Link2, Pin, Send } from 'lucide-react';
import { useCreator } from '../creator/CreatorContext';
import './website.css';

const colors = {
  Purple: '#5430ff',
  Charcoal: '#16161a',
  Orange: '#ff5200',
  Red: '#ed291d',
};
const fonts = ['Geist', 'Figtree', 'DM Sans', 'Urbanist'];
const defaults = { color: colors.Purple, font: fonts[0] };

function SitePreview({ color, font }: typeof defaults) {
  const { profile } = useCreator();
  if (!profile) return null;
  const theme = {
    '--preview-color': color,
    fontFamily: '"' + font + '", sans-serif',
  } as CSSProperties;

  return (
    <section className="site-preview" aria-label="Website preview">
      <div className="preview-address">
        <i />
        <i />
        <i />
        <span>creators.app/{profile.username}</span>
      </div>
      <div className="preview-scroll" style={theme} tabIndex={0}>
        <div className="preview-nav">
          <u>Home</u>
          <span>Exclusive</span>
          <span>Log In</span>
          <span className="preview-action">Join</span>
          <Send size={11} />
        </div>
        <div className="preview-columns">
          <div>
            <div className="preview-bio">
              <img
                className="preview-cover"
                src={import.meta.env.BASE_URL + 'images/yoga.webp'}
                alt=""
              />
              <img className="preview-avatar" src={profile.photo} alt="" />
              <strong>
                {profile.firstName} {profile.lastName} <BadgeCheck size={11} />
              </strong>
              <p>
                Yoga teacher & wellness coach · Slow living advocate. Sharing what’s
                helping me build a life that feels good, one mindful step at a time.
              </p>
              <div>
                <span className="preview-action">Send Enquiry</span>
                <span>Connect</span>
              </div>
            </div>
            <div className="preview-highlights">
              <b>Highlights</b>
              <div>
                {[
                  ['Yoga', import.meta.env.BASE_URL + 'images/yoga.webp'],
                  ['Recipes', import.meta.env.BASE_URL + 'images/coffee.webp'],
                  ['Studio', import.meta.env.BASE_URL + 'images/studio.webp'],
                  ['Q&A', profile.photo],
                  ['Travel', import.meta.env.BASE_URL + 'images/yoga.webp'],
                ].map(([label, image]) => (
                  <span key={label}>
                    <img src={image} alt="" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="preview-feed">
            <div className="preview-filters">
              <span>All</span>
              <span>Members Only</span>
              <span>Public</span>
            </div>
            <b>Recent</b>
            <small>
              <Pin size={10} /> Pinned · 1h ago
            </small>
            <div className="preview-photos">
              <img src={import.meta.env.BASE_URL + 'images/studio.webp'} alt="" />
              <img src={import.meta.env.BASE_URL + 'images/coffee.webp'} alt="" />
              <img src={import.meta.env.BASE_URL + 'images/yoga.webp'} alt="" />
              <img src={profile.photo} alt="" />
              <span>+3</span>
            </div>
            <p>Sunday market haul + what’s in my studio bag this week</p>
            <small>2h ago</small>
            <p>
              Three things I wish someone told me before my first year of teaching yoga.
              Your body will not look like your students’ bodies, rest is a practice,
              and the…
              <strong>see more</strong>
            </p>
            <small>5h ago</small>
            <div className="preview-photos">
              <img src={import.meta.env.BASE_URL + 'images/yoga.webp'} alt="" />
              <img src={import.meta.env.BASE_URL + 'images/studio.webp'} alt="" />
              <img src={import.meta.env.BASE_URL + 'images/coffee.webp'} alt="" />
            </div>
            <p>Studio shoot</p>
          </div>
          <div className="preview-subscriptions">
            <div className="preview-event">
              <small>● &nbsp; UPCOMING EVENT</small>
              <strong>Live Q&A · Building a Slow Morning Routine</strong>
              <span>Set Reminder</span>
            </div>
            <b>Subscriptions</b>
            {[
              ['Community', '199', 'Community posts & Lives'],
              ['Inner Circle', '599', 'Everything + 1:1 access'],
            ].map(([name, price, description]) => (
              <div key={name} className="preview-plan">
                <b>{name}</b>
                <strong>
                  ₹{price} <small>/mo</small>
                </strong>
                <small>{description}</small>
                <span className="preview-action">Subscribe</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function WebsiteSetup() {
  const { profile, website, saveWebsite } = useCreator();
  const [color, setColor] = useState(website?.color ?? defaults.color);
  const [font, setFont] = useState(website?.font ?? defaults.font);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (!profile) return <Navigate to="/onboarding/profile" replace />;

  function finish(skip = false) {
    try {
      saveWebsite(skip ? (website ?? defaults) : { color, font });
      navigate('/dashboard', { replace: true });
    } catch {
      setError(
        'Unable to save this theme. Please check your browser storage and retry.',
      );
    }
  }

  return (
    <main className="site-setup">
      <header>
        <h1>Here's your website</h1>
        <p>Preview and customize the look — you can always change this later.</p>
      </header>
      <div className="site-editor">
        <SitePreview color={color} font={font} />
        <div className="site-settings">
          <div className="site-options">
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>
            <fieldset className="site-colors">
              <legend>Color</legend>
              {Object.entries(colors).map(([name, hex]) => (
                <label key={name}>
                  <input
                    type="radio"
                    name="color"
                    value={hex}
                    style={{ backgroundColor: hex }}
                    checked={color === hex}
                    onChange={() => setColor(hex)}
                  />
                  {name}
                </label>
              ))}
            </fieldset>
            <fieldset className="site-fonts">
              <legend>Font</legend>
              {fonts.map((name) => (
                <label key={name} style={{ fontFamily: '"' + name + '", sans-serif' }}>
                  <input
                    type="radio"
                    name="font"
                    value={name}
                    checked={font === name}
                    onChange={() => setFont(name)}
                  />
                  <span aria-hidden="true">Aa</span>
                  {name}
                </label>
              ))}
            </fieldset>
          </div>
          <div className="site-features">
            <p>
              <Image size={18} /> Post exclusive content for your subscribers
            </p>
            <p>
              <CreditCard size={18} /> Sell memberships & one-off unlocks
            </p>
            <p>
              <Link2 size={18} /> Replace every other bio link with this one
            </p>
          </div>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="site-finish">
        <button type="button" onClick={() => finish()}>
          {website ? 'Save Changes' : 'Complete Building the Website'}
        </button>
        <button type="button" onClick={() => finish(true)}>
          {website ? 'Back to Dashboard' : 'Skip to Dashboard'}
        </button>
      </div>
    </main>
  );
}
