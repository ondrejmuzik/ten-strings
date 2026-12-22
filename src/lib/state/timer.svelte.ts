import { freshSession, revive, togglePause, type Session } from './session.ts';

// Kept on this device only, so that a reload does not lose the time. Not synced, no history.
const KEY = 'strum.session';

export const timer = $state({ session: freshSession(Date.now()), now: Date.now() });

function load(): Session | null {
	try {
		const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		return typeof s?.start === 'number' && typeof s?.seen === 'number' ? s : null;
	} catch {
		return null;
	}
}

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(timer.session));
	} catch {
		// Storage blocked: the timer still works until the app reloads.
	}
}

export function pauseOrResume() {
	timer.session = togglePause(timer.session, Date.now());
	save();
}

export function resetSession() {
	timer.session = freshSession(Date.now());
	timer.now = timer.session.start;
	save();
}

export function initTimer() {
	let saved = 0;
	const arrive = () => {
		timer.now = Date.now();
		timer.session = revive(saved ? timer.session : load(), timer.now);
		saved = timer.now;
		save();
	};
	const tick = () => {
		timer.now = Date.now();
		if (document.visibilityState !== 'visible') return;
		timer.session.seen = timer.now;
		if (timer.now - saved > 10_000) {
			saved = timer.now;
			save();
		}
	};
	const onVisibility = () => {
		if (document.visibilityState === 'visible') arrive();
		else save();
	};

	arrive();
	const interval = setInterval(tick, 1000);
	document.addEventListener('visibilitychange', onVisibility);
	return () => {
		clearInterval(interval);
		document.removeEventListener('visibilitychange', onVisibility);
	};
}
