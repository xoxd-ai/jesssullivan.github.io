// Split scaled recipe rows into table body groups for RecipeCard.
// Rows of one group stay together while they run in a row. A group that
// comes back after another one starts a new block, so each block carries
// its position in the id and a keyed {#each} never sees the same key twice.

import type { ScaledRow } from '@blog/recipe-core';

export type RowGroup = { id: string; name: string; rows: ScaledRow[] };

export function groupRows(rows: readonly ScaledRow[]): RowGroup[] {
	const out: RowGroup[] = [];
	for (const row of rows) {
		const last = out.at(-1);
		if (last && last.name === row.group) last.rows.push(row);
		else out.push({ id: `${out.length}:${row.group}`, name: row.group, rows: [row] });
	}
	return out;
}
