/**
 * Our other project, Regolith Rover (https://github.com/vanguar/moon-rover): a game driving Moon and
 * Mars rovers on the real terrain of these landing sites. AstroPoint mentions it only where it fits:
 * the Moon and Mars globes (at the sites the game has) and "About".
 */
import { inTelegram } from './telegram';

export const ROVER_WEB = 'https://vanguar.github.io/moon-rover/';
/** The game's Mini App (t.me/<bot>/<short name>); ?startapp=<site> opens that landing site. */
export const ROVER_TG = 'https://t.me/RegolithRoverBot/play';

export interface RoverSite {
  /** Landmark name in LANDMARKS (src/catalog/planets/planet-data.ts). */
  landmark: string;
  /** Short label for the link. */
  label: string;
  world: 'moon' | 'mars';
  /** The game's landing-site id (moon-rover src/world.ts). */
  site: string;
}

export const ROVER_SITES: readonly RoverSite[] = [
  { landmark: 'Apollo 15', label: 'Apollo 15', world: 'moon', site: 'apollo15' },
  { landmark: 'Apollo 17', label: 'Apollo 17', world: 'moon', site: 'apollo17' },
  { landmark: 'Jezero · Perseverance', label: 'Jezero', world: 'mars', site: 'jezero' },
  { landmark: 'Gale · Curiosity', label: 'Gale', world: 'mars', site: 'gale' },
  { landmark: 'Pavonis Mons', label: 'Pavonis Mons', world: 'mars', site: 'pavonis' },
];

export const roverSitesOf = (body: string) => ROVER_SITES.filter((s) => s.world === body);

/** Languages of the game (it falls back to its own choice for the others). */
const ROVER_LANGS = ['en', 'ru', 'uk', 'de', 'ar'];

/** The game, optionally at a landing site: its Mini App inside Telegram, its website elsewhere. */
export function roverUrl(site?: RoverSite, lang?: string, telegram = inTelegram): string {
  if (telegram) return site ? `${ROVER_TG}?startapp=${site.site}` : ROVER_TG;
  const url = new URL(ROVER_WEB);
  if (site) {
    url.searchParams.set('world', site.world);
    url.searchParams.set('site', site.site);
  }
  if (lang && ROVER_LANGS.includes(lang)) url.searchParams.set('lang', lang);
  return url.toString();
}
