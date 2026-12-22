/**
 * The practice timer in the header. Times are Date.now() values, so the time stays right
 * even when the phone throttles or reloads the app in the background.
 */
export interface Session {
	start: number;
	/** When it was paused, or null while it runs. */
	pausedAt: number | null;
	/** When the app was last seen open. */
	seen: number;
}

/** Away from the app for longer than this, the next visit starts a new session. */
export const IDLE_MS = 60 * 60 * 1000;

export const freshSession = (now: number): Session => ({ start: now, pausedAt: null, seen: now });

export const elapsed = (s: Session, now: number) => Math.max(0, (s.pausedAt ?? now) - s.start);

/** Pauses a running session, or resumes a paused one without counting the pause. */
export function togglePause(s: Session, now: number): Session {
	if (s.pausedAt === null) return { ...s, pausedAt: now };
	return { ...s, start: s.start + (now - s.pausedAt), pausedAt: null };
}

/** The saved session, or a new one if there is none or the app was away too long. */
export function revive(saved: Session | null, now: number): Session {
	if (!saved || now - saved.seen > IDLE_MS || saved.start > now) return freshSession(now);
	return { ...saved, seen: now };
}

/** 4:05, or 1:02:09 from an hour. */
export function formatElapsed(ms: number) {
	const total = Math.floor(ms / 1000);
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = String(total % 60).padStart(2, '0');
	return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
