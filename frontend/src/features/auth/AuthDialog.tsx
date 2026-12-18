import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Mail, Smartphone, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  appleSignIn,
  creatorSession,
  emailAuth,
  firebaseReady,
  googleSignIn,
  requestPhoneCode,
  resetPassword,
} from '../../lib/firebase';
import { useLoading, withLoading } from '../../lib/loading';
import { useAuth } from './AuthContext';
import { AppleMark, GoogleMark } from './ProviderMarks';
import './auth.css';

type Step = 'email' | 'password' | 'create' | 'phone' | 'otp' | 'reset' | 'sent';
type Session = Awaited<ReturnType<typeof creatorSession>>;

const errors: Record<string, string> = {
  'auth/email-already-in-use': 'This email is already registered. Log in instead.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/wrong-password': 'Incorrect password. Try again or reset it.',
  'auth/invalid-credential': 'Check your email and password or create an account.',
  'auth/invalid-verification-code': "That code didn't match. Try again.",
  'auth/code-expired': 'Your code has expired. Request a new code.',
  'auth/invalid-phone-number': 'Please enter a valid number with its country code.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled. Try again when ready.',
  'auth/popup-blocked': 'Allow pop-ups in your browser to continue.',
  'auth/operation-not-allowed': 'This sign-in method is unavailable. Try another one.',
  'auth/network-request-failed': 'Check your connection and try again.',
};

function messageFor(error: unknown) {
  if (!firebaseReady) return 'Sign-in is unavailable. Try the demo account instead.';
  const code = String((error as { code?: string })?.code);
  return errors[code] ?? 'Something went wrong. Please try again.';
}

export default function AuthDialog() {
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const busy = useLoading();
  const [email, setEmail] = useState<string>(state?.email ?? '');
  const [step, setStep] = useState<Step>(
    pathname === '/forgot-password'
      ? 'reset'
      : state?.returnToPassword
        ? 'password'
        : 'email',
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('+91 ');
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState<Awaited<
    ReturnType<typeof requestPhoneCode>
  > | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');
  const entry = step === 'email' || step === 'phone';
  const creating = step === 'create';
  const resetting = step === 'reset' || step === 'sent';
  const loginPath = '/login' + search;
  const canSubmit = {
    email: !!email.trim(),
    phone: phone.replace(/\D/g, '').length >= 7,
    password: !!password,
    create: !!password,
    reset: !!email.trim(),
    sent: true,
    otp: code.length === 6,
  }[step];

  useEffect(() => {
    if (step !== 'otp' || seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds, step]);

  function go(next: Step) {
    setError('');
    setShowPassword(false);
    setPassword('');
    setStep(next);
  }

  function backToLogin(returnToPassword: boolean) {
    navigate(loginPath, { replace: true, state: { email, returnToPassword } });
  }

  function finish({ token, ...user }: Session) {
    login(token, user);
    navigate('/dashboard', { replace: true });
  }

  async function run(operation: () => Promise<void>) {
    setError('');
    try {
      await withLoading(operation);
    } catch (e) {
      setError(messageFor(e));
    }
  }

  async function sendCode() {
    const number = phone.replace(/[\s()-]/g, '');
    if (!/^\+[1-9]\d{6,14}$/.test(number)) {
      setError(errors['auth/invalid-phone-number']);
      return;
    }
    await run(async () => {
      setConfirmation(await requestPhoneCode(number, 'recaptcha-container'));
      setCode('');
      setSeconds(30);
      go('otp');
    });
  }

  function sendReset() {
    return run(async () => {
      await resetPassword(email.trim());
      go('sent');
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !canSubmit) return;
    if (
      (step === 'email' || step === 'reset') &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      setError(errors['auth/invalid-email']);
      return;
    }
    switch (step) {
      case 'email':
        setEmail(email.trim());
        // Use the landing action as a default without querying account existence.
        go(
          new URLSearchParams(search).get('intent') === 'join' ? 'create' : 'password',
        );
        break;
      case 'password':
      case 'create':
        if (
          creating &&
          !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z\d\s]).{8,}$/.test(password)
        ) {
          setError(
            'Password must be 8+ characters and include a letter, a number, and a symbol.',
          );
          return;
        }
        void run(async () => finish(await emailAuth(email, password, creating)));
        break;
      case 'reset':
        void sendReset();
        break;
      case 'sent':
        backToLogin(true);
        break;
      case 'phone':
        void sendCode();
        break;
      case 'otp':
        if (confirmation) {
          void run(async () => {
            const { user } = await confirmation.confirm(code);
            finish(await creatorSession(user));
          });
        }
        break;
    }
  }

  const action = {
    email: 'Continue with Email',
    phone: 'Send Code',
    password: 'Log In',
    create: 'Create Account',
    otp: 'Verify',
    reset: 'Send Reset Link',
    sent: 'Back to Log In',
  }[step];

  return (
    <div
      className="auth-scrim"
      onKeyDown={(e) => {
        if (!busy && e.key === 'Escape') navigate('/');
      }}
    >
      <form
        className="auth-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        noValidate
        onSubmit={submit}
        onChange={() => setError('')}
      >
        <button
          type="button"
          className="auth-close"
          aria-label="Close"
          disabled={busy}
          onClick={() => navigate('/')}
        >
          <X size={18} />
        </button>
        <fieldset disabled={busy}>
          {entry ? (
            <>
              <header className="auth-welcome">
                <span aria-hidden="true">c.</span>
                <h2 id="auth-title">Welcome to Creators.app</h2>
                <p>Please sign in or sign up below.</p>
              </header>
              <div className="auth-row">
                <label htmlFor="auth-contact">
                  {step === 'email' ? 'Email' : 'Mobile number'}
                </label>
                <button
                  type="button"
                  onClick={() => go(step === 'email' ? 'phone' : 'email')}
                >
                  {step === 'email' ? (
                    <>
                      <Smartphone size={16} />
                      Use Mobile Number
                    </>
                  ) : (
                    <>
                      <Mail size={16} />
                      Use Email
                    </>
                  )}
                </button>
              </div>
              {step === 'email' ? (
                <input
                  key="email"
                  id="auth-contact"
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  aria-invalid={!!error}
                />
              ) : (
                <input
                  key="phone"
                  id="auth-contact"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 00000 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoFocus
                  aria-invalid={!!error}
                />
              )}
            </>
          ) : (
            <>
              <button
                className="auth-back"
                type="button"
                aria-label="Back"
                onClick={() => {
                  if (resetting) backToLogin(!!email);
                  else go(step === 'otp' ? 'phone' : 'email');
                }}
              >
                <ArrowLeft size={18} />
              </button>
              {step !== 'otp' && (!resetting || state?.email || step === 'sent') && (
                <div className="auth-row auth-identity">
                  <span>{email}</span>
                  <button
                    type="button"
                    onClick={() => (resetting ? backToLogin(false) : go('email'))}
                  >
                    Edit
                  </button>
                </div>
              )}
            </>
          )}

          {(step === 'password' || creating) && (
            <>
              <header>
                <h2 id="auth-title">
                  {creating ? 'Create a password' : 'Enter your password'}
                </h2>
                <p>
                  {creating
                    ? "You're creating a new Creators.app account."
                    : 'Welcome back! Enter your password to continue.'}
                </p>
              </header>
              <div className="auth-password">
                <input
                  key={step}
                  autoFocus
                  type={showPassword ? 'text' : 'password'}
                  aria-label="Password"
                  autoComplete={creating ? 'new-password' : 'current-password'}
                  placeholder={creating ? 'Create a password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!error}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {creating ? (
                !error && (
                  <small>
                    Use 8+ characters with a mix of letters, numbers &amp; symbols.
                  </small>
                )
              ) : (
                <button
                  className="auth-forgot"
                  type="button"
                  onClick={() => navigate('/forgot-password', { state: { email } })}
                >
                  Forgot password?
                </button>
              )}
            </>
          )}
          {step === 'reset' && (
            <>
              <header>
                <h2 id="auth-title">Reset your password</h2>
                <p>We’ll send a reset link to your email.</p>
              </header>
              {!state?.email && (
                <input
                  autoFocus
                  type="email"
                  autoComplete="email"
                  aria-label="Email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error}
                />
              )}
            </>
          )}
          {step === 'sent' && (
            <header role="status">
              <h2 id="auth-title">Check your inbox</h2>
              <p>We’ve sent a password reset link to {email}.</p>
            </header>
          )}
          {step === 'otp' && (
            <>
              <header>
                <h2 id="auth-title">Enter verification code</h2>
                <p>We sent a 6-digit code to {phone}.</p>
              </header>
              <div className="auth-code">
                <input
                  autoFocus
                  type="text"
                  aria-label="6-digit verification code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  aria-invalid={!!error}
                />
                {Array.from({ length: 6 }, (_, index) => (
                  <span
                    key={index}
                    data-current={index === code.length}
                    aria-hidden="true"
                  >
                    {code[index]}
                  </span>
                ))}
              </div>
              <div className="auth-foot">
                Didn't get a code?{' '}
                <button type="button" disabled={seconds > 0} onClick={sendCode}>
                  {seconds
                    ? 'Resend in 00:' + String(seconds).padStart(2, '0')
                    : 'Resend code'}
                </button>
              </div>
            </>
          )}
          <div id="recaptcha-container" />
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="auth-submit" disabled={!canSubmit}>
            {action}
          </button>
          {step === 'email' && (
            <div className="auth-providers">
              <button
                type="button"
                onClick={() => run(async () => finish(await googleSignIn()))}
              >
                <GoogleMark /> Sign in with Google
              </button>
              <button
                type="button"
                onClick={() => run(async () => finish(await appleSignIn()))}
              >
                <AppleMark /> Sign in with Apple
              </button>
            </div>
          )}
          {entry && (
            <div className="auth-foot">
              <button
                type="button"
                onClick={() =>
                  finish({
                    token: 'demo-token',
                    id: 'preview',
                    name: 'Aanya Kapoor',
                    email: 'preview@example.com',
                  })
                }
              >
                Try a demo account
              </button>
            </div>
          )}
          {step === 'sent' && (
            <div className="auth-foot">
              Didn't get it?{' '}
              <button type="button" onClick={sendReset}>
                Resend link
              </button>
            </div>
          )}
          {(step === 'password' || creating) && (
            <div className="auth-foot">
              {creating ? 'Already have an account?' : 'New to Creators.app?'}{' '}
              <button
                type="button"
                onClick={() => go(creating ? 'password' : 'create')}
              >
                {creating ? 'Log in' : 'Create an account'}
              </button>
            </div>
          )}
        </fieldset>
      </form>
    </div>
  );
}
