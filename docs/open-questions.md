# Open questions

Decisions still needed. When one is made, move it to **Decided** with the
date, the answer and the reason.

## Open

### Q7. Plot map
Is a visual map of the garden with plants placed on it wanted, or is a text
location ("до оградата", "леха 2") enough? If wanted: drawn in the app, or a
photo/plan image to place markers on?

### Q8. Weather data
Is automatic weather (history and forecast for the garden's location) wanted?
Which location precision is acceptable?

### Q10. Product data
Should the product catalogue include official data (active ingredient, FRAC /
IRAC group, waiting period) entered by hand, or looked up from a source such as
the Bulgarian register of plant protection products?

## Decided

### Q1. Who uses the app? (decided 2026-12-06)
**Answer:** Only the owner.

**Reason:** It is a personal garden journal. One private login is enough, so
there are no accounts, roles or permissions to build. A read-only share for
others stays on the roadmap's *Later* list.

**Consequences:** G3 becomes a single private login. No "entered by" field is
needed on records.

### Q2. Where is it used most, and does it need to work offline? (decided 2026-12-06)
**Answer:** Both phone (in the garden) and desktop (at home). Mobile data in
the garden is good enough; full offline mode is not needed.

**Reason:** Offline capture with sync adds a local database, a sync protocol
and conflict handling. That cost is not justified when the phone is normally
online.

**Consequences:** Phone-first responsive web app (G1). An entry form keeps an
unsent draft in the browser so a short signal drop loses nothing. C7 (full
offline capture with sync) moves to *Later*.

### Q4. Hosting and running cost (decided 2026-12-06)
**Answer:** A free tier of a cloud service.

**Reason:** No hardware to maintain, reachable from the phone anywhere, and no
running cost. This fits the principle "small and maintainable".

**Consequences:** The tech stack (Q9) must fit within free-tier limits
(database size, compute, storage for photos). Backups (D3) cannot rely on the
provider alone; exports must also land somewhere the owner controls.

### Q6. AI features: core or extra? (decided 2026-12-06)
**Answer:** Not in the first version, but the design leaves room for them.

**Reason:** Phase 1 should work without an LLM API key, per-use cost or
sending garden data to a provider. The journal is useful on its own.

**Consequences:** Phase 1 has no runtime LLM dependency. The data model keeps
the original text and sources of entries so C4, F4 and R4 can be added in
Phase 2/3. The Google Doc import (D1) may still use an LLM pass,
run offline and checked in the review step.

### Q9. Tech stack (decided 2026-12-06)
**Answer:** TypeScript + SvelteKit, hosted on Cloudflare's free plan.

| Part | Choice |
| --- | --- |
| Hosting | Cloudflare Workers (pages and server code) |
| Database | Cloudflare D1 (SQLite), accessed with Drizzle |
| Search | SQLite FTS5 on D1: case-insensitive Cyrillic, prefix matching plus the alias table (no Bulgarian stemming) |
| Login | Cloudflare Access in front of the whole app (Google account or emailed code); no login code in the app |
| Photos (Phase 2) | Cloudflare R2 |
| UI | SvelteKit + Tailwind, dark and light theme, installable on the phone's home screen |
| Backups (D3) | Nightly GitHub Action exports JSON + Markdown to a private repo the owner controls |
| Doc import (D1) | Script run on a computer, results checked in the review screen |

**Reason:** Fits Q1 (single login via Access), Q2 (online, phone-first) and
Q4 (free tier). Unlike Supabase's free plan, Cloudflare does not pause a
project after a week of inactivity, which matters for a journal that goes
quiet in winter. The data stays plain SQLite, so it is easy to export or move.
SvelteKit was chosen over Next.js because it runs natively on Cloudflare and
stays small; Next.js would need the OpenNext adapter and must fit the free
plan's 3 MiB compressed limit for server code.

**Consequences:** Exact free-plan limits (D1 storage, daily reads/writes,
Workers size) are checked again before building. Backups export data tables
only; the search index is rebuilt from them, since D1 cannot re-import an
export that contains FTS5 tables.

### Q3. UI language (decided 2026-12-06)
**Answer:** Bulgarian and English, with a language switch from the start.

**Reason:** The owner wants both. The data itself stays in Bulgarian; only
menus, buttons, labels and messages are translated.

**Consequences:** All UI text lives in translation files from the first
screen; no hard-coded strings. Dates and numbers follow the chosen language.
Bulgarian is the default. Content (plant, product and note text) is not
translated. G4 becomes a Phase 1 *Must*.

### Q5. Future of the Google Doc (decided 2026-12-06)
**Answer:** Import, then archive. The doc stays in use while the app is
built; the import can be re-run until switch-over. After a final import the
doc becomes a read-only archive and the app is the only place to write.

**Reason:** Two places in use at once would need ongoing sync, duplicate
detection and conflict handling. A single switch-over avoids all of that
without losing anything written in the meantime.

**Consequences:** The import (D1) must be re-runnable: each imported record
keeps its source line, so a re-run adds only new entries and keeps decisions
already made in the review step. Phase 1 is done when the final import has
run and a month of garden work is logged only in the app.
