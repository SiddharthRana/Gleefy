import { expect, test, type Page } from '@playwright/test';
import { signIn } from './session';

/** Places cards until both teams are full (the vote starts). */
async function draftAll(page: Page) {
  for (let pick = 0; pick < 10; pick++) {
    if (await page.getByRole('heading', { name: /^Who wins/ }).isVisible()) return;
    const ready = page.getByRole('button', { name: /^I’m / });
    if (await ready.isVisible()) await ready.click();
    await page.getByRole('button', { name: 'Tap to flip' }).click();
    await page.getByRole('button', { name: /Empty/ }).first().click();
  }
}

test('Dream Team: a blind draft, the room’s vote and the stats verdict', async ({ page }) => {
  await page.goto('/games/dream-team');
  await expect(page.getByRole('heading', { level: 1, name: 'Dream Team' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Role sets' })).toContainText('Heist Crew');
  await page.getByRole('link', { name: 'Play Dream Team in your browser' }).click();
  await expect(page).toHaveURL(/\/play\/dream-team$/);

  await page.getByLabel('Side 1').fill('Ana');
  await page.getByLabel('Side 2').fill('Ben');
  await page.getByRole('button', { name: 'Start the draft' }).click();
  await expect(page.getByRole('heading', { name: 'Ana’s pick' })).toBeVisible();

  // Placing needs a flipped card; one skip each.
  await expect(page.getByRole('button', { name: /Empty/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tap to flip' }).click();
  await page.getByRole('button', { name: 'Skip (1 left)' }).click();
  await page.getByRole('button', { name: 'Tap to flip' }).click();
  await expect(page.getByRole('button', { name: 'No skips left' })).toBeDisabled();
  await page.getByRole('button', { name: /Empty/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Pass the phone to Ben' })).toBeVisible();
  await page.getByRole('button', { name: 'I’m Ben' }).click();
  await page.getByRole('button', { name: 'Tap to flip' }).click();
  await page.getByRole('button', { name: /Empty/ }).first().click();
  await draftAll(page); // the rest (it stops once both teams are full)

  await expect(page.getByRole('heading', { name: 'Who wins Captain?' })).toBeVisible();
  for (let role = 0; role < 5; role++) {
    await page.getByRole('button', { name: role % 2 ? /^Ben/ : /^Ana/ }).click();
  }
  await page.getByRole('button', { name: 'See the verdict' }).click();
  await expect(page.getByRole('heading', { name: 'The room says: Ana wins 3–2' })).toBeVisible();
  await expect(page.getByText(/The stats say:/)).toBeVisible();
  await expect(page.getByText('Ice Breaker')).toBeVisible();
  await page.getByRole('button', { name: 'Draft again' }).click();
  await expect(page.getByRole('heading', { name: 'Ana’s pick' })).toBeVisible();
});

test('Myths & Legends and custom decks need Premium', async ({ page }) => {
  await page.goto('/play/dream-team');
  await expect(page.getByRole('radio', { name: /Myths & Legends/ })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'Gleefy Premium' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Make your own deck/ })).toHaveCount(0);
});

test('with Premium, make a deck of your own and play it (room vote only)', async ({ page }) => {
  await signIn(page, true);
  await page.goto('/play/dream-team');
  await expect(page.getByRole('radio', { name: /Myths & Legends/ })).toBeEnabled();
  await page.getByRole('button', { name: '+ Make your own deck' }).click();
  await page.getByLabel('Deck name').fill('Office Legends');
  await page.getByLabel('Cards, one per line').fill('Sam\nPriya\nLeo');
  await page.getByRole('button', { name: 'Save deck' }).click();
  await expect(page.locator('p[role="alert"]')).toContainText('Add at least 12 cards');
  await page
    .getByLabel('Cards, one per line')
    .fill(Array.from({ length: 12 }, (_, i) => `Colleague ${i + 1}`).join('\n'));
  await page.getByRole('button', { name: 'Save deck' }).click();
  await page.getByRole('radio', { name: /Office Legends/ }).check();
  await page.getByRole('button', { name: 'Start the draft' }).click();
  await draftAll(page);
  for (let role = 0; role < 5; role++)
    await page.getByRole('button', { name: /^Player 1/ }).click();
  await page.getByRole('button', { name: 'See the verdict' }).click();
  await expect(
    page.getByText('Custom decks have no stats, so the room’s word is final.'),
  ).toBeVisible();
  // Saved in this browser.
  await page.reload();
  await expect(page.getByRole('radio', { name: /Office Legends/ })).toBeVisible();
});

// People type these: they must wrap or shorten on a small phone, never push the page sideways.
for (const [kind, letter] of [
  ['unbroken', (n: number) => 'W'.repeat(n)],
  ['worded', (n: number) => 'Maximiliana Featherstone Wellington Smythe'.slice(0, n)],
] as const) {
  test(`long names fit a 320px phone (${kind})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const fits = async (screen: string) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: `${process.env.SHOTS}/web-${kind}-${screen.replace(' ', '-')}.png`,
          fullPage: true,
        });
      // Let entrance animations end: a card that tilts in is briefly wider.
      await page.evaluate(() =>
        Promise.allSettled(
          document
            .getAnimations()
            .filter((x) => x.effect?.getComputedTiming().endTime !== Infinity)
            .map((x) => x.finished),
        ),
      );
      // Measured per element, so clipping the page can't hide a wide one. Confetti may fly off.
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll('body *:not(.confetti-piece)')]
          .filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((e) => `${e.tagName} ${e.textContent?.slice(0, 40)}`),
      );
      expect(wide, `${screen} is wider than the phone`).toEqual([]);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${screen} scrolls sideways`).toBeLessThanOrEqual(0);
    };
    await signIn(page, true);
    await page.goto('/play/dream-team');
    await page.getByRole('button', { name: '+ Make your own deck' }).click();
    await page.getByLabel('Deck name').fill(letter(30));
    await page
      .getByLabel('Cards, one per line')
      .fill(Array.from({ length: 12 }, (_, i) => `${i + 10}${letter(38)}`).join('\n'));
    await fits('deck editor');
    await page.getByRole('button', { name: 'Save deck' }).click();
    await page.getByRole('radio', { name: new RegExp(letter(30)) }).check();
    await page.getByLabel('Side 1').fill(letter(20));
    await page.getByLabel('Side 2').fill(`B${letter(19)}`);
    await fits('setup');
    await page.getByRole('button', { name: 'Start the draft' }).click();
    await page.getByRole('button', { name: 'Tap to flip' }).click();
    await fits('flipped card');
    await page.getByRole('button', { name: /Empty/ }).first().click();
    await fits('hand over');
    await draftAll(page);
    await fits('vote');
    for (let role = 0; role < 5; role++)
      await page.getByRole('button', { name: new RegExp(`^${letter(20)}`) }).click();
    await page.getByRole('button', { name: 'See the verdict' }).click();
    await expect(page.getByRole('heading', { name: /^The room says/ })).toBeVisible();
    await fits('verdict');
    // With the level badge now showing, the header keeps its side margin (fonts vary by system).
    const nav = await page.getByRole('navigation', { name: 'Main' }).boundingBox();
    expect(nav!.x + nav!.width).toBeLessThanOrEqual(304);
  });
}

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64',
);

test('with Premium, custom cards can carry a photo, shown in the game', async ({ page }) => {
  await signIn(page, true);
  await page.goto('/play/dream-team');
  await page.getByRole('button', { name: '+ Make your own deck' }).click();
  await page.getByLabel('Deck name').fill('Photo deck');
  await page
    .getByLabel('Cards, one per line')
    .fill(Array.from({ length: 12 }, (_, i) => `Pal ${i + 1}`).join('\n'));
  // Every card gets a photo, so the first flipped card shows one.
  for (let i = 1; i <= 12; i++) {
    await page.getByLabel(`Add the photo of Pal ${i}`, { exact: true }).setInputFiles({
      name: `pal-${i}.png`,
      mimeType: 'image/png',
      buffer: PNG,
    });
    await expect(page.getByLabel(`Change the photo of Pal ${i}`, { exact: true })).toBeAttached();
  }
  await page.getByRole('button', { name: 'Remove the photo of Pal 12' }).click();
  await expect(page.getByLabel('Add the photo of Pal 12', { exact: true })).toBeAttached();
  await page.getByRole('button', { name: 'Save deck' }).click();

  await page.getByRole('radio', { name: /Photo deck/ }).check();
  await page.getByRole('button', { name: 'Start the draft' }).click();
  await page.getByRole('button', { name: 'Tap to flip' }).click();
  const flipped = page.locator('.flip-in');
  const name = (await flipped.locator('p').first().textContent()) ?? '';
  await expect(flipped.locator('img')).toHaveCount(name === 'Pal 12' ? 0 : 1);

  // The photos are saved with the deck in this browser.
  const saved = await page.evaluate(() => localStorage.getItem('gleefy.dream-team.decks.v1'));
  expect(Object.keys(JSON.parse(saved!)[0].photos)).toHaveLength(11);
});
