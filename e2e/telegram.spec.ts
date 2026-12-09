import { expect, test, type Page } from '@playwright/test';
import { seedSettings } from './helpers';

/** Backend address baked into the build (VITE_TG_API); without it there is no donation button. */
const TG_API = (process.env.VITE_TG_API ?? '').replace(/\/+$/, '');
const INIT_DATA =
  'query_id=AAE&user=%7B%22id%22%3A42%2C%22language_code%22%3A%22ru%22%7D&auth_date=1&hash=abc';

/** A stand-in for telegram-web-app.js that records what the app asks of Telegram. */
async function fakeTelegram(page: Page) {
  await page.route('https://telegram.org/js/telegram-web-app.js', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
        const calls = (window.__tg = []);
        const rec = (name) => (...args) => { calls.push([name, ...args.filter((a) => typeof a !== 'function')]); };
        // Like the real script: launch data from the hash, kept in sessionStorage across reloads.
        const saved = JSON.parse(sessionStorage.getItem('__telegram__initParams') || '{}');
        const data = new URLSearchParams(location.hash.slice(1)).get('tgWebAppData') || saved.tgWebAppData || '';
        sessionStorage.setItem('__telegram__initParams', JSON.stringify({ tgWebAppData: data }));
        window.Telegram = { WebApp: {
          initData: data, platform: 'android',
          isVersionAtLeast: () => true,
          ready: rec('ready'), expand: rec('expand'), disableVerticalSwipes: rec('disableVerticalSwipes'),
          setHeaderColor: rec('setHeaderColor'), setBackgroundColor: rec('setBackgroundColor'),
          setBottomBarColor: rec('setBottomBarColor'), openLink: rec('openLink'),
          openTelegramLink: rec('openTelegramLink'), addToHomeScreen: rec('addToHomeScreen'),
          onEvent: rec('onEvent'),
          checkHomeScreenStatus: (cb) => cb('missed'),
          openInvoice: (url, cb) => { calls.push(['openInvoice', url]); setTimeout(() => cb('paid'), 50); },
        } };`,
    }),
  );
}

const tgCalls = (page: Page) => page.evaluate(() => (window as unknown as { __tg: unknown[][] }).__tg);

test.describe('Telegram Mini App', () => {
  test('launch: Telegram set up before routing, language from the bot, game link stays in Telegram', async ({
    page,
  }) => {
    await seedSettings(page);
    await fakeTelegram(page);
    await page.goto(`./?lang=de#tgWebAppData=${encodeURIComponent(INIT_DATA)}&tgWebAppVersion=8.0`);
    await expect(page.locator('html')).toHaveClass(/\btg\b/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    const calls = await tgCalls(page);
    expect(calls.map((c) => c[0])).toEqual(
      expect.arrayContaining(['ready', 'expand', 'disableVerticalSwipes', 'setHeaderColor']),
    );
    // The script saw the launch data: it was loaded before the app rewrote the hash.
    expect(
      await page.evaluate(
        () => (window as unknown as { Telegram: { WebApp: { initData: string } } }).Telegram.WebApp.initData,
      ),
    ).toBe(INIT_DATA);

    // Moon globe: "drive here" opens the game's Mini App at that landing site.
    await page.goto('./#/object/moon');
    await page.getByTestId('details-3d').click();
    const line = page.getByTestId('rover-line');
    await expect(line).toContainText('Regolith Rover');
    await line.getByRole('link', { name: 'Apollo 15' }).click();
    expect(await tgCalls(page)).toContainEqual([
      'openTelegramLink',
      'https://t.me/RegolithRoverBot/play?startapp=apollo15',
    ]);
    await page.getByTestId('close-3d').click();

    // "Add to home screen" is offered in the menu.
    await page.getByRole('button', { name: 'Menü' }).click();
    await page.getByRole('button', { name: 'Zum Startbildschirm' }).click();
    expect((await tgCalls(page)).map((c) => c[0])).toContain('addToHomeScreen');
  });

  test('donation with Stars inside Telegram', async ({ page }) => {
    test.skip(!TG_API, 'build without VITE_TG_API: no donations');
    await seedSettings(page);
    await fakeTelegram(page);
    let invoiceBody: Record<string, unknown> | null = null;
    await page.route(`${TG_API}/api/invoice`, async (route) => {
      invoiceBody = JSON.parse(route.request().postData() ?? '{}');
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ url: 'https://t.me/$inv' }),
      });
    });
    await page.goto(`./#tgWebAppData=${encodeURIComponent(INIT_DATA)}&tgWebAppVersion=8.0`);
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByTestId('menu-support').click();
    await page.getByTestId('donate-100').click();
    await expect(page.getByText('Thank you for your support!')).toBeVisible();
    expect(invoiceBody).toEqual({ initData: INIT_DATA, amount: 100, lang: 'en' });
    expect(await tgCalls(page)).toContainEqual(['openInvoice', 'https://t.me/$inv']);
    await expect(page.getByTestId('support-sheet')).toBeHidden();
  });
});

test.describe('website', () => {
  test('Telegram is not loaded; the game links go to its website', async ({ page }) => {
    let telegramRequested = false;
    await page.route('https://telegram.org/**', (route) => {
      telegramRequested = true;
      return route.abort();
    });
    await seedSettings(page);
    await page.goto('./#/object/mars');
    await page.getByTestId('details-3d').click();
    const jezero = page.getByTestId('rover-line').getByRole('link', { name: 'Jezero' });
    await expect(jezero).toHaveAttribute(
      'href',
      'https://vanguar.github.io/moon-rover/?world=mars&site=jezero&lang=en',
    );
    await expect(jezero).toHaveAttribute('target', '_blank');
    await page.getByTestId('close-3d').click();

    // Jupiter has no game site: no line.
    await page.goto('./#/object/jupiter');
    await page.getByTestId('details-3d').click();
    await expect(page.getByTestId('planet-3d')).toBeVisible();
    await expect(page.getByTestId('rover-line')).toHaveCount(0);
    await page.getByTestId('close-3d').click();

    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByTestId('rover-promo').getByRole('link')).toHaveAttribute(
      'href',
      'https://vanguar.github.io/moon-rover/?lang=en',
    );
    await expect(page.getByRole('button', { name: 'Add to home screen' })).toHaveCount(0);
    if (TG_API) {
      await page.getByTestId('menu-support').click();
      await expect(page.getByTestId('donate-bot')).toHaveAttribute(
        'href',
        /^https:\/\/t\.me\/\w+\?start=donate$/,
      );
    } else {
      await expect(page.getByTestId('menu-support')).toHaveCount(0);
    }
    expect(telegramRequested).toBe(false);
  });
});
