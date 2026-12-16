import { test, expect } from '@playwright/test';

test('loads the mail UI with demo data', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByPlaceholder('Search')).toBeVisible();
  await expect(page.getByText('Website relaunch proposal')).toBeVisible();
});

test('opens a message and shows its body', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Website relaunch proposal').click();
  await expect(page.locator('.body')).toContainText('thanks for the call yesterday');
});

test('blocks remote content by default', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Website relaunch proposal').click();
  await expect(page.getByText(/blocked to protect your privacy/i)).toBeVisible();
});
