import { test, expect, type Page } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const link = (page: Page, name: string) =>
  page.getByRole('link', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', (r) => r.abort());
  await page.goto('/');
  await link(page, 'Join as a Creator').click();
  await button(page, 'Try a demo account').click();
  await page.getByLabel('First Name').fill('Aanya');
  await page.getByLabel('Last Name').fill('Kapoor');
  await page.getByLabel('Username').fill('Aanya');
  await button(page, 'Continue').click();
  await expect(page.getByRole('alert')).toContainText('photo is required');
  await button(page, 'Use sample photo').click();
  await button(page, 'Save Photo').click();
  await button(page, 'Continue').click();
  await page.getByText('Charcoal', { exact: true }).click();
  await button(page, 'Complete Building the Website').click();
  await link(page, 'Set up bookings').click();
  await link(page, 'Set hours & prices').click();
});

async function setup(page: Page) {
  await button(page, 'Save & set prices').click();
  await button(page, 'Save pricing').click();
  await button(page, 'Dismiss reminder').click();
}

test('availability, saved theme and prices survive a reload', async ({ page }) => {
  await button(page, 'Copy Monday hours').click();
  await page.getByRole('dialog').getByText('Tuesday').click();
  await button(page, 'Copy to Tuesday').click();
  await link(page, 'Pricing').click();
  await button(page, 'Stay on Availability').click();
  await button(page, 'Save & set prices').click();
  const price = page.getByLabel('Voice call price in rupees');
  await price.fill('0');
  await expect(button(page, 'Save pricing')).toBeDisabled();
  await price.fill('999');
  await button(page, 'Save pricing').click();
  await button(page, 'Dismiss reminder').click();
  await link(page, 'Open').click();
  await page.reload();
  await button(page, 'Voice · 15 min').click();
  await expect(page.getByText('₹999')).toBeVisible();
  await expect(page.getByText('₹999')).toHaveCSS('color', 'rgb(22, 22, 26)');
});

test('declines, undo, slot conflicts and history', async ({ page }) => {
  await setup(page);
  await button(page, 'View details').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Priya Sharma');
  await dialog.getByText('Decline', { exact: true }).click();
  await button(page, 'Fully booked this week').click();
  await button(page, 'Decline request').click();
  await expect(page.getByText('Priya Sharma', { exact: true })).toHaveCount(0);
  await button(page, 'Undo').click();
  await button(page, 'Accept').first().click();
  await expect(page.getByText('Priya Sharma', { exact: true })).toBeVisible();
  await button(page, 'Brands').click();
  await expect(page.getByText('Nike', { exact: true })).toHaveCount(0);
  await button(page, 'Cancel all upcoming calls').click();
  await button(page, 'Cancel all calls').click();
  await link(page, 'Past calls').click();
  await page.reload();
  await expect(page.getByText('cancelled', { exact: true })).toHaveCount(4);
  await expect(page.getByText('declined', { exact: true })).toHaveCount(1);
});

test('call reminder, lobby and simulated call completion', async ({ page }) => {
  await button(page, 'Save & set prices').click();
  await button(page, 'Save pricing').click();
  await link(page, 'Open lobby').click();
  await button(page, 'Microphone').click();
  await link(page, 'Join call').click();
  await expect(button(page, 'Microphone')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'End call').click();
  await expect(page.getByText('Kabir Singh', { exact: true })).toBeVisible();
  await expect(page.getByText('completed', { exact: true })).toHaveCount(3);
});

test('small screens fit and show navigation', async ({ page }) => {
  await setup(page);
  for (const width of [1440, 1024, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await button(page, 'Open navigation').click();
  await link(page, 'Home').click();
  await expect(link(page, 'View bookings')).toBeVisible();
});

test('brand calls use available dates and can be cancelled', async ({ page }) => {
  await setup(page);
  await button(page, 'Schedule a brand call').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Brand name').fill('Studio Bloom');
  await dialog.getByLabel('Call type').selectOption('Voice');
  await button(page, 'Schedule call').click();
  await expect(page.getByText('Studio Bloom', { exact: true })).toBeVisible();
  await button(page, 'More options for Studio Bloom').click();
  await button(page, 'Cancel call').click();
  await button(page, 'Cancel call').click();
  await expect(page.getByText('Studio Bloom', { exact: true })).toHaveCount(0);
});

test('unsaved settings block sign-out and returning users keep their setup', async ({
  page,
}) => {
  await page.getByRole('checkbox', { name: 'Monday', exact: true }).uncheck();
  const account = page.getByRole('button', { name: /Aanya Kapoor/ });
  await account.click();
  await link(page, 'Sign out').click();
  await button(page, 'Keep editing').click();
  await expect(
    page.getByRole('checkbox', { name: 'Monday', exact: true }),
  ).not.toBeChecked();
  await account.click();
  await link(page, 'Sign out').click();
  await button(page, 'Discard').click();
  await button(page, 'Try a demo account').click();
  await expect(link(page, 'Set up bookings')).toBeVisible();
});
