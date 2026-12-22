/**
 * Everything that syncs is a flat map of key -> value with the time it changed.
 * The newest change to a key wins, so two devices edited offline merge without losing ticks.
 */
export interface Entry {
	v: boolean | number | string;
	at: number;
}

export type Entries = Record<string, Entry>;

export function merge(a: Entries, b: Entries): Entries {
	const out: Entries = { ...a };
	for (const [key, entry] of Object.entries(b)) {
		if (!out[key] || entry.at > out[key].at) out[key] = entry;
	}
	return out;
}

/** The entries of `local` that `remote` is missing or has an older copy of. */
export function newer(local: Entries, remote: Entries): Entries {
	return Object.fromEntries(
		Object.entries(local).filter(([key, entry]) => !remote[key] || entry.at > remote[key].at)
	);
}
