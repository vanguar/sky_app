import type { LanguageCode } from '../../catalog/types';
import { isSupportedLanguage } from '../../i18n/languages';

const KEY = 'astropoint.langFromUrl';

/**
 * The language chosen in the Telegram bot (?lang= of the Mini App link). Returned only once per
 * choice, so a later change in Settings is kept until another language is chosen in the bot.
 */
export function languageFromUrl(
  search: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = safeStorage(),
): LanguageCode | null {
  const lang = new URLSearchParams(search).get('lang');
  if (!isSupportedLanguage(lang)) return null;
  try {
    if (storage?.getItem(KEY) === lang) return null;
    storage?.setItem(KEY, lang);
  } catch {
    /* no storage: apply for this session */
  }
  return lang;
}

function safeStorage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}
