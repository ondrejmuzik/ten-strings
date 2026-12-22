import { prefs, savePrefs } from './store.svelte.ts';

export const MIN_BPM = 30;
export const MAX_BPM = 240;

export const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));

/** Tempo from the times (ms) of recent taps, or null until there are two close enough. */
export function tapTempo(taps: number[]): number | null {
	const recent = [taps.at(-1)!];
	for (let i = taps.length - 2; i >= 0 && recent.length < 5; i--) {
		if (recent[0] - taps[i] > 2000) break;
		recent.unshift(taps[i]);
	}
	if (recent.length < 2) return null;
	return clampBpm(60000 / ((recent.at(-1)! - recent[0]) / (recent.length - 1)));
}

/** `beat` is the beat sounding now and `bar` counts bars from 0 at the start; both are -1 when stopped. */
export const metronome = $state({ running: false, beat: -1, bar: -1 });

let context: AudioContext | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let frame = 0;
let nextTime = 0;
let nextBeat = 0;
let nextBar = 0;
let queue: { time: number; beat: number; bar: number; node: OscillatorNode }[] = [];
let taps: number[] = [];

function click(time: number, strong: boolean) {
	const node = context!.createOscillator();
	const gain = context!.createGain();
	node.frequency.value = strong ? 1600 : 1000;
	gain.gain.setValueAtTime(0.0001, time);
	gain.gain.exponentialRampToValueAtTime(strong ? 1 : 0.7, time + 0.002);
	gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
	node.connect(gain).connect(context!.destination);
	node.start(time);
	node.stop(time + 0.06);
	return node;
}

/** Books clicks slightly ahead on the audio clock, which stays steady when the page is busy. */
function schedule() {
	// A hidden page's timers run about once a second, so book further ahead there.
	const ahead = document.hidden ? 1.5 : 0.12;
	while (nextTime < context!.currentTime + ahead) {
		const beat = nextBeat % prefs.beats;
		if (beat === 0 && nextBeat > 0) nextBar++;
		queue.push({ time: nextTime, beat, bar: nextBar, node: click(nextTime, beat === 0 && prefs.accent) });
		nextTime += 60 / prefs.bpm;
		nextBeat = beat + 1;
	}
}

function draw() {
	while (queue.length > 1 && queue[1].time <= context!.currentTime) queue.shift();
	if (queue.length && queue[0].time <= context!.currentTime) {
		metronome.beat = queue[0].beat;
		metronome.bar = queue[0].bar;
	}
	frame = requestAnimationFrame(draw);
}

export async function start() {
	if (metronome.running) return;
	metronome.running = true;
	// iOS: play even when the silent switch is on.
	const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
	if (session) session.type = 'playback';
	context ??= new AudioContext();
	await context.resume();
	if (!metronome.running) return;
	nextTime = context.currentTime + 0.05;
	nextBeat = 0;
	nextBar = 0;
	schedule();
	timer = setInterval(schedule, 25);
	frame = requestAnimationFrame(draw);
}

export function stop() {
	metronome.running = false;
	metronome.beat = -1;
	metronome.bar = -1;
	clearInterval(timer);
	cancelAnimationFrame(frame);
	for (const { node, time } of queue) if (context && time > context.currentTime) node.stop(0);
	queue = [];
}

export function toggle() {
	if (metronome.running) stop();
	else start();
}

export function setBpm(bpm: number) {
	if (!Number.isFinite(bpm)) return;
	prefs.bpm = clampBpm(bpm);
	savePrefs();
}

export function tap() {
	taps = [...taps.slice(-4), performance.now()];
	const bpm = tapTempo(taps);
	if (bpm) setBpm(bpm);
}
