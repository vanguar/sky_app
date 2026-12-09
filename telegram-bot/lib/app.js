// Routes of the bot backend as one Web-standard handler: handle(Request, env) -> Response.
//   POST /api/invoice  {initData, amount, lang} -> {url}   Stars donation invoice (WebApp.openInvoice)
//   POST /api/webhook  Telegram updates: checkout confirmation, language and donation buttons, chat commands
//   GET  /api/setup?key=<BOT_TOKEN>              one-time bot setup (webhook, commands, menu button, texts)
// AstroPoint is free: a donation unlocks nothing, so nothing about payments is stored.
import { CHOOSE, DESCRIPTION, LANG_NAMES, LANGS, langOf, NAME, PROFILE, SHORT, T } from './texts.js';
import { AMOUNTS, api, isAmount, PAYLOAD, token, useEnv, verifyInitData, webAppUrl, webhookSecret } from './tg.js';

// CORS: the app's page (GitHub Pages) calls invoice; it posts text/plain (no preflight).
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...CORS } });

export async function handle(request, env) {
  useEnv(env);
  const url = new URL(request.url);
  const route = url.pathname.replace(/\/+$/, '').split('/').pop();
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (route === 'setup' && request.method === 'GET') return setup(url);
  if (request.method !== 'POST') return json({ error: 'not found' }, 404);
  let body = {};
  try {
    body = JSON.parse(await request.text());
  } catch {
    /* empty or not JSON */
  }
  if (route === 'webhook') return webhook(request, body);
  if (route === 'invoice') {
    const user = verifyInitData(body.initData);
    if (!user) return json({ error: 'bad initData' }, 401);
    if (!isAmount(body.amount)) return json({ error: 'bad amount', amounts: AMOUNTS }, 400);
    try {
      return json({ url: await api('createInvoiceLink', invoice(langOf(body.lang ?? user.language_code), Number(body.amount))) });
    } catch (e) {
      return json({ error: String(e?.message ?? e) }, 502);
    }
  }
  return json({ error: 'not found' }, 404);
}

/** A Stars invoice (createInvoiceLink / sendInvoice parameters). */
function invoice(lang, amount) {
  const t = T[lang];
  return {
    title: t.invoiceTitle,
    description: t.invoiceDesc,
    payload: PAYLOAD,
    currency: 'XTR',
    prices: [{ label: t.invoiceTitle, amount }],
  };
}

/** The app in a chosen language (?lang=, applied by src/platform/telegram). */
function appUrl(lang) {
  const url = new URL(webAppUrl());
  url.searchParams.set('lang', lang);
  return url.toString();
}

const openButton = (lang) => [{ text: T[lang].open, web_app: { url: appUrl(lang) } }];

/** The language prompt: the app's eight languages, two per row. */
function chooser() {
  const buttons = Object.entries(LANG_NAMES).map(([l, name]) => ({ text: name, callback_data: `lang:${l}` }));
  const rows = [];
  for (let i = 0; i < buttons.length; i += 2) rows.push(buttons.slice(i, i + 2));
  return { text: CHOOSE, reply_markup: { inline_keyboard: rows } };
}

/** The full description in the chosen language: Open, Support, a way back to the languages; one line about our game. */
function welcome(lang) {
  const t = T[lang];
  return {
    text: `${DESCRIPTION[lang]}\n\n${t.rover}`,
    reply_markup: {
      inline_keyboard: [
        openButton(lang),
        [{ text: t.donate, callback_data: `don:${lang}` }],
        [{ text: t.language, callback_data: 'langs' }],
      ],
    },
  };
}

/** Donation amounts, two per row; each button sends its invoice. */
function donatePrompt(lang) {
  const buttons = AMOUNTS.map((n) => ({ text: `⭐ ${n}`, callback_data: `pay:${lang}:${n}` }));
  return {
    text: T[lang].donatePrompt,
    reply_markup: { inline_keyboard: [buttons.slice(0, 2), buttons.slice(2)] },
  };
}

async function webhook(request, u) {
  if (!token() || request.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret())
    return new Response(null, { status: 401 });
  try {
    const q = u.pre_checkout_query;
    if (q) {
      // Must be answered within 10 s, or the payment fails.
      const ok = q.invoice_payload === PAYLOAD && q.currency === 'XTR' && isAmount(q.total_amount);
      await api(
        'answerPreCheckoutQuery',
        ok
          ? { pre_checkout_query_id: q.id, ok }
          : { pre_checkout_query_id: q.id, ok, error_message: 'This invoice is out of date, please open a new one.' },
      );
    }
    const cb = u.callback_query;
    if (cb) {
      await api('answerCallbackQuery', { callback_query_id: cb.id });
      const data = cb.data ?? '';
      const chat = cb.message?.chat.id;
      const target = cb.message && { chat_id: chat, message_id: cb.message.message_id };
      const lang = /^lang:(\w+)$/.exec(data)?.[1];
      const don = /^don:(\w+)$/.exec(data)?.[1];
      const pay = /^pay:(\w+):(\d+)$/.exec(data);
      // Language buttons: the prompt turns into the description in that language.
      if (target && T[lang]) await api('editMessageText', { ...target, ...welcome(lang) });
      else if (target && data === 'langs') await api('editMessageText', { ...target, ...chooser() });
      else if (chat && T[don]) await api('sendMessage', { chat_id: chat, ...donatePrompt(don) });
      else if (chat && pay && T[pay[1]] && isAmount(pay[2]))
        await api('sendInvoice', { chat_id: chat, ...invoice(pay[1], Number(pay[2])) });
    }
    const m = u.message;
    if (m) {
      const lang = langOf(m.from?.language_code);
      const t = T[lang];
      const send = (msg) => api('sendMessage', { chat_id: m.chat.id, ...msg });
      const [cmd, arg] = (m.text ?? '').split(/\s+/);
      const command = cmd.split('@')[0];
      if (m.successful_payment)
        await send({ text: `${t.thanks}\n\n${t.rover}`, reply_markup: { inline_keyboard: [openButton(lang)] } });
      // /donate, and /start donate from the website's "Support in Telegram" link.
      else if (command === '/donate' || (command === '/start' && arg === 'donate')) await send(donatePrompt(lang));
      else if (command === '/paysupport') await send({ text: t.support });
      else if (command === '/terms') await send({ text: t.terms });
      // /start, /language and anything else in a private chat: choose the language first.
      else if (m.chat.type === 'private') await send(chooser());
    }
  } catch (e) {
    console.error(e);
  }
  return new Response(null, { status: 200 });
}

async function setup(url) {
  if (!token()) return json({ error: 'BOT_TOKEN is not set' }, 500);
  if (url.searchParams.get('key') !== token()) return json({ error: 'key must be the bot token' }, 401);
  const out = {};
  const step = async (name, method, params) => {
    try {
      out[name] = await api(method, params);
    } catch (e) {
      out[name] = `ERROR ${e.message}`;
    }
  };
  await step('webhook', 'setWebhook', {
    url: `${url.origin}${url.pathname.replace(/setup\/?$/, 'webhook')}`,
    secret_token: webhookSecret(),
    allowed_updates: ['message', 'pre_checkout_query', 'callback_query'],
    drop_pending_updates: true,
  });
  for (const lang of LANGS) {
    const lc = lang === 'en' ? {} : { language_code: lang };
    const t = T[lang];
    await step(`commands_${lang}`, 'setMyCommands', {
      commands: [
        { command: 'start', description: t.cmdStart },
        { command: 'donate', description: t.cmdDonate },
        { command: 'language', description: t.cmdLang },
        { command: 'paysupport', description: t.cmdSupport },
        { command: 'terms', description: t.cmdTerms },
      ],
      ...lc,
    });
    await step(`name_${lang}`, 'setMyName', { name: NAME, ...lc });
    await step(`description_${lang}`, 'setMyDescription', { description: PROFILE[lang], ...lc });
    await step(`short_${lang}`, 'setMyShortDescription', { short_description: SHORT[lang], ...lc });
  }
  await step('menu_button', 'setChatMenuButton', {
    menu_button: { type: 'web_app', text: 'Sky', web_app: { url: webAppUrl() } },
  });
  return json(out);
}
