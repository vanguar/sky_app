import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { App } from './app/App';
import { PlatformProvider } from './app/providers/PlatformProvider';
import { initI18n } from './i18n';
import { DEFAULT_LANGUAGE, detectBrowserLanguage } from './i18n/languages';
import { inTelegram, loadTelegram, setupWebApp, telegramLanguage } from './platform/telegram/telegram';
import { languageFromUrl } from './platform/telegram/launch-language';
import { useSettingsStore } from './store/settings-store';
import './styles.css';

// The language chosen in the Telegram bot (?lang=) is applied once per choice.
const fromUrl = languageFromUrl(location.search);
if (fromUrl) useSettingsStore.getState().setLanguage(fromUrl);

// Language: saved choice → Telegram user → browser preference → English (onboarding then asks).
const saved = useSettingsStore.getState().language;
const tgLanguage = inTelegram ? telegramLanguage() : undefined;
const detected = detectBrowserLanguage([
  ...(tgLanguage ? [tgLanguage] : []),
  ...(typeof navigator !== 'undefined' ? navigator.languages : []),
]);
const askLanguage = !saved && !detected;

// In Telegram its script must read the launch data from the URL hash before the app's
// hash routing replaces it; outside Telegram this resolves at once.
void Promise.all([initI18n(saved ?? detected ?? DEFAULT_LANGUAGE), loadTelegram()]).then(([i18n, wa]) => {
  if (wa) setupWebApp(wa);
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <PlatformProvider>
          <App askLanguage={askLanguage} />
        </PlatformProvider>
      </I18nextProvider>
    </StrictMode>,
  );
});
