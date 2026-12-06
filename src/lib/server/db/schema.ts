/**
 * Database schema (Cloudflare D1 / SQLite), Phase 1a.
 * See docs/domain-model.md for what each entity means.
 *
 * Conventions:
 * - Integer ids, so URLs stay short (/plants/12).
 * - Approximate dates ("Април 2021", "~05.05") keep the original text in
 *   `*_text` plus an ISO range (`*_from` / `*_to`) for sorting and filtering.
 * - Everything the Google Doc import creates carries `source_key` (stable id
 *   of the source line, so the import can be re-run, Q5), `source_text` (the
 *   original line) and `doc_anchor` (link back to the doc section).
 */
import { sql } from 'drizzle-orm';
import {
	index,
	integer,
	primaryKey,
	real,
	sqliteTable,
	text,
	uniqueIndex
} from 'drizzle-orm/sqlite-core';

// Functions, not shared objects: each table needs its own column builders.
const timestamps = () => ({
	createdAt: text('created_at')
		.notNull()
		.default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text('updated_at')
		.notNull()
		.default(sql`(CURRENT_TIMESTAMP)`)
});

const provenance = () => ({
	sourceKey: text('source_key').unique(),
	sourceText: text('source_text'),
	docAnchor: text('doc_anchor')
});

export const speciesCategories = [
	'pome', // семкови
	'stone', // костилкови
	'berry', // ягодоплодни
	'vine', // лози
	'nut', // ядкови
	'vegetable', // зеленчуци
	'ornamental', // декоративни
	'tree', // дървета
	'other'
] as const;

export const species = sqliteTable('species', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull().unique(),
	latinName: text('latin_name'),
	category: text('category', { enum: speciesCategories }).notNull().default('other'),
	description: text('description'),
	...provenance(),
	...timestamps()
});

export const variety = sqliteTable(
	'variety',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		speciesId: integer('species_id')
			.notNull()
			.references(() => species.id),
		name: text('name').notNull(),
		/** Free text as written, e.g. "средата на август", "10–20 септември". */
		ripening: text('ripening'),
		/** Colour, use, disease resistance, pollination needs (Markdown). */
		traits: text('traits'),
		/** Nursery pages and other links, one per line. */
		links: text('links'),
		...provenance(),
		...timestamps()
	},
	(t) => [uniqueIndex('variety_species_name').on(t.speciesId, t.name)]
);

export const location = sqliteTable('location', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	description: text('description'),
	/** Zone → row → position. */
	parentId: integer('parent_id'),
	sortOrder: integer('sort_order').notNull().default(0),
	...provenance(),
	...timestamps()
});

export const plantStatuses = ['active', 'moved', 'removed', 'dead'] as const;

export const plant = sqliteTable(
	'plant',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		speciesId: integer('species_id')
			.notNull()
			.references(() => species.id),
		/** Null when the variety is unknown ("сорт някаква"). */
		varietyId: integer('variety_id').references(() => variety.id),
		/** Optional label when species + variety are not enough ("старата круша"). */
		label: text('label'),
		quantity: integer('quantity').notNull().default(1),
		locationId: integer('location_id').references(() => location.id),
		plantedText: text('planted_text'),
		plantedFrom: text('planted_from'),
		plantedTo: text('planted_to'),
		/** Nursery or other source, e.g. "GoldenPlants". */
		source: text('source'),
		price: real('price'),
		currency: text('currency'),
		orderRef: text('order_ref'),
		link: text('link'),
		rootstock: text('rootstock'),
		notes: text('notes'),
		status: text('status', { enum: plantStatuses }).notNull().default('active'),
		statusDate: text('status_date'),
		statusReason: text('status_reason'),
		...provenance(),
		...timestamps()
	},
	(t) => [index('plant_species').on(t.speciesId), index('plant_location').on(t.locationId)]
);

export const productKinds = [
	'fungicide',
	'insecticide',
	'acaricide',
	'herbicide',
	'fertilizer_soil',
	'fertilizer_foliar',
	'other'
] as const;

export const product = sqliteTable('product', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull().unique(),
	kind: text('kind', { enum: productKinds }).notNull().default('other'),
	activeIngredients: text('active_ingredients'),
	/** FRAC / IRAC mode-of-action group, e.g. "FRAC 3". */
	moaGroup: text('moa_group'),
	/** Problems it is used against (мана, струпясване, въшки...). */
	targets: text('targets'),
	dose: text('dose'),
	waitingDays: integer('waiting_days'),
	notes: text('notes'),
	/** Link to the БАБХ register entry or the label (Q10). */
	detailsUrl: text('details_url'),
	detailsCheckedOn: text('details_checked_on'),
	detailsMethod: text('details_method', { enum: ['manual', 'lookup'] })
		.notNull()
		.default('manual'),
	...provenance(),
	...timestamps()
});

export const note = sqliteTable('note', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	title: text('title').notNull(),
	/** Markdown. */
	body: text('body').notNull().default(''),
	/** Comma-separated tags. */
	tags: text('tags'),
	/** Link, forum post, own experience... */
	source: text('source'),
	...provenance(),
	...timestamps()
});

/** A note may be about several species, varieties and products (O9). */
export const noteLink = sqliteTable(
	'note_link',
	{
		noteId: integer('note_id')
			.notNull()
			.references(() => note.id, { onDelete: 'cascade' }),
		/** 'category' = a whole species category, e.g. all pome fruit ("семкови"). */
		targetType: text('target_type', {
			enum: ['species', 'variety', 'product', 'category']
		}).notNull(),
		targetId: integer('target_id').notNull(),
		/** For 'category' links: the category; target_id is 0. */
		targetKey: text('target_key').notNull().default('')
	},
	(t) => [
		primaryKey({ columns: [t.noteId, t.targetType, t.targetId, t.targetKey] }),
		index('note_link_target').on(t.targetType, t.targetId)
	]
);

export const activityTypes = [
	'spray', // пръскане
	'fertilize', // торене
	'prune', // рязане
	'plant', // засаждане
	'transplant', // пресаждане
	'whitewash', // варосване
	'water', // поливане
	'hoe', // окопаване
	'harvest', // прибиране
	'observe', // наблюдение
	'other'
] as const;

/**
 * Something done on a date. In 1a it is filled by the import; logging in the
 * app comes in 1b.
 */
export const activity = sqliteTable(
	'activity',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		type: text('type', { enum: activityTypes }).notNull().default('other'),
		dateText: text('date_text'),
		dateFrom: text('date_from').notNull(),
		dateTo: text('date_to').notNull(),
		note: text('note'),
		/** Set on imported entries that still need a look. */
		needsReview: integer('needs_review', { mode: 'boolean' }).notNull().default(false),
		...provenance(),
		...timestamps()
	},
	(t) => [index('activity_date').on(t.dateFrom)]
);

/** What an activity was done to: plants, varieties, species or locations. */
export const activityTarget = sqliteTable(
	'activity_target',
	{
		activityId: integer('activity_id')
			.notNull()
			.references(() => activity.id, { onDelete: 'cascade' }),
		/** 'category' = a whole species category ("всички овошки"). */
		targetType: text('target_type', {
			enum: ['plant', 'variety', 'species', 'location', 'category']
		}).notNull(),
		targetId: integer('target_id').notNull(),
		/** For 'category' targets: the category; target_id is 0. */
		targetKey: text('target_key').notNull().default('')
	},
	(t) => [
		primaryKey({ columns: [t.activityId, t.targetType, t.targetId, t.targetKey] }),
		index('activity_target_target').on(t.targetType, t.targetId)
	]
);

export const activityProduct = sqliteTable(
	'activity_product',
	{
		activityId: integer('activity_id')
			.notNull()
			.references(() => activity.id, { onDelete: 'cascade' }),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id),
		/** As written: "2%", "700 г / 10 л". */
		dose: text('dose')
	},
	(t) => [primaryKey({ columns: [t.activityId, t.productId] })]
);

/** Other names for the same thing, for search ("бордолезов" → Бордомикс). */
export const alias = sqliteTable(
	'alias',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		targetType: text('target_type', {
			enum: ['species', 'variety', 'product', 'location']
		}).notNull(),
		targetId: integer('target_id').notNull(),
		alias: text('alias').notNull()
	},
	(t) => [uniqueIndex('alias_unique').on(t.targetType, t.targetId, t.alias)]
);

/**
 * Import review list (D1): lines the import could not place with confidence,
 * including order rows that match no plant. A re-run keeps decisions already
 * made here (matched by source_key).
 */
export const reviewItem = sqliteTable('review_item', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	sourceKey: text('source_key').notNull().unique(),
	sourceText: text('source_text').notNull(),
	docAnchor: text('doc_anchor'),
	/** What the line looks like: activity, plant, order_row, product, note... */
	kind: text('kind').notNull(),
	/** Why it is here, e.g. "no plant matches this order row". */
	reason: text('reason').notNull(),
	/** The import's best guess, as JSON. */
	proposal: text('proposal'),
	status: text('status', { enum: ['open', 'accepted', 'edited', 'rejected'] })
		.notNull()
		.default('open'),
	decidedAt: text('decided_at'),
	...timestamps()
});

/**
 * Source keys the Google Doc import has already handled. A re-run skips them,
 * so records edited or deleted in the app are not brought back (Q5).
 */
export const importSeen = sqliteTable('import_seen', {
	sourceKey: text('source_key').primaryKey(),
	seenAt: text('seen_at')
		.notNull()
		.default(sql`(CURRENT_TIMESTAMP)`)
});
