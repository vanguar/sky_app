# Telegram Mini App AstroPoint

Сайт `https://vanguar.github.io/sky_app/` открывается в Telegram как Mini App бота **@AstroPointSkyBot**.
Обычный сайт не меняется: скрипт Telegram подгружается только при запуске из Telegram.

## Что работает

- **Бесплатно.** Ничего не блокируется. Есть только добровольный донат звёздами Telegram
  (50 / 100 / 250 / 500 ⭐), который ничего не открывает.
- **Меню → «⭐ Поддержать AstroPoint».** В Telegram платёжное окно открывается прямо в приложении
  (`WebApp.openInvoice`), после оплаты появляется «Спасибо». На сайте вместо этого кнопка «Поддержать в Telegram»
  ведёт в бота (`t.me/AstroPointSkyBot?start=donate`). Пока не задан `TG_API`, пункта нет нигде.
- **Язык:** выбранный в боте (`?lang=`, применяется один раз на выбор, потом смена в настройках сохраняется),
  иначе язык Telegram, иначе язык браузера.
- **Вид:** цвета шапки и фона Telegram под тёмную тему, во весь рост (`expand`), смахивание вниз не закрывает
  приложение (небо тянут пальцем), отступы Telegram учитываются (`html.tg` в `src/styles.css`).
- **«На главный экран»** в меню (Bot API 8.0), если Telegram это умеет и ярлыка ещё нет.
- **Бот:** `/start` — выбор из 8 языков, затем описание, «🔭 Открыть небо», «⭐ Поддержать проект», «🌐 Язык»;
  `/donate` — суммы, каждая присылает счёт; `/paysupport` и `/terms` (обязательны для приёма звёзд);
  благодарность после оплаты. Профиль и команды бота на 8 языках (`telegram-bot/lib/texts.js`).

## Перекрёстная реклама с Regolith Rover

Без баннеров и всплывающих окон, только там, где это по смыслу:

| Где | Что |
|---|---|
| AstroPoint, 3D-глобус Луны / Марса | строка «🚙 Проехать здесь в нашей игре Regolith Rover: Apollo 15 · Apollo 17» (Марс: Jezero · Gale · Pavonis Mons). В Telegram ссылка открывает Mini App игры сразу на этом месте (`t.me/RegolithRoverBot/play?startapp=gale`), на сайте — сайт игры (`?world=mars&site=gale`) |
| AstroPoint, меню → внизу «Ещё наш проект» и окно «Поддержать» | карточка Regolith Rover |
| Бот AstroPoint | одна строка о @RegolithRoverBot в приветствии и в благодарности за донат |
| Regolith Rover, меню, над подписью автора | «🔭 Где Луна и Марс на вашем небе прямо сейчас — наш бесплатный планетарий AstroPoint» (в Telegram → бот, на сайте → сайт) |
| Бот Regolith Rover | одна строка о @AstroPointSkyBot в приветствии и в благодарности за покупку |

Места игры: `src/platform/telegram/rover.ts`. Игра читает `startapp` в `moon-rover/src/telegram.ts` (`launchSite`).

## Устройство

| Файл | Что |
|---|---|
| `src/platform/telegram/telegram.ts` | распознавание запуска, загрузка скрипта Telegram до первого рендера (он должен прочитать данные запуска из `#hash` раньше, чем маршрутизация приложения его заменит), вид, донат, ссылки |
| `src/platform/telegram/launch-language.ts` | `?lang=` из бота |
| `src/platform/telegram/rover.ts` | ссылки на Regolith Rover |
| `src/features/support/` | окно «Поддержать», карточка Rover |
| `telegram-bot/` | бэкенд: `/api/invoice`, `/api/webhook`, `/api/setup` — функции Vercel без зависимостей и без базы данных |
| `telegram-bot/test/app.test.js` | тесты бэкенда (`npm --prefix telegram-bot test`, идут и в CI) |
| `e2e/telegram.spec.ts` | браузерная проверка с поддельным Telegram; донат проверяется, если сборка с `VITE_TG_API` |

Хостинг бэкенда: **Vercel**, проект `vanguars-projects/astropoint-bot`, адрес `https://astropoint-bot.vercel.app`.
Сайт остаётся на GitHub Pages. Деплой бэкенда — вручную: `cd telegram-bot && npx vercel@latest deploy --prod`
(к GitHub проект не подключён, пуши сайта его не трогают). Бесплатный тариф Vercel (Hobby) по условиям для
некоммерческого использования; добровольные донаты в бесплатном приложении — серая зона, при росте — тариф Pro.

## Что сделать владельцу (один раз)

1. **Бот.** `@BotFather` → `/newbot` → имя `AstroPoint` → username `AstroPointSkyBot`
   (`@AstroPointBot` занят). Скопировать **токен** (в чат его не вставлять).
   Аватар: `/setuserpic` → `public/icons/icon-512.png`.
   Если username другой — сказать Claude: он меняется в `TG_BOT` (шаг 4), в текстах ботов и в игре.
2. **Токен в Vercel.** <https://vercel.com/vanguars-projects/astropoint-bot/settings/environment-variables> →
   *Add* → Key `BOT_TOKEN`, Value — токен, отметить *Sensitive*, окружение *Production* → *Save*.
   Затем передеплоить: `cd telegram-bot && npx vercel@latest deploy --prod` (может сделать Claude).
3. **Настройка бота** — открыть в браузере `https://astropoint-bot.vercel.app/api/setup?key=<ТОКЕН>`.
   В ответе все пункты должны быть `true` (вебхук, команды, имя, описания на 8 языках, кнопка меню).
4. **Включить донаты на сайте:**
   ```
   gh variable set TG_API --body "https://astropoint-bot.vercel.app"
   gh variable set TG_BOT --body "AstroPointSkyBot"
   gh workflow run deploy-pages.yml
   ```
5. **Mini App в BotFather:** `/mybots` → бот → *Bot Settings* → *Configure Mini App* → *Enable Mini App* →
   URL `https://vanguar.github.io/sky_app/`. По желанию прямая ссылка: `/newapp` → бот → название `AstroPoint`,
   описание, обложка 640×360, URL тот же, короткое имя `sky` → `https://t.me/AstroPointSkyBot/sky`.
6. **Проверка доната:** пожертвовать 50 ⭐ из приложения. Звёзды можно вернуть себе методом Bot API
   `refundStarPayment` (Claude сделает по `telegram_payment_charge_id` из сообщения об оплате).

Вывод звёзд: <https://fragment.com> (через 21 день после оплаты, от 1000 ⭐).
