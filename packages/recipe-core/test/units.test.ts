import { describe, expect, it } from 'vitest';
import {
	G_PER_OZ,
	ML_PER_US_CUP,
	TBSP_PER_CUP,
	TSP_PER_TBSP,
	fahrenheitToCelsius,
	formatTemp,
	normalizeUnit,
	toTsp,
} from '../src/index';

describe('units', () => {
	it('uses the US customary spoon and cup ratios', () => {
		expect(TSP_PER_TBSP).toBe(3);
		expect(TBSP_PER_CUP).toBe(16);
		expect(toTsp(1, 'tbsp')).toBe(3);
		expect(toTsp(1, 'cup')).toBe(48);
	});

	it('uses the US cup and the international avoirdupois ounce', () => {
		expect(ML_PER_US_CUP).toBeCloseTo(236.588, 3);
		expect(G_PER_OZ).toBe(28.349523125);
	});

	it('normalizes unit spellings', () => {
		expect(normalizeUnit('Tbsp')).toBe('tbsp');
		expect(normalizeUnit('tablespoons')).toBe('tbsp');
		expect(normalizeUnit('tsp')).toBe('tsp');
		expect(normalizeUnit('cups')).toBe('cup');
		expect(normalizeUnit('')).toBe('count');
		expect(normalizeUnit(undefined)).toBe('count');
		expect(normalizeUnit('g')).toBe('g');
		expect(() => normalizeUnit('smidgen')).toThrow(/unknown unit/);
	});

	it('refuses a bare t or T, since US recipes use T for tablespoon and t for teaspoon', () => {
		expect(() => normalizeUnit('T')).toThrow(/unknown unit/);
		expect(() => normalizeUnit('t')).toThrow(/unknown unit/);
		expect(() => normalizeUnit('T.')).toThrow(/unknown unit/);
	});
});

describe('temperature', () => {
	it('converts and rounds Celsius to the nearest 5', () => {
		expect(fahrenheitToCelsius(212)).toBe(100);
		expect(formatTemp(300)).toBe('300°F (150°C)');
		expect(formatTemp(375)).toBe('375°F (190°C)');
		expect(formatTemp(350)).toBe('350°F (175°C)');
	});
});
