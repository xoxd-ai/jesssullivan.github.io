import { describe, expect, it } from 'vitest';
import { DENSITY, densityRow, gramsFor } from '../src/index';

describe('density table', () => {
	it('cites an https source and its chart row on every entry', () => {
		expect(Object.keys(DENSITY).length).toBeGreaterThan(10);
		for (const [id, row] of Object.entries(DENSITY)) {
			expect(row.id).toBe(id);
			expect(row.source.url).toMatch(/^https:\/\//);
			expect(row.source.row.length).toBeGreaterThan(0);
			expect(row.grams).toBeGreaterThan(0);
		}
	});

	it('labels stand-in rows with a note', () => {
		expect(densityRow('margarine').note).toMatch(/butter/i);
		expect(densityRow('soy-milk').note).toMatch(/milk/i);
	});

	it('reproduces the gingersnap post grams from the King Arthur chart', () => {
		expect(Math.round(gramsFor('all-purpose-flour', 2.25, 'cup'))).toBe(270);
		expect(Math.round(gramsFor('brown-sugar-packed', 1, 'cup'))).toBe(213);
		expect(Math.round(gramsFor('molasses', 0.25, 'cup'))).toBe(85);
		expect(Math.round(gramsFor('table-salt', 0.5, 'tsp'))).toBe(3);
		expect(Math.round(gramsFor('margarine', 0.75, 'cup'))).toBe(170);
		expect(Math.round(gramsFor('baking-soda', 2, 'tsp'))).toBe(12);
	});

	it('gives the snickerdoodle grams', () => {
		expect(Math.round(gramsFor('granulated-sugar', 1.5, 'cup'))).toBe(297);
		expect(Math.round(gramsFor('all-purpose-flour', 3, 'cup'))).toBe(360);
		expect(Math.round(gramsFor('cinnamon-ground', 2, 'tbsp'))).toBe(16);
		expect(Math.round(gramsFor('soy-milk', 4, 'tbsp'))).toBe(57);
		expect(Math.round(gramsFor('cornstarch', 2, 'tbsp'))).toBe(14);
	});

	it('refuses an unknown ingredient or a count unit', () => {
		expect(() => densityRow('unobtainium')).toThrow(/no density row/);
		expect(() => gramsFor('all-purpose-flour', 1, '')).toThrow(/volume/);
	});
});
