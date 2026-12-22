// Text in {braces} is a note or chord name that follows the B/H setting.
import type { Item, Plan, Song, Week } from './types.ts';

const items = (prefix: string, texts: string[]): Item[] =>
	texts.map((text, i) => ({ id: `${prefix}-${i + 1}`, text }));

function week(n: number, title: string, texts: string[], rest: Omit<Week, 'n' | 'id' | 'title' | 'items'>): Week {
	const id = `g-w${n}`;
	return { n, id, title, items: items(id, texts), ...rest };
}

const song = (id: string, title: string, from: number, chords: string, extra: Partial<Song> = {}): Song => ({
	id: `g-song-${id}`,
	title,
	chords,
	...extra,
	note: [`From week ${from}`, extra.note].filter(Boolean).join(' · ')
});

export const guitarPlan: Plan = {
	instrument: 'guitar',
	title: '12-week acoustic guitar plan',
	goal: 'By week 12 you strum and sing simple folk songs with eight open chords, and play a basic 12-bar rock’n’roll shuffle. 10–15 minutes on most days.',
	setup: {
		title: 'Before you start',
		items: items('g-setup', [
			'Fit light strings (.011 or .012 sets)',
			'If chords near the nut take real force, have a shop check the setup',
			'Get a tuner, two or three thin picks (0.5–0.7 mm) and a capo',
			'Keep the guitar on a stand in sight, away from radiators'
		])
	},
	phases: [
		{
			title: 'First chords, steady strumming',
			range: 'Weeks 1–4',
			description: 'Keep a beat while changing between five chords.',
			weeks: [
				week(1, 'Em and Am', ['Clean Em chord', 'Clean Am chord', 'One downstrum per bar, then four', 'Every string that should sound rings'], {
					chords: ['Em', 'Am'], bpm: 60, beats: 4, strum: 'One downstrum per bar, then four'
				}),
				week(2, 'E and the Am–E change', ['Clean E chord', 'Four downstrums at 60 bpm', '15 Am–E changes in a minute'], {
					chords: ['Am', 'E'], bpm: 60, beats: 4, strum: 'Four downstrums',
					tip: 'E is the Am shape moved one string towards the thick side, so move all three fingers together.'
				}),
				week(3, 'D and A', ['Clean D chord', 'Clean A chord', 'Four downstrums at 70 bpm', '20 D–A changes in a minute'], {
					chords: ['D', 'A'], bpm: 70, beats: 4, strum: 'Four downstrums',
					tip: 'Keep the strumming hand moving even when a chord is late.'
				}),
				week(4, 'A–D–E loop', ['Play A–D–E in a loop', 'Strum down, down-up, down, down-up', 'A two-chord song from start to end'], {
					chords: ['A', 'D', 'E'], bpm: 70, beats: 4, strum: '↓  ↓↑  ↓  ↓↑'
				})
			],
			songs: [
				song('tom-dooley', 'Tom Dooley', 4, 'D, A'),
				song('bad-moon', 'Bad Moon Rising (Creedence Clearwater Revival)', 4, 'A, E, D', { note: 'Sheets often show it as D, A, G' })
			]
		},
		{
			title: 'G, C and real songs',
			range: 'Weeks 5–8',
			description: 'Three more chords open up most campfire songs.',
			weeks: [
				week(5, 'G', ['Clean G chord', 'G–D and G–Em changes', 'Strum down, down, up, up, down, up, slowly', '15 G–D changes in a minute'], {
					chords: ['G', 'D', 'Em'], bpm: 60, beats: 4, strum: '↓  ↓  ↑  ↑  ↓  ↑'
				}),
				week(6, 'C', ['Clean C chord', 'C–Am and C–G changes', 'Same pattern at 70 bpm', '15 C–G changes in a minute'], {
					chords: ['C', 'Am', 'G'], bpm: 70, beats: 4, strum: '↓  ↓  ↑  ↑  ↓  ↑',
					tip: 'From C to Am, only the ring finger moves. Leave the other two where they are.'
				}),
				week(7, 'Dm and waltz time', ['Clean Dm chord', 'Dm–Am change', 'Waltz strum: down, down-up, down-up', 'A three-chord song without stopping'], {
					chords: ['Dm', 'Am'], bpm: 70, beats: 3, strum: '↓  ↓↑  ↓↑'
				}),
				week(8, 'Consolidate', ['Practise your weakest pattern', 'Three songs played through'], {
					chords: ['Em', 'Am', 'E', 'A', 'D', 'G', 'C', 'Dm'], bpm: 70, beats: 4
				})
			],
			songs: [
				song('ach-synku', 'Ach synku, synku', 5, 'G, D, C', { cz: true, note: 'In week 5 play it as D, A, G', url: 'https://pt.ultimate-guitar.com/tab/misc-traditional/ach-synku-synku-chords-4885928' }),
				song('jet-plane', 'Leaving on a Jet Plane (John Denver)', 6, 'G, C, D'),
				song('stand-by-me', 'Stand by Me (Ben E. King)', 6, 'G, Em, C, D'),
				song('tri-cunici', 'Tři čuníci (Jaromír Nohavica)', 7, 'C, Am, Dm, G', { cz: true, url: 'https://tabs.ultimate-guitar.com/tab/2265067' }),
				song('slavici', 'Slavíci z Madridu (Waldemar Matuška)', 7, 'Am, E, Dm', { cz: true }),
				song('batalion', 'Batalion (Spirituál kvintet)', 8, 'Am, C, G, Em', { cz: true, note: 'The sheet is in E minor', url: 'https://www.pixy.cz/downloads/zpevniky/ZPEVNIK_spiritual.pdf' })
			]
		},
		{
			title: 'Singing, bass notes, first rock’n’roll',
			range: 'Weeks 9–12',
			description: 'The chords stay the same; now they start to sound like music.',
			weeks: [
				week(9, 'Sing and strum', ['Sing over one downstrum per chord, then add the pattern back', 'Move the capo until the song suits your voice', 'One verse sung and strummed'], {
					chords: ['G', 'C', 'D', 'Em'], bpm: 70, beats: 4, strum: 'One downstrum per chord, then your pattern'
				}),
				week(10, 'Bass-strum', ['Pick the lowest note on beats 1 and 3, strum on 2 and 4', 'A whole folk song with bass-strum'], {
					chords: ['G', 'C', 'D'], bpm: 70, beats: 4, strum: 'Bass  ↓  Bass  ↓'
				}),
				week(11, 'Rock’n’roll shuffle', ['Shuffle on A', 'Shuffle on D', 'Shuffle on E', 'Four steady bars on each chord'], {
					chords: ['A', 'D', 'E'], bpm: 80, beats: 4, strum: 'Two downstrokes per position (see Guide)'
				}),
				week(12, 'Perform', ['Full 12-bar shuffle', 'Your three best songs', 'Play them for someone, or record them'], {
					chords: ['A', 'D', 'E'], bpm: 90, beats: 4, strum: '12-bar: AAAA DDAA EDAE'
				})
			],
			songs: [song('hound-dog', 'Hound Dog (Elvis Presley)', 11, 'A, D, E as a 12-bar')]
		}
	],
	next: {
		title: 'After week 12: the route into rock',
		items: items('g-next', [
			'Power chords: one movable shape, the core of rock rhythm',
			'Palm muting: rest the edge of the picking hand on the strings by the bridge',
			'F and {Bm}: start with the small four-string F, then the full barre',
			'A minor pentatonic scale: the first step to riffs and solos'
		])
	},
	guide: [
		{
			title: 'The daily session',
			paragraphs: [
				'Five short sessions a week beat one long one. Take two days off. Stop if you feel sharp pain; sore fingertips are normal and ease within a few weeks.',
				'Only 10 minutes? Skip clean notes and cut the song to 2. On a bad day, tune and do one minute of changes.'
			],
			table: {
				head: ['Min', 'What', 'How'],
				rows: [
					['1', 'Tune', 'Every time'],
					['2', 'Clean notes', 'Pick each string of one chord and fix any buzz'],
					['4', 'Chord changes', 'Two chords, 60 seconds, count the clean changes; rest and repeat'],
					['3', 'Strumming', 'This week’s pattern, with a metronome'],
					['5', 'Song', 'Play something real, even slowly']
				]
			}
		},
		{
			title: 'Tuning and posture',
			paragraphs: [
				'Tune before every session. From thickest to thinnest the strings are E A D G {B} E.',
				'Sit upright with the waist of the guitar on your right thigh. Keep the left thumb behind the neck, press just behind the fret, and use only as much force as a clean note needs.',
				'The one-minute change is your progress meter. Aim for 30 clean changes a minute.'
			]
		},
		{
			title: 'The shuffle',
			paragraphs: ['Play two strings only, with downstrokes, two strums per position.'],
			bullets: [
				'On A: open A string plus the D string at fret 2 (index finger).',
				'Add the ring finger at fret 4 of the D string, then lift it. Keep alternating.',
				'On D: the same movement one string thinner (open D, G string at frets 2 and 4).',
				'On E: the same movement one string thicker than A (open low E, A string at frets 2 and 4).'
			],
			table: {
				head: ['Bars', 'Chords'],
				rows: [
					['1–4', 'A A A A'],
					['5–8', 'D D A A'],
					['9–12', 'E D A E (end on A the last time)']
				]
			}
		},
		{
			title: 'When something goes wrong',
			table: {
				head: ['Problem', 'Try first'],
				rows: [
					['A string buzzes', 'Move the finger closer to the fret, not harder'],
					['A string is dead', 'Another finger is touching it; bend the knuckles more'],
					['Changes are slow', 'Practise without strumming; find a finger that can stay put'],
					['Wrist or thumb hurts', 'Stop, lower the shoulder, loosen the thumb. If it keeps hurting, see a doctor'],
					['You fall behind', 'Repeat the week; the order matters, the dates don’t']
				]
			},
			paragraphs: ['One or two lessons around weeks 2 and 6 are worth the money. A teacher sees posture problems you can’t feel.']
		},
		{
			title: 'About the songs',
			paragraphs: [
				'Pick one song per week and keep the old ones in rotation. The linked sheets were checked on 21 December 2026; the other chords are the usual simple versions, so compare them with a chord sheet first.',
				'Where a sheet says G7 or D7, plain G or D works.'
			]
		}
	]
};
