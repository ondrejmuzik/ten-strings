<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Checklist from '#lib/components/Checklist.svelte';
	import { guitarPlan } from '#lib/data/guitar.ts';
	import { formatText } from '#lib/data/naming.ts';
	import type { Week } from '#lib/data/types.ts';
	import { ukulelePlan } from '#lib/data/ukulele.ts';
	import { practiseWeek, prefs, store } from '#lib/state/store.svelte.ts';

	let plan = $derived(prefs.instrument === 'guitar' ? guitarPlan : ukulelePlan);
	let weeks = $derived(plan.phases.flatMap((phase) => phase.weeks));
	const doneCount = (week: Week) => week.items.filter((i) => store.isDone(i.id)).length;
	const complete = (week: Week) => doneCount(week) === week.items.length;
	let completed = $derived(weeks.filter(complete).length);
	let next = $derived(weeks.find((week) => !complete(week)));
	let sessions = $derived(store.sessions(prefs.instrument));
	let logged = $state<{ key: string; instrument: string } | null>(null);

	const t = (text: string) => formatText(text, store.naming);

	function practise(week: Week) {
		practiseWeek(prefs.instrument, week);
		goto(resolve('/practice'));
	}

	const show = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
</script>

{#key prefs.instrument}
	<div>
		<h1>{plan.title}</h1>
		<p class="muted">{plan.goal}</p>

		<div class="progress" role="group" aria-label="Weeks">
			{#each weeks as week (week.id)}
				<button
					class={{ next: week === next }}
					style:--fill="{(doneCount(week) / week.items.length) * 100}%"
					onclick={() => show(week.id)}
					aria-label="Week {week.n}: {doneCount(week)} of {week.items.length} done">{week.n}</button
				>
			{/each}
		</div>
		<p>
			<strong>{completed} of {weeks.length}</strong> weeks complete ·
			<strong>{sessions.lastWeek}</strong> sessions in the last 7 days · {sessions.total} in total
		</p>
		{#if logged && logged.instrument === prefs.instrument}
			<button
				onclick={() => {
					store.removeSession(logged!.key);
					logged = null;
				}}>Session logged ✓ Undo</button
			>
		{:else}
			<button class="primary" onclick={() => (logged = { key: store.logSession(prefs.instrument), instrument: prefs.instrument })}>
				Log today’s session
			</button>
		{/if}

		{#if plan.setup}
			<details class="card">
				<summary><strong>{plan.setup.title}</strong></summary>
				<Checklist items={plan.setup.items} />
			</details>
		{/if}

		{#each plan.phases as phase (phase.title)}
			<h2>{phase.title} <small class="muted">{phase.range}</small></h2>
			<p class="muted">{phase.description}</p>

			{#each phase.weeks as week (week.id)}
				<details class="card" id={week.id} open={week === next}>
					<summary>
						<strong>Week {week.n}</strong> · {t(week.title)}
						<span class="count">{complete(week) ? '✓' : `${doneCount(week)}/${week.items.length}`}</span>
						{#if week === next}<span class="badge">NEXT</span>{/if}
					</summary>
					<Checklist items={week.items} />
					{#if week.strum}<p>Strum: <span class="strum">{week.strum}</span></p>{/if}
					{#if week.tip}<p class="muted">{week.tip}</p>{/if}
					<button onclick={() => practise(week)}>Practise: {week.chords.map((c) => t(`{${c}}`)).join(' ')} · {week.bpm} BPM</button>
				</details>
			{/each}

			<details class="card">
				<summary><strong>Songs for this phase</strong></summary>
				{#each phase.songs as song (song.id)}
					<div class="song">
						<label>
							<input type="checkbox" checked={store.isDone(song.id)} onchange={(e) => store.setDone(song.id, e.currentTarget.checked)} />
							<span>
								{song.title}
								{#if song.cz}<span class="badge">CZ</span>{/if}
								<small class="muted">{[song.chords, song.note].filter(Boolean).join(' · ')}</small>
							</span>
						</label>
						{#if song.url}
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={song.url} target="_blank" rel="noreferrer">Chords ↗</a>
						{/if}
					</div>
				{/each}
			</details>
		{/each}

		{#if plan.next}
			<h2>{plan.next.title}</h2>
			<div class="card"><Checklist items={plan.next.items} /></div>
		{/if}

		<h2>Guide</h2>
		{#each plan.guide as section (section.title)}
			<details class="card">
				<summary><strong>{section.title}</strong></summary>
				{#each section.paragraphs ?? [] as paragraph (paragraph)}<p>{t(paragraph)}</p>{/each}
				{#if section.bullets}
					<ul>
						{#each section.bullets as bullet (bullet)}<li>{t(bullet)}</li>{/each}
					</ul>
				{/if}
				{#if section.table}
					<table>
						<thead>
							<tr>{#each section.table.head as cell (cell)}<th>{cell}</th>{/each}</tr>
						</thead>
						<tbody>
							{#each section.table.rows as row, i (i)}
								<tr>{#each row as cell, j (j)}<td>{t(cell)}</td>{/each}</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			</details>
		{/each}
	</div>
{/key}

<style>
	.progress {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		gap: 2px;
	}
	.progress button {
		padding: 0;
		min-width: 0;
		border-radius: 0.3rem;
		font-size: 0.8rem;
		background: linear-gradient(to top, color-mix(in srgb, var(--accent) 45%, var(--card)) var(--fill), var(--card) var(--fill));
	}
	.progress .next {
		border: 2px solid var(--accent);
		font-weight: 700;
	}
	.count {
		float: right;
		color: var(--muted);
	}
	.badge {
		font-size: 0.65rem;
		font-weight: 700;
		border: 1px solid var(--accent);
		color: var(--accent);
		border-radius: 0.3rem;
		padding: 0 0.25rem;
		margin-left: 0.35rem;
		vertical-align: middle;
	}
	.strum {
		white-space: pre-wrap;
		font-weight: 600;
	}
	.song {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.song label {
		display: flex;
		flex: 1;
		gap: 0.75rem;
		padding: 0.5rem 0;
		cursor: pointer;
	}
	.song input {
		flex: none;
		width: 1.35rem;
		height: 1.35rem;
		margin: 0;
		accent-color: var(--accent);
	}
	.song small {
		display: block;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: left;
		vertical-align: top;
		padding: 0.35rem 0.5rem 0.35rem 0;
		border-bottom: 1px solid var(--line);
	}
</style>
