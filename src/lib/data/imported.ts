// Progress carried over from the old ukulele page.
import type { Entries } from '../state/merge.ts';

const done = [
	...[1, 2, 3, 4, 5, 6, 7].map((i) => `u-w1-${i}`),
	...[1, 2, 3, 4].map((i) => `u-w2-${i}`),
	...[1, 2, 3].map((i) => `u-w3-${i}`),
	'u-w4-1',
	'u-w4-2'
];

/**
 * Timestamp 1 is older than any real change, so whatever you do in the app wins.
 * The five old sessions have no known date (value 0): they count towards the total only.
 */
export const imported: Entries = Object.fromEntries([
	...done.map((id) => [`done:${id}`, { v: true, at: 1 }]),
	...[1, 2, 3, 4, 5].map((i) => [`session:ukulele:import-${i}`, { v: 0, at: 1 }])
]);
