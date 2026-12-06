export type Theme = 'dark' | 'light';

/** Dark is the default (G2). */
export const readTheme = (value: string | undefined): Theme =>
	value === 'light' ? 'light' : 'dark';
