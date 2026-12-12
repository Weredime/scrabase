<script lang="ts">
	import { ago, dateTime } from '$lib/format';
	import { Paged } from '$lib/resource.svelte';
	import type { Snapshot } from '$lib/types';
	import PagedList from './PagedList.svelte';

	let { path, what = 'history' }: { path: string; what?: string } = $props();
	// svelte-ignore state_referenced_locally
	const list = new Paged<Snapshot>(path, {}, 20);

	const show = (v: unknown) => {
		if (v === null || v === undefined || v === '') return '(empty)';
		const s = typeof v === 'string' ? v : JSON.stringify(v);
		return s.length > 160 ? s.slice(0, 157) + '…' : s;
	};
	function changes(i: number) {
		const cur = list.items[i]?.data ?? {};
		const prev = list.items[i + 1]?.data;
		if (!prev) return null;
		const keys = new Set([...Object.keys(cur), ...Object.keys(prev)]);
		return [...keys]
			.filter((k) => JSON.stringify(cur[k]) !== JSON.stringify(prev[k]))
			.map((k) => ({ k, from: prev[k], to: cur[k] }));
	}
</script>

<PagedList {list} {what} empty="No versions recorded yet." key={(s, i) => s.captured_at + i}>
	{#snippet item(s, i)}
		{@const ch = changes(i)}
		<div class="snap">
			<p class="when">
				<strong><time datetime={s.captured_at}>{dateTime(s.captured_at)}</time></strong>
				<span class="muted small">{ago(s.captured_at)}</span>
				{#if i === 0}<span class="badge">Latest</span>{/if}
			</p>
			{#if ch === null}
				<p class="muted small">
					{list.hasMore ? 'Load more to compare with the version before this.' : 'First version we recorded.'}
				</p>
			{:else if ch.length === 0}
				<p class="muted small">No changes.</p>
			{:else}
				<ul class="changes">
					{#each ch as c (c.k)}
						<li>
							<code>{c.k}</code>
							<span class="from">{show(c.from)}</span>
							<span class="arrow" aria-label="changed to">→</span>
							<span class="to">{show(c.to)}</span>
						</li>
					{/each}
				</ul>
			{/if}
			<details>
				<summary>Full snapshot</summary>
				<pre>{JSON.stringify(s.data, null, 2)}</pre>
			</details>
		</div>
	{/snippet}
</PagedList>

<style>
	.when {
		display: flex;
		gap: 10px;
		align-items: baseline;
		flex-wrap: wrap;
		margin: 0 0 4px;
	}
	.changes {
		list-style: none;
		margin: 6px 0;
		padding: 0;
		font-size: 0.88rem;
	}
	.changes li {
		padding: 3px 0;
		overflow-wrap: anywhere;
	}
	code {
		font-family: ui-monospace, Menlo, Consolas, monospace;
		font-size: 0.8rem;
		background: var(--surface-3);
		padding: 1px 6px;
		border-radius: 4px;
		margin-right: 6px;
	}
	.from {
		color: var(--muted);
		text-decoration: line-through;
	}
	.arrow {
		color: var(--muted);
		margin: 0 4px;
	}
	details summary {
		cursor: pointer;
		color: var(--link);
		font-size: 0.85rem;
		font-weight: 700;
	}
	pre {
		font-size: 0.75rem;
		background: var(--surface-2);
		border: 1px solid var(--border);
		border-radius: 6px;
		padding: 10px;
		overflow-x: auto;
		max-height: 360px;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
