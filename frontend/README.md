# Creators.app frontend

## Try the creator flow

Run these commands from the frontend directory.

```bash
npm install
npm run dev
```

Open the Vite URL. Choose **Join as a Creator → Try a demo account**, enter a name and
username, then use the sample photo or upload a PNG or JPG. Crop the photo, choose a
website theme and continue to the dashboard. Go to **Bookings → Set up bookings** and
save both hours and prices to see sample requests.

Profile, theme, schedule and booking changes stay in local storage for the current
account, including after sign-out. Use a fresh browser profile for another first run.
The booking page link opens a local preview in the signed-in browser. Scheduling, calls
and refunds use sample data and do not contact participants or move money. No API server
is required to explore these screens.

## Firebase

For live authentication, populate the variables shown in `.env.example` in `.env` and
configure the corresponding Firebase providers for email/password, Google, Apple or
phone. Sign In defaults to an existing account. Join as a Creator defaults to
registration. Either action lets the user switch modes after entering an email.

## Checks

```bash
npm run lint
npm run build
npx playwright install chromium
npm test
```

To use an installed Chromium-based browser, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to
its executable path before running the tests.
