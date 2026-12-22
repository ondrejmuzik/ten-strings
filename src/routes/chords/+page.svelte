<script lang="ts">
	import ChordDiagram from '#lib/components/ChordDiagram.svelte';
	import { chords, openStrings } from '#lib/data/chords.ts';
	import { noteName } from '#lib/data/naming.ts';
	import { prefs, store, toggleChord } from '#lib/state/store.svelte.ts';

	let strings = $derived(openStrings[prefs.instrument].map((n) => noteName(n, store.naming)));
</script>

<div>
	<h1>{prefs.instrument === 'guitar' ? 'Guitar' : 'Ukulele'} chords</h1>
	<p class="muted">
		Tap a chord to add it to practice. Strings, {store.leftHanded ? 'mirrored for left hand' : 'left to right'}:
		{(store.leftHanded ? [...strings].reverse() : strings).join(' ')}. Numbers are fingers.
	</p>
	<ul>
		{#each chords[prefs.instrument] as chord (chord.name)}
			<li>
				<button
					aria-pressed={prefs.selected[prefs.instrument].includes(chord.name)}
					onclick={() => toggleChord(prefs.instrument, chord.name)}
				>
					<ChordDiagram {chord} />
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
		gap: 0.5rem;
	}
	button {
		width: 100%;
		height: 11rem;
		padding: 0.4rem;
	}
	/* A border instead of a filled button, so the diagram stays readable. */
	button[aria-pressed='true'] {
		background: color-mix(in srgb, var(--accent) 12%, var(--card));
		border: 2px solid var(--accent);
		color: var(--text);
	}
</style>
