import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows the numbers from the Figma screen', async ({ page }) => {
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
  for (const text of [
    '43,520',
    '+4.1%',
    '+1,712 in 30 days',
    'vs 628K last period',
    '5.0%',
    '+0.4 pts',
    '36,510 engagements',
    '14 scheduled next 7 days',
    '477K',
    '/ 734K this month',
  ]) {
    await expect(main.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole('tooltip')).toHaveText('Oct 2026 · 734K impressions');
});

test('filters by platform and explains an unconnected one', async ({ page }) => {
  await page.getByRole('button', { name: 'Instagram', exact: true }).click();
  await expect(page.getByText('Monthly impressions on Instagram')).toBeVisible();
  await expect(page.getByText('43,520')).toHaveCount(0);
  await page.getByRole('button', { name: 'Bluesky', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bluesky isn’t connected' })).toBeVisible();
});

test('changes and steps through periods', async ({ page }) => {
  await page.getByRole('button', { name: 'Next period' }).click();
  await expect(page.getByText('This is the latest period')).toBeVisible();
  await page.getByRole('button', { name: 'Previous period' }).click();
  await expect(page.getByRole('button', { name: /^Period/ })).toContainText('2 Sep – 1 Oct 2026');
  await page.getByRole('button', { name: /^Period/ }).click();
  await page.getByRole('option', { name: 'Last 7 days' }).click();
  await expect(page.getByText('+388 in 7 days')).toBeVisible();
});

test('changes the chart range and shows a value on hover', async ({ page }) => {
  await page.getByRole('button', { name: /^Chart range/ }).click();
  await page.getByRole('option', { name: 'Last 6 months' }).click();
  const chart = page.getByRole('list', { name: 'Monthly impressions' });
  await expect(chart.getByRole('listitem')).toHaveCount(6);
  await chart.getByRole('listitem', { name: 'Jun: 450K' }).hover();
  await expect(page.getByRole('tooltip')).toHaveText('Jun 2026 · 450K impressions');
});

test('opens the Posts tab, syncs and exports', async ({ page }) => {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export as CSV' }).click();
  expect((await download).suggestedFilename()).toBe('analytics-all-30d.csv');
  await page.getByRole('button', { name: 'Sync' }).click();
  await expect(page.getByText('Sync complete')).toBeVisible();
  await page.getByRole('tab', { name: 'Posts' }).click();
  await expect(page.getByRole('heading', { name: 'Post analytics are on the way' })).toBeVisible();
});

test('switches to dark mode and remembers it', async ({ page }) => {
  await page.getByRole('button', { name: 'Account' }).click();
  await page.getByRole('menuitem', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('collapses the sidebar', async ({ page }) => {
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Open sidebar' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
});

for (const width of [390, 768, 1024]) {
  test(`fits a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.reload();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
