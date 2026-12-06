/**
 * What the Google Doc import produces (a "bundle"), and the proposals stored
 * on review items. Shared by the import script (scripts/import.ts) and the
 * review screen in the app.
 *
 * Records refer to each other by name (species, varieties, products,
 * locations) or by source key (plants), never by database id, so the bundle
 * can be turned into SQL that works on any copy of the database.
 */

export type Category =
	'pome' | 'stone' | 'berry' | 'vine' | 'nut' | 'vegetable' | 'ornamental' | 'tree' | 'other';

export type ProductKind =
	| 'fungicide'
	| 'insecticide'
	| 'acaricide'
	| 'herbicide'
	| 'fertilizer_soil'
	| 'fertilizer_foliar'
	| 'other';

export type ActivityType =
	| 'spray'
	| 'fertilize'
	| 'prune'
	| 'plant'
	| 'transplant'
	| 'whitewash'
	| 'water'
	| 'hoe'
	| 'harvest'
	| 'observe'
	| 'other';

/** Where a record came from. `key` is stable across runs (see keys.ts). */
export interface Source {
	key: string;
	/** The original text, as written in the doc. */
	text: string;
	/** Link back to the doc. */
	anchor: string | null;
}

export interface SpeciesRec extends Source {
	name: string;
	category: Category;
	latinName?: string;
}

export interface VarietyRec extends Source {
	species: string;
	name: string;
	ripening?: string;
	traits?: string;
	links?: string;
}

export interface LocationRec extends Source {
	name: string;
}

export interface PlantRec extends Source {
	species: string;
	variety?: string;
	label?: string;
	quantity: number;
	location?: string;
	plantedText?: string;
	plantedFrom?: string;
	plantedTo?: string;
	notes?: string;
}

export interface ProductRec extends Source {
	name: string;
	kind: ProductKind;
	targets?: string;
	/** Other spellings seen in the doc. */
	aliases: string[];
}

export interface NoteRec extends Source {
	title: string;
	body: string;
	tags?: string;
	species: string[];
	categories: Category[];
}

export type TargetRef =
	| { type: 'plant'; key: string }
	| { type: 'species'; name: string }
	| { type: 'category'; key: Category };

export interface ActivityRec extends Source {
	type: ActivityType;
	dateText: string;
	dateFrom: string;
	dateTo: string;
	note?: string;
	targets: TargetRef[];
	products: { name: string; dose?: string }[];
}

/** Details found elsewhere in the doc (an order row, a list of where things grow) for a plant. */
export interface PlantDetails {
	/** Set only when the plant has no variety yet. */
	variety?: string;
	source?: string;
	price?: number;
	currency?: string;
	orderRef?: string;
	link?: string;
	location?: string;
}

export interface PlantUpdateRec extends Source {
	plantKey: string;
	fields: PlantDetails;
}

export interface DateChoice {
	from: string;
	to: string;
}

export interface ActivityDraft {
	type: ActivityType;
	products: string[];
	species: string[];
	categories: Category[];
}

export interface PlantDraft {
	species: string;
	variety?: string;
	quantity: number;
	location?: string;
	label?: string;
}

export type Proposal =
	| {
			kind: 'activity';
			dateText: string;
			/** Possible readings of the date; empty when it has to be typed. */
			dates: DateChoice[];
			activities: ActivityDraft[];
			note?: string;
	  }
	| {
			kind: 'planting';
			dateText: string;
			dates: DateChoice[];
			type: 'plant' | 'transplant';
			plants: PlantDraft[];
			note?: string;
	  }
	| {
			kind: 'match';
			/** What the row says, e.g. "Слива Блек Даймънд - на гол корен". */
			title: string;
			species?: string;
			variety?: string;
			fields: PlantDetails;
			/** Source keys of plants that may be the one meant, best first. */
			candidates: string[];
	  }
	| {
			kind: 'text';
			title: string;
			body: string;
			species: string[];
			categories: Category[];
	  };

export type ReviewKind = Proposal['kind'];

export interface ReviewRec extends Source {
	kind: ReviewKind;
	reason: string;
	proposal: Proposal;
}

export interface Bundle {
	docUrl: string | null;
	species: SpeciesRec[];
	varieties: VarietyRec[];
	locations: LocationRec[];
	plants: PlantRec[];
	products: ProductRec[];
	notes: NoteRec[];
	activities: ActivityRec[];
	plantUpdates: PlantUpdateRec[];
	reviews: ReviewRec[];
	/** Sections left out on purpose, e.g. the irrigation parts list. */
	skipped: string[];
}

export const emptyBundle = (docUrl: string | null = null): Bundle => ({
	docUrl,
	species: [],
	varieties: [],
	locations: [],
	plants: [],
	products: [],
	notes: [],
	activities: [],
	plantUpdates: [],
	reviews: [],
	skipped: []
});
