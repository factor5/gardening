# Importing the "Градина" Google Doc

The existing doc (about 52,000 characters of text plus images) is the starting
dataset. The import is supervised and can be re-run until switch-over (Q5): everything uncertain goes to a
review list instead of being guessed silently.

## What is in the doc and where it goes

| Doc section | Content | Target |
| --- | --- | --- |
| Зреене | ripening periods per variety | Variety.ripening |
| Дейности, Есен, Ноември | fertilizing and seasonal advice | Notes (species / general) |
| Торове | fertilizer types and links | Products + Notes |
| 2020 … 2026 | dated activity log | Activities (+ Plants from planting entries) |
| Order tables (GoldenPlants) | varieties, prices, links | Plants (source, price, link), Varieties (links); unmatched rows go to review |
| 2022: lists of products by group | мани / болести / инсектициди | Products (kind, targets) |
| 2022: vegetable list | пипер, лук, чесън... | Species |
| Пръскане | apple spraying scheme | Note (marked as a scheme in Phase 2) |
| Рязане, Лятна резитба | pruning rules | Notes |
| Съвети по видове | per-species notes (ябълки, круша, боровинки, праскови, бадем...) | Notes per species / variety |
| Грозде | yearly vine cycle, varieties, pergola | Notes, Varieties |
| Images | photos and screenshots | Not imported in Phase 1; each record links back to its section in the archived doc |

## Known data problems

**Date order is inconsistent.** Most years use day.month, but not all:

- 2024 uses month.day: "04.13", "04.26", "06.29", "07.16", "11.18".
- 2023 mixes both: "02.18", "04.16" and "05.11. Засят пипер" read as month.day,
  while "21.10." and "19.11." are day.month. "05.11. пресяти стари боровинки"
  sits next to the autumn entries, so it is most likely 5 November.
- 2022: "05.03. бордолезов, децис" could be 5 March or 3 May.
- Separators vary: "01,31", "25,06", "~05.05".

**Rule:** a date is accepted automatically only if exactly one reading is
valid (one part > 12), or the entry's position in the log and its content
(e.g. winter spray, autumn planting) make one reading clearly right. All
others go to review.

**Incomplete entries.** "инсектицид и фунгицид??", "????  Зимно Пръскане",
"сорт някаква", "…, моспилан". Imported as-is with a *needs review* flag.

**Group targets.** "овошки (без лозите и вишна)", "Боровете", "всички
растения". Mapped to species groups; the exact plant list is confirmed in
review.

**Approximate dates.** "Април", "Ноември", "~05.05" are stored with a
precision (month / approximate day).

**Product name variants.** "бордолезов", "боролезов", "Бордолезов разтвор 2%",
"Бордомикс"; "флинтмакс" vs "Флинт Макс"; "засети / засяти / засадени".
Normalized through an alias table that the user confirms.

**Duplicated headings** (each year heading appears twice). Ignored.

## Checked against the doc (2026-12-06)

The doc was read in full before building the 1a pages. What it changed:

- **No separate plant list.** Plants come from the planting entries in the
  log ("засадени ..."), the vine list in the Грозде section and the
  blueberry rows ("от ляво надясно"). The import builds plants from those;
  each keeps its source line.
- **Locations are short phrases** ("до вратата", "до оградата", "в лехите",
  "отвън оградата", "в контейнери"). They become locations, with positions
  in a row as parts of it.
- **Whole categories as targets.** Care notes and log entries often speak
  of семкови, костилкови or "овошки". Notes and activities can therefore
  link to a whole species category, not only to single species.
- **Prices are in лв.** Plants keep the price with its currency (BGN for
  old orders, EUR for new ones).
- **Links back need heading ids.** The plain-text export has no section
  ids, so the import reads the doc's HTML export to link each record to its
  section.
- **Privacy:** this repository is public. The doc's contents stay out of it:
  the import reads the doc at run time, and tests use made-up entries.

## How the import works (built 2026-12-06)

1. **Export the doc** as Markdown: in Google Docs, *File → Download →
   Markdown (.md)*. The HTML export would give each heading an id to link
   to, but for this doc it is too large to fetch; records therefore link to
   the doc as a whole and keep their original line.
2. **Read it** on a computer:
   `npm run import -- Градина.md --doc-url <link to the doc>`.
   This writes `import/bundle.json`, `import/import.sql` and
   `import/report.md`. The `import/` folder holds the doc's contents and is
   ignored by git.
3. **Load it**: `npm run import:apply:local` for the dev database,
   `npm run import:apply:remote` for the deployed one.
4. **Review** the uncertain lines at `/import` in the app.

The reading is rule-based (`src/lib/import/`). The planned LLM pass was not
needed for this doc: the rules plus the review screen cover it, and the
import stays repeatable and free to run.

### What becomes what

| In the doc | Becomes |
| --- | --- |
| Dated log line, every word known, date clear | Activities (one per kind of work in the line), with products, doses and targets |
| Planting line ("засадени ...") that reads cleanly | Plants (species, variety, count, place, planted date) and a planting activity; vegetables are targets, not plants |
| Order table row | Fills the matching plant's source, price, currency, order number and link; the variety gets the nursery link |
| "До вратата: ..." lists, blueberry rows | Sets the matching plant's location |
| Numbered product groups ("Група препарати за ...") | Products with kind and what they are used against |
| Ripening list, variety headings ("#### ЛОЗА МОЛДОВА", "### Американска боровинка Дюк /…/") | Varieties with ripening and traits; a heading with only a Latin name sets the species' Latin name |
| Other sections | One note per section, linked to the species and categories named in it |
| Капково | Left out (dropped from Phase 1) |

Everything else goes to review, with the import's best guess.

### Review

| Reason | Example | What the screen offers |
| --- | --- | --- |
| Day and month either way round | "07.09" between June and October entries | Both readings, or another date |
| No date, or "????" | "торене: NPK" | The previous entry's date, or another date |
| Marked unsure, or exceptions | "?", "…", "(без лозите и вишна)" | The activity, editable |
| Unknown words | "махнах листата" | The activity, editable, or skip |
| Plants not read with confidence | "2бр круши, конферанс (външна) и ..." | One row per plant: species, variety, count, place, label |
| Moving existing plants | "преместен бадем ..." | A transplant activity |
| Which plant, or no plant | an order row with no planting entry | Pick a plant, or create one |

**How dates are decided.** A date is taken when only one reading is a real
date ("21.10"), or when only one reading keeps the year's entries in order
("03.05" between 28 February and 16 March). When both keep the order, the
year's own habit decides, if at least three of its clear dates use one
order (80% or more). Otherwise the line goes to review.

**Re-running.** Each line gets a key from its section and text. Every row
the import writes, and every line sent to review, is remembered in the
`import_seen` table; a later run skips them. So:

- new lines in the doc are added;
- records edited or deleted in the app are not touched or brought back;
- review decisions are kept;
- order rows only fill a plant's empty fields;
- a line edited in the doc counts as a new line (its old record stays).

## Approach (as planned)


1. Export the doc (text + images).
2. Parse it with a script plus an LLM pass that proposes structured records,
   each with a confidence level and the original line kept as the source.
3. Show a review screen: confirm / fix / skip each uncertain record.
4. Load into the database. The original text of each entry stays attached, so
   nothing is lost even if parsing was imperfect.
5. Re-run as needed while the app is built: records are matched by their
   source line, so a re-run adds only new entries and keeps earlier review
   decisions.
6. Final import at switch-over; then the Google Doc becomes a read-only
   archive (decided Q5).
