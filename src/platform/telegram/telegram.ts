/**
 * Telegram Mini App: AstroPoint opened from its bot.
 * - detected from the launch data Telegram puts in the URL hash (kept in sessionStorage by
 *   Telegram's script across reloads); outside Telegram nothing here runs;
 * - Telegram's script is loaded only then (no third-party request for the plain website);
 * - the app stays free: the only payment is a voluntary donation with Telegram Stars
 *   (backend: telegram-bot/, a Vercel Function).
 */

/**
 * Backend of the bot, set at build time: VITE_TG_API from the repository variable TG_API
 * (.github/workflows/deploy-pages.yml). Without it there is no donation button anywhere.
 */
export const TG_API: string = ((import.meta.env.VITE_TG_API as string | undefined) ?? '').replace(/\/+$/, '');
/** The bot's username (repository variable TG_BOT), for "Support in Telegram" on the website. */
export const TG_BOT: string = (import.meta.env.VITE_TG_BOT as string | undefined) || 'AstroPointSkyBot';
/** Donation amounts in Stars; the backend accepts exactly these (telegram-bot/lib/tg.js). */
export const DONATION_AMOUNTS = [50, 100, 250, 500] as const;

type InvoiceStatus = 'paid' | 'cancelled' | 'failed' | 'pending';
type HomeStatus = 'unsupported' | 'unknown' | 'added' | 'missed';

/** The part of Telegram.WebApp (https://core.telegram.org/bots/webapps) the app uses. */
export interface TgWebApp {
  initData: string;
  platform: string;
  isVersionAtLeast(v: string): boolean;
  ready(): void;
  expand(): void;
  disableVerticalSwipes(): void;
  setHeaderColor(c: string): void;
  setBackgroundColor(c: string): void;
  setBottomBarColor(c: string): void;
  openInvoice(url: string, cb: (status: InvoiceStatus) => void): void;
  openLink(url: string): void;
  openTelegramLink(url: string): void;
  addToHomeScreen(): void;
  checkHomeScreenStatus(cb: (status: HomeStatus) => void): void;
  onEvent(event: string, cb: () => void): void;
}

/** Raw launch data (initData) when the page was opened as a Mini App, else ''. */
function launchData(): string {
  try {
    const h = new URLSearchParams(location.hash.slice(1)).get('tgWebAppData');
    if (h) return h;
    const saved = JSON.parse(sessionStorage.getItem('__telegram__initParams') ?? '{}') as {
      tgWebAppData?: string;
    };
    return saved.tgWebAppData ?? '';
  } catch {
    return '';
  }
}

const RAW = typeof location === 'undefined' ? '' : launchData();
export const inTelegram = RAW !== '';

/** Language of the Telegram user (from the launch data, before Telegram's script has loaded). */
export function telegramLanguage(): string | undefined {
  try {
    const u = JSON.parse(new URLSearchParams(RAW).get('user') ?? 'null') as { language_code?: string } | null;
    return u?.language_code;
  } catch {
    return undefined;
  }
}

let webApp: TgWebApp | null = null;
let loading: Promise<TgWebApp | null> | null = null;

/**
 * Telegram's script (once), resolved with null outside Telegram, on failure or after timeoutMs.
 * Must finish before the app rewrites the URL hash: the script reads its launch data from there.
 */
export function loadTelegram(timeoutMs = 5000): Promise<TgWebApp | null> {
  if (!inTelegram) return Promise.resolve(null);
  loading ??= new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://telegram.org/js/telegram-web-app.js';
    const timer = setTimeout(() => resolve(null), timeoutMs);
    s.onload = () => {
      clearTimeout(timer);
      webApp = (window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp ?? null;
      resolve(webApp);
    };
    s.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    document.head.append(s);
  });
  return loading;
}

const can = (wa: TgWebApp, v: string) => {
  try {
    return wa.isVersionAtLeast(v);
  } catch {
    return false;
  }
};

/** Native look in Telegram: the app's colours, full height, no swipe-to-close while dragging the sky. */
export function setupWebApp(wa: TgWebApp): void {
  document.documentElement.classList.add('tg');
  wa.ready();
  wa.expand();
  try {
    wa.setHeaderColor('#05060f');
    wa.setBackgroundColor('#05060f');
    if (can(wa, '7.10')) wa.setBottomBarColor('#05060f');
    if (can(wa, '7.7')) wa.disableVerticalSwipes();
  } catch (e) {
    console.warn('[tg]', e);
  }
}

/** Can a donation be made right here (in Telegram, with the backend configured)? */
export const canDonateHere = () => inTelegram && TG_API !== '';
/** Is the bot live at all (the website then links to it for donations)? */
export const donationsEnabled = () => TG_API !== '';
/** The bot's donation prompt (/start donate), for the website. */
export const donateInBotUrl = () => `https://t.me/${TG_BOT}?start=donate`;

export type DonationResult = 'paid' | 'cancelled' | 'failed';

/** A Stars donation from inside the Mini App: invoice from the backend, then Telegram's payment sheet. */
export async function donate(amount: number, lang: string): Promise<DonationResult> {
  const wa = webApp ?? (await loadTelegram());
  if (!wa || !TG_API) return 'failed';
  try {
    const r = await fetch(`${TG_API}/api/invoice`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ initData: wa.initData, amount, lang }),
    });
    const { url } = (await r.json()) as { url?: string };
    if (!r.ok || !url) return 'failed';
    return await new Promise((resolve) =>
      wa.openInvoice(url, (status) =>
        resolve(status === 'paid' ? 'paid' : status === 'cancelled' ? 'cancelled' : 'failed'),
      ),
    );
  } catch {
    return 'failed';
  }
}

/**
 * Opens a link: in Telegram t.me links stay inside Telegram (openTelegramLink) and others open
 * in the browser (openLink); on the website, a new tab.
 */
export function openExternal(url: string): void {
  const wa = webApp;
  try {
    if (wa && /^https:\/\/t\.me\//.test(url)) return wa.openTelegramLink(url);
    if (wa) return wa.openLink(url);
  } catch {
    /* older client: fall through */
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

/** Props of a link that opens with openExternal (keeps href for long-press, new tab, screen readers). */
export function externalLink(url: string) {
  return {
    href: url,
    target: '_blank',
    rel: 'noopener noreferrer',
    onClick: (e: { preventDefault(): void }) => {
      if (!webApp) return;
      e.preventDefault();
      openExternal(url);
    },
  };
}

/** "Add to home screen" (Bot API 8.0): calls show(true) when the button makes sense; returns the action. */
export function homeScreen(show: (on: boolean) => void): () => void {
  const wa = webApp;
  if (!wa || !can(wa, '8.0')) {
    show(false);
    return () => undefined;
  }
  wa.checkHomeScreenStatus((s) => show(s === 'missed' || s === 'unknown'));
  wa.onEvent('homeScreenAdded', () => show(false));
  return () => wa.addToHomeScreen();
}
