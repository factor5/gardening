import { and, asc, eq, inArray, type SQL } from 'drizzle-orm';
import { location, plant, species, variety } from '#lib/server/db/schema.ts';
import { parseId } from '#lib/server/forms.ts';
import { locationTree } from '#lib/server/locations.ts';
import { descendantsOf } from '#lib/tree.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { db } }) => {
	const speciesId = parseId(url.searchParams.get('species') ?? '');
	const locationId = parseId(url.searchParams.get('location') ?? '');
	const showAll = url.searchParams.get('all') === '1';

	const [speciesRows, locations] = await Promise.all([
		db.select({ id: species.id, name: species.name }).from(species).orderBy(asc(species.name)),
		locationTree(db)
	]);

	const where: SQL[] = [];
	if (!showAll) where.push(eq(plant.status, 'active'));
	if (speciesId) where.push(eq(plant.speciesId, speciesId));
	if (locationId) where.push(inArray(plant.locationId, [...descendantsOf(locations, locationId)]));

	const plants = await db
		.select({
			id: plant.id,
			label: plant.label,
			quantity: plant.quantity,
			status: plant.status,
			plantedText: plant.plantedText,
			speciesName: species.name,
			varietyName: variety.name,
			locationName: location.name
		})
		.from(plant)
		.innerJoin(species, eq(plant.speciesId, species.id))
		.leftJoin(variety, eq(plant.varietyId, variety.id))
		.leftJoin(location, eq(plant.locationId, location.id))
		.where(and(...where))
		.orderBy(asc(species.name), asc(variety.name), asc(plant.id));

	return {
		plants,
		species: speciesRows,
		locations,
		filters: {
			species: speciesId ? String(speciesId) : '',
			location: locationId ? String(locationId) : '',
			all: showAll
		}
	};
};
