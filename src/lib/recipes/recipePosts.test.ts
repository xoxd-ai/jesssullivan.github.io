import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { recipes } from './index';

// Reads the three flat frontmatter keys this test needs. The repo parser lives
// in scripts/lib/frontmatter.mts, which svelte-check cannot import by extension.
function parseFrontmatter(raw: string): Record<string, unknown> {
	const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	const meta: Record<string, unknown> = {};
	for (const line of block.split('\n')) {
		const m = line.match(/^(slug|published|tags):\s*(.*)$/);
		if (!m) continue;
		const [, key, value] = m as unknown as [string, string, string];
		if (key === 'published') meta.published = value.trim() === 'true';
		else if (key === 'tags') meta.tags = JSON.parse(value);
		else meta.slug = value.trim().replace(/^"|"$/g, '');
	}
	return meta;
}

const postsDir = fileURLToPath(new URL('../../posts/', import.meta.url));

function postsBySlug(): Map<string, { file: string; meta: Record<string, unknown>; body: string }> {
	const out = new Map();
	for (const file of readdirSync(postsDir)) {
		if (!/\.(md|svx)$/.test(file)) continue;
		const raw = readFileSync(postsDir + file, 'utf8');
		const meta = parseFrontmatter(raw);
		const slug =
			(meta.slug as string | undefined) ?? file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.(md|svx)$/, '');
		out.set(slug, { file, meta, body: raw });
	}
	return out;
}

describe('recipe sidecars and their posts', () => {
	const posts = postsBySlug();

	for (const slug of Object.keys(recipes)) {
		it(`${slug} has a published post tagged baking that renders its card`, () => {
			const post = posts.get(slug);
			expect(post, `no post with slug ${slug}`).toBeDefined();
			expect(post!.meta.published).toBe(true);
			expect(post!.meta.tags).toContain('baking');
			expect(post!.body).toContain(`<RecipeCard slug="${slug}" />`);
		});
	}

	it('the snickerdoodle post names its source as unconfirmed', () => {
		const body = posts.get('vegan-snickerdoodles')!.body;
		expect(body).toContain('Adapted from a recipe that circulates online.');
		expect(body).toContain('closest published version');
		expect(body).toContain('https://www.food.com/recipe/perfect-vegan-snickerdoodles-271238');
		expect(body).toContain('https://recidemia.com/recipe/BR.005.0650.001');
		expect(body).not.toMatch(/original (recipe|source) (is|was) (at|on|from) /i);
	});

	it('keeps the gingersnap post on its own scaler with no sidecar', () => {
		expect(recipes['gingersnap-cookies']).toBeUndefined();
		expect(posts.get('gingersnap-cookies')!.body).toContain('<GingersnapScaler />');
	});
});
