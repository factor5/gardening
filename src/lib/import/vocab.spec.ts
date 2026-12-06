import { describe, expect, it } from 'vitest';
import { findProduct, findSpecies, splitWords, tokenize } from './vocab.ts';

describe('findProduct', () => {
	it('matches spelling variants', () => {
		expect(findProduct('боролезов')?.name).toBe('Бордолезов разтвор');
		expect(findProduct('флинтмакс')?.name).toBe('Флинт Макс');
		expect(findProduct('Флинт макс')?.name).toBe('Флинт Макс');
		expect(findProduct('бордомикс')?.name).toBe('Бордо микс');
		expect(findProduct('птича тор')?.name).toBe('Птичи тор');
	});

	it('does not stretch short or unrelated words', () => {
		expect(findProduct('скорп')).toBeUndefined();
		expect(findProduct('засадени')).toBeUndefined();
		expect(findProduct('селитра и', undefined, false)).toBeUndefined();
	});

	it('knows names found elsewhere in the doc', () => {
		const extra = new Map([['примерин', { name: 'Примерин', kind: 'fungicide' as const }]]);
		expect(findProduct('примерин', extra)?.kind).toBe('fungicide');
	});
});

describe('findSpecies', () => {
	it('knows inflected forms', () => {
		expect(findSpecies('лозите')?.name).toBe('Грозде');
		expect(findSpecies('Круши')?.name).toBe('Круша');
		expect(findSpecies('цариградско грозде')?.name).toBe('Цариградско грозде');
	});
});

describe('tokenize', () => {
	it('splits a log line into products, species, actions and unknown words', () => {
		const t = tokenize('Подрязване овошки, бордолезов разтвор 2% и нещо');
		expect(t.map((x) => x.kind)).toEqual([
			'action',
			'category',
			'product',
			'unknown',
			'filler',
			'unknown'
		]);
	});

	it('prefers the longest match', () => {
		expect(tokenize('цариградско грозде')).toMatchObject([
			{ kind: 'species', name: 'Цариградско грозде' }
		]);
		expect(tokenize('зелен лук')).toMatchObject([{ kind: 'species', name: 'Зелен лук' }]);
	});

	it('keeps word positions for names written as typed', () => {
		const text = 'Слива Блек Даймънд';
		const words = splitWords(text);
		const unknown = tokenize(text).filter((x) => x.kind === 'unknown');
		expect(unknown.map((u) => words.slice(u.start, u.end).join(' '))).toEqual(['Блек', 'Даймънд']);
	});

	it('separates numbers glued to words', () => {
		expect(splitWords('засадени2x3бр')).toEqual(['засадени', '2x3бр']);
	});
});
