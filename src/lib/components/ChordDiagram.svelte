<script lang="ts">
	import type { Chord } from '../data/chords.ts';
	import { noteName } from '../data/naming.ts';
	import { store } from '../state/store.svelte.ts';

	/** `big` draws it larger, for the Changes drill. */
	let { chord, big = false }: { chord: Chord; big?: boolean } = $props();

	const GAP = 16;
	const FRET = 20;
	const FRETS = 4;
	const TOP = 22;
	const LEFT = 14;

	let frets = $derived(store.leftHanded ? [...chord.frets].reverse() : chord.frets);
	let fingers = $derived(store.leftHanded ? [...chord.fingers].reverse() : chord.fingers);
	let width = $derived(LEFT * 2 + GAP * (chord.frets.length - 1));
	/** Shapes higher up the neck start the diagram at their lowest fret. */
	let base = $derived(
		Math.max(...chord.frets) > FRETS ? Math.min(...chord.frets.filter((f) => f > 0)) : 1
	);
	let name = $derived(noteName(chord.name, store.naming));
	const x = (string: number) => LEFT + string * GAP;
</script>

<figure class={{ big }}>
	<figcaption>{name}</figcaption>
	<svg
		viewBox="0 0 {width} {TOP + FRET * FRETS + 6}"
		role="img"
		aria-label="{name}: {frets.map((f) => (f < 0 ? 'x' : f)).join(' ')}"
	>
		{#each frets as fret, string (string)}
			<line class="grid" x1={x(string)} x2={x(string)} y1={TOP} y2={TOP + FRET * FRETS} />
			{#if fret < 0}
				<text class="mark" x={x(string)} y={TOP - 7}>×</text>
			{:else if fret === 0}
				<circle class="open" cx={x(string)} cy={TOP - 10} r="4" />
			{:else}
				<circle class="dot" cx={x(string)} cy={TOP + (fret - base + 0.5) * FRET} r="7" />
				{#if fingers[string]}
					<text class="finger" x={x(string)} y={TOP + (fret - base + 0.5) * FRET + 3.5}>{fingers[string]}</text>
				{/if}
			{/if}
		{/each}
		{#each { length: FRETS + 1 } as _, i (i)}
			<line class={i === 0 && base === 1 ? 'nut' : 'grid'} x1={LEFT} x2={x(frets.length - 1)} y1={TOP + i * FRET} y2={TOP + i * FRET} />
		{/each}
		{#if base > 1}
			<text class="mark" x="5" y={TOP + FRET / 2 + 4}>{base}</text>
		{/if}
	</svg>
</figure>

<style>
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 0;
		height: 100%;
		width: 100%;
	}
	figcaption {
		font-weight: 700;
		font-size: 1.05rem;
		white-space: nowrap;
	}
	.big figcaption {
		font-size: 1.6rem;
	}
	svg {
		width: 100%;
		max-width: 130px;
		min-height: 0;
		flex: 1;
		overflow: visible;
	}
	.big svg {
		max-width: 240px;
	}
	.grid {
		stroke: var(--muted);
		stroke-width: 1;
	}
	/* Fret lines are drawn after the dots, so keep them out of the way. */
	line {
		pointer-events: none;
	}
	.nut {
		stroke: var(--text);
		stroke-width: 4;
	}
	.open {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
	}
	.dot {
		fill: var(--accent);
	}
	text {
		text-anchor: middle;
		fill: var(--text);
		font-size: 12px;
	}
	.finger {
		fill: var(--on-accent);
		font-size: 10px;
		font-weight: 700;
	}
</style>
