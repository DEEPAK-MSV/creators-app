import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  OAuthProvider,
  RecaptchaVerifier,
  signInWithPopup,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

export const firebaseReady = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId,
);
const app = firebaseReady ? (getApps()[0] ?? initializeApp(config)) : null;

export const auth = app ? getAuth(app) : null;

const missingConfigMessage =
  'Firebase is not configured. Use demo sign-in or add Firebase environment variables.';

export async function creatorSession(user: User) {
  return {
    token: await user.getIdToken(),
    id: user.uid,
    name: user.displayName ?? user.email?.split('@')[0] ?? 'Creator',
    email: user.email ?? user.phoneNumber ?? '',
  };
}

export async function googleSignIn() {
  if (!auth) throw new Error(missingConfigMessage);
  const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
  return creatorSession(user);
}

export async function appleSignIn() {
  if (!auth) throw new Error(missingConfigMessage);
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  const { user } = await signInWithPopup(auth, provider);
  return creatorSession(user);
}

export async function requestPhoneCode(
  phone: string,
  containerId: string,
): Promise<ConfirmationResult> {
  if (!auth) throw new Error('Firebase is not configured.');
  const verifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
  try {
    return await signInWithPhoneNumber(auth, phone, verifier);
  } finally {
    verifier.clear();
  }
}

export async function emailAuth(email: string, password: string, create = false) {
  if (!auth) throw new Error(missingConfigMessage);
  const result = create
    ? await createUserWithEmailAndPassword(auth, email, password)
    : await signInWithEmailAndPassword(auth, email, password);
  return creatorSession(result.user);
}

export async function resetPassword(email: string) {
  if (!auth) throw new Error('Firebase is not configured.');
  return sendPasswordResetEmail(auth, email);
}
