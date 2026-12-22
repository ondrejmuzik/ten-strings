<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { prefs, savePrefs, store } from '#lib/state/store.svelte.ts';
	import { signIn, signOut, sync } from '#lib/state/sync.svelte.ts';
	import { updateWakeLock, wake, type WakeStatus } from '#lib/state/wakelock.svelte.ts';

	const goals = [0, 10, 15, 20, 30, 45, 60];

	const wakeText: Record<WakeStatus, string> = {
		on: 'Active: the screen will stay on while the app is visible.',
		off: 'Not active.',
		unsupported: 'This browser cannot keep the screen on (it also needs HTTPS).',
		refused: 'The device refused. Check battery saver, then tap anywhere to retry.'
	};
</script>

<div>
	<h1>Settings</h1>

	<div class="card">
		<label>
			<span>Keep the screen on</span>
			<input
				type="checkbox"
				checked={prefs.keepAwake}
				onchange={(e) => {
					prefs.keepAwake = e.currentTarget.checked;
					savePrefs();
					updateWakeLock();
				}}
			/>
		</label>
		<p class="muted">{wakeText[wake.status]}</p>
	</div>

	<div class="card">
		<div class="row">
			<span>Note names</span>
			<div class="segmented" role="group" aria-label="Note names">
				<button aria-pressed={store.naming === 'B'} onclick={() => (store.naming = 'B')}>B</button>
				<button aria-pressed={store.naming === 'H'} onclick={() => (store.naming = 'H')}>H</button>
			</div>
		</div>
		<label>
			<span>Left-handed chord diagrams</span>
			<input type="checkbox" checked={store.leftHanded} onchange={(e) => (store.leftHanded = e.currentTarget.checked)} />
		</label>
	</div>

	<div class="card">
		<label>
			<span>Practice goal</span>
			<select value={store.goalMinutes} onchange={(e) => (store.goalMinutes = Number(e.currentTarget.value))}>
				{#each goals as minutes (minutes)}
					<option value={minutes}>{minutes ? `${minutes} min` : 'Off'}</option>
				{/each}
			</select>
		</label>
		<p class="muted">
			The timer in the header shows how long this session has run. It is highlighted with a <Check size={14} strokeWidth={3} aria-label="tick" /> once you reach the goal.
			Tap it to pause; while paused, <RotateCcw size={14} aria-label="the reset button" /> starts a new session. After an hour away from the app, a new session starts by itself.
		</p>
	</div>

	<div class="card">
		<h2>Sync</h2>
		{#if !sync.configured}
			<p class="muted">Not set up yet. Progress is saved on this device only.</p>
		{:else if sync.email}
			<p>Signed in as {sync.email}.</p>
			<button onclick={signOut}>Sign out</button>
		{:else}
			<p class="muted">Sign in to share progress between your devices.</p>
			<button class="primary" onclick={signIn}>Sign in with Google</button>
		{/if}
		{#if sync.error}<p role="alert">{sync.error}</p>{/if}
	</div>
</div>

<style>
	label,
	.row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 0.6rem 0;
	}
	input {
		width: 1.5rem;
		height: 1.5rem;
		accent-color: var(--accent);
	}
	select {
		font: inherit;
		font-size: max(1rem, 16px);
		color: var(--text);
		background: var(--card);
		border: 1px solid var(--line);
		border-radius: 0.6rem;
		min-height: 2.75rem;
		padding: 0 0.6rem;
	}
	h2 {
		margin-top: 0.75rem;
	}
</style>
