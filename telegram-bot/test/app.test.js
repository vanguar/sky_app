// Tests of the bot backend with the Telegram Bot API mocked: node --test
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { beforeEach, test } from 'node:test';
import { handle } from '../lib/app.js';
import { CHOOSE, DESCRIPTION, LANG_NAMES, LANGS, langOf, PROFILE, SHORT, T } from '../lib/texts.js';
import { useEnv, webhookSecret } from '../lib/tg.js';

const ENV = { BOT_TOKEN: '123456:TEST-token', WEBAPP_URL: 'https://example.org/sky/' };
const BASE = 'https://bot.example.vercel.app/api';

/** Launch data signed like Telegram does. */
function initData(user = { id: 42, language_code: 'ru' }, authDate = Math.floor(Date.now() / 1000), token = ENV.BOT_TOKEN) {
  const p = new URLSearchParams({ auth_date: String(authDate), query_id: 'AAE', user: JSON.stringify(user), signature: 'sig' });
  const dcs = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  p.set('hash', createHmac('sha256', secret).update(dcs).digest('hex'));
  return p.toString();
}

let calls;
beforeEach(() => {
  calls = [];
  globalThis.fetch = async (url, init) => {
    const method = String(url).split('/').pop();
    calls.push({ method, params: JSON.parse(init.body) });
    const result = method === 'createInvoiceLink' ? 'https://t.me/$invoice' : true;
    return new Response(JSON.stringify({ ok: true, result }));
  };
});

const post = (route, body, headers = {}) =>
  handle(new Request(`${BASE}/${route}`, { method: 'POST', headers: { 'content-type': 'text/plain', ...headers }, body: JSON.stringify(body) }), ENV);
const update = (u) => {
  useEnv(ENV);
  return post('webhook', u, { 'x-telegram-bot-api-secret-token': webhookSecret() });
};

test('invoice: forged, expired or foreign-bot launch data is refused', async () => {
  for (const d of [initData().replace('query_id=AAE', 'query_id=AAF'), initData(undefined, 1_000_000), initData(undefined, undefined, '999:other'), '', undefined]) {
    const r = await post('invoice', { initData: d, amount: 100 });
    assert.equal(r.status, 401);
  }
  assert.equal(calls.length, 0);
});

test('invoice: only the offered amounts, in the user language', async () => {
  for (const amount of [0, 1, 99, -50, 'x', undefined, 100000]) {
    assert.equal((await post('invoice', { initData: initData(), amount })).status, 400);
  }
  const r = await post('invoice', { initData: initData(), amount: 250 });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(await r.json(), { url: 'https://t.me/$invoice' });
  const p = calls.at(-1).params;
  assert.equal(calls.at(-1).method, 'createInvoiceLink');
  assert.equal(p.currency, 'XTR');
  assert.equal(p.payload, 'donate-v1');
  assert.deepEqual(p.prices.map((x) => x.amount), [250]);
  assert.equal(p.title, T.ru.invoiceTitle);
  // An explicit language (the one chosen in the app) wins over Telegram's.
  await post('invoice', { initData: initData(), amount: 50, lang: 'fr' });
  assert.equal(calls.at(-1).params.title, T.fr.invoiceTitle);
});

test('webhook: wrong secret is refused', async () => {
  const r = await post('webhook', { message: { chat: { id: 1, type: 'private' }, text: '/start' } }, { 'x-telegram-bot-api-secret-token': 'nope' });
  assert.equal(r.status, 401);
  assert.equal(calls.length, 0);
});

test('webhook: checkout accepts only donation invoices of the offered amounts', async () => {
  const q = (over) => ({ pre_checkout_query: { id: 'q', currency: 'XTR', total_amount: 100, invoice_payload: 'donate-v1', ...over } });
  await update(q());
  assert.equal(calls.at(-1).params.ok, true);
  for (const bad of [{ total_amount: 7 }, { currency: 'USD' }, { invoice_payload: 'unlock-v1' }]) {
    await update(q(bad));
    assert.equal(calls.at(-1).method, 'answerPreCheckoutQuery');
    assert.equal(calls.at(-1).params.ok, false);
  }
});

test('webhook: /start asks the language, a choice shows the description with Open, Support and our game', async () => {
  await update({ message: { chat: { id: 5, type: 'private' }, from: { language_code: 'de' }, text: '/start' } });
  assert.equal(calls.at(-1).params.text, CHOOSE);
  assert.equal(calls.at(-1).params.reply_markup.inline_keyboard.flat().length, LANGS.length);

  await update({ callback_query: { id: 'c', data: 'lang:uk', message: { chat: { id: 5 }, message_id: 9 } } });
  const e = calls.at(-1);
  assert.equal(e.method, 'editMessageText');
  assert.ok(e.params.text.startsWith(DESCRIPTION.uk));
  assert.ok(e.params.text.includes('@RegolithRoverBot'));
  const [open, donate, lang] = e.params.reply_markup.inline_keyboard;
  assert.equal(open[0].web_app.url, 'https://example.org/sky/?lang=uk');
  assert.equal(donate[0].callback_data, 'don:uk');
  assert.equal(lang[0].callback_data, 'langs');

  await update({ callback_query: { id: 'c', data: 'langs', message: { chat: { id: 5 }, message_id: 9 } } });
  assert.equal(calls.at(-1).params.text, CHOOSE);
});

test('webhook: Support shows the amounts, an amount sends its invoice', async () => {
  await update({ callback_query: { id: 'c', data: 'don:es', message: { chat: { id: 5 }, message_id: 9 } } });
  const prompt = calls.at(-1).params;
  assert.equal(prompt.text, T.es.donatePrompt);
  assert.deepEqual(prompt.reply_markup.inline_keyboard.flat().map((b) => b.callback_data), ['pay:es:50', 'pay:es:100', 'pay:es:250', 'pay:es:500']);

  await update({ callback_query: { id: 'c', data: 'pay:es:500', message: { chat: { id: 5 }, message_id: 10 } } });
  const inv = calls.at(-1);
  assert.equal(inv.method, 'sendInvoice');
  assert.equal(inv.params.chat_id, 5);
  assert.equal(inv.params.prices[0].amount, 500);
  assert.equal(inv.params.title, T.es.invoiceTitle);

  // A forged amount does nothing.
  const n = calls.length;
  await update({ callback_query: { id: 'c', data: 'pay:es:3', message: { chat: { id: 5 }, message_id: 10 } } });
  assert.equal(calls.length, n + 1); // only answerCallbackQuery
});

test('webhook: /donate and the website link /start donate show the amounts', async () => {
  for (const text of ['/donate', '/donate@AstroPointSkyBot', '/start donate']) {
    await update({ message: { chat: { id: 5, type: 'private' }, from: { language_code: 'it' }, text } });
    assert.equal(calls.at(-1).params.text, T.it.donatePrompt);
  }
});

test('webhook: thanks after a donation, support and terms', async () => {
  await update({ message: { chat: { id: 5, type: 'private' }, from: { language_code: 'ar' }, successful_payment: { currency: 'XTR', total_amount: 100 } } });
  assert.ok(calls.at(-1).params.text.startsWith(T.ar.thanks));
  assert.ok(calls.at(-1).params.text.includes('@RegolithRoverBot'));
  await update({ message: { chat: { id: 5, type: 'private' }, from: { language_code: 'en' }, text: '/paysupport' } });
  assert.equal(calls.at(-1).params.text, T.en.support);
  await update({ message: { chat: { id: 5, type: 'private' }, from: { language_code: 'ru' }, text: '/terms' } });
  assert.equal(calls.at(-1).params.text, T.ru.terms);
});

test('setup: needs the token as key, then configures everything', async () => {
  const get = (q) => handle(new Request(`${BASE}/setup${q}`), ENV);
  assert.equal((await get('?key=wrong')).status, 401);
  const out = await (await get(`?key=${encodeURIComponent(ENV.BOT_TOKEN)}`)).json();
  for (const [k, v] of Object.entries(out)) assert.equal(v, true, k);
  const hook = calls.find((c) => c.method === 'setWebhook').params;
  assert.equal(hook.url, `${BASE}/webhook`);
  assert.equal(hook.secret_token, (useEnv(ENV), webhookSecret()));
  assert.equal(calls.find((c) => c.method === 'setChatMenuButton').params.menu_button.web_app.url, ENV.WEBAPP_URL);
});

test('texts: every language complete and within Telegram limits', () => {
  assert.deepEqual(Object.keys(LANG_NAMES), LANGS);
  const keys = Object.keys(T.en);
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(T[l]), keys, l);
    assert.ok(SHORT[l].length <= 120, `short ${l}: ${SHORT[l].length}`);
    assert.ok(PROFILE[l].length <= 512, `profile ${l}: ${PROFILE[l].length}`);
    assert.ok(T[l].invoiceTitle.length <= 32, `title ${l}`);
    assert.ok(T[l].invoiceDesc.length <= 255, `desc ${l}`);
    for (const c of ['cmdStart', 'cmdDonate', 'cmdLang', 'cmdSupport', 'cmdTerms']) assert.ok(T[l][c].length <= 256);
    assert.ok(`${DESCRIPTION[l]}\n\n${T[l].rover}`.length <= 4096);
  }
  assert.equal(langOf('uk-UA'), 'uk');
  assert.equal(langOf('be'), 'ru');
  assert.equal(langOf('pt-br'), 'en');
  assert.equal(langOf(undefined), 'en');
});
