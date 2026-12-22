<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { elapsed, formatElapsed } from '../state/session.ts';
	import { store } from '../state/store.svelte.ts';
	import { pauseOrResume, resetSession, timer } from '../state/timer.svelte.ts';

	let ms = $derived(elapsed(timer.session, timer.now));
	let paused = $derived(timer.session.pausedAt !== null);
	let reached = $derived(store.goalMinutes > 0 && ms >= store.goalMinutes * 60_000);
	let text = $derived(formatElapsed(ms));
</script>

<!-- ↺ comes first, so the time stays in the corner when it appears. -->
<div class="timer">
	{#if paused}
		<button class="reset" onclick={resetSession} aria-label="Start a new session"><RotateCcw size={18} aria-hidden="true" /></button>
	{/if}
	<button
		class={['time', { paused, reached }]}
		onclick={pauseOrResume}
		aria-label="Practice time {text}{reached ? ', goal reached' : ''}. {paused ? 'Paused, tap to resume' : 'Tap to pause'}."
	>
		{#if reached}<Check size={16} strokeWidth={3} aria-hidden="true" />{/if}
		{text}
	</button>
</div>

<style>
	.timer {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
	.time {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		background: none;
		border-color: transparent;
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		padding-inline: 0.5rem;
	}
	.reached {
		color: var(--accent);
		font-weight: 700;
	}
	.paused {
		color: var(--muted);
		font-weight: 400;
	}
	.reset {
		display: grid;
		place-items: center;
		min-width: 2.75rem;
		padding: 0;
	}
</style>
