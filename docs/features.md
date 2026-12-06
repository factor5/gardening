# Features

Priorities: **Must** = needed for the first usable version (Phase 1).
**Should** = next (Phase 2). **Later** = valuable but not yet planned.
See [ROADMAP.md](../ROADMAP.md) for phases.

## Capture

| # | Feature | Priority |
| --- | --- | --- |
| C1 | Log an activity: date, type, plants, products + dose, note | Must |
| C2 | Quick entry form optimized for a phone (few taps, recent plants/products first) | Must |
| C3 | Free-text quick note that can be structured later | Must |
| C4 | Plain-language entry ("днес пръсках ябълките със скор и валмек") turned into a structured activity by an LLM, shown for confirmation before saving | Should |
| C5 | Attach photos to activities and plants | Should |
| C6 | Voice entry | Later |
| C7 | Offline capture that syncs later (decided Q2: not needed; an unsent entry is kept in the browser instead) | Later |

## Organize

| # | Feature | Priority |
| --- | --- | --- |
| O1 | Plant inventory: species, variety, quantity, location, planting date, source, price, status | Must |
| O2 | Product catalogue with kind, active ingredient, dose, waiting period, link to register entry or label | Must |
| O3 | Species and variety pages with care notes and ripening period | Must |
| O4 | Per-plant timeline: everything done to this plant | Must |
| O5 | Locations (beds, rows, zones) | Must |
| O6 | Plot map drawn in the app to scale: beds, rows, features, plants placed on it (decided Q7) | Should |
| O7 | Supplies list (tools, product stock) | Later |
| O8 | Fill product details from the БАБХ register, confirmed by the owner (decided Q10) | Should |
| O9 | Care notes in Markdown, linked to species, varieties and products; searchable (schemes come with P2) | Must |

## Find

| # | Feature | Priority |
| --- | --- | --- |
| F1 | Full-text search across activities, notes, plants, products (Bulgarian-aware) | Must |
| F2 | Filters: date range, activity type, plant/species, product | Must |
| F3 | "This time in past years": what was done around today's date in earlier seasons | Must |
| F4 | Ask questions in plain language ("кога за последно пръсках крушите?") | Later |

## Plan

| # | Feature | Priority |
| --- | --- | --- |
| P1 | Season calendar / list of upcoming tasks | Should |
| P2 | Tasks generated from care schemes in notes (e.g. apple spraying scheme) | Should |
| P3 | Tasks suggested from previous years' history | Should |
| P4 | Mark a task done, which creates the activity | Should |
| P5 | Reminders / notifications | Later |
| P6 | Harvest calendar from varieties' ripening periods | Should |

## Recommend

| # | Feature | Priority |
| --- | --- | --- |
| R1 | Product rotation warning: same mode-of-action group used too often in a row | Should |
| R2 | Waiting-period check: product too close to the expected harvest | Should |
| R3 | Weather-aware hints: rain after spraying, frost during bloom, good spraying days | Later |
| R4 | AI suggestions based on the garden's history and notes, with sources shown | Later |
| R5 | Automatic weather on activities, past entries included (decided Q8) | Should |

All recommendations show *why* (which rule or data triggered them) and are
advice to check against the product label.

## Data

| # | Feature | Priority |
| --- | --- | --- |
| D1 | Import of the Google Doc with a review step for unclear entries; re-runnable until switch-over (Q5) | Must |
| D2 | Export everything (JSON + Markdown/CSV) | Must |
| D3 | Automatic backups | Must |

## General

| # | Feature | Priority |
| --- | --- | --- |
| G1 | Responsive web UI, works well on a phone; keeps an unsent entry in the browser if the signal drops (Q2) | Must |
| G2 | Dark theme (and light) | Must |
| G3 | Single private login for the owner (decided Q1) | Must |
| G4 | UI in Bulgarian and English with a language switch; Bulgarian default (decided Q3) | Must |
