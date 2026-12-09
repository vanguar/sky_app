import { describe, expect, it } from 'vitest';
import { LANDMARKS } from '../../catalog/planets/planet-data';
import { languageFromUrl } from './launch-language';
import { ROVER_SITES, roverSitesOf, roverUrl } from './rover';
import { DONATION_AMOUNTS, donateInBotUrl, inTelegram } from './telegram';

function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe('Regolith Rover links', () => {
  it('every game site is a landmark of its globe', () => {
    for (const s of ROVER_SITES) {
      expect(LANDMARKS[s.world]?.some((l) => l.name === s.landmark)).toBe(true);
    }
    expect(roverSitesOf('moon').map((s) => s.site)).toEqual(['apollo15', 'apollo17']);
    expect(roverSitesOf('mars').map((s) => s.site)).toEqual(['jezero', 'gale', 'pavonis']);
    expect(roverSitesOf('jupiter')).toEqual([]);
  });

  it('website: world, site and a language the game has', () => {
    const gale = ROVER_SITES.find((s) => s.site === 'gale')!;
    expect(roverUrl(gale, 'de', false)).toBe(
      'https://vanguar.github.io/moon-rover/?world=mars&site=gale&lang=de',
    );
    expect(roverUrl(gale, 'fr', false)).toBe('https://vanguar.github.io/moon-rover/?world=mars&site=gale');
    expect(roverUrl(undefined, undefined, false)).toBe('https://vanguar.github.io/moon-rover/');
  });

  it('Telegram: the game Mini App with the site as start parameter', () => {
    const a15 = ROVER_SITES[0];
    expect(roverUrl(a15, 'ru', true)).toBe('https://t.me/RegolithRoverBot/play?startapp=apollo15');
    expect(roverUrl(undefined, 'ru', true)).toBe('https://t.me/RegolithRoverBot/play');
    // Telegram allows only [A-Za-z0-9_-] in startapp.
    for (const s of ROVER_SITES) expect(s.site).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });
});

describe('Telegram', () => {
  it('is not detected outside Telegram', () => {
    expect(inTelegram).toBe(false);
  });

  it('donation amounts match the bot and the website links to its prompt', () => {
    expect([...DONATION_AMOUNTS]).toEqual([50, 100, 250, 500]);
    expect(donateInBotUrl()).toBe('https://t.me/AstroPointSkyBot?start=donate');
  });

  it('?lang= from the bot is applied once per choice', () => {
    const st = memoryStorage();
    expect(languageFromUrl('?lang=uk', st)).toBe('uk');
    expect(languageFromUrl('?lang=uk', st)).toBeNull();
    expect(languageFromUrl('?lang=fr', st)).toBe('fr');
    expect(languageFromUrl('?lang=zh', st)).toBeNull();
    expect(languageFromUrl('', st)).toBeNull();
    expect(languageFromUrl('?lang=de', null)).toBe('de');
  });
});
