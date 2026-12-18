import { useLocation } from 'react-router-dom';
import { LandingPage } from './LoginPage';
import ProfileSetup from '../features/onboarding/ProfileSetup';
import WebsiteSetup from '../features/onboarding/WebsiteSetup';

export default function OnboardingPage() {
  const { pathname } = useLocation();
  if (pathname === '/onboarding/website') return <WebsiteSetup />;

  return (
    <>
      <LandingPage />
      <ProfileSetup />
    </>
  );
}
