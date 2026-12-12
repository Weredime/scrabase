<script lang="ts">
	import ChartFrame from '$components/ChartFrame.svelte';
	import ColumnChart from '$components/ColumnChart.svelte';
	import ErrorState from '$components/ErrorState.svelte';
	import Skeleton from '$components/Skeleton.svelte';
	import { dateTime, num } from '$lib/format';
	import { get } from '$lib/resource.svelte';
	import type { ActivityHistory, Stats } from '$lib/types';

	const hist = get<ActivityHistory>('/stats/history', { interval: 'year' });
	const now = get<Stats>('/stats');
	const thisYear = new Date().getUTCFullYear();

	const CHARTS = [
		{ key: 'forum_posts', cat: 'forums', title: 'Forum posts', unit: 'Posts', note: 'Forum posts by the year they were posted.' },
		{ key: 'forum_topics', cat: 'forums', title: 'Forum topics', unit: 'Topics', note: 'New forum topics by year.' },
		{
			key: 'comments',
			cat: 'comments',
			title: 'Comments',
			unit: 'Comments',
			note: 'Comments on projects, studios and profiles, by the year they were written.'
		},
		{
			key: 'users',
			cat: 'users',
			title: 'New users',
			unit: 'Users',
			note: 'Accounts by the year they joined.'
		}
	] as const;

	function series(key: string) {
		const rows = hist.data?.metrics[key] ?? [];
		return rows.map((r) => {
			const y = Number(r.period.slice(0, 4));
			return { label: String(y), long: String(y), value: r.count, partial: y === thisYear };
		});
	}
</script>

<header class="ph">
	<p class="muted">
		{thisYear} is marked with * because the year isn't over.
	</p>
</header>

{#if now.data}
	<ul class="totals" aria-label="Totals indexed">
		<li class="tile" data-cat="users"><span class="label">Scratchers</span><span class="value">{num(now.data.counts.users)}</span></li>
		<li class="tile" data-cat="projects"><span class="label">Projects</span><span class="value">{num(now.data.counts.projects)}</span></li>
		<li class="tile" data-cat="studios"><span class="label">Studios</span><span class="value">{num(now.data.counts.studios)}</span></li>
		<li class="tile" data-cat="forums"><span class="label">Forum topics</span><span class="value">{num(now.data.counts.forum_topics)}</span></li>
		<li class="tile" data-cat="stats"><span class="label">Forum posts</span><span class="value">{num(now.data.counts.forum_posts)}</span></li>
	</ul>
	<p class="muted small asof">Totals as of {dateTime(now.data.updated_at)}.</p>
{/if}

{#if hist.loading && !hist.data}
	<div class="charts">
		{#each CHARTS as c (c.key)}<section class="box" data-cat="stats"><div class="box-body"><Skeleton kind="chart" /></div></section>{/each}
	</div>
{:else if hist.error}
	<div class="box" data-cat="stats"><div class="box-body"><ErrorState error={hist.error} retry={hist.retry} what="the statistics" /></div></div>
{:else if hist.data}
	<div class="charts">
		{#each CHARTS as c (c.key)}
			{@const data = series(c.key)}
			<section class="box" data-cat={c.cat}>
				<div class="box-body">
					<ChartFrame title={c.title} subtitle={c.note} level={2}>
						{#snippet children(view)}
							{#if data.length}
								<ColumnChart {data} {view} valueName={c.unit} labelHeader="Year" />
							{:else}
								<p class="muted">No data yet.</p>
							{/if}
						{/snippet}
					</ChartFrame>
				</div>
			</section>
		{/each}
	</div>
{/if}

<style>
	.ph {
		margin-bottom: 16px;
	}
	.ph p {
		margin: 0;
		max-width: 720px;
	}
	.totals {
		list-style: none;
		padding: 0;
		margin: 0 0 6px;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 10px;
	}
	.asof {
		margin: 0 0 18px;
	}
	.charts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 20px;
	}
	@media (max-width: 760px) {
		.charts {
			grid-template-columns: minmax(0, 1fr);
		}
		.totals {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
