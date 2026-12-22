import { describe, expect, it } from 'vitest';
import { chords, openStrings } from './data/chords.ts';
import { guitarPlan } from './data/guitar.ts';
import { imported } from './data/imported.ts';
import { formatText, noteName } from './data/naming.ts';
import { ukulelePlan } from './data/ukulele.ts';
import { merge, newer } from './state/merge.ts';
import { nextChord } from './state/drill.ts';
import { elapsed, formatElapsed, freshSession, IDLE_MS, revive, togglePause } from './state/session.ts';

const plans = [guitarPlan, ukulelePlan];
const ids = plans.flatMap((plan) => [
	...(plan.setup?.items ?? []),
	...plan.phases.flatMap((p) => [...p.weeks.flatMap((w) => w.items), ...p.songs]),
	...(plan.next?.items ?? [])
]).map((x) => x.id);

describe('plans', () => {
	it('has 12 weeks per instrument and unique ids', () => {
		for (const plan of plans) expect(plan.phases.flatMap((p) => p.weeks).map((w) => w.n)).toEqual([...Array(12)].map((_, i) => i + 1));
		expect(new Set(ids).size).toBe(ids.length);
	});
	it('only asks for chords the library has', () => {
		for (const plan of plans) {
			const known = chords[plan.instrument].map((c) => c.name);
			for (const week of plan.phases.flatMap((p) => p.weeks)) expect(known).toEqual(expect.arrayContaining(week.chords));
		}
	});
	it('imports only ids that exist', () => {
		for (const key of Object.keys(imported).filter((k) => k.startsWith('done:'))) expect(ids).toContain(key.slice(5));
	});
});

/** Pitch classes each chord has to contain, with C = 0. */
const NOTES = 'C C# D Eb E F F# G Ab A Bb B'.split(' ');
function tones(name: string): number[] {
	const [, root, quality] = /^([A-G]b?)(m7|m|7|5)?/.exec(name)!;
	const steps = { m: [0, 3, 7], '7': [0, 4, 7, 10], '5': [0, 7] }[quality as 'm' | '7' | '5'] ?? [0, 4, 7];
	return steps.map((s) => (NOTES.indexOf(root) + s) % 12);
}

describe('chord shapes', () => {
	for (const instrument of ['guitar', 'ukulele'] as const) {
		for (const chord of chords[instrument]) {
			it(`${instrument} ${chord.name} sounds the right notes`, () => {
				const open = openStrings[instrument];
				expect(chord.frets).toHaveLength(open.length);
				expect(chord.fingers).toHaveLength(open.length);
				const played = chord.frets.flatMap((fret, i) => (fret < 0 ? [] : [(NOTES.indexOf(open[i]) + fret) % 12]));
				// The common open C7 leaves out the fifth (G).
				const optional = chord.name === 'C7' && instrument === 'guitar' ? [7] : [];
				expect(new Set([...played, ...optional])).toEqual(new Set(tones(chord.name)));
				chord.frets.forEach((fret, i) => expect(chord.fingers[i] > 0).toBe(fret > 0));
			});
		}
	}
});

describe('note names', () => {
	it('switches between B and H notation', () => {
		expect(['B', 'Bm', 'B7', 'Bb', 'C'].map((n) => noteName(n, 'H'))).toEqual(['H', 'Hm', 'H7', 'B', 'C']);
		expect(formatText('F and {Bm}, Bad', 'H')).toBe('F and Hm, Bad');
	});
});

describe('sync merge', () => {
	const old = { a: { v: true, at: 1 }, b: { v: true, at: 5 } };
	const remote = { a: { v: false, at: 2 }, c: { v: true, at: 3 } };
	it('keeps the newest change of each key', () => {
		expect(merge(old, remote)).toEqual({ a: remote.a, b: old.b, c: remote.c });
	});
	it('finds what the server lacks', () => {
		expect(newer(merge(old, remote), remote)).toEqual({ b: old.b });
	});
});

describe('session timer', () => {
	const t0 = 1_000_000;
	it('formats minutes, and hours from an hour', () => {
		expect(formatElapsed(0)).toBe('0:00');
		expect(formatElapsed(245_999)).toBe('4:05');
		expect(formatElapsed(3_729_000)).toBe('1:02:09');
	});
	it('does not count paused time', () => {
		let s = freshSession(t0);
		s = togglePause(s, t0 + 60_000);
		expect(elapsed(s, t0 + 600_000)).toBe(60_000);
		s = togglePause(s, t0 + 600_000);
		expect(elapsed(s, t0 + 630_000)).toBe(90_000);
	});
	it('keeps a recent session and starts a new one after an hour away', () => {
		const s = freshSession(t0);
		expect(revive(s, t0 + IDLE_MS).start).toBe(t0);
		expect(revive(s, t0 + IDLE_MS + 1).start).toBe(t0 + IDLE_MS + 1);
		expect(revive(null, t0).start).toBe(t0);
	});
});

describe('changes drill', () => {
	const pool = ['A', 'D', 'E'];
	it('loops through the chords in order', () => {
		expect(nextChord(pool, undefined, 'order')).toBe('A');
		expect(nextChord(pool, 'D', 'order')).toBe('E');
		expect(nextChord(pool, 'E', 'order')).toBe('A');
	});
	it('never repeats a chord when shuffled', () => {
		let prev: string | undefined;
		for (let i = 0; i < 200; i++) {
			const next = nextChord(pool, prev, 'shuffle');
			expect(pool).toContain(next);
			expect(next).not.toBe(prev);
			prev = next;
		}
		expect(nextChord(['Am', 'E'], 'Am', 'shuffle')).toBe('E');
	});
});
