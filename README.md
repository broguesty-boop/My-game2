# QARJY GAMES 3.0
Пять учебных игр, каталог, регистрация, рейтинг каждой игры и панель администратора.
Сайт: https://broguesty-boop.github.io/My-game2/
Админ-панель: /My-game2/admin.html

## Подключение базы
1. Создайте проект Supabase на https://supabase.com/dashboard. Перед сбором реальных персональных данных убедитесь, что место хранения и политика обработки соответствуют применимым требованиям.
2. Выполните supabase_setup.sql в SQL Editor. Таблицы закрыты для anon/authenticated; публичные функции возвращают только счётчик и псевдонимы одобренных результатов.
3. В Authentication > Users создайте пользователя-администратора с собственным уникальным паролем из менеджера паролей. Скопируйте UUID пользователя. Выполните в SQL Editor: `insert into qarjy_private.admins(user_id) values ('ВАШ_UUID') on conflict do nothing;`. Отключите публичную регистрацию Supabase Auth. Не храните пароль и service_role в GitHub.
4. В config.js укажите стандартный Project URL (https://...supabase.co) и публичный anon/publishable key. Секретные ключи не нужны.
5. Проверьте два браузера, вход администратора, отказ для обычного пользователя, блокировку, удаление, CSV, отклонение доступа к личным данным и одобрение результата. Настройка SQL не была протестирована на действующей базе.
6. Публикация: GitHub Settings > Pages > Deploy from a branch > main / (root).

## Управление
Администратор видит полные имена, дату регистрации, статус, результаты. Может редактировать имена, блокировать профиль, удалять участника вместе с результатами, выгружать CSV, одобрять или удалять баллы. Публичный рейтинг показывает псевдоним и очки, только одобренные записи, отдельно по каждой игре. При новом более высоком балле требуется повторное одобрение.
В демо-режиме данные и результаты остаются в браузере, используйте только вымышленные имена; админ-панель закрыта.

## Безопасность и ограничения
Нет пароля или секретных ключей в открытом коде. Администратор проверяется сервером по UUID из закрытого списка; токен хранится в памяти вкладки. Перед массовым запуском настройте MFA, CAPTCHA или серверную защиту от массовой регистрации, лимиты запросов, резервные копии, политику хранения и удаления персональных данных и проверьте требования к согласиям несовершеннолетних. Счётчик считает регистрации, не уникальных людей; очистка браузера или иной браузер позволяет создать новый профиль, блокировка не гарантирует запрета человеку. Игры работают на клиенте, их очки могут быть подделаны; одобрение администратором — ручной фильтр, не криптографическая проверка. Для соревнований необходима серверная проверка ответов и попыток. Прямые URL игр доступны без регистрации. Нельзя гарантировать защиту от всех атак.
Update 3.0.

## International source review (7.7)
The optional international resources section links to English-language originals from OECD/EU, SEC, FTC, FBI, FCA and Scamwatch. These are general educational references, not Kazakhstan legal guidance. Existing RU/KK game content and scoring are unchanged by this release. Shared UI styles improve target size, visible focus, wrapping, mobile navigation and reduced-motion handling, informed by [WCAG 2.2](https://www.w3.org/TR/WCAG22/). This is not a claim of full WCAG conformity.


## School edition 8.0
Главные страницы используют editorial.css; игровые страницы, сертификаты и администрирование — school-games.css. Сохранены прежние сценарии, подсчёт результатов, URL и протокол Supabase. Перед публикацией для школьников проверьте законность сбора ФИО, согласия законных представителей и место хранения данных. Клиентские результаты и сертификаты не являются защищённым экзаменационным подтверждением; публичный рейтинг требует проверки администратором. Не используйте настоящие данные для тестирования.


## School edition 9.0
Added six independent bilingual practice questions (not part of the original five scored games), shuffled choices, a compact responsive catalog, a local guest profile and timeout-safe requests. By default `collectPersonalData: false` keeps student profiles, scores and certificates in the existing demo storage namespace; old cloud data is not deleted. The admin panel still points at the original Supabase project. Enable cloud collection only after school approval, compliant data storage and abuse controls; update the visible consent and privacy text accordingly. Local leaderboard is explicitly per-device. Client-side scores are not proof of official exam results. No OpenAI API or external generation is required.


## School audit 9.1
- Local-only mode remains the default. Opening a game URL directly now creates a guest profile on the first saved result; no personal data is sent. Storage denial is reported rather than silently claiming success.
- Golden answers are recorded in `content/answers.v7.3.json` from the corrected 7.3 source. Run `node tests/audit.mjs` to verify 68 keys, JS syntax, local resources, timeout and guest handling. GitHub Actions also runs a Chromium mobile/desktop smoke test (see `.github/workflows/qa.yml`).
- **Database owner action:** after confirming that the school uses local mode, run `supabase_school_lockdown.sql` in the existing Supabase SQL Editor to revoke access to legacy public RPCs. This is not applied by GitHub Pages, does not delete data and preserves admin operations. Do not run `supabase_setup.sql` again after the lockdown, because it re-grants public functions. Do not re-enable public writes without server-side identity, rate limiting and verified scoring. Client-side results are educational only, not official competition results.
- Real Android/Samsung Internet and Firefox, full-game completion in all languages and live database checks remain release follow-ups; CI browser tests do not replace them.
