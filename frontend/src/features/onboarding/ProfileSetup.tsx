import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, TriangleAlert, User } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useCreator } from '../creator/CreatorContext';
import PhotoCropper from './PhotoCropper';
import './profile.css';

export default function ProfileSetup() {
  const { user, logout } = useAuth();
  const { profile, saveProfile, isUsernameTaken, website } = useCreator();
  const navigate = useNavigate();
  const picker = useRef<HTMLInputElement>(null);
  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [lastName, setLastName] = useState(profile?.lastName ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [photo, setPhoto] = useState(profile?.photo ?? '');
  const [source, setSource] = useState<File | string | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [error, setError] = useState('');

  const valid = /^[a-z0-9_.]{3,40}$/.test(username);
  const taken = valid && isUsernameTaken(username);
  const surname = lastName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'studio';
  const suggestions = taken
    ? [username + '.' + surname, username + '_' + surname[0], 'its' + username]
        .map((name) => name.slice(0, 40))
        .filter((name) => !isUsernameTaken(name))
    : [];
  const invalid = usernameTouched && !!username && !valid;

  function selectPhoto(file: File) {
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setPhotoError('Please choose a PNG or JPG image.');
    } else if (file.size > 5 * 1024 * 1024) {
      setPhotoError('This file is too large. Please use a PNG or JPG under 5 MB.');
    } else {
      setPhotoError('');
      setSource(file);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    setUsernameTouched(true);
    if (!photo) setPhotoError('A profile photo is required.');
    if (!photo || !valid || taken || !firstName.trim() || !lastName.trim()) return;
    try {
      saveProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username,
        photo,
      });
      navigate('/onboarding/website');
    } catch {
      setError(
        'We couldn’t save your profile. Please check your browser storage and retry.',
      );
    }
  }

  return (
    <div className="profile-step">
      <form
        className="profile-form"
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-heading"
      >
        <h1 id="profile-heading">Complete your profile</h1>
        <p>This is how fans will see you.</p>
        <div className="profile-picker">
          <input
            type="file"
            ref={picker}
            hidden
            accept="image/png,image/jpeg"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) selectPhoto(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="profile-avatar-button"
            aria-label={photo ? 'Replace Photo' : 'Upload profile photo'}
            onClick={() => picker.current?.click()}
          >
            {photo ? (
              <>
                <img src={photo} alt="" />
                <span>Replace Photo</span>
              </>
            ) : (
              <span className="profile-placeholder" aria-invalid={!!photoError}>
                <User size={42} />
                <Plus size={22} strokeWidth={3} />
              </span>
            )}
          </button>
          {user?.id === 'preview' && !photo && (
            <button
              type="button"
              className="sample-photo-button"
              onClick={() =>
                setSource(import.meta.env.BASE_URL + 'images/creator.webp')
              }
            >
              Use sample photo
            </button>
          )}
          {photoError && (
            <p className="profile-error" role="alert">
              {photoError}
            </p>
          )}
        </div>
        <div className="profile-names">
          <label>
            First Name
            <input
              required
              autoComplete="given-name"
              placeholder="First name"
              maxLength={60}
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
            />
          </label>
          <label>
            Last Name
            <input
              required
              autoComplete="family-name"
              placeholder="Last name"
              maxLength={60}
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
            />
          </label>
        </div>
        <div>
          <label>
            Username
            <input
              required
              autoCapitalize="none"
              autoComplete="username"
              spellCheck={false}
              maxLength={40}
              placeholder="Choose a username"
              aria-invalid={invalid || taken}
              aria-describedby={invalid || taken ? 'username-error' : 'profile-url'}
              value={username}
              onChange={(event) => setUsername(event.target.value.trim().toLowerCase())}
              onBlur={() => setUsernameTouched(true)}
            />
          </label>
          {(invalid || taken) && (
            <p role="alert" id="username-error" className="profile-error">
              <TriangleAlert size={14} />
              {taken
                ? 'This username is already taken.'
                : 'Use 3–40 letters, numbers, periods or underscores.'}
            </p>
          )}
          {suggestions.length > 0 && (
            <div className="profile-suggestions">
              Try
              {suggestions.map((name) => (
                <button type="button" key={name} onClick={() => setUsername(name)}>
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
        <p id="profile-url">creators.app/{username || 'username'}</p>
        {error && (
          <p role="alert" className="profile-error">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="profile-submit"
          disabled={!firstName.trim() || !lastName.trim() || !username || taken}
        >
          Continue
        </button>
        <button
          type="button"
          className="profile-exit"
          onClick={() => {
            if (!website) logout();
            navigate(website ? '/dashboard' : '/login', { replace: true });
          }}
        >
          {website ? 'Cancel' : 'Sign out'}
        </button>
      </form>
      {source && (
        <PhotoCropper
          source={source}
          onCancel={() => setSource(null)}
          onRetry={() => {
            setSource(null);
            picker.current?.click();
          }}
          onSave={(data) => {
            setPhoto(data);
            setPhotoError('');
            setSource(null);
          }}
        />
      )}
    </div>
  );
}
