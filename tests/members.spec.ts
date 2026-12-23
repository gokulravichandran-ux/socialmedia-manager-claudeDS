import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#members');
});

test('shows the list from the Figma screen', async ({ page }) => {
  await expect(page).toHaveTitle('Members · Acme Flow');
  const names = page.getByRole('table').getByRole('link');
  await expect(names).toHaveText([
    'Brooklyn Simmons',
    'Cameron Williamson',
    'Esther Howard',
    'Guy Hawkins',
    'Jane Cooper',
    'Leslie Alexander',
    'Wade Warren',
  ]);
  for (const text of [
    '+3 joined this month',
    '75% of all members',
    'Oldest sent 6 days ago',
    '24 / 30',
    '6 seats available',
    '24 members · Page 1 of 4',
  ]) {
    await expect(page.getByText(text, { exact: true })).toBeVisible();
  }
  for (const tag of ['All 24', 'Active 18', 'Invited 4', 'Suspended 2']) {
    await expect(page.getByRole('button', { name: tag })).toBeVisible();
  }
});

test('searches, filters, sorts and pages', async ({ page }) => {
  const names = page.getByRole('table').getByRole('link');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText('Page 2 of 4')).toBeVisible();
  await page.getByRole('button', { name: 'Suspended 2' }).click();
  await expect(names).toHaveText(['Leslie Alexander', 'Yara Haddad']);
  await page.getByRole('button', { name: 'Member', exact: true }).click();
  await expect(names).toHaveText(['Yara Haddad', 'Leslie Alexander']);
  await page.getByRole('searchbox').fill('nobody');
  await expect(page.getByText('No members match')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByText('24 members · Page 1 of 4')).toBeVisible();
});

test('keeps the selection across pages and exports it', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Select Guy Hawkins' }).press('Space');
  await page.getByRole('button', { name: 'Next page' }).click();
  await page.getByRole('checkbox', { name: 'Select all rows' }).press('Space');
  await expect(page.getByText('8 of 24 selected')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export as CSV' }).click();
  expect((await download).suggestedFilename()).toBe('members.csv');
  await expect(page.getByText('8 members exported')).toBeVisible();
});

test('invites people, and undoes it', async ({ page }) => {
  await page.getByRole('button', { name: 'Invite members' }).click();
  const dialog = page.getByRole('dialog', { name: 'Invite team members' });
  const field = dialog.getByRole('textbox', { name: 'Email addresses' });
  await expect(field).toBeFocused();
  await field.fill('wade@acme.com');
  await field.press('Enter');
  await expect(dialog.getByText('wade@acme.com is already a member or invited.')).toBeVisible();
  await field.fill('');
  await field.pressSequentially('maria@acme.com, devon@acme.com kristin@acme.com');
  await field.press('Enter');
  await dialog.getByRole('button', { name: 'Send 3 invites' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('3 invitations sent')).toBeVisible();
  await expect(page.getByText('3 sent just now')).toBeVisible();
  await expect(page.getByText('67% of all members')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kristin Watson' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('24 members · Page 1 of 4')).toBeVisible();
});

test('sends an address that was typed but not confirmed', async ({ page }) => {
  await page.getByRole('button', { name: 'Invite members' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox').fill('sam@acme.com');
  await dialog.getByRole('button', { name: /^Send/ }).click();
  await expect(page.getByText('Invitation sent')).toBeVisible();
  // The next time, the dialog starts empty and focus has returned to its button.
  await expect(page.getByRole('button', { name: 'Invite members' })).toBeFocused();
  await page.getByRole('button', { name: 'Invite members' }).click();
  await expect(dialog.getByRole('textbox')).toHaveValue('');
});

test('opens a member from the row, edits and saves', async ({ page }) => {
  await page.getByRole('cell', { name: 'wade@acme.com' }).click();
  await expect(page).toHaveURL(/#member-wade-warren$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Wade Warren' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Email' }).fill('wade');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Enter an email address like name@acme.com.')).toBeVisible();
  await page.getByRole('textbox', { name: 'Email' }).fill('wade.warren@acme.com');
  await page.getByRole('switch', { name: 'Manage billing' }).press('Space');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Changes saved')).toBeVisible();
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Members' }).click();
  await expect(page.getByRole('cell', { name: 'wade.warren@acme.com' })).toBeVisible();
});

test('removes a member after confirming, and undoes it', async ({ page }) => {
  await page.goto('/#member-wade-warren');
  await page.getByRole('button', { name: 'Remove member' }).click();
  const dialog = page.getByRole('alertdialog', { name: 'Remove Wade Warren?' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Remove member' }).click();
  await dialog.getByRole('button', { name: 'Remove member' }).click();
  await expect(page).toHaveURL(/#members$/);
  await expect(page.getByText('23 members · Page 1 of 4')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('link', { name: 'Wade Warren' })).toBeVisible();
});

test('removes from the row menu, but never the owner', async ({ page }) => {
  await page.getByRole('button', { name: 'Actions for Jane Cooper' }).click();
  await expect(page.getByRole('menuitem', { name: 'Remove member' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Actions for Guy Hawkins' }).click();
  await page.getByRole('menuitem', { name: 'Remove member' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove member' }).click();
  await expect(page.getByText('Guy Hawkins was removed')).toBeVisible();
});

test('moves between pages with the sidebar and Back', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Analytics' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Members' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Organization' })).toHaveAttribute('aria-current', 'page');
});

for (const width of [390, 768, 1024]) {
  for (const route of ['members', 'member-wade-warren']) {
    test(`${route} fits a ${width}px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/#${route}`);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
}

test('icon buttons are square', async ({ page }) => {
  const box = await page.getByRole('button', { name: 'Notifications' }).boundingBox();
  expect(box).toMatchObject({ width: 36, height: 36 });
});
