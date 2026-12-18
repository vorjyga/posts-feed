# Postmark

**[Live demo on Vercel](https://posts-feed-blush.vercel.app/)**

Postmark is a Next.js app for browsing posts from [JSONPlaceholder](https://jsonplaceholder.typicode.com/), saving favorites, and joining discussions. It uses Next.js 16.5.3 with the App Router, React 19, TypeScript in strict mode, and Tailwind CSS 4.

The app serves posts and comments at short URLs like `/post-42` and `/post-42-comments`. Each page has its own server component and supports direct navigation and reloads.

## Run locally

Use Node.js 24 and npm. Run the following commands from the repository root.

```sh
npm ci
npm run dev
```

Open [the feed](http://localhost:3000), [post 42](http://localhost:3000/post-42), or [its comments](http://localhost:3000/post-42-comments).

For a local production build, run `npm run build` followed by `npm start`.

## Run with Docker

```sh
docker build -t cyberyozh-test-task .
docker run --rm -p 127.0.0.1:3000:3000 cyberyozh-test-task
```

The [multi-stage Dockerfile](Dockerfile) copies the standalone Next.js server, static assets, and the `public` directory into the runtime image. The server runs as the unprivileged `node` user. Both the container and the browser need access to `jsonplaceholder.typicode.com`. No API key is required.

## How routing works

The [Next.js configuration](next.config.mjs) maps public URLs to standard App Router paths. Links in the UI use the [public URL helpers](src/lib/routes.ts).

| Public URL | Internal path | Server component |
| --- | --- | --- |
| `/` | `/` | `src/app/page.tsx` |
| `/post-42` | `/posts/42` | `src/app/posts/[id]/page.tsx` |
| `/post-42-comments` | `/posts/42/comments` | `src/app/posts/[id]/comments/page.tsx` |

- **Rewrites** serve the matching page without changing the address bar. Opening `/post-42-comments` returns HTTP 200 directly.
- **Redirects** send direct requests for internal paths to the public URL in one HTTP 308 response. For example, `/posts/42?ref=feed` redirects to `/post-42?ref=feed`.

Next.js matches these rules case-insensitively. They apply only to the app’s own origin. Post IDs must be positive JavaScript safe integers without leading zeros. Invalid public URLs and missing posts return HTTP 404.

## Data and browser storage

The [API client](src/lib/api.ts) uses three JSONPlaceholder endpoints.

| Endpoint | Behavior |
| --- | --- |
| `GET /posts` | The server renders 12 post previews. **Show More** fetches the next batch with `?_start=12&_limit=12` and advances the offset on each click. The feed uses `X-Total-Count` to hide the button after the last batch. |
| `GET /posts/{id}` | Loads the full post and checks that it exists before fetching comments. |
| `GET` and `POST /posts/{id}/comments` | Loads the discussion and submits new comments as JSON. |

**Use a sample email address.** JSONPlaceholder simulates writes. After a successful POST, the app displays the new comment first and stores it with the submitted email in `localStorage` for that post. It survives a reload in the same browser profile and stays local to that origin.

- **Search and bookmarks.** Search and the Saved view use the full post list. Press `/` to focus search and `Escape` to clear it. Bookmarks live in `localStorage`.
- **Theme.** The server reads the one-year `theme` cookie and defaults to light mode. If the cookie is missing, the browser migrates the previous `pm-dark` preference from `localStorage` on first use.
- **Artwork.** JSONPlaceholder provides text only. Postmark cycles through [12 local illustrations](public/covers) by post ID.

## Testing

After `npm ci`, run these checks from the repository root.

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

Playwright starts the production server on port 3150. Outside CI, it can reuse an existing server on that port. The [feed and routing tests](tests/posts.spec.ts) use the live API and submit a sample comment. The [theme tests](tests/theme.spec.ts) also check server-rendered HTML with JavaScript disabled.

To use an installed copy of Google Chrome, skip the Chromium installation and run `CHROME_CHANNEL=chrome npm test`. To test a running Docker container, run `TEST_URL=http://127.0.0.1:3000 npm test`.

## AI-Assisted Development

I used OpenAI Codex to compare routing approaches, implement the UI and API integration, review changes, and write Playwright tests. The [project instructions](AGENTS.MD) document the routing requirements, coding conventions, and checks to run before handing off a change.

One design decision was how to keep the required URLs while giving each page its own component. I used Codex to compare a shared `[slug]` handler with Next.js rewrites and chose separate pages with rewrites and redirects. The tests disable automatic redirect following so they can verify the first response, its `Location` header, and the final HTTP 200 independently.

The repository includes three Codex skills. These example prompts show how to use them from the project directory.

| Skill | Example prompt |
| --- | --- |
| [Postmark Review](.agents/skills/postmark-review/SKILL.md) | `$postmark-review Check the public URLs, redirects, and 404 responses against the assignment.` |
| [Vercel React Best Practices](.agents/skills/vercel-react-best-practices/SKILL.md) | `$vercel-react-best-practices Review the feed for redundant requests and unnecessary renders.` |
| [Web Design Guidelines](.agents/skills/web-design-guidelines/SKILL.md) | `$web-design-guidelines Review src/components/*.tsx for keyboard navigation and accessibility.` |

The custom [route checker](.agents/skills/postmark-review/scripts/check-routes.mjs) also runs independently of Codex. Install Chromium as described above and start the app on port 3000 before running the checker.

```sh
node .agents/skills/postmark-review/scripts/check-routes.mjs
```

It opens pages without JavaScript, compares server-rendered content with the live API, and checks that malformed URLs and missing posts return HTTP 404.
