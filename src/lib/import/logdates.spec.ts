import { describe, expect, it } from 'vitest';
import { readLogDate, resolveSequence, yearHabit } from './logdates.ts';

const dates = (lines: string[], year = 2030) => lines.map((l) => readLogDate(l, year)!.choices);
const picked = (lines: string[], habit: 'dm' | 'md' | null = null) => {
	const cs = dates(lines);
	return resolveSequence(cs, habit).map((p, i) => (p === null ? null : cs[i][p].from));
};

describe('readLogDate', () => {
	it('reads two numbers in either order', () => {
		expect(readLogDate('05.11. засят лук', 2030)).toMatchObject({
			text: '05.11.',
			rest: 'засят лук',
			choices: [
				{ from: '2030-11-05', order: 'dm' },
				{ from: '2030-05-11', order: 'md' }
			]
		});
		expect(readLogDate('21.10. хорус', 2030)!.choices).toEqual([
			{ from: '2030-10-21', to: '2030-10-21', order: 'dm' }
		]);
		expect(readLogDate('04.26 скор', 2030)!.choices.map((c) => c.from)).toEqual(['2030-04-26']);
	});

	it('accepts commas, a trailing colon and "~"', () => {
		expect(readLogDate('01,31, торене', 2030)).toMatchObject({ rest: 'торене' });
		expect(readLogDate('27.11.: засети орехи', 2030)).toMatchObject({ rest: 'засети орехи' });
		expect(readLogDate('~05.05. Засяти тикви', 2030)).toMatchObject({
			approximate: true,
			choices: [{ from: '2030-05-05' }]
		});
	});

	it('reads month names and day + month name', () => {
		expect(readLogDate('4 Март: подрязване', 2030)).toMatchObject({
			rest: 'подрязване',
			choices: [{ from: '2030-03-04', to: '2030-03-04' }]
		});
		expect(readLogDate('Април: варосване', 2030)).toMatchObject({
			text: 'Април',
			approximate: true,
			choices: [{ from: '2030-04-01', to: '2030-04-30' }]
		});
		expect(readLogDate('Ноември засяти: чесън', 2030)!.rest).toBe('засяти: чесън');
	});

	it('marks a missing date', () => {
		expect(readLogDate('???? Зимно пръскане', 2030)).toMatchObject({
			choices: [],
			rest: 'Зимно пръскане'
		});
	});

	it('returns null for lines without a date', () => {
		expect(readLogDate('торене: NPK', 2030)).toBeNull();
		expect(readLogDate('Пипер', 2030)).toBeNull();
	});
});

describe('resolveSequence', () => {
	it('picks the reading that keeps the log in order', () => {
		// 03.05 sits between 28 February and 16 April: 5 March, not 3 May.
		expect(picked(['02.28 рязане', '03.05 варосване', '04.16 засята круша'])).toEqual([
			'2030-02-28',
			'2030-03-05',
			'2030-04-16'
		]);
		// 05.11 after 21 October and before 19 November: 5 November.
		expect(picked(['21.10. засяти', '05.11. пресяти', '19.11. засято'])).toEqual([
			'2030-10-21',
			'2030-11-05',
			'2030-11-19'
		]);
	});

	it('uses the year habit when both readings keep the order', () => {
		const lines = ['01.03. рязане', '31.03. скор', '26.04. хорус'];
		expect(picked(lines, 'dm')[0]).toBe('2030-03-01');
		expect(picked(lines, null)[0]).toBeNull();
	});

	it('leaves undecidable dates open', () => {
		expect(picked(['06.27 хорус', '07.09 моспилан', '21.10. засяти'])[1]).toBeNull();
	});
});

describe('yearHabit', () => {
	it('needs at least three clear dates that agree', () => {
		expect(yearHabit(dates(['31.03.', '26.04.', '14.05.']))).toBe('dm');
		expect(yearHabit(dates(['04.13', '04.26', '06.29']))).toBe('md');
		expect(yearHabit(dates(['31.03.', '04.26']))).toBeNull();
		expect(yearHabit(dates(['31.03.', '04.26', '14.05.', '06.29']))).toBeNull();
		// "05.05." reads the same both ways: no evidence.
		expect(yearHabit(dates(['05.05.', '06.06.', '07.07.']))).toBeNull();
	});
});
