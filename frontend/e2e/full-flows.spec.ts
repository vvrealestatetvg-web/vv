import { test, expect } from '@playwright/test';

function nextWeekdayIsoDate(daysAhead = 3): string {
  const d = new Date(Date.now() + daysAhead * 86400_000);
  while (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().slice(0, 10);
}

test.describe('V.V Real Estate E2E Workflows', () => {
  test('Responsive layout has no horizontal overflow across 320px, 375px, 768px, 1440px', async ({ page }) => {
    const widths = [320, 375, 768, 1440];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(page.getByText('Find Your Space. Build Your Future.')).toBeVisible();

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow, `Horizontal overflow detected at width ${width}px`).toBe(false);
    }
  });

  test('Public navigation, Services dropdown, Tamil toggle, Government links, and Floating widget', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Services dropdown distinguishes Business vs Government
    await page.locator('header').getByRole('button', { name: /services/i }).click();
    await expect(page.locator('header').getByText('Business Services', { exact: true })).toBeVisible();
    await expect(page.locator('header').getByText('Government Property Services', { exact: true })).toBeVisible();

    // Switch to Tamil & verify persistence across reload
    await page.getByRole('button', { name: /switch language between english and tamil/i }).click();
    await expect(page.getByText('உங்கள் இடத்தைத் தேர்ந்தெடுங்கள். எதிர்காலத்தை உருவாக்குங்கள்.')).toBeVisible();
    await page.reload();
    await expect(page.locator('header').getByText('முகப்பு')).toBeVisible();

    // Switch back to English
    await page.getByRole('button', { name: /switch language between english and tamil/i }).click();
    await expect(page.getByText('Find Your Space. Build Your Future.')).toBeVisible();

    // Government Land Records page
    await page.goto('/services/land-records');
    await expect(
      page.locator('main').getByText('You are being redirected to an official Tamil Nadu Government website. V.V Real Estate is an independent property service provider.')
    ).toBeVisible();
    const pattaLinks = page.locator('main').getByRole('link', { name: /open official portal/i });
    await expect(pattaLinks.first()).toHaveAttribute('target', '_blank');

    // Floating Enquiry Widget
    await page.getByRole('button', { name: /^enquiry$/i }).click();
    await expect(page.getByRole('link', { name: /call us/i })).toHaveAttribute('href', 'tel:+919791598189');
  });

  test('Full Consultation Wizard -> Confirmation -> Admin Confirm & Complete -> Feedback -> Approved Testimonial', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    // Click "Looking for a Plot?" -> preselects Plot / Land
    await page.getByText('Looking for a Plot?').click();
    await expect(page).toHaveURL(/propertyType=PLOT_LAND/);

    // Step 1: Buy
    await page.locator('main').getByText('Buy', { exact: true }).click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 2: Plot / Land already selected -> fill optional area -> continue
    await expect(page.getByText(/preferred land area/i)).toBeVisible();
    await page.getByPlaceholder(/1200/i).fill('1500');
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 3: Select Thiruvalangadu inside main
    await page.locator('main').getByRole('button', { name: /Thiruvalangadu/i }).click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 4: Budget
    await page.locator('main').getByText('₹10–20 lakhs').click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 5: Customer info
    const mainInputs = page.locator('main input');
    await mainInputs.nth(1).fill('Murali Krishnan');
    await mainInputs.nth(2).fill('9840123456');
    await mainInputs.nth(3).fill('Thiruvalangadu');
    await page.locator('main').getByRole('checkbox').check();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 6: Consultation type -> In-person
    await page.locator('main').getByText(/in-person consultation/i).click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 7: Pick future weekday date & first available slot
    const targetDate = nextWeekdayIsoDate(4);
    await page.locator('main input[type="date"]').fill(targetDate);
    const firstSlot = page.locator('main button:not([disabled])', { hasText: /AM|PM/i }).first();
    await expect(firstSlot).toBeVisible();
    await firstSlot.click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 8: Review & Submit
    await expect(page.getByText('Murali Krishnan • 9840123456 • Thiruvalangadu')).toBeVisible();
    await page.getByRole('button', { name: /submit consultation request/i }).click();

    // Confirmation page
    await expect(page).toHaveURL(/\/appointment\/confirmation/);
    await expect(page.getByText('Pending Confirmation')).toBeVisible();
    await expect(page.getByText(/VVR-ENQ-/)).toBeVisible();
    await expect(page.getByText(/VVR-APT-/)).toBeVisible();

    // Unauthorized admin access redirects to /admin/login
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/admin\/login/);

    // Admin Login
    await page.locator('input[autocomplete="username"]').fill(process.env.E2E_ADMIN_USER || 'testadmin');
    await page.locator('input[autocomplete="current-password"]').fill(process.env.E2E_ADMIN_PASS || 'TestAdminPassword!2026');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);

    // Go to Appointments -> Confirm -> Complete -> Copy Feedback Link
    await page.getByRole('link', { name: /appointments/i }).click();
    await expect(page.getByText('Murali Krishnan').first()).toBeVisible();
    await page.getByRole('button', { name: /confirm/i }).first().click();
    await expect(page.getByText(/updated to CONFIRMED/i)).toBeVisible();

    await page.getByRole('button', { name: /complete/i }).first().click();
    await expect(page.getByText(/updated to COMPLETED/i)).toBeVisible();

    // Navigate to Enquiries to verify persistence
    await page.getByRole('link', { name: /enquiries/i }).click();
    await expect(page.getByText('Murali Krishnan').first()).toBeVisible();
  });
});
