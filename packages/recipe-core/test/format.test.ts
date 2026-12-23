import { describe, expect, it } from 'vitest';
import {
	formatCount,
	formatEighths,
	formatGrams,
	formatLegacyGrams,
	formatUsVolume,
	formatWritten,
} from '../src/index';

describe('formatUsVolume', () => {
	it('normalizes up to cups', () => {
		expect(formatUsVolume(4 * 3, 'tbsp')).toBe('¾ cup');
		expect(formatUsVolume(16, 'tbsp')).toBe('1 cup');
	});

	it('halves spoons and cups and keeps plurals right', () => {
		expect(formatUsVolume(0.5 * 0.5, 'tsp')).toBe('¼ tsp');
		expect(formatUsVolume(2 * 0.5, 'cup')).toBe('1 cup');
		expect(formatUsVolume(3, 'cup')).toBe('3 cups');
		expect(formatUsVolume(1.5, 'cup')).toBe('1½ cups');
	});

	it('snaps to thirds as well as eighths', () => {
		expect(formatUsVolume(1.5 * (1 / 3), 'cup')).toBe('½ cup');
		expect(formatUsVolume(2 * (1 / 3), 'cup')).toBe('⅔ cup');
		expect(formatUsVolume(4, 'tsp')).toBe('1⅓ tbsp');
	});

	it('uses a cup fraction only for ¼, ⅓, ½, ⅔, ¾ and whole cups', () => {
		// Few measuring sets have a ⅛, ⅜, ⅝ or ⅞ cup, so those read in tablespoons.
		expect(formatUsVolume(6, 'tbsp')).toBe('6 tbsp');
		expect(formatUsVolume(2 * 3, 'tbsp')).toBe('6 tbsp');
		expect(formatUsVolume(10, 'tbsp')).toBe('10 tbsp');
		expect(formatUsVolume(14, 'tbsp')).toBe('14 tbsp');
		expect(formatUsVolume(18, 'tbsp')).toBe('1 cup + 2 tbsp');
		expect(formatUsVolume(1.375, 'cup')).toBe('1 cup + 6 tbsp');
		expect(formatUsVolume(2.375, 'cup')).toBe('2 cups + 6 tbsp');
		expect(formatUsVolume(1.9, 'cup')).toBe('1 cup + 14 tbsp');
		for (const [tbsp, text] of [
			[4, '¼ cup'],
			[16 / 3, '⅓ cup'],
			[8, '½ cup'],
			[32 / 3, '⅔ cup'],
			[12, '¾ cup'],
			[16, '1 cup'],
			[20, '1¼ cups'],
		] as const) {
			expect(formatUsVolume(tbsp, 'tbsp')).toBe(text);
		}
	});

	it('stays in spoons under a quarter cup', () => {
		expect(formatUsVolume(3, 'tbsp')).toBe('3 tbsp');
		expect(formatUsVolume(2, 'tsp')).toBe('2 tsp');
	});

	it('reads a pinch below an eighth of a teaspoon', () => {
		expect(formatUsVolume(0.0625, 'tsp')).toBe('a pinch');
		expect(formatUsVolume(0.125, 'tsp')).toBe('⅛ tsp');
	});
});

describe('formatWritten', () => {
	it('keeps the written unit', () => {
		expect(formatWritten(4, 'tbsp')).toBe('4 tbsp');
		expect(formatWritten(1.5, 'cups')).toBe('1½ cups');
		expect(formatWritten(1, 'cup')).toBe('1 cup');
		expect(formatWritten(0.5, 'tsp')).toBe('½ tsp');
		expect(formatWritten(2, '')).toBe('2');
	});
});

describe('formatCount', () => {
	it('rounds counts to halves', () => {
		expect(formatCount(1)).toBe('1');
		expect(formatCount(1.4)).toBe('1½');
		expect(formatCount(0.5)).toBe('½');
	});
});

describe('formatGrams', () => {
	it('shows one decimal under 10 g and whole grams above', () => {
		expect(formatGrams(4.666)).toBe('4.7 g');
		expect(formatGrams(4)).toBe('4 g');
		expect(formatGrams(359.6)).toBe('360 g');
		expect(formatGrams(1250)).toBe('1.25 kg');
	});
});

describe('legacy RecipeScaler formatting', () => {
	it('keeps the eighths snap of the original component', () => {
		expect(formatEighths(0.75)).toBe('¾');
		expect(formatEighths(2.25)).toBe('2¼');
		expect(formatEighths(1 / 3)).toBe('⅜');
		expect(formatEighths(0)).toBe('0');
		expect(formatEighths(Number.NaN)).toBe('0');
	});

	it('keeps the whole-gram and kilogram output of the original component', () => {
		expect(formatLegacyGrams(170)).toBe('170 g');
		expect(formatLegacyGrams(1000)).toBe('1 kg');
		expect(formatLegacyGrams(1080)).toBe('1.08 kg');
	});
});
