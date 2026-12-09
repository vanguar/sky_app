/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** Telegram bot backend (telegram-bot/ on Vercel); empty: no donations. */
  readonly VITE_TG_API?: string;
  /** The bot's username, without @. */
  readonly VITE_TG_BOT?: string;
}
