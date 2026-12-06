# Vision

## The problem

Since 2020 the garden has been documented in a single Google Doc. It now holds
six seasons of notes, and it shows the limits of a free-form document:

- **Mixed content.** An activity log, a plant inventory, a product list,
  reference notes and a shopping list for drip irrigation all live in one
  long page.
- **Hard to answer questions.** "When did I last spray the apples with Скор?",
  "What did I do in early March in past years?", "Which grape varieties do I
  have and where?" all require scrolling through years of text.
- **Inconsistent data.** Dates are written as day.month in some years and
  month.day in others (see [data-import.md](data-import.md)). Some entries are
  incomplete ("инсектицид и фунгицид??", "сорт някаква").
- **Plants are not first-class.** Variety, planting date, source, price and
  location of each plant are spread across log entries and order tables.
  Locations are text only ("първото в ляво", "от оградата навътре").
- **Knowledge is passive.** Care schemes (spraying, pruning, fertilizing) are
  written down, but nothing reminds you when something is due.

## Goals

1. **One place for the garden**, organized around plants, activities, products
   and knowledge notes, linked to each other.
2. **Fast capture, mainly from a phone in the garden.** Logging an activity must
   be at least as quick as typing a line in the Google Doc.
3. **Find anything quickly**: full-text search plus filters by plant, species,
   product, activity type and date.
4. **Plan the season**: a calendar of upcoming work, built from care schemes and
   from what was done in previous years.
5. **Useful recommendations** grounded in the garden's own data: reminders,
   product rotation, waiting periods before harvest, weather.
6. **Keep all existing history.** Everything in the Google Doc is imported.

## Non-goals (for now)

- A general gardening encyclopedia or a social/community product.
- Commercial farm management (fields, workers, yields per hectare, accounting).
- Selling or ordering plants and products from inside the app.
- Replacing the label or an agronomist: recommendations about plant protection
  products are advice to check, never instructions.

## Guiding principles

- **Capture first, structure second.** It is always possible to write a quick
  free-text note; structure (plant, product, dose) can be added or suggested
  afterwards.
- **The user's data is theirs.** Easy export (Markdown/CSV/JSON) at any time;
  no lock-in.
- **Small and maintainable.** Prefer few moving parts and low or no running
  cost. This is a personal tool, not a startup.
- **Bulgarian-first content.** The data is in Bulgarian (plant and product
  names, notes). The UI language is an open question.
- **Dark theme** supported from the start.
