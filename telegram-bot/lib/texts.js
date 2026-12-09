// Texts of the bot: its profile (description) and its chat replies, in the app's languages.
// Telegram shows the profile in the user's app language; 'en' is the default for all others.
export const NAME = 'AstroPoint';
export const LANGS = ['en', 'ru', 'uk', 'de', 'fr', 'es', 'it', 'ar'];

/** The bot's language for a Telegram language_code. */
export function langOf(code) {
  const c = (code ?? '').toLowerCase();
  if (c.startsWith('uk')) return 'uk';
  if (/^(ru|be|kk)/.test(c)) return 'ru';
  for (const l of ['de', 'fr', 'es', 'it', 'ar']) if (c.startsWith(l)) return l;
  return 'en';
}

/** Languages in the order of the app's own list, with the names it shows. */
export const LANG_NAMES = {
  en: 'English',
  ru: 'Русский',
  uk: 'Українська',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  ar: 'العربية',
};

/** The language prompt of /start: before any language is known, so in all of them. */
export const CHOOSE =
  '🌐 Choose your language · Выберите язык · Оберіть мову\nSprache wählen · Choisissez la langue · Elige idioma\nScegli la lingua · اختر اللغة';

/** At most 120 characters (bot profile, link previews). */
export const SHORT = {
  en: 'Point your phone at the sky: stars, planets, the Moon and constellations above you, right now.',
  ru: 'Наведите телефон на небо: звёзды, планеты, Луна и созвездия над вами прямо сейчас.',
  uk: 'Наведіть телефон на небо: зорі, планети, Місяць і сузір’я над вами просто зараз.',
  de: 'Richte dein Handy auf den Himmel: Sterne, Planeten, Mond und Sternbilder über dir – jetzt.',
  fr: 'Pointez votre téléphone vers le ciel : étoiles, planètes, Lune et constellations au-dessus de vous.',
  es: 'Apunta tu móvil al cielo: estrellas, planetas, la Luna y las constelaciones sobre ti, ahora mismo.',
  it: 'Punta il telefono al cielo: stelle, pianeti, la Luna e le costellazioni sopra di te, adesso.',
  ar: 'وجّه هاتفك نحو السماء: النجوم والكواكب والقمر والكوكبات فوقك الآن.',
};

const START = {
  en: '👇 Start the bot, choose your language and open the sky.',
  ru: '👇 Запустите бота, выберите язык и откройте небо.',
  uk: '👇 Запустіть бота, оберіть мову і відкрийте небо.',
  de: '👇 Starte den Bot, wähle deine Sprache und öffne den Himmel.',
  fr: '👇 Lancez le bot, choisissez votre langue et ouvrez le ciel.',
  es: '👇 Inicia el bot, elige tu idioma y abre el cielo.',
  it: '👇 Avvia il bot, scegli la lingua e apri il cielo.',
  ar: '👇 شغّل البوت، اختر لغتك وافتح السماء.',
};

/** The app is free: no ads, no account, donations are voluntary. */
const FREE = {
  en: '🆓 Free, no ads, no account. Works offline.',
  ru: '🆓 Бесплатно, без рекламы и регистрации. Работает офлайн.',
  uk: '🆓 Безкоштовно, без реклами й реєстрації. Працює офлайн.',
  de: '🆓 Kostenlos, ohne Werbung und ohne Konto. Funktioniert offline.',
  fr: '🆓 Gratuit, sans publicité ni compte. Fonctionne hors ligne.',
  es: '🆓 Gratis, sin anuncios ni cuenta. Funciona sin conexión.',
  it: '🆓 Gratis, senza pubblicità né account. Funziona offline.',
  ar: '🆓 مجاني، بلا إعلانات ولا حساب. يعمل دون اتصال.',
};

/** The bot's profile ("What can this bot do?", shown before /start; at most 512 characters). */
export const PROFILE = Object.fromEntries(LANGS.map((l) => [l, `${SHORT[l]}

${FREE[l]}

${START[l]}`]));

/** The full description, sent after the language is chosen. */
export const DESCRIPTION = {
  en:
    '🔭 AstroPoint is a planetarium in your pocket.\n\n' +
    '📱 Point your phone at the sky and see what is there: 8,800 stars, the Sun, the Moon with its phase, all planets, 88 constellations and the 110 Messier objects, computed for your place and time.\n' +
    '🔍 Search in your language, “Find in Sky” arrow, rise and set times, 3D globes of the Moon, Mars, Jupiter and Saturn.\n' +
    '🌙 Tonight: is it worth going out, the best observing window and meteor showers.\n' +
    '🔴 Night vision mode.',
  ru:
    '🔭 AstroPoint — планетарий в кармане.\n\n' +
    '📱 Наведите телефон на небо и узнайте, что там: 8800 звёзд, Солнце, Луна с фазой, все планеты, 88 созвездий и 110 объектов Мессье — для вашего места и времени.\n' +
    '🔍 Поиск на вашем языке, стрелка «Найти на небе», восход и заход, 3D-глобусы Луны, Марса, Юпитера и Сатурна.\n' +
    '🌙 «Сегодня ночью»: стоит ли выходить, лучшее время для наблюдений и метеорные потоки.\n' +
    '🔴 Ночной (красный) режим.',
  uk:
    '🔭 AstroPoint — планетарій у кишені.\n\n' +
    '📱 Наведіть телефон на небо й дізнайтеся, що там: 8800 зір, Сонце, Місяць із фазою, усі планети, 88 сузір’їв і 110 об’єктів Мессьє — для вашого місця й часу.\n' +
    '🔍 Пошук вашою мовою, стрілка «Знайти на небі», схід і захід, 3D-глобуси Місяця, Марса, Юпітера й Сатурна.\n' +
    '🌙 «Сьогодні вночі»: чи варто виходити, найкращий час для спостережень і метеорні потоки.\n' +
    '🔴 Нічний (червоний) режим.',
  de:
    '🔭 AstroPoint ist ein Planetarium für die Hosentasche.\n\n' +
    '📱 Richte dein Handy auf den Himmel und sieh, was dort ist: 8.800 Sterne, Sonne, Mond mit Phase, alle Planeten, 88 Sternbilder und die 110 Messier-Objekte – für deinen Ort und deine Zeit.\n' +
    '🔍 Suche in deiner Sprache, Pfeil „Am Himmel finden“, Auf- und Untergänge, 3D-Globen von Mond, Mars, Jupiter und Saturn.\n' +
    '🌙 Heute Nacht: lohnt es sich rauszugehen, das beste Beobachtungsfenster und Meteorströme.\n' +
    '🔴 Nachtsichtmodus (rot).',
  fr:
    '🔭 AstroPoint, un planétarium dans votre poche.\n\n' +
    '📱 Pointez votre téléphone vers le ciel et découvrez ce qui s’y trouve : 8 800 étoiles, le Soleil, la Lune et sa phase, toutes les planètes, 88 constellations et les 110 objets de Messier, calculés pour votre lieu et votre heure.\n' +
    '🔍 Recherche dans votre langue, flèche « Trouver dans le ciel », lever et coucher, globes 3D de la Lune, de Mars, de Jupiter et de Saturne.\n' +
    '🌙 Cette nuit : vaut-il la peine de sortir, le meilleur créneau d’observation et les pluies d’étoiles filantes.\n' +
    '🔴 Mode vision nocturne (rouge).',
  es:
    '🔭 AstroPoint es un planetario en tu bolsillo.\n\n' +
    '📱 Apunta tu móvil al cielo y descubre qué hay: 8800 estrellas, el Sol, la Luna con su fase, todos los planetas, 88 constelaciones y los 110 objetos Messier, calculados para tu lugar y hora.\n' +
    '🔍 Búsqueda en tu idioma, flecha «Encontrar en el cielo», salida y puesta, globos 3D de la Luna, Marte, Júpiter y Saturno.\n' +
    '🌙 Esta noche: si vale la pena salir, la mejor ventana de observación y las lluvias de meteoros.\n' +
    '🔴 Modo visión nocturna (rojo).',
  it:
    '🔭 AstroPoint è un planetario in tasca.\n\n' +
    '📱 Punta il telefono al cielo e scopri cosa c’è: 8800 stelle, il Sole, la Luna con la sua fase, tutti i pianeti, 88 costellazioni e i 110 oggetti di Messier, calcolati per il tuo luogo e la tua ora.\n' +
    '🔍 Ricerca nella tua lingua, freccia «Trova nel cielo», alba e tramonto, globi 3D di Luna, Marte, Giove e Saturno.\n' +
    '🌙 Stanotte: vale la pena uscire, la finestra migliore per osservare e gli sciami meteorici.\n' +
    '🔴 Modalità visione notturna (rossa).',
  ar:
    '🔭 AstroPoint قبة سماوية في جيبك.\n\n' +
    '📱 وجّه هاتفك نحو السماء واعرف ما فيها: 8800 نجم والشمس والقمر بطوره وكل الكواكب و88 كوكبة و110 أجرام من فهرس مسييه، محسوبة لمكانك ووقتك.\n' +
    '🔍 بحث بلغتك، سهم «ابحث في السماء»، أوقات الشروق والغروب، كرات ثلاثية الأبعاد للقمر والمريخ والمشتري وزحل.\n' +
    '🌙 الليلة: هل يستحق الخروج، أفضل وقت للرصد وزخات الشهب.\n' +
    '🔴 وضع الرؤية الليلية (أحمر).',
};

/** Chat texts and buttons. */
export const T = {
  en: {
    open: '🔭 Open the sky',
    donate: '⭐ Support the project',
    language: '🌐 Language',
    donatePrompt: '⭐ AstroPoint is free and will stay free, without ads. If you enjoy it, you can support its development with Telegram Stars. Choose an amount:',
    thanks: '💙 Thank you for your support! It helps keep AstroPoint free and growing. Clear skies!',
    support:
      'Donations are voluntary and unlock nothing: AstroPoint stays fully free. For any payment question write to obivan.ua@gmail.com, we answer within a few days. Refunds of Telegram Stars are possible on request.',
    terms:
      'AstroPoint is a free astronomy app. Donations with Telegram Stars are voluntary gifts to the developer; they do not buy goods or services. Questions: obivan.ua@gmail.com.',
    rover: '🚙 Also by us: Regolith Rover, drive Moon and Mars rovers on the real terrain of their landing sites: @RegolithRoverBot',
    cmdStart: 'Open AstroPoint',
    cmdDonate: 'Support the project with Stars',
    cmdLang: 'Change the language',
    cmdSupport: 'Help with payments',
    cmdTerms: 'Terms',
    invoiceTitle: 'Support AstroPoint',
    invoiceDesc: 'A voluntary donation to the free AstroPoint planetarium. Thank you!',
  },
  ru: {
    open: '🔭 Открыть небо',
    donate: '⭐ Поддержать проект',
    language: '🌐 Язык',
    donatePrompt: '⭐ AstroPoint бесплатный и останется бесплатным и без рекламы. Если он вам нравится, можно поддержать разработку звёздами Telegram. Выберите сумму:',
    thanks: '💙 Спасибо за поддержку! Она помогает AstroPoint оставаться бесплатным и развиваться. Ясного неба!',
    support:
      'Пожертвования добровольные и ничего не открывают: AstroPoint полностью бесплатен. По вопросам оплаты пишите на obivan.ua@gmail.com, ответим в течение нескольких дней. Возврат звёзд Telegram возможен по запросу.',
    terms:
      'AstroPoint — бесплатное астрономическое приложение. Пожертвования звёздами Telegram — добровольный подарок разработчику, а не покупка товаров или услуг. Вопросы: obivan.ua@gmail.com.',
    rover: '🚙 Ещё наш проект: Regolith Rover — луноходы и марсоходы на настоящем рельефе мест посадки: @RegolithRoverBot',
    cmdStart: 'Открыть AstroPoint',
    cmdDonate: 'Поддержать проект звёздами',
    cmdLang: 'Сменить язык',
    cmdSupport: 'Помощь с оплатой',
    cmdTerms: 'Условия',
    invoiceTitle: 'Поддержать AstroPoint',
    invoiceDesc: 'Добровольное пожертвование бесплатному планетарию AstroPoint. Спасибо!',
  },
  uk: {
    open: '🔭 Відкрити небо',
    donate: '⭐ Підтримати проєкт',
    language: '🌐 Мова',
    donatePrompt: '⭐ AstroPoint безкоштовний і залишиться безкоштовним та без реклами. Якщо він вам подобається, можна підтримати розробку зірками Telegram. Оберіть суму:',
    thanks: '💙 Дякуємо за підтримку! Вона допомагає AstroPoint залишатися безкоштовним і розвиватися. Ясного неба!',
    support:
      'Пожертви добровільні й нічого не відкривають: AstroPoint повністю безкоштовний. З питань оплати пишіть на obivan.ua@gmail.com, відповімо протягом кількох днів. Повернення зірок Telegram можливе на запит.',
    terms:
      'AstroPoint — безкоштовний астрономічний застосунок. Пожертви зірками Telegram — добровільний подарунок розробнику, а не купівля товарів чи послуг. Питання: obivan.ua@gmail.com.',
    rover: '🚙 Ще наш проєкт: Regolith Rover — місяцеходи й марсоходи на справжньому рельєфі місць посадки: @RegolithRoverBot',
    cmdStart: 'Відкрити AstroPoint',
    cmdDonate: 'Підтримати проєкт зірками',
    cmdLang: 'Змінити мову',
    cmdSupport: 'Допомога з оплатою',
    cmdTerms: 'Умови',
    invoiceTitle: 'Підтримати AstroPoint',
    invoiceDesc: 'Добровільна пожертва безкоштовному планетарію AstroPoint. Дякуємо!',
  },
  de: {
    open: '🔭 Himmel öffnen',
    donate: '⭐ Projekt unterstützen',
    language: '🌐 Sprache',
    donatePrompt: '⭐ AstroPoint ist kostenlos und bleibt kostenlos und werbefrei. Wenn es dir gefällt, kannst du die Entwicklung mit Telegram-Sternen unterstützen. Wähle einen Betrag:',
    thanks: '💙 Danke für deine Unterstützung! Sie hilft, AstroPoint kostenlos zu halten und weiterzuentwickeln. Klaren Himmel!',
    support:
      'Spenden sind freiwillig und schalten nichts frei: AstroPoint bleibt vollständig kostenlos. Bei Fragen zur Zahlung schreib an obivan.ua@gmail.com, wir antworten innerhalb weniger Tage. Telegram-Sterne können auf Anfrage erstattet werden.',
    terms:
      'AstroPoint ist eine kostenlose Astronomie-App. Spenden mit Telegram-Sternen sind freiwillige Geschenke an den Entwickler, kein Kauf von Waren oder Leistungen. Fragen: obivan.ua@gmail.com.',
    rover: '🚙 Auch von uns: Regolith Rover – fahre Mond- und Marsrover auf dem echten Gelände ihrer Landestellen: @RegolithRoverBot',
    cmdStart: 'AstroPoint öffnen',
    cmdDonate: 'Projekt mit Sternen unterstützen',
    cmdLang: 'Sprache ändern',
    cmdSupport: 'Hilfe bei Zahlungen',
    cmdTerms: 'Bedingungen',
    invoiceTitle: 'AstroPoint unterstützen',
    invoiceDesc: 'Eine freiwillige Spende für das kostenlose Planetarium AstroPoint. Danke!',
  },
  fr: {
    open: '🔭 Ouvrir le ciel',
    donate: '⭐ Soutenir le projet',
    language: '🌐 Langue',
    donatePrompt: '⭐ AstroPoint est gratuit et le restera, sans publicité. S’il vous plaît, vous pouvez soutenir son développement avec des étoiles Telegram. Choisissez un montant :',
    thanks: '💙 Merci pour votre soutien ! Il aide AstroPoint à rester gratuit et à grandir. Bon ciel !',
    support:
      'Les dons sont volontaires et ne débloquent rien : AstroPoint reste entièrement gratuit. Pour toute question de paiement, écrivez à obivan.ua@gmail.com, nous répondons sous quelques jours. Les étoiles Telegram peuvent être remboursées sur demande.',
    terms:
      'AstroPoint est une application d’astronomie gratuite. Les dons en étoiles Telegram sont des cadeaux volontaires au développeur, pas l’achat de biens ou de services. Questions : obivan.ua@gmail.com.',
    rover: '🚙 Aussi de notre part : Regolith Rover, conduisez des rovers lunaires et martiens sur le vrai relief de leurs sites d’atterrissage : @RegolithRoverBot',
    cmdStart: 'Ouvrir AstroPoint',
    cmdDonate: 'Soutenir le projet avec des étoiles',
    cmdLang: 'Changer de langue',
    cmdSupport: 'Aide pour les paiements',
    cmdTerms: 'Conditions',
    invoiceTitle: 'Soutenir AstroPoint',
    invoiceDesc: 'Un don volontaire au planétarium gratuit AstroPoint. Merci !',
  },
  es: {
    open: '🔭 Abrir el cielo',
    donate: '⭐ Apoyar el proyecto',
    language: '🌐 Idioma',
    donatePrompt: '⭐ AstroPoint es gratis y lo seguirá siendo, sin anuncios. Si te gusta, puedes apoyar su desarrollo con estrellas de Telegram. Elige una cantidad:',
    thanks: '💙 ¡Gracias por tu apoyo! Ayuda a que AstroPoint siga siendo gratis y crezca. ¡Cielos despejados!',
    support:
      'Las donaciones son voluntarias y no desbloquean nada: AstroPoint es totalmente gratis. Para cualquier duda sobre pagos escribe a obivan.ua@gmail.com, respondemos en pocos días. Las estrellas de Telegram se pueden reembolsar si lo pides.',
    terms:
      'AstroPoint es una app de astronomía gratuita. Las donaciones con estrellas de Telegram son regalos voluntarios al desarrollador, no la compra de bienes o servicios. Preguntas: obivan.ua@gmail.com.',
    rover: '🚙 También nuestro: Regolith Rover, conduce rovers lunares y marcianos sobre el relieve real de sus lugares de aterrizaje: @RegolithRoverBot',
    cmdStart: 'Abrir AstroPoint',
    cmdDonate: 'Apoyar el proyecto con estrellas',
    cmdLang: 'Cambiar idioma',
    cmdSupport: 'Ayuda con los pagos',
    cmdTerms: 'Condiciones',
    invoiceTitle: 'Apoyar AstroPoint',
    invoiceDesc: 'Una donación voluntaria al planetario gratuito AstroPoint. ¡Gracias!',
  },
  it: {
    open: '🔭 Apri il cielo',
    donate: '⭐ Sostieni il progetto',
    language: '🌐 Lingua',
    donatePrompt: '⭐ AstroPoint è gratuito e lo resterà, senza pubblicità. Se ti piace, puoi sostenerne lo sviluppo con le stelle di Telegram. Scegli un importo:',
    thanks: '💙 Grazie per il tuo sostegno! Aiuta AstroPoint a restare gratuito e a crescere. Cieli sereni!',
    support:
      'Le donazioni sono volontarie e non sbloccano nulla: AstroPoint resta completamente gratuito. Per domande sui pagamenti scrivi a obivan.ua@gmail.com, rispondiamo entro pochi giorni. Le stelle di Telegram possono essere rimborsate su richiesta.',
    terms:
      'AstroPoint è un’app di astronomia gratuita. Le donazioni con stelle di Telegram sono regali volontari allo sviluppatore, non l’acquisto di beni o servizi. Domande: obivan.ua@gmail.com.',
    rover: '🚙 Sempre da noi: Regolith Rover, guida rover lunari e marziani sul vero terreno dei loro siti di atterraggio: @RegolithRoverBot',
    cmdStart: 'Apri AstroPoint',
    cmdDonate: 'Sostieni il progetto con le stelle',
    cmdLang: 'Cambia lingua',
    cmdSupport: 'Aiuto con i pagamenti',
    cmdTerms: 'Condizioni',
    invoiceTitle: 'Sostieni AstroPoint',
    invoiceDesc: 'Una donazione volontaria al planetario gratuito AstroPoint. Grazie!',
  },
  ar: {
    open: '🔭 افتح السماء',
    donate: '⭐ ادعم المشروع',
    language: '🌐 اللغة',
    donatePrompt: '⭐ AstroPoint مجاني وسيبقى مجانيًا وبلا إعلانات. إن أعجبك، يمكنك دعم تطويره بنجوم تيليغرام. اختر المبلغ:',
    thanks: '💙 شكرًا لدعمك! يساعد AstroPoint على البقاء مجانيًا والتطور. سماء صافية!',
    support:
      'التبرعات طوعية ولا تفتح أي ميزة: AstroPoint مجاني بالكامل. لأي سؤال عن الدفع راسلنا على obivan.ua@gmail.com، ونرد خلال أيام قليلة. يمكن استرداد نجوم تيليغرام عند الطلب.',
    terms:
      'AstroPoint تطبيق فلك مجاني. التبرعات بنجوم تيليغرام هدايا طوعية للمطوّر وليست شراءً لسلع أو خدمات. للأسئلة: obivan.ua@gmail.com.',
    rover: '🚙 من مشاريعنا أيضًا: Regolith Rover، قُد مركبات القمر والمريخ على التضاريس الحقيقية لمواقع هبوطها: @RegolithRoverBot',
    cmdStart: 'افتح AstroPoint',
    cmdDonate: 'ادعم المشروع بالنجوم',
    cmdLang: 'تغيير اللغة',
    cmdSupport: 'مساعدة في الدفع',
    cmdTerms: 'الشروط',
    invoiceTitle: 'ادعم AstroPoint',
    invoiceDesc: 'تبرع طوعي لتطبيق القبة السماوية المجاني AstroPoint. شكرًا!',
  },
};
