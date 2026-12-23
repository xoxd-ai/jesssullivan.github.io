import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Byline from './Byline.svelte';
import { defineAuthor, getAuthor } from '$lib/authors';

// Drop Svelte's hydration markers from server output, as RecipeCard.test.ts does.
function withoutMarkers(html: string): string {
	let out = '';
	let at = 0;
	for (;;) {
		const open = html.indexOf('<!--', at);
		if (open === -1) return out + html.slice(at);
		const close = html.indexOf('-->', open + 4);
		if (close === -1) return out + html.slice(at, open);
		out += html.slice(at, open);
		at = close + 3;
	}
}

function textOf(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

const third = defineAuthor({
	slug: 'third-author',
	name: 'Third',
	bio: 'Test only.',
	avatar: { src: '/images/authors/third.svg', alt: 'Third', width: 10, height: 10 },
	links: [],
});

describe('Byline', () => {
	const jess = getAuthor('jesssullivan');
	const kitpip = getAuthor('kitpip');

	it('reads "By Jess Sullivan and Kitpip" and links each name to its author page', () => {
		const html = withoutMarkers(render(Byline, { props: { authors: [jess, kitpip] } }).body);
		expect(textOf(html)).toBe('By Jess Sullivan and Kitpip');
		expect(html).toContain('href="/authors/jesssullivan"');
		expect(html).toContain('href="/authors/kitpip"');
		expect(html.match(/rel="author"/g)?.length).toBe(2);
	});

	it('joins three names with no comma before the final and', () => {
		const html = withoutMarkers(render(Byline, { props: { authors: [jess, kitpip, third] } }).body);
		expect(textOf(html)).toBe('By Jess Sullivan, Kitpip and Third');
	});

	it('gives every avatar alt text and a fixed size, so it needs no layout pass', () => {
		const html = withoutMarkers(render(Byline, { props: { authors: [jess, kitpip] } }).body);
		const imgs = [...html.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
		expect(imgs.length).toBe(2);
		expect(imgs[0]).toContain('alt="Jess Sullivan"');
		expect(imgs[1]).toContain('alt="Placeholder avatar for Kitpip: a plain grey circle"');
		for (const img of imgs) {
			expect(img).toContain('width="28"');
			expect(img).toContain('height="28"');
		}
	});

	it('shows a focus ring on each link', () => {
		const html = withoutMarkers(render(Byline, { props: { authors: [jess, kitpip] } }).body);
		const links = [...html.matchAll(/<a [^>]*>/g)].map((m) => m[0]);
		for (const link of links) {
			expect(link).toContain('focus-visible:outline-2');
			expect(link).toContain('focus-visible:outline-primary-500');
		}
	});

	it('renders plain server HTML with no script', () => {
		const html = render(Byline, { props: { authors: [jess, kitpip] } }).body;
		expect(html).not.toContain('<script');
		expect(html).not.toContain('onclick');
	});

	it('renders nothing for an empty list', () => {
		expect(textOf(withoutMarkers(render(Byline, { props: { authors: [] } }).body))).toBe('');
	});
});
