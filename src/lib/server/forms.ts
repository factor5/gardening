/**
 * Reading and checking submitted forms. Errors are codes; the page shows them
 * in the chosen language (see FieldError.svelte).
 */
import { fail } from '@sveltejs/kit';

export type FieldErrorCode =
	'required' | 'number' | 'integer' | 'too_long' | 'invalid' | 'duplicate';

export class FormReader {
	readonly errors: Record<string, FieldErrorCode> = {};
	readonly values: Record<string, string> = {};

	constructor(private readonly data: FormData) {
		for (const [key, value] of data.entries()) {
			if (typeof value === 'string') this.values[key] = value;
		}
	}

	get ok(): boolean {
		return Object.keys(this.errors).length === 0;
	}

	/** Trimmed text, or null when empty. */
	text(name: string, opts: { required?: boolean; max?: number } = {}): string | null {
		const raw = this.data.get(name);
		const value = typeof raw === 'string' ? raw.trim() : '';
		if (!value) {
			if (opts.required) this.errors[name] = 'required';
			return null;
		}
		if (value.length > (opts.max ?? 20000)) this.errors[name] = 'too_long';
		return value;
	}

	/** Like text(), for required fields; returns '' when missing (and records the error). */
	requiredText(name: string, opts: { max?: number } = {}): string {
		return this.text(name, { ...opts, required: true }) ?? '';
	}

	/** A number; accepts a decimal comma ("9,69"). */
	number(name: string, opts: { required?: boolean; min?: number } = {}): number | null {
		const value = this.text(name, opts);
		if (value === null) return null;
		const n = Number(value.replace(',', '.').replace(/\s/g, ''));
		if (!Number.isFinite(n) || (opts.min !== undefined && n < opts.min)) {
			this.errors[name] = 'number';
			return null;
		}
		return n;
	}

	integer(name: string, opts: { required?: boolean; min?: number } = {}): number | null {
		const n = this.number(name, opts);
		if (n === null) return null;
		if (!Number.isInteger(n)) {
			this.errors[name] = 'integer';
			return null;
		}
		return n;
	}

	/** One of the allowed values, or the fallback when empty or unknown. */
	choice<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
		const value = this.text(name);
		if (value === null) return fallback;
		if (!(allowed as readonly string[]).includes(value)) {
			this.errors[name] = 'invalid';
			return fallback;
		}
		return value as T;
	}

	/** An id from a select; null when empty. */
	id(name: string, opts: { required?: boolean } = {}): number | null {
		return this.integer(name, { ...opts, min: 1 });
	}

	/** All ids submitted under one name (checkbox groups). */
	ids(name: string): number[] {
		return this.data
			.getAll(name)
			.map((v) => Number(v))
			.filter((n) => Number.isInteger(n) && n > 0);
	}

	/** A URL (http/https only), or null. */
	url(name: string): string | null {
		const value = this.text(name);
		if (value === null) return null;
		try {
			const u = new URL(value);
			if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
			return value;
		} catch {
			this.errors[name] = 'invalid';
			return null;
		}
	}

	/** The response for a form with errors: the page shows them next to the fields. */
	failure(status = 400) {
		return fail(status, { errors: this.errors, values: this.values });
	}
}

/** True when a database error is a UNIQUE constraint violation. */
export function isUniqueViolation(err: unknown): boolean {
	const text = String((err as { cause?: unknown })?.cause ?? err);
	return /UNIQUE constraint failed/i.test(text);
}

/** Parse a route parameter as a positive integer id; null if it is not one. */
export function parseId(value: string): number | null {
	const n = Number(value);
	return Number.isInteger(n) && n > 0 ? n : null;
}
