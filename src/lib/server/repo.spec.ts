import { describe, expect, it } from 'vitest';
import { lines, toValues } from './repo';

describe('lines', () => {
	it('splits, trims and removes blanks and repeats', () => {
		expect(lines(' a \n\nb\r\na ')).toEqual(['a', 'b']);
		expect(lines(null)).toEqual([]);
	});
});

describe('toValues', () => {
	it('turns a record into form strings', () => {
		expect(toValues({ a: 1, b: null, c: 'x' })).toEqual({ a: '1', b: '', c: 'x' });
	});
});
