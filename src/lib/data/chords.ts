import type { Instrument } from './types.ts';

export interface Chord {
	name: string;
	/** One entry per string, from the thickest (ukulele: G) to the thinnest. -1 = not played. */
	frets: number[];
	/** Finger per string: 1 index … 4 little, 0 none. */
	fingers: number[];
}

/** "x02210" + "002310" -> Chord. "x" marks a muted string. */
const chord = (name: string, frets: string, fingers: string): Chord => ({
	name,
	frets: [...frets].map((c) => (c === 'x' ? -1 : Number(c))),
	fingers: [...fingers].map((c) => (c === 'x' ? 0 : Number(c)))
});

export const chords: Record<Instrument, Chord[]> = {
	guitar: [
		chord('C', 'x32010', 'x32010'),
		chord('C7', 'x32310', 'x32410'),
		chord('D', 'xx0232', 'xx0132'),
		chord('Dm', 'xx0231', 'xx0231'),
		chord('D7', 'xx0212', 'xx0213'),
		chord('E', '022100', '023100'),
		chord('Em', '022000', '023000'),
		chord('E7', '020100', '020100'),
		chord('F', 'xx3211', 'xx3211'),
		chord('F (barre)', '133211', '134211'),
		chord('G', '320003', '210003'),
		chord('G7', '320001', '320001'),
		chord('A', 'x02220', 'x01230'),
		chord('Am', 'x02210', 'x02310'),
		chord('A7', 'x02020', 'x02030'),
		chord('Bm', 'x24432', 'x13421'),
		chord('B7', 'x21202', 'x21304'),
		chord('E5', '022xxx', '012xxx'),
		chord('A5', 'x022xx', 'x012xx'),
		chord('D5', 'xx023x', 'xx013x')
	],
	ukulele: [
		chord('C', '0003', '0003'),
		chord('C7', '0001', '0001'),
		chord('D', '2220', '1230'),
		chord('Dm', '2210', '2310'),
		chord('D7', '2223', '1112'),
		chord('E', '4442', '2341'),
		chord('Em', '0432', '0321'),
		chord('E7', '1202', '1203'),
		chord('F', '2010', '2010'),
		chord('G', '0232', '0132'),
		chord('Gm', '0231', '0231'),
		chord('G7', '0212', '0213'),
		chord('A', '2100', '2100'),
		chord('Am', '2000', '2000'),
		chord('A7', '0100', '0100'),
		chord('Bb', '3211', '3211'),
		chord('Bm', '4222', '3111'),
		chord('B7', '2322', '1211')
	]
};

export const openStrings: Record<Instrument, string[]> = {
	guitar: ['E', 'A', 'D', 'G', 'B', 'E'],
	ukulele: ['G', 'C', 'E', 'A']
};
