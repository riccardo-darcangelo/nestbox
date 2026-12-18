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

test('adds a mailbox through the dialog', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add mailbox' }).click();
  await expect(page.getByText('New mailbox')).toBeVisible();
  await page.getByPlaceholder('du@example.com').fill('neu@example.com');
  await page.getByPlaceholder('imap.example.com').fill('imap.example.com');
  await page.getByPlaceholder('smtp.example.com').fill('smtp.example.com');
  await page.getByRole('button', { name: 'Add account' }).click();
  await expect(page.getByText('New mailbox')).toBeHidden();
});

test('collapses an account to hide its folders', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Sent' })).toBeVisible();
  await page.getByRole('button', { name: /DARCDESIGN/ }).click();
  await expect(page.getByRole('button', { name: 'Sent' })).toBeHidden();
});

test('shows a unified inbox across accounts', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'All inboxes' }).click();
  await expect(page.getByText('Website relaunch proposal')).toBeVisible();
});
