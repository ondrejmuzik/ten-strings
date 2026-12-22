import { prefs } from './store.svelte.ts';

export type WakeStatus = 'on' | 'off' | 'unsupported' | 'refused';

export const wake = $state({ status: 'off' as WakeStatus });

let lock: WakeLockSentinel | null = null;
let pending = false;

/** Takes or releases the screen lock to match the setting. Safe to call at any time. */
export async function updateWakeLock() {
	if (!('wakeLock' in navigator)) {
		wake.status = 'unsupported';
		return;
	}
	if (!prefs.keepAwake) {
		await lock?.release();
		lock = null;
		wake.status = 'off';
		return;
	}
	// The browser only grants the lock to a visible page.
	if (lock || pending || document.visibilityState !== 'visible') return;
	pending = true;
	try {
		const next = await navigator.wakeLock.request('screen');
		next.addEventListener('release', () => {
			if (lock !== next) return;
			lock = null;
			wake.status = 'off';
		});
		lock = next;
		wake.status = 'on';
		if (!prefs.keepAwake) await updateWakeLock();
	} catch {
		wake.status = 'refused';
	} finally {
		pending = false;
	}
}

/** The browser drops the lock whenever the page is hidden, so take it again on return. */
export function initWakeLock() {
	const retry = () => void updateWakeLock();
	document.addEventListener('visibilitychange', retry);
	// Some browsers only grant it after the user has touched the page.
	document.addEventListener('pointerup', retry);
	retry();
	return () => {
		document.removeEventListener('visibilitychange', retry);
		document.removeEventListener('pointerup', retry);
	};
}
