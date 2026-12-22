<script lang="ts">
	import { formatText } from '../data/naming.ts';
	import type { Item } from '../data/types.ts';
	import { store } from '../state/store.svelte.ts';

	let { items }: { items: Item[] } = $props();
</script>

<ul>
	{#each items as item (item.id)}
		<li>
			<label>
				<input type="checkbox" checked={store.isDone(item.id)} onchange={(e) => store.setDone(item.id, e.currentTarget.checked)} />
				<span>{formatText(item.text, store.naming)}</span>
			</label>
		</li>
	{/each}
</ul>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	label {
		display: flex;
		gap: 0.75rem;
		align-items: flex-start;
		padding: 0.5rem 0;
		cursor: pointer;
	}
	input {
		flex: none;
		width: 1.35rem;
		height: 1.35rem;
		margin: 0;
		accent-color: var(--accent);
	}
	input:checked + span {
		color: var(--muted);
		text-decoration: line-through;
	}
</style>
