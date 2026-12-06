# Open questions

Decisions still needed. When one is made, move it to **Decided** with the
date, the answer and the reason.

## Open

_None at the moment._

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

### Q7. Plot map (decided 2026-12-06)
**Answer:** A map of the garden drawn in the app, with plants placed on it.

**Reason:** The owner wants an accurate picture of the plot: beds, rows,
fence and other features, with each plant at its real position.

**Consequences:** Phase 1 keeps named text locations (O5) so capture and
import are not delayed. The drawn map (O6) comes in Phase 2: the owner draws
the plot outline, beds, rows and fixed features to scale (in metres), then
places plants. Locations get an optional shape on the map, and plants an
optional position. Moves and removals keep their history on the map. The map
must be usable on a phone for viewing and placing, even if drawing is easier
on a desktop.

### Q8. Weather data (decided 2026-12-06)
**Answer:** Yes, fetched automatically from Phase 2.

**Reason:** Weather explains results (rain after spraying, frost in bloom)
and is the basis for the weather-aware hints (R3).

**Consequences:** A free source with no API key and with history (e.g.
Open-Meteo) fills the weather on each activity, including past entries from
the import. The garden's location is stored at village level (about 1–2 km),
only in the app's settings. New feature R5 (Phase 2); R3 hints stay in
Phase 3.

### Q10. Product data (decided 2026-12-06)
**Answer:** Look up product details in the Bulgarian register of plant
protection products (БАБХ) where possible; enter them by hand otherwise.

**Reason:** The owner prefers official data and is willing to fill it in by
hand where a lookup is not available.

**What was found (2026-12-06):** The register is a web search on the БАБХ
site ([register](https://bfsa.egov.bg/wps/portal/bfsa-web/registers/plant.protection.products)).
No API or open dataset was found, and БАБХ notes temporary problems keeping
the electronic register up to date, so it also publishes a supplementary
list of authorised products.

**Consequences:** Phase 1: products are entered by hand (O2), each with a
link to its register entry or label. Phase 2: a lookup (O8) that fills
active ingredient, FRAC / IRAC group, dose and waiting period from the
register, if the register or the supplementary list can be read reliably;
this is checked at the start of Phase 2. Data from the register is shown
with its source and date, and the owner confirms it before it is saved.
