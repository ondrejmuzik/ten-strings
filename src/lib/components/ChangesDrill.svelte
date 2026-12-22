<script lang="ts">
	import { untrack } from 'svelte';
	import type { Chord } from '../data/chords.ts';
	import { noteName } from '../data/naming.ts';
	import { nextChord } from '../state/drill.ts';
	import { metronome } from '../state/metronome.svelte.ts';
	import { prefs, savePrefs, store } from '../state/store.svelte.ts';
	import ChordDiagram from './ChordDiagram.svelte';
	import CaseSensitive from '@lucide/svelte/icons/case-sensitive';
	import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
	import Repeat from '@lucide/svelte/icons/repeat';
	import Shuffle from '@lucide/svelte/icons/shuffle';

	/** At least two chords. */
	let { chords }: { chords: Chord[] } = $props();

	let pool = $derived(chords.map((c) => c.name));
	let key = $derived(`${pool.join('|')}/${prefs.drillOrder}`);

	/**
	 * seq[0] is the first chord, shown as "next" during the empty first bar.
	 * Bar n (from 1) plays seq[n - 1] and previews seq[n].
	 */
	let seq = $state<string[]>([]);
	let bar = $derived(metronome.running ? metronome.bar : -1);
	let current = $derived(bar >= 1 ? seq[bar - 1] : undefined);
	let next = $derived(seq[Math.max(bar, 0)]);

	function fill(upTo: number) {
		while (seq.length <= upTo) seq.push(nextChord(pool, seq.at(-1), prefs.drillOrder));
	}

	// A new sequence when stopped, or when the chords or the order change.
	let lastKey = '';
	$effect(() => {
		const k = key;
		const running = metronome.running;
		untrack(() => {
			if (running && k === lastKey) return;
			lastKey = k;
			seq = [];
			fill(Math.max(metronome.bar, 0));
		});
	});

	$effect(() => {
		const n = Math.max(bar, 0);
		untrack(() => fill(n));
	});

	const byName = (name: string | undefined) => chords.find((c) => c.name === name);
	const label = (name: string | undefined) => (name ? noteName(name, store.naming) : '');

	const orders = [
		['shuffle', 'Shuffle', Shuffle],
		['order', 'In order', Repeat]
	] as const;
	const shows = [
		['diagram', 'Chord diagrams', Grid3x3],
		['name', 'Chord names only', CaseSensitive]
	] as const;

	function choose<K extends 'drillOrder' | 'drillShow'>(field: K, value: (typeof prefs)[K]) {
		prefs[field] = value;
		savePrefs();
	}
</script>

<div class="drill">
	<!-- Three columns keep the current chord centred, with the next one on the right. -->
	<div class="stage">
		<div class="current">
			{#if current && byName(current)}
				{#if prefs.drillShow === 'diagram'}
					<ChordDiagram chord={byName(current)!} big />
				{:else}
					<span class="name">{label(current)}</span>
				{/if}
			{:else if !metronome.running}
				<p class="muted">Press Start.</p>
			{/if}
		</div>
		<div class="next">
			<small>Next</small>
			{#if next && byName(next)}
				{#if prefs.drillShow === 'diagram'}
					<ChordDiagram chord={byName(next)!} />
				{:else}
					<span class="name small">{label(next)}</span>
				{/if}
			{/if}
		</div>
	</div>

	<div class="options">
		<div class="pair" role="group" aria-label="Order">
			{#each orders as [value, label, Icon] (value)}
				<button aria-pressed={prefs.drillOrder === value} onclick={() => choose('drillOrder', value)} aria-label={label} title={label}
					><Icon size={20} /></button
				>
			{/each}
		</div>
		<div class="pair" role="group" aria-label="Show">
			{#each shows as [value, label, Icon] (value)}
				<button aria-pressed={prefs.drillShow === value} onclick={() => choose('drillShow', value)} aria-label={label} title={label}
					><Icon size={20} /></button
				>
			{/each}
		</div>
	</div>
</div>

<style>
	.drill {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		flex: 1;
		min-height: 0;
	}
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr);
		gap: 0.5rem;
		flex: 1;
		min-height: 9rem;
	}
	.current,
	.next {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 0;
		text-align: center;
	}
	.current {
		grid-column: 2;
	}
	/* Diagrams take only the height they need, so the name sits right above the
	   drawing and the whole chord is centred; on short screens they still shrink. */
	.stage :global(figure) {
		height: auto;
		max-height: 100%;
		gap: 0.15rem;
	}
	.stage :global(svg) {
		flex: 0 1 auto;
		height: auto;
	}
	/* The drawing keeps room above the nut for the × and ○ marks: pull it up under the name. */
	.current :global(figcaption) {
		line-height: 1;
	}
	.current :global(svg) {
		margin-top: -0.5rem;
	}
	.next {
		gap: 0.1rem;
	}
	.next small {
		color: var(--muted);
		line-height: 1;
	}
	.next :global(svg) {
		max-width: 90px;
	}
	.name {
		font-size: clamp(4rem, 22vw, 8rem);
		font-weight: 700;
		line-height: 1;
	}
	.name.small {
		font-size: clamp(1.5rem, 7vw, 2.25rem);
	}
	/* Settings of the drill: small outlined icon pairs, so they read as options, not main controls. */
	.options {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.options button {
		display: grid;
		place-items: center;
		width: 2.5rem;
		min-height: 2.5rem;
		padding: 0;
		background: none;
		color: var(--muted);
	}
	.options button[aria-pressed='true'] {
		color: var(--accent);
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 10%, transparent);
		/* Drawn above its neighbour, so its whole accent border shows where they overlap. */
		position: relative;
	}
	.pair {
		display: inline-flex;
	}
	.pair button {
		border-radius: 0;
	}
	.pair button:first-child {
		border-radius: 0.6rem 0 0 0.6rem;
	}
	.pair button:last-child {
		border-radius: 0 0.6rem 0.6rem 0;
		margin-left: -1px;
	}
</style>
