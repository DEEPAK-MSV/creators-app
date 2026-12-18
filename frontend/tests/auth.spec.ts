import { expect, test, type Page } from '@playwright/test';

const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click();

test.beforeEach(async ({ page }) => {
  // Keep all provider traffic out of the browser test, including reset emails.
  await page.route('https://**/*', (route) => route.abort());
  await page.route('**/src/lib/firebase.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
      export const auth = null, firebaseReady = true;
      export const creatorSession=async()=>({token:'test',id:'test',name:'Test',email:'test@example.com'});
      export const emailAuth=creatorSession;
      export const resetPassword=()=>new Promise(resolve=>window.completeReset=resolve);
      export const googleSignIn=async()=>{throw {code:'auth/popup-closed-by-user'}};
      export const appleSignIn=googleSignIn;
      export const requestPhoneCode=async()=>({
        confirm:async code=>{
          if(code!=='123456') throw {code:'auth/invalid-verification-code'};
          return {user:{}};
        }
      });
    `,
    }),
  );
});

test('email validation, registration and password recovery', async ({ page }) => {
  await page.goto('/login?intent=join');
  const email = page.getByLabel('Email', { exact: true });
  await email.fill('bad-email');
  await press(page, 'Continue with Email');
  await expect(page.getByRole('alert')).toContainText('valid email');
  await email.fill('test@example.com');
  await press(page, 'Continue with Email');
  await page.getByLabel('Password', { exact: true }).fill('weak');
  await press(page, 'Create Account');
  await expect(page.getByRole('alert')).toContainText('8+ characters');
  await press(page, 'Log in');
  await press(page, 'Forgot password?');
  await press(page, 'Send Reset Link');
  await expect(page.getByText('Loading…')).toBeVisible();
  await page.evaluate(() => Reflect.get(window, 'completeReset')());
  await expect(page.getByText('Loading…')).toBeHidden();
  await press(page, 'Back to Log In');
  await expect(page.getByText('Enter your password', { exact: true })).toBeVisible();
});

test('provider cancellation and OTP retry', async ({ page }) => {
  await page.goto('/login');
  for (const provider of ['Google', 'Apple']) {
    await press(page, 'Sign in with ' + provider);
    await expect(page.getByRole('alert')).toContainText('cancelled');
  }
  await press(page, 'Use Mobile Number');
  await page.getByLabel('Mobile number', { exact: true }).fill('+91 98765 43210');
  await press(page, 'Send Code');
  const code = page.getByLabel('6-digit verification code');
  await code.fill('567890');
  await press(page, 'Verify');
  await expect(page.getByRole('alert')).toContainText('match');
  await code.fill('123456');
  await press(page, 'Verify');
  await expect(page).toHaveURL(/onboarding\/profile$/);
});
