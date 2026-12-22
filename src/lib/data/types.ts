export type Instrument = 'guitar' | 'ukulele';

export interface Item {
	/** Stable id: progress is stored under it, so never reuse or rename one. */
	id: string;
	text: string;
}

export interface Week {
	n: number;
	id: string;
	title: string;
	items: Item[];
	/** Chords loaded by "Practise this week". */
	chords: string[];
	bpm: number;
	beats: 2 | 3 | 4;
	strum?: string;
	tip?: string;
}

export interface Song {
	id: string;
	title: string;
	chords?: string;
	note?: string;
	url?: string;
	cz?: boolean;
}

export interface Phase {
	title: string;
	range: string;
	description: string;
	weeks: Week[];
	songs: Song[];
}

export interface GuideSection {
	title: string;
	paragraphs?: string[];
	bullets?: string[];
	table?: { head: string[]; rows: string[][] };
}

export interface Plan {
	instrument: Instrument;
	title: string;
	goal: string;
	setup?: { title: string; items: Item[] };
	phases: Phase[];
	next?: { title: string; items: Item[] };
	guide: GuideSection[];
}
