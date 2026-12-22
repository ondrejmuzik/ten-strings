/** The Changes drill on the Practice screen: one chord per bar, picked from the selected chords. */
export type DrillOrder = 'shuffle' | 'order';

/**
 * The chord after `prev`. In order, the list loops; shuffled, any chord but `prev`,
 * so every bar is a change.
 */
export function nextChord(pool: string[], prev: string | undefined, order: DrillOrder, random = Math.random): string {
	if (order === 'order') return pool[(pool.indexOf(prev ?? '') + 1) % pool.length];
	const options = pool.length > 1 ? pool.filter((c) => c !== prev) : pool;
	return options[Math.floor(random() * options.length)];
}
