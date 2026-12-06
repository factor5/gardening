# Gardening

A personal web application for writing down, collecting, organizing and searching
everything about one home garden (fruit trees, vines, berries, vegetables), for
planning the season's work and for getting recommendations based on the garden's
own history.

It replaces a Google Doc ("Градина") that has been used as a garden journal since
2020. The doc holds a dated activity log, a plant inventory, a list of spray
products, care notes by species, and an irrigation parts list. That information
is valuable but hard to search, link or act on.

> **Status:** Phase 1a in progress (garden data and import). The specs are
> agreed; see [ROADMAP.md](ROADMAP.md). To run the app, see
> [docs/development.md](docs/development.md).

## Documents

| Document | What it covers |
| --- | --- |
| [docs/vision.md](docs/vision.md) | Problem, goals, non-goals, guiding principles |
| [docs/domain-model.md](docs/domain-model.md) | The things the app knows about and how they relate |
| [docs/features.md](docs/features.md) | Feature list with priorities |
| [docs/user-flows.md](docs/user-flows.md) | The key things a user does, step by step |
| [docs/data-import.md](docs/data-import.md) | Migrating the existing Google Doc |
| [docs/open-questions.md](docs/open-questions.md) | Decisions made and still to be made |
| [docs/development.md](docs/development.md) | Running, building and deploying the app |
| [ROADMAP.md](ROADMAP.md) | Phases and what "done" means for each |

## How we work

1. Specs are written and discussed in this repo first.
2. A decision is recorded in `docs/open-questions.md` (moved to the *Decided*
   section, with the date and the reason) before it shapes any code.
3. Implementation starts only after the Phase 1 scope in `ROADMAP.md` is agreed.
