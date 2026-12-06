import { describe, expect, it } from 'vitest';
import { FormReader, isUniqueViolation, parseId } from './forms';

const form = (entries: [string, string][]) => {
	const fd = new FormData();
	for (const [k, v] of entries) fd.append(k, v);
	return new FormReader(fd);
};

describe('FormReader', () => {
	it('trims text and treats blank as missing', () => {
		const f = form([
			['name', '  Ябълка '],
			['latin', '   ']
		]);
		expect(f.text('name')).toBe('Ябълка');
		expect(f.text('latin')).toBeNull();
		expect(f.ok).toBe(true);
	});

	it('records required fields', () => {
		const f = form([]);
		expect(f.requiredText('name')).toBe('');
		expect(f.errors).toEqual({ name: 'required' });
	});

	it('reads numbers with a decimal comma', () => {
		const f = form([
			['price', '9,69'],
			['qty', '2.5']
		]);
		expect(f.number('price')).toBe(9.69);
		expect(f.integer('qty')).toBeNull();
		expect(f.errors).toEqual({ qty: 'integer' });
	});

	it('rejects unknown choices', () => {
		const f = form([['kind', 'poison']]);
		expect(f.choice('kind', ['fungicide', 'other'] as const, 'other')).toBe('other');
		expect(f.errors.kind).toBe('invalid');
	});

	it('accepts only http(s) links', () => {
		const f = form([
			['a', 'https://example.com/x'],
			['b', 'javascript:alert(1)']
		]);
		expect(f.url('a')).toBe('https://example.com/x');
		expect(f.url('b')).toBeNull();
		expect(f.errors).toEqual({ b: 'invalid' });
	});

	it('collects checkbox ids', () => {
		const f = form([
			['species', '3'],
			['species', '7'],
			['species', 'x']
		]);
		expect(f.ids('species')).toEqual([3, 7]);
	});
});

describe('helpers', () => {
	it('parseId', () => {
		expect(parseId('12')).toBe(12);
		expect(parseId('0')).toBeNull();
		expect(parseId('abc')).toBeNull();
	});

	it('isUniqueViolation', () => {
		expect(isUniqueViolation(new Error('D1_ERROR: UNIQUE constraint failed: species.name'))).toBe(
			true
		);
		expect(isUniqueViolation(new Error('other'))).toBe(false);
	});
});
