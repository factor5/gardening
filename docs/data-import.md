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

## Approach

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
