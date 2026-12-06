/** Translated labels for the fixed lists in the schema. */
import { m } from '#lib/paraglide/messages.js';
import type {
	activityTypes,
	plantStatuses,
	productKinds,
	speciesCategories
} from '#lib/server/db/schema.ts';

type Category = (typeof speciesCategories)[number];
type Status = (typeof plantStatuses)[number];
type Kind = (typeof productKinds)[number];
export type ActivityType = (typeof activityTypes)[number];

export const categories: readonly Category[] = [
	'pome',
	'stone',
	'berry',
	'vine',
	'nut',
	'vegetable',
	'ornamental',
	'tree',
	'other'
];
export const statuses: readonly Status[] = ['active', 'moved', 'removed', 'dead'];
export const kinds: readonly Kind[] = [
	'fungicide',
	'insecticide',
	'acaricide',
	'herbicide',
	'fertilizer_soil',
	'fertilizer_foliar',
	'other'
];

const categoryLabels: Record<Category, () => string> = {
	pome: m.category_pome,
	stone: m.category_stone,
	berry: m.category_berry,
	vine: m.category_vine,
	nut: m.category_nut,
	vegetable: m.category_vegetable,
	ornamental: m.category_ornamental,
	tree: m.category_tree,
	other: m.category_other
};
const statusLabels: Record<Status, () => string> = {
	active: m.status_active,
	moved: m.status_moved,
	removed: m.status_removed,
	dead: m.status_dead
};
const kindLabels: Record<Kind, () => string> = {
	fungicide: m.kind_fungicide,
	insecticide: m.kind_insecticide,
	acaricide: m.kind_acaricide,
	herbicide: m.kind_herbicide,
	fertilizer_soil: m.kind_fertilizer_soil,
	fertilizer_foliar: m.kind_fertilizer_foliar,
	other: m.kind_other
};

const activityLabels: Record<ActivityType, () => string> = {
	spray: m.activity_spray,
	fertilize: m.activity_fertilize,
	prune: m.activity_prune,
	plant: m.activity_plant,
	transplant: m.activity_transplant,
	whitewash: m.activity_whitewash,
	water: m.activity_water,
	hoe: m.activity_hoe,
	harvest: m.activity_harvest,
	observe: m.activity_observe,
	other: m.activity_other
};
export const activityTypeList = Object.keys(activityLabels) as ActivityType[];

const reviewReasons: Record<string, () => string> = {
	no_date: m.reason_no_date,
	unknown_date: m.reason_unknown_date,
	ambiguous_date: m.reason_ambiguous_date,
	marked_unsure: m.reason_marked_unsure,
	unknown_words: m.reason_unknown_words,
	not_understood: m.reason_not_understood,
	unclear_plants: m.reason_unclear_plants,
	transplant: m.reason_transplant,
	plant_in_text: m.reason_plant_in_text,
	which_plant: m.reason_which_plant,
	no_plant: m.reason_no_plant
};
const reviewKinds: Record<string, () => string> = {
	planting: m.review_kind_planting,
	activity: m.review_kind_activity,
	match: m.review_kind_match,
	text: m.review_kind_text
};
/** The order kinds are listed in: plantings first, so plants exist before details are matched to them. */
export const reviewKindOrder = Object.keys(reviewKinds);
const reviewStatusLabels: Record<string, () => string> = {
	open: m.review_status_open,
	accepted: m.review_status_accepted,
	edited: m.review_status_edited,
	rejected: m.review_status_rejected
};

export const activityLabel = (t: string) =>
	(activityLabels[t as ActivityType] ?? m.activity_other)();
/** Unknown reasons (from a newer import script) are shown as written. */
export const reasonLabel = (r: string) => reviewReasons[r]?.() ?? r;
export const reviewKindLabel = (k: string) => reviewKinds[k]?.() ?? k;
export const reviewStatusLabel = (s: string) => reviewStatusLabels[s]?.() ?? s;
export const categoryLabel = (c: string) => (categoryLabels[c as Category] ?? m.category_other)();
export const statusLabel = (s: string) => (statusLabels[s as Status] ?? m.status_active)();
export const kindLabel = (k: string) => (kindLabels[k as Kind] ?? m.kind_other)();
