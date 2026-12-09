import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sheet } from '../../components/Sheet';
import {
  canDonateHere,
  donate,
  DONATION_AMOUNTS,
  donateInBotUrl,
  externalLink,
} from '../../platform/telegram/telegram';
import { useUiStore } from '../../store/ui-store';
import { RoverPromo } from './RoverPromo';

/**
 * Voluntary donation with Telegram Stars. In the Mini App the payment sheet opens right here;
 * on the website the button leads to the bot's donation prompt. Nothing is unlocked by it.
 */
export function SupportSheet() {
  const { t, i18n } = useTranslation();
  const open = useUiStore((s) => s.panel === 'support');
  const close = useUiStore((s) => s.closePanel);
  const pushToast = useUiStore((s) => s.pushToast);
  const [busy, setBusy] = useState(false);

  const pay = async (amount: number) => {
    setBusy(true);
    const result = await donate(amount, i18n.language);
    setBusy(false);
    if (result === 'paid') {
      pushToast({ messageKey: 'support.thanks', tone: 'info', durationMs: 7000 });
      close();
    } else if (result === 'failed') pushToast({ messageKey: 'support.failed', tone: 'warning' });
  };

  return (
    <Sheet open={open} title={t('support.title')} onClose={close} testId="support-sheet">
      <section className="sheet-section">
        <p>{t('support.text')}</p>
        {canDonateHere() ? (
          <>
            <p className="small muted">{t('support.choose')}</p>
            <div className="donate-amounts">
              {DONATION_AMOUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="btn"
                  disabled={busy}
                  onClick={() => void pay(n)}
                  data-testid={`donate-${n}`}
                >
                  {t('support.amount', { n })}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <a
              className="btn btn-accent btn-block"
              {...externalLink(donateInBotUrl())}
              data-testid="donate-bot"
            >
              {t('support.inTelegram')}
            </a>
            <p className="small muted">{t('support.websiteHint')}</p>
          </>
        )}
      </section>
      <RoverPromo />
    </Sheet>
  );
}
