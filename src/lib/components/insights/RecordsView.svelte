<script lang="ts">
	import ErrorState from '$components/ErrorState.svelte';
	import RecordCard from '$components/records/RecordCard.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { ago, dateTime } from '$lib/format';
	import { get } from '$lib/resource.svelte';
	import type { RecordGroup, RecordList } from '$lib/wrapped';

	const recs = get<RecordList>('/records');
	const GROUPS: { id: RecordGroup; title: string; blurb: string }[] = [
		{ id: 'users', title: 'Users', blurb: '' },
		{ id: 'forums', title: 'Forums', blurb: '' },
		{ id: 'projects', title: 'Projects', blurb: '' },
		{ id: 'studios', title: 'Studios', blurb: '' },
		{ id: 'comments', title: 'Comments', blurb: '' },
		{ id: 'time', title: 'Time', blurb: 'Times are in UTC.' }
	];
	const byGroup = $derived(
		GROUPS.map((g) => ({ ...g, records: (recs.data?.data ?? []).filter((r) => r.group === g.id) })).filter(
			(g) => g.records.length
		)
	);
</script>

<header class="ph">
	{#if recs.data?.computed_at}
		<p class="muted small" title={dateTime(recs.data.computed_at)}>Last updated {ago(recs.data.computed_at)}.</p>
	{/if}
</header>

{#if recs.loading && !recs.data}
	<div class="grid2">
		{#each { length: 4 } as _, i (i)}<section class="box" data-cat="stats"><div class="box-body"><Skeleton count={5} /></div></section>{/each}
	</div>
{:else if recs.error}
	<div class="box" data-cat="stats"><div class="box-body"><ErrorState error={recs.error} retry={recs.retry} what="the records" /></div></div>
{:else if recs.data}
	{#if !byGroup.length}
		<div class="box" data-cat="stats"><div class="box-body"><p class="muted">No records yet. They're updated once a day.</p></div></div>
	{:else}
		<nav class="jump" aria-label="Record groups">
			<ul>
				{#each byGroup as g (g.id)}<li><a href="#group-{g.id}">{g.title}</a></li>{/each}
			</ul>
		</nav>
		{#each byGroup as g (g.id)}
			<section class="group" id="group-{g.id}" aria-labelledby="h-{g.id}">
				<h2 id="h-{g.id}">{g.title}{#if g.blurb} <span class="muted small">{g.blurb}</span>{/if}</h2>
				<div class="grid2">
					{#each g.records as r (r.key)}<RecordCard record={r} />{/each}
				</div>
			</section>
		{/each}
	{/if}
{/if}

<style>
	.ph {
		margin-bottom: 12px;
	}
	.ph p {
		margin: 0 0 4px;
		max-width: 720px;
	}
	.jump ul {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 0;
		margin: 0 0 18px;
	}
	.jump a {
		display: inline-flex;
		padding: 5px 14px;
		border-radius: 999px;
		border: 1px solid var(--border);
		background: var(--surface);
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.jump a:hover {
		background: var(--surface-3);
		text-decoration: none;
	}
	.group {
		margin-bottom: 26px;
		scroll-margin-top: 60px;
	}
	.group h2 {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 12px;
	}
	.group h2 .small {
		font-weight: 400;
	}
	.grid2 {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
		align-items: start;
	}
	@media (max-width: 760px) {
		.grid2 {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
