/**
 * Words the import recognizes: species, product names, activity verbs.
 * General gardening vocabulary only; nothing here is copied from the doc.
 * A word that is not recognized sends its line to the review list.
 */
import type { ActivityType, Category, ProductKind } from './types.ts';
import { editDistance, fold, squash } from './text.ts';

interface SpeciesEntry {
	name: string;
	category: Category;
	forms: string[];
}

export const SPECIES: SpeciesEntry[] = [
	{ name: 'Ябълка', category: 'pome', forms: ['ябълка', 'ябълки', 'ябълката', 'ябълките'] },
	{ name: 'Круша', category: 'pome', forms: ['круша', 'круши', 'крушата', 'крушите'] },
	{ name: 'Дюля', category: 'pome', forms: ['дюля', 'дюли', 'дюлята'] },
	{
		name: 'Праскова',
		category: 'stone',
		forms: ['праскова', 'праскови', 'прасковата', 'прасковите']
	},
	{ name: 'Нектарина', category: 'stone', forms: ['нектарина', 'нектарини'] },
	{ name: 'Кайсия', category: 'stone', forms: ['кайсия', 'кайсии', 'кайсията', 'касия'] },
	{ name: 'Слива', category: 'stone', forms: ['слива', 'сливи', 'сливата', 'сливите'] },
	{ name: 'Череша', category: 'stone', forms: ['череша', 'череши', 'черешата', 'черешите'] },
	{ name: 'Вишна', category: 'stone', forms: ['вишна', 'вишни', 'вишната', 'вишните'] },
	{ name: 'Бадем', category: 'nut', forms: ['бадем', 'бадеми', 'бадема', 'бадемите'] },
	{ name: 'Орех', category: 'nut', forms: ['орех', 'орехи', 'ореха', 'орехите'] },
	{ name: 'Лешник', category: 'nut', forms: ['лешник', 'лешници', 'лешника', 'лешниците'] },
	{ name: 'Ядлив кестен', category: 'nut', forms: ['ядлив кестен', 'кестен', 'кестени'] },
	{
		name: 'Грозде',
		category: 'vine',
		forms: ['грозде', 'лоза', 'лози', 'лозата', 'лозите', 'лозички', 'асма', 'асми', 'асмата']
	},
	{ name: 'Боровинка', category: 'berry', forms: ['боровинка', 'боровинки', 'боровинките'] },
	{ name: 'Малина', category: 'berry', forms: ['малина', 'малини', 'малините'] },
	{ name: 'Къпина', category: 'berry', forms: ['къпина', 'къпини', 'къпините'] },
	{
		name: 'Касис',
		category: 'berry',
		forms: ['касис', 'касиса', 'касиси', 'касисите', 'черен касис']
	},
	{ name: 'Цариградско грозде', category: 'berry', forms: ['цариградско грозде'] },
	{ name: 'Ягода', category: 'berry', forms: ['ягода', 'ягоди', 'ягодите'] },
	{ name: 'Смокиня', category: 'other', forms: ['смокиня', 'смокини', 'смокинята'] },
	{ name: 'Люляк', category: 'ornamental', forms: ['люляк'] },
	{ name: 'Японска вишна', category: 'ornamental', forms: ['японска вишна'] },
	{ name: 'Червенолистен клен', category: 'ornamental', forms: ['червенолистен клен'] },
	{ name: 'Полски клен', category: 'tree', forms: ['полски клен'] },
	{ name: 'Клен', category: 'tree', forms: ['клен', 'кленове'] },
	{ name: 'Чинар', category: 'tree', forms: ['чинар', 'чинари'] },
	{ name: 'Бор', category: 'tree', forms: ['бор', 'борове', 'боровете'] },
	{ name: 'Дъб', category: 'tree', forms: ['дъб', 'дъбове'] },
	{ name: 'Пипер', category: 'vegetable', forms: ['пипер', 'чушки', 'разсад пипер'] },
	{ name: 'Люти чушки', category: 'vegetable', forms: ['люти чушки', 'люта чушка'] },
	{ name: 'Домати', category: 'vegetable', forms: ['домат', 'домати', 'доматите'] },
	{ name: 'Лук', category: 'vegetable', forms: ['лук'] },
	{ name: 'Зелен лук', category: 'vegetable', forms: ['зелен лук'] },
	{ name: 'Див лук', category: 'vegetable', forms: ['див лук'] },
	{ name: 'Чесън', category: 'vegetable', forms: ['чесън'] },
	{ name: 'Тиквички', category: 'vegetable', forms: ['тиквичка', 'тиквички'] },
	{ name: 'Тикви', category: 'vegetable', forms: ['тиква', 'тикви'] },
	{ name: 'Моркови', category: 'vegetable', forms: ['морков', 'моркови'] },
	{ name: 'Репи', category: 'vegetable', forms: ['ряпа', 'репи'] },
	{ name: 'Репички', category: 'vegetable', forms: ['репичка', 'репички'] },
	{ name: 'Салата', category: 'vegetable', forms: ['салата', 'салати', 'салатки'] },
	{ name: 'Копър', category: 'vegetable', forms: ['копър'] },
	{ name: 'Чубрица', category: 'vegetable', forms: ['чубрица'] },
	{ name: 'Мента', category: 'vegetable', forms: ['мента'] },
	{ name: 'Зелен боб', category: 'vegetable', forms: ['зелен боб', 'боб'] },
	{ name: 'Царевица', category: 'vegetable', forms: ['царевица'] }
];

/** Words for whole groups of plants. */
const CATEGORY_WORDS: Record<string, Category[]> = {
	овошки: ['pome', 'stone'],
	овошките: ['pome', 'stone'],
	дръвчета: ['pome', 'stone'],
	семкови: ['pome'],
	семковите: ['pome'],
	костилкови: ['stone'],
	костилковите: ['stone'],
	ягодоплодни: ['berry']
};

interface ProductEntry {
	name: string;
	kind: ProductKind;
	forms: string[];
}

/** Common Bulgarian trade names. Active ingredients are entered by hand (O2). */
export const PRODUCTS: ProductEntry[] = [
	{
		name: 'Бордолезов разтвор',
		kind: 'fungicide',
		forms: ['бордолезов разтвор', 'бордолезов', 'бордолезова смес']
	},
	{ name: 'Бордо микс', kind: 'fungicide', forms: ['бордо микс'] },
	{ name: 'Купрохай', kind: 'fungicide', forms: ['купрохай'] },
	{ name: 'Купросейт', kind: 'fungicide', forms: ['купросейт'] },
	{ name: 'Шампион', kind: 'fungicide', forms: ['шампион'] },
	{ name: 'Фунгуран', kind: 'fungicide', forms: ['фунгуран'] },
	{ name: 'Тирам', kind: 'fungicide', forms: ['тирам'] },
	{ name: 'Делан', kind: 'fungicide', forms: ['делан'] },
	{ name: 'Скор', kind: 'fungicide', forms: ['скор'] },
	{ name: 'Хорус', kind: 'fungicide', forms: ['хорус'] },
	{ name: 'Флинт Макс', kind: 'fungicide', forms: ['флинт макс'] },
	{ name: 'Топаз', kind: 'fungicide', forms: ['топаз'] },
	{ name: 'Топсин М', kind: 'fungicide', forms: ['топсин м', 'топсин'] },
	{ name: 'Куадрис', kind: 'fungicide', forms: ['куадрис'] },
	{ name: 'Ридомил Голд', kind: 'fungicide', forms: ['ридомил голд', 'ридомил'] },
	{ name: 'Микал Флаш', kind: 'fungicide', forms: ['микал флаш', 'микал'] },
	{ name: 'Алиет', kind: 'fungicide', forms: ['алиет'] },
	{ name: 'Байфидан', kind: 'fungicide', forms: ['байфидан'] },
	{ name: 'Суич', kind: 'fungicide', forms: ['суич'] },
	{ name: 'Сигнум', kind: 'fungicide', forms: ['сигнум'] },
	{ name: 'Кабрио Топ', kind: 'fungicide', forms: ['кабрио топ'] },
	{ name: 'Инфинито', kind: 'fungicide', forms: ['инфинито'] },
	{ name: 'Моспилан', kind: 'insecticide', forms: ['моспилан'] },
	{ name: 'Децис', kind: 'insecticide', forms: ['децис'] },
	{ name: 'Кораген', kind: 'insecticide', forms: ['кораген'] },
	{ name: 'Валмек', kind: 'insecticide', forms: ['валмек'] },
	{ name: 'Нуприд', kind: 'insecticide', forms: ['нуприд'] },
	{ name: 'Тепеки', kind: 'insecticide', forms: ['тепеки'] },
	{ name: 'Суми Алфа', kind: 'insecticide', forms: ['суми алфа'] },
	{ name: 'Имидан', kind: 'insecticide', forms: ['имидан'] },
	{ name: 'Акарзин', kind: 'acaricide', forms: ['акарзин'] },
	{ name: 'Нуреле', kind: 'other', forms: ['нуреле'] },
	{ name: 'Амониева селитра', kind: 'fertilizer_soil', forms: ['амониева селитра', 'селитра'] },
	{ name: 'NPK', kind: 'fertilizer_soil', forms: ['npk', 'нпк', 'комбиниран тор'] },
	{ name: 'PK тор', kind: 'fertilizer_soil', forms: ['pk тор', 'рк тор', 'фосфор калиев тор'] },
	{ name: 'Карбамид', kind: 'fertilizer_soil', forms: ['карбамид'] },
	{ name: 'Калиев фосфат', kind: 'fertilizer_soil', forms: ['калиев фосфат'] },
	{ name: 'Калиев сулфат', kind: 'fertilizer_soil', forms: ['калиев сулфат'] },
	{
		name: 'Троен суперфосфат',
		kind: 'fertilizer_soil',
		forms: ['троен суперфосфат', 'суперфосфат']
	},
	{ name: 'Птичи тор', kind: 'fertilizer_soil', forms: ['птичи тор', 'птича тор', 'poultry'] },
	{ name: 'Оборски тор', kind: 'fertilizer_soil', forms: ['оборски тор'] },
	{ name: 'Листен тор', kind: 'fertilizer_foliar', forms: ['листен тор', 'листни торове'] },
	{ name: 'Желязо', kind: 'fertilizer_foliar', forms: ['желязо'] },
	{ name: 'Магнезий', kind: 'fertilizer_foliar', forms: ['магнезий'] },
	{ name: 'Калций', kind: 'fertilizer_foliar', forms: ['калций'] },
	{ name: 'Тотал Кер', kind: 'fertilizer_foliar', forms: ['тотал кер тор', 'тотал кер'] },
	{ name: 'Кристалон', kind: 'fertilizer_foliar', forms: ['кристалон'] },
	{ name: 'Плантафол', kind: 'fertilizer_foliar', forms: ['плантафол'] }
];

const ACTIONS: Record<string, ActivityType> = {};
const actionForms: [ActivityType, string[]][] = [
	['spray', ['пръскане', 'пръскания', 'пръскан', 'пръскана', 'напръсках', 'пръсках']],
	['prune', ['рязане', 'подрязване', 'резитба', 'подрязах', 'рязах', 'режа', 'кастрене']],
	['whitewash', ['варосване', 'варосах']],
	['hoe', ['окопаване', 'прекопаване', 'окопах', 'прекопах']],
	['fertilize', ['торене', 'торих', 'подхранване', 'подхраних']],
	['water', ['поливане', 'полях', 'поливка']],
	['harvest', ['беритба', 'бране', 'прибиране', 'набрах', 'обрах']],
	[
		'plant',
		[
			'засаждане',
			'засадени',
			'засаден',
			'засадена',
			'засадено',
			'засадих',
			'засят',
			'засята',
			'засяти',
			'засято',
			'засети',
			'засета',
			'засет',
			'засето',
			'засях',
			'посадих',
			'сеитба'
		]
	],
	[
		'transplant',
		[
			'пресаждане',
			'пресадени',
			'пресаден',
			'пресадена',
			'пресяти',
			'пресадих',
			'преместен',
			'преместена',
			'преместени',
			'преместих'
		]
	]
];
for (const [type, forms] of actionForms) for (const f of forms) ACTIONS[f] = type;

/** Words that carry no meaning of their own in a log line. */
const FILLERS = new Set([
	'и',
	'с',
	'със',
	'на',
	'по',
	'от',
	'за',
	'в',
	'във',
	'до',
	'при',
	'след',
	'смесено',
	'вар',
	'начало',
	'края',
	'всички',
	'разсад',
	'бр',
	'сорт',
	'сорта',
	'стари',
	'нови',
	'млади',
	'опрашител',
	'плюс',
	'американска'
]);

export type Token = { start: number; end: number; text: string } & (
	| { kind: 'product'; name: string }
	| { kind: 'species'; name: string }
	| { kind: 'category'; keys: Category[] }
	| { kind: 'action'; type: ActivityType }
	| { kind: 'filler' }
	| { kind: 'unknown' }
);

/** Words as written (case kept), without punctuation. Token positions index into this. */
export function splitWords(text: string): string[] {
	return text
		.replace(/([а-яё])(\d)/giu, '$1 $2')
		.replace(/[„“”"«»().,;:!?*_\\/+…=]+/g, ' ')
		.replace(/[-–—]+/g, ' ')
		.split(/[\s\u00a0]+/)
		.filter(Boolean);
}

const foldWord = (w: string) => w.toLowerCase().replace(/['’]/g, '').replace(/ѝ/g, 'и');

const speciesByForm = new Map<string, SpeciesEntry>();
for (const s of SPECIES) for (const f of s.forms) speciesByForm.set(f, s);

const productBySquash = new Map<string, ProductEntry>();
for (const p of PRODUCTS) for (const f of p.forms) productBySquash.set(squash(f), p);

export function speciesEntry(name: string): SpeciesEntry | undefined {
	return SPECIES.find((s) => s.name === name);
}

/** The species a word or phrase names ("лозите" → Грозде). */
export function findSpecies(text: string): SpeciesEntry | undefined {
	return speciesByForm.get(fold(text));
}

/**
 * The product a name refers to, allowing small spelling slips
 * ("боролезов" → Бордолезов разтвор, "флинтмакс" → Флинт Макс).
 * `extra` are names already known from elsewhere in the doc.
 */
export function findProduct(
	text: string,
	extra: Map<string, { name: string; kind: ProductKind }> = new Map(),
	fuzzy = true
): { name: string; kind: ProductKind } | undefined {
	const key = squash(text);
	if (!key) return undefined;
	const exact = productBySquash.get(key) ?? extra.get(key);
	if (exact) return exact;
	if (!fuzzy || key.length < 6) return undefined;
	const limit = key.length >= 9 ? 2 : 1;
	let best: { name: string; kind: ProductKind } | undefined;
	let bestDistance = limit + 1;
	for (const [form, p] of [...productBySquash, ...extra]) {
		if (Math.abs(form.length - key.length) > limit) continue;
		const d = editDistance(form, key);
		if (d < bestDistance) {
			best = p;
			bestDistance = d;
		}
	}
	return best;
}

/** Split a phrase into recognized words and phrases, longest match first. */
export function tokenize(
	text: string,
	extraProducts?: Map<string, { name: string; kind: ProductKind }>
): Token[] {
	const words = splitWords(text).map(foldWord);
	const tokens: Token[] = [];
	let i = 0;
	while (i < words.length) {
		let token: Token | undefined;
		for (let n = Math.min(3, words.length - i); n >= 1 && !token; n--) {
			const phrase = words.slice(i, i + n).join(' ');
			const at = { start: i, end: i + n, text: phrase };
			const s = speciesByForm.get(phrase);
			// Spelling slips are allowed in single words only: "селитра и" is not a product.
			const p = findProduct(phrase, extraProducts, n === 1);
			const cat = n === 1 ? CATEGORY_WORDS[phrase] : undefined;
			const action = n === 1 ? ACTIONS[phrase] : undefined;
			if (p && (!s || n > 1)) token = { ...at, kind: 'product', name: p.name };
			else if (s) token = { ...at, kind: 'species', name: s.name };
			else if (cat) token = { ...at, kind: 'category', keys: cat };
			else if (action) token = { ...at, kind: 'action', type: action };
			else if (n === 1 && (FILLERS.has(phrase) || /^\d+(бр)?$/.test(phrase)))
				token = { ...at, kind: 'filler' };
		}
		token ??= { start: i, end: i + 1, text: words[i], kind: 'unknown' };
		tokens.push(token);
		i = token.end;
	}
	return tokens;
}

/** The activity type a word names, if any. */
export const actionOf = (word: string): ActivityType | undefined => ACTIONS[fold(word)];

/** True for words that mean planting or moving plants. */
export const isPlantingWord = (word: string) => {
	const t = ACTIONS[fold(word)];
	return t === 'plant' || t === 'transplant';
};

export const isFertilizer = (kind: ProductKind) =>
	kind === 'fertilizer_soil' || kind === 'fertilizer_foliar';
