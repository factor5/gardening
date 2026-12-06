# Development

How to run the app locally and deploy it to Cloudflare. The stack is
described in [open-questions.md](open-questions.md) (Q9).

## Local development

Needs Node 22 or newer.

```sh
npm install
npm run db:migrate:local   # create the local D1 database (in .wrangler/)
npm run dev                # http://localhost:5173
```

Locally there is no login: the Cloudflare Access check is skipped and you are
signed in as `dev@localhost`.

| Command | What it does |
| --- | --- |
| `npm run check` | Type check (also compiles the translations) |
| `npm run lint` | Prettier + ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build |
| `npm run db:generate` | New SQL migration after a change to `src/lib/server/db/schema.ts` |
| `npm run db:migrate:local` | Apply migrations to the local database |
| `npm run gen` | Regenerate `worker-configuration.d.ts` after a change to `wrangler.jsonc` |

## Project layout

| Path | Contents |
| --- | --- |
| `src/lib/server/db/schema.ts` | Database schema (Drizzle) |
| `drizzle/migrations/` | Generated SQL migrations, applied with Wrangler |
| `src/lib/server/access.ts` | Cloudflare Access token check |
| `src/hooks.server.ts` | Access check, database, language and theme per request |
| `messages/bg.json`, `messages/en.json` | UI text; every string on screen comes from here (Q3) |
| `src/routes/` | Pages |

## Translations

All UI text lives in `messages/*.json`; Bulgarian is the base language. Add a
key to both files and use it as `m.key()` (from `#lib/paraglide/messages.js`).
The chosen language is kept in the `PARAGLIDE_LOCALE` cookie, so URLs have no
language prefix.

## First deployment (one-time setup)

Everything below fits Cloudflare's free plan.

1. **Log in:** `npx wrangler login`.
2. **Database:** `npx wrangler d1 create gardening`, then put the printed
   `database_id` into `wrangler.jsonc` (replacing the zeros).
3. **Tables:** `npm run db:migrate:remote`.
4. **Deploy:** `npm run deploy`. The app answers *503 Cloudflare Access is
   not configured* until step 5 is done; that is on purpose.
5. **Login (Cloudflare Access):**
   - In the dashboard: Workers & Pages → `gardening` → Settings → Domains &
     Routes → *Enable Cloudflare Access* (covers the `workers.dev` URL).
   - Under *Manage Cloudflare Access*, allow only the owner's email address.
     Login is with a Google account or a one-time code sent by email.
   - Copy the application's **AUD tag** and the team domain
     (`https://<team>.cloudflareaccess.com`) into `ACCESS_AUD` and
     `ACCESS_TEAM_DOMAIN` in `wrangler.jsonc`, then deploy again.
6. Open the `workers.dev` URL on the phone and add it to the home screen.

If a custom domain is added later, put it behind the same Access application.

### Why the app checks the login token itself

Access stops strangers before they reach the app. The app also verifies the
token Access attaches to each request (`Cf-Access-Jwt-Assertion`), as
Cloudflare recommends, so an address that is accidentally not behind Access
refuses every page instead of serving garden data. Static files (scripts,
styles, icons) hold no garden data.

## Google Doc import

See [data-import.md](data-import.md). In short:

```sh
npm run import -- Градина.md --doc-url <link to the doc>
npm run import:apply:local     # or import:apply:remote
```

Then work through `/import` in the app. Unit tests use made-up entries
only; the doc's contents never go into the repository.

## Free plan limits (checked 2026-12-06)

| Limit | Free plan |
| --- | --- |
| Worker requests | 100,000 / day |
| Worker CPU time | 10 ms per request |
| D1 database size | 500 MB per database, 5 GB per account |
| D1 rows read | 5 million / day |
| D1 rows written | 100,000 / day (queries fail beyond it since Sept 2026) |

A personal journal stays far below these. The import (D1) writes a few
thousand rows per run.
