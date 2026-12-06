# Roadmap

Draft. Phases are ordered by value; dates are not set. Feature IDs refer to
[docs/features.md](docs/features.md).

## Phase 0: Specification (done 2026-12-06)

- Vision, domain model, features, user flows, import plan written.
- All questions in [docs/open-questions.md](docs/open-questions.md) decided.
- Tech stack chosen (Q9).
- Phase 1 scope below agreed.

## Phase 1: Journal that replaces the Google Doc

Capture, organize and find, with all existing history imported. Scope agreed
2026-12-06. Built in three milestones; the owner keeps writing in the Google
Doc until switch-over (Q5), so the data and the import come first and nothing
is typed twice.

### 1a. Garden data and import

- Plants, varieties, species, locations (O1, O3, O5)
- Products, entered by hand with a link to the register entry or label (O2)
- Care notes in Markdown, linked to species, varieties and products (O9);
  no schemes yet
- Google Doc import with review, re-runnable (D1), including:
  - activity log 2020–2026, plants, species, varieties, products, notes
  - nursery order tables (GoldenPlants): fill each plant's source, price and
    link; rows that cannot be matched to a plant go to review
- Nightly backups (D3)
- Single private login (G3)
- Responsive UI, dark and light theme, Bulgarian and English (G1, G2, G4)

**Done when:** the whole doc imports, the review list can be worked through,
and plants, products and notes can be browsed and edited.

**Progress:** app skeleton, login check, BG/EN and themes (PR #2); pages to
browse and edit species, varieties, plants, locations, products and notes
(PR #3); the Google Doc import with its review screen (PR #4). Next:
nightly backups.

### 1b. Logging and timeline

- Activity logging, phone-first, with quick free-text notes (C1, C2, C3)
- Per-plant timeline (O4)

**Done when:** a typical spray is logged on a phone in under 30 seconds and
shows up on each target plant's timeline.

### 1c. Find and export

- Full-text search and filters (F1, F2)
- "This time in past years" (F3)
- Export everything as JSON + Markdown/CSV (D2)

### Not in Phase 1

- Schemes in notes and the planner (P1–P4): Phase 2.
- Images from the doc: not imported. Each imported record links back to its
  section in the archived doc, where its images stay. Photos come with C5 in
  Phase 2.
- The "Капково" irrigation parts list: dropped, not imported.

**Phase 1 is done when:** the final import of the Google Doc has run, the doc
is archived read-only, and the owner logs a whole month of real garden work in
the app instead of the doc.

## Phase 2: Planning and rules-based recommendations

- Season calendar and tasks from schemes and past years (P1–P4)
- Harvest calendar (P6)
- Rotation and waiting-period warnings (R1, R2)
- Plain-language entry (C4), photos (C5)
- Plot map drawn in the app (O6)
- Automatic weather on activities (R5)
- Product details from the БАБХ register (O8)

**Done when:** the app reliably shows what is due in the coming weeks and
flags at least rotation and waiting-period issues.

## Phase 3: Smarter help

- Weather-aware hints (R3)
- AI suggestions and plain-language questions (R4, F4)
- Reminders/notifications (P5), voice entry (C6)
- Supplies list (O7)

## Later / ideas

- Harvest log with quantities and quality per year
- Cost tracking (plants, products) per season
- Sharing a read-only view with others
