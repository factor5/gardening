import { describe, expect, it } from 'vitest';
import { descendantsOf, flattenTree, pathOf } from './tree';

const n = (id: number, parentId: number | null, name: string, sortOrder = 0) => ({
	id,
	parentId,
	name,
	sortOrder
});
const nodes = [
	n(1, null, 'Двор'),
	n(2, 1, 'Ред до оградата'),
	n(3, 2, 'Позиция 1'),
	n(4, null, 'Лехи')
];

describe('flattenTree', () => {
	it('orders depth-first with depth', () => {
		expect(flattenTree(nodes).map((x) => [x.name, x.depth])).toEqual([
			['Двор', 0],
			['Ред до оградата', 1],
			['Позиция 1', 2],
			['Лехи', 0]
		]);
	});

	it('survives a cycle and a missing parent', () => {
		const bad = [n(1, 2, 'a'), n(2, 1, 'b'), n(3, 99, 'c')];
		expect(flattenTree(bad).map((x) => x.name)).toEqual(['c']);
	});
});

describe('descendantsOf', () => {
	it('includes the node and everything under it', () => {
		expect([...descendantsOf(nodes, 1)].sort()).toEqual([1, 2, 3]);
	});
});

describe('pathOf', () => {
	it('joins the names from the top', () => {
		expect(pathOf(nodes, 3)).toBe('Двор › Ред до оградата › Позиция 1');
	});
});
