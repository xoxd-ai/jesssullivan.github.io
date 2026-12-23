// Bakers' percentages: every ingredient as a share of total flour weight.

import type { ScaledRow } from './scale.js';

export type BakersRow = { key: string; item: string; percent: number };

/** Total flour (rows with role "flour") is 100. Rows without grams are skipped. */
export function bakersPercent(rows: ScaledRow[]): BakersRow[] {
	const flour = rows.filter((r) => r.role === 'flour').reduce((sum, r) => sum + (r.grams ?? 0), 0);
	if (flour <= 0) return [];
	return rows
		.filter((r) => typeof r.grams === 'number')
		.map((r) => ({ key: r.key, item: r.item, percent: Math.round(((r.grams as number) / flour) * 1000) / 10 }));
}
