<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { resolve } from '$app/paths';
	import { chords } from '../data/chords.ts';
	import { formatText } from '../data/naming.ts';
	import { prefs, savePrefs, store, toggleChord } from '../state/store.svelte.ts';
	import ChangesDrill from './ChangesDrill.svelte';
	import ChordDiagram from './ChordDiagram.svelte';
	import Metronome from './Metronome.svelte';

	let selected = $derived(
		chords[prefs.instrument].filter((c) => prefs.selected[prefs.instrument].includes(c.name))
	);
	let focus = $derived(prefs.focus[prefs.instrument]);
	/** Fewer chords get bigger diagrams; the grid always fits the space left by the metronome. */
	let columns = $derived(selected.length <= 2 ? 2 : selected.length <= 6 ? 3 : 4);

	function setView(view: typeof prefs.practiceView) {
		prefs.practiceView = view;
		savePrefs();
	}
</script>

<div class="panel">
	<div class="views segmented" role="group" aria-label="View">
		<button aria-pressed={prefs.practiceView === 'chords'} onclick={() => setView('chords')}>Chords</button>
		<button aria-pressed={prefs.practiceView === 'changes'} onclick={() => setView('changes')}>Changes</button>
	</div>

	{#if focus}
		<div class="focus">
			<strong>{formatText(focus.title, store.naming)}</strong>
			{#if focus.strum}<span class="strum">{focus.strum}</span>{/if}
			{#if focus.tip}<small>{focus.tip}</small>{/if}
		</div>
	{/if}

	{#if prefs.practiceView === 'changes'}
		{#if selected.length >= 2}
			<ChangesDrill chords={selected} />
		{:else}
			<p class="empty">Changes need at least two chords. <a href={resolve('/chords')}>Choose chords</a> or use “Practise” on a week.</p>
		{/if}
	{:else if selected.length}
		<ul style:grid-template-columns="repeat({columns}, minmax(0, 1fr))">
			{#each selected as chord (chord.name)}
				<li>
					<ChordDiagram {chord} />
					<button class="remove" onclick={() => toggleChord(prefs.instrument, chord.name)} aria-label="Remove {chord.name}"><X size={16} aria-hidden="true" /></button>
				</li>
			{/each}
		</ul>
		<a class="add" href={resolve('/chords')}>Choose chords</a>
	{:else}
		<p class="empty">No chords selected. <a href={resolve('/chords')}>Choose some</a> or use “Practise” on a week.</p>
	{/if}

	<div class="foot"><Metronome /></div>
</div>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		height: 100%;
		min-height: 0;
	}
	.views {
		align-self: center;
	}
	.focus {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}
	.strum {
		font-size: 1.3rem;
		white-space: pre-wrap;
	}
	small {
		color: var(--muted);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-auto-rows: minmax(7rem, 11.5rem);
		align-content: center;
		gap: 0.25rem;
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}
	li {
		position: relative;
		min-height: 0;
	}
	.remove {
		position: absolute;
		top: 0;
		right: 0;
		min-height: 0;
		padding: 0 0.4rem;
		border: 0;
		background: none;
		color: var(--muted);
	}
	.add {
		text-align: center;
	}
	.empty {
		flex: 1;
		text-align: center;
		align-content: center;
	}
	.foot {
		margin-top: auto;
	}
</style>
