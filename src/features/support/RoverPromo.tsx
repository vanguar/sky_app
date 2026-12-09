import { useTranslation } from 'react-i18next';
import { roverUrl } from '../../platform/telegram/rover';
import { externalLink } from '../../platform/telegram/telegram';

/** One quiet line about our other project (About, Support). */
export function RoverPromo() {
  const { t, i18n } = useTranslation();
  return (
    <section className="sheet-section" data-testid="rover-promo">
      <h3>{t('promo.otherProjects')}</h3>
      <a className="promo-card" {...externalLink(roverUrl(undefined, i18n.language))}>
        <span className="promo-icon" aria-hidden="true">
          🚙
        </span>
        <span className="small">{t('promo.roverText')}</span>
      </a>
    </section>
  );
}
