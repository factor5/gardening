# Domain model

The entities the app knows about, what each one holds, and how they relate.
Field lists are a first draft for discussion, not a database schema.

```
Garden ──< Location ──< Plant >── Variety >── Species
                          │
                          ├──< Activity >── Product (via ActivityProduct: dose)
                          │
Species ──< Note (care knowledge, schemes)
Plan / Task ──> Activity (when done)
Supply (irrigation parts, tools, stock)
Attachment (photos, links) ──> any of the above
```

## Species (вид)

A kind of plant: ябълка, круша, праскова, лоза, боровинка, малина...

- name (BG), optional Latin name, category (семкови / костилкови / ягодоплодни /
  лози / зеленчуци / декоративни / дървета)
- care notes (see *Note*)

## Variety (сорт)

A cultivar of a species: Болгар, Ребол, Молдова (грозде), Кармен, Санта Мария
(круша), Крестхейвън (праскова), Чандлър (боровинка, орех)...

- name, species
- ripening period (e.g. "Болгар: средата на август", "Аспарух: 10–20 септември")
- traits: colour, use (десертен, винен), disease resistance, pollination needs
- source links (nursery pages)

## Plant (растение)

One physical plant, or a group planted together (e.g. "100 ягоди Клери").

- species, variety (may be unknown: "сорт някаква")
- quantity (default 1)
- location (see below) and optional position on the plot map (Phase 2)
- planted on (date, possibly approximate: "Април 2021")
- source / nursery, price, order reference
- rootstock (e.g. GF for the peach), notes
- status: active, moved, removed/dead (with date and reason)
- history: moves ("13.12.2025 преместен бадем Аспарух"), replacements
  ("на мястото на старата")

## Location (място)

Where in the garden something is: a bed (леха), a row along the fence, a
container, the greenhouse (парник), "outside the fence".

- name, description, optional parent (zone → row → position)
- optional shape on the plot map, drawn to scale in metres (Phase 2, Q7)

## Activity (дейност)

Something that was done, on a date. This is the core of the journal.

- date (exact, or approximate: "~05.05", "Ноември")
- type: пръскане, торене, рязане, засаждане, пресаждане, варосване, поливане,
  окопаване, прибиране (harvest), наблюдение (observation), друго
- targets: one or more plants, varieties, species or locations
  ("всички овошки без лозите и вишната")
- products used, each with an optional dose/concentration
  (e.g. "Бордолезов разтвор 2%", "карбамид 700 г / 10 л")
- free-text note, photos
- weather at the time (optional, filled automatically from Phase 2, Q8)
- confidence flag for imported entries that need review

## Product (препарат / тор)

A plant protection product or fertilizer.

- name (Скор, Хорус, Моспилан, Бордомикс, карбамид, амониева селитра...)
- kind: fungicide, insecticide, acaricide, fertilizer (soil / foliar),
  other (вар, прилепващо средство)
- active ingredient(s) and mode-of-action group (FRAC / IRAC code), used for
  rotation advice
- target problems (мана, брашнеста мана, струпясване, въшки, червеи...)
- recommended dose, waiting period before harvest (карантинен срок), notes
- source of the details: link to the БАБХ register entry or label, date
  checked, entered by hand or looked up (Q10)
- stock on hand (optional)

## Note (бележка / знание)

Reference knowledge, mostly per species: care schemes, pruning rules,
fertilizing advice, variety descriptions. Rich text (Markdown) with links.

- title, body, linked species/varieties/products, tags, source (link, forum
  post, own experience)
- may define a **scheme**: a sequence of steps tied to a season or
  phenological stage (e.g. apple spraying: листопад → карбамид; +10 дни →
  бордолезов 2%; февруари → бордолезов 2%; начало на цъфтежа → Хорус +
  инсектицид ...). Schemes are what the planner uses.

## Plan / Task (задача)

Work that should be done: from a scheme, from last year's history, or added
by hand.

- what, for which plants, due window (date range or stage), priority
- status: planned, done (linked to the resulting Activity), skipped

## Supply (материали)

Things owned or to buy: drip irrigation parts (the "Капково" list), tools,
product stock. Low priority, but the existing doc has such a list.

## Attachment

Photos and links attached to plants, activities, notes and products.
