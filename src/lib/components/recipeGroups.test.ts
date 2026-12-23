import { describe, expect, it } from 'vitest';
import type { ScaledRow } from '@blog/recipe-core';
import { groupRows } from './recipeGroups';

function row(group: string, item: string): ScaledRow {
	return { key: `${group}::${item}`, group, item } as ScaledRow;
}

describe('groupRows', () => {
	it('keeps consecutive rows of one group together', () => {
		const groups = groupRows([row('', 'flour'), row('', 'salt'), row('coating', 'sugar')]);
		expect(groups.map((g) => [g.name, g.rows.map((r) => r.item)])).toEqual([
			['', ['flour', 'salt']],
			['coating', ['sugar']],
		]);
	});

	it('gives a group that returns later its own unique key', () => {
		const groups = groupRows([
			row('dough', 'flour'),
			row('filling', 'jam'),
			row('dough', 'butter'),
		]);
		expect(groups.map((g) => g.name)).toEqual(['dough', 'filling', 'dough']);
		const ids = groups.map((g) => g.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('returns no groups for no rows', () => {
		expect(groupRows([])).toEqual([]);
	});
});
