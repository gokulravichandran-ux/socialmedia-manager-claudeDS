import { expect, test, type Page } from '@playwright/test';

// The captions of the approved Figma screens: 312 and 249 characters.
const LONG =
  'The year is almost over, and so is the wait for our biggest update. On 24 Dec we launch Flow Boards: plan every post, see the whole week at a glance and publish to 7 networks in one go. Early access is open for teams of all sizes. Tap the link in bio to join the waitlist for 3 months free. #flowboards #acmeflow';
const SHORT =
  'The year is almost over, and so is the wait for our biggest update. On 24 Dec we launch Flow Boards: plan every post, see the whole week at a glance and publish to 7 networks in one go. Tap the link in bio to join the waitlist. #flowboards #acmeflow';

// Monday 21 December 2026, 10:00 AM in India, so the suggested Thursday is the one in Figma.
const NOW = new Date('2026-12-21T04:30:00Z');

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: NOW });
  await page.goto('/#create-post');
});

const account = (page: Page, name: string) => page.getByRole('checkbox', { name: new RegExp(`^${name} `) });
const caption = (page: Page) => page.getByRole('textbox', { name: 'Caption' });
const checks = (page: Page) => page.getByRole('list', { name: 'Checks' }).getByRole('group');
const photos = (page: Page) => page.locator('[data-slot=media-thumbnail]');
const schedulePost = (page: Page) => page.getByRole('button', { name: 'Schedule post' });
// The parts of a date are separate elements, so their text has no spaces: “Thu,24Dec2026”.
const segment = (page: Page, name: string | RegExp) => page.getByRole('spinbutton', { name });

async function select(page: Page, ...names: string[]) {
  for (const name of names) await account(page, name).check({ force: true });
}

/** A real PNG drawn in the browser, so its shape can be read. */
async function png(page: Page, name: string, width = 100, height = 100) {
  const data = await page.evaluate(
    ([w, h]) => {
      const canvas = document.createElement('canvas');
      canvas.width = w!;
      canvas.height = h!;
      canvas.getContext('2d')!.fillRect(0, 0, w!, h!);
      return canvas.toDataURL('image/png').split(',')[1]!;
    },
    [width, height],
  );
  return { name, mimeType: 'image/png', buffer: Buffer.from(data, 'base64') };
}
const addFiles = (page: Page, files: { name: string; mimeType: string; buffer: Buffer }[]) =>
  page.locator('input[type=file]').setInputFiles(files);

async function fillReadyPost(page: Page) {
  await select(page, 'Instagram', 'LinkedIn', 'X');
  await caption(page).fill(SHORT);
  await page.getByRole('button', { name: 'Thu 6:30 PM · best' }).click();
}

test('AC1: an empty page says what is still needed', async ({ page }) => {
  await expect(page).toHaveTitle('Create post · Acme Flow');
  await expect(page.getByRole('link', { name: 'Create Post' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText('0 of 7 accounts selected')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nothing to preview yet' })).toBeVisible();
  await expect(page.getByText('What this post still needs.')).toBeVisible();
  await expect(checks(page)).toHaveText([
    'Choose at least one account',
    'Write a caption or add a photo',
    'Pick a date and time',
  ]);
});

test('AC2: selected accounts get preview tabs', async ({ page }) => {
  await select(page, 'Instagram', 'LinkedIn', 'X');
  await expect(page.getByRole('tab')).toHaveText(['Instagram', 'LinkedIn', 'X']);
  await expect(page.getByText('3 of 7 accounts selected')).toBeVisible();
  await expect(account(page, 'TikTok')).toBeDisabled();
  await expect(account(page, 'TikTok')).toHaveAccessibleDescription('Reconnect');

  await caption(page).fill(SHORT);
  await expect(page.getByRole('figure', { name: 'Instagram preview' })).toContainText('Not scheduled yet');
  await page.getByRole('tab', { name: 'LinkedIn' }).click();
  await expect(page.getByRole('figure', { name: 'LinkedIn preview' })).toBeVisible();
  // The tab that is open goes away with its account.
  await account(page, 'LinkedIn').uncheck({ force: true });
  await expect(page.getByRole('figure', { name: 'Instagram preview' })).toBeVisible();

  await select(page, 'Facebook');
  await page.getByRole('tab', { name: 'Facebook' }).click();
  await expect(page.getByText('The Facebook preview is coming')).toBeVisible();
});

test('AC3 and AC4: a caption over the X limit shows everywhere until it is solved', async ({ page }) => {
  expect(LONG).toHaveLength(312);
  await select(page, 'Instagram', 'LinkedIn', 'X');
  await caption(page).fill(LONG);
  const count = page.getByText('X: 32 over', { exact: true });
  const problem = checks(page).filter({ hasText: 'X: 32 characters over the limit' });
  await expect(page.getByText('312 characters')).toBeVisible();
  await expect(count).toBeVisible();
  await expect(page.getByRole('tab', { name: 'X · 1 issue' })).toBeVisible();
  await expect(problem).toContainText('Shorten the caption or deselect X.');

  await caption(page).fill(LONG.slice(0, 280));
  await expect(count).toBeHidden();
  await expect(problem).toBeHidden();
  await expect(checks(page).filter({ hasText: 'X is ready' })).toBeVisible();

  await caption(page).fill(LONG.slice(0, 281));
  await expect(problem.or(checks(page).filter({ hasText: 'X: 1 character over the limit' }))).toBeVisible();
  await account(page, 'X').uncheck({ force: true });
  await expect(page.getByText('X: 1 over', { exact: true })).toBeHidden();
  await expect(checks(page).filter({ hasText: 'over the limit' })).toHaveCount(0);
});

test('AC5: refused files give a reason and the others stay', async ({ page }) => {
  await addFiles(page, [
    await png(page, 'one.png'),
    { name: 'brief.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') },
  ]);
  await expect(page.getByRole('alert')).toHaveText('brief.pdf can’t be added. Use JPG, PNG or MP4.');
  await expect(photos(page)).toHaveCount(1);
  await expect(page.getByText('Media · 1 of 10')).toBeVisible();

  const more = await Promise.all(Array.from({ length: 10 }, (_, i) => png(page, `more-${i}.png`)));
  await addFiles(page, more);
  await expect(photos(page)).toHaveCount(10);
  await expect(page.getByRole('alert')).toHaveText(
    'more-9.png can’t be added. A post can have up to 10 files.',
  );

  // Making room clears the message.
  await photos(page).last().focus();
  await page.keyboard.press('Delete');
  await expect(photos(page)).toHaveCount(9);
  await expect(page.getByRole('alert')).toBeHidden();
});

test('uploads block scheduling until they finish, and a damaged photo is caught', async ({ page }) => {
  await page.clock.pauseAt(new Date(NOW.getTime() + 60_000));
  await fillReadyPost(page);
  await addFiles(page, [await png(page, 'wide.png', 191, 100)]);
  await expect(page.getByRole('progressbar', { name: 'Uploading wide.png' })).toBeVisible();
  await expect(checks(page).first()).toContainText('1 photo is uploading');
  await expect(page.getByText('You can schedule when the upload finishes.')).toBeVisible();
  await page.clock.runFor(2000);
  await expect(page.getByRole('progressbar')).toBeHidden();
  await expect(page.getByText('Everything is ready to schedule.')).toBeVisible();

  await addFiles(page, [{ name: 'torn.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') }]);
  await expect(checks(page).first()).toContainText('torn.png can’t be opened');
});

test('AC6: photos are removed and moved by mouse and keyboard, and the preview follows', async ({ page }) => {
  await select(page, 'Instagram');
  await addFiles(page, [await png(page, 'one.png', 100, 100), await png(page, 'two.png', 200, 100)]);
  const names = () => photos(page).evaluateAll((all) => all.map((el) => el.getAttribute('aria-label')));
  const firstSource = () => photos(page).first().locator('img').getAttribute('src');
  const previewed = page.getByRole('figure', { name: 'Instagram preview' }).locator('img').first();
  const [one, two] = [await firstSource(), await photos(page).last().locator('img').getAttribute('src')];
  await expect(previewed).toHaveAttribute('src', one!);

  await photos(page).first().focus();
  await page.keyboard.press('Alt+ArrowRight');
  await expect(previewed).toHaveAttribute('src', two!);
  await expect(photos(page).last()).toBeFocused();
  expect((await names())[0]).toContain('two.png');

  await photos(page).last().dragTo(photos(page).first());
  await expect(previewed).toHaveAttribute('src', one!);

  await photos(page).first().hover();
  await page.getByRole('button', { name: 'Remove one.png' }).click();
  await expect(photos(page)).toHaveCount(1);
  await expect(previewed).toHaveAttribute('src', two!);
  await expect(photos(page).first()).toBeFocused();
  await page.keyboard.press('Delete');
  await expect(photos(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Browse files' })).toBeFocused();
});

test('LinkedIn warns about photos it will crop', async ({ page }) => {
  await select(page, 'LinkedIn');
  await addFiles(page, [await png(page, 'wide.png', 191, 100)]);
  await expect(checks(page).filter({ hasText: 'LinkedIn is ready' })).toBeVisible();
  await addFiles(page, [await png(page, 'square.png')]);
  await expect(checks(page).filter({ hasText: 'LinkedIn will crop an image' })).toBeVisible();
});

test('AC7: suggested times fill the fields and past times are refused', async ({ page }) => {
  await fillReadyPost(page);
  await expect(page.getByRole('group', { name: 'Publish date' })).toHaveText('Thu,24Dec2026');
  await expect(segment(page, /hour/i)).toHaveAttribute('aria-valuenow', '6');
  await expect(page.getByText('Best time for your audience.')).toBeVisible();
  await expect(page.getByRole('figure', { name: 'Instagram preview' })).toContainText(
    'Thu, 24 Dec · 6:30 PM',
  );
  await page.getByRole('button', { name: 'Tue 9:00 AM' }).click();
  await expect(page.getByRole('group', { name: 'Publish date' })).toHaveText('Tue,22Dec2026');

  await segment(page, /day/i).focus();
  await page.keyboard.type('20');
  await expect(page.getByText('This date has passed.')).toBeVisible();
  await schedulePost(page).click();
  await expect(checks(page).filter({ hasText: 'This time has passed' })).toBeFocused();
  await expect(page.getByText('Post scheduled')).toBeHidden();
});

test('AC7: a suggested time that passes moves to the next week', async ({ page }) => {
  await page.clock.setSystemTime(new Date('2026-12-24T13:00:00Z')); // Thursday 6:30 PM in India
  await page.reload();
  await page.getByRole('button', { name: 'Thu 6:30 PM · best' }).click();
  await expect(page.getByRole('group', { name: 'Publish date' })).toHaveText('Thu,31Dec2026');
});

test('AC8: Schedule takes the person to the first problem', async ({ page }) => {
  await schedulePost(page).click();
  await expect(checks(page).first()).toBeFocused();
  await expect(page.getByText('Fix 3 problems, then schedule again.')).toBeVisible();

  await fillReadyPost(page);
  await caption(page).fill(LONG);
  await schedulePost(page).click();
  await expect(checks(page).filter({ hasText: 'X: 32 characters over the limit' })).toBeFocused();
  await expect(page.getByText('Fix 1 problem, then schedule again.')).toBeVisible();
  await expect(caption(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(caption(page)).toHaveValue(LONG);
  await expect(page.getByText('Post scheduled')).toBeHidden();
});

test('AC9: a scheduled post is confirmed and Undo brings it back', async ({ page }) => {
  await fillReadyPost(page);
  await addFiles(page, [await png(page, 'wide.png', 191, 100)]);
  await expect(page.getByText('Everything is ready to schedule.')).toBeVisible();
  await expect(checks(page)).toHaveText(['Instagram is ready', 'LinkedIn is ready', 'X is ready']);
  await schedulePost(page).click();
  await expect(page.getByText('Post scheduled')).toBeVisible();
  await expect(page.getByText('Thu, 24 Dec 2026 at 6:30 PM')).toBeVisible();
  await expect(caption(page)).toHaveValue('');
  await expect(page.getByText('0 of 7 accounts selected')).toBeVisible();

  await page.getByRole('link', { name: 'Analytics' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(caption(page)).toHaveValue(SHORT);
  await expect(page.getByText('3 of 7 accounts selected')).toBeVisible();
  await expect(photos(page)).toHaveCount(1);
  await expect(page.getByRole('group', { name: 'Publish date' })).toHaveText('Thu,24Dec2026');
});

test('AC10: a draft survives moving to another page and back', async ({ page }) => {
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Nothing to save yet')).toBeVisible();

  await fillReadyPost(page);
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Draft · saved just now')).toBeVisible();
  await page.getByRole('link', { name: 'Analytics' }).click();
  await page.clock.runFor(125_000);
  await page.goBack();
  await expect(caption(page)).toHaveValue(SHORT);
  await expect(page.getByText('3 of 7 accounts selected')).toBeVisible();
  await expect(page.getByText('Draft · saved 2 min ago')).toBeVisible();
  await caption(page).fill('Changed');
  await expect(page.getByText('Draft · unsaved changes')).toBeVisible();
});

test('AC11: nothing scrolls sideways on smaller screens', async ({ page }) => {
  await select(page, 'Instagram', 'LinkedIn', 'X', 'Facebook', 'Threads', 'Pinterest');
  await caption(page).fill(LONG);
  await addFiles(page, [
    await png(page, 'one.png'),
    await png(page, 'two.png'),
    await png(page, 'three.png'),
  ]);
  for (const width of [390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${width}px`).toBe(0);
  }
});

test('the hashtag and mention buttons type at the cursor, and unbuilt tools say so', async ({ page }) => {
  await caption(page).fill('Hello world');
  await caption(page).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(6, 6));
  await page.getByRole('button', { name: 'Add hashtag' }).click();
  await expect(caption(page)).toHaveValue('Hello #world');
  await expect(caption(page)).toBeFocused();
  await page.keyboard.type('my');
  await expect(caption(page)).toHaveValue('Hello #myworld');
  await page.getByRole('button', { name: 'Write with AI' }).click();
  await expect(page.getByText('Write with AI isn’t built yet')).toBeVisible();
  await page.getByRole('button', { name: 'Request approval' }).click();
  await expect(page.getByText('Request approval isn’t built yet')).toBeVisible();
});
