import { chords as allChords } from '../data/chords.ts';
import { imported } from '../data/imported.ts';
import type { Naming } from '../data/naming.ts';
import type { Instrument, Week } from '../data/types.ts';
import { merge, type Entries, type Entry } from './merge.ts';

const ENTRIES_KEY = 'strum.entries';
const PREFS_KEY = 'strum.prefs';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function load<T>(key: string, fallback: T): T {
	try {
		return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
	} catch {
		return fallback;
	}
}

function save(key: string, value: unknown) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage full or blocked: the app keeps working for this visit.
	}
}

/** Choices that stay on this device. */
interface Prefs {
	instrument: Instrument;
	keepAwake: boolean;
	selected: Record<Instrument, string[]>;
	/** Strum pattern and name of the week loaded into the practice screen. */
	focus: Record<Instrument, { title: string; strum?: string; tip?: string } | null>;
	bpm: number;
	beats: 2 | 3 | 4;
	accent: boolean;
}

const defaultPrefs: Prefs = {
	instrument: 'ukulele',
	keepAwake: true,
	selected: { guitar: ['Em', 'Am'], ukulele: ['C', 'Am'] },
	focus: { guitar: null, ukulele: null },
	bpm: 70,
	beats: 4,
	accent: true
};

export const prefs = $state<Prefs>(load(PREFS_KEY, defaultPrefs));

let entries = $state.raw<Entries>(merge(imported, load<Entries>(ENTRIES_KEY, {})));
let onLocalChange: ((changed: Entries) => void) | undefined;

export function savePrefs() {
	save(PREFS_KEY, $state.snapshot(prefs));
}

function set(key: string, v: Entry['v']) {
	const changed = { [key]: { v, at: Date.now() } };
	entries = { ...entries, ...changed };
	save(ENTRIES_KEY, entries);
	onLocalChange?.(changed);
}

export const store = {
	get entries() {
		return entries;
	},
	/** Takes in changes from another device or tab. */
	receive(remote: Entries) {
		entries = merge(entries, remote);
		save(ENTRIES_KEY, entries);
	},
	subscribe(listener: typeof onLocalChange) {
		onLocalChange = listener;
	},

	isDone: (id: string) => entries[`done:${id}`]?.v === true,
	setDone: (id: string, done: boolean) => set(`done:${id}`, done),

	get naming(): Naming {
		return entries['setting:naming']?.v === 'H' ? 'H' : 'B';
	},
	set naming(value: Naming) {
		set('setting:naming', value);
	},
	get leftHanded() {
		return entries['setting:leftHanded']?.v === true;
	},
	set leftHanded(value: boolean) {
		set('setting:leftHanded', value);
	},

	/** Logged sessions. A removed one has the value false. */
	sessions(instrument: Instrument) {
		const times = Object.entries(entries)
			.filter(([key, e]) => key.startsWith(`session:${instrument}:`) && e.v !== false)
			.map(([, e]) => Number(e.v));
		return {
			total: times.length,
			lastWeek: times.filter((t) => t > Date.now() - WEEK_MS).length
		};
	},
	logSession(instrument: Instrument) {
		const now = Date.now();
		const key = `session:${instrument}:${now}-${Math.random().toString(36).slice(2, 7)}`;
		set(key, now);
		return key;
	},
	removeSession(key: string) {
		set(key, false);
	}
};

if (typeof window !== 'undefined') {
	window.addEventListener('storage', (event) => {
		if (event.key === ENTRIES_KEY) store.receive(load<Entries>(ENTRIES_KEY, {}));
	});
}

export function setInstrument(instrument: Instrument) {
	prefs.instrument = instrument;
	savePrefs();
}

/** Adds or removes a chord on the practice screen, keeping the library's order. */
export function toggleChord(instrument: Instrument, name: string) {
	const current = prefs.selected[instrument];
	const next = current.includes(name) ? current.filter((c) => c !== name) : [...current, name];
	prefs.selected[instrument] = allChords[instrument]
		.map((c) => c.name)
		.filter((n) => next.includes(n));
	savePrefs();
}

export function practiseWeek(instrument: Instrument, week: Week) {
	prefs.selected[instrument] = [...week.chords];
	prefs.focus[instrument] = { title: `Week ${week.n}: ${week.title}`, strum: week.strum, tip: week.tip };
	prefs.bpm = week.bpm;
	prefs.beats = week.beats;
	savePrefs();
}
