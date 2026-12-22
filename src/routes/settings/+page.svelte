<script lang="ts">
	import { prefs, savePrefs, store } from '#lib/state/store.svelte.ts';
	import { signIn, signOut, sync } from '#lib/state/sync.svelte.ts';
	import { updateWakeLock, wake, type WakeStatus } from '#lib/state/wakelock.svelte.ts';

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
	h2 {
		margin-top: 0.75rem;
	}
</style>
