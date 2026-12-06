/**
 * The import on a small, made-up doc in the same style as the real one.
 * (The real doc stays out of this public repository.)
 */
import { describe, expect, it } from 'vitest';
import { parseDoc } from './doc.ts';
import { extract, sameVariety } from './extract.ts';

const DOC = String.raw`# Градина

# зреене

круша:

конферанс: средата на септември

# Дейности

1\. Група препарати за брашнеста мана:

\- Примерин, Скор и Топаз.

# 2030

# 2030

15.03. рязане на лозите

20.03. боролезов, акарзин

05.04. Пръскане: скор, моспилан

12.04. засадени: круша конферанс, слива стенли

20.04. засадени лози: мискет, велика

03.05. инсектицид и фунгицид??

16.05. махнах плевелите

торене: NPK

|  |  |  |  |  |  |
| :-: | :-: | :-: | :-: | :-: | :-: |
| \\\#100 |  | \[Слива Стенли - на гол корен\](https://nursery.example/bg/product/100-sliva\_stenli.html) | 12.50 лв. | 1 pcs | \*\*12.50 лв.\*\* |
| \\\#200 |  | \[Череша Бинг\](https://nursery.example/bg/product/200-chereshа.html) | 15.00 лв. | 1 pcs | \*\*15.00 лв.\*\* |

# Капково

кран, 2бр

# Съвети по видове

## Круша

Режете рано.

### Круша Конферанс /Pyrus communis Conference/

**Зрее**: средата на септември

# Грозде

## Грозде

  - До вратата: мискет 2030

### Пръскане

Пръскайте през 10 дни.
`;

const bundle = extract(parseDoc(DOC), { docUrl: 'https://docs.example/doc' });
const reviewFor = (text: string) => bundle.reviews.find((r) => r.text.includes(text));

describe('extract', () => {
	it('reads dated log lines into activities with products and targets', () => {
		const prune = bundle.activities.find((a) => a.text.startsWith('15.03.'));
		expect(prune).toMatchObject({
			type: 'prune',
			dateFrom: '2030-03-15',
			targets: [{ type: 'species', name: 'Грозде' }],
			anchor: 'https://docs.example/doc'
		});
		const spray = bundle.activities.find((a) => a.text.startsWith('20.03.'));
		expect(spray?.products.map((p) => p.name)).toEqual(['Бордолезов разтвор', 'Акарзин']);
	});

	it('creates plants and varieties from planting lines', () => {
		const plants = bundle.plants.map((p) => `${p.species}/${p.variety}`);
		expect(plants).toEqual(['Круша/Конферанс', 'Слива/Стенли', 'Грозде/Мискет', 'Грозде/Велика']);
		const planting = bundle.activities.find((a) => a.text.startsWith('12.04.'));
		expect(planting?.type).toBe('plant');
		expect(planting?.targets).toHaveLength(2);
		expect(bundle.plants[0]).toMatchObject({
			plantedText: '12.04.2030',
			plantedFrom: '2030-04-12'
		});
	});

	it('fills plant details from order rows it can match, and asks about the rest', () => {
		const plum = bundle.plants.find((p) => p.species === 'Слива')!;
		const update = bundle.plantUpdates.find((u) => u.plantKey === plum.key);
		expect(update?.fields).toMatchObject({ price: 12.5, currency: 'BGN', orderRef: '#100' });
		expect(reviewFor('Череша Бинг')).toMatchObject({ kind: 'match', reason: 'no_plant' });
	});

	it('sets locations from a list of where plants stand', () => {
		const vine = bundle.plants.find((p) => p.variety === 'Мискет')!;
		expect(bundle.plantUpdates.find((u) => u.plantKey === vine.key)?.fields).toEqual({
			location: 'До вратата'
		});
	});

	it('sends unclear lines to review with a proposal', () => {
		expect(reviewFor('03.05.')).toMatchObject({ kind: 'activity', reason: 'marked_unsure' });
		expect(reviewFor('махнах')).toMatchObject({ reason: 'unknown_words' });
		expect(reviewFor('торене: NPK')).toMatchObject({
			reason: 'no_date',
			proposal: {
				dates: [{ from: '2030-05-16' }],
				activities: [{ type: 'fertilize', products: ['NPK'] }]
			}
		});
	});

	it('reads product groups, ripening and variety sections', () => {
		expect(bundle.products.find((p) => p.name === 'Примерин')).toMatchObject({
			kind: 'fungicide',
			targets: 'брашнеста мана'
		});
		const conference = bundle.varieties.find((v) => v.name === 'Конферанс');
		expect(conference).toMatchObject({ species: 'Круша', ripening: 'средата на септември' });
		expect(conference?.traits).toContain('Зрее');
		expect(bundle.species.find((s) => s.name === 'Круша')?.latinName).toBeUndefined();
	});

	it('makes notes per section, linked to their species, and skips dropped sections', () => {
		expect(bundle.notes.map((n) => n.title)).toEqual(['Дейности', 'Круша', 'Грозде › Пръскане']);
		expect(bundle.notes[1]).toMatchObject({ species: ['Круша'], body: 'Режете рано.' });
		expect(bundle.skipped).toEqual(['Капково']);
	});

	it('gives the same keys on a second run', () => {
		const again = extract(parseDoc(DOC), { docUrl: 'https://docs.example/doc' });
		expect(again.activities.map((a) => a.key)).toEqual(bundle.activities.map((a) => a.key));
		expect(again.reviews.map((r) => r.key)).toEqual(bundle.reviews.map((r) => r.key));
	});
});

describe('sameVariety', () => {
	it('ignores spacing, case and word order', () => {
		expect(sameVariety('Супер Ран Болгар', 'Суперран болгар')).toBe(true);
		expect(sameVariety('Червена колонна', 'Колонна червена')).toBe(true);
		expect(sameVariety('Болгар', 'Супер Ран Болгар')).toBe(false);
	});
});
