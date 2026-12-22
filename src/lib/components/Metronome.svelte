<script lang="ts">
	import Play from '@lucide/svelte/icons/play';
	import Square from '@lucide/svelte/icons/square';
	import { MAX_BPM, MIN_BPM, metronome, setBpm, tap, toggle } from '../state/metronome.svelte.ts';
	import { prefs, savePrefs } from '../state/store.svelte.ts';
</script>

<section class="metronome" aria-label="Metronome">
	<div class="beats" aria-hidden="true">
		{#each { length: prefs.beats } as _, i (i)}
			<span class={{ lit: metronome.beat === i, first: i === 0 && prefs.accent }}></span>
		{/each}
	</div>

	<div class="tempo">
		<button class="step" onclick={() => setBpm(prefs.bpm - 5)} aria-label="5 BPM slower">−5</button>
		<button class="step" onclick={() => setBpm(prefs.bpm - 1)} aria-label="1 BPM slower">−</button>
		<output><strong>{prefs.bpm}</strong> <small>BPM</small></output>
		<button class="step" onclick={() => setBpm(prefs.bpm + 1)} aria-label="1 BPM faster">+</button>
		<button class="step" onclick={() => setBpm(prefs.bpm + 5)} aria-label="5 BPM faster">+5</button>
	</div>

	<input
		type="range"
		min={MIN_BPM}
		max={MAX_BPM}
		value={prefs.bpm}
		oninput={(e) => setBpm(e.currentTarget.valueAsNumber)}
		aria-label="Tempo"
	/>

	<div class="row">
		<div class="segmented" role="group" aria-label="Time signature">
			{#each [2, 3, 4] as const as beats (beats)}
				<button
					aria-pressed={prefs.beats === beats}
					onclick={() => {
						prefs.beats = beats;
						savePrefs();
					}}>{beats}/4</button
				>
			{/each}
		</div>
		<button
			aria-pressed={prefs.accent}
			onclick={() => {
				prefs.accent = !prefs.accent;
				savePrefs();
			}}>Accent</button
		>
		<button class="tap" onclick={tap}>Tap</button>
	</div>

	<button class="play primary with-icon" onclick={toggle}>
		{#if metronome.running}<Square size={18} fill="currentColor" aria-hidden="true" /> Stop{:else}<Play size={18} fill="currentColor" aria-hidden="true" /> Start{/if}
	</button>
</section>

<style>
	.metronome {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.beats {
		display: flex;
		justify-content: center;
		gap: 0.75rem;
		margin: 1rem 0 0.5rem;
	}
	.beats span {
		width: 1rem;
		height: 1rem;
		border-radius: 50%;
		background: var(--line);
	}
	.beats .first {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.beats .lit {
		background: var(--accent);
		transform: scale(1.3);
	}
	.tempo {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.35rem;
	}
	.step {
		min-width: 3rem;
		font-size: 1.1rem;
	}
	output {
		flex: 1;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}
	output strong {
		font-size: 2.25rem;
		line-height: 1;
	}
	input {
		width: 100%;
		accent-color: var(--accent);
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: 0.35rem;
	}
	/* Bar settings: outlined like the drill options, so Start and the tempo stand out.
	   Tap sets the tempo, so it keeps the look of the tempo buttons. */
	.row button:not(.tap) {
		background: none;
		font-weight: 400;
	}
	.row button[aria-pressed='true'] {
		color: var(--accent);
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 10%, transparent);
		font-weight: 600;
		/* Drawn above its neighbour, so its whole accent border shows where they overlap. */
		position: relative;
	}
	.row .segmented button + button {
		margin-left: -1px;
	}
	.play {
		min-height: 3.25rem;
		font-size: 1.15rem;
	}
</style>
