/**
 * Split the doc's Markdown export (File → Download → Markdown) into sections.
 * Each section keeps its heading path and its lines, with the Markdown
 * escapes of the export removed.
 */
import { unescapeMd } from './text.ts';

export interface DocLine {
	/** Text with escapes removed and outer spaces trimmed. */
	text: string;
	/** Line number in the export, from 1. */
	no: number;
	/** A list item ("  - лози: ...", "1.  bluecrop (3)"). */
	bullet: boolean;
	/** A table row. */
	table: boolean;
}

export interface Section {
	/** Heading titles from the top, e.g. ["Съвети по видове", "Ябълки"]. */
	path: string[];
	level: number;
	lines: DocLine[];
	children: Section[];
}

const HEADING = /^(#{1,6})\s+(.*?)\s*$/;

/** Clean heading text: escapes, bold markers and trailing spaces. */
const headingTitle = (raw: string) =>
	unescapeMd(raw).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

export function parseDoc(markdown: string): Section {
	const root: Section = { path: [], level: 0, lines: [], children: [] };
	const stack: Section[] = [root];
	const rows = markdown.replace(/\r\n?/g, '\n').split('\n');

	rows.forEach((raw, i) => {
		const h = raw.match(HEADING);
		if (h) {
			const level = h[1].length;
			const title = headingTitle(h[2]);
			if (!title) return;
			while (stack.length > 1 && stack[stack.length - 1].level >= level) stack.pop();
			const parent = stack[stack.length - 1];
			// The export repeats some headings ("# 2026" twice): keep one.
			const prev = parent.children[parent.children.length - 1];
			if (
				prev &&
				prev.path[prev.path.length - 1] === title &&
				prev.level === level &&
				isEmpty(prev)
			) {
				stack.push(prev);
				return;
			}
			const section: Section = { path: [...parent.path, title], level, lines: [], children: [] };
			parent.children.push(section);
			stack.push(section);
			return;
		}
		const text = unescapeMd(raw)
			.replace(/\u00a0/g, ' ')
			.trim();
		if (!text) return;
		const current = stack[stack.length - 1];
		current.lines.push({
			text,
			no: i + 1,
			bullet: /^\s*(?:[-*+]|\d+\.)\s+/.test(raw) && !/^\s*\d+\\?\.\s*$/.test(raw),
			table: /^\s*\|.*\|\s*$/.test(raw)
		});
	});
	return root;
}

const isEmpty = (s: Section) => s.lines.length === 0 && s.children.length === 0;

/** A section with everything below it, as one list of lines (headings included as lines). */
export function flatten(section: Section): { line: DocLine; path: string[] }[] {
	const out: { line: DocLine; path: string[] }[] = section.lines.map((line) => ({
		line,
		path: section.path
	}));
	for (const child of section.children) out.push(...flatten(child));
	return out;
}

/** The section's text as Markdown, sub-headings included (for notes). */
export function sectionMarkdown(section: Section, skip: (s: Section) => boolean = () => false) {
	const parts: string[] = [];
	const walk = (s: Section, depth: number) => {
		if (depth > 0) parts.push(`${'#'.repeat(Math.min(depth + 1, 6))} ${s.path[s.path.length - 1]}`);
		for (const l of s.lines) parts.push(l.table ? l.text : l.bullet ? bulletText(l.text) : l.text);
		for (const c of s.children) if (!skip(c)) walk(c, depth + 1);
	};
	walk(section, 0);
	return parts
		.join('\n\n')
		.replace(/\n\n(- |\d+\. )/g, '\n$1')
		.trim();
}

const bulletText = (text: string) => (/^(?:[-*+]|\d+\.)\s+/.test(text) ? text : `- ${text}`);

/** The text of a list item without its marker. */
export const itemText = (text: string) => text.replace(/^(?:[-*+]|\d+\.)\s+/, '').trim();
