<script lang="ts">
	import Grid3x3 from '@lucide/svelte/icons/grid-3x3';
	import Music from '@lucide/svelte/icons/music';
	import Settings from '@lucide/svelte/icons/settings';
	import Square from '@lucide/svelte/icons/square';
	import SquareCheck from '@lucide/svelte/icons/square-check';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Instrument } from '#lib/data/types.ts';
	import PracticePanel from '#lib/components/PracticePanel.svelte';
	import SessionTimer from '#lib/components/SessionTimer.svelte';
	import { metronome, stop } from '#lib/state/metronome.svelte.ts';
	import { prefs, setInstrument } from '#lib/state/store.svelte.ts';
	import { initSync } from '#lib/state/sync.svelte.ts';
	import { initTimer } from '#lib/state/timer.svelte.ts';
	import { initWakeLock } from '#lib/state/wakelock.svelte.ts';
	import '@fontsource-variable/instrument-sans';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const tabs = [
		{ path: '/', label: 'Plan', icon: SquareCheck },
		{ path: '/practice', label: 'Practice', icon: Music },
		{ path: '/chords', label: 'Chords', icon: Grid3x3 },
		{ path: '/settings', label: 'Settings', icon: Settings }
	] as const;
	const instruments: [Instrument, string][] = [
		['guitar', 'Guitar'],
		['ukulele', 'Ukulele']
	];

	let practising = $derived(page.route.id === '/practice');
	let wide = $state(false);

	onMount(() => {
		const query = window.matchMedia('(min-width: 960px)');
		const update = () => (wide = query.matches);
		query.addEventListener('change', update);
		update();
		const releaseWake = initWakeLock();
		const stopTimer = initTimer();
		initSync();
		return () => {
			query.removeEventListener('change', update);
			releaseWake();
			stopTimer();
		};
	});
</script>

<div class={['app', { split: wide && !practising }]}>
	<header>
		<div>
			{#if metronome.running && !practising && !wide}
				<button class="primary with-icon" onclick={stop} aria-label="Stop metronome"
					><Square size={14} fill="currentColor" aria-hidden="true" /> {prefs.bpm}</button
				>
			{/if}
		</div>
		<div class="segmented" role="group" aria-label="Instrument">
			{#each instruments as [id, label] (id)}
				<button aria-pressed={prefs.instrument === id} onclick={() => setInstrument(id)}>{label}</button>
			{/each}
		</div>
		<div class="end"><SessionTimer /></div>
	</header>

	<nav aria-label="Main">
		{#each tabs as tab (tab.path)}
			<a href={resolve(tab.path)} aria-current={page.route.id === tab.path ? 'page' : undefined}>
				<tab.icon aria-hidden="true" />
				{tab.label}
			</a>
		{/each}
	</nav>

	<main class={{ fill: practising }}>{@render children()}</main>

	{#if wide && !practising}
		<aside><PracticePanel /></aside>
	{/if}
</div>
