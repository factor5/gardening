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

export const categoryLabel = (c: string) => (categoryLabels[c as Category] ?? m.category_other)();
export const statusLabel = (s: string) => (statusLabels[s as Status] ?? m.status_active)();
export const kindLabel = (k: string) => (kindLabels[k as Kind] ?? m.kind_other)();
