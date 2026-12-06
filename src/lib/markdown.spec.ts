import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
	it('renders basic Markdown', () => {
		expect(renderMarkdown('**Хорус** преди цъфтеж')).toContain('<strong>Хорус</strong>');
	});

	it('escapes raw HTML', () => {
		const html = renderMarkdown('<script>alert(1)</script>');
		expect(html).not.toContain('<script>');
		expect(html).toContain('&lt;script&gt;');
	});

	it('does not create javascript: links', () => {
		expect(renderMarkdown('[x](javascript:alert(1))')).not.toContain('href="javascript:');
	});

	it('opens web links in a new tab', () => {
		expect(renderMarkdown('https://example.com')).toContain('rel="noopener noreferrer"');
	});
});
