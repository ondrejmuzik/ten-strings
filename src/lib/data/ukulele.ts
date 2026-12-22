// Text in {braces} is a note or chord name that follows the B/H setting.
import type { Item, Plan, Song, Week } from './types.ts';

function week(n: number, title: string, texts: string[], rest: Omit<Week, 'n' | 'id' | 'title' | 'items'>): Week {
	const id = `u-w${n}`;
	const items: Item[] = texts.map((text, i) => ({ id: `${id}-${i + 1}`, text }));
	return { n, id, title, items, ...rest };
}

const song = (id: string, title: string, chords?: string): Song => ({
	id: `u-song-${id}`,
	title,
	chords,
	cz: !chords
});

export const ukulelePlan: Plan = {
	instrument: 'ukulele',
	title: 'Ukulele plan',
	goal: 'From tuning the four strings to a three-song set you can play from memory. 12 weeks, 3–4 sessions a week, 15–30 minutes.',
	phases: [
		{
			title: 'Foundations',
			range: 'Weeks 1–3',
			description: 'Hold it, tune it, make clean chords, keep a steady beat.',
			weeks: [
				week(1, 'Tune, hold, first chords', [
					'Tune each string with a clip-on tuner (G–C–E–A)',
					'Hold the ukulele and set up your fretting hand',
					'Steady down-strums, four beats per bar',
					'Clean C chord (one finger)',
					'Clean Am chord',
					'Switch C ↔ Am ten times in a row without a stop',
					'Record a 30-second clip to compare with week 12'
				], { chords: ['C', 'Am'], bpm: 60, beats: 4, strum: '↓  ↓  ↓  ↓' }),
				week(2, 'Add F and G7', [
					'Clean F chord',
					'Clean G7 chord',
					'Play C–Am–F–G7 slowly, one chord per bar',
					'Change chords on the beat without pausing'
				], { chords: ['C', 'Am', 'F', 'G7'], bpm: 60, beats: 4, strum: '↓  ↓  ↓  ↓' }),
				week(3, 'Metronome and first songs', [
					'Down-strums with a metronome at 60 bpm',
					'Same progression at 70 bpm',
					'Play your first song from start to finish'
				], { chords: ['C', 'Am', 'F', 'G7'], bpm: 70, beats: 4, strum: '↓  ↓  ↓  ↓' })
			],
			songs: [
				song('happy-birthday', 'Happy Birthday', 'C F G7'),
				song('sunshine', 'You Are My Sunshine', 'C F G7'),
				song('lean-on-me', 'Lean on Me', 'C F G7'),
				song('skakal-pes', 'Skákal pes přes oves'),
				song('pec', 'Pec nám spadla')
			]
		},
		{
			title: 'Rhythm',
			range: 'Weeks 4–6',
			description: 'Down-up strumming, more chords, and singing over the top.',
			weeks: [
				week(4, 'Down-up strumming', [
					'Learn the pattern D DU UDU on a muted hand',
					'Play the pattern on C',
					'Clean Dm chord',
					'Clean Em chord'
				], { chords: ['C', 'Dm', 'Em'], bpm: 70, beats: 4, strum: '↓  ↓↑  ↑↓↑' }),
				{
					...week(5, 'Faster changes, new chords', [
						'Clean A chord',
						'Clean D chord',
						'Clean E7 chord',
						'Play C–G–Am–F at 80 bpm'
					], { chords: ['C', 'G', 'Am', 'F', 'A', 'D', 'E7'], bpm: 80, beats: 4, strum: '↓  ↓↑  ↑↓↑' }),
					// G is listed first but has its own id, so the ids of the other items stay put.
					items: [
						{ id: 'u-w5-g', text: 'Clean G chord' },
						{ id: 'u-w5-1', text: 'Clean A chord' },
						{ id: 'u-w5-2', text: 'Clean D chord' },
						{ id: 'u-w5-3', text: 'Clean E7 chord' },
						{ id: 'u-w5-4', text: 'Play C–G–Am–F at 80 bpm' }
					]
				},
				week(6, 'Muting, dynamics, a full song', [
					'Add a muted chuck to the strum',
					'Play the same bar soft, then loud',
					'Learn a song with four or more chords',
					'Sing along while strumming'
				], { chords: ['C', 'Am', 'F', 'G'], bpm: 80, beats: 4, strum: '↓  ↓↑  ↑↓↑' })
			],
			songs: [
				song('stand-by-me', 'Stand By Me', 'C Am F G7'),
				song('im-yours', 'I’m Yours', 'C G Am F'),
				song('aint-no-sunshine', 'Ain’t No Sunshine', 'Am Em G Dm'),
				song('tece-voda', 'Teče voda, teče'),
				song('ach-synku', 'Ach synku, synku')
			]
		},
		{
			title: 'Expansion',
			range: 'Weeks 7–9',
			description: 'More keys, first fingerpicking, and mixing the two.',
			weeks: [
				week(7, 'More chords, other keys', [
					'Play C–G–Am–F in two other keys',
					'Clean {Bb} chord',
					'Clean Gm chord',
					'Try {Bm}'
				], { chords: ['Bb', 'Gm', 'Bm'], bpm: 70, beats: 4 }),
				week(8, 'Fingerpicking basics', [
					'Thumb and fingers on the four strings (P-I-M-A) on open strings',
					'Picking pattern over C',
					'Picking pattern over Am',
					'Picking pattern over C–Am–F–G7'
				], { chords: ['C', 'Am', 'F', 'G7'], bpm: 60, beats: 4, strum: 'P  I  M  A' }),
				week(9, 'Combine strum and pick', [
					'Play a song that uses both strumming and picking',
					'Play a pentatonic scale on one string'
				], { chords: ['C', 'Am', 'F', 'G'], bpm: 70, beats: 4 })
			],
			songs: [
				song('hallelujah', 'Hallelujah', 'C Am F G E7'),
				song('cant-help', 'Can’t Help Falling in Love', 'C Em Am F G'),
				song('country-roads', 'Country Roads', 'C Am G F'),
				song('okolicenka', 'Okolo Okoličenka'),
				song('ovcaci', 'Ovčáci čtveráci')
			]
		},
		{
			title: 'Musicality',
			range: 'Weeks 10–12',
			description: 'Read charts, add small melodic touches, and build a set.',
			weeks: [
				week(10, 'Charts and play-along', [
					'Read a chord chart without help',
					'Read a simple tab',
					'Play along with a recording of a song'
				], { chords: ['C', 'Am', 'F', 'G'], bpm: 80, beats: 4 }),
				week(11, 'Melodic touches', [
					'Hammer-on and pull-off on one string',
					'Play a short chord-melody phrase',
					'Add one embellishment to a chord progression'
				], { chords: ['C', 'Am', 'F', 'G'], bpm: 70, beats: 4 }),
				{
					...week(12, 'Your repertoire', [], { chords: ['A', 'D', 'E'], bpm: 80, beats: 4 }),
					items: [
						{ id: 'u-w12-e', text: 'Clean E chord (for Three Little Birds)' },
						{ id: 'u-w12-1', text: 'Choose your three songs' },
						{ id: 'u-w12-2', text: 'Polish each song to play it through without stopping' },
						{ id: 'u-w12-3', text: 'Record yourself' },
						{ id: 'u-w12-4', text: 'Compare the recording with your week 1 clip' }
					]
				}
			],
			songs: [
				song('three-little-birds', 'Three Little Birds', 'A D E'),
				song('rainbow', 'Over the Rainbow', 'C Em Am F G'),
				{ id: 'u-song-czech-folk', title: 'A Czech folk song you already love', cz: true },
				{ id: 'u-song-own', title: 'One song of your own choice' }
			]
		}
	],
	guide: [
		{
			title: 'Every session',
			table: {
				head: ['Time', 'What', 'How'],
				rows: [
					['2 min', 'Tune & warm up', 'G–C–E–A, loose wrist'],
					['5 min', 'Technique drill', 'This week’s strum or pick'],
					['5 min', 'Chord changes', 'Slow and clean'],
					['Rest', 'Song or new material', 'Play it through']
				]
			}
		},
		{
			title: 'Practice habits',
			bullets: [
				'Short and frequent beats long and rare. On off days, ten minutes still counts.',
				'Spend most of the time on the one thing that is currently hard.',
				'Slow down until the changes are clean, then speed up.',
				'Keep a short log: what you played and at what tempo.'
			]
		},
		{
			title: 'Tuning and songs',
			paragraphs: [
				'Standard tuning G–C–E–A (re-entrant), soprano or concert ukulele.',
				'Song suggestions are starting points, so swap in your own favourites. Czech songs have no chords listed because arrangements differ: search the title plus “akordy” or “ukulele”.'
			]
		}
	]
};
