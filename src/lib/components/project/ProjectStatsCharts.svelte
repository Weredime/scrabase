<script lang="ts">
	// Views, loves, favorites and remixes have very different scales, so they
	// are four small single-series charts rather than one chart with two axes.
	import ChartFrame from '$components/ChartFrame.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import LineChart from '$components/LineChart.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { api } from '$lib/api';
	import { dateTime } from '$lib/format';
	import { Resource } from '$lib/resource.svelte';
	import type { Page, StatsSample } from '$lib/types';

	let { id }: { id: number } = $props();
	const MAX_PAGES = 5;

	// svelte-ignore state_referenced_locally
	const samples = new Resource<{ items: StatsSample[]; capped: boolean }>(async (signal) => {
		const items: StatsSample[] = [];
		for (let i = 0; i < MAX_PAGES; i++) {
			const pg = await api<Page<StatsSample>>(`/projects/${id}/stats`, { limit: 100, offset: items.length }, { signal });
			items.push(...pg.data);
			if (!pg.has_more) return { items, capped: false };
		}
		return { items, capped: true };
	});

	const METRICS = [
		{ key: 'views', label: 'Views' },
		{ key: 'loves', label: 'Loves' },
		{ key: 'favorites', label: 'Favorites' },
		{ key: 'remixes', label: 'Remixes' }
	] as const;
	const fmtT = (t: number) => dateTime(new Date(t).toISOString());
</script>

{#if samples.loading && !samples.data}
	<Skeleton kind="chart" />
{:else if samples.error}
	<ErrorState error={samples.error} retry={samples.retry} what="the stats history" />
{:else if samples.data}
	{@const items = samples.data.items}
	{#if items.length < 2}
		<p class="muted">
			{items.length === 0 ? 'No readings yet.' : 'Only one reading so far.'} The chart needs at least two.
		</p>
	{:else}
		<p class="muted small intro">
			{items.length} readings, {fmtT(new Date(items[0].sampled_at).getTime())} to
			{fmtT(new Date(items[items.length - 1].sampled_at).getTime())}{samples.data.capped ? ' (the first ' + items.length + ' shown)' : ''}.
		</p>
		<div class="multiples">
			{#each METRICS as mt (mt.key)}
				<ChartFrame title={mt.label}>
					{#snippet children(view)}
						<LineChart
							data={items.map((s) => ({ t: new Date(s.sampled_at).getTime(), v: s[mt.key] }))}
							{view}
							valueName={mt.label}
							height={160}
							{fmtT}
							timeHeader="Reading"
						/>
					{/snippet}
				</ChartFrame>
			{/each}
		</div>
	{/if}
{/if}

<style>
	.intro {
		margin-bottom: 14px;
	}
	.multiples {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 22px 28px;
	}
	@media (max-width: 700px) {
		.multiples {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
