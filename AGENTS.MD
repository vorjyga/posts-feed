# Postmark — инструкции для агентов

Действуют во всём репозитории. Postmark — тестовое задание на Next.js App Router, TypeScript в строгом режиме и Tailwind CSS. Главный критерий приёмки — точные публичные URL, включая прямой вход и перезагрузку.

## Документация Next.js и проектные skills

При работе с Next.js сверяй API и соглашения с документацией установленной версии в `node_modules/next/dist/docs/`. Для App Router начни с `app/index.md`, для динамических сегментов открой `app/api-reference/file-conventions/dynamic-routes.md`. Если зависимости ещё не установлены, уточни версию по `package-lock.json`.

Выбирай skill из `.agents/skills/` по задаче. Примеры вызова в Codex:

- `$postmark-review` — проверить готовность к сдаче, включая URL, SSR, API, Playwright и Docker. Для узкой проверки укажи область, например «только роутинг».
- `$vercel-react-best-practices` — оценить загрузку данных, границы серверных и клиентских компонентов, повторные рендеры и размер клиентского кода.
- `$web-design-guidelines` — проверить интерфейс и доступность. Укажи файлы или шаблон, например `src/components/*.tsx`.

Оба skill Vercel взяты из `vercel-labs/agent-skills` на ревизии `18e8440f8e9eebe072fe1617bf19af957e942a97`. При обновлении сохраняй локальный `postmark-review` и проверяй изменения правил. Учитывай контракт страниц ниже при применении общих рекомендаций.

## Контракт страниц

| URL | Данные JSONPlaceholder | Ожидаемое поведение |
| --- | --- | --- |
| `/` | `GET /posts?_start=0&_limit=12` | Первые 12 карточек со сниппетами. Show More добавляет следующие 12 без дублей. После последней порции кнопка исчезает. |
| `/post-{id}` | `GET /posts/{id}` | Полный текст поста и ссылка на его комментарии. |
| `/post-{id}-comments` | `GET /posts/{id}`, затем `GET /posts/{id}/comments` | Комментарии, ссылка обратно на пост и форма. После успешного `POST /posts/{id}/comments` новый комментарий сразу виден в списке. |

### Нестандартный роутинг

- В `next.config.mjs` правила `rewrites()` сопоставляют публичные адреса с `src/app/posts/[id]/page.tsx` и `src/app/posts/[id]/comments/page.tsx`. Прямые запросы к `/posts/42` и `/posts/42/comments` получают один постоянный редирект 308 на публичный URL с сохранением параметров запроса.
- Для переходов используй `next/link` с `postUrl` и `commentsUrl` из `src/lib/routes.ts`. Ссылки должны вести сразу на публичные адреса. Проверяй первый ответ с `maxRedirects: 0`.
- ID — положительное безопасное целое без ведущих нулей. Проверяй весь сегмент. Существование поста определяй по ответу API, без жёсткой верхней границы.
- Сохраняй общую проверку ID и загрузку поста через `getPostOrNotFound` из `src/app/posts/[id]/get-post.ts` для страниц и `generateMetadata`. При неверном ID или ответе 404 вызывай `notFound()` до загрузки комментариев. Сетевые ошибки и 5xx передавай в обработчик ошибок.
- После правок проверь прямой вход, обновление, переход к комментариям и обратно для `/post-42` и `/post-42-comments`. Проверь HTTP-статус ответа без перехода по редиректу. Пути `/post-0`, `/post-01`, `/post-42/comments` и `/post-42-extra` должны вернуть 404. Проверь обе страницы отсутствующего поста.

## Архитектура и данные

- Запросы к `https://jsonplaceholder.typicode.com`, типы и размер страницы находятся в `src/lib/api.ts`. При подгрузке учитывай `X-Total-Count` и последнюю неполную порцию. Полный каталог нужен для поиска и режима `/?view=saved`.
- Сохраняй серверную загрузку первой порции в `src/app/page.tsx`. Интерактивность ленты, формы и закладок сосредоточена в `src/components/feed.tsx`, `discussion.tsx` и `shell.tsx`. Используй клиентские компоненты там, где нужны состояние, события или браузерные API.
- JSONPlaceholder имитирует запись и может возвращать одинаковый ID разным комментариям. Отправляй `name`, `email`, `body` и `postId`. При ошибке сохраняй черновик. В тестах используй вымышленные данные.
- Для работы с localStorage используй `src/lib/storage.ts`. Ключи — `pm-comments-{id}` для комментариев поста и `pm-saved` для закладок. Учитывай недоступное хранилище и повреждённые записи.
- Тему хранит cookie `theme` со значением `dark` или `light`. Корневой layout читает её через `cookies()` и выставляет класс на `<html>` при SSR. Переключение и однократный перенос старого значения `pm-dark` находятся в `src/lib/theme.ts`. Проверяй серверную разметку без JavaScript.
- В интерфейсе сохраняй английские подписи, доступные имена элементов, клавиатурную навигацию, обе темы и адаптивную вёрстку. Стили и цветовые переменные находятся в `src/app/globals.css`, локальные обложки — в `public/covers/`.

## Запуск и проверка

Работай из корня репозитория. Ориентир для окружения — Node.js 24 и npm. При изменении зависимостей синхронизируй `package.json` и `package-lock.json`. Не редактируй сгенерированные `.next/`, `node_modules/` и `next-env.d.ts`.

| Задача | Команда |
| --- | --- |
| Чистая установка | `npm ci` |
| Разработка | `npm run dev` |
| Линтер и сборка с проверкой типов | `npm run lint && npm run build` |
| Локальный запуск после сборки | `npm start` |
| Установка Chromium для Playwright при необходимости | `npx playwright install chromium` |
| E2E после свежей сборки | `npm test` или `CHROME_CHANNEL=chrome npm test` |
| Сборка образа | `docker build -t cyberyozh-test-task .` |
| Запуск контейнера | `docker run --rm -p 127.0.0.1:3000:3000 cyberyozh-test-task` |
| E2E для запущенного контейнера | `TEST_URL=http://127.0.0.1:3000 npm test` |

Playwright использует `tests/posts.spec.ts` и `playwright.config.ts`. По умолчанию он запускает production-сервер на порту 3150 или локально использует уже работающий. Убедись, что тестируешь свежую сборку. При заданном `TEST_URL` автозапуск отключён. Серверу и браузеру нужен доступ к реальному API.

Dockerfile включает `BUILD_STANDALONE=1` при сборке. Сохраняй в итоговом образе standalone-сервер, `.next/static` и `public`. Контейнер запускает `node server.js` от пользователя `node`.

## Перед завершением

- Проверь `git status --short` и содержимое изменённых файлов, включая новые файлы. Сохраняй несвязанные изменения пользователя.
- Для изменений кода выполни линтер, сборку и затронутые тесты. При исправлении ошибки добавь воспроизводящий её тест. При изменении сборки проверь запуск контейнера. Для правок документации сверь пути и команды с проектом.
- При изменении запуска или публичного поведения обнови `README.md`. В отчёте укажи выполненные проверки и ограничения.

## Известные случаи из ревью

При работе с соответствующей частью кода воспроизведи эти сценарии. После исправления перенеси их в регрессионные тесты и обнови список.

- После Show More, открытия поста №24 и возврата через браузер лента сбрасывается до 12 карточек.
- Без JavaScript форма может отправить имя, email и текст в URL методом GET.
- При одновременной отправке из двух вкладок один локальный комментарий может затереть другой.
- Запись `[null]` в `pm-comments-1` ломает рендер списка комментариев.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
